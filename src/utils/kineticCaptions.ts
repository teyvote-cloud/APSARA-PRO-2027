import type { DramaCue } from "../types/drama";

export interface KineticWordToken {
  text: string;
  leadingSpace: string;
  weight: number;
  startNorm: number; // 0..1 within cue speech window
  endNorm: number;   // 0..1 within cue speech window
}

export interface KineticCaptionChunk {
  index: number;
  words: KineticWordToken[];
  chineseSlice: string;
  startNorm: number;
  endNorm: number;
}

export interface ActiveKineticFrame {
  chunk: KineticCaptionChunk;
  activeWordIndex: number; // index inside chunk.words
  voiceEnergy: number;     // 0..1 instantaneous vocal amplitude
  chunkProgress: number;   // 0..1 within current short chunk
}

export interface CueSpeechWindow {
  startSec: number;
  endSec: number;
  durationSec: number;
  rate: number;
  usesDubAudio: boolean;
}

export interface CueWindowOptions {
  preserveSteadyPace?: boolean;
  windowByCueId?: ReadonlyMap<string, { startSec: number; endSec: number }> | null;
}

/**
 * Resolves the exact [startSec, endSec] interval during which a cue's spoken audio plays,
 * matching live HTMLAudio playback (App.tsx) and MP4 export (normalizeCuePlaybackTiming).
 * When no dub audio is present, falls back cleanly to the cue's [startSec, endSec] box.
 */
export function resolveCueSpeechWindow(
  cue: Pick<
    DramaCue,
    "id" | "startSec" | "endSec" | "dubDurationSec" | "fitToCue" | "dubAudioBase64" | "dubAudioUrl"
  >,
  options?: {
    preserveSteadyPace?: boolean;
    windowOverride?: { startSec: number; endSec: number } | null;
  }
): CueSpeechWindow {
  const safeStart = Number.isFinite(cue.startSec) ? Math.max(0, cue.startSec) : 0;
  const safeBoxEnd =
    Number.isFinite(cue.endSec) && cue.endSec > safeStart ? cue.endSec : safeStart + 0.4;
  const cueDur = Math.max(0.4, safeBoxEnd - safeStart);

  const override = options?.windowOverride;
  if (
    override &&
    Number.isFinite(override.startSec) &&
    Number.isFinite(override.endSec) &&
    override.endSec > override.startSec
  ) {
    const oStart = Math.max(0, override.startSec);
    const oEnd = override.endSec;
    const oDur = oEnd - oStart;
    const rawAudioDur =
      typeof cue.dubDurationSec === "number" &&
      Number.isFinite(cue.dubDurationSec) &&
      cue.dubDurationSec > 0.01
        ? cue.dubDurationSec
        : oDur;
    const rate =
      !options?.preserveSteadyPace && cue.fitToCue && rawAudioDur > 0.01
        ? Math.min(1.42, Math.max(0.92, rawAudioDur / cueDur))
        : 1.0;
    return {
      startSec: oStart,
      endSec: oEnd,
      durationSec: oDur,
      rate,
      usesDubAudio: true,
    };
  }

  const hasDubAudio = Boolean(cue.dubAudioBase64 || cue.dubAudioUrl);
  const rawDubDur =
    typeof cue.dubDurationSec === "number" && Number.isFinite(cue.dubDurationSec)
      ? cue.dubDurationSec
      : 0;

  if (hasDubAudio && rawDubDur > 0.01) {
    const rate =
      !options?.preserveSteadyPace && cue.fitToCue
        ? Math.min(1.42, Math.max(0.92, rawDubDur / cueDur))
        : 1.0;
    const playedDur = rawDubDur / rate;
    return {
      startSec: safeStart,
      endSec: safeStart + playedDur,
      durationSec: playedDur,
      rate,
      usesDubAudio: true,
    };
  }

  return {
    startSec: safeStart,
    endSec: safeBoxEnd,
    durationSec: Math.max(0.05, safeBoxEnd - safeStart),
    rate: 1.0,
    usesDubAudio: false,
  };
}

/**
 * Finds the active subtitle cue at `timeSec` using exact played audio windows.
 * If two windows overlap slightly (e.g. an extended dub tail), prefers the later-starting cue
 * so the next speaker's text always appears right on time.
 */
export function findActiveCueAtTime(
  cues: readonly DramaCue[],
  timeSec: number,
  options?: CueWindowOptions
): DramaCue | null {
  let matched: DramaCue | null = null;
  let matchedStart = -Infinity;
  const preserveSteadyPace = Boolean(options?.preserveSteadyPace);
  const windowMap = options?.windowByCueId ?? null;

  for (let i = 0; i < cues.length; i++) {
    const c = cues[i];
    const win = resolveCueSpeechWindow(c, {
      preserveSteadyPace,
      windowOverride: windowMap ? windowMap.get(c.id) ?? null : null,
    });
    if (timeSec >= win.startSec && timeSec <= win.endSec) {
      if (!matched || win.startSec >= matchedStart) {
        matched = c;
        matchedStart = win.startSec;
      }
    }
  }
  return matched;
}

/**
 * Builds a normalized RMS speech envelope (0..1) directly from decoded PCM channels
 * (works identically for WAV and MP3 buffers after silence trimming).
 */
export function computeSpeechEnvelopeFromPcm(
  channel0: Float32Array,
  channel1?: Float32Array | null,
  buckets = 48
): Float32Array | null {
  const totalSamples = channel0.length;
  if (totalSamples < Math.max(16, buckets)) return null;

  const envelope = new Float32Array(buckets);
  const samplesPerBucket = Math.max(1, Math.floor(totalSamples / buckets));
  let maxRms = 0.0001;

  for (let b = 0; b < buckets; b++) {
    const startSample = b * samplesPerBucket;
    const endSample =
      b === buckets - 1
        ? totalSamples
        : Math.min(totalSamples, startSample + samplesPerBucket);
    const stride = Math.max(1, Math.floor((endSample - startSample) / 64));
    let sumSq = 0;
    let count = 0;
    for (let s = startSample; s < endSample; s += stride) {
      const sample = channel1
        ? Math.abs(channel0[s]) >= Math.abs(channel1[s])
          ? channel0[s]
          : channel1[s]
        : channel0[s];
      sumSq += sample * sample;
      count++;
    }
    const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
    envelope[b] = rms;
    if (rms > maxRms) maxRms = rms;
  }

  for (let b = 0; b < buckets; b++) {
    envelope[b] = Math.min(1, envelope[b] / maxRms);
  }
  return envelope;
}

const envelopeCache = new Map<string, Float32Array>();

/**
 * Extracts a lightweight 48-bucket RMS speech envelope (0..1) from 16-bit PCM WAV base64.
 * Cached so 60fps playback stays zero-allocation.
 */
export function getDubSpeechEnvelope(
  cueId: string,
  audioBase64?: string
): Float32Array | null {
  if (!audioBase64 || audioBase64.length < 120) return null;
  const cacheKey = `${cueId}:${audioBase64.length}:${audioBase64.slice(-24)}`;
  const hit = envelopeCache.get(cacheKey);
  if (hit) return hit;

  try {
    const bin = atob(audioBase64);
    const len = bin.length;
    if (len <= 44) return null;

    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);

    // Verify RIFF header and find "data" subchunk
    if (
      bytes[0] !== 0x52 ||
      bytes[1] !== 0x49 ||
      bytes[2] !== 0x46 ||
      bytes[3] !== 0x46
    ) {
      return null;
    }

    let offset = 12;
    let dataOffset = 44;
    let dataSize = len - 44;
    const view = new DataView(bytes.buffer);

    while (offset + 8 <= len) {
      const id =
        String.fromCharCode(bytes[offset]) +
        String.fromCharCode(bytes[offset + 1]) +
        String.fromCharCode(bytes[offset + 2]) +
        String.fromCharCode(bytes[offset + 3]);
      const size = view.getUint32(offset + 4, true);
      if (id === "data") {
        dataOffset = offset + 8;
        dataSize = Math.min(size, len - dataOffset);
        break;
      }
      offset += 8 + size;
    }

    const totalSamples = Math.floor(dataSize / 2);
    if (totalSamples < 48) return null;

    const buckets = 48;
    const envelope = new Float32Array(buckets);
    const samplesPerBucket = Math.max(1, Math.floor(totalSamples / buckets));
    let maxRms = 0.0001;

    for (let b = 0; b < buckets; b++) {
      const startSample = b * samplesPerBucket;
      const endSample =
        b === buckets - 1
          ? totalSamples
          : Math.min(totalSamples, startSample + samplesPerBucket);
      const stride = Math.max(1, Math.floor((endSample - startSample) / 64));
      let sumSq = 0;
      let count = 0;
      for (let s = startSample; s < endSample; s += stride) {
        const sample = view.getInt16(dataOffset + s * 2, true) / 32768;
        sumSq += sample * sample;
        count++;
      }
      const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
      envelope[b] = rms;
      if (rms > maxRms) maxRms = rms;
    }

    for (let b = 0; b < buckets; b++) {
      envelope[b] = Math.min(1, envelope[b] / maxRms);
    }

    if (envelopeCache.size > 160) {
      const oldest = envelopeCache.keys().next().value;
      if (oldest) envelopeCache.delete(oldest);
    }
    envelopeCache.set(cacheKey, envelope);
    return envelope;
  } catch {
    return null;
  }
}

type WordSegmenter = {
  segment: (input: string) => Iterable<{
    segment: string;
    index: number;
    isWordLike?: boolean;
  }>;
};

let cachedKmSegmenter: WordSegmenter | null | undefined;

function getKmWordSegmenter(): WordSegmenter | null {
  if (cachedKmSegmenter !== undefined) return cachedKmSegmenter;
  const hasSegmenter =
    typeof Intl !== "undefined" &&
    typeof (Intl as unknown as { Segmenter?: unknown }).Segmenter === "function";
  if (!hasSegmenter) {
    cachedKmSegmenter = null;
    return null;
  }
  const SegmenterCtor = (
    Intl as unknown as {
      Segmenter: new (
        locale: string,
        opts: { granularity: "word" | "grapheme" | "sentence" }
      ) => WordSegmenter;
    }
  ).Segmenter;
  cachedKmSegmenter = new SegmenterCtor("km", { granularity: "word" });
  return cachedKmSegmenter;
}

/**
 * Segments Khmer (or mixed) text into lexical word tokens while preserving exact original spacing.
 */
function segmentSpeechTokens(
  rawText: string
): Array<{ text: string; leadingSpace: string }> {
  const cleaned = rawText.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];

  const tokens: Array<{ text: string; leadingSpace: string }> = [];
  const segmenter = getKmWordSegmenter();

  if (segmenter) {
    let pendingSpace = "";

    for (const part of segmenter.segment(cleaned)) {
      const seg = part.segment;
      if (/^\s+$/.test(seg)) {
        pendingSpace = " ";
        continue;
      }
      const isPunctOnly = /^[\p{P}\p{S}។៕ៗ]+$/u.test(seg);
      if (isPunctOnly && tokens.length > 0 && !pendingSpace) {
        tokens[tokens.length - 1].text += seg;
        continue;
      }
      tokens.push({
        text: seg,
        leadingSpace: tokens.length === 0 ? "" : pendingSpace,
      });
      pendingSpace = "";
    }
  } else {
    const rawWords = cleaned.split(" ");
    for (let i = 0; i < rawWords.length; i++) {
      if (!rawWords[i]) continue;
      tokens.push({
        text: rawWords[i],
        leadingSpace: i === 0 ? "" : " ",
      });
    }
  }

  // Merge overly tiny 1-char Khmer particles when unspaced so bounce feels natural
  const merged: Array<{ text: string; leadingSpace: string }> = [];
  for (const tok of tokens) {
    if (
      merged.length > 0 &&
      !tok.leadingSpace &&
      tok.text.length <= 2 &&
      merged[merged.length - 1].text.length <= 5
    ) {
      merged[merged.length - 1].text += tok.text;
    } else {
      merged.push(tok);
    }
  }
  return merged;
}

/**
 * Splits Chinese dialogue proportionally into short slices matching the Khmer short chunks.
 */
function sliceChineseForChunks(
  chineseText: string,
  chunkRanges: Array<{ startNorm: number; endNorm: number }>
): string[] {
  const clean = chineseText.trim();
  if (!clean || chunkRanges.length === 0) return chunkRanges.map(() => "");
  if (chunkRanges.length === 1) return [clean];

  const chars = Array.from(clean);
  return chunkRanges.map((r, idx) => {
    const i0 =
      idx === 0 ? 0 : Math.min(chars.length, Math.round(r.startNorm * chars.length));
    const i1 =
      idx === chunkRanges.length - 1
        ? chars.length
        : Math.min(chars.length, Math.round(r.endNorm * chars.length));
    return chars.slice(i0, Math.max(i0, i1)).join("").trim();
  });
}

const kineticChunksCache = new Map<string, KineticCaptionChunk[]>();

/**
 * Builds short 2-4 word kinetic caption chunks mapped onto the voice activity envelope.
 */
export function buildKineticChunks(
  cue: DramaCue,
  envelope: Float32Array | null
): KineticCaptionChunk[] {
  const displayText = (cue.khmerText || cue.chineseText || "").trim();
  if (!displayText) return [];

  const envSig = envelope
    ? `${envelope.length}:${envelope[0].toFixed(2)}:${envelope[Math.floor(envelope.length / 2)].toFixed(2)}`
    : "noenv";
  const cacheKey = `${cue.id}::${displayText}::${cue.chineseText || ""}::${envSig}`;
  const cached = kineticChunksCache.get(cacheKey);
  if (cached) return cached;

  const tokens = segmentSpeechTokens(displayText);
  if (tokens.length === 0) return [];

  // Weight each token by audible character count (ignoring diacritic vowel signs slightly less)
  const weights = tokens.map((t) => Math.max(1.5, t.text.length));
  const totalWeight = weights.reduce((acc, w) => acc + w, 0);

  // Map cumulative acoustic energy -> normalized time [0..1]
  // Gives speech-tight start/end timing while keeping pauses responsive
  const mapProgressToAudioTime = (p: number): number => {
    if (!envelope || envelope.length < 8) return p;
    const n = envelope.length;
    const cum = new Float32Array(n + 1);
    for (let i = 0; i < n; i++) {
      // Blend actual voice RMS with a 0.16 steady floor so silences still progress smoothly
      const energy = Math.max(0.16, envelope[i]);
      cum[i + 1] = cum[i] + energy;
    }
    const totalEnergy = cum[n];
    const targetEnergy = p * totalEnergy;
    for (let i = 0; i < n; i++) {
      if (cum[i + 1] >= targetEnergy) {
        const span = Math.max(0.0001, cum[i + 1] - cum[i]);
        const frac = (targetEnergy - cum[i]) / span;
        return Math.min(1, Math.max(0, (i + frac) / n));
      }
    }
    return 1;
  };

  let runningW = 0;
  const timedTokens: KineticWordToken[] = tokens.map((tok, i) => {
    const p0 = runningW / totalWeight;
    runningW += weights[i];
    const p1 = runningW / totalWeight;
    return {
      text: tok.text,
      leadingSpace: tok.leadingSpace,
      weight: weights[i],
      startNorm: mapProgressToAudioTime(p0),
      endNorm: mapProgressToAudioTime(p1),
    };
  });

  // Group into short, punchy on-screen chunks (2-4 words or max ~22 chars, breaking on punctuation)
  const rawGroups: KineticWordToken[][] = [];
  let currentGroup: KineticWordToken[] = [];
  let currentChars = 0;

  for (const tok of timedTokens) {
    const nextChars = currentChars + tok.text.length + (tok.leadingSpace ? 1 : 0);
    const prevEndsClause =
      currentGroup.length > 0 &&
      /[។៕?!,，。？！]$/.test(currentGroup[currentGroup.length - 1].text);

    if (
      currentGroup.length > 0 &&
      (prevEndsClause || currentGroup.length >= 4 || nextChars > 22)
    ) {
      rawGroups.push(currentGroup);
      currentGroup = [];
      currentChars = 0;
    }
    currentGroup.push(tok);
    currentChars += tok.text.length + (tok.leadingSpace ? 1 : 0);
  }
  if (currentGroup.length > 0) {
    rawGroups.push(currentGroup);
  }

  // Ensure first word in every new short chunk has no dangling leading space
  const ranges = rawGroups.map((group) => ({
    startNorm: group[0].startNorm,
    endNorm: group[group.length - 1].endNorm,
  }));
  const zhSlices = sliceChineseForChunks(cue.chineseText || "", ranges);

  const built = rawGroups.map((group, idx) => ({
    index: idx,
    words: group.map((w, wi) => (wi === 0 ? { ...w, leadingSpace: "" } : w)),
    chineseSlice: zhSlices[idx] || "",
    startNorm: idx === 0 ? 0 : group[0].startNorm,
    endNorm: idx === rawGroups.length - 1 ? 1 : group[group.length - 1].endNorm,
  }));

  if (kineticChunksCache.size > 240) {
    const oldest = kineticChunksCache.keys().next().value;
    if (oldest) kineticChunksCache.delete(oldest);
  }
  kineticChunksCache.set(cacheKey, built);
  return built;
}

export interface ResolveKineticFrameOptions {
  preserveSteadyPace?: boolean;
  windowOverride?: { startSec: number; endSec: number } | null;
  envelopeOverride?: Float32Array | null;
}

/**
 * Resolves which short chunk & which active spoken word should pop at `currentTime`,
 * locked tightly to the cue's exact played audio duration.
 */
export function resolveActiveKineticFrame(
  cue: DramaCue,
  currentTime: number,
  waveformPeaks?: number[],
  peaksPerSec = 35,
  options?: ResolveKineticFrameOptions
): ActiveKineticFrame | null {
  const hasDubAudio = Boolean(cue.dubAudioBase64 || cue.dubAudioUrl);
  let envelope: Float32Array | null =
    options?.envelopeOverride ?? getDubSpeechEnvelope(cue.id, cue.dubAudioBase64);

  // Only fall back to original video waveform peaks when no dubbed Khmer audio exists,
  // so Khmer words (e.g. MP3 dubs) never warp to the original source voice rhythm.
  if (!envelope && !hasDubAudio && waveformPeaks && waveformPeaks.length > 0) {
    const sIdx = Math.max(0, Math.floor(cue.startSec * peaksPerSec));
    const eIdx = Math.min(
      waveformPeaks.length,
      Math.max(sIdx + 1, Math.ceil(cue.endSec * peaksPerSec))
    );
    const sliceLen = eIdx - sIdx;
    if (sliceLen >= 4) {
      const buckets = 32;
      const env = new Float32Array(buckets);
      let maxVal = 0.01;
      for (let b = 0; b < buckets; b++) {
        const idx = Math.min(
          eIdx - 1,
          sIdx + Math.floor((b / buckets) * sliceLen)
        );
        const val = waveformPeaks[idx] || 0;
        env[b] = val;
        if (val > maxVal) maxVal = val;
      }
      for (let b = 0; b < buckets; b++) env[b] = env[b] / maxVal;
      envelope = env;
    }
  }

  const chunks = buildKineticChunks(cue, envelope);
  if (chunks.length === 0) return null;

  const speechWin = resolveCueSpeechWindow(cue, {
    preserveSteadyPace: options?.preserveSteadyPace,
    windowOverride: options?.windowOverride,
  });
  const span = Math.max(0.05, speechWin.endSec - speechWin.startSec);
  const normTime = Math.min(1, Math.max(0, (currentTime - speechWin.startSec) / span));

  const chunk =
    chunks.find((c) => normTime >= c.startNorm && normTime <= c.endNorm) ||
    chunks[chunks.length - 1];

  let activeWordIndex = 0;
  for (let i = 0; i < chunk.words.length; i++) {
    if (normTime >= chunk.words[i].startNorm) {
      activeWordIndex = i;
    }
  }

  let voiceEnergy = 0.65;
  if (envelope && envelope.length > 0) {
    const bucketIdx = Math.min(
      envelope.length - 1,
      Math.max(0, Math.floor(normTime * envelope.length))
    );
    voiceEnergy = envelope[bucketIdx];
  } else {
    // Gentle cadence pulse when no waveform is loaded
    voiceEnergy = 0.45 + 0.45 * Math.abs(Math.sin(normTime * Math.PI * chunks.length * 2));
  }

  const chunkSpan = Math.max(0.01, chunk.endNorm - chunk.startNorm);
  const chunkProgress = Math.min(
    1,
    Math.max(0, (normTime - chunk.startNorm) / chunkSpan)
  );

  return {
    chunk,
    activeWordIndex,
    voiceEnergy,
    chunkProgress,
  };
}

export function parseHexRgb(
  hex: string
): { r: number; g: number; b: number } | null {
  if (!hex || hex === "transparent") return null;
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if ([r, g, b].some(Number.isNaN)) return null;
    return { r, g, b };
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if ([r, g, b].some(Number.isNaN)) return null;
    return { r, g, b };
  }
  return null;
}

/**
 * Generates CSS properties for a feathered subtitle backdrop whose left/right
 * (and top/bottom) edges melt smoothly into transparent shadow.
 */
export function buildFeatheredBackdropCss(
  color: string,
  opacity: number
): {
  background?: string;
  maskImage?: string;
  WebkitMaskImage?: string;
} {
  const rgb = parseHexRgb(color);
  const alpha = Math.min(0.95, Math.max(0, opacity));
  if (!rgb || alpha <= 0.01) return {};

  const { r, g, b } = rgb;
  const edgeMid = Number((alpha * 0.52).toFixed(3));
  const core = Number(alpha.toFixed(3));

  return {
    background: `linear-gradient(90deg, rgba(${r},${g},${b},0) 0%, rgba(${r},${g},${b},${edgeMid}) 15%, rgba(${r},${g},${b},${core}) 27%, rgba(${r},${g},${b},${core}) 73%, rgba(${r},${g},${b},${edgeMid}) 85%, rgba(${r},${g},${b},0) 100%)`,
    maskImage:
      "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)",
    WebkitMaskImage:
      "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)",
  };
}

export type KineticSubtitlePresetId =
  | "classic_cinematic"
  | "neon_cyber"
  | "gold_royal"
  | "clean_minimal";

export interface KineticSubtitlePresetSpec {
  id: KineticSubtitlePresetId;
  label: string;
  labelKm: string;
  descKm: string;
  swatchColor: string;
  swatchBorder: string;
  activeColor: string;
  activeStrokeColor: string;
  activeGlowCss: string;
  activeCanvasGlowColor: string;
  activeCanvasGlowBlur: number;
  activeStrokeWidthScale: number;
  spokenColor: string;
  upcomingColor: string;
  inactiveStrokeColor: string;
  inactiveStrokeWidthScale: number;
  secondaryTextColor: string;
  containerShadowCss: string;
  baseFontWeight: number;
  activeFontWeight: number;
  bounceIntensity: number;
  activeUnderlineColor?: string;
}

export const KINETIC_SUBTITLE_PRESETS: readonly KineticSubtitlePresetSpec[] = [
  {
    id: "classic_cinematic",
    label: "Classic Cinematic",
    labelKm: "ស៊ីណេម៉ាបុរាណ",
    descKm: "ពណ៌មាសស្រទន់លើអក្សរស ច្បាស់បែបភាពយន្ត",
    swatchColor: "#FCD34D",
    swatchBorder: "#B45309",
    activeColor: "#FCD34D",
    activeStrokeColor: "rgba(120, 53, 15, 0.88)",
    activeGlowCss: "0 0 12px rgba(251, 191, 36, 0.72), 0 2px 6px rgba(0, 0, 0, 0.92)",
    activeCanvasGlowColor: "rgba(251, 191, 36, 0.55)",
    activeCanvasGlowBlur: 10,
    activeStrokeWidthScale: 1.0,
    spokenColor: "#FFFFFF",
    upcomingColor: "rgba(255, 255, 255, 0.75)",
    inactiveStrokeColor: "rgba(0, 0, 0, 0.88)",
    inactiveStrokeWidthScale: 1.0,
    secondaryTextColor: "rgba(226, 232, 240, 0.92)",
    containerShadowCss: "0 2px 8px rgba(0, 0, 0, 0.98)",
    baseFontWeight: 700,
    activeFontWeight: 800,
    bounceIntensity: 1.0,
  },
  {
    id: "neon_cyber",
    label: "Neon Cyber",
    labelKm: "ណេអុងសាយប័រ",
    descKm: "ពន្លឺខៀវភ្លើង & ស្វាយភ្លឺចែងចាំង បែបទំនើប",
    swatchColor: "#22D3EE",
    swatchBorder: "#D946EF",
    activeColor: "#22D3EE",
    activeStrokeColor: "rgba(134, 25, 143, 0.94)",
    activeGlowCss:
      "0 0 14px rgba(34, 211, 238, 0.95), 0 0 26px rgba(217, 70, 239, 0.65), 0 2px 4px rgba(15, 23, 42, 0.95)",
    activeCanvasGlowColor: "rgba(34, 211, 238, 0.85)",
    activeCanvasGlowBlur: 18,
    activeStrokeWidthScale: 1.1,
    spokenColor: "#ECFEFF",
    upcomingColor: "rgba(207, 250, 254, 0.65)",
    inactiveStrokeColor: "rgba(24, 9, 46, 0.92)",
    inactiveStrokeWidthScale: 1.05,
    secondaryTextColor: "rgba(240, 171, 252, 0.94)",
    containerShadowCss: "0 0 12px rgba(34, 211, 238, 0.35), 0 2px 8px rgba(0, 0, 0, 0.95)",
    baseFontWeight: 700,
    activeFontWeight: 800,
    bounceIntensity: 1.2,
  },
  {
    id: "gold_royal",
    label: "Gold Royal",
    labelKm: "មាសរាជវាំង",
    descKm: "មាសឆ្អិនឆ្អៅ & ពណ៌ភ្លុក ថ្លៃថ្នូរបែបរាជវាំង",
    swatchColor: "#FFE066",
    swatchBorder: "#92400E",
    activeColor: "#FFE066",
    activeStrokeColor: "rgba(88, 28, 12, 0.95)",
    activeGlowCss:
      "0 0 16px rgba(245, 158, 11, 0.88), 0 0 6px rgba(254, 243, 199, 0.65), 0 2px 6px rgba(69, 26, 3, 0.96)",
    activeCanvasGlowColor: "rgba(245, 158, 11, 0.78)",
    activeCanvasGlowBlur: 14,
    activeStrokeWidthScale: 1.15,
    spokenColor: "#FEF3C7",
    upcomingColor: "rgba(253, 230, 138, 0.7)",
    inactiveStrokeColor: "rgba(48, 20, 4, 0.92)",
    inactiveStrokeWidthScale: 1.08,
    secondaryTextColor: "rgba(252, 211, 77, 0.92)",
    containerShadowCss: "0 2px 10px rgba(48, 20, 4, 0.98)",
    baseFontWeight: 700,
    activeFontWeight: 800,
    bounceIntensity: 0.75,
    activeUnderlineColor: "#F59E0B",
  },
  {
    id: "clean_minimal",
    label: "Clean Minimal",
    labelKm: "សាមញ្ញស្អាត",
    descKm: "សស្អាត ស្រាលភ្នែក ស្រមោលស្រទន់គ្មានពន្លឺខ្លាំង",
    swatchColor: "#F8FAFC",
    swatchBorder: "#64748B",
    activeColor: "#FFFFFF",
    activeStrokeColor: "rgba(15, 23, 42, 0.55)",
    activeGlowCss: "0 1px 6px rgba(15, 23, 42, 0.85)",
    activeCanvasGlowColor: "rgba(15, 23, 42, 0.35)",
    activeCanvasGlowBlur: 4,
    activeStrokeWidthScale: 0.48,
    spokenColor: "rgba(248, 250, 252, 0.92)",
    upcomingColor: "rgba(226, 232, 240, 0.48)",
    inactiveStrokeColor: "rgba(15, 23, 42, 0.45)",
    inactiveStrokeWidthScale: 0.45,
    secondaryTextColor: "rgba(226, 232, 240, 0.78)",
    containerShadowCss: "0 1px 4px rgba(0, 0, 0, 0.72)",
    baseFontWeight: 600,
    activeFontWeight: 700,
    bounceIntensity: 0.25,
    activeUnderlineColor: "rgba(255, 255, 255, 0.88)",
  },
] as const;

export const DEFAULT_KINETIC_SUBTITLE_PRESET: KineticSubtitlePresetId = "classic_cinematic";

export function normalizeKineticSubtitlePreset(
  raw: unknown
): KineticSubtitlePresetId {
  if (
    raw === "classic_cinematic" ||
    raw === "neon_cyber" ||
    raw === "gold_royal" ||
    raw === "clean_minimal"
  ) {
    return raw;
  }
  return DEFAULT_KINETIC_SUBTITLE_PRESET;
}

export function getKineticSubtitlePreset(
  id?: KineticSubtitlePresetId | string | null
): KineticSubtitlePresetSpec {
  const safeId = normalizeKineticSubtitlePreset(id);
  return (
    KINETIC_SUBTITLE_PRESETS.find((p) => p.id === safeId) ??
    KINETIC_SUBTITLE_PRESETS[0]
  );
}
