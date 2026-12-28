/**
 * Pure speech-envelope analysis and viseme mouth-shape engine for 3D dolls.
 * Maps real-time RMS energy + 3 formant energy bands (low / mid / high)
 * into realistic, smoothly damped articulatory mouth shapes (9 visemes).
 */

export type SpeechVisemeId =
  | "rest"
  | "closed_mbp"
  | "fv"
  | "narrow_o"
  | "rounded_u"
  | "wide_a"
  | "spread_e"
  | "tight_i"
  | "soft_open";

export interface SpeechEnvelopeSample {
  /** Normalized instantaneous RMS amplitude in [0, 1]. */
  energy: number;
  /** Low formant / fundamental band energy (approx 90–420 Hz) in [0, 1]. */
  lowBand: number;
  /** Mid formant band energy (approx 420–1450 Hz) in [0, 1]. */
  midBand: number;
  /** High formant / sibilant / fricative band energy (approx 1450–4200 Hz) in [0, 1]. */
  highBand: number;
  /** Band-weighted spectral brightness centroid normalized to [0, 1]. */
  centroid: number;
  /** True when the signal represents active voiced/unvoiced speech above noise gate. */
  active: boolean;
}

export interface SpeechMouthShape {
  viseme: SpeechVisemeId;
  /** Vertical aperture of the mouth cavity [0, 1]. */
  open: number;
  /** Horizontal stretch factor (1 = neutral, <1 = pursed/rounded, >1 = wide/spread). */
  width: number;
  /** Lip rounding / protrusion intensity [0, 1]. */
  round: number;
  /** Downward jaw drop displacement [0, 1]. */
  jawDrop: number;
  /** Upper lip lift exposing upper incisors [0, 1]. */
  upperLipLift: number;
  /** Upper teeth visibility [0, 1]. */
  teethShow: number;
  /** Tongue cushion visibility [0, 1]. */
  tongueShow: number;
  /** Subtle corner tilt / smile bias [-1, 1]. */
  mouthCurveBias: number;
}

export const REST_MOUTH_SHAPE: SpeechMouthShape = {
  viseme: "rest",
  open: 0,
  width: 1,
  round: 0,
  jawDrop: 0,
  upperLipLift: 0,
  teethShow: 0,
  tongueShow: 0,
  mouthCurveBias: 0,
};

export const VISEME_TARGETS: Record<SpeechVisemeId, Omit<SpeechMouthShape, "viseme">> = {
  rest: {
    open: 0,
    width: 1,
    round: 0,
    jawDrop: 0,
    upperLipLift: 0,
    teethShow: 0,
    tongueShow: 0,
    mouthCurveBias: 0,
  },
  closed_mbp: {
    open: 0.03,
    width: 0.9,
    round: 0.25,
    jawDrop: 0.02,
    upperLipLift: 0,
    teethShow: 0,
    tongueShow: 0,
    mouthCurveBias: -0.05,
  },
  fv: {
    open: 0.16,
    width: 1.06,
    round: 0.12,
    jawDrop: 0.12,
    upperLipLift: 0.45,
    teethShow: 0.72,
    tongueShow: 0.05,
    mouthCurveBias: 0.05,
  },
  narrow_o: {
    open: 0.56,
    width: 0.72,
    round: 0.85,
    jawDrop: 0.48,
    upperLipLift: 0.18,
    teethShow: 0.12,
    tongueShow: 0.36,
    mouthCurveBias: -0.1,
  },
  rounded_u: {
    open: 0.34,
    width: 0.58,
    round: 1.0,
    jawDrop: 0.28,
    upperLipLift: 0.12,
    teethShow: 0.04,
    tongueShow: 0.18,
    mouthCurveBias: -0.12,
  },
  wide_a: {
    open: 0.92,
    width: 1.04,
    round: 0.15,
    jawDrop: 0.92,
    upperLipLift: 0.58,
    teethShow: 0.68,
    tongueShow: 0.78,
    mouthCurveBias: 0.04,
  },
  spread_e: {
    open: 0.52,
    width: 1.24,
    round: 0.04,
    jawDrop: 0.44,
    upperLipLift: 0.65,
    teethShow: 0.85,
    tongueShow: 0.48,
    mouthCurveBias: 0.24,
  },
  tight_i: {
    open: 0.28,
    width: 1.32,
    round: 0.02,
    jawDrop: 0.2,
    upperLipLift: 0.72,
    teethShow: 0.92,
    tongueShow: 0.22,
    mouthCurveBias: 0.32,
  },
  soft_open: {
    open: 0.42,
    width: 0.98,
    round: 0.32,
    jawDrop: 0.36,
    upperLipLift: 0.32,
    teethShow: 0.34,
    tongueShow: 0.34,
    mouthCurveBias: 0.02,
  },
};

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

const SILENCE_ENERGY_GATE = 0.045;

/**
 * Extracts normalized RMS energy, 3 formant-band averages, and band-weighted centroid
 * directly from Web Audio AnalyserNode time-domain & frequency-domain byte buffers.
 * Uses band-averaged energies for the centroid so wider high-frequency FFT bins
 * do not artificially bias vowel classification upward.
 */
export function extractSpeechEnvelopeFromTimeAndFreq(
  timeBytes: Uint8Array,
  freqBytes: Uint8Array,
  sampleRateHz: number,
  fftSize: number
): SpeechEnvelopeSample {
  let sumSq = 0;
  const tLen = timeBytes.length;
  if (tLen > 0) {
    for (let i = 0; i < tLen; i += 1) {
      const centered = (timeBytes[i] - 128) / 128;
      sumSq += centered * centered;
    }
  }
  const rawRms = tLen > 0 ? Math.sqrt(sumSq / tLen) : 0;
  // Scale typical speech RMS (~0.05..0.28) cleanly into [0, 1]
  const energy = clamp01((rawRms - 0.008) / 0.24);

  const fLen = freqBytes.length;
  const safeFft = fftSize > 0 ? fftSize : 256;
  const binHz = sampleRateHz > 0 ? sampleRateHz / safeFft : 48000 / 256;

  let lowSum = 0;
  let lowCount = 0;
  let midSum = 0;
  let midCount = 0;
  let highSum = 0;
  let highCount = 0;

  for (let i = 1; i < fLen; i += 1) {
    const hz = i * binHz;
    if (hz > 4600) break;
    const norm = freqBytes[i] / 255;
    if (hz >= 90 && hz < 420) {
      lowSum += norm;
      lowCount += 1;
    } else if (hz >= 420 && hz < 1450) {
      midSum += norm;
      midCount += 1;
    } else if (hz >= 1450 && hz <= 4600) {
      highSum += norm;
      highCount += 1;
    }
  }

  const lowBand = lowCount > 0 ? clamp01(lowSum / lowCount) : 0;
  const midBand = midCount > 0 ? clamp01(midSum / midCount) : 0;
  const highBand = highCount > 0 ? clamp01(highSum / highCount) : 0;

  const bandSum = lowBand + midBand + highBand;
  const centroid =
    bandSum > 1e-4
      ? clamp01(((lowBand * 220 + midBand * 860 + highBand * 2650) / bandSum - 240) / 2200)
      : 0;

  const peakEnergy = Math.max(energy, bandSum > 0 ? (lowBand * 0.35 + midBand * 0.45 + highBand * 0.2) * 1.15 : 0);
  const active = peakEnergy >= SILENCE_ENERGY_GATE;

  return {
    energy: active ? clamp01(peakEnergy) : 0,
    lowBand: active ? lowBand : 0,
    midBand: active ? midBand : 0,
    highBand: active ? highBand : 0,
    centroid: active ? centroid : 0,
    active,
  };
}

/**
 * Deterministic, syllable-rich synthetic speech envelope used only when an audio element
 * is muted, unavailable, CORS-blocked, or in silent preview mode so mouth shapes stay
 * varied and expressive instead of looping a single sine wave.
 */
export function computeSyntheticSpeechEnvelopeSample(
  timeSec: number,
  seed = 0
): SpeechEnvelopeSample {
  const s = seed * 1.73205;
  const syllableRate = 4.35 + Math.sin(timeSec * 0.55 + s) * 0.45;
  const syllablePhase = timeSec * syllableRate + s * 2.1;
  const breathGate = Math.sin(timeSec * 1.35 + s * 0.9);
  const phraseEnvelope = breathGate < -0.78 ? 0 : clamp01((breathGate + 0.78) / 1.15);

  const pulse = Math.max(0, Math.sin(syllablePhase) * 0.65 + Math.sin(syllablePhase * 2.0 + 0.4) * 0.35);
  const microPause = Math.sin(timeSec * 2.9 + s * 3.1) > 0.76 ? 0.14 : 1.0;
  const energy = clamp01(pulse * phraseEnvelope * microPause * 0.96);

  if (energy < SILENCE_ENERGY_GATE) {
    return {
      energy: 0,
      lowBand: 0,
      midBand: 0,
      highBand: 0,
      centroid: 0,
      active: false,
    };
  }

  // Slowly cycle realistic vowel formant balances across syllables
  const vPhase = Math.floor(syllablePhase / Math.PI) * 1.618 + s * 3.7;
  const lowBias = 0.5 + 0.5 * Math.sin(vPhase);
  const midBias = 0.5 + 0.5 * Math.sin(vPhase * 1.37 + 1.1);
  const highBias = 0.5 + 0.5 * Math.cos(vPhase * 1.91 + 0.5);

  const lowBand = clamp01(energy * (0.35 + lowBias * 0.62));
  const midBand = clamp01(energy * (0.32 + midBias * 0.66));
  const highBand = clamp01(energy * (0.14 + highBias * 0.68));
  const bandSum = lowBand + midBand + highBand;
  const centroid =
    bandSum > 1e-4
      ? clamp01(((lowBand * 220 + midBand * 860 + highBand * 2650) / bandSum - 240) / 2200)
      : 0;

  return {
    energy,
    lowBand,
    midBand,
    highBand,
    centroid,
    active: true,
  };
}

/**
 * Classifies an active speech envelope frame into one of 9 articulated visemes.
 */
export function classifySpeechViseme(sample: SpeechEnvelopeSample): SpeechVisemeId {
  if (!sample.active || sample.energy < SILENCE_ENERGY_GATE) {
    return "rest";
  }

  const { energy, lowBand, midBand, highBand, centroid } = sample;
  const sum = lowBand + midBand + highBand;
  if (sum < 1e-4) {
    return energy > 0.55 ? "wide_a" : "soft_open";
  }

  const lowRatio = lowBand / sum;
  const midRatio = midBand / sum;
  const highRatio = highBand / sum;

  // Very quiet voiced onset / bilabial closure (M / B / P)
  if (energy < 0.14 && highRatio < 0.34) {
    return "closed_mbp";
  }

  // Fricative / labiodental burst (F / V / S) with strong upper energy
  if (highRatio > 0.44 && energy < 0.48) {
    return "fv";
  }

  // Bright front vowels: tight I vs spread E
  if (centroid > 0.58 || (highRatio > 0.34 && midRatio > 0.28)) {
    return energy > 0.42 ? "spread_e" : "tight_i";
  }

  // Rounded back vowels: narrow O vs tight rounded U
  if (centroid < 0.26 || (lowRatio > 0.46 && highRatio < 0.24)) {
    return energy > 0.4 ? "narrow_o" : "rounded_u";
  }

  // Loud open vowel (A)
  if (energy > 0.62 && midRatio >= 0.31) {
    return "wide_a";
  }

  return "soft_open";
}

function dampValue(current: number, target: number, lambda: number, dtSec: number): number {
  const alpha = 1 - Math.exp(-lambda * Math.max(0.001, Math.min(0.1, dtSec)));
  return current + (target - current) * alpha;
}

/**
 * Smoothly maps an envelope sample into an updated articulatory mouth shape
 * with natural coarticulation (fast jaw attack, gentler rounded release).
 */
export function mapEnvelopeToMouthShape(
  sample: SpeechEnvelopeSample,
  previous: SpeechMouthShape,
  dtSec: number
): SpeechMouthShape {
  const viseme = classifySpeechViseme(sample);
  const base = VISEME_TARGETS[viseme];

  // Scale vowel target slightly by instantaneous vocal energy so whispers stay subtle
  const energyGain = viseme === "rest" || viseme === "closed_mbp" ? 1 : 0.48 + sample.energy * 0.58;
  const targetOpen = clamp01(base.open * energyGain);
  const targetJaw = clamp01(base.jawDrop * energyGain);
  const targetTeeth = clamp01(base.teethShow * Math.min(1, energyGain * 1.05));
  const targetTongue = clamp01(base.tongueShow * energyGain);
  const targetUpperLift = clamp01(base.upperLipLift * Math.min(1, energyGain * 1.05));

  const opening = targetOpen > previous.open;
  const openLambda = opening ? 32 : 16;
  const shapeLambda = opening ? 28 : 20;

  return {
    viseme,
    open: dampValue(previous.open, targetOpen, openLambda, dtSec),
    width: dampValue(previous.width, base.width, shapeLambda, dtSec),
    round: dampValue(previous.round, base.round, shapeLambda, dtSec),
    jawDrop: dampValue(previous.jawDrop, targetJaw, openLambda, dtSec),
    upperLipLift: dampValue(previous.upperLipLift, targetUpperLift, openLambda, dtSec),
    teethShow: dampValue(previous.teethShow, targetTeeth, openLambda, dtSec),
    tongueShow: dampValue(previous.tongueShow, targetTongue, openLambda, dtSec),
    mouthCurveBias: dampValue(previous.mouthCurveBias, base.mouthCurveBias, shapeLambda, dtSec),
  };
}

/**
 * Derives a plausible articulated mouth shape when only a scalar mouthOpen value is supplied
 * (for example during surprise gasps, eating/chewing, or legacy pose keyframes).
 */
export function deriveMouthShapeFromScalarOpen(
  mouthOpen: number,
  mouthScaleX = 1
): SpeechMouthShape {
  const open = clamp01(mouthOpen);
  if (open < 0.03) {
    return REST_MOUTH_SHAPE;
  }

  const roundedBias = mouthScaleX < 0.9 ? clamp01((0.92 - mouthScaleX) * 3.0) : 0;
  const spreadBias = mouthScaleX > 1.08 ? clamp01((mouthScaleX - 1.06) * 2.2) : 0;

  let viseme: SpeechVisemeId = "soft_open";
  if (roundedBias > 0.45) {
    viseme = open > 0.45 ? "narrow_o" : "rounded_u";
  } else if (spreadBias > 0.45) {
    viseme = open > 0.4 ? "spread_e" : "tight_i";
  } else if (open > 0.62) {
    viseme = "wide_a";
  } else if (open < 0.14) {
    viseme = "closed_mbp";
  }

  return {
    viseme,
    open,
    width: 1 + spreadBias * 0.28 - roundedBias * 0.36,
    round: roundedBias * 0.92,
    jawDrop: open * 0.88,
    upperLipLift: open * (0.28 + spreadBias * 0.38),
    teethShow: clamp01((open - 0.16) * (0.95 - roundedBias * 0.72)),
    tongueShow: clamp01((open - 0.28) * 0.92),
    mouthCurveBias: spreadBias * 0.2 - roundedBias * 0.1,
  };
}

/**
 * Offline helper to precompute an RMS envelope track from a raw PCM Float32Array.
 */
export function computeEnvelopeTrackFromPcm(
  pcm: Float32Array,
  sampleRateHz: number,
  windowMs = 24
): number[] {
  if (pcm.length === 0 || sampleRateHz <= 0) return [];
  const windowSamples = Math.max(1, Math.round((sampleRateHz * windowMs) / 1000));
  const out: number[] = [];
  for (let start = 0; start < pcm.length; start += windowSamples) {
    const end = Math.min(pcm.length, start + windowSamples);
    let sumSq = 0;
    for (let i = start; i < end; i += 1) {
      const v = pcm[i];
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, end - start));
    const norm = clamp01((rms - 0.008) / 0.24);
    out.push(norm < SILENCE_ENERGY_GATE ? 0 : norm);
  }
  return out;
}
