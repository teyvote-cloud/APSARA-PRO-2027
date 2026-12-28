export type Story3DBgmTrackId =
  | "none"
  | "royal_pinpeat"
  | "romvong_sangkran"
  | "saravan_dance"
  | "mahaori_classic"
  | "lotus_calm"
  | "village_breeze"
  | "bamboo_mystery"
  | "hero_drums";

export interface Story3DBgmTrackMeta {
  id: Story3DBgmTrackId;
  titleKm: string;
  moodKm: string;
  bpm: number;
  accentColor: string;
  ambienceLabelKm: string;
  /** Pentatonic / modal scale frequencies in Hz for procedural Web Audio synthesis */
  scaleHz: readonly number[];
  bassHz: readonly number[];
  stepMs: number;
  wave: OscillatorType;
  padFilterHz: number;
  drumPattern: readonly number[];
  ambienceKind: "chimes" | "water" | "breeze" | "crickets" | "wind_drums" | "none";
}

export const STORY3D_BGM_TRACK_IDS: readonly Story3DBgmTrackId[] = [
  "none",
  "royal_pinpeat",
  "romvong_sangkran",
  "saravan_dance",
  "mahaori_classic",
  "lotus_calm",
  "village_breeze",
  "bamboo_mystery",
  "hero_drums",
] as const;

export const STORY3D_BGM_LIBRARY: Record<Story3DBgmTrackId, Story3DBgmTrackMeta> = {
  none: {
    id: "none",
    titleKm: "គ្មានភ្លេង",
    moodKm: "ស្ងាត់ (Dialogue សុទ្ធ)",
    bpm: 0,
    accentColor: "#64748b",
    ambienceLabelKm: "គ្មាន",
    scaleHz: [],
    bassHz: [],
    stepMs: 500,
    wave: "sine",
    padFilterHz: 600,
    drumPattern: [],
    ambienceKind: "none",
  },
  royal_pinpeat: {
    id: "royal_pinpeat",
    titleKm: "ពិណពាទ្យរាជវាំង",
    moodKm: "អស្ចារ្យ · បុរាណខ្មែរ",
    bpm: 84,
    accentColor: "#f59e0b",
    ambienceLabelKm: "គង & កណ្ដឹងមាស",
    scaleHz: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
    bassHz: [130.81, 146.83, 196.0],
    stepMs: 360,
    wave: "triangle",
    padFilterHz: 950,
    drumPattern: [1, 0, 0.35, 0, 0.75, 0, 0.4, 0],
    ambienceKind: "chimes",
  },
  romvong_sangkran: {
    id: "romvong_sangkran",
    titleKm: "រាំវង់ប្រពៃណីខ្មែរ",
    moodKm: "សប្បាយ · ឈិង-ឆាប់",
    bpm: 112,
    accentColor: "#fbbf24",
    ambienceLabelKm: "ស្គរដៃ & ឈិងមាស",
    scaleHz: [293.66, 329.63, 392.0, 440.0, 523.25, 587.33],
    bassHz: [146.83, 196.0, 220.0],
    stepMs: 268,
    wave: "triangle",
    padFilterHz: 1380,
    drumPattern: [0.95, 0, 0.55, 0.35, 0.85, 0, 0.6, 0.4],
    ambienceKind: "chimes",
  },
  saravan_dance: {
    id: "saravan_dance",
    titleKm: "សារ៉ាវ៉ាន់រស់រវើក",
    moodKm: "រាំសប្បាយ · បុណ្យភូមិ",
    bpm: 120,
    accentColor: "#ec4899",
    ambienceLabelKm: "ស្គរធំ & សំភោរ",
    scaleHz: [329.63, 392.0, 440.0, 493.88, 587.33, 659.25],
    bassHz: [164.81, 220.0, 196.0],
    stepMs: 250,
    wave: "triangle",
    padFilterHz: 1550,
    drumPattern: [1, 0.25, 0.65, 0.45, 0.9, 0.2, 0.7, 0.5],
    ambienceKind: "chimes",
  },
  mahaori_classic: {
    id: "mahaori_classic",
    titleKm: "មហោរីបុរាណផ្អែមល្ហែម",
    moodKm: "ទន់ភ្លន់ · តាខេ-ទ្រ-ឃឹម",
    bpm: 78,
    accentColor: "#14b8a6",
    ambienceLabelKm: "ទ្រ & ខ្លុយឫស្សី",
    scaleHz: [261.63, 329.63, 392.0, 440.0, 523.25, 659.25],
    bassHz: [130.81, 164.81, 196.0],
    stepMs: 385,
    wave: "sine",
    padFilterHz: 920,
    drumPattern: [0.4, 0, 0, 0.25, 0.5, 0, 0.2, 0],
    ambienceKind: "breeze",
  },
  lotus_calm: {
    id: "lotus_calm",
    titleKm: "ស្រះផ្កាឈូកសុខសាន្ត",
    moodKm: "ទន់ភ្លន់ · មនោសញ្ចេតនា",
    bpm: 68,
    accentColor: "#06b6d4",
    ambienceLabelKm: "ទឹករលក & ផ្កាឈូក",
    scaleHz: [293.66, 329.63, 392.0, 440.0, 493.88, 587.33],
    bassHz: [146.83, 196.0, 164.81],
    stepMs: 440,
    wave: "sine",
    padFilterHz: 780,
    drumPattern: [0, 0, 0, 0, 0.2, 0, 0, 0],
    ambienceKind: "water",
  },
  village_breeze: {
    id: "village_breeze",
    titleKm: "ខ្យល់វាលស្រែខ្មែរ",
    moodKm: "ស្រស់ស្រាយ · រីករាយ",
    bpm: 108,
    accentColor: "#84cc16",
    ambienceLabelKm: "ខ្យល់បក់ & ចាប",
    scaleHz: [329.63, 392.0, 440.0, 523.25, 587.33, 659.25],
    bassHz: [164.81, 196.0, 220.0],
    stepMs: 280,
    wave: "triangle",
    padFilterHz: 1450,
    drumPattern: [0.6, 0, 0.35, 0.25, 0.55, 0, 0.4, 0.2],
    ambienceKind: "breeze",
  },
  bamboo_mystery: {
    id: "bamboo_mystery",
    titleKm: "រាត្រីព្រៃឫស្សី",
    moodKm: "អាថ៌កំបាំង · ស្ងប់ស្ងាត់",
    bpm: 62,
    accentColor: "#10b981",
    ambienceLabelKm: "អំពិលអំពែក & យប់",
    scaleHz: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0],
    bassHz: [110.0, 130.81, 98.0],
    stepMs: 480,
    wave: "sine",
    padFilterHz: 620,
    drumPattern: [0.35, 0, 0, 0, 0, 0, 0.25, 0],
    ambienceKind: "crickets",
  },
  hero_drums: {
    id: "hero_drums",
    titleKm: "ស្គរវីរបុរសហនុមាន",
    moodKm: "រន្ធត់ · សកម្មភាព",
    bpm: 128,
    accentColor: "#ef4444",
    ambienceLabelKm: "ខ្យល់ព្យុះ & ស្គរធំ",
    scaleHz: [196.0, 220.0, 261.63, 293.66, 329.63, 392.0],
    bassHz: [98.0, 110.0, 82.41],
    stepMs: 235,
    wave: "sawtooth",
    padFilterHz: 1150,
    drumPattern: [1, 0.3, 0.7, 0.4, 0.95, 0.3, 0.8, 0.55],
    ambienceKind: "wind_drums",
  },
};

export interface Story3DSceneAudio {
  trackId: Story3DBgmTrackId;
  /** 0..1 music stem level */
  volume: number;
  /** 0..1 ambience layer level */
  ambienceVolume: number;
  /** 0..2.5 seconds */
  fadeInSec: number;
  /** 0..2.5 seconds */
  fadeOutSec: number;
  muted: boolean;
  /** Whether background track loops continuously (default true when omitted) */
  loop?: boolean;
}

export const DEFAULT_SCENE_AUDIO: Story3DSceneAudio = {
  trackId: "royal_pinpeat",
  volume: 0.55,
  ambienceVolume: 0.3,
  fadeInSec: 0.6,
  fadeOutSec: 0.6,
  muted: false,
};

export function normalizeSceneAudio(raw?: Partial<Story3DSceneAudio> | null): Story3DSceneAudio {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_SCENE_AUDIO };
  }
  const trackId: Story3DBgmTrackId =
    raw.trackId && raw.trackId in STORY3D_BGM_LIBRARY ? raw.trackId : "none";
  const clamp = (v: unknown, fallback: number, min: number, max: number): number =>
    typeof v === "number" && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fallback;

  return {
    trackId,
    volume: clamp(raw.volume, DEFAULT_SCENE_AUDIO.volume, 0, 1),
    ambienceVolume: clamp(raw.ambienceVolume, DEFAULT_SCENE_AUDIO.ambienceVolume, 0, 1),
    fadeInSec: clamp(raw.fadeInSec, DEFAULT_SCENE_AUDIO.fadeInSec, 0, 2.5),
    fadeOutSec: clamp(raw.fadeOutSec, DEFAULT_SCENE_AUDIO.fadeOutSec, 0, 2.5),
    muted: Boolean(raw.muted),
    ...(typeof raw.loop === "boolean" ? { loop: raw.loop } : {}),
  };
}

/**
 * Computes the effective 0..1 BGM gain envelope for a scene given playback time,
 * accounting for mute state, empty track, fade-in, and fade-out ramps.
 */
export function computeBgmGainEnvelope(
  localTimeSec: number,
  sceneDurationSec: number,
  audio: Story3DSceneAudio
): number {
  if (audio.muted || audio.trackId === "none" || audio.volume <= 0) return 0;
  const safeDur = Math.max(0.5, sceneDurationSec);
  const t = Math.max(0, Math.min(safeDur, localTimeSec));
  let env = 1;
  if (audio.fadeInSec > 0.01 && t < audio.fadeInSec) {
    env = Math.min(env, t / audio.fadeInSec);
  }
  const rem = safeDur - t;
  if (audio.fadeOutSec > 0.01 && rem < audio.fadeOutSec) {
    env = Math.min(env, rem / audio.fadeOutSec);
  }
  return Math.max(0, Math.min(1, env * audio.volume));
}

/**
 * Self-contained offline Web Audio engine that synthesizes and mixes the built-in
 * Khmer drama music tracks and ambient beds with zero external network dependencies.
 */
export class Story3DBgmEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private padOsc: OscillatorNode | null = null;
  private padFilter: BiquadFilterNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private stepTimer: number | null = null;
  private currentTrackId: Story3DBgmTrackId = "none";
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0;
      this.musicGain.connect(this.masterGain);

      this.ambienceGain = this.ctx.createGain();
      this.ambienceGain.gain.value = 0;
      this.ambienceGain.connect(this.masterGain);
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private clearActiveNodes(): void {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    try {
      this.padOsc?.stop();
    } catch {
      // Ignore already stopped
    }
    this.padOsc?.disconnect();
    this.padOsc = null;
    this.padFilter?.disconnect();
    this.padFilter = null;

    try {
      this.noiseSource?.stop();
    } catch {
      // Ignore already stopped
    }
    this.noiseSource?.disconnect();
    this.noiseSource = null;
    this.noiseFilter?.disconnect();
    this.noiseFilter = null;
    this.currentTrackId = "none";
  }

  private startTrack(trackId: Story3DBgmTrackId): void {
    if (this.currentTrackId === trackId) return;
    this.clearActiveNodes();
    if (trackId === "none") return;

    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain || !this.ambienceGain) return;
    const meta = STORY3D_BGM_LIBRARY[trackId];
    this.currentTrackId = trackId;
    this.stepIndex = 0;

    // Warm harmonic drone/pad bed
    const padOsc = ctx.createOscillator();
    padOsc.type = trackId === "hero_drums" ? "sawtooth" : "sine";
    padOsc.frequency.value = meta.bassHz[0] ?? 130.81;
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = meta.padFilterHz * 0.55;
    const padSubGain = ctx.createGain();
    padSubGain.gain.value = 0.11;
    padOsc.connect(padFilter);
    padFilter.connect(padSubGain);
    padSubGain.connect(this.musicGain);
    padOsc.start();
    this.padOsc = padOsc;
    this.padFilter = padFilter;

    // Filtered pink-ish ambience noise layer
    if (meta.ambienceKind !== "none") {
      const bufferLen = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferLen; i += 1) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.04 * white) / 1.04;
        lastOut = data[i];
        data[i] *= 0.8;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      noise.loop = true;
      const nf = ctx.createBiquadFilter();
      nf.type = meta.ambienceKind === "crickets" || meta.ambienceKind === "chimes" ? "highpass" : "bandpass";
      nf.frequency.value =
        meta.ambienceKind === "water"
          ? 650
          : meta.ambienceKind === "breeze"
          ? 900
          : meta.ambienceKind === "crickets"
          ? 3400
          : meta.ambienceKind === "chimes"
          ? 2400
          : 420;
      const nGain = ctx.createGain();
      nGain.gain.value = 0.18;
      noise.connect(nf);
      nf.connect(nGain);
      nGain.connect(this.ambienceGain);
      noise.start();
      this.noiseSource = noise;
      this.noiseFilter = nf;
    }

    // Rhythmic pentatonic melody + percussion sequencer
    this.stepTimer = window.setInterval(() => {
      if (!this.ctx || !this.musicGain || this.currentTrackId !== trackId) return;
      const now = this.ctx.currentTime;
      const step = this.stepIndex;
      this.stepIndex += 1;

      // Rotate bass drone chord gently every 8 steps
      if (this.padOsc && meta.bassHz.length > 0 && step % 8 === 0) {
        const bFreq = meta.bassHz[Math.floor(step / 8) % meta.bassHz.length];
        this.padOsc.frequency.setTargetAtTime(bFreq, now, 0.25);
      }

      // Melodic pluck note
      if (meta.scaleHz.length > 0 && (step % 2 === 0 || trackId === "village_breeze" || trackId === "hero_drums")) {
        const noteIdx = (step * 3 + Math.floor(step / 4)) % meta.scaleHz.length;
        const freq = meta.scaleHz[noteIdx];
        const osc = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();
        osc.type = meta.wave;
        osc.frequency.setValueAtTime(freq, now);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(meta.padFilterHz, now);

        const peak = trackId === "lotus_calm" ? 0.11 : trackId === "hero_drums" ? 0.12 : 0.16;
        const decay = meta.stepMs * 0.001 * 1.45;
        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.linearRampToValueAtTime(peak, now + 0.015);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

        osc.connect(filter);
        filter.connect(noteGain);
        noteGain.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + decay + 0.04);
      }

      // Percussion drum pulse
      const drumHit = meta.drumPattern[step % Math.max(1, meta.drumPattern.length)] ?? 0;
      if (drumHit > 0.05) {
        const dOsc = this.ctx.createOscillator();
        const dGain = this.ctx.createGain();
        dOsc.type = "sine";
        dOsc.frequency.setValueAtTime(
          trackId === "hero_drums" ? 132 : trackId === "saravan_dance" ? 124 : 112,
          now
        );
        dOsc.frequency.exponentialRampToValueAtTime(42, now + 0.18);
        dGain.gain.setValueAtTime(drumHit * (trackId === "hero_drums" ? 0.34 : 0.2), now);
        dGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        dOsc.connect(dGain);
        dGain.connect(this.musicGain);
        dOsc.start(now);
        dOsc.stop(now + 0.24);
      }

      // Traditional Khmer Chhing-Chhap bronze cymbal pulse on dance tracks
      if (
        (trackId === "romvong_sangkran" ||
          trackId === "saravan_dance" ||
          trackId === "royal_pinpeat") &&
        step % 2 === 1
      ) {
        const isChhing = step % 4 === 1;
        const cOsc = this.ctx.createOscillator();
        const cGain = this.ctx.createGain();
        cOsc.type = "triangle";
        cOsc.frequency.setValueAtTime(isChhing ? 2637 : 2093, now);
        const cDur = isChhing ? 0.19 : 0.07;
        cGain.gain.setValueAtTime(0.0001, now);
        cGain.gain.linearRampToValueAtTime(isChhing ? 0.065 : 0.05, now + 0.005);
        cGain.gain.exponentialRampToValueAtTime(0.0001, now + cDur);
        cOsc.connect(cGain);
        cGain.connect(this.musicGain);
        cOsc.start(now);
        cOsc.stop(now + cDur + 0.02);
      }
    }, meta.stepMs);
  }

  public sync(
    active: boolean,
    audio: Story3DSceneAudio,
    localTimeSec: number,
    sceneDurationSec: number,
    globalMuted: boolean
  ): void {
    if (!active || globalMuted || audio.muted || audio.trackId === "none") {
      if (this.ctx && this.musicGain && this.ambienceGain) {
        const now = this.ctx.currentTime;
        this.musicGain.gain.setTargetAtTime(0, now, 0.08);
        this.ambienceGain.gain.setTargetAtTime(0, now, 0.08);
      }
      if (!active || audio.trackId === "none") {
        this.clearActiveNodes();
      }
      return;
    }

    this.startTrack(audio.trackId);
    if (!this.ctx || !this.musicGain || !this.ambienceGain) return;
    const now = this.ctx.currentTime;
    const musicLevel = computeBgmGainEnvelope(localTimeSec, sceneDurationSec, audio);
    const envFactor = audio.volume > 0.001 ? musicLevel / audio.volume : 1;
    const ambLevel = Math.max(0, Math.min(1, audio.ambienceVolume * envFactor));
    this.musicGain.gain.setTargetAtTime(musicLevel * 0.65, now, 0.08);
    this.ambienceGain.gain.setTargetAtTime(ambLevel * 0.55, now, 0.12);
  }

  public stop(): void {
    if (this.ctx && this.musicGain && this.ambienceGain) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.setTargetAtTime(0, now, 0.05);
      this.ambienceGain.gain.setTargetAtTime(0, now, 0.05);
    }
    this.clearActiveNodes();
  }

  public dispose(): void {
    this.clearActiveNodes();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.musicGain = null;
    this.ambienceGain = null;
  }
}

export type KhmerInstrumentSoundFamily =
  | "gong"
  | "xylophone"
  | "string_pluck"
  | "string_bow"
  | "wind"
  | "drum"
  | "cymbal";

let _khmerChimeCtx: AudioContext | null = null;

/**
 * Plays a short, pleasant procedural Khmer pentatonic Web Audio sound when a
 * user clicks or activates any traditional Khmer musical instrument prop.
 * Zero external audio files required.
 */
export function playKhmerInstrumentChime(
  family: KhmerInstrumentSoundFamily,
  globalMuted = false
): void {
  if (globalMuted || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!_khmerChimeCtx) _khmerChimeCtx = new AudioCtx();
    const ctx = _khmerChimeCtx;
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    const baseFreq = pentatonic[Math.floor(Math.random() * pentatonic.length)];

    if (family === "drum") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(148, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.28);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.34);
      return;
    }

    if (family === "cymbal") {
      for (const [offset, freq, dur] of [
        [0, 2637, 0.26],
        [0.14, 2093, 0.14],
      ] as const) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + offset);
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.linearRampToValueAtTime(0.11, now + offset + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + dur + 0.03);
      }
      return;
    }

    const playNote = (freq: number, startOff: number, dur: number, wave: OscillatorType, peak: number) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + startOff);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(family === "wind" ? 1300 : family === "gong" ? 1100 : 1900, now + startOff);
      gain.gain.setValueAtTime(0.0001, now + startOff);
      gain.gain.linearRampToValueAtTime(peak, now + startOff + (family === "string_bow" || family === "wind" ? 0.06 : 0.012));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOff + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOff);
      osc.stop(now + startOff + dur + 0.04);
    };

    if (family === "gong") {
      playNote(baseFreq * 0.5, 0, 0.95, "sine", 0.22);
      playNote(baseFreq, 0, 0.65, "triangle", 0.12);
    } else if (family === "xylophone") {
      playNote(baseFreq * 1.5, 0, 0.34, "triangle", 0.17);
      playNote(baseFreq * 2, 0.09, 0.38, "triangle", 0.14);
    } else if (family === "string_pluck") {
      playNote(baseFreq, 0, 0.52, "sawtooth", 0.09);
      playNote(baseFreq * 1.25, 0.11, 0.48, "triangle", 0.11);
    } else if (family === "string_bow") {
      playNote(baseFreq, 0, 0.72, "sawtooth", 0.075);
    } else {
      playNote(baseFreq * 1.5, 0, 0.62, "sine", 0.16);
    }
  } catch {
    // Ignore autoplay restrictions silently
  }
}
