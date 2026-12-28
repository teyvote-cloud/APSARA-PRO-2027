import {
  STORY3D_BGM_LIBRARY,
  STORY3D_BGM_TRACK_IDS,
  type Story3DBgmTrackId,
} from "./story3dAudio.ts";

export type BackgroundLoopMode = "one" | "all" | "off";

export type BuiltInBackgroundTrackId = Exclude<Story3DBgmTrackId, "none">;

export const CUSTOM_BACKGROUND_TRACK_ID = "custom_file" as const;

export type BackgroundTrackSelectionId =
  | BuiltInBackgroundTrackId
  | typeof CUSTOM_BACKGROUND_TRACK_ID;

export interface BackgroundAudioSettings {
  trackId: BuiltInBackgroundTrackId;
  volume: number; // 0..1
  muted: boolean;
  loopMode: BackgroundLoopMode;
}

export const BACKGROUND_AUDIO_STORAGE_KEY = "khmer-drama-bg-audio-v1";
export const BACKGROUND_AUDIO_EVENT = "khmer-drama:bg-audio-changed";

export const BUILT_IN_BACKGROUND_TRACK_IDS: readonly BuiltInBackgroundTrackId[] =
  STORY3D_BGM_TRACK_IDS.filter(
    (id): id is BuiltInBackgroundTrackId => id !== "none"
  );

export const DEFAULT_BACKGROUND_AUDIO_SETTINGS: BackgroundAudioSettings = {
  trackId: "lotus_calm",
  volume: 0.45,
  muted: false,
  loopMode: "one",
};

export const BACKGROUND_LOOP_MODE_OPTIONS: ReadonlyArray<{
  mode: BackgroundLoopMode;
  labelKm: string;
  titleKm: string;
}> = [
  { mode: "one", labelKm: "Loop 1", titleKm: "ចាក់ឡើងវិញបទនេះដដែល" },
  { mode: "all", labelKm: "Loop ទាំងអស់", titleKm: "ចាក់បន្តបន្ទាប់គ្រប់បទ" },
  { mode: "off", labelKm: "ម្ដងគត់", titleKm: "ចាក់ម្ដងហើយឈប់" },
];

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function isBuiltInBackgroundTrackId(
  value: unknown
): value is BuiltInBackgroundTrackId {
  return (
    typeof value === "string" &&
    value !== "none" &&
    value in STORY3D_BGM_LIBRARY
  );
}

export function isBackgroundLoopMode(value: unknown): value is BackgroundLoopMode {
  return value === "one" || value === "all" || value === "off";
}

export function normalizeBackgroundAudioSettings(
  raw?: Partial<BackgroundAudioSettings> | null
): BackgroundAudioSettings {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_BACKGROUND_AUDIO_SETTINGS };
  }
  return {
    trackId: isBuiltInBackgroundTrackId(raw.trackId)
      ? raw.trackId
      : DEFAULT_BACKGROUND_AUDIO_SETTINGS.trackId,
    volume:
      typeof raw.volume === "number" && Number.isFinite(raw.volume)
        ? clamp(raw.volume, 0, 1)
        : DEFAULT_BACKGROUND_AUDIO_SETTINGS.volume,
    muted: Boolean(raw.muted),
    loopMode: isBackgroundLoopMode(raw.loopMode)
      ? raw.loopMode
      : DEFAULT_BACKGROUND_AUDIO_SETTINGS.loopMode,
  };
}

export function loadBackgroundAudioSettings(): BackgroundAudioSettings {
  if (typeof window === "undefined") {
    return { ...DEFAULT_BACKGROUND_AUDIO_SETTINGS };
  }
  try {
    const raw = window.localStorage.getItem(BACKGROUND_AUDIO_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_BACKGROUND_AUDIO_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<BackgroundAudioSettings>;
    return normalizeBackgroundAudioSettings(parsed);
  } catch {
    return { ...DEFAULT_BACKGROUND_AUDIO_SETTINGS };
  }
}

export function saveBackgroundAudioSettings(
  next: BackgroundAudioSettings
): BackgroundAudioSettings {
  const clean = normalizeBackgroundAudioSettings(next);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        BACKGROUND_AUDIO_STORAGE_KEY,
        JSON.stringify(clean)
      );
      window.dispatchEvent(
        new CustomEvent<BackgroundAudioSettings>(BACKGROUND_AUDIO_EVENT, {
          detail: clean,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }
  return clean;
}

/**
 * Returns the natural loop cycle duration (seconds) for a built-in synthesized track
 * (32 musical steps = 4 bars of 8 steps, rounded to whole seconds).
 */
export function resolveTrackCycleDurationSec(
  trackId: BuiltInBackgroundTrackId
): number {
  const meta = STORY3D_BGM_LIBRARY[trackId];
  return Math.max(8, Math.round((meta.stepMs * 48) / 1000));
}

export function cycleBackgroundLoopMode(
  current: BackgroundLoopMode
): BackgroundLoopMode {
  if (current === "one") return "all";
  if (current === "all") return "off";
  return "one";
}

export function resolveSteppedTrackId(
  currentId: BackgroundTrackSelectionId,
  direction: 1 | -1,
  hasCustomTrack: boolean
): BackgroundTrackSelectionId {
  const list: BackgroundTrackSelectionId[] = hasCustomTrack
    ? [...BUILT_IN_BACKGROUND_TRACK_IDS, CUSTOM_BACKGROUND_TRACK_ID]
    : [...BUILT_IN_BACKGROUND_TRACK_IDS];
  const idx = list.indexOf(currentId);
  if (idx === -1) return list[0];
  const nextIdx = (idx + direction + list.length) % list.length;
  return list[nextIdx];
}

/**
 * Determines what should happen when the current background track finishes a playback cycle.
 */
export function resolveTrackEndAction(
  currentId: BackgroundTrackSelectionId,
  loopMode: BackgroundLoopMode,
  hasCustomTrack: boolean
): { action: "stop" } | { action: "restart" } | { action: "switch"; trackId: BackgroundTrackSelectionId } {
  if (loopMode === "off") {
    return { action: "stop" };
  }
  if (loopMode === "one") {
    return { action: "restart" };
  }
  const nextId = resolveSteppedTrackId(currentId, 1, hasCustomTrack);
  if (nextId === currentId) {
    return { action: "restart" };
  }
  return { action: "switch", trackId: nextId };
}

export function formatTrackTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
