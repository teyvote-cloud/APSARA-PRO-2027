import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Film, MapPin, PawPrint, Search, Sun, Users, Volume2, X } from "lucide-react";
import { ViewportClampedPopover } from "./ViewportClampedPopover";
import { ToggleSwitch } from "./ToggleSwitch";
import { SpeechBubbleStylePicker } from "./SpeechBubbleStylePicker";
import { copyTextSafely } from "../utils/safeClipboard";
import {
  DOLL_CHARACTER_CATALOG,
  DOLL_CHARACTER_IDS,
  DOLL_EMOTIONS,
  DOLL_EMOTION_CATALOG,
  DOLL_KRAMA_IDS,
  DOLL_MYTHIC_IDS,
  DOLL_PEOPLE_IDS,
  DOLL_PLAY_STYLES,
  DOLL_PLAY_STYLE_CATALOG,
  EMOTION_GROUPS,
  EMOTION_GROUP_CATALOG,
  buildCombinedEmotionPrompt,
  getEmotionsByGroup,
  normalizeDollEmotion,
  type DollCharacterId,
  type DollEmotion,
  type DollEmotionSelection,
  type DollPlayStyle,
  type EmotionGroup,
} from "../utils/roamingDollState";
import {
  WILDLIFE_CAMBODIA_LOCATIONS,
  WILDLIFE_LENS_MODIFIERS,
  WILDLIFE_MOOD_CATALOG,
  WILDLIFE_MOOD_IDS,
  WILDLIFE_MOTION_MODIFIERS,
  buildEnhancedWildlifePrompt,
  formatAllWildlifePromptsText,
  type WildlifeMoodId,
} from "../utils/wildlifePromptCatalog";
import {
  KHMER_STORY_PROMPT_CATALOG,
  KHMER_STORY_PROMPT_IDS,
  formatAllKhmerStoryPromptsText,
  type KhmerStoryPromptId,
} from "../utils/khmerStoryPromptCatalog";
import {
  DOLL_COUNTRY_CATALOG,
  DOLL_COUNTRY_IDS,
  filterDollCharacterIds,
  getDollsForCountry,
  groupDollsByCountry,
  type DollCountryId,
} from "../utils/characterCountryFilter";

interface RoamingDollToggleProps {
  enabled: boolean;
  activeIds: readonly DollCharacterId[];
  playStyle: DollPlayStyle;
  emotionMode: DollEmotionSelection;
  autoRotateStyle: boolean;
  nextRotateInSec: number;
  onToggleEnabled: (next: boolean) => void;
  onChangeActiveIds: (next: DollCharacterId[]) => void;
  onChangePlayStyle: (next: DollPlayStyle) => void;
  onChangeEmotionMode: (next: DollEmotionSelection) => void;
  onToggleAutoRotateStyle: (next: boolean) => void;
  className?: string;
}

export const RoamingDollToggle: React.FC<RoamingDollToggleProps> = ({
  enabled,
  activeIds,
  playStyle,
  emotionMode,
  autoRotateStyle,
  nextRotateInSec,
  onToggleEnabled,
  onChangeActiveIds,
  onChangePlayStyle,
  onChangeEmotionMode,
  onToggleAutoRotateStyle,
  className = "",
}) => {
  const [open, setOpen] = useState(false);
  const [promptTab, setPromptTab] = useState<"human" | "wildlife" | "khmer_story">("human");
  const [selectedWildlifeId, setSelectedWildlifeId] = useState<WildlifeMoodId>("peaceful");
  const [selectedKhmerStoryId, setSelectedKhmerStoryId] =
    useState<KhmerStoryPromptId>("joyful_kite");
  const [wildlifeLensIds, setWildlifeLensIds] = useState<string[]>([]);
  const [wildlifeMotionIds, setWildlifeMotionIds] = useState<string[]>([]);
  const [wildlifeCambodiaLocId, setWildlifeCambodiaLocId] = useState<string | null>(null);
  const [wildlifeIncludeSound, setWildlifeIncludeSound] = useState(false);
  const [copiedWildlife, setCopiedWildlife] = useState<"single" | "all" | null>(null);
  const [copiedKhmerStory, setCopiedKhmerStory] = useState<"single" | "all" | null>(null);
  const [copiedTarget, setCopiedTarget] = useState<{
    emo: DollEmotion;
    kind: "emotion" | "location" | "combined";
  } | null>(null);
  const [previewEmotion, setPreviewEmotion] = useState<DollEmotion>("joy_happy");
  const [emotionGroupFilter, setEmotionGroupFilter] = useState<EmotionGroup | "all">("all");
  const [characterCountryFilter, setCharacterCountryFilter] = useState<DollCountryId | "all">("all");
  const [characterSearchQuery, setCharacterSearchQuery] = useState("");
  const copyTimerRef = useRef<number | null>(null);
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const activeCount = enabled ? activeIds.length : 0;

  const dollsByCountry = useMemo(
    () => groupDollsByCountry(DOLL_CHARACTER_IDS),
    []
  );
  const filteredCharacterIds = useMemo(
    () =>
      filterDollCharacterIds(
        characterCountryFilter,
        characterSearchQuery,
        DOLL_CHARACTER_IDS
      ),
    [characterCountryFilter, characterSearchQuery]
  );
  const groupedFilteredIds = useMemo(
    () => groupDollsByCountry(filteredCharacterIds),
    [filteredCharacterIds]
  );

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const inspectedEmotion: DollEmotion = normalizeDollEmotion(
    emotionMode === "auto" ? previewEmotion : emotionMode
  );
  const inspectedMeta = DOLL_EMOTION_CATALOG[inspectedEmotion];
  const filteredEmotions = getEmotionsByGroup(emotionGroupFilter);

  const handleCopyPrompt = async (
    emo: DollEmotion,
    kind: "emotion" | "location" | "combined"
  ) => {
    const text =
      kind === "location"
        ? DOLL_EMOTION_CATALOG[emo].locationPromptEn
        : kind === "combined"
        ? buildCombinedEmotionPrompt(emo)
        : DOLL_EMOTION_CATALOG[emo].promptEn;
    const ok = await copyTextSafely(text);
    if (!ok) return;
    setCopiedTarget({ emo, kind });
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedTarget(null);
      setCopiedWildlife(null);
      copyTimerRef.current = null;
    }, 1800);
  };

  const wildlifeOptions = {
    lensIds: wildlifeLensIds,
    motionIds: wildlifeMotionIds,
    cambodiaLocationId: wildlifeCambodiaLocId,
    includeAmbientSound: wildlifeIncludeSound,
  };
  const selectedWildlife = WILDLIFE_MOOD_CATALOG[selectedWildlifeId];
  const enhancedWildlifePrompt = buildEnhancedWildlifePrompt(selectedWildlifeId, wildlifeOptions);

  const toggleWildlifeModifier = (
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    id: string
  ) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const handleCopyWildlife = async (mode: "single" | "all") => {
    const text =
      mode === "all"
        ? formatAllWildlifePromptsText(wildlifeOptions)
        : enhancedWildlifePrompt;
    const ok = await copyTextSafely(text);
    if (!ok) return;
    setCopiedWildlife(mode);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedWildlife(null);
      setCopiedKhmerStory(null);
      copyTimerRef.current = null;
    }, 1800);
  };

  const selectedKhmerStory = KHMER_STORY_PROMPT_CATALOG[selectedKhmerStoryId];

  const handleCopyKhmerStory = async (mode: "single" | "all") => {
    const text =
      mode === "all" ? formatAllKhmerStoryPromptsText() : selectedKhmerStory.promptEn;
    const ok = await copyTextSafely(text);
    if (!ok) return;
    setCopiedKhmerStory(mode);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKhmerStory(null);
      copyTimerRef.current = null;
    }, 1800);
  };

  const toggleCharacter = (id: DollCharacterId, checked: boolean) => {
    const set = new Set(activeIds);
    if (checked) {
      set.add(id);
    } else {
      set.delete(id);
    }
    const next = DOLL_CHARACTER_IDS.filter((cid) => set.has(cid));
    if (next.length === 0) {
      onToggleEnabled(false);
      onChangeActiveIds([id]);
      return;
    }
    onChangeActiveIds(next);
    if (checked && !enabled) {
      onToggleEnabled(true);
    }
  };

  return (
    <div ref={anchorRef} className={`electron-no-drag relative shrink-0 ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-pressed={enabled}
        aria-label="តុក្កតា 3D ដើរលេង"
        title={
          enabled
            ? `តុក្កតា 3D ដើរលេង (${activeCount} តួ) · ចុចដើម្បីជ្រើសតួ អារម្មណ៍ ឬបិទ`
            : "តុក្កតា 3D ដើរលេង៖ OFF · ចុចដើម្បីបើក"
        }
        className={`relative h-8 sm:h-[34px] w-8 sm:w-[34px] rounded-full border flex items-center justify-center transition-colors duration-150 cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_4px_14px_rgba(0,0,0,0.5)] ${
          enabled
            ? "border-amber-400/50 bg-gradient-to-b from-amber-500/24 to-amber-600/14 text-amber-200 hover:from-amber-500/32 hover:to-amber-500/20 hover:text-amber-50"
            : "border-white/[0.12] bg-[#121826]/90 text-slate-400 hover:border-white/[0.22] hover:bg-[#192234] hover:text-slate-100"
        }`}
      >
        <span className="text-[11px] font-bold leading-none select-none tracking-[0.02em]">3D</span>
        {enabled && activeCount > 0 && (
          <span className="pointer-events-none absolute -top-1 -right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-amber-400 text-[#0B0E14] text-[9px] font-extrabold leading-[15px] text-center tabular-nums border border-[#0B0E14] shadow-sm">
            {activeCount}
          </span>
        )}
      </button>

      <ViewportClampedPopover
        open={open}
        anchorRef={anchorRef}
        onClose={() => setOpen(false)}
        preferredWidth={364}
        align="right"
        preferredPlacement="bottom"
        ariaLabel="ការកំណត់តុក្កតា 3D"
        className="roaming-doll-midnight-panel p-3.5 space-y-3"
      >
        <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-2.5">
          <div>
            <div className="text-[12.5px] font-semibold text-slate-50 tracking-[0.01em]">តុក្កតា 3D ដើរលេង</div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              ជ្រើសតួអង្គ ស្ទីលចលនា & អារម្មណ៍ដូចមនុស្សពិត
            </div>
          </div>
          <ToggleSwitch
            checked={enabled}
            accent="amber"
            size="sm"
            ariaLabel="បើក ឬបិទតុក្កតា 3D"
            onChange={(next) => {
              onToggleEnabled(next);
              if (next && activeIds.length === 0) {
                onChangeActiveIds([...DOLL_CHARACTER_IDS]);
              }
            }}
          />
        </div>

        {/* 9 Human Emotions / 8 Wildlife / 8 Khmer 3D Story Prompts Section */}
        <div className="space-y-2 border-b border-white/[0.08] pb-3">
          <div className="grid grid-cols-3 rounded-lg bg-[#080B11] border border-white/[0.08] p-0.5 gap-0.5">
            <button
              type="button"
              data-doll-tab="human"
              aria-pressed={promptTab === "human"}
              onClick={() => setPromptTab("human")}
              className={`px-1.5 py-1.5 rounded-md text-[9.5px] font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap text-center tabular-nums ${
                promptTab === "human"
                  ? "bg-gradient-to-b from-amber-500/28 to-amber-600/14 text-amber-100 border border-amber-400/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              មនុស្ស ({DOLL_EMOTIONS.length})
            </button>
            <button
              type="button"
              data-doll-tab="wildlife"
              aria-pressed={promptTab === "wildlife"}
              onClick={() => setPromptTab("wildlife")}
              className={`inline-flex items-center justify-center gap-1 px-1.5 py-1.5 rounded-md text-[9.5px] font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap tabular-nums ${
                promptTab === "wildlife"
                  ? "bg-gradient-to-b from-emerald-500/26 to-emerald-600/14 text-emerald-100 border border-emerald-400/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <PawPrint className="w-2.5 h-2.5 shrink-0" />
              <span>សត្វ ({WILDLIFE_MOOD_IDS.length})</span>
            </button>
            <button
              type="button"
              data-doll-tab="khmer_story"
              aria-pressed={promptTab === "khmer_story"}
              onClick={() => setPromptTab("khmer_story")}
              className={`inline-flex items-center justify-center gap-1 px-1.5 py-1.5 rounded-md text-[9.5px] font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap tabular-nums ${
                promptTab === "khmer_story"
                  ? "bg-gradient-to-b from-sky-500/26 to-sky-600/14 text-sky-100 border border-sky-400/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <Film className="w-2.5 h-2.5 shrink-0" />
              <span>រឿង 3D ({KHMER_STORY_PROMPT_IDS.length})</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[9.5px] text-slate-400 truncate">
              {promptTab === "human"
                ? `អារម្មណ៍មនុស្ស ${DOLL_EMOTIONS.length} បែប`
                : promptTab === "wildlife"
                ? "ឯកសារសត្វព្រៃ 8 បែប"
                : "រឿងគំនូរជីវចល 3D បែបខ្មែរ 8 បែប"}
            </span>
            {promptTab === "human" ? (
              <button
                type="button"
                aria-pressed={emotionMode === "auto"}
                data-doll-emotion-auto={emotionMode === "auto" ? "1" : "0"}
                onClick={() => {
                  onChangeEmotionMode("auto");
                  if (!enabled) onToggleEnabled(true);
                }}
                className={`px-2 py-0.5 rounded-md border text-[9px] font-semibold leading-tight transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  emotionMode === "auto"
                    ? "border-amber-400/60 bg-amber-500/20 text-amber-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                    : "border-white/[0.1] bg-[#0B0F17] text-slate-300 hover:border-amber-400/45 hover:bg-[#151D2D] hover:text-amber-100"
                }`}
              >
                ស្វ័យប្រវត្តិ (ចម្រុះ)
              </button>
            ) : promptTab === "wildlife" ? (
              <button
                type="button"
                data-doll-wildlife-copy-all="1"
                onClick={() => void handleCopyWildlife("all")}
                className={`px-2 py-0.5 rounded-md border text-[9px] font-semibold leading-tight transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  copiedWildlife === "all"
                    ? "border-emerald-400/65 bg-emerald-500/20 text-emerald-100"
                    : "border-white/[0.1] bg-[#0B0F17] text-slate-300 hover:border-emerald-400/45 hover:bg-[#151D2D] hover:text-emerald-100"
                }`}
              >
                {copiedWildlife === "all" ? "បានចម្លងទាំង 8" : "ចម្លងទាំង 8"}
              </button>
            ) : (
              <button
                type="button"
                data-doll-khmer-story-copy-all="1"
                onClick={() => void handleCopyKhmerStory("all")}
                className={`px-2 py-0.5 rounded-md border text-[9px] font-semibold leading-tight transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  copiedKhmerStory === "all"
                    ? "border-sky-400/65 bg-sky-500/20 text-sky-100"
                    : "border-white/[0.1] bg-[#0B0F17] text-slate-300 hover:border-sky-400/45 hover:bg-[#151D2D] hover:text-sky-100"
                }`}
              >
                {copiedKhmerStory === "all" ? "បានចម្លងទាំង 8" : "ចម្លងទាំង 8"}
              </button>
            )}
          </div>

          {promptTab === "human" ? (
            <>
              <div className="flex flex-wrap gap-1" data-testid="doll-emotion-group-filters">
                <button
                  type="button"
                  data-doll-emotion-group="all"
                  aria-pressed={emotionGroupFilter === "all"}
                  onClick={() => setEmotionGroupFilter("all")}
                  className={`px-1.5 py-0.5 rounded-md border text-[9px] font-semibold cursor-pointer whitespace-nowrap transition-colors duration-150 tabular-nums ${
                    emotionGroupFilter === "all"
                      ? "bg-amber-500/20 border-amber-400/55 text-amber-100"
                      : "bg-[#0B0F17] border-white/[0.08] text-slate-400 hover:bg-[#151D2D] hover:text-slate-100"
                  }`}
                >
                  ទាំងអស់ ({DOLL_EMOTIONS.length})
                </button>
                {EMOTION_GROUPS.map((grp) => {
                  const gMeta = EMOTION_GROUP_CATALOG[grp];
                  const count = getEmotionsByGroup(grp).length;
                  const active = emotionGroupFilter === grp;
                  return (
                    <button
                      key={grp}
                      type="button"
                      data-doll-emotion-group={grp}
                      aria-pressed={active}
                      onClick={() => setEmotionGroupFilter(grp)}
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[9px] font-semibold cursor-pointer whitespace-nowrap transition-colors duration-150 tabular-nums ${
                        active
                          ? "bg-[#1A2438] border-white/30 text-slate-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                          : "bg-[#0B0F17] border-white/[0.08] text-slate-400 hover:bg-[#151D2D] hover:text-slate-100"
                      }`}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: gMeta.accentColor }}
                      />
                      <span>{gMeta.labelKm} ({count})</span>
                    </button>
                  );
                })}
              </div>

              <div
                data-testid="doll-emotion-grid"
                className="grid grid-cols-3 gap-1 max-h-48 overflow-y-auto pr-0.5"
              >
                {filteredEmotions.map((emoId) => {
                  const meta = DOLL_EMOTION_CATALOG[emoId];
                  const active = normalizeDollEmotion(emotionMode === "auto" ? "joy_happy" : emotionMode) === emoId && emotionMode !== "auto";
                  return (
                    <button
                      key={emoId}
                      type="button"
                      data-doll-emotion-btn={emoId}
                      aria-pressed={active}
                      title={`${meta.labelKm} (${meta.labelEn}) — ${meta.summaryKm} (${meta.pacingKm})`}
                      onMouseEnter={() => setPreviewEmotion(emoId)}
                      onClick={() => {
                        setPreviewEmotion(emoId);
                        onChangeEmotionMode(emoId);
                        if (!enabled) onToggleEnabled(true);
                      }}
                      className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-left transition-colors duration-150 cursor-pointer min-w-0 ${
                        active
                          ? "bg-gradient-to-b from-amber-500/22 to-amber-600/12 border-amber-400/55 text-amber-50 shadow-[inset_0_1px_0_rgba(253,230,138,0.16)]"
                          : "bg-[#0D131F]/90 border-white/[0.07] text-slate-300 hover:bg-[#172033] hover:border-white/[0.18] hover:text-slate-50"
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: meta.accentColor }}
                      />
                      <span className="text-[9.5px] font-semibold leading-tight truncate tracking-[0.005em]">
                        {meta.labelKm.split(" / ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                data-testid="doll-emotion-detail-card"
                className="rounded-xl border border-white/[0.08] bg-[#111827]/85 px-2.5 py-2 space-y-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
              >
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: inspectedMeta.accentColor }}
                    />
                    <span className="text-[10px] font-semibold text-white truncate">
                      {inspectedMeta.labelKm}
                    </span>
                    <span className="text-[8.5px] text-slate-400 truncate">
                      ({inspectedMeta.labelEn})
                    </span>
                  </div>
                  <span className="text-[9px] text-amber-200/90 shrink-0 whitespace-nowrap">
                    {EMOTION_GROUP_CATALOG[inspectedMeta.group].labelKm} · {inspectedMeta.pacingKm}
                  </span>
                </div>
                <div className="text-[9.5px] text-slate-300 leading-snug">
                  {inspectedMeta.summaryKm}
                </div>

                {/* Best Matching Location & Lighting Metadata */}
                <div className="space-y-1 pt-1 border-t border-white/5 text-[9.5px] leading-snug">
                  <div className="flex items-start gap-1.5 min-w-0">
                    <MapPin className="w-3 h-3 text-sky-300 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <span className="text-sky-200/90 font-semibold">ទីតាំង: </span>
                      <span className="text-slate-200">{inspectedMeta.bestLocationsKm}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-1.5 min-w-0">
                    <Sun className="w-3 h-3 text-amber-300 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <span className="text-amber-200/90 font-semibold">ពន្លឺ & ពណ៌: </span>
                      <span className="text-slate-200">{inspectedMeta.lightingColorKm}</span>
                    </div>
                  </div>
                </div>

                {/* Emotion Prompt */}
                <div className="flex items-start justify-between gap-1.5 pt-1 border-t border-white/5">
                  <p className="text-[8.5px] text-slate-400 leading-snug line-clamp-2 min-w-0 flex-1 select-all">
                    {inspectedMeta.promptEn}
                  </p>
                  <button
                    type="button"
                    data-doll-copy-prompt={inspectedEmotion}
                    onClick={() => void handleCopyPrompt(inspectedEmotion, "emotion")}
                    aria-label={`ចម្លង Prompt ${inspectedMeta.labelKm}`}
                    className={`shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[9px] font-semibold transition-colors duration-150 cursor-pointer ${
                      copiedTarget?.emo === inspectedEmotion && copiedTarget.kind === "emotion"
                        ? "border-emerald-400/65 bg-emerald-500/20 text-emerald-100"
                        : "border-white/[0.12] bg-[#090D15] text-slate-200 hover:border-amber-400/50 hover:bg-[#151E30] hover:text-amber-100"
                    }`}
                  >
                    {copiedTarget?.emo === inspectedEmotion && copiedTarget.kind === "emotion" ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>បានចម្លង</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>ចម្លង</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Location Prompt + Copy Location & Copy Combined */}
                <div className="space-y-1 pt-1.5 border-t border-white/[0.06]">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[8.5px] font-semibold text-sky-200/90">
                      Prompt ទីតាំង (ចម្លងបន្ថែម)
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        data-doll-copy-location={inspectedEmotion}
                        onClick={() => void handleCopyPrompt(inspectedEmotion, "location")}
                        aria-label={`ចម្លង Prompt ទីតាំង ${inspectedMeta.labelKm}`}
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[8.5px] font-semibold transition-colors duration-150 cursor-pointer ${
                          copiedTarget?.emo === inspectedEmotion && copiedTarget.kind === "location"
                            ? "border-emerald-400/65 bg-emerald-500/20 text-emerald-100"
                            : "border-sky-400/35 bg-sky-500/12 text-sky-100 hover:border-sky-300/60 hover:bg-sky-500/22"
                        }`}
                      >
                        {copiedTarget?.emo === inspectedEmotion && copiedTarget.kind === "location" ? (
                          <>
                            <Check className="w-2.5 h-2.5" />
                            <span>បានចម្លង</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-2.5 h-2.5" />
                            <span>ចម្លងទីតាំង</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        data-doll-copy-combined={inspectedEmotion}
                        onClick={() => void handleCopyPrompt(inspectedEmotion, "combined")}
                        aria-label={`ចម្លង Prompt ទាំងអស់ ${inspectedMeta.labelKm}`}
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[8.5px] font-semibold transition-colors duration-150 cursor-pointer ${
                          copiedTarget?.emo === inspectedEmotion && copiedTarget.kind === "combined"
                            ? "border-emerald-400/65 bg-emerald-500/20 text-emerald-100"
                            : "border-amber-400/35 bg-amber-500/12 text-amber-100 hover:border-amber-300/60 hover:bg-amber-500/22"
                        }`}
                      >
                        {copiedTarget?.emo === inspectedEmotion && copiedTarget.kind === "combined" ? (
                          <>
                            <Check className="w-2.5 h-2.5" />
                            <span>បានចម្លង</span>
                          </>
                        ) : (
                          <span>ទាំងអស់</span>
                        )}
                      </button>
                    </div>
                  </div>
                  <p className="text-[8.5px] text-sky-100/80 leading-snug select-all">
                    {inspectedMeta.locationPromptEn}
                  </p>
                </div>
              </div>
            </>
          ) : promptTab === "wildlife" ? (
            <>
              <div className="grid grid-cols-2 gap-1">
                {WILDLIFE_MOOD_IDS.map((wid) => {
                  const wMeta = WILDLIFE_MOOD_CATALOG[wid];
                  const active = selectedWildlifeId === wid;
                  return (
                    <button
                      key={wid}
                      type="button"
                      data-doll-wildlife-btn={wid}
                      aria-pressed={active}
                      onClick={() => setSelectedWildlifeId(wid)}
                      className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-left transition-colors duration-150 cursor-pointer min-w-0 ${
                        active
                          ? "bg-gradient-to-b from-emerald-500/22 to-emerald-600/12 border-emerald-400/55 text-emerald-50 shadow-[inset_0_1px_0_rgba(167,243,208,0.14)]"
                          : "bg-[#0D131F]/90 border-white/[0.07] text-slate-300 hover:bg-[#172033] hover:border-white/[0.18] hover:text-slate-50"
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: wMeta.accentColor }}
                      />
                      <span className="text-[9.5px] font-semibold leading-tight truncate">
                        {wMeta.moodKm}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                data-testid="doll-wildlife-detail-card"
                className="rounded-xl border border-emerald-400/20 bg-[#111827]/85 px-2.5 py-2 space-y-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
              >
                <div className="flex items-start gap-1.5 text-[9.5px] leading-snug">
                  <PawPrint className="w-3 h-3 text-emerald-300 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <span className="text-emerald-200/90 font-semibold">សត្វ & ចលនា: </span>
                    <span className="text-slate-200">{selectedWildlife.animalMotionKm}</span>
                  </div>
                </div>
                <div className="flex items-start gap-1.5 text-[9.5px] leading-snug">
                  <Sun className="w-3 h-3 text-amber-300 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <span className="text-amber-200/90 font-semibold">ទីតាំង & ពន្លឺ: </span>
                    <span className="text-slate-200">{selectedWildlife.settingLightingKm}</span>
                  </div>
                </div>
                <div className="flex items-start justify-between gap-1.5 text-[9.5px] leading-snug">
                  <div className="flex items-start gap-1.5 min-w-0">
                    <Volume2 className="w-3 h-3 text-sky-300 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <span className="text-sky-200/90 font-semibold">សំឡេងធម្មជាតិ: </span>
                      <span className="text-slate-200">{selectedWildlife.ambientSoundKm}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    data-doll-wildlife-sound-toggle={wildlifeIncludeSound ? "1" : "0"}
                    aria-pressed={wildlifeIncludeSound}
                    onClick={() => setWildlifeIncludeSound((v) => !v)}
                    className={`shrink-0 px-1.5 py-0.5 rounded-md border text-[8px] font-semibold transition-colors duration-150 cursor-pointer ${
                      wildlifeIncludeSound
                        ? "border-sky-400/60 bg-sky-500/22 text-sky-100"
                        : "border-white/[0.1] bg-[#090D15] text-slate-400 hover:bg-[#151E30] hover:text-sky-100"
                    }`}
                  >
                    {wildlifeIncludeSound ? "+ភ្ជាប់" : "ភ្ជាប់"}
                  </button>
                </div>

                {/* Compact Documentary Lenses, Ambient Motion & Cambodia Location Chips */}
                <div className="pt-1.5 border-t border-white/[0.06] space-y-1">
                  <div className="flex flex-wrap items-center gap-1">
                    {WILDLIFE_CAMBODIA_LOCATIONS.map((loc) => {
                      const active = wildlifeCambodiaLocId === loc.id;
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          data-doll-wildlife-loc={loc.id}
                          aria-pressed={active}
                          onClick={() => setWildlifeCambodiaLocId(active ? null : loc.id)}
                          className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md border text-[8px] font-semibold transition-colors duration-150 cursor-pointer ${
                            active
                              ? "border-amber-400/60 bg-amber-500/22 text-amber-100"
                              : "border-white/[0.08] bg-[#090D15] text-slate-300 hover:border-amber-400/40 hover:bg-[#151E30]"
                          }`}
                        >
                          <MapPin className="w-2 h-2" />
                          <span>{loc.labelKm}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    {WILDLIFE_LENS_MODIFIERS.map((mod) => {
                      const active = wildlifeLensIds.includes(mod.id);
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          data-doll-wildlife-lens={mod.id}
                          aria-pressed={active}
                          onClick={() =>
                            toggleWildlifeModifier(wildlifeLensIds, setWildlifeLensIds, mod.id)
                          }
                          className={`px-1.5 py-0.5 rounded-md border text-[8px] font-medium transition-colors duration-150 cursor-pointer ${
                            active
                              ? "border-sky-400/60 bg-sky-500/22 text-sky-100"
                              : "border-white/[0.08] bg-[#090D15] text-slate-400 hover:bg-[#151E30] hover:text-slate-100"
                          }`}
                        >
                          {mod.labelKm}
                        </button>
                      );
                    })}
                    {WILDLIFE_MOTION_MODIFIERS.map((mod) => {
                      const active = wildlifeMotionIds.includes(mod.id);
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          data-doll-wildlife-motion={mod.id}
                          aria-pressed={active}
                          onClick={() =>
                            toggleWildlifeModifier(wildlifeMotionIds, setWildlifeMotionIds, mod.id)
                          }
                          className={`px-1.5 py-0.5 rounded-md border text-[8px] font-medium transition-colors duration-150 cursor-pointer ${
                            active
                              ? "border-emerald-400/60 bg-emerald-500/22 text-emerald-100"
                              : "border-white/[0.08] bg-[#090D15] text-slate-400 hover:bg-[#151E30] hover:text-slate-100"
                          }`}
                        >
                          {mod.labelKm}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1 pt-1 border-t border-white/5">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[8.5px] font-semibold text-emerald-200/90">
                      Prompt (ចម្លងប្រើ)
                    </span>
                    <button
                      type="button"
                      data-doll-copy-wildlife={selectedWildlifeId}
                      onClick={() => void handleCopyWildlife("single")}
                      aria-label={`ចម្លង Prompt ${selectedWildlife.moodKm}`}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[9px] font-semibold transition-colors cursor-pointer ${
                        copiedWildlife === "single"
                          ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-200"
                          : "border-emerald-400/35 bg-emerald-500/10 text-emerald-100 hover:bg-emerald-500/20"
                      }`}
                    >
                      {copiedWildlife === "single" ? (
                        <>
                          <Check className="w-2.5 h-2.5" />
                          <span>បានចម្លង</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-2.5 h-2.5" />
                          <span>ចម្លង</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p
                    data-testid="doll-wildlife-prompt-preview"
                    className="text-[8.5px] text-slate-300 leading-snug select-all max-h-24 overflow-y-auto"
                  >
                    {enhancedWildlifePrompt}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-1">
                {KHMER_STORY_PROMPT_IDS.map((sid) => {
                  const sMeta = KHMER_STORY_PROMPT_CATALOG[sid];
                  const active = selectedKhmerStoryId === sid;
                  return (
                    <button
                      key={sid}
                      type="button"
                      data-doll-khmer-story-btn={sid}
                      aria-pressed={active}
                      onClick={() => setSelectedKhmerStoryId(sid)}
                      className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-left transition-colors duration-150 cursor-pointer min-w-0 ${
                        active
                          ? "bg-gradient-to-b from-sky-500/22 to-sky-600/12 border-sky-400/55 text-sky-50 shadow-[inset_0_1px_0_rgba(186,230,253,0.14)]"
                          : "bg-[#0D131F]/90 border-white/[0.07] text-slate-300 hover:bg-[#172033] hover:border-white/[0.18] hover:text-slate-50"
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: sMeta.accentColor }}
                      />
                      <span className="text-[9.5px] font-semibold leading-tight truncate">
                        {sMeta.moodKm}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                data-testid="doll-khmer-story-detail-card"
                className="rounded-xl border border-sky-400/22 bg-[#111827]/85 px-2.5 py-2 space-y-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
              >
                <div className="flex items-start gap-1.5 text-[9.5px] leading-snug">
                  <Users className="w-3 h-3 text-sky-300 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <span className="text-sky-200/90 font-semibold">តួអង្គ & ចលនា: </span>
                    <span className="text-slate-200">{selectedKhmerStory.characterMotionKm}</span>
                  </div>
                </div>
                <div className="flex items-start gap-1.5 text-[9.5px] leading-snug">
                  <MapPin className="w-3 h-3 text-amber-300 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <span className="text-amber-200/90 font-semibold">ទីតាំងខ្មែរ: </span>
                    <span className="text-slate-200">{selectedKhmerStory.locationKm}</span>
                  </div>
                </div>
                <div className="space-y-1 pt-1 border-t border-white/5">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[8.5px] font-semibold text-sky-200/90">
                      Prompt Pixar 3D (ចម្លងប្រើ)
                    </span>
                    <button
                      type="button"
                      data-doll-copy-khmer-story={selectedKhmerStoryId}
                      onClick={() => void handleCopyKhmerStory("single")}
                      aria-label={`ចម្លង Prompt ${selectedKhmerStory.moodKm}`}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[9px] font-semibold transition-colors cursor-pointer ${
                        copiedKhmerStory === "single"
                          ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-200"
                          : "border-sky-400/35 bg-sky-500/10 text-sky-100 hover:bg-sky-500/20"
                      }`}
                    >
                      {copiedKhmerStory === "single" ? (
                        <>
                          <Check className="w-2.5 h-2.5" />
                          <span>បានចម្លង</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-2.5 h-2.5" />
                          <span>ចម្លង</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p
                    data-testid="doll-khmer-story-prompt-preview"
                    className="text-[8.5px] text-slate-300 leading-snug select-all max-h-24 overflow-y-auto"
                  >
                    {selectedKhmerStory.promptEn}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="border-b border-white/[0.08] pb-3">
          <SpeechBubbleStylePicker testIdPrefix="doll-bubble-style" />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[10.5px] font-medium text-slate-300">ស្ទីលចលនា</div>
            <button
              type="button"
              aria-pressed={autoRotateStyle && enabled}
              data-doll-auto-style={autoRotateStyle && enabled ? "1" : "0"}
              title="ប្ដូរស្ទីលចលនាដោយចៃដន្យរៀងរាល់ 1 នាទីម្ដង"
              onClick={() => onToggleAutoRotateStyle(!autoRotateStyle)}
              className={`px-2 py-0.5 rounded-md border text-[9.5px] font-semibold leading-tight transition-colors duration-150 cursor-pointer whitespace-nowrap tabular-nums ${
                autoRotateStyle && enabled
                  ? "border-amber-400/60 bg-amber-500/20 text-amber-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                  : "border-white/[0.1] bg-[#0B0F17] text-slate-300 hover:border-amber-400/45 hover:bg-[#151D2D] hover:text-amber-100"
              }`}
            >
              {autoRotateStyle && enabled
                ? `ចៃដន្យ · ${nextRotateInSec}វី`
                : "ចៃដន្យ · 1នាទី"}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {DOLL_PLAY_STYLES.map((styleId) => {
              const meta = DOLL_PLAY_STYLE_CATALOG[styleId];
              const active = playStyle === styleId;
              const isDialogue = styleId === "dialogue";
              return (
                <button
                  key={styleId}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    onChangePlayStyle(styleId);
                    if (!enabled) onToggleEnabled(true);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg border text-left transition-colors duration-150 cursor-pointer ${
                    active
                      ? "bg-gradient-to-b from-amber-500/22 to-amber-600/12 border-amber-400/55 text-amber-50 shadow-[inset_0_1px_0_rgba(253,230,138,0.16)]"
                      : "bg-[#0D131F]/90 border-white/[0.07] text-slate-300 hover:border-amber-400/40 hover:bg-[#172033] hover:text-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 min-w-0">
                    <div className="text-[10px] font-semibold leading-tight truncate tracking-[0.005em]">
                      {meta.labelKm}
                    </div>
                    {isDialogue && (
                      <span
                        className={`shrink-0 w-1.5 h-1.5 rounded-full ${
                          active ? "bg-emerald-300" : "bg-emerald-500/60"
                        }`}
                      />
                    )}
                  </div>
                  <div className="text-[8.5px] text-slate-400 leading-tight truncate mt-0.5">
                    {meta.descKm}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="text-[10.5px] font-medium text-slate-300">
              តួអង្គ ({activeCount}/{DOLL_CHARACTER_IDS.length})
            </div>
            <div className="flex items-center gap-1">
              {filteredCharacterIds.length > 0 && (
                <button
                  type="button"
                  data-testid="roaming-doll-apply-filtered"
                  onClick={() => {
                    onChangeActiveIds([...filteredCharacterIds]);
                    onToggleEnabled(true);
                  }}
                  className="px-2 py-0.5 rounded border border-emerald-400/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-[9.5px] font-semibold text-emerald-200 transition-colors whitespace-nowrap cursor-pointer"
                >
                  កំណត់ {filteredCharacterIds.length} តួ
                </button>
              )}
              <button
                type="button"
                data-testid="roaming-doll-select-all"
                onClick={() => {
                  onChangeActiveIds([...DOLL_CHARACTER_IDS]);
                  onToggleEnabled(true);
                }}
                className={`px-1.5 py-0.5 rounded border text-[9.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  enabled && activeIds.length === DOLL_CHARACTER_IDS.length
                    ? "border-amber-300/60 bg-amber-500/25 text-amber-100"
                    : "border-amber-400/30 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20"
                }`}
              >
                ទាំង {DOLL_CHARACTER_IDS.length}
              </button>
            </div>
          </div>

          {/* Search box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute left-2 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              data-testid="roaming-doll-search"
              value={characterSearchQuery}
              onChange={(e) => setCharacterSearchQuery(e.target.value)}
              placeholder="ស្វែងរកតួអង្គ ឬប្រទេស..."
              aria-label="ស្វែងរកតួអង្គ ឬប្រទេស"
              className="w-full pl-7 pr-7 py-1.5 rounded-lg bg-[#080B11] border border-white/[0.1] text-[11px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400/60 focus:ring-2 focus:ring-amber-500/20 transition-colors duration-150"
            />
            {characterSearchQuery && (
              <button
                type="button"
                aria-label="សម្អាតការស្វែងរក"
                onClick={() => setCharacterSearchQuery("")}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Auto-categorized country filter buttons */}
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              data-testid="roaming-doll-country-all"
              aria-pressed={characterCountryFilter === "all"}
              onClick={() => setCharacterCountryFilter("all")}
              className={`px-2 py-1 rounded-md border text-[9.5px] font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                characterCountryFilter === "all"
                  ? "border-amber-400/55 bg-amber-500/20 text-amber-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                  : "border-white/[0.08] bg-[#0B0F17] text-slate-300 hover:bg-[#161F31] hover:border-white/[0.16]"
              }`}
            >
              ទាំងអស់ {DOLL_CHARACTER_IDS.length}
            </button>
            {DOLL_COUNTRY_IDS.map((countryId) => {
              const meta = DOLL_COUNTRY_CATALOG[countryId];
              const count = dollsByCountry[countryId].length;
              const isSelected = characterCountryFilter === countryId;
              const countryIds = getDollsForCountry(countryId, DOLL_CHARACTER_IDS);
              const isAllActive =
                enabled &&
                activeIds.length === countryIds.length &&
                countryIds.every((id) => activeIds.includes(id));
              return (
                <button
                  key={countryId}
                  type="button"
                  data-testid={`roaming-doll-country-${countryId}`}
                  aria-pressed={isSelected}
                  onClick={() => {
                    setCharacterCountryFilter(countryId);
                    if (!characterSearchQuery.trim()) {
                      onChangeActiveIds(countryIds);
                      onToggleEnabled(true);
                    }
                  }}
                  title={`បែងចែក និងកំណត់តួអង្គ${meta.labelKm} (${count} តួ)`}
                  className={`px-2 py-1 rounded-md border text-[9.5px] font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    isSelected || isAllActive
                      ? `${meta.accentBorderActiveClass} ${meta.accentBgActiveClass} ${meta.accentTextClass}`
                      : "border-white/[0.08] bg-[#0B0F17] text-slate-300 hover:bg-[#161F31] hover:border-white/[0.16]"
                  }`}
                >
                  {meta.shortKm} {count}
                </button>
              );
            })}
          </div>

          {/* Sub-group quick assign buttons */}
          <div className="flex flex-wrap items-center gap-1">
            {[
              { key: "krama", label: "ក្រមា", ids: DOLL_KRAMA_IDS },
              { key: "mythic", label: "ទេវតា", ids: DOLL_MYTHIC_IDS },
              { key: "people", label: "ប្រជាជន", ids: DOLL_PEOPLE_IDS },
            ].map((grp) => {
              const active =
                enabled &&
                activeIds.length === grp.ids.length &&
                grp.ids.every((id) => activeIds.includes(id));
              return (
                <button
                  key={grp.key}
                  type="button"
                  onClick={() => {
                    setCharacterCountryFilter("khmer");
                    onChangeActiveIds([...grp.ids]);
                    onToggleEnabled(true);
                  }}
                  className={`px-1.5 py-0.5 rounded-md border text-[9.5px] font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer tabular-nums ${
                    active
                      ? "border-amber-400/55 bg-amber-500/20 text-amber-100"
                      : "border-white/[0.08] bg-[#0B0F17] text-slate-400 hover:border-amber-400/35 hover:bg-[#161F31] hover:text-slate-100"
                  }`}
                >
                  {grp.label} {grp.ids.length}
                </button>
              );
            })}
          </div>

          {/* Character list auto-grouped by country */}
          <div className="max-h-[308px] overflow-y-auto pr-0.5 space-y-2.5">
            {filteredCharacterIds.length === 0 ? (
              <div className="py-6 text-center text-[11px] text-slate-400">
                រកមិនឃើញតួអង្គត្រូវនឹង «{characterSearchQuery}» ទេ
              </div>
            ) : (
              DOLL_COUNTRY_IDS.map((countryId) => {
                const list = groupedFilteredIds[countryId];
                if (list.length === 0) return null;
                const cMeta = DOLL_COUNTRY_CATALOG[countryId];
                return (
                  <div key={countryId} className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-semibold px-0.5">
                      <span className={cMeta.accentTextClass}>
                        {cMeta.labelKm} · {list.length} តួ
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onChangeActiveIds([...list]);
                          onToggleEnabled(true);
                        }}
                        className="text-[9.5px] font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
                      >
                        ជ្រើសក្រុមនេះ
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {list.map((id) => {
                        const cfg = DOLL_CHARACTER_CATALOG[id];
                        const isChecked = enabled && activeIds.includes(id);
                        return (
                          <div
                            key={id}
                            className={`flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg border transition-colors duration-150 ${
                              isChecked
                                ? "bg-[#151E30]/95 border-amber-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                                : "bg-[#0D131F]/80 border-white/[0.06] hover:bg-[#131C2D] hover:border-white/[0.12]"
                            }`}
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: cfg.accentColor }}
                              />
                              <div className="min-w-0">
                                <div className="text-[10.5px] font-semibold text-slate-100 truncate leading-tight">
                                  {cfg.nameKm}
                                </div>
                                <div className="text-[8.5px] text-slate-400 truncate leading-tight mt-0.5">
                                  {cfg.descKm}
                                </div>
                              </div>
                            </div>
                            <ToggleSwitch
                              checked={isChecked}
                              accent="amber"
                              size="xs"
                              ariaLabel={cfg.nameKm}
                              onChange={(next) => toggleCharacter(id, next)}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </ViewportClampedPopover>
    </div>
  );
};
