import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  FileJson,
  FileText,
  Film,
  MapPin,
  Mic,
  Plus,
  ScanText,
  Sparkles,
  Upload,
  Users,
  X,
} from "lucide-react";
import {
  DOLL_EMOTION_CATALOG,
  DOLL_EMOTIONS,
  type DollEmotion,
} from "../utils/emotionCatalog";
import { DOLL_CHARACTER_IDS } from "../utils/roamingDollState";
import { copyTextSafely } from "../utils/safeClipboard";
import {
  STORY3D_BACKGROUND_CATALOG,
  type Story3DBackgroundId,
  type Story3DProject,
} from "../utils/story3dState";
import {
  getStory3DCharacterMeta,
  type Story3DCharacterId,
} from "../utils/story3dWildlife";
import type { Story3DImportMode } from "../utils/story3dProjectIO";
import {
  STORY3D_SAMPLE_CHAPEY_ASSET_PATH,
  buildStory3DProjectFromScan,
  scanStoryContent,
  type ScannedStoryResult,
} from "../utils/storyScriptScanner";

interface StoryScriptScannerModalProps {
  open: boolean;
  onClose: () => void;
  initialScriptText?: string;
  initialFilename?: string;
  onImportProject: (
    project: Story3DProject,
    mode: Story3DImportMode,
    warningsCount: number
  ) => void;
}

type ScannerTab = "characters" | "scenes" | "json";

const ALL_BACKGROUND_OPTIONS = Object.values(STORY3D_BACKGROUND_CATALOG);

export const StoryScriptScannerModal: React.FC<StoryScriptScannerModalProps> = ({
  open,
  onClose,
  initialScriptText,
  initialFilename,
  onImportProject,
}) => {
  const [rawInput, setRawInput] = useState("");
  const [filename, setFilename] = useState("");
  const [scanResult, setScanResult] = useState<ScannedStoryResult | null>(null);
  const [activeTab, setActiveTab] = useState<ScannerTab>("characters");
  const [isDragging, setIsDragging] = useState(false);
  const [isLoadingSample, setIsLoadingSample] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [characterMap, setCharacterMap] = useState<Record<string, Story3DCharacterId>>({});
  const [sceneBackgroundMap, setSceneBackgroundMap] = useState<
    Record<string, Story3DBackgroundId>
  >({});
  const [sceneEmotionMap, setSceneEmotionMap] = useState<Record<string, DollEmotion>>({});
  const [includeAllCastInScenes, setIncludeAllCastInScenes] = useState(true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const runScan = useCallback((content: string, name: string) => {
    setErrorMsg(null);
    const result = scanStoryContent(content, name);
    setScanResult(result);

    const nextCharMap: Record<string, Story3DCharacterId> = {};
    for (const c of result.characters) {
      nextCharMap[c.key] = c.matchedCharacterId;
    }
    const nextBgMap: Record<string, Story3DBackgroundId> = {};
    const nextEmoMap: Record<string, DollEmotion> = {};
    for (const sc of result.scenes) {
      nextBgMap[sc.id] = sc.location.backgroundId;
      nextEmoMap[sc.id] = sc.primaryEmotion;
    }
    setCharacterMap(nextCharMap);
    setSceneBackgroundMap(nextBgMap);
    setSceneEmotionMap(nextEmoMap);
    setIncludeAllCastInScenes(!result.hasExplicitSceneCasts);
    if (result.scenes.length > 0) {
      setActiveTab("characters");
    }
  }, []);

  useEffect(() => {
    if (!open || !initialScriptText?.trim()) return;
    const fname = initialFilename?.trim() || "ai_story.md";
    setRawInput(initialScriptText);
    setFilename(fname);
    runScan(initialScriptText, fname);
  }, [open, initialScriptText, initialFilename, runScan]);

  const handleFile = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        setRawInput(text);
        setFilename(file.name);
        runScan(text, file.name);
      } catch {
        setErrorMsg("មិនអាចអានឯកសារបានទេ សូមសាកល្បងឯកសារផ្សេង។");
      }
    },
    [runScan]
  );

  const handleLoadSample = useCallback(async () => {
    setIsLoadingSample(true);
    setErrorMsg(null);
    try {
      const resp = await fetch(STORY3D_SAMPLE_CHAPEY_ASSET_PATH);
      if (!resp.ok) throw new Error("fetch_failed");
      const text = await resp.text();
      setRawInput(text);
      setFilename("kh_village_chapey_01.json");
      runScan(text, "kh_village_chapey_01.json");
    } catch {
      setErrorMsg("មិនអាចផ្ទុកឯកសារគំរូបានទេ សូមបញ្ចូលឯកសារដោយផ្ទាល់។");
    } finally {
      setIsLoadingSample(false);
    }
  }, [runScan]);

  const jsonOutput = useMemo(() => {
    if (!scanResult) return "";
    const resolvedProject = buildStory3DProjectFromScan(scanResult, {
      characterMap,
      sceneBackgroundMap,
      sceneEmotionMap,
      includeAllCastInScenes,
    });
    return JSON.stringify(
      {
        storyboard_id: scanResult.storyboardId,
        format: scanResult.format,
        total_duration_sec: scanResult.totalDurationSec,
        characters: scanResult.characters.map((c) => ({
          key: c.key,
          name: c.displayName,
          matched_3d_id: characterMap[c.key] ?? c.matchedCharacterId,
          age: c.age,
          dominant_emotion: c.dominantEmotion,
          emotions: c.emotions,
          gestures: c.gestures.map((g) => g.labelKm),
          locations: c.locations.map((l) => STORY3D_BACKGROUND_CATALOG[l].labelKm),
          appearances: c.appearanceCount,
        })),
        scenes: scanResult.scenes.map((sc) => ({
          shot_index: sc.shotIndex,
          shot_id: sc.shotId,
          title_km: sc.titleKm,
          duration_sec: sc.durationSec,
          location: STORY3D_BACKGROUND_CATALOG[sceneBackgroundMap[sc.id] ?? sc.location.backgroundId].labelKm,
          location_detail: sc.location.locationPhrase,
          time_of_day: sc.location.timeOfDayKm,
          camera_movement: sc.location.cameraMovement,
          audio_cue: sc.location.audioCue,
          primary_emotion: sceneEmotionMap[sc.id] ?? sc.primaryEmotion,
          speaker: sc.speakerCharacterKey,
          participants: sc.participants.map((p) => ({
            character: p.characterName,
            emotion: p.emotion,
            gesture: p.actionLabelKm,
            is_speaking: p.isSpeaking,
          })),
        })),
        story3d_project_preview: {
          scenes_count: resolvedProject.scenes.length,
        },
      },
      null,
      2
    );
  }, [scanResult, characterMap, sceneBackgroundMap, sceneEmotionMap, includeAllCastInScenes]);

  const handleCopyJson = useCallback(async () => {
    if (!jsonOutput) return;
    const ok = await copyTextSafely(jsonOutput);
    if (ok) {
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 1800);
    }
  }, [jsonOutput]);

  const handleDownloadJson = useCallback(() => {
    if (!jsonOutput || !scanResult) return;
    const blob = new Blob([jsonOutput], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${scanResult.storyboardId || "scanned_story"}_breakdown.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [jsonOutput, scanResult]);

  const handleImport = useCallback(
    (mode: Story3DImportMode) => {
      if (!scanResult || scanResult.scenes.length === 0) return;
      const built = buildStory3DProjectFromScan(scanResult, {
        characterMap,
        sceneBackgroundMap,
        sceneEmotionMap,
        includeAllCastInScenes,
      });
      onImportProject(built, mode, scanResult.warnings.length);
      onClose();
    },
    [
      scanResult,
      characterMap,
      sceneBackgroundMap,
      sceneEmotionMap,
      includeAllCastInScenes,
      onImportProject,
      onClose,
    ]
  );

  if (!open) return null;

  return (
    <div
      data-testid="story-script-scanner-modal"
      role="dialog"
      aria-modal="true"
      aria-label="ស្កេនឯកសារសាច់រឿង"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-5xl max-h-[90vh] flex flex-col rounded-2xl bg-[#0F141E] border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.7)] overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10 bg-[#0B0E14]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-amber-400/15 border border-amber-300/35 flex items-center justify-center shrink-0">
              <ScanText className="w-4 h-4 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-white truncate">
                ស្កេនឯកសារសាច់រឿង & ការសន្ទនា
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                បំបែកតាមតួអង្គ ចាប់យកអារម្មណ៍ កាយវិកា និងទីកន្លែងដោយស្វ័យប្រវត្តិ (JSON / TXT / SRT)
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="story-scanner-close"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          {/* Input / Upload Area */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const f = e.dataTransfer.files?.[0];
                if (f) void handleFile(f);
              }}
              className={`lg:col-span-5 rounded-xl border border-dashed p-3.5 flex flex-col justify-between gap-3 transition ${
                isDragging
                  ? "border-amber-300 bg-amber-400/10"
                  : "border-white/20 bg-[#0B0E14]"
              }`}
            >
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <Upload className="w-4 h-4 text-cyan-300" />
                  <span>ផ្ទុកឯកសារសាច់រឿង ឬការសន្ទនា</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  អាចទម្លាក់ឯកសារ <span className="text-slate-200">.json</span>,{" "}
                  <span className="text-slate-200">.txt</span>,{" "}
                  <span className="text-slate-200">.md</span>, ឬ{" "}
                  <span className="text-slate-200">.srt</span> ទីនេះ ដើម្បីឱ្យប្រព័ន្ធស្កេនភ្លាមៗ។
                </p>
                {filename && (
                  <div className="text-[10.5px] text-emerald-300 truncate">
                    ឯកសារ៖ {filename}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,.txt,.md,.srt,.csv"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleFile(f);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  data-testid="story-scanner-upload-btn"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-xs font-semibold text-cyan-100 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  ជ្រើសឯកសារ
                </button>
                <button
                  type="button"
                  data-testid="story-scanner-load-sample"
                  disabled={isLoadingSample}
                  onClick={() => void handleLoadSample()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-300/40 text-xs font-semibold text-amber-100 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {isLoadingSample ? "កំពុងផ្ទុក..." : "សាករឿងតាសុខ & ចាប៉ី"}
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="story-scanner-textarea"
                  className="text-[11px] font-semibold text-slate-300"
                >
                  ឬបិទភ្ជាប់អត្ថបទសាច់រឿង / JSON Storyboard
                </label>
                <button
                  type="button"
                  data-testid="story-scanner-run-btn"
                  onClick={() => runScan(rawInput, filename)}
                  disabled={!rawInput.trim()}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#0B0E14] text-xs font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ScanText className="w-3.5 h-3.5" />
                  ស្កេនសាច់រឿង
                </button>
              </div>
              <textarea
                id="story-scanner-textarea"
                data-testid="story-scanner-textarea"
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                placeholder={'ឧទាហរណ៍៖\nតាសុខ: សួស្តីកូន មកអង្គុយក្រោមដើមស្វាយណា! (ញញឹម)\nវាសនា: បាទតា ខ្ញុំមកស្ដាប់តាដេញចាប៉ី។\n\nឬបិទភ្ជាប់ឯកសារ JSON Storyboard ទីនេះ...'}
                className="w-full h-28 rounded-xl bg-[#0B0E14] border border-white/15 focus:border-amber-300/60 focus:outline-none p-2.5 text-[11.5px] font-mono text-slate-200 placeholder:text-slate-500 resize-none"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-lg bg-rose-500/15 border border-rose-400/40 px-3 py-2 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}

          {/* Scan Results */}
          {scanResult && (
            <div className="flex flex-col gap-3">
              {/* Summary Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="rounded-xl bg-[#0B0E14] border border-white/10 px-3 py-2">
                  <div className="text-[10px] text-slate-400">តួអង្គដែលរកឃើញ</div>
                  <div className="text-lg font-bold text-white leading-tight">
                    {scanResult.characters.length}
                  </div>
                </div>
                <div className="rounded-xl bg-[#0B0E14] border border-white/10 px-3 py-2">
                  <div className="text-[10px] text-slate-400">ឈុត / វគ្គសរុប</div>
                  <div className="text-lg font-bold text-cyan-200 leading-tight">
                    {scanResult.scenes.length}{" "}
                    <span className="text-[11px] font-normal text-slate-400">
                      ({scanResult.totalDurationSec}s)
                    </span>
                  </div>
                </div>
                <div className="rounded-xl bg-[#0B0E14] border border-white/10 px-3 py-2">
                  <div className="text-[10px] text-slate-400">អារម្មណ៍ដែលចាប់បាន</div>
                  <div className="text-lg font-bold text-amber-200 leading-tight">
                    {scanResult.uniqueEmotions.length}
                  </div>
                </div>
                <div className="rounded-xl bg-[#0B0E14] border border-white/10 px-3 py-2">
                  <div className="text-[10px] text-slate-400">ទីកន្លែង / បរិយាកាស</div>
                  <div className="text-lg font-bold text-emerald-200 leading-tight">
                    {scanResult.uniqueLocations.length}
                  </div>
                </div>
              </div>

              {scanResult.sceneGroups && scanResult.sceneGroups.length > 0 && (
                <div
                  data-testid="story-scanner-scene-groups"
                  className="rounded-xl bg-[#0B0E14] border border-white/10 p-2.5 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2 text-[10.5px]">
                    <span className="font-semibold text-white">
                      {scanResult.titleKm}
                    </span>
                    <span className="text-slate-400">
                      ចំនួនតួអង្គតាមឈុត ({scanResult.sceneGroups.length} ឈុត)
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                    {scanResult.sceneGroups.map((g) => (
                      <div
                        key={`grp-${g.groupIndex}`}
                        className="rounded-lg bg-white/[0.03] border border-white/10 px-2.5 py-1.5 flex flex-col gap-0.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-cyan-200 truncate">
                            {g.titleKm}
                          </span>
                          <span className="text-[10px] font-bold text-amber-200 shrink-0">
                            {g.characterCount} នាក់
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-300 truncate">
                          {g.characterNames.join(" · ")}
                        </div>
                        <div className="text-[9.5px] text-slate-500 truncate">
                          {g.locationLabelKm} · {g.timeOfDayKm} · {g.dialogueTurnCount} ជុំសន្ទនា
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {scanResult.warnings.length > 0 && (
                <div className="rounded-lg bg-amber-500/10 border border-amber-400/30 px-3 py-1.5 text-[11px] text-amber-200">
                  {scanResult.warnings.join(" • ")}
                </div>
              )}

              {/* Result Tabs */}
              <div className="flex items-center gap-1 border-b border-white/10 pb-2">
                <button
                  type="button"
                  data-testid="story-scanner-tab-characters"
                  onClick={() => setActiveTab("characters")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    activeTab === "characters"
                      ? "bg-amber-400/20 border-amber-300/50 text-amber-100"
                      : "bg-transparent border-transparent text-slate-400 hover:text-white"
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  តាមតួអង្គ ({scanResult.characters.length})
                </button>
                <button
                  type="button"
                  data-testid="story-scanner-tab-scenes"
                  onClick={() => setActiveTab("scenes")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    activeTab === "scenes"
                      ? "bg-cyan-500/20 border-cyan-400/50 text-cyan-100"
                      : "bg-transparent border-transparent text-slate-400 hover:text-white"
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  តាមឈុត ({scanResult.scenes.length})
                </button>
                <button
                  type="button"
                  data-testid="story-scanner-tab-json"
                  onClick={() => setActiveTab("json")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    activeTab === "json"
                      ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-100"
                      : "bg-transparent border-transparent text-slate-400 hover:text-white"
                  }`}
                >
                  <FileJson className="w-3.5 h-3.5" />
                  លទ្ធផល JSON
                </button>
              </div>

              {/* Tab 1: By Character */}
              {activeTab === "characters" && (
                <div
                  data-testid="story-scanner-characters-list"
                  className="grid grid-cols-1 md:grid-cols-2 gap-3"
                >
                  {scanResult.characters.map((ch) => {
                    const mappedId = characterMap[ch.key] ?? ch.matchedCharacterId;
                    const mappedMeta = getStory3DCharacterMeta(mappedId);
                    return (
                      <div
                        key={ch.key}
                        className="rounded-xl bg-[#0B0E14] border border-white/10 p-3 flex flex-col gap-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-white truncate">
                                {ch.displayName}
                              </span>
                              {ch.age !== null && (
                                <span className="text-[10px] text-slate-400">
                                  ({ch.age} ឆ្នាំ)
                                </span>
                              )}
                            </div>
                            <p className="text-[10.5px] text-slate-400 line-clamp-2 mt-0.5">
                              {ch.description}
                            </p>
                          </div>
                          <span className="text-[10px] font-semibold text-amber-200 shrink-0">
                            {ch.appearanceCount} ឈុត
                          </span>
                        </div>

                        {/* 3D Character Mapping */}
                        <div className="flex items-center gap-2">
                          <label className="text-[10px] text-slate-400 shrink-0">
                            តួ 3D:
                          </label>
                          <select
                            value={mappedId}
                            onChange={(e) =>
                              setCharacterMap((prev) => ({
                                ...prev,
                                [ch.key]: e.target.value as Story3DCharacterId,
                              }))
                            }
                            className="flex-1 min-w-0 rounded-lg bg-[#151B26] border border-white/15 px-2 py-1 text-[11px] text-slate-100 focus:border-amber-300/60 focus:outline-none"
                          >
                            {DOLL_CHARACTER_IDS.map((id) => {
                              const meta = getStory3DCharacterMeta(id);
                              return (
                                <option key={id} value={id}>
                                  {meta.nameKm} ({id})
                                </option>
                              );
                            })}
                          </select>
                        </div>

                        {/* Extracted Emotions / Gestures / Locations */}
                        <div className="flex flex-col gap-1.5 text-[10.5px]">
                          <div className="flex items-start gap-1.5">
                            <span className="text-slate-500 w-16 shrink-0">អារម្មណ៍:</span>
                            <span className="text-amber-200">
                              {ch.emotions
                                .map((e) => DOLL_EMOTION_CATALOG[e]?.labelKm ?? e)
                                .join(" · ") || "—"}
                            </span>
                          </div>
                          <div className="flex items-start gap-1.5">
                            <span className="text-slate-500 w-16 shrink-0">កាយវិកា:</span>
                            <span className="text-cyan-200">
                              {ch.gestures.map((g) => g.labelKm).join(" · ") || "—"}
                            </span>
                          </div>
                          <div className="flex items-start gap-1.5">
                            <span className="text-slate-500 w-16 shrink-0">ទីកន្លែង:</span>
                            <span className="text-emerald-200">
                              {ch.locations
                                .map((l) => STORY3D_BACKGROUND_CATALOG[l]?.labelKm ?? l)
                                .join(" · ") || "—"}
                            </span>
                          </div>
                        </div>

                        {/* Scenes / Lines for this character */}
                        <div className="flex flex-col gap-1 pt-2 border-t border-white/10">
                          {ch.lines.map((line, idx) => (
                            <div
                              key={`${ch.key}-${line.shotId}-${idx}`}
                              className="rounded-lg bg-white/[0.03] border border-white/5 px-2.5 py-1.5 flex flex-col gap-0.5"
                            >
                              <div className="flex items-center justify-between gap-2 text-[10px]">
                                <span className="font-semibold text-slate-200 truncate">
                                  #{line.shotIndex} {line.titleKm}
                                </span>
                                <span className="text-slate-400 shrink-0">
                                  {DOLL_EMOTION_CATALOG[line.emotion]?.labelKm}
                                  {line.isSpeaking ? " · អ្នកនិយាយ" : ""}
                                </span>
                              </div>
                              <p className="text-[10.5px] text-slate-400 line-clamp-2">
                                {line.text}
                              </p>
                            </div>
                          ))}
                        </div>
                        <div className="text-[9.5px] text-slate-500">
                          ផ្គូផ្គងដោយស្វ័យប្រវត្តិ៖ {mappedMeta.nameKm}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Tab 2: By Scene / Shot */}
              {activeTab === "scenes" && (
                <div
                  data-testid="story-scanner-scenes-list"
                  className="flex flex-col gap-2.5"
                >
                  {scanResult.scenes.map((sc) => {
                    const bgId = sceneBackgroundMap[sc.id] ?? sc.location.backgroundId;
                    const primaryEmo = sceneEmotionMap[sc.id] ?? sc.primaryEmotion;
                    return (
                      <div
                        key={sc.id}
                        className="rounded-xl bg-[#0B0E14] border border-white/10 p-3 flex flex-col gap-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/35 text-[10px] font-bold text-cyan-200 shrink-0">
                              ឈុត {sc.shotIndex}
                            </span>
                            <span className="text-xs font-bold text-white truncate">
                              {sc.titleKm}
                            </span>
                            <span className="text-[10px] text-slate-400 shrink-0">
                              ({sc.durationSec}s · {sc.location.cameraMovement})
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[10px] font-semibold text-emerald-200">
                              {sc.participants.length} តួ
                            </span>
                            <span className="text-[10px] text-amber-200">
                              {sc.location.timeOfDayKm}
                            </span>
                          </div>
                        </div>

                        {/* Editable Location & Primary Emotion */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <label className="flex items-center gap-2 text-[10.5px] text-slate-400">
                            <MapPin className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                            <select
                              value={bgId}
                              onChange={(e) =>
                                setSceneBackgroundMap((prev) => ({
                                  ...prev,
                                  [sc.id]: e.target.value as Story3DBackgroundId,
                                }))
                              }
                              className="flex-1 min-w-0 rounded-lg bg-[#151B26] border border-white/15 px-2 py-1 text-[11px] text-slate-100"
                            >
                              {ALL_BACKGROUND_OPTIONS.map((bg) => (
                                <option key={bg.id} value={bg.id}>
                                  {bg.labelKm}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label className="flex items-center gap-2 text-[10.5px] text-slate-400">
                            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            <select
                              value={primaryEmo}
                              onChange={(e) =>
                                setSceneEmotionMap((prev) => ({
                                  ...prev,
                                  [sc.id]: e.target.value as DollEmotion,
                                }))
                              }
                              className="flex-1 min-w-0 rounded-lg bg-[#151B26] border border-white/15 px-2 py-1 text-[11px] text-slate-100"
                            >
                              {DOLL_EMOTIONS.map((em) => (
                                <option key={em} value={em}>
                                  {DOLL_EMOTION_CATALOG[em].labelKm}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>

                        {sc.subtitleText ? (
                          <p className="text-[11px] text-amber-50 leading-relaxed">
                            {sc.subtitleText}
                          </p>
                        ) : (
                          <p className="text-[10.5px] text-slate-500 italic">
                            មិនទាន់មានអត្ថបទសន្ទនា (សូមបញ្ចូលតែពាក្យនិយាយសុទ្ធក្នុងឈុត 3D ដើម្បីបង្កើតសំឡេងច្បាស់)
                          </p>
                        )}

                        {/* Participants in this shot */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                          {sc.participants.map((p) => (
                            <div
                              key={`${sc.id}-${p.characterKey}`}
                              className={`rounded-lg border px-2.5 py-2 flex flex-col gap-1 ${
                                p.isSpeaking
                                  ? "bg-amber-400/10 border-amber-300/40"
                                  : "bg-white/[0.03] border-white/10"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[11px] font-bold text-white truncate">
                                  {p.characterName}
                                </span>
                                {p.isSpeaking && (
                                  <span className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-amber-200 shrink-0">
                                    <Mic className="w-3 h-3" />
                                    និយាយ
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-amber-100">
                                អារម្មណ៍៖ {p.emotionLabelKm}
                              </div>
                              <div className="text-[10px] text-cyan-200">
                                កាយវិកា៖ {p.gestures.map((g) => g.labelKm).join(", ")}
                              </div>
                            </div>
                          ))}
                        </div>

                        {sc.location.audioCue && (
                          <div className="text-[10px] text-slate-500">
                            ទីកន្លែងលម្អិត៖ {sc.location.locationPhrase} · សំឡេង៖{" "}
                            {sc.location.audioCue}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Tab 3: JSON Output */}
              {activeTab === "json" && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopyJson()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs text-slate-200 cursor-pointer"
                    >
                      {copiedJson ? (
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedJson ? "បានចម្លង" : "ចម្លង JSON"}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadJson}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-xs text-emerald-100 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      ទាញយក JSON
                    </button>
                  </div>
                  <pre className="rounded-xl bg-[#0B0E14] border border-white/10 p-3 text-[11px] font-mono text-slate-200 overflow-x-auto max-h-80">
                    {jsonOutput}
                  </pre>
                </div>
              )}
            </div>
          )}

          {!scanResult && (
            <div className="rounded-xl border border-white/10 bg-[#0B0E14] px-4 py-8 text-center flex flex-col items-center gap-2">
              <FileText className="w-7 h-7 text-slate-500" />
              <div className="text-xs font-semibold text-slate-300">
                មិនទាន់មានទិន្នន័យស្កេននៅឡើយទេ
              </div>
              <p className="text-[11px] text-slate-500 max-w-md">
                ផ្ទុកឯកសារសាច់រឿង បិទភ្ជាប់អត្ថបទ ឬចុច «សាករឿងតាសុខ & ចាប៉ី» ដើម្បីមើលការបំបែកតួអង្គ អារម្មណ៍ កាយវិកា និងទីកន្លែងដោយស្វ័យប្រវត្តិ។
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-t border-white/10 bg-[#0B0E14]">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-medium text-slate-200 cursor-pointer"
            >
              បិទ
            </button>
            <label className="inline-flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                data-testid="story-scanner-include-all-cast"
                checked={includeAllCastInScenes}
                onChange={(e) => setIncludeAllCastInScenes(e.target.checked)}
                className="accent-amber-400 w-3.5 h-3.5 rounded cursor-pointer"
              />
              <span>
                ដាក់តួអង្គទាំងអស់ក្នុងឈុត
                {scanResult && scanResult.characters.length > 1
                  ? ` (${Math.min(8, scanResult.characters.length)} នាក់)`
                  : ""}
              </span>
            </label>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="story-scanner-append-btn"
              disabled={!scanResult || scanResult.scenes.length === 0}
              onClick={() => handleImport("append")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-xs font-semibold text-cyan-100 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Plus className="w-3.5 h-3.5" />
              បន្ថែមឈុតចូលគម្រោង
            </button>
            <button
              type="button"
              data-testid="story-scanner-replace-btn"
              disabled={!scanResult || scanResult.scenes.length === 0}
              onClick={() => handleImport("replace")}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-xs font-bold text-[#0B0E14] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Sparkles className="w-3.5 h-3.5" />
              ជំនួសគម្រោងទាំងមូល
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
