import React, { useEffect, useState } from "react";
import {
  SPEECH_BUBBLE_STYLE_EVENT,
  SPEECH_BUBBLE_STYLE_OPTIONS,
  getSpeechBubbleStyleOption,
  loadSpeechBubbleStyle,
  normalizeSpeechBubbleStyle,
  persistAndBroadcastSpeechBubbleStyle,
  type SpeechBubbleStyleId,
} from "../utils/speechBubbleStyles";

export function useSpeechBubbleStyle(): [
  SpeechBubbleStyleId,
  (next: SpeechBubbleStyleId) => void,
] {
  const [styleId, setStyleId] = useState<SpeechBubbleStyleId>(() =>
    loadSpeechBubbleStyle()
  );

  useEffect(() => {
    const sync = (evt: Event) => {
      const custom = evt as CustomEvent<SpeechBubbleStyleId>;
      setStyleId(normalizeSpeechBubbleStyle(custom.detail));
    };
    const onStorage = (evt: StorageEvent) => {
      if (evt.key === "apsara_speech_bubble_style_v1") {
        setStyleId(normalizeSpeechBubbleStyle(evt.newValue));
      }
    };
    window.addEventListener(SPEECH_BUBBLE_STYLE_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(SPEECH_BUBBLE_STYLE_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const updateStyle = (next: SpeechBubbleStyleId) => {
    const normalized = normalizeSpeechBubbleStyle(next);
    setStyleId(normalized);
    persistAndBroadcastSpeechBubbleStyle(normalized);
  };

  return [styleId, updateStyle];
}

interface SpeechBubbleStylePickerProps {
  compact?: boolean;
  onSelect?: (next: SpeechBubbleStyleId) => void;
  testIdPrefix?: string;
}

export const SpeechBubbleStylePicker: React.FC<SpeechBubbleStylePickerProps> = ({
  compact = false,
  onSelect,
  testIdPrefix = "speech-bubble-style",
}) => {
  const [styleId, updateStyle] = useSpeechBubbleStyle();
  const activeOption = getSpeechBubbleStyleOption(styleId);

  const handleChoose = (next: SpeechBubbleStyleId) => {
    updateStyle(next);
    onSelect?.(next);
  };

  return (
    <div className="space-y-1.5" data-testid={`${testIdPrefix}-picker`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10.5px] font-medium text-slate-300">
          ស្ទីលពពុះពាក្យសន្ទនា
        </span>
        <span className="text-[9.5px] text-amber-200/90 whitespace-nowrap truncate">
          {activeOption.labelKm}
        </span>
      </div>

      {/* Live miniature speech bubble preview */}
      {!compact && (
        <div className="flex items-center justify-center py-2 px-3 rounded-lg bg-[#080B11]/85 border border-white/[0.06]">
          <div className="relative inline-flex items-center justify-center px-3.5 py-1 rounded-full transition-colors duration-150"
            style={{
              background: activeOption.bgPreview,
              border: `1.5px solid ${activeOption.borderPreview}`,
              color: activeOption.textPreview,
              boxShadow: "0 6px 16px rgba(2, 6, 23, 0.55)",
            }}
          >
            <span className="text-[11px] font-bold leading-snug whitespace-nowrap">
              សួស្ដី! សប្បាយចិត្តណាស់
            </span>
          </div>
        </div>
      )}

      <div
        className={`grid gap-1 ${compact ? "grid-cols-1" : "grid-cols-5"}`}
        role="group"
        aria-label="ជ្រើសរើសស្ទីលពពុះពាក្យសន្ទនា"
      >
        {SPEECH_BUBBLE_STYLE_OPTIONS.map((opt) => {
          const active = styleId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              data-testid={`${testIdPrefix}-${opt.id}`}
              aria-pressed={active}
              title={opt.labelKm}
              onClick={() => handleChoose(opt.id)}
              className={`group flex ${
                compact
                  ? "flex-row items-center justify-between px-2.5 py-1.5"
                  : "flex-col items-center justify-center px-1 py-1.5 gap-1"
              } rounded-lg border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60 ${
                active
                  ? "bg-amber-500/18 border-amber-400/60 text-amber-50 shadow-[inset_0_1px_0_rgba(253,230,138,0.16)]"
                  : "bg-[#0D131F]/90 border-white/[0.08] text-slate-300 hover:bg-[#172033] hover:border-white/[0.2] hover:text-slate-50"
              }`}
            >
              <span
                className={`flex items-center justify-center shrink-0 ${
                  compact ? "gap-2" : "flex-col gap-1"
                }`}
              >
                <span
                  className={`${
                    compact ? "w-7 h-4" : "w-8 h-4"
                  } rounded-full flex items-center justify-center shrink-0`}
                  style={{
                    background: opt.bgPreview,
                    border: `1.5px solid ${opt.borderPreview}`,
                    color: opt.textPreview,
                  }}
                >
                  <span className="text-[7px] font-bold leading-none select-none">
                    កខ
                  </span>
                </span>
                <span
                  className={`${
                    compact ? "text-[11px]" : "text-[8.5px]"
                  } font-semibold leading-tight whitespace-nowrap truncate max-w-full`}
                >
                  {compact ? opt.labelKm : opt.shortKm}
                </span>
              </span>
              {compact && active && (
                <span className="text-[9.5px] font-medium text-amber-200 whitespace-nowrap shrink-0">
                  កំពុងប្រើ
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
