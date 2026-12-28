import { loadClickSoundSettings } from "./uiClickSound";

export type BubbleActorKind = "doll" | "wildlife" | "vehicle";

const CROWNED_DOLL_IDS = new Set([
  "apsara",
  "lotus",
  "hanuman",
  "golden_khmer",
  "golden_khmer_boy",
]);

export interface CloudBubbleAnchorLayout {
  left: number;
  top: number;
  tailOffsetX: number;
  tailVisible: boolean;
}

export interface ComputeCloudBubbleAnchorInput {
  screenX: number;
  screenY: number;
  bubbleWidth: number;
  bubbleHeight: number;
  stageWidth: number;
  stageHeight: number;
  marginX?: number;
  marginTop?: number;
  tailHeight?: number;
  gapAboveHead?: number;
}

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

/**
 * Resolves the world-space Y anchor just above an actor's head/crown (and above floating cues)
 * so the speech cloud's pointed tail aims cleanly at the top of the character without clipping.
 */
export function resolveActorBubbleAnchorY(
  kind: BubbleActorKind,
  scale: number,
  characterId?: string
): number {
  const safeScale = Number.isFinite(scale) && scale > 0 ? scale : 1;
  if (kind === "wildlife") return 1.38 * safeScale;
  if (kind === "vehicle") return 1.54 * safeScale;
  const hasCrown = Boolean(characterId && CROWNED_DOLL_IDS.has(characterId));
  return (hasCrown ? 1.82 : 1.6) * safeScale;
}

/**
 * Computes clamped viewport coordinates for a speech cloud positioned above a character's head
 * while dynamically offsetting the pointed triangular tail so it always points straight back
 * toward the character even when the bubble is clamped near the left/right edges of the stage.
 */
export function computeCloudBubbleAnchorLayout(
  input: ComputeCloudBubbleAnchorInput
): CloudBubbleAnchorLayout {
  const marginX = input.marginX ?? 14;
  const marginTop = input.marginTop ?? 46;
  const tailHeight = input.tailHeight ?? 14;
  const gapAboveHead = input.gapAboveHead ?? 6;
  const halfW = Math.max(24, input.bubbleWidth * 0.5);
  const minCenterX = marginX + halfW;
  const maxCenterX = Math.max(minCenterX, input.stageWidth - marginX - halfW);
  const left = clamp(input.screenX, minCenterX, maxCenterX);

  const minBottomY = Math.max(marginTop + input.bubbleHeight, tailHeight + 24);
  const maxBottomY = Math.max(minBottomY, input.stageHeight - 16);
  const rawBottomY = input.screenY - tailHeight - gapAboveHead;
  const top = clamp(rawBottomY, minBottomY, maxBottomY);

  const maxTailOffset = Math.max(0, halfW - 22);
  const tailOffsetX = clamp(input.screenX - left, -maxTailOffset, maxTailOffset);
  const tailVisible =
    input.screenX >= marginX - 10 && input.screenX <= input.stageWidth - marginX + 10;

  return {
    left: Math.round(left * 10) / 10,
    top: Math.round(top * 10) / 10,
    tailOffsetX: Math.round(tailOffsetX * 10) / 10,
    tailVisible,
  };
}

/**
 * Splits a Khmer or Latin subtitle line into crisp, short spoken phrases so Social Life
 * mode can pop up bite-sized lines at the bottom of the 3D stage.
 */
export function splitSubtitleIntoShortPhrases(text: string, maxChars = 46): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const limit = Math.max(18, Math.min(80, Math.round(maxChars)));

  // Split on natural sentence/clause punctuation (Khmer khan ។, !, ?, ellipsis, semicolon, comma)
  const rawClauses = cleaned
    .split(/(?<=[។!?…;—])\s*|\s*,\s*/u)
    .map((c) => c.trim())
    .filter(Boolean);

  const phrases: string[] = [];
  const pushWithWrap = (clause: string): void => {
    if (clause.length <= limit) {
      phrases.push(clause);
      return;
    }
    const words = clause.split(/\s+/).filter(Boolean);
    if (words.length > 1) {
      let current = "";
      for (const word of words) {
        const next = current ? `${current} ${word}` : word;
        if (next.length > limit && current) {
          phrases.push(current);
          current = word;
        } else {
          current = next;
        }
      }
      if (current) phrases.push(current);
      return;
    }
    // Single unbroken Khmer clause longer than limit: slice softly by word segment if available
    const SegCtor = (
      Intl as unknown as {
        Segmenter?: new (
          loc?: string,
          opts?: { granularity: string }
        ) => { segment: (s: string) => Iterable<{ segment: string }> };
      }
    ).Segmenter;
    if (typeof SegCtor === "function") {
      try {
        const seg = new SegCtor("km", { granularity: "word" });
        let current = "";
        for (const part of seg.segment(clause)) {
          if (current.length + part.segment.length > limit && current.trim()) {
            phrases.push(current.trim());
            current = part.segment;
          } else {
            current += part.segment;
          }
        }
        if (current.trim()) phrases.push(current.trim());
        return;
      } catch {
        // fallback below
      }
    }
    let idx = 0;
    while (idx < clause.length) {
      phrases.push(clause.slice(idx, idx + limit).trim());
      idx += limit;
    }
  };

  for (const clause of rawClauses) {
    pushWithWrap(clause);
  }
  return phrases.filter(Boolean);
}

/**
 * Picks which short spoken phrase should be popped up at a given timestamp.
 * Automatically cycles smoothly every ~2.3s so short dialogue phrases pop crisply.
 */
export function pickShortSubtitlePhrase(params: {
  text: string;
  timeSec: number;
  phraseDurationSec?: number;
  maxChars?: number;
}): { phrase: string; index: number; total: number } {
  const phrases = splitSubtitleIntoShortPhrases(params.text, params.maxChars ?? 44);
  if (phrases.length === 0) {
    return { phrase: "", index: -1, total: 0 };
  }
  if (phrases.length === 1) {
    return { phrase: phrases[0], index: 0, total: 1 };
  }
  const dur = Math.max(1.2, params.phraseDurationSec ?? 2.3);
  const safeTime = Math.max(0, Number.isFinite(params.timeSec) ? params.timeSec : 0);
  const index = Math.floor(safeTime / dur) % phrases.length;
  return {
    phrase: phrases[index],
    index,
    total: phrases.length,
  };
}

const TRAILING_PUNCT_RE = /^[!！?？។….,，、៖;；:៖៎”’"'»)\]}>]+$/u;

/**
 * Splits Khmer or Latin dialogue text into crisp individual words suitable for
 * popping up 1 word at a time during conversations.
 * Uses Intl.Segmenter("km", { granularity: "word" }) when available and keeps
 * trailing punctuation attached to the preceding word so tone marks stay intact.
 */
export function splitSubtitleIntoWords(text: string): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];

  const SegCtor = (
    Intl as unknown as {
      Segmenter?: new (
        loc?: string,
        opts?: { granularity: string }
      ) => {
        segment: (s: string) => Iterable<{ segment: string; isWordLike?: boolean }>;
      };
    }
  ).Segmenter;

  if (typeof SegCtor === "function") {
    try {
      const seg = new SegCtor("km", { granularity: "word" });
      const words: string[] = [];
      let pendingLeadingPunct = "";
      let prevWasSpace = false;

      for (const part of seg.segment(cleaned)) {
        const token = part.segment;
        if (!token) continue;
        if (/^\s+$/u.test(token)) {
          prevWasSpace = true;
          continue;
        }
        if (part.isWordLike) {
          words.push(pendingLeadingPunct ? `${pendingLeadingPunct}${token}` : token);
          pendingLeadingPunct = "";
          prevWasSpace = false;
        } else if (words.length > 0 && !prevWasSpace && TRAILING_PUNCT_RE.test(token)) {
          words[words.length - 1] += token;
        } else if (words.length > 0 && /^[.…!?។៖៎]+$/u.test(token)) {
          words[words.length - 1] += token;
        } else if (/^[\p{P}\p{S}]+$/u.test(token) && token.trim() !== "") {
          if (words.length > 0 && !prevWasSpace) {
            words[words.length - 1] += token;
          } else {
            pendingLeadingPunct += token;
          }
        }
      }
      if (words.length > 0) return words;
    } catch {
      // Fall through to whitespace split
    }
  }

  return cleaned.split(/\s+/).filter(Boolean);
}

/**
 * Picks a single dialogue word to display at a given timestamp.
 * - When `totalDurationSec` is provided and `loop` is false, spreads all words
 *   evenly across the speaking turn so every word pops cleanly before turn handoff.
 * - Otherwise cycles through words at `wordDurationSec` (default 0.48s).
 */
export function pickSingleSubtitleWord(params: {
  text: string;
  timeSec: number;
  wordDurationSec?: number;
  totalDurationSec?: number;
  loop?: boolean;
}): { word: string; index: number; total: number } {
  const words = splitSubtitleIntoWords(params.text);
  if (words.length === 0) {
    return { word: "", index: -1, total: 0 };
  }
  if (words.length === 1) {
    return { word: words[0], index: 0, total: 1 };
  }

  const safeTime = Math.max(0, Number.isFinite(params.timeSec) ? params.timeSec : 0);
  const shouldLoop = params.loop ?? !(params.totalDurationSec && params.totalDurationSec > 0);

  if (!shouldLoop && params.totalDurationSec && params.totalDurationSec > 0) {
    const progress = Math.min(0.99999, safeTime / params.totalDurationSec);
    const index = Math.floor(progress * words.length);
    return {
      word: words[index],
      index,
      total: words.length,
    };
  }

  const dur = Math.max(0.2, params.wordDurationSec ?? 0.48);
  const index = Math.floor(safeTime / dur) % words.length;
  return {
    word: words[index],
    index,
    total: words.length,
  };
}

export interface Story3DSubtitleTimingResult {
  shouldShow: boolean;
  timeSec: number;
  totalDurationSec?: number;
  wordDurationSec: number;
  loop: boolean;
  progress: number;
  effectiveDurationSec: number;
  isVoiceLocked: boolean;
}

/**
 * Resolves exact popping-subtitle timing for Story 3D scenes so the text
 * starts, progresses, and finishes over the exact same duration (seconds)
 * as the character's voice audio clip.
 */
export function resolveStory3DSubtitleTiming(params: {
  isPlaying: boolean;
  isVoicePreviewing?: boolean;
  localTimeSec: number;
  sceneDurationSec: number;
  voiceDurationSec?: number | null;
  voiceCurrentTimeSec?: number | null;
  voiceEnded?: boolean;
  wallTimeSec: number;
  idleWordDurationSec?: number;
}): Story3DSubtitleTimingResult {
  const safeIdleWordDur = Math.max(0.2, params.idleWordDurationSec ?? 0.48);
  const safeSceneDur = Math.max(
    0.5,
    Number.isFinite(params.sceneDurationSec) ? params.sceneDurationSec : 5
  );
  const hasVoice =
    typeof params.voiceDurationSec === "number" &&
    Number.isFinite(params.voiceDurationSec) &&
    params.voiceDurationSec > 0.1;
  const safeVoiceDur = hasVoice ? (params.voiceDurationSec as number) : 0;

  if (hasVoice && (params.isVoicePreviewing || params.isPlaying)) {
    const rawTime =
      typeof params.voiceCurrentTimeSec === "number" &&
      Number.isFinite(params.voiceCurrentTimeSec)
        ? params.voiceCurrentTimeSec
        : params.isVoicePreviewing
          ? 0
          : params.localTimeSec;
    const clampedTime = Math.max(0, rawTime);
    const ended = Boolean(params.voiceEnded) || clampedTime >= safeVoiceDur;
    const progress = ended ? 1 : Math.min(1, clampedTime / safeVoiceDur);
    return {
      shouldShow: !ended,
      timeSec: Math.min(clampedTime, safeVoiceDur),
      totalDurationSec: safeVoiceDur,
      wordDurationSec: safeIdleWordDur,
      loop: false,
      progress,
      effectiveDurationSec: safeVoiceDur,
      isVoiceLocked: true,
    };
  }

  if (params.isPlaying) {
    const clampedTime = Math.max(
      0,
      Number.isFinite(params.localTimeSec) ? params.localTimeSec : 0
    );
    const ended = clampedTime >= safeSceneDur;
    return {
      shouldShow: !ended,
      timeSec: Math.min(clampedTime, safeSceneDur),
      totalDurationSec: safeSceneDur,
      wordDurationSec: safeIdleWordDur,
      loop: false,
      progress: ended ? 1 : Math.min(1, clampedTime / safeSceneDur),
      effectiveDurationSec: safeSceneDur,
      isVoiceLocked: false,
    };
  }

  return {
    shouldShow: true,
    timeSec: Math.max(0, Number.isFinite(params.wallTimeSec) ? params.wallTimeSec : 0),
    totalDurationSec: undefined,
    wordDurationSec: safeIdleWordDur,
    loop: true,
    progress: 0,
    effectiveDurationSec: hasVoice ? safeVoiceDur : safeSceneDur,
    isVoiceLocked: false,
  };
}

let sharedPopCtx: AudioContext | null = null;
let lastPopSoundMs = 0;

function getPopAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  try {
    if (!sharedPopCtx || sharedPopCtx.state === "closed") {
      sharedPopCtx = new Ctor();
    }
    if (sharedPopCtx.state === "suspended") {
      void sharedPopCtx.resume().catch(() => {});
    }
    return sharedPopCtx;
  } catch {
    return null;
  }
}

export interface PlayBubblePopSoundOptions {
  muted?: boolean;
  pitchVariant?: number;
  volume?: number;
  force?: boolean;
}

/**
 * Plays a cute comic speech-cloud pop sound ("ប៉ប!") via Web Audio API whenever
 * a character dialogue cloud pops up above their head.
 * Safely no-ops in Node/SSR, when muted, or while autoplay is locked.
 */
export function playBubblePopSound(options?: PlayBubblePopSoundOptions): boolean {
  if (typeof window === "undefined") return false;
  if (!options?.force && options?.muted) return false;

  const settings = loadClickSoundSettings();
  if (!options?.force && !settings.enabled) return false;

  const nowMs = Date.now();
  if (!options?.force && nowMs - lastPopSoundMs < 90) return false;

  const ctx = getPopAudioContext();
  if (!ctx) return false;

  lastPopSoundMs = nowMs;
  const pitch = clamp(options?.pitchVariant ?? 1.0, 0.72, 1.45);
  const volume = clamp((options?.volume ?? settings.volume) * 0.9, 0.05, 0.75);

  try {
    const t = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(volume, t);
    masterGain.connect(ctx.destination);

    // Primary bouncy bubble pop sweep (low-to-high-to-soft-rest)
    const popOsc = ctx.createOscillator();
    const popEnv = ctx.createGain();
    popOsc.type = "sine";
    popOsc.frequency.setValueAtTime(280 * pitch, t);
    popOsc.frequency.exponentialRampToValueAtTime(760 * pitch, t + 0.036);
    popOsc.frequency.exponentialRampToValueAtTime(520 * pitch, t + 0.088);

    popEnv.gain.setValueAtTime(0.0001, t);
    popEnv.gain.linearRampToValueAtTime(0.32, t + 0.008);
    popEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.105);

    popOsc.connect(popEnv);
    popEnv.connect(masterGain);
    popOsc.start(t);
    popOsc.stop(t + 0.115);

    // Bright cartoon sparkle harmonic layered slightly after the pop attack
    const blipOsc = ctx.createOscillator();
    const blipEnv = ctx.createGain();
    blipOsc.type = "triangle";
    blipOsc.frequency.setValueAtTime(980 * pitch, t + 0.018);
    blipOsc.frequency.exponentialRampToValueAtTime(1480 * pitch, t + 0.068);

    blipEnv.gain.setValueAtTime(0.0001, t + 0.018);
    blipEnv.gain.linearRampToValueAtTime(0.11, t + 0.026);
    blipEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);

    blipOsc.connect(blipEnv);
    blipEnv.connect(masterGain);
    blipOsc.start(t + 0.018);
    blipOsc.stop(t + 0.095);

    window.setTimeout(() => {
      try {
        masterGain.disconnect();
      } catch {
        // Ignore teardown issues
      }
    }, 220);
    return true;
  } catch {
    return false;
  }
}
