import type { EmotionKey } from "../data/apsaraCatalog";
import type { CharacterProfile, DramaCue } from "../types/drama";

export type ScriptCueSortField = "time" | "speaker" | "emotion";
export type ScriptCueSortDirection = "asc" | "desc";
export type EmotionFilterValue = "all" | EmotionKey;

export interface ScriptCueSortOption {
  field: ScriptCueSortField;
  direction: ScriptCueSortDirection;
}

export interface EmotionIntensityMeta {
  level: number; // 0..100 expressive intensity
  shortLabelKm: string;
  tierKm: string;
  dotClass: string;
  barClass: string;
}

export const EMOTION_INTENSITY_META: Record<EmotionKey, EmotionIntensityMeta> = {
  natural: {
    level: 20,
    shortLabelKm: "ធម្មតា",
    tierKm: "ស្រាល",
    dotClass: "bg-slate-400",
    barClass: "bg-slate-400/75",
  },
  whisper_secret: {
    level: 30,
    shortLabelKm: "ខ្សឹបខ្សៀវ",
    tierKm: "ស្រាល",
    dotClass: "bg-indigo-400",
    barClass: "bg-indigo-400/80",
  },
  empathetic_comfort: {
    level: 38,
    shortLabelKm: "លួងលោម",
    tierKm: "ស្រទន់",
    dotClass: "bg-teal-400",
    barClass: "bg-teal-400/80",
  },
  singing_sweet: {
    level: 48,
    shortLabelKm: "ច្រៀងស្រទន់",
    tierKm: "មធ្យម",
    dotClass: "bg-pink-400",
    barClass: "bg-pink-400/80",
  },
  happy_laugh: {
    level: 62,
    shortLabelKm: "សប្បាយ",
    tierKm: "រស់រវើក",
    dotClass: "bg-emerald-400",
    barClass: "bg-emerald-400/85",
  },
  comedic_funny: {
    level: 66,
    shortLabelKm: "កំប្លែង",
    tierKm: "រស់រវើក",
    dotClass: "bg-lime-400",
    barClass: "bg-lime-400/85",
  },
  stern_firm: {
    level: 72,
    shortLabelKm: "ម៉ឺងម៉ាត់",
    tierKm: "ខ្លាំង",
    dotClass: "bg-amber-400",
    barClass: "bg-amber-400/85",
  },
  surprised_gasp: {
    level: 78,
    shortLabelKm: "ភ្ញាក់ផ្អើល",
    tierKm: "ខ្លាំង",
    dotClass: "bg-yellow-400",
    barClass: "bg-yellow-400/85",
  },
  sad_tearful: {
    level: 84,
    shortLabelKm: "សោកសៅ",
    tierKm: "ជ្រៅ",
    dotClass: "bg-sky-400",
    barClass: "bg-sky-400/90",
  },
  angry_intense: {
    level: 92,
    shortLabelKm: "ខឹង",
    tierKm: "ខ្លាំងបំផុត",
    dotClass: "bg-rose-500",
    barClass: "bg-rose-500/90",
  },
  crying_sobbing: {
    level: 100,
    shortLabelKm: "យំ",
    tierKm: "ខ្លាំងបំផុត",
    dotClass: "bg-violet-400",
    barClass: "bg-violet-400/95",
  },
};

/** Display order for the quick emotion filter bar (high-drama staples first). */
export const EMOTION_FILTER_ORDER: readonly EmotionKey[] = [
  "angry_intense",
  "crying_sobbing",
  "sad_tearful",
  "happy_laugh",
  "surprised_gasp",
  "stern_firm",
  "comedic_funny",
  "empathetic_comfort",
  "whisper_secret",
  "singing_sweet",
  "natural",
];

export const DEFAULT_SCRIPT_CUE_SORT: ScriptCueSortOption = {
  field: "time",
  direction: "asc",
};

export const SCRIPT_CUE_SORT_STORAGE_KEY = "apsaradub_script_sort_v1";

/**
 * Returns numeric emotional intensity (0..100) for sorting & level display.
 */
export function getEmotionIntensityLevel(emotion: EmotionKey | string | undefined): number {
  if (!emotion || !(emotion in EMOTION_INTENSITY_META)) {
    return EMOTION_INTENSITY_META.natural.level;
  }
  return EMOTION_INTENSITY_META[emotion as EmotionKey].level;
}

/**
 * Counts how many cues currently carry each emotion key.
 */
export function countCuesByEmotion(cues: readonly DramaCue[]): Record<EmotionKey, number> {
  const counts: Record<EmotionKey, number> = {
    natural: 0,
    happy_laugh: 0,
    comedic_funny: 0,
    stern_firm: 0,
    sad_tearful: 0,
    crying_sobbing: 0,
    angry_intense: 0,
    surprised_gasp: 0,
    whisper_secret: 0,
    empathetic_comfort: 0,
    singing_sweet: 0,
  };
  for (const cue of cues) {
    const key: EmotionKey =
      cue.emotion && cue.emotion in counts ? cue.emotion : "natural";
    counts[key] += 1;
  }
  return counts;
}

/**
 * Filters cues by a selected character emotion ("all" returns every cue).
 */
export function filterScriptCuesByEmotion(
  cues: readonly DramaCue[],
  filter: EmotionFilterValue
): DramaCue[] {
  if (filter === "all") return [...cues];
  return cues.filter((cue) => (cue.emotion || "natural") === filter);
}

/**
 * Safely parses persisted sort preferences from localStorage.
 */
export function parseScriptCueSortOption(raw: string | null | undefined): ScriptCueSortOption {
  if (!raw) return DEFAULT_SCRIPT_CUE_SORT;
  try {
    const parsed = JSON.parse(raw) as Partial<ScriptCueSortOption>;
    const field: ScriptCueSortField =
      parsed.field === "speaker" || parsed.field === "time" || parsed.field === "emotion"
        ? parsed.field
        : "time";
    const direction: ScriptCueSortDirection =
      parsed.direction === "desc" || parsed.direction === "asc"
        ? parsed.direction
        : "asc";
    return { field, direction };
  } catch {
    return DEFAULT_SCRIPT_CUE_SORT;
  }
}

/**
 * Flips direction when clicking the active sort field, or switches to the new
 * field (defaulting to descending for emotion intensity so dramatic peaks appear first).
 */
export function toggleScriptCueSort(
  current: ScriptCueSortOption,
  nextField: ScriptCueSortField
): ScriptCueSortOption {
  if (current.field === nextField) {
    return {
      field: nextField,
      direction: current.direction === "asc" ? "desc" : "asc",
    };
  }
  return {
    field: nextField,
    direction: nextField === "emotion" ? "desc" : "asc",
  };
}

function getResolvedSpeakerLabel(
  cue: DramaCue,
  characterNamesById: Map<string, string>
): string {
  const fromChar = characterNamesById.get(cue.speakerId)?.trim();
  if (fromChar) return fromChar;
  return (cue.speakerName || "").trim();
}

/**
 * Returns a new stably-sorted array of cues ordered by timestamp, character name,
 * or emotional intensity level. Ties always break chronologically by startSec so
 * dialogue flow remains natural.
 */
export function sortScriptCues(
  cues: readonly DramaCue[],
  option: ScriptCueSortOption,
  characters: readonly CharacterProfile[] = []
): DramaCue[] {
  if (cues.length <= 1) return [...cues];

  const dir = option.direction === "desc" ? -1 : 1;
  const characterNamesById = new Map<string, string>();
  for (const ch of characters) {
    if (ch.id && ch.name.trim()) {
      characterNamesById.set(ch.id, ch.name.trim());
    }
  }

  return cues
    .map((cue, index) => ({ cue, index }))
    .sort((a, b) => {
      if (option.field === "emotion") {
        const lvlA = getEmotionIntensityLevel(a.cue.emotion);
        const lvlB = getEmotionIntensityLevel(b.cue.emotion);
        if (lvlA !== lvlB) return (lvlA - lvlB) * dir;
        if (a.cue.startSec !== b.cue.startSec) {
          return a.cue.startSec - b.cue.startSec;
        }
        if (a.cue.endSec !== b.cue.endSec) {
          return a.cue.endSec - b.cue.endSec;
        }
        return a.index - b.index;
      }

      if (option.field === "speaker") {
        const nameA = getResolvedSpeakerLabel(a.cue, characterNamesById);
        const nameB = getResolvedSpeakerLabel(b.cue, characterNamesById);
        const nameCmp = nameA.localeCompare(nameB, "km", {
          sensitivity: "base",
          numeric: true,
        });
        if (nameCmp !== 0) return nameCmp * dir;
        // Keep a character's lines in chronological order when tied on name
        if (a.cue.startSec !== b.cue.startSec) {
          return a.cue.startSec - b.cue.startSec;
        }
        if (a.cue.endSec !== b.cue.endSec) {
          return a.cue.endSec - b.cue.endSec;
        }
        return a.index - b.index;
      }

      if (a.cue.startSec !== b.cue.startSec) {
        return (a.cue.startSec - b.cue.startSec) * dir;
      }
      if (a.cue.endSec !== b.cue.endSec) {
        return (a.cue.endSec - b.cue.endSec) * dir;
      }
      return a.index - b.index;
    })
    .map((entry) => entry.cue);
}
