import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileJson,
  FolderOpen,
  Layers,
  PlusSquare,
  Replace,
  Upload,
  X,
} from "lucide-react";
import {
  STORY3D_BACKGROUND_CATALOG,
  formatStoryTime,
  type Story3DProject,
} from "../utils/story3dState";
import {
  buildStory3DExportFilename,
  exportStory3DProjectEnvelope,
  formatJsonByteSize,
  getUtf8ByteLength,
  validateAndParseStory3DImport,
  type Story3DExportScope,
  type Story3DImportMode,
  type Story3DImportResult,
} from "../utils/story3dProjectIO";
import { copyTextSafely } from "../utils/safeClipboard";

export type Story3DProjectIOTab = "export" | "import";

export interface Story3DProjectIOModalProps {
  open: boolean;
  initialTab: Story3DProjectIOTab;
  project: Story3DProject;
  activeSceneIndex: number;
  onClose: () => void;
  onExportDownloaded: (filename: string, scope: Story3DExportScope) => void;
  onExportCopied: (scope: Story3DExportScope) => void;
  onApplyImport: (
    incoming: Story3DProject,
    mode: Story3DImportMode,
    warningsCount: number
  ) => void;
}

export const Story3DProjectIOModal: React.FC<Story3DProjectIOModalProps> = ({
  open,
  initialTab,
  project,
  activeSceneIndex,
  onClose,
  onExportDownloaded,
  onExportCopied,
  onApplyImport,
}) => {
  const [tab, setTab] = useState<Story3DProjectIOTab>(initialTab);
  const [exportScope, setExportScope] = useState<Story3DExportScope>("project");
  const [copied, setCopied] = useState(false);

  const [importMode, setImportMode] = useState<Story3DImportMode>("replace");
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [importResult, setImportResult] = useState<Story3DImportResult | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const copiedTimerRef = useRef<number | null>(null);
  const prevOpenRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const justOpened = open && !prevOpenRef.current;
    prevOpenRef.current = open;
    if (!justOpened) return;
    setTab(initialTab);
    setExportScope("project");
    setCopied(false);
    setImportMode("replace");
    setShowPasteBox(false);
    setPasteText("");
    setSelectedFileName(null);
    setIsDraggingOver(false);
    setImportResult(null);
  }, [open, initialTab]);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const safeSceneIndex = useMemo(() => {
    if (activeSceneIndex >= 0 && activeSceneIndex < project.scenes.length) {
      return activeSceneIndex;
    }
    return 0;
  }, [activeSceneIndex, project.scenes.length]);

  const activeScene = project.scenes[safeSceneIndex] ?? null;

  const exportJsonText = useMemo(() => {
    if (!open) return "";
    return exportStory3DProjectEnvelope(project, {
      scope: exportScope,
      sceneIndex: safeSceneIndex,
    });
  }, [open, project, exportScope, safeSceneIndex]);

  const exportFilename = useMemo(
    () => buildStory3DExportFilename(project.titleKm, exportScope, safeSceneIndex),
    [project.titleKm, exportScope, safeSceneIndex]
  );

  const exportBytes = useMemo(() => getUtf8ByteLength(exportJsonText), [exportJsonText]);

  const exportStats = useMemo(() => {
    const scenes = exportScope === "scene" && activeScene ? [activeScene] : project.scenes;
    const totalActors = scenes.reduce((sum, s) => sum + s.actors.length, 0);
    const totalDurationSec = scenes.reduce((sum, s) => sum + Math.max(1, s.durationSec), 0);
    return { sceneCount: scenes.length, totalActors, totalDurationSec };
  }, [exportScope, activeScene, project.scenes]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([exportJsonText], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = exportFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    onExportDownloaded(exportFilename, exportScope);
    onClose();
  }, [exportJsonText, exportFilename, exportScope, onExportDownloaded, onClose]);

  const handleCopyJson = useCallback(async () => {
    const ok = await copyTextSafely(exportJsonText);
    if (!ok) return;
    setCopied(true);
    onExportCopied(exportScope);
    if (copiedTimerRef.current !== null) {
      window.clearTimeout(copiedTimerRef.current);
    }
    copiedTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
  }, [exportJsonText, exportScope, onExportCopied]);

  const processRawImport = useCallback((raw: string, sourceLabel: string) => {
    setSelectedFileName(sourceLabel);
    setImportResult(validateAndParseStory3DImport(raw));
  }, []);

  const readFile = useCallback(
    async (file: File) => {
      try {
        const raw = await file.text();
        processRawImport(raw, file.name);
      } catch {
        setSelectedFileName(file.name);
        setImportResult({ ok: false, error: "មិនអាចអានឯកសារនេះបានទេ។" });
      }
    },
    [processRawImport]
  );

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      await readFile(file);
    },
    [readFile]
  );

  const handleDrop = useCallback(
    async (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDraggingOver(false);
      const file = e.dataTransfer.files?.[0];
      if (!file) return;
      await readFile(file);
    },
    [readFile]
  );

  const handleValidatePaste = useCallback(() => {
    processRawImport(pasteText, "អត្ថបទ JSON");
  }, [pasteText, processRawImport]);

  const handleConfirmImport = useCallback(() => {
    if (!importResult || !importResult.ok) return;
    onApplyImport(importResult.project, importMode, importResult.warnings.length);
    onClose();
  }, [importResult, importMode, onApplyImport, onClose]);

  if (!open) return null;

  return (
    <div
      data-testid="story3d-io-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="story3d-io-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#101520] text-slate-100 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/10 bg-[#0D111A]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-300/35 flex items-center justify-center shrink-0">
              <FileJson className="w-4.5 h-4.5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h3
                id="story3d-io-modal-title"
                className="text-sm sm:text-base font-bold text-white truncate"
              >
                នាំចេញ & នាំចូលគម្រោង Story 3D (JSON)
              </h3>
              <p className="text-[11px] text-slate-400 truncate">
                រក្សាទុកឈុតរឿង តួអង្គ ពន្លឺ កាមេរ៉ា DoF និងភ្លេង BGM ជាឯកសារ .json
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="story3d-io-close"
            onClick={onClose}
            aria-label="បិទផ្ទាំង JSON"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-white/10 hover:text-white transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-2 bg-[#0B0E14] border-b border-white/10">
          <button
            type="button"
            data-testid="story3d-io-tab-export"
            onClick={() => setTab("export")}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              tab === "export"
                ? "bg-emerald-500/18 border border-emerald-400/45 text-emerald-200"
                : "bg-transparent border border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]"
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>នាំចេញ (Export)</span>
          </button>
          <button
            type="button"
            data-testid="story3d-io-tab-import"
            onClick={() => setTab("import")}
            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              tab === "import"
                ? "bg-violet-500/18 border border-violet-400/45 text-violet-200"
                : "bg-transparent border border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]"
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>នាំចូល (Import)</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {tab === "export" ? (
            <>
              {/* Scope Selection */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  data-testid="story3d-export-scope-project"
                  onClick={() => setExportScope("project")}
                  className={`text-left p-3 rounded-xl border transition cursor-pointer ${
                    exportScope === "project"
                      ? "bg-emerald-500/12 border-emerald-400/50 text-white"
                      : "bg-white/[0.03] border-white/10 text-slate-300 hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <Layers className="w-3.5 h-3.5 text-emerald-300" />
                    <span>គម្រោងទាំងមូល</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {project.scenes.length} ឈុត · ទាំងអស់
                  </p>
                </button>
                <button
                  type="button"
                  data-testid="story3d-export-scope-scene"
                  disabled={!activeScene}
                  onClick={() => setExportScope("scene")}
                  className={`text-left p-3 rounded-xl border transition cursor-pointer disabled:opacity-40 ${
                    exportScope === "scene"
                      ? "bg-emerald-500/12 border-emerald-400/50 text-white"
                      : "bg-white/[0.03] border-white/10 text-slate-300 hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <FileJson className="w-3.5 h-3.5 text-amber-300" />
                    <span>ឈុតទី {safeSceneIndex + 1} ប៉ុណ្ណោះ</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 truncate">
                    {activeScene?.titleKm ?? "—"}
                  </p>
                </button>
              </div>

              {/* Summary Card */}
              <div className="rounded-xl border border-white/10 bg-[#0B0E14] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-400">ឈ្មោះឯកសារ</span>
                  <span
                    data-testid="story3d-export-filename"
                    className="font-mono text-[11px] text-amber-200 truncate max-w-[300px]"
                  >
                    {exportFilename}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10">
                  <div className="rounded-lg bg-white/[0.03] px-2.5 py-2 text-center">
                    <div className="text-[10px] text-slate-400">ឈុតរឿង</div>
                    <div className="text-sm font-bold text-white font-mono">
                      {exportStats.sceneCount}
                    </div>
                  </div>
                  <div className="rounded-lg bg-white/[0.03] px-2.5 py-2 text-center">
                    <div className="text-[10px] text-slate-400">តួអង្គសរុប</div>
                    <div className="text-sm font-bold text-white font-mono">
                      {exportStats.totalActors}
                    </div>
                  </div>
                  <div className="rounded-lg bg-white/[0.03] px-2.5 py-2 text-center">
                    <div className="text-[10px] text-slate-400">ថិរវេលា / ទំហំ</div>
                    <div className="text-xs font-bold text-emerald-300 font-mono mt-0.5">
                      {formatStoryTime(exportStats.totalDurationSec)} · {formatJsonByteSize(exportBytes)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  data-testid="story3d-export-copy-btn"
                  onClick={handleCopyJson}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 transition cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                      <span>បានចម្លង JSON</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-cyan-300" />
                      <span>ចម្លង JSON</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  data-testid="story3d-export-download-btn"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>ទាញយក .json</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <input
                ref={fileInputRef}
                data-testid="story3d-import-file-input"
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={handleFileChange}
              />

              {/* Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingOver(true);
                }}
                onDragLeave={() => setIsDraggingOver(false)}
                onDrop={handleDrop}
                className={`rounded-xl border-2 border-dashed p-5 text-center transition ${
                  isDraggingOver
                    ? "border-violet-400 bg-violet-500/12"
                    : "border-white/15 bg-[#0B0E14] hover:border-white/30"
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-400/30 flex items-center justify-center mx-auto mb-2.5">
                  <FolderOpen className="w-5 h-5 text-violet-300" />
                </div>
                <div className="text-xs font-semibold text-white">
                  ទម្លាក់ឯកសារ .json នៅទីនេះ ឬជ្រើសពីកុំព្យូទ័រ
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  គាំទ្រឯកសារ .story3d.json និងឯកសារ Story 3D .json ជំនាន់មុន (អតិបរមា 5 MB)
                </div>
                <div className="flex items-center justify-center gap-2 mt-3.5">
                  <button
                    type="button"
                    data-testid="story3d-import-browse-btn"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white transition cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>ជ្រើសឯកសារ .json</span>
                  </button>
                  <button
                    type="button"
                    data-testid="story3d-import-toggle-paste"
                    onClick={() => setShowPasteBox((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-medium text-slate-200 transition cursor-pointer"
                  >
                    <span>{showPasteBox ? "លាក់ប្រអប់ JSON" : "បិទភ្ជាប់ JSON"}</span>
                  </button>
                </div>
                {selectedFileName && (
                  <div className="mt-2.5 text-[11px] font-mono text-violet-200 truncate">
                    ឯកសារ៖ {selectedFileName}
                  </div>
                )}
              </div>

              {/* Optional Paste JSON Box */}
              {showPasteBox && (
                <div className="space-y-2">
                  <textarea
                    data-testid="story3d-import-paste-textarea"
                    value={pasteText}
                    onChange={(e) => setPasteText(e.target.value)}
                    placeholder='{"version": 1, "titleKm": "...", "scenes": [ ... ]}'
                    rows={5}
                    className="w-full rounded-xl bg-[#0B0E14] border border-white/15 focus:border-violet-400/60 focus:outline-none p-3 font-mono text-[11px] text-slate-200 placeholder:text-slate-600 resize-y"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      data-testid="story3d-import-validate-paste"
                      onClick={handleValidatePaste}
                      disabled={!pasteText.trim()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                      <span>ផ្ទៀងផ្ទាត់ JSON</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Validation Error */}
              {importResult && !importResult.ok && (
                <div
                  data-testid="story3d-import-error"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200"
                >
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{importResult.error}</span>
                </div>
              )}

              {/* Preview Summary & Merge Mode */}
              {importResult && importResult.ok && (
                <div
                  data-testid="story3d-import-preview"
                  className="rounded-xl border border-emerald-400/35 bg-emerald-950/20 p-3.5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-emerald-200 truncate">
                        {importResult.summary.titleKm}
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5 font-mono">
                        {importResult.summary.sceneCount} ឈុត ·{" "}
                        {importResult.summary.totalActors} តួអង្គ ·{" "}
                        {formatStoryTime(importResult.summary.totalDurationSec)}
                      </div>
                    </div>
                    <span className="shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                      {importResult.summary.isNativeEnvelope ? "Story 3D v1" : "Legacy JSON"}
                    </span>
                  </div>

                  {/* Scene titles preview */}
                  <div className="flex flex-wrap gap-1.5">
                    {importResult.summary.sceneTitles.slice(0, 6).map((title, idx) => (
                      <span
                        key={`${title}-${idx}`}
                        className="text-[10.5px] px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-slate-200 max-w-[180px] truncate"
                      >
                        {idx + 1}. {title}
                      </span>
                    ))}
                    {importResult.summary.sceneTitles.length > 6 && (
                      <span className="text-[10.5px] px-2 py-0.5 rounded-md bg-white/[0.04] text-slate-400">
                        +{importResult.summary.sceneTitles.length - 6} ឈុតទៀត
                      </span>
                    )}
                  </div>

                  {/* Backgrounds & Included Features */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-slate-400 pt-1.5 border-t border-white/10">
                    <span className="truncate">
                      ឆាក៖{" "}
                      {importResult.summary.backgrounds
                        .map((id) => STORY3D_BACKGROUND_CATALOG[id]?.labelKm ?? id)
                        .join(", ")}
                    </span>
                    {importResult.summary.hasLighting && (
                      <span className="text-amber-300">· ពន្លឺ 3D</span>
                    )}
                    {importResult.summary.hasWeather && (
                      <span className="text-pink-300">· អាកាសធាតុ</span>
                    )}
                    {importResult.summary.hasDof && (
                      <span className="text-cyan-300">· DoF</span>
                    )}
                    {importResult.summary.hasBgm && (
                      <span className="text-emerald-300">· ភ្លេង BGM</span>
                    )}
                  </div>

                  {/* Warnings */}
                  {importResult.warnings.length > 0 && (
                    <div
                      data-testid="story3d-import-warnings"
                      className="rounded-lg border border-amber-400/35 bg-amber-950/35 p-2.5 space-y-1"
                    >
                      {importResult.warnings.map((w, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-1.5 text-[11px] text-amber-200"
                        >
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Import Mode */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      data-testid="story3d-import-mode-replace"
                      onClick={() => setImportMode("replace")}
                      className={`text-left p-2.5 rounded-lg border transition cursor-pointer ${
                        importMode === "replace"
                          ? "bg-violet-500/18 border-violet-400/55 text-white"
                          : "bg-[#0B0E14] border-white/10 text-slate-300 hover:border-white/25"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold">
                        <Replace className="w-3.5 h-3.5 text-violet-300" />
                        <span>ជំនួសគម្រោង</span>
                      </div>
                      <p className="text-[10.5px] text-slate-400 mt-0.5">
                        បើកជំនួស {project.scenes.length} ឈុតបច្ចុប្បន្ន
                      </p>
                    </button>
                    <button
                      type="button"
                      data-testid="story3d-import-mode-append"
                      onClick={() => setImportMode("append")}
                      className={`text-left p-2.5 rounded-lg border transition cursor-pointer ${
                        importMode === "append"
                          ? "bg-violet-500/18 border-violet-400/55 text-white"
                          : "bg-[#0B0E14] border-white/10 text-slate-300 hover:border-white/25"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold">
                        <PlusSquare className="w-3.5 h-3.5 text-emerald-300" />
                        <span>បន្ថែមឈុតចូល</span>
                      </div>
                      <p className="text-[10.5px] text-slate-400 mt-0.5">
                        រក្សាឈុតចាស់ + បន្ថែម {importResult.summary.sceneCount} ឈុត
                      </p>
                    </button>
                  </div>
                </div>
              )}

              {/* Import Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-200 transition cursor-pointer"
                >
                  បោះបង់
                </button>
                <button
                  type="button"
                  data-testid="story3d-import-confirm-btn"
                  disabled={!importResult || !importResult.ok}
                  onClick={handleConfirmImport}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {importResult && importResult.ok && importMode === "append"
                      ? `បន្ថែម ${importResult.summary.sceneCount} ឈុត`
                      : "ជំនួសគម្រោង"}
                  </span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
