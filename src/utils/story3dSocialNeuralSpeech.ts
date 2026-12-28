import type { NeuralVoiceGenderMode } from "./neuralVoiceGender.ts";
import {
  DOLL_VOICE_HINTS,
  mapDollEmotionToApsara,
  resolveFamilyComedyApsaraVoiceProfile,
} from "./story3dDialogueAudio.ts";
import { normalizeDollEmotion, type DollEmotion } from "./roamingDollState.ts";
import type { Story3DCharacterId } from "./story3dWildlife.ts";
import { resolveCharacterAgeInfo } from "./story3dAgeDialogue.ts";

export type SocialLiveVoiceEngine = "edge" | "gemini-tts";

export const DEFAULT_SOCIAL_LIVE_VOICE_ENGINE: SocialLiveVoiceEngine = "edge";

export const SOCIAL_LIVE_VOICE_ENGINE_STORAGE_KEY = "apsara_story3d_live_voice_engine_v1";

export function parseSocialLiveVoiceEngine(
  raw: string | null | undefined
): SocialLiveVoiceEngine {
  return raw === "gemini-tts" ? "gemini-tts" : "edge";
}

export interface SocialNeuralSpeechRequest {
  actorId: string;
  characterId: Story3DCharacterId;
  text: string;
  emotion?: DollEmotion | string;
  voiceEngine?: SocialLiveVoiceEngine;
  neuralGenderMode?: NeuralVoiceGenderMode;
  neuralSteadyStyle?: boolean;
  /** True when the scene is a family-dinner moment (auto-detected from text too). */
  isFamilyDinner?: boolean;
  /** True when the scene is any family-comedy moment (auto-detected from text/emotion too). */
  isFamilyComedy?: boolean;
  /** Optional scene dialogue volume override (0..1). */
  dialogueVolume?: number;
  /** When true, never aborts/interrupts another line that is currently loading or playing. */
  preserveCurrentSpeaker?: boolean;
  /** Optional unique speaking-turn key so continuous frame loops never replay a finished line. */
  turnKey?: string;
}

export interface SocialNeuralSpeechPayload {
  text: string;
  gender: "male" | "female";
  ageGroup: "child" | "teen" | "adult" | "senior";
  ageYears?: number;
  preset: string;
  emotion: string;
  breathLevel: string;
  style?: string;
  volAdjust?: number;
  isFamilyDinnerLaugh?: boolean;
  isFamilyComedyLaugh?: boolean;
  playbackVolume?: number;
  voiceName: string;
  lang: "km";
  engine: SocialLiveVoiceEngine;
  listenModelProfile?: "gemini_4_live";
  geminiTtsModel?: "auto";
  neuralGenderMode: NeuralVoiceGenderMode;
  neuralSteadyStyle: boolean;
}

export type SocialNeuralPlaybackStatus = "idle" | "loading" | "playing" | "ended" | "error";

export interface SocialNeuralPlaybackSnapshot {
  status: SocialNeuralPlaybackStatus;
  actorId: string | null;
  text: string;
  currentTimeSec: number;
  durationSec: number;
  remainingSec: number;
  loadingElapsedSec: number;
  isBusy: boolean;
  engineUsed?: string;
  voiceId?: string;
}

export interface AudioLike {
  src: string;
  volume: number;
  paused: boolean;
  currentTime?: number;
  duration?: number;
  onended: (() => void) | null;
  onerror: (() => void) | null;
  play: () => Promise<void> | void;
  pause: () => void;
}

export interface SocialNeuralSpeechControllerOptions {
  maxCacheEntries?: number;
  minRequestGapMs?: number;
  fetchImpl?: typeof fetch;
  createObjectUrl?: (blob: Blob) => string;
  revokeObjectUrl?: (url: string) => void;
  createAudio?: () => AudioLike | null;
  nowMs?: () => number;
  /** Called when the server returns a synthesis error (e.g. missing GEMINI_API_KEY or quota limit). */
  onError?: (message: string) => void;
}

export interface SocialNeuralSpeechController {
  /** Requests live Khmer speech (Neural ខ្មែរ or Gemini Live) for the active Social Life speaker line. */
  speakLine: (req: SocialNeuralSpeechRequest) => void;
  /** Silently synthesizes & caches an upcoming reply line in the background without interrupting active speech. */
  prefetchLine: (req: SocialNeuralSpeechRequest) => void;
  /** Stops current playback and cancels any in-flight active synthesis request. */
  stop: () => void;
  /** Returns the actorId currently playing (or loaded for) audible live speech, if any. */
  getSpeakingActorId: () => string | null;
  /** Returns detailed real-time audio progress so turn-taking and subtitles wait for full speech completion. */
  getPlaybackSnapshot: () => SocialNeuralPlaybackSnapshot;
  /** Returns the underlying active HTMLAudioElement-like object for real-time lip-sync tapping. */
  getAudioElement?: () => AudioLike | null;
  /** Releases cached Blob URLs and audio resources. */
  dispose: () => void;
}

const MAX_SPEECH_CHARS = 180;
const KHMER_OR_LETTER_RE = /[\u1780-\u17FFa-zA-Z]/;

export function cleanSocialNeuralSpeechText(raw: string): string {
  return String(raw || "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_SPEECH_CHARS);
}

export function isSpeakableSocialNeuralLine(raw: string): boolean {
  const cleaned = cleanSocialNeuralSpeechText(raw);
  return cleaned.length >= 2 && KHMER_OR_LETTER_RE.test(cleaned);
}

export function buildSocialNeuralTtsPayload(
  req: SocialNeuralSpeechRequest
): SocialNeuralSpeechPayload | null {
  const cleaned = cleanSocialNeuralSpeechText(req.text);
  if (!isSpeakableSocialNeuralLine(cleaned)) return null;
  const engine: SocialLiveVoiceEngine = req.voiceEngine === "gemini-tts" ? "gemini-tts" : "edge";
  const isGeminiLive = engine === "gemini-tts";
  const hint = DOLL_VOICE_HINTS[req.characterId] ?? {
    gender: "female",
    ageGroup: "adult",
    preset: "natural_casual",
  };
  const safeEmotion = normalizeDollEmotion(
    typeof req.emotion === "string" ? req.emotion : "happy"
  );
  const mappedEmo = mapDollEmotionToApsara(safeEmotion);
  const genderMode: NeuralVoiceGenderMode = req.neuralGenderMode ?? "mixed";
  const steadyStyle = isGeminiLive ? false : req.neuralSteadyStyle !== false;
  const effectiveGender: "male" | "female" =
    genderMode === "male_only"
      ? "male"
      : genderMode === "female_only"
        ? "female"
        : hint.gender;

  const ageInfo = resolveCharacterAgeInfo(req.characterId);
  const comedyProfile = resolveFamilyComedyApsaraVoiceProfile({
    characterId: req.characterId,
    text: cleaned,
    emotion: req.emotion ? String(req.emotion) : safeEmotion,
    isFamilyDinner: req.isFamilyDinner,
    isFamilyComedy: req.isFamilyComedy,
    baseVolume: req.dialogueVolume,
  });

  if (comedyProfile.isFamilyComedyLaugh) {
    return {
      text: cleaned,
      gender: effectiveGender,
      ageGroup: hint.ageGroup,
      ageYears: ageInfo.ageYears,
      preset: hint.preset,
      emotion: comedyProfile.emotion,
      breathLevel: comedyProfile.breathLevel,
      style: comedyProfile.directionEn,
      volAdjust: comedyProfile.volAdjust,
      isFamilyDinnerLaugh: true,
      isFamilyComedyLaugh: true,
      playbackVolume: comedyProfile.effectiveVolume,
      voiceName: effectiveGender === "male" ? "Piseth" : "Sreymom",
      lang: "km",
      engine,
      ...(isGeminiLive
        ? { listenModelProfile: "gemini_4_live" as const, geminiTtsModel: "auto" as const }
        : {}),
      neuralGenderMode: genderMode,
      neuralSteadyStyle: false,
    };
  }

  return {
    text: cleaned,
    gender: effectiveGender,
    ageGroup: hint.ageGroup,
    ageYears: ageInfo.ageYears,
    preset: hint.preset,
    emotion: steadyStyle ? "natural" : mappedEmo.emotion,
    breathLevel: steadyStyle ? "natural" : mappedEmo.breathLevel,
    playbackVolume:
      typeof req.dialogueVolume === "number" && Number.isFinite(req.dialogueVolume)
        ? Math.max(0, Math.min(1, Number((req.dialogueVolume * 0.94).toFixed(2))))
        : 0.94,
    voiceName: effectiveGender === "male" ? "Piseth" : "Sreymom",
    lang: "km",
    engine,
    ...(isGeminiLive
      ? { listenModelProfile: "gemini_4_live" as const, geminiTtsModel: "auto" as const }
      : {}),
    neuralGenderMode: genderMode,
    neuralSteadyStyle: steadyStyle,
  };
}

export function buildSocialNeuralCacheKey(payload: SocialNeuralSpeechPayload): string {
  return [
    payload.engine,
    payload.listenModelProfile ?? "",
    payload.gender,
    payload.ageGroup,
    payload.ageYears ?? "",
    payload.emotion,
    payload.isFamilyDinnerLaugh ? "dl1" : "dl0",
    payload.neuralGenderMode,
    payload.neuralSteadyStyle ? "1" : "0",
    payload.text,
  ].join("|");
}

function readAudioTime(val: number | undefined): number {
  return typeof val === "number" && Number.isFinite(val) && val >= 0 ? val : 0;
}

/**
 * Single-speaker live Khmer Neural TTS controller for Story 3D Social Life mode.
 * Reuses the server's real `/api/tts/listen` (`msedge-tts` Piseth/Sreymom) endpoint,
 * caches synthesized WAV blobs in memory, supports non-interrupting background
 * prefetching of the partner's reply, shares in-flight promises, and exposes real-time
 * playback progress so characters finish speaking every sentence smoothly before replying.
 */
export function createSocialNeuralSpeechController(
  options?: SocialNeuralSpeechControllerOptions
): SocialNeuralSpeechController {
  const maxCacheEntries = Math.max(8, options?.maxCacheEntries ?? 96);
  const minRequestGapMs = Math.max(0, options?.minRequestGapMs ?? 120);
  const fetchImpl = options?.fetchImpl ?? (typeof fetch === "function" ? fetch : undefined);
  const createObjectUrl =
    options?.createObjectUrl ??
    ((blob: Blob) =>
      typeof URL !== "undefined" && typeof URL.createObjectURL === "function"
        ? URL.createObjectURL(blob)
        : "");
  const revokeObjectUrl =
    options?.revokeObjectUrl ??
    ((url: string) => {
      if (url && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
      }
    });
  const createAudio =
    options?.createAudio ??
    (() => (typeof Audio !== "undefined" ? (new Audio() as unknown as AudioLike) : null));
  const nowMs = options?.nowMs ?? (() => Date.now());
  const onError = options?.onError;

  const cache = new Map<string, { url: string; engineUsed?: string; voiceId?: string }>();
  const inflightPrefetches = new Map<
    string,
    {
      promise: Promise<{ url: string; engineUsed?: string; voiceId?: string } | null>;
      controller: AbortController | null;
    }
  >();
  const failedPrefetches = new Map<string, number>();
  const PREFETCH_RETRY_COOLDOWN_MS = 12000;
  let audioEl: AudioLike | null = null;
  let activeAbort: AbortController | null = null;
  let requestSeq = 0;
  let speakingActorId: string | null = null;
  let activeActorId: string | null = null;
  let activeText = "";
  let activeEngineUsed: string | undefined;
  let activeVoiceId: string | undefined;
  let activeStatus: SocialNeuralPlaybackStatus = "idle";
  let loadStartedMs = 0;
  let lastTriggerKey = "";
  let lastTurnKey = "";
  let lastTriggerMs = -Infinity;
  let lastNetworkRequestMs = -Infinity;
  let lastErrorMsg = "";
  let lastErrorMs = -Infinity;
  let disposed = false;

  const emitError = (msg: string): void => {
    if (!onError || disposed) return;
    const clean = String(msg || "").trim();
    if (!clean) return;
    const now = nowMs();
    if (clean === lastErrorMsg && now - lastErrorMs < 5000) return;
    lastErrorMsg = clean;
    lastErrorMs = now;
    try {
      onError(clean);
    } catch {
      // ignore consumer callback error
    }
  };

  const ensureAudio = (): AudioLike | null => {
    if (disposed) return null;
    if (!audioEl) {
      audioEl = createAudio();
      if (audioEl) {
        audioEl.volume = 0.94;
        if ("preload" in audioEl) {
          (audioEl as { preload?: string }).preload = "auto";
        }
      }
    }
    return audioEl;
  };

  const setCacheEntry = (
    key: string,
    entry: { url: string; engineUsed?: string; voiceId?: string }
  ): void => {
    if (cache.has(key)) {
      cache.delete(key);
    }
    cache.set(key, entry);
    while (cache.size > maxCacheEntries) {
      const oldestKey = cache.keys().next().value;
      if (oldestKey === undefined) break;
      const oldEntry = cache.get(oldestKey);
      cache.delete(oldestKey);
      if (oldEntry?.url) revokeObjectUrl(oldEntry.url);
    }
  };

  const getCachedEntry = (
    key: string
  ): { url: string; engineUsed?: string; voiceId?: string } | null => {
    const hit = cache.get(key);
    if (!hit) return null;
    cache.delete(key);
    cache.set(key, hit);
    return hit;
  };

  const playUrl = (
    seq: number,
    actorId: string,
    text: string,
    entry: { url: string; engineUsed?: string; voiceId?: string },
    playbackVolume?: number
  ): void => {
    if (disposed || seq !== requestSeq) return;
    const el = ensureAudio();
    if (!el) {
      activeStatus = "error";
      speakingActorId = null;
      return;
    }
    try {
      el.pause();
    } catch {
      // ignore
    }
    if (typeof playbackVolume === "number" && Number.isFinite(playbackVolume)) {
      el.volume = Math.max(0, Math.min(1, playbackVolume));
    }
    el.src = entry.url;
    speakingActorId = actorId;
    activeActorId = actorId;
    activeText = text;
    activeEngineUsed = entry.engineUsed;
    activeVoiceId = entry.voiceId;
    activeStatus = "playing";
    el.onended = () => {
      if (seq === requestSeq) {
        speakingActorId = null;
        activeStatus = "ended";
      }
    };
    el.onerror = () => {
      if (seq === requestSeq) {
        speakingActorId = null;
        activeStatus = "error";
      }
    };
    try {
      const playRes = el.play();
      if (playRes && typeof (playRes as Promise<void>).catch === "function") {
        (playRes as Promise<void>).catch((err: unknown) => {
          if (seq === requestSeq) {
            speakingActorId = null;
            activeStatus = "error";
            if (err instanceof Error && err.name === "NotAllowedError") {
              emitError("សូមចុចលើអេក្រង់ម្តង ដើម្បីអនុញ្ញាតឱ្យសំឡេង Neural ខ្មែរ ចាក់បាន");
            }
          }
        });
      }
    } catch {
      if (seq === requestSeq) {
        speakingActorId = null;
        activeStatus = "error";
      }
    }
  };

  const fetchAndCache = async (
    cacheKey: string,
    payload: SocialNeuralSpeechPayload,
    controller: AbortController | null,
    isActiveSpeaker = false
  ): Promise<{ url: string; engineUsed?: string; voiceId?: string } | null> => {
    if (!fetchImpl || disposed) return null;
    const maxTries = isActiveSpeaker ? 2 : 1;
    for (let attempt = 0; attempt < maxTries; attempt++) {
      if (disposed || controller?.signal.aborted) return null;
      if (attempt > 0) {
        await new Promise((r) => setTimeout(r, 240));
        if (disposed || controller?.signal.aborted) return null;
      }
      try {
        const res = await fetchImpl("/api/tts/listen", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, fastLive: true }),
          signal: controller?.signal,
        });
        if (!res.ok) {
          const isTransient = res.status >= 500 || res.status === 429;
          if (isTransient && attempt + 1 < maxTries && !controller?.signal.aborted) {
            continue;
          }
          if (!controller?.signal.aborted) {
            let errMessage =
              payload.engine === "gemini-tts"
                ? `Gemini Live មានបញ្ហា (HTTP ${res.status})`
                : `Neural ខ្មែរ មានបញ្ហា (HTTP ${res.status})`;
            try {
              const data = (await res.json()) as { error?: unknown } | null;
              if (data && typeof data.error === "string" && data.error.trim()) {
                errMessage = data.error.trim();
              }
            } catch {
              // ignore non-JSON error body
            }
            emitError(errMessage);
          }
          return null;
        }
        const engineUsed = res.headers?.get?.("X-TTS-Engine") ?? undefined;
        const voiceId = res.headers?.get?.("X-TTS-Voice") ?? undefined;
        const blob = await res.blob();
        if (!blob || blob.size === 0 || disposed) return null;
        const existing = getCachedEntry(cacheKey);
        if (existing) return existing;
        const url = createObjectUrl(blob);
        if (!url) return null;
        const entry = { url, engineUsed, voiceId };
        setCacheEntry(cacheKey, entry);
        return entry;
      } catch (err) {
        if (controller?.signal.aborted || (err instanceof Error && err.name === "AbortError")) {
          return null;
        }
        if (attempt + 1 < maxTries) {
          continue;
        }
        if (err instanceof Error) {
          emitError(
            payload.engine === "gemini-tts"
              ? `មិនអាចភ្ជាប់ Gemini Live បានទេ៖ ${err.message}`
              : `មិនអាចភ្ជាប់ Neural ខ្មែរ បានទេ៖ ${err.message}`
          );
        }
        return null;
      }
    }
    return null;
  };

  const stop = (): void => {
    requestSeq += 1;
    if (activeAbort) {
      try {
        activeAbort.abort();
      } catch {
        // ignore
      }
      activeAbort = null;
    }
    if (audioEl) {
      audioEl.onended = null;
      audioEl.onerror = null;
      try {
        audioEl.pause();
      } catch {
        // ignore
      }
    }
    speakingActorId = null;
    activeActorId = null;
    activeText = "";
    activeEngineUsed = undefined;
    activeVoiceId = undefined;
    activeStatus = "idle";
    loadStartedMs = 0;
    lastTriggerKey = "";
    lastTurnKey = "";
  };

  const prefetchLine = (req: SocialNeuralSpeechRequest): void => {
    if (disposed || !fetchImpl) return;
    // Never starve the active speaker who is still loading audio right now
    if (activeStatus === "loading") return;
    const payload = buildSocialNeuralTtsPayload(req);
    if (!payload) return;
    const cacheKey = buildSocialNeuralCacheKey(payload);
    if (cache.has(cacheKey) || inflightPrefetches.has(cacheKey)) return;
    const failedAt = failedPrefetches.get(cacheKey);
    if (failedAt !== undefined && nowMs() - failedAt < PREFETCH_RETRY_COOLDOWN_MS) {
      return;
    }

    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const promise = fetchAndCache(cacheKey, payload, controller, false)
      .then((entry) => {
        if (entry) {
          failedPrefetches.delete(cacheKey);
        } else if (!controller?.signal.aborted) {
          failedPrefetches.set(cacheKey, nowMs());
        }
        return entry;
      })
      .finally(() => {
        inflightPrefetches.delete(cacheKey);
      });
    inflightPrefetches.set(cacheKey, { promise, controller });
  };

  const speakLine = (req: SocialNeuralSpeechRequest): void => {
    if (disposed) return;
    const payload = buildSocialNeuralTtsPayload(req);
    if (!payload) return;

    const triggerKey = `${req.actorId}|${payload.text}`;
    const effectiveTurnKey = req.turnKey ? `${req.actorId}|${req.turnKey}` : triggerKey;
    const now = nowMs();

    // Prevent re-triggering the same speaking turn/line.
    // When preserveCurrentSpeaker is true (continuous animation-frame loop), once a turn
    // has started loading, playing, ended, or errored, never replay it until a new turn arrives.
    if (req.preserveCurrentSpeaker) {
      if (
        (effectiveTurnKey === lastTurnKey ||
          (!req.turnKey && triggerKey === lastTriggerKey)) &&
        (activeStatus === "playing" ||
          activeStatus === "loading" ||
          activeStatus === "ended" ||
          activeStatus === "error")
      ) {
        return;
      }
    } else if (
      triggerKey === lastTriggerKey &&
      (activeStatus === "playing" ||
        activeStatus === "loading" ||
        now - lastTriggerMs < 2400)
    ) {
      return;
    }

    // When requested, never interrupt a speaker who is currently loading or playing audio
    if (
      req.preserveCurrentSpeaker &&
      (activeStatus === "loading" || activeStatus === "playing") &&
      activeActorId !== null &&
      activeActorId !== req.actorId
    ) {
      return;
    }

    const cacheKey = buildSocialNeuralCacheKey(payload);
    const cachedEntry = getCachedEntry(cacheKey);
    const inflight = inflightPrefetches.get(cacheKey);
    if (!cachedEntry && !inflight && !fetchImpl) return;
    if (!cachedEntry && !inflight && now - lastNetworkRequestMs < minRequestGapMs) {
      return;
    }

    lastTriggerKey = triggerKey;
    lastTurnKey = effectiveTurnKey;
    lastTriggerMs = now;
    requestSeq += 1;
    const seq = requestSeq;

    if (activeAbort) {
      try {
        activeAbort.abort();
      } catch {
        // ignore
      }
      activeAbort = null;
    }

    // Pause any previous audio cleanly before switching speakers
    if (audioEl && (activeStatus === "playing" || speakingActorId !== null)) {
      audioEl.onended = null;
      audioEl.onerror = null;
      try {
        audioEl.pause();
      } catch {
        // ignore
      }
      speakingActorId = null;
    }

    activeActorId = req.actorId;
    activeText = payload.text;

    if (cachedEntry) {
      loadStartedMs = 0;
      playUrl(seq, req.actorId, payload.text, cachedEntry, payload.playbackVolume);
      return;
    }

    activeStatus = "loading";
    loadStartedMs = now;

    // Seamless handoff: if this reply was already prefetched in the background, await that exact promise!
    if (inflight) {
      inflight.promise.then((entry) => {
        if (disposed || seq !== requestSeq) return;
        loadStartedMs = 0;
        if (!entry) {
          activeStatus = "error";
          speakingActorId = null;
          return;
        }
        playUrl(seq, req.actorId, payload.text, entry, payload.playbackVolume);
      });
      return;
    }

    lastNetworkRequestMs = now;
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    activeAbort = controller;

    fetchAndCache(cacheKey, payload, controller, true)
      .then((entry) => {
        if (activeAbort === controller) {
          activeAbort = null;
        }
        if (disposed || seq !== requestSeq) return;
        loadStartedMs = 0;
        if (!entry) {
          activeStatus = "error";
          speakingActorId = null;
          return;
        }
        playUrl(seq, req.actorId, payload.text, entry, payload.playbackVolume);
      })
      .catch(() => {
        if (activeAbort === controller) {
          activeAbort = null;
        }
        if (seq === requestSeq) {
          loadStartedMs = 0;
          activeStatus = "error";
          speakingActorId = null;
        }
      });
  };

  const getPlaybackSnapshot = (): SocialNeuralPlaybackSnapshot => {
    const durationSec = audioEl ? readAudioTime(audioEl.duration) : 0;
    const currentTimeSec = audioEl ? readAudioTime(audioEl.currentTime) : 0;
    const remainingSec =
      activeStatus === "playing" && durationSec > 0
        ? Math.max(0, durationSec - currentTimeSec)
        : 0;
    const loadingElapsedSec =
      activeStatus === "loading" && loadStartedMs > 0
        ? Math.max(0, (nowMs() - loadStartedMs) / 1000)
        : 0;
    return {
      status: activeStatus,
      actorId: activeActorId,
      text: activeText,
      currentTimeSec,
      durationSec,
      remainingSec,
      loadingElapsedSec,
      isBusy: activeStatus === "loading" || activeStatus === "playing",
      engineUsed: activeEngineUsed,
      voiceId: activeVoiceId,
    };
  };

  const dispose = (): void => {
    disposed = true;
    stop();
    inflightPrefetches.forEach((entry) => {
      try {
        entry.controller?.abort();
      } catch {
        // ignore
      }
    });
    inflightPrefetches.clear();
    failedPrefetches.clear();
    cache.forEach((entry) => revokeObjectUrl(entry.url));
    cache.clear();
    audioEl = null;
  };

  return {
    speakLine,
    prefetchLine,
    stop,
    getSpeakingActorId: () => speakingActorId,
    getPlaybackSnapshot,
    getAudioElement: () => audioEl,
    dispose,
  };
}
