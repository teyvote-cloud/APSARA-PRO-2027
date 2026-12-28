import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Clapperboard,
  Film,
  Gauge,
  Layers,
  MonitorPlay,
  Radio,
  Sparkles,
  Subtitles,
  Video,
  X,
} from "lucide-react";
import { formatStoryTime } from "../utils/story3dState";
import {
  DEFAULT_STORY3D_WEBM_CONFIG,
  STORY3D_WEBM_FPS_PRESETS,
  STORY3D_WEBM_MAX_FPS,
  STORY3D_WEBM_MAX_HEIGHT,
  STORY3D_WEBM_MAX_WIDTH,
  STORY3D_WEBM_MIN_FPS,
  STORY3D_WEBM_MIN_HEIGHT,
  STORY3D_WEBM_MIN_WIDTH,
  STORY3D_WEBM_QUALITY_PRESETS,
  STORY3D_WEBM_RESOLUTION_PRESETS,
  buildStory3DVideoFilename,
  clampWebmFps,
  computeAspectRatioLabel,
  computeWebmTargetDurationSec,
  detectWebmCodecLabel,
  estimateWebmFileBytes,
  formatWebmByteSize,
  normalizeWebmExportConfig,
  pickSupportedWebmMimeType,
  resolveWebmBitrateBps,
  resolveWebmBitrateLabel,
  type Story3DVideoFormat,
  type Story3DWebmCodecChoice,
  type Story3DWebmExportConfig,
  type Story3DWebmScope,
} from "../utils/story3dWebmExport";

export interface Story3DWebmExportModalProps {
  open: boolean;
  projectTitleKm: string;
  sceneCount: number;
  activeSceneIndex: number;
  activeSceneTitleKm: string;
  activeSceneDurationSec: number;
  totalDurationSec: number;
  defaultSubtitles: boolean;
  initialConfig?: Story3DWebmExportConfig;
  onClose: () => void;
  onStartExport: (config: Story3DWebmExportConfig) => void;
}

export const Story3DWebmExportModal: React.FC<Story3DWebmExportModalProps> = ({
  open,
  projectTitleKm,
  sceneCount,
  activeSceneIndex,
  activeSceneTitleKm,
  activeSceneDurationSec,
  totalDurationSec,
  defaultSubtitles,
  initialConfig,
  onClose,
  onStartExport,
}) => {
  const [config, setConfig] = useState<Story3DWebmExportConfig>(() =>
    normalizeWebmExportConfig({
      ...(initialConfig ?? DEFAULT_STORY3D_WEBM_CONFIG),
      includeSubtitles: initialConfig?.includeSubtitles ?? defaultSubtitles,
    })
  );
  const [customWidthInput, setCustomWidthInput] = useState(String(config.width));
  const [customHeightInput, setCustomHeightInput] = useState(String(config.height));

  const prevOpenRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const justOpened = open && !prevOpenRef.current;
    prevOpenRef.current = open;
    if (!justOpened) return;
    const next = normalizeWebmExportConfig({
      ...(initialConfig ?? DEFAULT_STORY3D_WEBM_CONFIG),
      includeSubtitles: initialConfig?.includeSubtitles ?? defaultSubtitles,
    });
    setConfig(next);
    setCustomWidthInput(String(next.width));
    setCustomHeightInput(String(next.height));
  }, [open, initialConfig, defaultSubtitles]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const supportsRecording = useMemo(() => {
    if (typeof window === "undefined") return true;
    return typeof MediaRecorder !== "undefined" && typeof HTMLCanvasElement !== "undefined";
  }, []);

  const detectedMime = useMemo(() => {
    if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
      return "video/webm;codecs=vp9";
    }
    return pickSupportedWebmMimeType(config.codec, (m) => MediaRecorder.isTypeSupported(m));
  }, [config.codec]);

  const bitrateBps = useMemo(
    () =>
      resolveWebmBitrateBps(
        config.width,
        config.height,
        config.fps,
        config.quality,
        config.codec
      ),
    [config.width, config.height, config.fps, config.quality, config.codec]
  );

  const targetDurationSec = useMemo(
    () => computeWebmTargetDurationSec(config.scope, activeSceneDurationSec, totalDurationSec),
    [config.scope, activeSceneDurationSec, totalDurationSec]
  );

  const estimatedBytes = useMemo(
    () => estimateWebmFileBytes(targetDurationSec ?? 10, bitrateBps),
    [targetDurationSec, bitrateBps]
  );

  const aspectLabel = useMemo(
    () => computeAspectRatioLabel(config.width, config.height),
    [config.width, config.height]
  );

  const isMp4 = (config.format ?? "mp4") === "mp4";

  const outputFilename = useMemo(
    () => buildStory3DVideoFilename(projectTitleKm, config, activeSceneIndex),
    [projectTitleKm, config, activeSceneIndex]
  );

  if (!open) return null;

  const updateResolutionPreset = (
    presetId: Story3DWebmExportConfig["resolutionPreset"]
  ) => {
    if (presetId === "custom") {
      setConfig((prev) => ({ ...prev, resolutionPreset: "custom" }));
      return;
    }
    const preset = STORY3D_WEBM_RESOLUTION_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setConfig((prev) => ({
      ...prev,
      resolutionPreset: preset.id,
      width: preset.width,
      height: preset.height,
    }));
    setCustomWidthInput(String(preset.width));
    setCustomHeightInput(String(preset.height));
  };

  const commitCustomDimension = (axis: "width" | "height", rawValue: string) => {
    const parsed = Number(rawValue);
    const next = normalizeWebmExportConfig({
      ...config,
      resolutionPreset: "custom",
      width: axis === "width" ? parsed : config.width,
      height: axis === "height" ? parsed : config.height,
    });
    setConfig(next);
    setCustomWidthInput(String(next.width));
    setCustomHeightInput(String(next.height));
  };

  const handleStart = () => {
    const finalConfig = normalizeWebmExportConfig({
      ...config,
      width:
        config.resolutionPreset === "custom" ? Number(customWidthInput) || config.width : config.width,
      height:
        config.resolutionPreset === "custom"
          ? Number(customHeightInput) || config.height
          : config.height,
    });
    onStartExport(finalConfig);
  };

  const scopeOptions: Array<{
    id: Story3DWebmScope;
    titleKm: string;
    detailKm: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "project",
      titleKm: "គម្រោងទាំងមូល",
      detailKm: `${sceneCount} ឈុត · ${formatStoryTime(totalDurationSec)}`,
      icon: <Layers className="w-3.5 h-3.5 text-rose-300" />,
    },
    {
      id: "scene",
      titleKm: `ឈុតទី ${activeSceneIndex + 1} ប៉ុណ្ណោះ`,
      detailKm: `${activeSceneTitleKm || "—"} · ${formatStoryTime(activeSceneDurationSec)}`,
      icon: <Clapperboard className="w-3.5 h-3.5 text-amber-300" />,
    },
    {
      id: "manual",
      titleKm: "ថតផ្ទាល់ (Manual)",
      detailKm: "ថតរហូតដល់ចុចបញ្ឈប់",
      icon: <Radio className="w-3.5 h-3.5 text-cyan-300" />,
    },
  ];

  const codecOptions: Array<{ id: Story3DWebmCodecChoice; label: string }> = [
    { id: "auto", label: "Auto (VP9→VP8)" },
    { id: "vp9", label: "VP9 (ច្បាស់)" },
    { id: "vp8", label: "VP8 (លឿន)" },
  ];

  return (
    <div
      data-testid="story3d-webm-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="story3d-webm-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#101520] text-slate-100 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/10 bg-[#0D111A]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-400/35 flex items-center justify-center shrink-0">
              <Video className="w-4.5 h-4.5 text-rose-300" />
            </div>
            <div className="min-w-0">
              <h3
                id="story3d-webm-modal-title"
                className="text-sm sm:text-base font-bold text-white truncate"
              >
                {isMp4 ? "នាំចេញវីដេអូ 3D (MP4)" : "នាំចេញវីដេអូ 3D (WebM)"}
              </h3>
              <p className="text-[11px] text-slate-400 truncate">
                {isMp4
                  ? "ថតឆាក 3D ហើយបម្លែងស្វ័យប្រវត្តិទៅជា MP4 (H.264) សម្រាប់ YouTube, TikTok & ទូរស័ព្ទ"
                  : "កំណត់កម្រិតភាពច្បាស់ ល្បឿនរូបភាព (FPS) និងគុណភាពវីដេអូមុនពេលថតឆាក 3D"}
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="story3d-webm-close"
            onClick={onClose}
            aria-label="បិទផ្ទាំងនាំចេញ WebM"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-white/10 hover:text-white transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {!supportsRecording && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>កម្មវិធីរុករកនេះមិនគាំទ្រការថតវីដេអូ WebM (MediaRecorder) ទេ។</span>
            </div>
          )}

          {/* Export Scope */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5 text-rose-300" />
              <span>វិសាលភាពការថត (Export Scope)</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {scopeOptions.map((opt) => {
                const active = config.scope === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`story3d-webm-scope-${opt.id}`}
                    onClick={() => setConfig((prev) => ({ ...prev, scope: opt.id }))}
                    className={`text-left p-2.5 rounded-xl border transition cursor-pointer ${
                      active
                        ? "bg-rose-500/14 border-rose-400/55 text-white"
                        : "bg-[#0B0E14] border-white/10 text-slate-300 hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold">
                      {opt.icon}
                      <span>{opt.titleKm}</span>
                    </div>
                    <p className="text-[10.5px] text-slate-400 mt-0.5 truncate">{opt.detailKm}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Output Format (MP4 H.264 vs WebM) */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
              <Video className="w-3.5 h-3.5 text-amber-300" />
              <span>ទម្រង់ឯកសារវីដេអូ (Output Format)</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {([
                {
                  id: "mp4" as Story3DVideoFormat,
                  title: "MP4 (H.264 · ណែនាំ)",
                  desc: "ចាក់បានគ្រប់ទូរស័ព្ទ, YouTube, TikTok, FB, IG",
                },
                {
                  id: "webm" as Story3DVideoFormat,
                  title: "WebM (VP9 / VP8)",
                  desc: "ទាញយកភ្លាមៗ ដោយមិនបាច់បម្លែងលើម៉ាស៊ីនមេ",
                },
              ]).map((fmt) => {
                const active = (config.format ?? "mp4") === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    data-testid={`story3d-video-format-${fmt.id}`}
                    aria-pressed={active}
                    onClick={() => setConfig((prev) => ({ ...prev, format: fmt.id }))}
                    className={`text-left p-2.5 rounded-xl border transition cursor-pointer ${
                      active
                        ? "bg-amber-500/14 border-amber-400/55 text-white"
                        : "bg-[#0B0E14] border-white/10 text-slate-300 hover:border-white/25"
                    }`}
                  >
                    <div className="text-xs font-semibold">{fmt.title}</div>
                    <p className="text-[10.5px] text-slate-400 mt-0.5 truncate">{fmt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Resolution Presets + Custom */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
                <MonitorPlay className="w-3.5 h-3.5 text-sky-300" />
                <span>កម្រិតភាពច្បាស់ (Resolution)</span>
              </label>
              <span
                data-testid="story3d-webm-resolution-readout"
                className="font-mono text-[11px] text-sky-200"
              >
                {config.width} × {config.height} ({aspectLabel})
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {STORY3D_WEBM_RESOLUTION_PRESETS.map((preset) => {
                const active = config.resolutionPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    data-testid={`story3d-webm-res-${preset.id}`}
                    onClick={() => updateResolutionPreset(preset.id)}
                    className={`text-left px-3 py-2 rounded-xl border transition cursor-pointer ${
                      active
                        ? "bg-sky-500/15 border-sky-400/55 text-white"
                        : "bg-[#0B0E14] border-white/10 text-slate-300 hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-xs font-semibold">
                      <span className="truncate">{preset.shortLabel}</span>
                      <span className="font-mono text-[10px] text-slate-400 shrink-0">{preset.aspectLabel}</span>
                    </div>
                    <div className="flex items-center justify-between gap-1 text-[10px] text-slate-400 font-mono mt-0.5">
                      <span>{preset.width}×{preset.height}</span>
                      {preset.platformHint && (
                        <span className="font-sans text-[9.5px] text-sky-300/85 truncate">{preset.platformHint}</span>
                      )}
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                data-testid="story3d-webm-res-custom"
                onClick={() => updateResolutionPreset("custom")}
                className={`text-left px-3 py-2 rounded-xl border transition cursor-pointer ${
                  config.resolutionPreset === "custom"
                    ? "bg-sky-500/15 border-sky-400/55 text-white"
                    : "bg-[#0B0E14] border-white/10 text-slate-300 hover:border-white/25"
                }`}
              >
                <div className="text-xs font-semibold">ផ្ទាល់ខ្លួន (Custom)</div>
                <div className="text-[10px] text-slate-400 mt-0.5">កំណត់ W × H</div>
              </button>
            </div>

            {config.resolutionPreset === "custom" && (
              <div className="grid grid-cols-2 gap-2.5 p-3 rounded-xl border border-sky-400/30 bg-[#0B0E14]">
                <label className="space-y-1">
                  <span className="text-[10.5px] text-slate-400">
                    ទទឹង Width ({STORY3D_WEBM_MIN_WIDTH}–{STORY3D_WEBM_MAX_WIDTH})
                  </span>
                  <input
                    type="number"
                    data-testid="story3d-webm-custom-width"
                    min={STORY3D_WEBM_MIN_WIDTH}
                    max={STORY3D_WEBM_MAX_WIDTH}
                    step={2}
                    value={customWidthInput}
                    onChange={(e) => {
                      setCustomWidthInput(e.target.value);
                      const v = Number(e.target.value);
                      if (v >= STORY3D_WEBM_MIN_WIDTH && v <= STORY3D_WEBM_MAX_WIDTH) {
                        setConfig((prev) =>
                          normalizeWebmExportConfig({ ...prev, resolutionPreset: "custom", width: v })
                        );
                      }
                    }}
                    onBlur={() => commitCustomDimension("width", customWidthInput)}
                    className="w-full rounded-lg bg-[#101520] border border-white/15 px-2.5 py-1.5 font-mono text-xs text-white focus:border-sky-400 focus:outline-none"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10.5px] text-slate-400">
                    កម្ពស់ Height ({STORY3D_WEBM_MIN_HEIGHT}–{STORY3D_WEBM_MAX_HEIGHT})
                  </span>
                  <input
                    type="number"
                    data-testid="story3d-webm-custom-height"
                    min={STORY3D_WEBM_MIN_HEIGHT}
                    max={STORY3D_WEBM_MAX_HEIGHT}
                    step={2}
                    value={customHeightInput}
                    onChange={(e) => {
                      setCustomHeightInput(e.target.value);
                      const v = Number(e.target.value);
                      if (v >= STORY3D_WEBM_MIN_HEIGHT && v <= STORY3D_WEBM_MAX_HEIGHT) {
                        setConfig((prev) =>
                          normalizeWebmExportConfig({ ...prev, resolutionPreset: "custom", height: v })
                        );
                      }
                    }}
                    onBlur={() => commitCustomDimension("height", customHeightInput)}
                    className="w-full rounded-lg bg-[#101520] border border-white/15 px-2.5 py-1.5 font-mono text-xs text-white focus:border-sky-400 focus:outline-none"
                  />
                </label>
              </div>
            )}
          </div>

          {/* Framerate + Quality + Codec */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Framerate */}
            <div className="rounded-xl border border-white/10 bg-[#0B0E14] p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5 text-amber-300" />
                  <span>ល្បឿនរូបភាព (FPS)</span>
                </span>
                <span
                  data-testid="story3d-webm-fps-readout"
                  className="font-mono text-xs font-bold text-amber-200"
                >
                  {config.fps} FPS
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {STORY3D_WEBM_FPS_PRESETS.map((fpsVal) => {
                  const active = config.fps === fpsVal;
                  return (
                    <button
                      key={fpsVal}
                      type="button"
                      data-testid={`story3d-webm-fps-${fpsVal}`}
                      onClick={() => setConfig((prev) => ({ ...prev, fps: fpsVal }))}
                      className={`py-1.5 rounded-lg text-xs font-mono font-semibold border transition cursor-pointer ${
                        active
                          ? "bg-amber-400/20 border-amber-300/60 text-amber-100"
                          : "bg-white/[0.03] border-white/10 text-slate-300 hover:border-white/25"
                      }`}
                    >
                      {fpsVal}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  data-testid="story3d-webm-fps-slider"
                  min={STORY3D_WEBM_MIN_FPS}
                  max={STORY3D_WEBM_MAX_FPS}
                  step={1}
                  value={config.fps}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, fps: clampWebmFps(Number(e.target.value)) }))
                  }
                  className="flex-1 accent-amber-400 cursor-pointer"
                />
                <span className="font-mono text-[10px] text-slate-500 w-10 text-right">
                  {STORY3D_WEBM_MIN_FPS}–{STORY3D_WEBM_MAX_FPS}
                </span>
              </div>
            </div>

            {/* Quality & Codec */}
            <div className="rounded-xl border border-white/10 bg-[#0B0E14] p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                  <span>គុណភាព & Codec</span>
                </span>
                <span className="font-mono text-[10.5px] text-emerald-200">
                  {resolveWebmBitrateLabel(bitrateBps)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {STORY3D_WEBM_QUALITY_PRESETS.map((q) => {
                  const active = config.quality === q.id;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      data-testid={`story3d-webm-quality-${q.id}`}
                      onClick={() => setConfig((prev) => ({ ...prev, quality: q.id }))}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border transition cursor-pointer truncate ${
                        active
                          ? "bg-emerald-500/18 border-emerald-400/55 text-emerald-100"
                          : "bg-white/[0.03] border-white/10 text-slate-300 hover:border-white/25"
                      }`}
                    >
                      {q.labelKm}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-1.5">
                {codecOptions.map((c) => {
                  const active = config.codec === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      data-testid={`story3d-webm-codec-${c.id}`}
                      onClick={() => setConfig((prev) => ({ ...prev, codec: c.id }))}
                      className={`flex-1 py-1 rounded-md text-[10px] font-mono border transition cursor-pointer ${
                        active
                          ? "bg-white/12 border-white/35 text-white"
                          : "bg-transparent border-white/10 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Overlay Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0B0E14] px-3 py-2.5 cursor-pointer hover:border-white/20 transition">
              <span className="flex items-center gap-2 text-xs text-slate-200">
                <Subtitles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>ដាក់អក្សររត់ខ្មែរលើវីដេអូ</span>
              </span>
              <input
                type="checkbox"
                data-testid="story3d-webm-opt-subtitles"
                checked={config.includeSubtitles}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, includeSubtitles: e.target.checked }))
                }
                className="w-4 h-4 accent-amber-400 cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0B0E14] px-3 py-2.5 cursor-pointer hover:border-white/20 transition">
              <span className="flex items-center gap-2 text-xs text-slate-200">
                <Film className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                <span>ដាក់ចលនារលាយចូល-ចេញឈុត</span>
              </span>
              <input
                type="checkbox"
                data-testid="story3d-webm-opt-fade"
                checked={config.includeSceneFade}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, includeSceneFade: e.target.checked }))
                }
                className="w-4 h-4 accent-sky-400 cursor-pointer"
              />
            </label>
          </div>

          {/* Summary Strip */}
          <div className="rounded-xl border border-white/10 bg-[#0B0E14] p-3 space-y-2">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="text-slate-400">ឯកសារទាញយក</span>
              <span
                data-testid="story3d-webm-filename"
                className="font-mono text-amber-200 truncate max-w-[340px]"
              >
                {outputFilename}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-center">
              <div className="rounded-lg bg-white/[0.03] px-2 py-1.5">
                <div className="text-[10px] text-slate-400">Codec</div>
                <div className="font-mono text-xs font-bold text-white">
                  {isMp4 ? "H.264 (MP4)" : detectWebmCodecLabel(detectedMime || "video/webm")}
                </div>
              </div>
              <div className="rounded-lg bg-white/[0.03] px-2 py-1.5">
                <div className="text-[10px] text-slate-400">ថិរវេលា</div>
                <div className="font-mono text-xs font-bold text-sky-200">
                  {targetDurationSec !== null ? formatStoryTime(targetDurationSec) : "Live"}
                </div>
              </div>
              <div className="rounded-lg bg-white/[0.03] px-2 py-1.5">
                <div className="text-[10px] text-slate-400">ទំហំប៉ាន់ស្មាន</div>
                <div
                  data-testid="story3d-webm-estimated-size"
                  className="font-mono text-xs font-bold text-emerald-300"
                >
                  {targetDurationSec !== null
                    ? `~${formatWebmByteSize(estimatedBytes)}`
                    : `~${formatWebmByteSize(estimatedBytes)}/10s`}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-t border-white/10 bg-[#0D111A]">
          <span className="text-[10.5px] text-slate-400 hidden sm:inline">
            {isMp4
              ? "វីដេអូត្រូវបានថតផ្ទាល់ពីឆាក 3D ហើយបម្លែងជា .mp4 (H.264 +faststart) ស្វ័យប្រវត្តិ"
              : "វីដេអូត្រូវបានថតផ្ទាល់ពីឆាក 3D ហើយទាញយកជា .webm ស្វ័យប្រវត្តិ"}
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-200 transition cursor-pointer"
            >
              បោះបង់
            </button>
            <button
              type="button"
              data-testid="story3d-webm-start-btn"
              disabled={!supportsRecording}
              onClick={handleStart}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Video className="w-3.5 h-3.5" />
              <span>{isMp4 ? "ចាប់ផ្ដើមថត MP4" : "ចាប់ផ្ដើមថត WebM"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
