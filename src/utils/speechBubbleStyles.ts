export type SpeechBubbleStyleId =
  | "midnight"
  | "milk"
  | "royal_gold"
  | "crystal_sky"
  | "emerald_jade";

export interface SpeechBubbleStyleOption {
  id: SpeechBubbleStyleId;
  labelKm: string;
  shortKm: string;
  bgPreview: string;
  borderPreview: string;
  textPreview: string;
}

export const SPEECH_BUBBLE_STYLE_STORAGE_KEY = "apsara_speech_bubble_style_v1";
export const SPEECH_BUBBLE_STYLE_EVENT = "apsara:speech-bubble-style-change";
export const DEFAULT_SPEECH_BUBBLE_STYLE: SpeechBubbleStyleId = "midnight";

export const SPEECH_BUBBLE_STYLE_OPTIONS: readonly SpeechBubbleStyleOption[] = [
  {
    id: "midnight",
    labelKm: "រាត្រីស្ទូឌីយោ",
    shortKm: "រាត្រី",
    bgPreview: "linear-gradient(180deg, #182134 0%, #0b0f17 100%)",
    borderPreview: "rgba(251, 191, 36, 0.55)",
    textPreview: "#f8fafc",
  },
  {
    id: "milk",
    labelKm: "ទឹកដោះគោទន់",
    shortKm: "ទឹកដោះគោ",
    bgPreview: "linear-gradient(180deg, #ffffff 0%, #edf4ff 100%)",
    borderPreview: "#cbd5e1",
    textPreview: "#0f172a",
  },
  {
    id: "royal_gold",
    labelKm: "មាសអង្គរ",
    shortKm: "មាសអង្គរ",
    bgPreview: "linear-gradient(180deg, #2b1f10 0%, #140e07 100%)",
    borderPreview: "rgba(245, 158, 11, 0.8)",
    textPreview: "#fef3c7",
  },
  {
    id: "crystal_sky",
    labelKm: "កញ្ចក់ផ្ទៃមេឃ",
    shortKm: "ផ្ទៃមេឃ",
    bgPreview: "linear-gradient(180deg, #102a46 0%, #081526 100%)",
    borderPreview: "rgba(56, 189, 248, 0.78)",
    textPreview: "#e0f2fe",
  },
  {
    id: "emerald_jade",
    labelKm: "ត្បូងមរកត",
    shortKm: "មរកត",
    bgPreview: "linear-gradient(180deg, #0d2b22 0%, #061611 100%)",
    borderPreview: "rgba(52, 211, 153, 0.76)",
    textPreview: "#ecfdf5",
  },
] as const;

export function normalizeSpeechBubbleStyle(raw: unknown): SpeechBubbleStyleId {
  if (typeof raw === "string") {
    const found = SPEECH_BUBBLE_STYLE_OPTIONS.find((opt) => opt.id === raw);
    if (found) return found.id;
  }
  return DEFAULT_SPEECH_BUBBLE_STYLE;
}

export function loadSpeechBubbleStyle(): SpeechBubbleStyleId {
  if (typeof window === "undefined") return DEFAULT_SPEECH_BUBBLE_STYLE;
  try {
    return normalizeSpeechBubbleStyle(
      window.localStorage.getItem(SPEECH_BUBBLE_STYLE_STORAGE_KEY)
    );
  } catch {
    return DEFAULT_SPEECH_BUBBLE_STYLE;
  }
}

export function applySpeechBubbleStyle(styleId: SpeechBubbleStyleId): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.speechBubbleStyle = styleId;
}

export function persistAndBroadcastSpeechBubbleStyle(
  styleId: SpeechBubbleStyleId
): void {
  applySpeechBubbleStyle(styleId);
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SPEECH_BUBBLE_STYLE_STORAGE_KEY, styleId);
  } catch {
    // ignore storage errors
  }
  try {
    window.dispatchEvent(
      new CustomEvent<SpeechBubbleStyleId>(SPEECH_BUBBLE_STYLE_EVENT, {
        detail: styleId,
      })
    );
  } catch {
    // ignore dispatch errors
  }
}

export function getSpeechBubbleStyleOption(
  styleId: SpeechBubbleStyleId
): SpeechBubbleStyleOption {
  return (
    SPEECH_BUBBLE_STYLE_OPTIONS.find((opt) => opt.id === styleId) ??
    SPEECH_BUBBLE_STYLE_OPTIONS[0]
  );
}
