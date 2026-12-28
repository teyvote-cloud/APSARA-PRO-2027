import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  Film,
  Loader2,
  MapPin,
  RefreshCw,
  ScanText,
  Sparkles,
  Square,
  Users,
  Wand2,
  X,
  Zap,
} from "lucide-react";
import { copyTextSafely } from "../utils/safeClipboard";
import type { Story3DProject } from "../utils/story3dState";
import type { Story3DImportMode } from "../utils/story3dProjectIO";
import { getStory3DCharacterMeta } from "../utils/story3dWildlife";
import {
  AI_STORY_GENRES,
  AI_STORY_SPEED_OPTIONS,
  AI_STORY_TONES,
  generateAiStoryTitles,
  streamAiStoryScript,
  type AiGeneratedStory,
  type AiStoryGenre,
  type AiStoryMode,
  type AiStorySpeedMode,
  type AiStoryTone,
  type PartialAiGeneratedStory,
} from "../utils/aiStoryGenerator";
import {
  buildStory3DProjectFromScan,
  scanStoryContent,
} from "../utils/storyScriptScanner";

interface StoryAiGeneratorModalProps {
  open: boolean;
  onClose: () => void;
  onImportProject: (
    project: Story3DProject,
    mode: Story3DImportMode,
    warningsCount: number
  ) => void;
  onSendToScanner: (markdown: string, filename: string) => void;
}

type PreviewTab = "story" | "markdown";

export const StoryAiGeneratorModal: React.FC<StoryAiGeneratorModalProps> = ({
  open,
  onClose,
  onImportProject,
  onSendToScanner,
}) => {
  const [mode, setMode] = useState<AiStoryMode>("from_title");
  const [titleInput, setTitleInput] = useState("");
  const [settingHint, setSettingHint] = useState("");
  const [genre, setGenre] = useState<AiStoryGenre>("village");
  const [tone, setTone] = useState<AiStoryTone>("warm");
  const [characterCount, setCharacterCount] = useState<2 | 3 | 4>(3);
  const [sceneCount, setSceneCount] = useState<2 | 3 | 4 | 5>(3);
  const [turnsPerScene, setTurnsPerScene] = useState<2 | 3 | 4>(3);
  const [speedMode, setSpeedMode] = useState<AiStorySpeedMode>("lightning");
  const [importMode, setImportMode] = useState<Story3DImportMode>("replace");

  const [suggestedTitles, setSuggestedTitles] = useState<string[]>([]);
  const [titlesElapsedMs, setTitlesElapsedMs] = useState<number | null>(null);
  const [isSuggestingTitles, setIsSuggestingTitles] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [generatedStory, setGeneratedStory] = useState<AiGeneratedStory | null>(null);
  const [streamingStory, setStreamingStory] = useState<PartialAiGeneratedStory | null>(null);
  const [generatedMarkdown, setGeneratedMarkdown] = useState("");
  const [liveElapsedMs, setLiveElapsedMs] = useState(0);
  const [finalElapsedMs, setFinalElapsedMs] = useState<number | null>(null);
  const [previewTab, setPreviewTab] = useState<PreviewTab>("story");
  const [copiedMd, setCopiedMd] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!open) {
      abortRef.current?.abort();
      abortRef.current = null;
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isGenerating) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, isGenerating, onClose]);

  useEffect(() => {
    if (!isGenerating) return;
    const start = Date.now();
    setLiveElapsedMs(0);
    const id = window.setInterval(() => {
      setLiveElapsedMs(Date.now() - start);
    }, 80);
    return () => window.clearInterval(id);
  }, [isGenerating]);

  const scannedPreview = useMemo(() => {
    if (!generatedMarkdown.trim()) return null;
    try {
      return scanStoryContent(generatedMarkdown, "ai_story.md");
    } catch {
      return null;
    }
  }, [generatedMarkdown]);

  const displayStory = isGenerating ? streamingStory : generatedStory;

  if (!open) return null;

  const formatElapsedSec = (ms: number): string => `${(Math.max(0, ms) / 1000).toFixed(1)}s`;

  const handleStopGenerating = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsGenerating(false);
    setStreamingStory(null);
  };

  const handleSuggestTitles = async () => {
    setIsSuggestingTitles(true);
    setErrorMsg(null);
    setTitlesElapsedMs(null);
    const startedAt = Date.now();
    try {
      const res = await generateAiStoryTitles({
        genre,
        tone,
        settingHint: settingHint.trim() || undefined,
      });
      setSuggestedTitles(res.titles);
      setTitlesElapsedMs(res.elapsedMs ?? Date.now() - startedAt);
      if (!titleInput.trim() && res.titles[0]) {
        setTitleInput(res.titles[0]);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "មិនអាចបង្កើតចំណងជើងដោយ AI បានទេ។"
      );
    } finally {
      setIsSuggestingTitles(false);
    }
  };

  const handleGenerateStory = async (overrideMode?: AiStoryMode) => {
    const activeMode = overrideMode ?? mode;
    if (activeMode === "from_title" && !titleInput.trim()) {
      setErrorMsg("សូមបញ្ចូលចំណងជើងរឿងជាមុនសិន ឬចុច «AI បង្កើតស្វ័យប្រវត្តិ»។");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const startedAt = Date.now();
    setIsGenerating(true);
    setErrorMsg(null);
    setFinalElapsedMs(null);
    setStreamingStory(null);
    setPreviewTab("story");

    try {
      const res = await streamAiStoryScript(
        {
          mode: activeMode,
          titleKm: activeMode === "from_title" ? titleInput.trim() : undefined,
          genre,
          tone,
          characterCount,
          sceneCount,
          turnsPerScene,
          settingHint: settingHint.trim() || undefined,
          speed: speedMode,
        },
        {
          onPartial: (partial) => {
            setStreamingStory(partial);
            if (activeMode === "auto_title" && partial.titleKm) {
              setTitleInput(partial.titleKm);
            }
          },
        },
        controller.signal
      );

      setGeneratedStory(res.story);
      setGeneratedMarkdown(res.markdown);
      setStreamingStory(null);
      setFinalElapsedMs(res.elapsedMs ?? Date.now() - startedAt);
      if (activeMode === "auto_title") {
        setTitleInput(res.story.titleKm);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setErrorMsg(
        err instanceof Error ? err.message : "មិនអាចបង្កើតសាច់រឿងដោយ AI បានទេ។"
      );
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setIsGenerating(false);
    }
  };

  const handleCopyMarkdown = async () => {
    if (!generatedMarkdown) return;
    const ok = await copyTextSafely(generatedMarkdown);
    if (ok) {
      setCopiedMd(true);
      window.setTimeout(() => setCopiedMd(false), 1800);
    }
  };

  const handleDownloadMarkdown = () => {
    if (!generatedMarkdown) return;
    const safeTitle = (generatedStory?.titleKm || "ai_story")
      .replace(/[^\p{L}\p{N}_-]+/gu, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 48);
    const blob = new Blob([generatedMarkdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${safeTitle || "ai_story"}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportDirect = () => {
    if (!scannedPreview || scannedPreview.scenes.length === 0) {
      setErrorMsg("មិនទាន់មានឈុតសាច់រឿងសម្រាប់ដាក់ចូលឆាក 3D ទេ។");
      return;
    }
    const project = buildStory3DProjectFromScan(scannedPreview, {
      includeAllCastInScenes: !scannedPreview.hasExplicitSceneCasts,
    });
    onImportProject(project, importMode, scannedPreview.warnings.length);
    onClose();
  };

  const handleOpenInScanner = () => {
    if (!generatedMarkdown) return;
    const safeFile = `${(generatedStory?.titleKm || "ai_story")
      .replace(/[^\p{L}\p{N}_-]+/gu, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 40) || "ai_story"}.md`;
    onSendToScanner(generatedMarkdown, safeFile);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-ai-generator-title"
      data-testid="story-ai-generator-modal"
    >
      <div className="w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl border border-emerald-300/25 bg-[#0C111B] shadow-[0_24px_80px_rgba(0,0,0,0.75)] overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-white/10 bg-[#101725]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400/25 to-amber-400/25 border border-emerald-300/40 flex items-center justify-center shrink-0">
              <Sparkles className="w-4.5 h-4.5 text-emerald-300" />
            </div>
            <div className="min-w-0">
              <h2
                id="story-ai-generator-title"
                className="text-sm sm:text-[15px] font-bold text-white truncate"
              >
                បង្កើតសាច់រឿង &amp; ការសន្ទនា ដោយ AI
              </h2>
              <p className="text-[11px] text-slate-300 truncate">
                គ្រាន់តែដាក់ចំណងជើង ឬឲ្យ AI បង្កើតចំណងជើង សាច់រឿង តួអង្គ និងការសន្ទនាខ្មែរសុទ្ធដោយស្វ័យប្រវត្តិ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="បិទ"
            className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-slate-300 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/10 min-h-0">
          {/* Left: Configuration Form */}
          <div className="lg:col-span-5 p-4 space-y-3.5 bg-[#0E1420]">
            {/* Mode switch */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#090D15] border border-white/10">
              <button
                type="button"
                data-testid="story-ai-mode-title"
                onClick={() => {
                  setMode("from_title");
                  setErrorMsg(null);
                }}
                className={`px-2.5 py-2 rounded-lg text-[11.5px] font-semibold transition cursor-pointer ${
                  mode === "from_title"
                    ? "bg-emerald-500/22 border border-emerald-300/50 text-emerald-100"
                    : "border border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                ពីចំណងជើង
              </button>
              <button
                type="button"
                data-testid="story-ai-mode-auto"
                onClick={() => {
                  setMode("auto_title");
                  setErrorMsg(null);
                }}
                className={`px-2.5 py-2 rounded-lg text-[11.5px] font-semibold transition cursor-pointer ${
                  mode === "auto_title"
                    ? "bg-amber-500/22 border border-amber-300/50 text-amber-100"
                    : "border border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                AI បង្កើតស្វ័យប្រវត្តិ
              </button>
            </div>

            {/* Title input + AI title suggestions */}
            {mode === "from_title" ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="ai-story-title-input"
                    className="text-[11.5px] font-semibold text-slate-200"
                  >
                    ចំណងជើងរឿង
                  </label>
                  <button
                    type="button"
                    data-testid="story-ai-suggest-titles-btn"
                    disabled={isSuggestingTitles || isGenerating}
                    onClick={handleSuggestTitles}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-medium bg-amber-400/15 border border-amber-300/40 text-amber-200 hover:bg-amber-400/25 disabled:opacity-50 cursor-pointer"
                  >
                    {isSuggestingTitles ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Wand2 className="w-3 h-3" />
                    )}
                    <span>សុំគំនិតចំណងជើង</span>
                    {titlesElapsedMs !== null && !isSuggestingTitles && (
                      <span className="text-[9.5px] text-amber-300/90 tabular-nums">
                        {formatElapsedSec(titlesElapsedMs)}
                      </span>
                    )}
                  </button>
                </div>
                <input
                  id="ai-story-title-input"
                  data-testid="story-ai-title-input"
                  type="text"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder="ឧ. ក្លិនផ្សែងចង្ក្រាន និងសំឡេងចាប៉ីពេលល្ងាច"
                  maxLength={200}
                  className="w-full px-3 py-2 rounded-lg bg-[#080B12] border border-white/15 focus:border-emerald-400/70 focus:outline-none text-xs text-white placeholder:text-slate-500"
                />
                {suggestedTitles.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {suggestedTitles.map((t, idx) => (
                      <button
                        key={`${t}-${idx}`}
                        type="button"
                        onClick={() => setTitleInput(t)}
                        className={`text-left px-2 py-1 rounded-md text-[10.5px] border transition cursor-pointer ${
                          titleInput === t
                            ? "bg-emerald-500/20 border-emerald-300/55 text-emerald-100"
                            : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.09]"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-amber-300/30 bg-amber-500/10 p-3 text-[11px] text-amber-100 leading-relaxed">
                AI នឹងគិតបង្កើត <span className="font-bold">ចំណងជើងរឿងខ្មែរថ្មី</span>, តួអង្គ {characterCount} នាក់, {sceneCount} ឈុត និងការសន្ទនាខ្មែរសុទ្ធដោយស្វ័យប្រវត្តិ ទៅតាមប្រភេទ និងអារម្មណ៍ដែលអ្នកជ្រើសរើសខាងក្រោម។
              </div>
            )}

            {/* Genre & Tone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="space-y-1">
                <span className="block text-[11px] font-medium text-slate-300">ប្រភេទរឿង</span>
                <select
                  value={genre}
                  onChange={(e) => setGenre(e.target.value as AiStoryGenre)}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#080B12] border border-white/15 text-xs text-slate-100 focus:border-emerald-400/60 focus:outline-none"
                >
                  {AI_STORY_GENRES.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.labelKm}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="block text-[11px] font-medium text-slate-300">អារម្មណ៍រឿង</span>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value as AiStoryTone)}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#080B12] border border-white/15 text-xs text-slate-100 focus:border-emerald-400/60 focus:outline-none"
                >
                  {AI_STORY_TONES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.labelKm}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Cast / Scenes / Turns counts */}
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <span className="block text-[10.5px] font-medium text-slate-300">តួអង្គ</span>
                <div className="grid grid-cols-3 gap-1">
                  {([2, 3, 4] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setCharacterCount(n)}
                      className={`py-1.5 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
                        characterCount === n
                          ? "bg-emerald-500/22 border-emerald-300/60 text-emerald-100"
                          : "bg-[#080B12] border-white/10 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <span className="block text-[10.5px] font-medium text-slate-300">ចំនួនឈុត</span>
                <div className="grid grid-cols-4 gap-1">
                  {([2, 3, 4, 5] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setSceneCount(n)}
                      className={`py-1.5 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
                        sceneCount === n
                          ? "bg-amber-500/22 border-amber-300/60 text-amber-100"
                          : "bg-[#080B12] border-white/10 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <span className="block text-[10.5px] font-medium text-slate-300">ជុំ/ឈុត</span>
                <div className="grid grid-cols-3 gap-1">
                  {([2, 3, 4] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setTurnsPerScene(n)}
                      className={`py-1.5 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
                        turnsPerScene === n
                          ? "bg-sky-500/22 border-sky-300/60 text-sky-100"
                          : "bg-[#080B12] border-white/10 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Optional setting hint */}
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-slate-300">
                ទីកន្លែង / គំនិតបន្ថែម (មិនបង្ខំ)
              </span>
              <input
                type="text"
                value={settingHint}
                onChange={(e) => setSettingHint(e.target.value)}
                placeholder="ឧ. ភូមិមាត់បឹង, ក្រោមដើមស្វាយ, ប្រាសាទអង្គរ, ហាងកាហ្វេ..."
                maxLength={120}
                className="w-full px-3 py-2 rounded-lg bg-[#080B12] border border-white/15 focus:border-emerald-400/60 focus:outline-none text-xs text-white placeholder:text-slate-500"
              />
            </label>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-400/40 bg-rose-950/50 px-3 py-2.5 text-[11px] text-rose-100"
              >
                <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMsg}</span>
              </div>
            )}

            {/* Speed mode selector */}
            <div className="grid grid-cols-2 gap-1.5">
              {AI_STORY_SPEED_OPTIONS.map((opt) => {
                const active = speedMode === opt.id;
                const isLightning = opt.id === "lightning";
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`story-ai-speed-${opt.id}`}
                    disabled={isGenerating}
                    onClick={() => setSpeedMode(opt.id)}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left transition cursor-pointer disabled:opacity-60 ${
                      active
                        ? isLightning
                          ? "bg-amber-400/18 border-amber-300/60 text-amber-100 shadow-sm shadow-amber-950/50"
                          : "bg-emerald-500/18 border-emerald-300/55 text-emerald-100"
                        : "bg-[#080B12] border-white/10 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {isLightning ? (
                      <Zap className={`w-3.5 h-3.5 shrink-0 ${active ? "text-amber-300" : "text-slate-400"}`} />
                    ) : (
                      <Sparkles className={`w-3.5 h-3.5 shrink-0 ${active ? "text-emerald-300" : "text-slate-400"}`} />
                    )}
                    <span className="min-w-0 leading-tight">
                      <span className="block text-[11px] font-bold truncate">{opt.labelKm}</span>
                      <span className="block text-[9.5px] opacity-75 truncate">{opt.descKm}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Primary Generate button */}
            <div className="space-y-2 pt-0.5">
              {isGenerating ? (
                <div className="flex items-center gap-2">
                  <div className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400/15 border border-amber-300/45 text-amber-100 text-xs font-bold">
                    <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                    <span>កំពុងសរសេរផ្ទាល់...</span>
                    <span
                      data-testid="story-ai-live-timer"
                      className="tabular-nums text-amber-200"
                    >
                      {formatElapsedSec(liveElapsedMs)}
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid="story-ai-stop-btn"
                    onClick={handleStopGenerating}
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/45 text-rose-100 text-xs font-semibold cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>បញ្ឈប់</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  data-testid="story-ai-generate-btn"
                  onClick={() => handleGenerateStory()}
                  className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg transition cursor-pointer ${
                    speedMode === "lightning"
                      ? "bg-gradient-to-r from-amber-400 to-emerald-400 hover:from-amber-300 hover:to-emerald-300 text-[#071510] shadow-amber-950/40"
                      : "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-[#061511] shadow-emerald-950/50"
                  }`}
                >
                  {speedMode === "lightning" ? (
                    <Zap className="w-4 h-4 fill-current" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  <span>
                    {mode === "from_title"
                      ? "បង្កើតសាច់រឿងពីចំណងជើង"
                      : "AI បង្កើតចំណងជើង & សាច់រឿង"}
                  </span>
                </button>
              )}

              {mode === "from_title" && !isGenerating && (
                <button
                  type="button"
                  onClick={() => {
                    setMode("auto_title");
                    void handleGenerateStory("auto_title");
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-amber-400/15 border border-white/10 hover:border-amber-300/40 text-[11px] font-medium text-amber-200 transition cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>ឲ្យ AI គិតចំណងជើង &amp; បង្កើតអ្វីៗទាំងអស់</span>
                </button>
              )}
            </div>
          </div>

          {/* Right: Live Preview */}
          <div className="lg:col-span-7 flex flex-col min-h-[340px] bg-[#0A0E17]">
            {!displayStory ? (
              isGenerating ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-amber-100/90 space-y-2.5">
                  <div className="w-12 h-12 rounded-2xl bg-amber-400/12 border border-amber-300/35 flex items-center justify-center">
                    <Zap className="w-6 h-6 text-amber-300 animate-pulse" />
                  </div>
                  <p className="text-xs font-semibold text-white">
                    កំពុងចាប់ផ្ដើមសរសេររឿងផ្ទាល់ ({formatElapsedSec(liveElapsedMs)})
                  </p>
                  <p className="text-[11px] max-w-sm leading-relaxed text-slate-400">
                    ចំណងជើង តួអង្គ និងការសន្ទនាខ្មែរនឹងលេចឡើងភ្លាមៗនៅទីនេះ...
                  </p>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-400 space-y-2.5">
                  <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center">
                    <Film className="w-6 h-6 text-emerald-300/70" />
                  </div>
                  <p className="text-xs font-semibold text-slate-200">
                    មិនទាន់មានសាច់រឿងដែលបានបង្កើតទេ
                  </p>
                  <p className="text-[11px] max-w-sm leading-relaxed text-slate-400">
                    បញ្ចូលចំណងជើង ឬជ្រើស «AI បង្កើតស្វ័យប្រវត្តិ» នៅខាងឆ្វេង។ ការសន្ទនាទាំងអស់នឹងត្រូវបានសរសេរជាភាសាខ្មែរសុទ្ធ គ្មានសញ្ញា Markdown ដើម្បីអាចបញ្ចូលសំឡេង TTS បានច្បាស់។
                  </p>
                </div>
              )
            ) : (
              <>
                {/* Result top bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-white/10 bg-[#0F1522]">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewTab("story")}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                        previewTab === "story"
                          ? "bg-emerald-500/20 border border-emerald-300/45 text-emerald-100"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      មើលសាច់រឿង
                    </button>
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={() => setPreviewTab("markdown")}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold disabled:opacity-40 cursor-pointer ${
                        previewTab === "markdown"
                          ? "bg-amber-500/20 border border-amber-300/45 text-amber-100"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      អត្ថបទ Markdown
                    </button>
                    {(isGenerating || finalElapsedMs !== null) && (
                      <span
                        data-testid="story-ai-elapsed-badge"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400/15 border border-amber-300/35 text-[10.5px] font-semibold text-amber-200 tabular-nums"
                      >
                        <Zap className="w-3 h-3 fill-current text-amber-300" />
                        {formatElapsedSec(isGenerating ? liveElapsedMs : finalElapsedMs ?? 0)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isGenerating || !generatedMarkdown}
                      onClick={handleCopyMarkdown}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-[10.5px] text-slate-200 disabled:opacity-40 cursor-pointer"
                    >
                      {copiedMd ? (
                        <Check className="w-3 h-3 text-emerald-300" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedMd ? "បានចម្លង" : "ចម្លង"}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isGenerating || !generatedMarkdown}
                      onClick={handleDownloadMarkdown}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-[10.5px] text-slate-200 disabled:opacity-40 cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      <span>.MD</span>
                    </button>
                  </div>
                </div>

                {/* Result content */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
                  {previewTab === "markdown" && !isGenerating ? (
                    <pre className="whitespace-pre-wrap break-words rounded-xl bg-[#070A10] border border-white/10 p-3.5 text-[11.5px] leading-relaxed text-slate-200 font-sans">
                      {generatedMarkdown}
                    </pre>
                  ) : (
                    <>
                      {/* Title & summary */}
                      {(displayStory.titleKm || displayStory.summaryKm) && (
                        <div className="rounded-xl border border-emerald-300/25 bg-emerald-500/[0.07] p-3.5 space-y-1">
                          <h3 className="text-sm font-bold text-white">
                            {displayStory.titleKm || "កំពុងបង្កើតចំណងជើង..."}
                          </h3>
                          {displayStory.summaryKm && (
                            <p className="text-[11.5px] text-slate-300 leading-relaxed">
                              {displayStory.summaryKm}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Characters summary */}
                      {displayStory.characters.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-200">
                            <Users className="w-3.5 h-3.5" />
                            <span>
                              តួអង្គ ({(!isGenerating && scannedPreview?.characters.length) || displayStory.characters.length} នាក់)
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {displayStory.characters.map((ch, cIdx) => {
                              const matched = !isGenerating
                                ? scannedPreview?.characters.find(
                                    (c) =>
                                      c.displayName.replace(/\s+/g, "") ===
                                      ch.nameKm.replace(/\s+/g, "")
                                  )
                                : undefined;
                              const dollMeta = matched
                                ? getStory3DCharacterMeta(matched.matchedCharacterId)
                                : null;
                              return (
                                <div
                                  key={`${ch.nameKm}-${cIdx}`}
                                  className="rounded-lg border border-white/10 bg-[#0F1522] px-3 py-2 space-y-0.5"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-white">
                                      {ch.nameKm} ({ch.age} ឆ្នាំ)
                                    </span>
                                    {dollMeta && (
                                      <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-200 border border-emerald-400/25">
                                        {dollMeta.nameKm}
                                      </span>
                                    )}
                                  </div>
                                  {ch.roleKm && (
                                    <p className="text-[10.5px] text-slate-400">{ch.roleKm}</p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Scenes & Dialogues */}
                      <div className="space-y-2.5">
                        {displayStory.scenes.map((sc, sIdx) => {
                          const grp = !isGenerating ? scannedPreview?.sceneGroups?.[sIdx] : undefined;
                          const isLastStreamingScene =
                            isGenerating && sIdx === displayStory.scenes.length - 1;
                          return (
                            <div
                              key={`${sc.sceneTitleKm}-${sIdx}`}
                              className="rounded-xl border border-white/10 bg-[#0E1420] overflow-hidden"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-white/[0.03] border-b border-white/10">
                                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-amber-100">
                                  <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                                  <span>
                                    ឈុតទី {sIdx + 1}: {sc.sceneTitleKm}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 text-[10px] text-slate-300">
                                  {sc.timeOfDayKm && <span>{sc.timeOfDayKm}</span>}
                                  {grp && (
                                    <span className="px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-400/30 text-sky-200 font-semibold">
                                      {grp.characterCount} តួ
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="p-3 space-y-2">
                                {sc.stageDirectionKm && (
                                  <p className="text-[10.5px] italic text-slate-400 leading-relaxed">
                                    {sc.stageDirectionKm}
                                  </p>
                                )}
                                <div className="space-y-1.5">
                                  {sc.dialogues.map((d, dIdx) => {
                                    const showCursor =
                                      isLastStreamingScene && dIdx === sc.dialogues.length - 1;
                                    return (
                                      <div
                                        key={`${d.speakerKm}-${dIdx}`}
                                        className="rounded-lg bg-[#080C14] border border-white/[0.06] px-2.5 py-1.5 text-[11.5px] leading-relaxed"
                                      >
                                        {d.speakerKm && (
                                          <span className="font-semibold text-emerald-300 mr-1.5">
                                            {d.speakerKm}
                                          </span>
                                        )}
                                        <span className="text-slate-100">{d.lineKm}</span>
                                        {showCursor && (
                                          <span className="inline-block w-1.5 h-3.5 ml-1 align-middle bg-amber-300 animate-pulse rounded-sm" />
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-5 py-3 border-t border-white/10 bg-[#101725]">
          <div className="inline-flex items-center rounded-lg border border-white/10 bg-[#080C14] overflow-hidden text-[11px]">
            <button
              type="button"
              onClick={() => setImportMode("replace")}
              className={`px-2.5 py-1.5 font-medium cursor-pointer ${
                importMode === "replace"
                  ? "bg-white/12 text-white"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              ជំនួសគម្រោង
            </button>
            <button
              type="button"
              onClick={() => setImportMode("append")}
              className={`px-2.5 py-1.5 font-medium border-l border-white/10 cursor-pointer ${
                importMode === "append"
                  ? "bg-white/12 text-white"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              បន្ថែមឈុត
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isGenerating || !generatedMarkdown}
              onClick={handleOpenInScanner}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-300/45 text-amber-100 text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              <ScanText className="w-3.5 h-3.5" />
              <span>កែក្នុងផ្ទាំងស្កេនរឿង</span>
            </button>
            <button
              type="button"
              data-testid="story-ai-import-direct-btn"
              disabled={isGenerating || !scannedPreview || scannedPreview.scenes.length === 0}
              onClick={handleImportDirect}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#051410] text-xs font-bold disabled:opacity-40 cursor-pointer"
            >
              <Film className="w-3.5 h-3.5" />
              <span>ដាក់ចូលឆាក 3D ផ្ទាល់</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
