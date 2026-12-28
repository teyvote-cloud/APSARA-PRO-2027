import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  Copy,
  Download,
  Eye,
  Film,
  MapPin,
  Mic,
  Music,
  Play,
  Sparkles,
  Square,
  Timer,
  Users,
  X,
  Zap,
} from "lucide-react";
import {
  KHMER_COENG_TOANDAKHEAT_RULES,
  KHMER_COENG_VOWEL_EXAMPLES,
  KHMER_CONSONANTS_33,
  KHMER_CONSONANTS_SERIES_O,
  KHMER_CONSONANTS_SERIES_OO,
  KHMER_DEPENDENT_VOWELS_24,
  KHMER_DIACRITICS_9,
  KHMER_DIGITS_0_TO_9,
  KHMER_INDEPENDENT_VOWELS_15,
  KHMER_TOANDAKHEAT_EXAMPLES,
  KHMER_VOWEL_COMPARISON_TABLE,
  combineKhmerSyllable,
  type KhmerConsonantSeries,
} from "../utils/khmerLiteracyFoundation";

import {
  KHMER_ORTHOGRAPHY_EPISODES,
  KHMER_ORTHOGRAPHY_PIPELINE_ASSET_PATH,
  KHMER_ORTHOGRAPHY_PIPELINE_DATA,
  buildModuleSubtitleKm,
  buildStory3DProjectFromEpisode,
  buildStory3DProjectFromPipeline,
  computeSyllableHighlightTimings,
  getActiveSyllableHighlightIndex,
  getQuizEditorialNoteKm,
  serializePipelineJson,
} from "../utils/khmerOrthographyPipeline";
import {
  KHMER_LITERACY_SCENE_PACKS,
  buildFullKhmerLiteracySeriesProject,
  buildStory3DProjectFromLiteracyPack,
  getPackVoiceSummaryKm,
} from "../utils/khmerLiteracyScenePacks";
import { STORY3D_BGM_LIBRARY } from "../utils/story3dAudio";
import { STORY3D_BACKGROUND_CATALOG, type Story3DProject } from "../utils/story3dState";
import { getStory3DCharacterMeta } from "../utils/story3dWildlife";

type LiteracyTab =
  | "consonants"
  | "srah_nissay"
  | "srah_penh"
  | "vannayut"
  | "coeng_rules"
  | "reference"
  | "studio_packs"
  | "pipeline";

interface KhmerLiteracyGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertSubtitle: (text: string) => void;
  onOpenLiteracy3DStage: () => void;
  onLoadPipelineProject?: (project: Story3DProject, autoSynthesize?: boolean) => void;
  onOpenQuizOverlay?: (initialQuestionIndex?: number) => void;
}

export const KhmerLiteracyGuideModal: React.FC<KhmerLiteracyGuideModalProps> = ({
  isOpen,
  onClose,
  onInsertSubtitle,
  onOpenLiteracy3DStage,
  onLoadPipelineProject,
  onOpenQuizOverlay,
}) => {
  const [activeTab, setActiveTab] = useState<LiteracyTab>("consonants");
  const [seriesFilter, setSeriesFilter] = useState<"all" | KhmerConsonantSeries>("all");
  const [blendConsonantIdx, setBlendConsonantIdx] = useState(0);
  const [blendVowelIdx, setBlendVowelIdx] = useState(0);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [revealedQuiz, setRevealedQuiz] = useState<Record<number, boolean>>({});
  const [highlightDrillIdx, setHighlightDrillIdx] = useState(1);
  const [highlightPlaying, setHighlightPlaying] = useState(false);
  const [highlightElapsed, setHighlightElapsed] = useState(0);

  const legDrills = useMemo(
    () =>
      KHMER_ORTHOGRAPHY_PIPELINE_DATA.modules.find((m) => m.id === "m3_legs_syllables")?.drills ??
      [],
    []
  );
  const activeDrill = legDrills[highlightDrillIdx] ?? legDrills[0];
  const activeDrillSyllables = activeDrill?.syllables ?? (activeDrill ? [activeDrill.word] : []);
  const activeDrillDurationSec = Math.max(1.8, activeDrillSyllables.length * 1.1);
  const activeTimings = useMemo(
    () => computeSyllableHighlightTimings(activeDrillSyllables, activeDrillDurationSec),
    [activeDrillSyllables, activeDrillDurationSec]
  );
  const activeHighlightIdx = highlightPlaying
    ? getActiveSyllableHighlightIndex(activeTimings, highlightElapsed)
    : -1;

  useEffect(() => {
    if (!highlightPlaying || !isOpen) return;
    let rafId = 0;
    let lastMs = performance.now();
    const tick = (nowMs: number) => {
      const dt = Math.min(0.1, (nowMs - lastMs) / 1000);
      lastMs = nowMs;
      setHighlightElapsed((prev) => {
        const next = prev + dt;
        return next >= activeDrillDurationSec ? 0 : next;
      });
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [highlightPlaying, isOpen, activeDrillDurationSec]);

  const visibleConsonants = useMemo(() => {
    if (seriesFilter === "o") return KHMER_CONSONANTS_SERIES_O;
    if (seriesFilter === "oo") return KHMER_CONSONANTS_SERIES_OO;
    return KHMER_CONSONANTS_33;
  }, [seriesFilter]);

  if (!isOpen) return null;

  const activeConsonant = KHMER_CONSONANTS_33[blendConsonantIdx] ?? KHMER_CONSONANTS_33[0];
  const activeVowel = KHMER_DEPENDENT_VOWELS_24[blendVowelIdx] ?? KHMER_DEPENDENT_VOWELS_24[0];
  const blendedSyllable = combineKhmerSyllable(activeConsonant, activeVowel);

  const handleCopy = (text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedText(text);
    window.setTimeout(() => setCopiedText((prev) => (prev === text ? null : prev)), 1400);
  };

  const tabs: ReadonlyArray<{ id: LiteracyTab; labelKm: string; countKm?: string }> = [
    { id: "consonants", labelKm: "ព្យញ្ជនៈ", countKm: "៣៣" },
    { id: "srah_nissay", labelKm: "ស្រៈនិស្ស័យ", countKm: "២៤" },
    { id: "srah_penh", labelKm: "ស្រៈពេញតួ", countKm: "១៥" },
    { id: "vannayut", labelKm: "វណ្ណយុត្ត & ជើង/លេខ", countKm: "៩+១០" },
    { id: "coeng_rules", labelKm: "ផ្សំជើង & ទណ្ឌឃាដ", countKm: "១៥" },
    { id: "reference", labelKm: "តារាងយោង (ផ្នែកទី២)" },
    { id: "studio_packs", labelKm: "តួអង្គ · ទីកន្លែង & សំឡេង", countKm: "៦" },
    { id: "pipeline", labelKm: "Pipeline JSON & Quiz", countKm: "៤+៣" },
  ];

  return (
    <div
      data-testid="khmer-literacy-modal"
      role="dialog"
      aria-modal="true"
      aria-label="មូលដ្ឋានអក្សរសាស្ត្រខ្មែរសម្រាប់វីដេអូ 3D កុមារ"
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-5xl max-h-[88vh] flex flex-col rounded-2xl bg-[#0B101A] border border-amber-300/30 shadow-[0_24px_80px_rgba(0,0,0,0.75)] overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-white/10 bg-gradient-to-r from-amber-500/10 via-transparent to-sky-500/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-300/40 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-white truncate">
                មូលដ្ឋានអក្សរសាស្ត្រខ្មែរសម្រាប់វីដេអូ 3D កុមារ
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                ផ្នែកទី១៖ រចនាសម្ព័ន្ធអក្សរខ្មែរ (៣ ផ្នែកធំៗ) · ផ្នែកទី២៖ តារាងយោងស្រៈនិស្ស័យ និងស្រៈពេញតួ
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="khmer-literacy-open-3d-stage"
              onClick={() => {
                onOpenLiteracy3DStage();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11.5px] font-semibold bg-amber-400/20 border border-amber-300/55 text-amber-100 hover:bg-amber-400/30 transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>បើកឆាក 3D អក្សរសាស្ត្រ</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="បិទ"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 text-slate-300 hover:text-white hover:bg-white/[0.12] transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 px-4 sm:px-5 py-2.5 border-b border-white/10 bg-[#0F1522]">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`khmer-literacy-tab-${tab.id}`}
                aria-pressed={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                  active
                    ? "bg-amber-400/20 border-amber-300/60 text-amber-100"
                    : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
                }`}
              >
                <span>{tab.labelKm}</span>
                {tab.countKm && (
                  <span className="text-[10px] font-mono opacity-80">{tab.countKm}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {activeTab === "consonants" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-slate-300">
                  ព្យញ្ជនៈខ្មែរមាន <span className="font-bold text-white">៣៣ តួ</span> — បែងចែកជា{" "}
                  <span className="text-amber-300 font-semibold">ពួក អ (១៥ តួ)</span> និង{" "}
                  <span className="text-sky-300 font-semibold">ពួក អ៊ (១៨ តួ)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: "all", label: "ទាំងអស់ (៣៣)" },
                      { id: "o", label: "ពួក អ (១៥)" },
                      { id: "oo", label: "ពួក អ៊ (១៨)" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSeriesFilter(f.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer ${
                        seriesFilter === f.id
                          ? f.id === "o"
                            ? "bg-amber-500/20 border-amber-300/60 text-amber-100"
                            : f.id === "oo"
                            ? "bg-sky-500/20 border-sky-300/60 text-sky-100"
                            : "bg-white/15 border-white/30 text-white"
                          : "bg-white/[0.04] border-white/10 text-slate-400 hover:bg-white/[0.08]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2">
                {visibleConsonants.map((c) => {
                  const isO = c.series === "o";
                  const subtitleSample = `ព្យញ្ជនៈ «${c.char}» (${c.seriesLabelKm}) · ជើង ${c.char}${c.coeng} · ${c.exampleWordKm} (${c.meaningHintKm})`;
                  return (
                    <button
                      key={c.char}
                      type="button"
                      onClick={() => onInsertSubtitle(subtitleSample)}
                      title={`ចុចដើម្បីដាក់ «${c.char}» ចូលអក្សររត់ឈុត 3D`}
                      className={`group flex flex-col items-center gap-1 p-2.5 rounded-xl border text-center transition cursor-pointer ${
                        isO
                          ? "bg-amber-500/[0.06] border-amber-300/25 hover:bg-amber-500/15 hover:border-amber-300/55"
                          : "bg-sky-500/[0.06] border-sky-300/25 hover:bg-sky-500/15 hover:border-sky-300/55"
                      }`}
                    >
                      <span
                        className={`text-[10px] font-semibold ${
                          isO ? "text-amber-300" : "text-sky-300"
                        }`}
                      >
                        {c.seriesLabelKm}
                      </span>
                      <span className="text-3xl font-bold text-white leading-tight">{c.char}</span>
                      <span className="text-[11px] text-slate-300 font-medium">
                        ជើង {c.char}
                        {c.coeng}
                      </span>
                      <span className="text-[10.5px] text-slate-400 truncate w-full">
                        {c.exampleWordKm}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "srah_nissay" && (
            <div className="space-y-3">
              <div className="text-xs text-slate-300">
                <span className="font-bold text-emerald-300">ស្រៈនិស្ស័យ (២៣–២៤ តួ)</span> —
                ត្រូវផ្សំជាមួយព្យញ្ជនៈដើមដើម្បីកំណត់សំឡេង អ / អ៊ (ចុចលើកាតដើម្បីដាក់ចូលឈុត 3D)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
                {KHMER_DEPENDENT_VOWELS_24.map((v) => {
                  const sub = `ស្រៈនិស្ស័យ «${v.syllableO} / ${v.syllableOo}» (${v.nameKm}) · ឧទាហរណ៍៖ ${v.exampleKm}`;
                  return (
                    <button
                      key={v.vowel}
                      type="button"
                      onClick={() => onInsertSubtitle(sub)}
                      className="flex flex-col items-center gap-1 p-2.5 rounded-xl bg-emerald-500/[0.06] border border-emerald-300/25 hover:bg-emerald-500/15 hover:border-emerald-300/60 transition cursor-pointer text-center"
                    >
                      <span className="text-2xl font-bold text-white leading-tight">
                        {v.syllableO}{" "}
                        <span className="text-slate-500 text-base font-normal">/</span>{" "}
                        <span className="text-sky-200">{v.syllableOo}</span>
                      </span>
                      <span className="text-[10.5px] text-emerald-200 font-medium">{v.nameKm}</span>
                      <span className="text-[10.5px] text-slate-400 truncate w-full">
                        {v.exampleKm}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "srah_penh" && (
            <div className="space-y-3">
              <div className="text-xs text-slate-300">
                <span className="font-bold text-pink-300">ស្រៈពេញតួ (១៥ តួ)</span> —
                អាចឈរតែឯងជាព្យាង្គ/ពាក្យ ជាពិសេសនៅដើមពាក្យ (ចុចលើកាតដើម្បីដាក់ចូលឈុត 3D)
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                {KHMER_INDEPENDENT_VOWELS_15.map((iv) => {
                  const sub = `ស្រៈពេញតួ «${iv.char}» (${iv.nameKm}) · ឧទាហរណ៍៖ ${iv.exampleKm}`;
                  return (
                    <button
                      key={iv.char}
                      type="button"
                      onClick={() => onInsertSubtitle(sub)}
                      className="flex flex-col items-center gap-1 p-3 rounded-xl bg-pink-500/[0.06] border border-pink-300/25 hover:bg-pink-500/15 hover:border-pink-300/60 transition cursor-pointer text-center"
                    >
                      <span className="text-3xl font-bold text-white leading-tight">{iv.char}</span>
                      <span className="text-xs font-semibold text-pink-200">{iv.exampleKm}</span>
                      <span className="text-[10px] text-slate-400 line-clamp-2">{iv.usageKm}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "vannayut" && (
            <div className="space-y-5">
              {/* Diacritics */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-violet-200">វណ្ណយុត្តខ្មែរ (៩)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {KHMER_DIACRITICS_9.map((d) => {
                    const sub = `វណ្ណយុត្ត «${d.nameKm}» (${d.sampleDisplay}) — ${d.roleKm} · ឧទាហរណ៍៖ ${d.exampleKm}`;
                    return (
                      <button
                        key={d.nameKm}
                        type="button"
                        onClick={() => onInsertSubtitle(sub)}
                        className="flex items-start gap-3 p-2.5 rounded-xl bg-violet-500/[0.06] border border-violet-300/25 hover:bg-violet-500/15 hover:border-violet-300/60 text-left transition cursor-pointer"
                      >
                        <span className="w-11 h-11 rounded-lg bg-violet-500/15 border border-violet-300/30 flex items-center justify-center text-2xl font-bold text-white shrink-0">
                          {d.sampleDisplay}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-violet-100">{d.nameKm}</div>
                          <div className="text-[10.5px] text-slate-300 leading-snug">{d.roleKm}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                            {d.exampleKm}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Subscripts */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-amber-200">
                  ធាតុផ្សំបន្ថែម៖ ជើងព្យញ្ជនៈ (៣៣ ជើង)
                </h3>
                <div className="grid grid-cols-6 sm:grid-cols-11 gap-1.5">
                  {KHMER_CONSONANTS_33.map((c) => (
                    <button
                      key={`coeng-${c.char}`}
                      type="button"
                      onClick={() => onInsertSubtitle(`ជើងព្យញ្ជនៈ «${c.char}${c.coeng}» (${c.nameKm})`)}
                      className="flex flex-col items-center py-1.5 px-1 rounded-lg bg-white/[0.04] border border-white/10 hover:bg-amber-400/15 hover:border-amber-300/50 transition cursor-pointer"
                    >
                      <span className="text-lg font-bold text-white">
                        {c.char}
                        {c.coeng}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Khmer Digits 0-9 */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-sky-200">លេខខ្មែរ (០–៩)</h3>
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                  {KHMER_DIGITS_0_TO_9.map((num) => (
                    <button
                      key={num.digit}
                      type="button"
                      onClick={() =>
                        onInsertSubtitle(`លេខខ្មែរ «${num.digit}» (${num.arabic}) — ${num.wordKm}`)
                      }
                      className="flex flex-col items-center p-2 rounded-xl bg-blue-500/[0.08] border border-blue-300/25 hover:bg-blue-500/20 hover:border-blue-300/60 transition cursor-pointer"
                    >
                      <span className="text-2xl font-bold text-white">{num.digit}</span>
                      <span className="text-[10px] text-blue-200 font-mono">{num.arabic}</span>
                      <span className="text-[10px] text-slate-300 truncate w-full text-center">
                        {num.wordKm}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "coeng_rules" && (
            <div className="space-y-5">
              {/* Rule Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {KHMER_COENG_TOANDAKHEAT_RULES.map((rule) => (
                  <div
                    key={rule.id}
                    className="p-3.5 rounded-xl bg-white/[0.03] border border-white/12 space-y-1.5"
                    style={{ borderColor: `${rule.accentHex}55` }}
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-white">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: rule.accentHex }}
                      />
                      <span>{rule.titleKm}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{rule.summaryKm}</p>
                    <p className="text-[11px] font-medium text-amber-100">
                      ឧទាហរណ៍៖ {rule.examplesLineKm}
                    </p>
                  </div>
                ))}
              </div>

              {/* Section 1: Coeng + Dependent Vowel (9 examples) */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-sky-200">
                  ជើងព្យញ្ជនៈ + ស្រៈនិស្ស័យ (ព្យញ្ជនៈដើមកំណត់ពួក អ/អ៊)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                  {KHMER_COENG_VOWEL_EXAMPLES.map((cw) => {
                    const isO = cw.series === "o";
                    const sub = `ផ្សំជើង «${cw.wordKm}» (${cw.breakdownKm}) — ព្យញ្ជនៈដើម «${cw.baseConsonant}» ${cw.seriesLabelKm} · ${cw.meaningKm}`;
                    return (
                      <button
                        key={cw.wordKm}
                        type="button"
                        onClick={() => onInsertSubtitle(sub)}
                        className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border text-center transition cursor-pointer ${
                          isO
                            ? "bg-amber-500/[0.06] border-amber-300/25 hover:bg-amber-500/15 hover:border-amber-300/60"
                            : "bg-sky-500/[0.06] border-sky-300/25 hover:bg-sky-500/15 hover:border-sky-300/60"
                        }`}
                      >
                        <span
                          className={`text-[10px] font-semibold ${
                            isO ? "text-amber-300" : "text-sky-300"
                          }`}
                        >
                          ដើម {cw.baseConsonant} · {cw.seriesLabelKm}
                        </span>
                        <span className="text-2xl font-bold text-white">{cw.wordKm}</span>
                        <span className="text-[10px] text-slate-300">{cw.breakdownKm}</span>
                        <span className="text-[10px] text-slate-400 truncate w-full">
                          {cw.meaningKm}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Toandakheat & Stacked Coda (6 examples) */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-purple-200">
                  ទណ្ឌឃាដ (៍) & តួប្រកបត្រួត (បំបាំងសំឡេង / ទម្រង់ប្រពៃណី)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {KHMER_TOANDAKHEAT_EXAMPLES.map((td) => {
                    const isTd = td.ruleKind === "toandakheat";
                    const sub = `${td.ruleLabelKm}៖ «${td.wordKm}» — ${td.readingNoteKm} · ${td.meaningKm}`;
                    return (
                      <button
                        key={td.wordKm}
                        type="button"
                        onClick={() => onInsertSubtitle(sub)}
                        className={`flex flex-col items-start gap-1 p-3 rounded-xl border text-left transition cursor-pointer ${
                          isTd
                            ? "bg-purple-500/[0.07] border-purple-300/30 hover:bg-purple-500/15 hover:border-purple-300/65"
                            : "bg-pink-500/[0.07] border-pink-300/30 hover:bg-pink-500/15 hover:border-pink-300/65"
                        }`}
                      >
                        <div className="w-full flex items-center justify-between gap-2">
                          <span className="text-xl font-bold text-white">{td.wordKm}</span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                              isTd
                                ? "bg-purple-500/15 border-purple-300/40 text-purple-200"
                                : "bg-pink-500/15 border-pink-300/40 text-pink-200"
                            }`}
                          >
                            {td.ruleLabelKm}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-200 leading-snug">
                          {td.readingNoteKm}
                        </span>
                        <span className="text-[10.5px] text-slate-400">{td.meaningKm}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === "reference" && (
            <div className="space-y-5">
              {/* Part 2 Reference Table */}
              <div className="rounded-xl border border-white/15 overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-white/[0.06] text-amber-200">
                    <tr>
                      <th className="px-3.5 py-2.5 font-bold">ប្រភេទ</th>
                      <th className="px-3.5 py-2.5 font-bold">លក្ខណៈសំខាន់</th>
                      <th className="px-3.5 py-2.5 font-bold">គំរូផ្សំ / ពាក្យ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {KHMER_VOWEL_COMPARISON_TABLE.map((row) => (
                      <tr key={row.typeKm} className="bg-[#0E1420] hover:bg-white/[0.03]">
                        <td className="px-3.5 py-3 font-bold text-white whitespace-nowrap">
                          <span
                            className="inline-block w-2 h-2 rounded-full mr-2"
                            style={{ backgroundColor: row.badgeColor }}
                          />
                          {row.typeKm}
                        </td>
                        <td className="px-3.5 py-3 text-slate-200">{row.keyFeatureKm}</td>
                        <td className="px-3.5 py-3 text-amber-100 font-medium">{row.examplesKm}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Interactive Syllable Blender */}
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-white">
                      ឧបករណ៍សាកល្បងផ្សំព្យាង្គ (ព្យញ្ជនៈ + ស្រៈនិស្ស័យ)
                    </h3>
                    <p className="text-[10.5px] text-slate-400">
                      ជ្រើសរើសព្យញ្ជនៈ និងស្រៈដើម្បីដាក់ផ្ទាល់លើអក្សររត់ឈុត 3D កុមារ
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-4 py-1.5 rounded-xl bg-amber-400/15 border border-amber-300/50 text-3xl font-bold text-white">
                      {blendedSyllable}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(blendedSyllable)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] bg-white/[0.06] border border-white/10 text-slate-200 hover:bg-white/[0.12] cursor-pointer"
                    >
                      {copiedText === blendedSyllable ? (
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>ចម្លង</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onInsertSubtitle(
                          `${activeConsonant.char} + ${activeVowel.vowel} = «${blendedSyllable}» (${activeConsonant.seriesLabelKm} · ${activeVowel.nameKm})`
                        )
                      }
                      className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-500/20 border border-emerald-300/55 text-emerald-100 hover:bg-emerald-500/30 cursor-pointer"
                    >
                      ដាក់លើឈុត 3D
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 text-[11px] text-slate-300">
                    <span>ព្យញ្ជនៈដើម ({activeConsonant.seriesLabelKm})</span>
                    <select
                      value={blendConsonantIdx}
                      onChange={(e) => setBlendConsonantIdx(Number(e.target.value))}
                      className="rounded-lg bg-[#0A0E17] border border-white/15 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-300/60"
                    >
                      {KHMER_CONSONANTS_33.map((c, idx) => (
                        <option key={c.char} value={idx}>
                          {c.char} — {c.seriesLabelKm} ({c.exampleWordKm})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1 text-[11px] text-slate-300">
                    <span>ស្រៈនិស្ស័យ (២៤ តួ)</span>
                    <select
                      value={blendVowelIdx}
                      onChange={(e) => setBlendVowelIdx(Number(e.target.value))}
                      className="rounded-lg bg-[#0A0E17] border border-white/15 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-300/60"
                    >
                      {KHMER_DEPENDENT_VOWELS_24.map((v, idx) => (
                        <option key={v.vowel} value={idx}>
                          {v.syllableO} / {v.syllableOo} — {v.nameKm} ({v.exampleKm})
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === "studio_packs" && (
            <div className="space-y-4">
              {/* Top Series Loader Banner */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-gradient-to-r from-amber-500/12 via-emerald-500/10 to-sky-500/12 border border-amber-300/35">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <Users className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>ឈុតផ្គូផ្គង តួអង្គ · ទីកន្លែង 3D & សំឡេងស៊ីគ្នា (៦ ផ្នែក)</span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    ផ្នែកនីមួយៗនៃអក្សរសាស្ត្រខ្មែរត្រូវបានផ្គូផ្គងជាមួយឆាក 3D ពិត តួអង្គសមស្រប ភ្លេង BGM និងសំឡេង TTS ផ្ទាល់។
                  </p>
                </div>
                {onLoadPipelineProject && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      data-testid="khmer-literacy-load-all-packs"
                      onClick={() => {
                        onLoadPipelineProject(buildFullKhmerLiteracySeriesProject(), false);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11.5px] font-semibold bg-white/[0.08] border border-white/25 text-white hover:bg-white/[0.15] transition cursor-pointer"
                    >
                      <Film className="w-3.5 h-3.5" />
                      <span>ផ្ទុកគ្រប់ ៦ ផ្នែក (១៣ ឈុត)</span>
                    </button>
                    <button
                      type="button"
                      data-testid="khmer-literacy-load-all-packs-voice"
                      onClick={() => {
                        onLoadPipelineProject(buildFullKhmerLiteracySeriesProject(), true);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11.5px] font-semibold bg-amber-400/22 border border-amber-300/60 text-amber-100 hover:bg-amber-400/32 transition cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>ផ្ទុក & បង្កើតសំឡេងទាំងអស់</span>
                    </button>
                  </div>
                )}
              </div>

              {/* 6 Matched Pack Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {KHMER_LITERACY_SCENE_PACKS.map((pack) => {
                  const stageMeta = STORY3D_BACKGROUND_CATALOG[pack.backgroundId];
                  const bgmMeta = STORY3D_BGM_LIBRARY[pack.bgmTrackId];
                  const leadMeta = getStory3DCharacterMeta(pack.leadCharacterId);
                  const partnerMeta = getStory3DCharacterMeta(pack.partnerCharacterId);
                  const voiceSummary = getPackVoiceSummaryKm(pack);
                  return (
                    <div
                      key={pack.id}
                      data-testid={`khmer-literacy-pack-${pack.id}`}
                      className="flex flex-col justify-between gap-3 p-3.5 rounded-xl bg-[#0E1420] border border-white/12 transition"
                      style={{ borderColor: `${pack.accentHex}55` }}
                    >
                      <div className="space-y-2.5">
                        {/* Title & section */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div
                              className="text-[10.5px] font-semibold"
                              style={{ color: pack.accentHex }}
                            >
                              {pack.sectionLabelKm}
                            </div>
                            <h3 className="text-sm font-bold text-white leading-snug">
                              {pack.titleKm}
                            </h3>
                          </div>
                          <span className="shrink-0 px-2 py-0.5 rounded-md text-[10px] font-medium bg-white/[0.06] border border-white/12 text-slate-300">
                            {pack.beats.length} ឈុត
                          </span>
                        </div>

                        {/* Matched 3D Stage Location */}
                        <div className="flex items-start gap-2 p-2.5 rounded-lg bg-white/[0.03] border border-white/8">
                          <MapPin className="w-3.5 h-3.5 text-sky-300 shrink-0 mt-0.5" />
                          <div className="min-w-0 space-y-0.5">
                            <div className="text-[11.5px] font-semibold text-sky-100">
                              {stageMeta?.labelKm ?? pack.backgroundId}
                            </div>
                            <div className="text-[10.5px] text-slate-400 leading-snug">
                              {pack.locationReasonKm}
                            </div>
                          </div>
                        </div>

                        {/* Matched Cast & Voice Profiles */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div className="p-2 rounded-lg bg-white/[0.025] border border-white/8 space-y-0.5">
                            <div className="text-[10px] text-amber-300 font-semibold">
                              តួឯក · {pack.leadRoleKm}
                            </div>
                            <div className="text-[11px] font-medium text-white truncate">
                              {leadMeta.nameKm}
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-slate-300">
                              <Mic className="w-3 h-3 text-amber-300/90 shrink-0" />
                              <span className="truncate">{voiceSummary.leadVoiceKm}</span>
                            </div>
                          </div>
                          <div className="p-2 rounded-lg bg-white/[0.025] border border-white/8 space-y-0.5">
                            <div className="text-[10px] text-emerald-300 font-semibold">
                              តួដៃគូ · {pack.partnerRoleKm}
                            </div>
                            <div className="text-[11px] font-medium text-white truncate">
                              {partnerMeta.nameKm}
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-slate-300">
                              <Mic className="w-3 h-3 text-emerald-300/90 shrink-0" />
                              <span className="truncate">{voiceSummary.partnerVoiceKm}</span>
                            </div>
                          </div>
                        </div>

                        {/* Voice Mood & BGM */}
                        <div className="space-y-1 text-[10.5px] text-slate-300">
                          <div className="flex items-center gap-1.5">
                            <Mic className="w-3 h-3 text-purple-300 shrink-0" />
                            <span>{pack.voiceMoodKm}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-slate-400">
                            <Music className="w-3 h-3 text-amber-300 shrink-0" />
                            <span>ភ្លេង BGM៖ {bgmMeta?.titleKm ?? pack.bgmTrackId}</span>
                          </div>
                        </div>

                        {/* Scene Beats Preview */}
                        <div className="space-y-1 pt-1 border-t border-white/8">
                          {pack.beats.map((beat, idx) => (
                            <div
                              key={beat.titleKm}
                              className="flex items-baseline gap-1.5 text-[10.5px] text-slate-300"
                            >
                              <span className="text-[9.5px] font-mono text-slate-500 shrink-0">
                                {idx + 1}.
                              </span>
                              <span className="font-semibold text-white/90 shrink-0">
                                {beat.titleKm}៖
                              </span>
                              <span className="text-slate-400 line-clamp-1">{beat.narrationKm}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Pack Actions */}
                      {onLoadPipelineProject && (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                          <button
                            type="button"
                            data-testid={`khmer-literacy-load-pack-${pack.id}`}
                            onClick={() => {
                              onLoadPipelineProject(
                                buildStory3DProjectFromLiteracyPack(pack.id),
                                false
                              );
                              onClose();
                            }}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white/[0.07] border border-white/18 text-white hover:bg-white/[0.14] transition cursor-pointer"
                          >
                            <Film className="w-3.5 h-3.5" />
                            <span>ផ្ទុកឈុត & តួអង្គ</span>
                          </button>
                          <button
                            type="button"
                            data-testid={`khmer-literacy-load-pack-voice-${pack.id}`}
                            onClick={() => {
                              onLoadPipelineProject(
                                buildStory3DProjectFromLiteracyPack(pack.id),
                                true
                              );
                              onClose();
                            }}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-500/20 border border-emerald-300/55 text-emerald-100 hover:bg-emerald-500/30 transition cursor-pointer"
                          >
                            <Mic className="w-3.5 h-3.5" />
                            <span>ផ្ទុក & បង្កើតសំឡេង</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "pipeline" && (
            <div className="space-y-5">
              {/* Pipeline Overview Header & Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-gradient-to-r from-sky-500/12 via-amber-500/10 to-purple-500/12 border border-amber-300/30">
                <div className="min-w-0 space-y-0.5">
                  <div className="text-sm font-bold text-white truncate">
                    {KHMER_ORTHOGRAPHY_PIPELINE_DATA.project_title}
                  </div>
                  <div className="text-[11px] text-slate-300">
                    ទស្សនិកជន៖ {KHMER_ORTHOGRAPHY_PIPELINE_DATA.target_audience} · ទម្រង់៖{" "}
                    {KHMER_ORTHOGRAPHY_PIPELINE_DATA.aspect_ratios.join(" / ")} · កាមេរ៉ា៖{" "}
                    <span className="font-mono text-amber-200">
                      {KHMER_ORTHOGRAPHY_PIPELINE_DATA.camera_style}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {onLoadPipelineProject && (
                    <button
                      type="button"
                      data-testid="khmer-pipeline-load-project"
                      onClick={() => {
                        onLoadPipelineProject(buildStory3DProjectFromPipeline());
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11.5px] font-semibold bg-emerald-500/22 border border-emerald-300/55 text-emerald-100 hover:bg-emerald-500/32 transition cursor-pointer"
                    >
                      <Film className="w-3.5 h-3.5" />
                      <span>ផ្ទុកគម្រោង 3D (៧ ឈុត)</span>
                    </button>
                  )}
                  <button
                    type="button"
                    data-testid="khmer-pipeline-copy-json"
                    onClick={() => handleCopy(serializePipelineJson())}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-white/[0.06] border border-white/15 text-slate-200 hover:bg-white/[0.12] cursor-pointer"
                  >
                    {copiedText === serializePipelineJson() ? (
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>ចម្លង JSON</span>
                  </button>
                  <a
                    href={KHMER_ORTHOGRAPHY_PIPELINE_ASSET_PATH}
                    download="khmer-orthography-pipeline.json"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-sky-500/15 border border-sky-300/40 text-sky-100 hover:bg-sky-500/25"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>ទាញយក JSON</span>
                  </a>
                  {onOpenQuizOverlay && (
                    <button
                      type="button"
                      data-testid="khmer-pipeline-open-quiz-overlay"
                      onClick={() => {
                        onOpenQuizOverlay(0);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-purple-500/22 border border-purple-300/55 text-purple-100 hover:bg-purple-500/32 cursor-pointer"
                    >
                      <Timer className="w-3.5 h-3.5" />
                      <span>Quiz Overlay 5s</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Batch Renderer: Episodes (3-5 min each) */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-emerald-200">
                  បំបែកជា Episodes សម្រាប់ Batch Renderer (៣–៥ នាទី/ភាគ)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {KHMER_ORTHOGRAPHY_EPISODES.map((ep) => (
                    <div
                      key={ep.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#0E1420] border border-white/12"
                      style={{ borderColor: `${ep.accentHex}55` }}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-xs font-bold text-white truncate">{ep.titleKm}</div>
                        <div className="text-[10.5px] text-slate-300">
                          {ep.audienceKm} · {ep.targetDurationLabelKm} ·{" "}
                          <span className="font-mono text-slate-400">
                            {ep.moduleIds.join(" + ")}
                          </span>
                        </div>
                      </div>
                      {onLoadPipelineProject && (
                        <button
                          type="button"
                          data-testid={`khmer-episode-load-${ep.id}`}
                          onClick={() => {
                            onLoadPipelineProject(buildStory3DProjectFromEpisode(ep.id));
                            onClose();
                          }}
                          className="shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white/[0.08] border border-white/20 text-white hover:bg-emerald-500/25 hover:border-emerald-300/60 transition cursor-pointer"
                        >
                          ផ្ទុកភាគនេះ
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Live TTS & Syllable Timing Highlight Preview */}
              {activeDrill && (
                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/12 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-amber-200">
                        Sync ជាមួយ TTS & Subtitles (ពណ៌ប្តូរតាមព្យាង្គពេលអាន)
                      </div>
                      <div className="text-[10.5px] text-slate-400">
                        {activeDrill.breakdown} · រយៈពេល {activeDrillDurationSec.toFixed(1)}s
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <select
                        value={highlightDrillIdx}
                        onChange={(e) => {
                          setHighlightDrillIdx(Number(e.target.value));
                          setHighlightElapsed(0);
                        }}
                        className="rounded-lg bg-[#0A0E17] border border-white/15 px-2 py-1 text-[11px] text-white"
                      >
                        {legDrills.map((d, idx) => (
                          <option key={d.word} value={idx}>
                            {d.word}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        data-testid="khmer-syllable-sync-toggle"
                        onClick={() => {
                          setHighlightElapsed(0);
                          setHighlightPlaying((prev) => !prev);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-400/20 border border-amber-300/55 text-amber-100 hover:bg-amber-400/30 cursor-pointer"
                      >
                        {highlightPlaying ? (
                          <Square className="w-3 h-3" />
                        ) : (
                          <Play className="w-3 h-3" />
                        )}
                        <span>{highlightPlaying ? "ឈប់" : "សាកល្បង"}</span>
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2 py-2">
                    {activeTimings.map((slot, idx) => {
                      const isLit = idx === activeHighlightIdx;
                      return (
                        <div
                          key={`${slot.text}-${idx}`}
                          className={`flex flex-col items-center px-4 py-2 rounded-xl border transition-all duration-150 ${
                            isLit
                              ? "bg-amber-400/25 border-amber-300 text-white scale-105 shadow-[0_0_20px_rgba(251,191,36,0.35)]"
                              : "bg-[#0A0E17] border-white/10 text-slate-300"
                          }`}
                        >
                          <span className="text-2xl font-bold">{slot.text}</span>
                          <span className="text-[9.5px] font-mono opacity-80">
                            {slot.startSec.toFixed(1)}s–{slot.endSec.toFixed(1)}s
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 4 Pipeline Modules */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold text-amber-200">
                  ម៉ូឌុលវីដេអូ 3D & អត្ថបទអាន TTS (៤ ម៉ូឌុល)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {KHMER_ORTHOGRAPHY_PIPELINE_DATA.modules.map((mod, idx) => (
                    <div
                      key={mod.id}
                      className="flex flex-col gap-2 p-3.5 rounded-xl bg-[#0E1420] border border-white/12"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[10px] font-mono text-amber-300">
                            Module {idx + 1} · {mod.id}
                          </div>
                          <div className="text-xs font-bold text-white">{mod.title}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onInsertSubtitle(buildModuleSubtitleKm(mod))}
                          className="shrink-0 px-2.5 py-1 rounded-md text-[10.5px] font-medium bg-amber-400/15 border border-amber-300/45 text-amber-100 hover:bg-amber-400/25 cursor-pointer"
                        >
                          ដាក់លើឈុត 3D
                        </button>
                      </div>

                      {mod.narration_km && (
                        <p className="text-[11px] text-slate-200 leading-relaxed bg-white/[0.03] rounded-lg px-2.5 py-1.5 border border-white/8">
                          🎙️ {mod.narration_km}
                        </p>
                      )}

                      {mod.visual_prompt_3d && (
                        <p className="text-[10.5px] text-sky-200/90 leading-snug">
                          🎬 3D Prompt: {mod.visual_prompt_3d}
                        </p>
                      )}

                      {mod.examples && mod.examples.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {mod.examples.map((ex) => (
                            <span
                              key={ex.word}
                              className="px-2 py-0.5 rounded-md bg-emerald-500/12 border border-emerald-300/35 text-[11px] text-emerald-100"
                            >
                              {ex.word} ({ex.group ?? "ស្រៈពេញតួ"})
                            </span>
                          ))}
                        </div>
                      )}

                      {mod.drills && mod.drills.length > 0 && (
                        <div className="grid grid-cols-1 gap-1.5">
                          {mod.drills.map((d) => (
                            <button
                              key={d.word}
                              type="button"
                              onClick={() =>
                                onInsertSubtitle(
                                  d.breakdown
                                    ? `«${d.word}» — ${d.breakdown}`
                                    : `«${d.word}» — ${d.note ?? ""}`
                                )
                              }
                              className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-amber-400/12 border border-white/10 text-left transition cursor-pointer"
                            >
                              <span className="text-xs font-bold text-white">{d.word}</span>
                              <span className="text-[10.5px] text-slate-300">
                                {d.syllables ? `${d.syllables.join(" + ")} · ` : ""}
                                {d.breakdown ?? d.note}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Quiz Questions */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold text-purple-200">
                  សំណួរល្បងប្រាជ្ញាកុមារ (Quiz ៣ សំណួរ)
                </h3>
                <div className="space-y-2">
                  {KHMER_ORTHOGRAPHY_PIPELINE_DATA.quiz_questions.map((qq, qIdx) => {
                    const shown = Boolean(revealedQuiz[qIdx]);
                    const editorialNote = getQuizEditorialNoteKm(qq.q);
                    return (
                      <div
                        key={qq.q}
                        className="p-3 rounded-xl bg-purple-500/[0.06] border border-purple-300/25 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white">
                            {qIdx + 1}. {qq.q}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedQuiz((prev) => ({ ...prev, [qIdx]: !prev[qIdx] }))
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10.5px] font-medium bg-purple-500/20 border border-purple-300/45 text-purple-100 hover:bg-purple-500/30 cursor-pointer"
                            >
                              <Eye className="w-3 h-3" />
                              <span>{shown ? "លាក់ចម្លើយ" : "បង្ហាញចម្លើយ"}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onInsertSubtitle(`សំណួរ៖ ${qq.q} — ចម្លើយ៖ ${qq.answer}`)
                              }
                              className="px-2.5 py-1 rounded-md text-[10.5px] font-medium bg-white/[0.06] border border-white/15 text-slate-200 hover:bg-white/[0.12] cursor-pointer"
                            >
                              ដាក់លើឈុត 3D
                            </button>
                          </div>
                        </div>
                        {shown && (
                          <div className="space-y-1">
                            <div className="text-xs font-semibold text-emerald-200">
                              ✓ ចម្លើយ៖ {qq.answer}
                            </div>
                            {editorialNote && (
                              <div className="text-[10.5px] text-amber-200/90">
                                {editorialNote}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
