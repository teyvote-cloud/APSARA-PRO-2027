import React, { useMemo, useRef, useState } from "react";
import {
  BookmarkPlus,
  Check,
  Code2,
  Compass,
  Copy,
  Download,
  FilePlus2,
  Layers,
  MapPin,
  Maximize2,
  Minimize2,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wrench,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  CARDINAL_FACING_OPTIONS,
  COMPASS_DIRECTION_META,
  EQUIPMENT_AUTO_MAPPER,
  QUICK_APPEND_PRESETS_KM,
  SAMPLE_SITE_PROMPTS_KM,
  SITE_CATEGORY_LABELS_KM,
  SITE_MODE_LABELS_KM,
  SITE_ZONE_LABELS_KM,
  buildStagePropsFromExtraction,
  convertStagePropsToBaseNodes,
  extractSiteAndZones,
  loadSavedBlueprints,
  mergeSiteWithExistingBlueprint,
  persistSavedBlueprints,
  type BlueprintWorkflowMode,
  type CompassDirection,
  type SavedSiteBlueprint,
  type SiteMode,
  type SiteSpatialNode,
  type SiteZoneCategory,
} from "../utils/story3dSiteExtractor";
import type { Story3DSceneProp } from "../utils/story3dSceneProps";
import { copyTextSafely } from "../utils/safeClipboard";
import { Story3DSiteBlueprintSvg } from "./Story3DSiteBlueprintSvg";

const CATEGORY_ORDER: readonly SiteZoneCategory[] = [
  "structure_and_house",
  "perimeter_and_access",
  "landscape_and_agro",
  "construction_equipment",
  "props_and_utilities",
];

const CATEGORY_BADGE: Readonly<Record<SiteZoneCategory, string>> = {
  structure_and_house: "bg-amber-500/15 border-amber-400/40 text-amber-100",
  perimeter_and_access: "bg-sky-500/15 border-sky-400/40 text-sky-100",
  landscape_and_agro: "bg-emerald-500/15 border-emerald-400/40 text-emerald-100",
  construction_equipment: "bg-orange-500/15 border-orange-400/40 text-orange-100",
  props_and_utilities: "bg-indigo-500/15 border-indigo-400/40 text-indigo-100",
};

interface Story3DSiteExtractorModalProps {
  open: boolean;
  existingSceneProps?: readonly Story3DSceneProp[];
  onClose: () => void;
  onApplyToScene: (
    props: Story3DSceneProp[],
    masterPrompt: string,
    siteMode: SiteMode,
    applyMode: BlueprintWorkflowMode,
    clearBackgroundToEmpty: boolean
  ) => void;
  onNotify: (text: string, kind?: "ok" | "error") => void;
}

interface BaseTemplateRef {
  name: string;
  houseFacing: CompassDirection;
  siteMode: SiteMode;
  nodes: SiteSpatialNode[];
}

export const Story3DSiteExtractorModal: React.FC<Story3DSiteExtractorModalProps> = ({
  open,
  existingSceneProps = [],
  onClose,
  onApplyToScene,
  onNotify,
}) => {
  const [workflowMode, setWorkflowMode] = useState<BlueprintWorkflowMode>("new");
  const [promptInput, setPromptInput] = useState(SAMPLE_SITE_PROMPTS_KM[0].prompt);
  const [appendPromptInput, setAppendPromptInput] = useState("");
  const [modeOverride, setModeOverride] = useState<SiteMode | "auto">("auto");
  const [facingOverride, setFacingOverride] = useState<CompassDirection | "auto">("auto");
  const [activeTab, setActiveTab] = useState<"guide" | "zones" | "json" | "prompt">("guide");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [copiedWhich, setCopiedWhich] = useState<"json" | "prompt" | null>(null);
  const [savedBlueprints, setSavedBlueprints] = useState<SavedSiteBlueprint[]>(() =>
    loadSavedBlueprints()
  );
  const [baseTemplate, setBaseTemplate] = useState<BaseTemplateRef | null>(null);
  const [saveNameDraft, setSaveNameDraft] = useState("");
  const [showSaveInput, setShowSaveInput] = useState(false);
  const [clearBackgroundOnNew, setClearBackgroundOnNew] = useState(true);
  const [blueprintExpanded, setBlueprintExpanded] = useState(false);
  const [bpZoom, setBpZoom] = useState(1);
  const [bpPan, setBpPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [bpDragging, setBpDragging] = useState(false);
  const bpPanDragRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startPanX: number;
    startPanY: number;
  } | null>(null);
  const bpDidDragRef = useRef(false);
  const blueprintSvgRef = useRef<SVGSVGElement | null>(null);

  const newBundle = useMemo(
    () =>
      extractSiteAndZones(promptInput, {
        siteModeOverride: modeOverride,
        houseFacingOverride: facingOverride,
      }),
    [promptInput, modeOverride, facingOverride]
  );

  // Active base template when extending: explicit locked base, or current new blueprint preview
  const effectiveBase: BaseTemplateRef = useMemo(() => {
    if (baseTemplate) return baseTemplate;
    return {
      name: "ផ្លង់គំរូចាស់ (បច្ចុប្បន្ន)",
      houseFacing: newBundle.houseFacing,
      siteMode: newBundle.json.site_mode,
      nodes: newBundle.layoutNodes.map((n) => ({ ...n, origin: "base" as const })),
    };
  }, [baseTemplate, newBundle]);

  const mergedBundle = useMemo(
    () =>
      mergeSiteWithExistingBlueprint(effectiveBase, appendPromptInput, {
        siteModeOverride: modeOverride,
        houseFacingOverride: facingOverride,
      }),
    [effectiveBase, appendPromptInput, modeOverride, facingOverride]
  );

  const bundle = workflowMode === "append" ? mergedBundle : newBundle;
  const addedCount = workflowMode === "append" ? mergedBundle.addedCount : 0;
  const keptBaseCount = workflowMode === "append" ? mergedBundle.keptBaseCount : 0;

  const strictJsonText = useMemo(
    () => JSON.stringify(bundle.json, null, 2),
    [bundle.json]
  );

  const stagePropsPreview = useMemo(
    () => buildStagePropsFromExtraction(bundle),
    [bundle]
  );

  const selectedNode = useMemo(() => {
    if (selectedNodeId) {
      const found = bundle.layoutNodes.find((n) => n.id === selectedNodeId);
      if (found) return found;
    }
    return (
      bundle.layoutNodes.find(
        (n) => n.name_en === "main_house" || n.name_en === "khmer_stilt_house"
      ) ?? bundle.layoutNodes[0] ?? null
    );
  }, [bundle.layoutNodes, selectedNodeId]);

  if (!open) return null;

  const handleCopyJson = async () => {
    await copyTextSafely(strictJsonText);
    setCopiedWhich("json");
    window.setTimeout(() => setCopiedWhich(null), 1600);
    onNotify("បានចម្លង Strict JSON Auto-Extractor រួចរាល់!");
  };

  const handleCopyPrompt = async () => {
    await copyTextSafely(bundle.json.master_3d_scene_prompt);
    setCopiedWhich("prompt");
    window.setTimeout(() => setCopiedWhich(null), 1600);
    onNotify("បានចម្លង 16:9 Master 3D Scene Prompt រួចរាល់!");
  };

  const handleDownloadBlueprintPng = () => {
    const svg = blueprintSvgRef.current;
    if (!svg) return;
    const cloned = svg.cloneNode(true) as SVGSVGElement;
    cloned.setAttribute("viewBox", "0 0 640 360");
    cloned.setAttribute("width", "1280");
    cloned.setAttribute("height", "720");
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(cloned);
    const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1280;
      canvas.height = 720;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#061321";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const pngUrl = canvas.toDataURL("image/png");
        const a = document.createElement("a");
        a.href = pngUrl;
        a.download = `house-blueprint-${bundle.json.site_mode}-${bundle.houseFacing}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        onNotify("បានទាញយកផ្លង់ស្វ័យប្រវត្តិ (PNG 1280×720) រួចរាល់!");
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      onNotify("មិនអាចទាញយករូបភាពផ្លង់បានទេ", "error");
    };
    img.src = url;
  };

  const handleSwitchToAppendWithCurrent = () => {
    setBaseTemplate({
      name:
        workflowMode === "append"
          ? `ផ្លង់បន្ត (${bundle.layoutNodes.length})`
          : `ផ្លង់គំរូ (${bundle.houseFacing})`,
      houseFacing: bundle.houseFacing,
      siteMode: bundle.json.site_mode,
      nodes: bundle.layoutNodes.map((n) => ({ ...n, origin: "base" as const })),
    });
    setAppendPromptInput("");
    setWorkflowMode("append");
    onNotify("បានចាក់សោផ្លង់បច្ចុប្បន្នជាគំរូចាស់ — សូមបន្ថែមវត្ថុថ្មីខាងក្រោម!");
  };

  const handleImportFrom3DScene = () => {
    if (existingSceneProps.length === 0) return;
    const facing = facingOverride !== "auto" ? facingOverride : newBundle.houseFacing;
    const baseNodes = convertStagePropsToBaseNodes(existingSceneProps, facing);
    setBaseTemplate({
      name: `ឈុត 3D បច្ចុប្បន្ន (${baseNodes.length})`,
      houseFacing: facing,
      siteMode: modeOverride !== "auto" ? modeOverride : "completed_estate",
      nodes: baseNodes,
    });
    setAppendPromptInput("");
    setWorkflowMode("append");
    onNotify(`បានទាញវត្ថុ ${baseNodes.length} ពីឈុត 3D ចាស់មកធ្វើជាគំរូ!`);
  };

  const handleSaveCurrentBlueprint = () => {
    const cleanName =
      saveNameDraft.trim() ||
      `ផ្លង់ផ្ទះ (${bundle.houseFacing}) #${savedBlueprints.length + 1}`;
    const entry: SavedSiteBlueprint = {
      id: `bp_${Date.now()}`,
      name: cleanName,
      savedAt: Date.now(),
      prompt: workflowMode === "append" ? appendPromptInput : promptInput,
      siteMode: bundle.json.site_mode,
      houseFacing: bundle.houseFacing,
      nodes: bundle.layoutNodes.map((n) => ({ ...n, origin: "base" as const })),
    };
    const next = [entry, ...savedBlueprints].slice(0, 12);
    setSavedBlueprints(next);
    persistSavedBlueprints(next);
    setSaveNameDraft("");
    setShowSaveInput(false);
    onNotify(`បានរក្សាទុក «${cleanName}» ជាផ្លង់គំរូរួចរាល់!`);
  };

  const handleLoadSavedBlueprint = (bp: SavedSiteBlueprint, asAppendBase: boolean) => {
    if (asAppendBase) {
      setBaseTemplate({
        name: bp.name,
        houseFacing: bp.houseFacing,
        siteMode: bp.siteMode,
        nodes: bp.nodes.map((n) => ({ ...n, origin: "base" as const })),
      });
      setAppendPromptInput("");
      setWorkflowMode("append");
      onNotify(`កំពុងបន្ថែមលើផ្លង់គំរូ «${bp.name}»`);
    } else {
      setBaseTemplate(null);
      setPromptInput(bp.prompt || SAMPLE_SITE_PROMPTS_KM[0].prompt);
      setModeOverride(bp.siteMode);
      setFacingOverride(bp.houseFacing);
      setWorkflowMode("new");
      onNotify(`បានបើកផ្លង់ «${bp.name}»`);
    }
  };

  const handleDeleteSavedBlueprint = (id: string) => {
    const next = savedBlueprints.filter((b) => b.id !== id);
    setSavedBlueprints(next);
    persistSavedBlueprints(next);
    onNotify("បានលុបផ្លង់គំរូចេញពីបញ្ជី");
  };

  const handleApply = () => {
    onApplyToScene(
      stagePropsPreview,
      bundle.json.master_3d_scene_prompt,
      bundle.json.site_mode,
      workflowMode,
      workflowMode === "new" && clearBackgroundOnNew
    );
    onClose();
  };

  const clampBlueprintPan = (zoom: number, x: number, y: number) => {
    const maxPanX = Math.max(0, (640 - 640 / zoom) / 2);
    const maxPanY = Math.max(0, (360 - 360 / zoom) / 2);
    return {
      x: Math.max(-maxPanX, Math.min(maxPanX, x)),
      y: Math.max(-maxPanY, Math.min(maxPanY, y)),
    };
  };

  const handleSetBpZoom = (nextZoom: number) => {
    const z = Math.max(1, Math.min(4, Number(nextZoom.toFixed(2))));
    setBpZoom(z);
    setBpPan((prev) => (z === 1 ? { x: 0, y: 0 } : clampBlueprintPan(z, prev.x, prev.y)));
  };

  const handleFocusGateArea = () => {
    setBlueprintExpanded(true);
    setBpZoom(2.1);
    setBpPan(clampBlueprintPan(2.1, 0, 96));
  };

  const handleBpPointerDown: React.PointerEventHandler<SVGSVGElement> = (e) => {
    if (e.button !== 0 || bpZoom <= 1) return;
    bpDidDragRef.current = false;
    bpPanDragRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPanX: bpPan.x,
      startPanY: bpPan.y,
    };
    setBpDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleBpPointerMove: React.PointerEventHandler<SVGSVGElement> = (e) => {
    const drag = bpPanDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dxPx = e.clientX - drag.startClientX;
    const dyPx = e.clientY - drag.startClientY;
    if (Math.hypot(dxPx, dyPx) > 4) {
      bpDidDragRef.current = true;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const vbW = 640 / bpZoom;
    const vbH = 360 / bpZoom;
    const nextX = drag.startPanX - (dxPx / rect.width) * vbW;
    const nextY = drag.startPanY - (dyPx / rect.height) * vbH;
    setBpPan(clampBlueprintPan(bpZoom, nextX, nextY));
  };

  const handleBpPointerEnd: React.PointerEventHandler<SVGSVGElement> = (e) => {
    const drag = bpPanDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    bpPanDragRef.current = null;
    setBpDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    window.setTimeout(() => {
      bpDidDragRef.current = false;
    }, 0);
  };

  const handleBpWheel: React.WheelEventHandler<SVGSVGElement> = (e) => {
    e.preventDefault();
    const step = e.deltaY < 0 ? 0.3 : -0.3;
    handleSetBpZoom(bpZoom + step);
  };

  return (
    <div
      data-testid="story3d-site-extractor-modal"
      className={`fixed inset-0 z-[120] flex items-center justify-center bg-black/78 backdrop-blur-sm ${
        blueprintExpanded ? "p-1.5" : "p-3"
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full flex flex-col rounded-2xl border border-white/15 bg-[#0D1119] text-slate-100 shadow-2xl overflow-hidden transition-all ${
          blueprintExpanded ? "max-w-[97vw] max-h-[97vh]" : "max-w-6xl max-h-[93vh]"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-white/10 bg-[#121722] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4 text-cyan-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-white truncate">
                Auto-Extractor + គូរផ្លង់រៀបចំផ្ទះស្វ័យប្រវត្តិ (16:9)
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                កំណត់ទីតាំង ទិសបែរមុខផ្ទះ & តំបន់ទាំង 5 ដោយស្វ័យប្រវត្តិ · Export PNG / JSON / 3D Scene
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="site-extractor-close"
            onClick={onClose}
            aria-label="បិទ"
            className="p-1.5 rounded-lg border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
          {/* Workflow Switcher: New Blueprint vs Add to Existing Template */}
          <div className="rounded-xl border border-white/10 bg-[#101622] p-2 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="ជម្រើសផ្លង់">
                <button
                  type="button"
                  role="tab"
                  aria-selected={workflowMode === "new"}
                  data-testid="site-extractor-workflow-new"
                  onClick={() => {
                    setWorkflowMode("new");
                    setBaseTemplate(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition ${
                    workflowMode === "new"
                      ? "bg-cyan-500/25 border-cyan-300/70 text-cyan-50"
                      : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
                  }`}
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                  <span>បង្កើតផ្លង់ថ្មី</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={workflowMode === "append"}
                  data-testid="site-extractor-workflow-append"
                  onClick={() => {
                    if (!baseTemplate) {
                      setBaseTemplate({
                        name: `ផ្លង់គំរូ (${newBundle.houseFacing})`,
                        houseFacing: newBundle.houseFacing,
                        siteMode: newBundle.json.site_mode,
                        nodes: newBundle.layoutNodes.map((n) => ({ ...n, origin: "base" as const })),
                      });
                    }
                    setWorkflowMode("append");
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition ${
                    workflowMode === "append"
                      ? "bg-emerald-500/25 border-emerald-300/70 text-emerald-50"
                      : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
                  }`}
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>បន្ថែមលើផ្លង់គំរូចាស់</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {existingSceneProps.length > 0 && (
                  <button
                    type="button"
                    data-testid="site-extractor-import-scene"
                    onClick={handleImportFrom3DScene}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-indigo-400/40 bg-indigo-500/15 hover:bg-indigo-500/25 text-[10px] font-semibold text-indigo-100 cursor-pointer whitespace-nowrap"
                  >
                    <Layers className="w-3 h-3" />
                    <span>ទាញពីឈុត 3D ({existingSceneProps.length})</span>
                  </button>
                )}
                <button
                  type="button"
                  data-testid="site-extractor-lock-current"
                  onClick={handleSwitchToAppendWithCurrent}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-emerald-400/35 bg-emerald-500/12 hover:bg-emerald-500/22 text-[10px] font-semibold text-emerald-100 cursor-pointer whitespace-nowrap"
                >
                  <PlusCircle className="w-3 h-3" />
                  <span>ចាប់យកផ្លង់នេះជាគំរូ</span>
                </button>
                <button
                  type="button"
                  data-testid="site-extractor-save-template-toggle"
                  onClick={() => setShowSaveInput((v) => !v)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-amber-400/35 bg-amber-500/12 hover:bg-amber-500/22 text-[10px] font-semibold text-amber-100 cursor-pointer whitespace-nowrap"
                >
                  <BookmarkPlus className="w-3 h-3" />
                  <span>រក្សាទុកជាគំរូ</span>
                </button>
              </div>
            </div>

            {/* Inline save blueprint form */}
            {showSaveInput && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10">
                <input
                  type="text"
                  data-testid="site-extractor-save-name-input"
                  value={saveNameDraft}
                  onChange={(e) => setSaveNameDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSaveCurrentBlueprint();
                  }}
                  placeholder={`ឈ្មោះផ្លង់គំរូ (ឧ. ផ្ទះខ្មែរ ${bundle.houseFacing})`}
                  className="flex-1 min-w-[180px] rounded-md bg-[#070A10] border border-amber-400/40 px-2.5 py-1 text-[11px] text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-300"
                />
                <button
                  type="button"
                  data-testid="site-extractor-save-confirm"
                  onClick={handleSaveCurrentBlueprint}
                  className="px-2.5 py-1 rounded-md bg-amber-500/25 border border-amber-300/60 text-[10.5px] font-bold text-amber-50 hover:bg-amber-500/35 cursor-pointer"
                >
                  រក្សាទុក
                </button>
                <button
                  type="button"
                  onClick={() => setShowSaveInput(false)}
                  className="px-2 py-1 rounded-md bg-white/[0.04] border border-white/10 text-[10.5px] text-slate-300 hover:bg-white/10 cursor-pointer"
                >
                  បោះបង់
                </button>
              </div>
            )}

            {/* Saved templates strip */}
            {savedBlueprints.length > 0 && (
              <div
                data-testid="site-extractor-saved-list"
                className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10"
              >
                <span className="text-[10px] text-slate-400">គំរូរក្សាទុក:</span>
                {savedBlueprints.map((bp) => (
                  <div
                    key={bp.id}
                    className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-white/[0.03] px-1.5 py-0.5 text-[10px]"
                  >
                    <span className="text-slate-100 font-semibold max-w-[140px] truncate">
                      {bp.name}
                    </span>
                    <span className="text-slate-400 font-mono text-[9px]">
                      ({bp.nodes.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => handleLoadSavedBlueprint(bp, true)}
                      title="បន្ថែមលើផ្លង់គំរូនេះ"
                      className="px-1 py-0.2 rounded bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/35 text-[9px] font-semibold cursor-pointer"
                    >
                      +បន្ត
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLoadSavedBlueprint(bp, false)}
                      title="បើកជាផ្លង់ថ្មី"
                      className="px-1 py-0.2 rounded bg-sky-500/20 text-sky-200 hover:bg-sky-500/35 text-[9px] font-semibold cursor-pointer"
                    >
                      បើក
                    </button>
                    <button
                      type="button"
                      aria-label={`លុប ${bp.name}`}
                      onClick={() => handleDeleteSavedBlueprint(bp.id)}
                      className="text-slate-500 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Active base-template banner in append mode OR clean-stage checkbox in new mode */}
            {workflowMode === "append" ? (
              <div
                data-testid="site-extractor-append-banner"
                className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-emerald-500/12 border border-emerald-400/35 text-[10.5px] text-emerald-100"
              >
                <span>
                  កំពុងបន្ថែមលើ <strong>{effectiveBase.name}</strong> · រក្សាទុកចាស់{" "}
                  <strong>{keptBaseCount}</strong> · បន្ថែមថ្មី{" "}
                  <strong className="text-emerald-300">+{addedCount}</strong>
                </span>
                {appendPromptInput.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => setAppendPromptInput("")}
                    className="text-[9.5px] underline text-emerald-200 hover:text-white cursor-pointer"
                  >
                    សម្អាតពាក្យបន្ថែម
                  </button>
                )}
              </div>
            ) : (
              <label className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-400/25 text-[10.5px] text-cyan-100 cursor-pointer select-none">
                <input
                  type="checkbox"
                  data-testid="site-extractor-clear-bg"
                  checked={clearBackgroundOnNew}
                  onChange={(e) => setClearBackgroundOnNew(e.target.checked)}
                  className="accent-cyan-400"
                />
                <span>
                  សម្អាតភូមិ/ផ្ទះចាស់ចោល & ប្រើដីទំនេរស្អាតពេលបង្កើតផ្លង់ថ្មី (មិនសង់ជាន់លើផ្លង់ចាស់)
                </span>
              </label>
            )}
          </div>

          {/* Input & Samples */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="site-extractor-prompt"
                className="text-xs font-semibold text-slate-200"
              >
                {workflowMode === "append"
                  ? "បញ្ចូលអ្វីដែលចង់បន្ថែមលើផ្លង់គំរូចាស់ (ខ្មែរ ឬ អង់គ្លេស)"
                  : "បញ្ចូល Prompt ទីតាំង / ការសាងសង់ (ខ្មែរ ឬ អង់គ្លេស)"}
              </label>
              <div className="flex flex-wrap items-center gap-1">
                {workflowMode === "append"
                  ? QUICK_APPEND_PRESETS_KM.map((preset) => (
                      <button
                        key={preset.labelKm}
                        type="button"
                        onClick={() =>
                          setAppendPromptInput((prev) =>
                            prev.includes(preset.snippet)
                              ? prev
                              : prev.trim()
                              ? `${prev.trim()} ${preset.snippet}`
                              : preset.snippet
                          )
                        }
                        className="px-2 py-1 rounded-md border border-emerald-400/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-[10.5px] text-emerald-100 cursor-pointer whitespace-nowrap"
                      >
                        {preset.labelKm}
                      </button>
                    ))
                  : SAMPLE_SITE_PROMPTS_KM.map((sample) => (
                      <button
                        key={sample.labelKm}
                        type="button"
                        data-testid={`site-extractor-sample-${sample.mode}`}
                        onClick={() => {
                          setPromptInput(sample.prompt);
                          setModeOverride("auto");
                        }}
                        className="px-2 py-1 rounded-md border border-white/10 bg-white/[0.04] hover:bg-white/[0.1] text-[10.5px] text-slate-200 cursor-pointer whitespace-nowrap"
                      >
                        {sample.labelKm}
                      </button>
                    ))}
              </div>
            </div>

            <textarea
              id="site-extractor-prompt"
              data-testid="site-extractor-input"
              rows={2}
              value={workflowMode === "append" ? appendPromptInput : promptInput}
              onChange={(e) =>
                workflowMode === "append"
                  ? setAppendPromptInput(e.target.value)
                  : setPromptInput(e.target.value)
              }
              placeholder={
                workflowMode === "append"
                  ? "ឧ. បន្ថែមស្រះឈូក ចំណតរថយន្ត ដើមស្វាយ ដើមដូង អំពូលសូឡា..."
                  : "ឧ. ចង់សាងសង់ផ្ទះ២ជាន់ បែរទៅកើត មានផ្លូវចូល ទីធ្លា របង ខ្លោងទ្វារ សួនច្បារ សួនបន្លែ ដើមស្វាយ..."
              }
              className="w-full rounded-xl bg-[#070A10] border border-white/15 px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/60"
            />

            {/* Site Mode + House Facing Direction Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[10px] text-slate-400 mr-0.5">ដំណាក់កាល:</span>
                {(["auto", "planning", "active_construction", "completed_estate"] as const).map(
                  (m) => {
                    const active = modeOverride === m;
                    const label =
                      m === "auto"
                        ? `ស្វ័យ (${SITE_MODE_LABELS_KM[bundle.json.site_mode].split(" ")[0]})`
                        : SITE_MODE_LABELS_KM[m].split(" ")[0];
                    return (
                      <button
                        key={m}
                        type="button"
                        data-testid={`site-extractor-mode-${m}`}
                        onClick={() => setModeOverride(m)}
                        className={`px-2 py-1 rounded-md border text-[10px] font-semibold cursor-pointer whitespace-nowrap ${
                          active
                            ? "bg-cyan-500/20 border-cyan-400/60 text-cyan-100"
                            : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  }
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1">
                <span className="inline-flex items-center gap-1 text-[10px] text-amber-200 mr-0.5">
                  <Compass className="w-3 h-3" />
                  បែរមុខផ្ទះ:
                </span>
                <button
                  type="button"
                  data-testid="site-extractor-facing-auto"
                  onClick={() => setFacingOverride("auto")}
                  className={`px-1.5 py-1 rounded-md border text-[10px] font-semibold cursor-pointer whitespace-nowrap ${
                    facingOverride === "auto"
                      ? "bg-amber-400/20 border-amber-300/60 text-amber-100"
                      : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
                  }`}
                >
                  ស្វ័យ ({bundle.houseFacing})
                </button>
                {CARDINAL_FACING_OPTIONS.map((dir) => {
                  const active = facingOverride === dir;
                  return (
                    <button
                      key={dir}
                      type="button"
                      data-testid={`site-extractor-facing-${dir}`}
                      onClick={() => setFacingOverride(dir)}
                      className={`px-1.5 py-1 rounded-md border text-[10px] font-semibold cursor-pointer whitespace-nowrap ${
                        active
                          ? "bg-amber-400/25 border-amber-300/65 text-amber-100"
                          : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
                      }`}
                    >
                      {COMPASS_DIRECTION_META[dir].shortKm}
                    </button>
                  );
                })}
              </div>
            </div>

            {bundle.json.site_mode === "completed_estate" &&
              bundle.hiddenHeavyMachinery.length > 0 && (
                <div
                  data-testid="site-extractor-completed-banner"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/12 border border-emerald-400/35 text-[11px] text-emerald-100"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span>
                    <strong>completed_estate:</strong> បានលាក់គ្រឿងចក្រធ្ងន់{" "}
                    <strong>{bundle.hiddenHeavyMachinery.length}</strong> គ្រឿង —
                    រក្សាទុកតែឧបករណ៍ថែសួនក្នុងរោងទុកឧបករណ៍!
                  </span>
                </div>
              )}
          </div>

          {/* Main Workspace: side-by-side by default, full-width blueprint when expanded */}
          <div className={blueprintExpanded ? "flex flex-col gap-3" : "grid grid-cols-1 lg:grid-cols-12 gap-3"}>
            {/* Left / Full: Architectural Auto-Blueprint + Selected Node Guide + Equipment Mapper */}
            <div className={blueprintExpanded ? "w-full space-y-2" : "lg:col-span-7 space-y-2"}>
              <div className="rounded-xl border border-sky-400/25 bg-[#08111D] p-2.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-200">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <MapPin className="w-3.5 h-3.5 text-amber-300" />
                    ផ្លង់ក្រឡា 16:9 · មុខផ្ទះបែរទៅ{" "}
                    <span className="text-amber-200">{bundle.houseFacingLabelKm}</span>
                    {bpZoom > 1 && (
                      <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-200 font-mono text-[9.5px]">
                        អូសដើម្បីរំកិល
                      </span>
                    )}
                  </span>
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      data-testid="site-extractor-focus-gate"
                      onClick={handleFocusGateArea}
                      title="ពង្រីកមើលខ្សែរបង និងខ្លោងទ្វារធំឱ្យច្បាស់"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-amber-400/45 bg-amber-500/15 text-[10px] font-semibold text-amber-100 hover:bg-amber-500/25 cursor-pointer"
                    >
                      <span>ពង្រីករបង/ខ្លោងទ្វារ</span>
                    </button>
                    <div className="inline-flex items-center rounded border border-white/15 bg-[#050B14] overflow-hidden">
                      <button
                        type="button"
                        data-testid="site-extractor-zoom-out"
                        aria-label="បង្រួមក្រឡា"
                        disabled={bpZoom <= 1}
                        onClick={() => handleSetBpZoom(bpZoom - 0.5)}
                        className="px-1.5 py-0.5 text-slate-200 hover:bg-white/10 disabled:opacity-35 cursor-pointer"
                      >
                        <ZoomOut className="w-3 h-3" />
                      </button>
                      <span className="px-1.5 py-0.5 font-mono text-[9.5px] text-sky-100 border-x border-white/10 min-w-[40px] text-center">
                        {Math.round(bpZoom * 100)}%
                      </span>
                      <button
                        type="button"
                        data-testid="site-extractor-zoom-in"
                        aria-label="ពង្រីកក្រឡា"
                        disabled={bpZoom >= 4}
                        onClick={() => handleSetBpZoom(bpZoom + 0.5)}
                        className="px-1.5 py-0.5 text-slate-200 hover:bg-white/10 disabled:opacity-35 cursor-pointer"
                      >
                        <ZoomIn className="w-3 h-3" />
                      </button>
                    </div>
                    {bpZoom > 1 && (
                      <button
                        type="button"
                        data-testid="site-extractor-zoom-reset"
                        onClick={() => handleSetBpZoom(1)}
                        title="កំណត់ទំហំដើម 100%"
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border border-white/15 bg-white/[0.04] text-[10px] text-slate-200 hover:bg-white/10 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      data-testid="site-extractor-expand-blueprint"
                      aria-pressed={blueprintExpanded}
                      onClick={() => setBlueprintExpanded((v) => !v)}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-semibold cursor-pointer ${
                        blueprintExpanded
                          ? "border-cyan-300/70 bg-cyan-500/25 text-cyan-50"
                          : "border-cyan-400/40 bg-cyan-500/12 text-cyan-100 hover:bg-cyan-500/22"
                      }`}
                    >
                      {blueprintExpanded ? (
                        <Minimize2 className="w-3 h-3" />
                      ) : (
                        <Maximize2 className="w-3 h-3" />
                      )}
                      <span>{blueprintExpanded ? "បង្រួម" : "ពង្រីកធំ"}</span>
                    </button>
                    <button
                      type="button"
                      data-testid="site-extractor-download-png"
                      onClick={handleDownloadBlueprintPng}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-sky-400/40 bg-sky-500/15 text-[10px] font-semibold text-sky-100 hover:bg-sky-500/25 cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      <span>PNG</span>
                    </button>
                  </div>
                </div>

                <Story3DSiteBlueprintSvg
                  svgRef={blueprintSvgRef}
                  nodes={bundle.layoutNodes}
                  houseFacing={bundle.houseFacing}
                  selectedNodeId={selectedNode?.id ?? null}
                  onSelectNode={setSelectedNodeId}
                  zoom={bpZoom}
                  panX={bpPan.x}
                  panY={bpPan.y}
                  expanded={blueprintExpanded}
                  onPointerDown={handleBpPointerDown}
                  onPointerMove={handleBpPointerMove}
                  onPointerUp={handleBpPointerEnd}
                  onPointerLeave={handleBpPointerEnd}
                  onWheel={handleBpWheel}
                  isDragging={bpDragging}
                  didDragRef={bpDidDragRef}
                />

                {/* Selected Item Placement & Orientation Inspector */}
                {selectedNode && (
                  <div
                    data-testid="site-extractor-selected-info"
                    className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-amber-400/30 bg-[#0B1626] px-2.5 py-2 text-[10.5px]"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-amber-100">
                          {selectedNode.name_km}
                        </span>
                        <span className="font-mono text-[9.5px] text-slate-400">
                          ({selectedNode.name_en})
                        </span>
                        <span className="px-1.5 py-0.2 rounded bg-sky-500/20 border border-sky-400/35 text-sky-100 text-[9px]">
                          ដាក់នៅ: {SITE_ZONE_LABELS_KM[selectedNode.zone]} ({selectedNode.x}m, {selectedNode.z}m)
                        </span>
                        <span className="px-1.5 py-0.2 rounded bg-amber-500/20 border border-amber-400/35 text-amber-100 text-[9px]">
                          {selectedNode.facingLabelKm}
                        </span>
                        {selectedNode.origin === "added" && (
                          <span className="px-1.5 py-0.2 rounded bg-emerald-500/25 border border-emerald-400/45 text-emerald-100 text-[9px] font-semibold">
                            ថ្មី +
                          </span>
                        )}
                        {workflowMode === "append" && selectedNode.origin === "base" && (
                          <span className="px-1.5 py-0.2 rounded bg-white/10 border border-white/20 text-slate-200 text-[9px]">
                            គំរូចាស់
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-300">
                        {selectedNode.placementReasonKm}
                      </p>
                    </div>
                  </div>
                )}

                {/* Legend */}
                <div className="flex flex-wrap gap-1">
                  {CATEGORY_ORDER.map((cat) => (
                    <span
                      key={cat}
                      className={`px-1.5 py-0.5 rounded border text-[9px] ${CATEGORY_BADGE[cat]}`}
                    >
                      {SITE_CATEGORY_LABELS_KM[cat]} ({bundle.json.zones[cat].length})
                    </span>
                  ))}
                </div>
              </div>

              {/* Equipment Auto-Mapper Card */}
              <div className="rounded-xl border border-white/10 bg-[#080B11] p-2 space-y-1">
                <div className="flex items-center justify-between text-[10.5px] font-semibold text-orange-200">
                  <span className="inline-flex items-center gap-1">
                    <Wrench className="w-3 h-3 text-orange-300" />
                    Equipment Auto-Mapper
                  </span>
                  <span className="text-[9.5px] text-slate-400 font-normal">
                    ចាប់ផ្ទាល់ {bundle.explicitCount} · បន្ថែមស្វ័យ {bundle.inferredCount} · វត្ថុ 3D {stagePropsPreview.length}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 text-[9px]">
                  <MapperRow
                    label="Earthworks"
                    active={bundle.detectedGroups.earthworksOrRoads}
                    hidden={bundle.json.site_mode === "completed_estate"}
                    tools={EQUIPMENT_AUTO_MAPPER.earthworks}
                  />
                  <MapperRow
                    label="House"
                    active={bundle.detectedGroups.houseStructure}
                    hidden={bundle.json.site_mode === "completed_estate"}
                    tools={EQUIPMENT_AUTO_MAPPER.structure}
                  />
                  <MapperRow
                    label="Masonry"
                    active={bundle.detectedGroups.fenceOrMasonry}
                    hidden={bundle.json.site_mode === "completed_estate"}
                    tools={EQUIPMENT_AUTO_MAPPER.masonry}
                  />
                  <MapperRow
                    label="Garden"
                    active={bundle.detectedGroups.gardenOrAgro}
                    hidden={false}
                    tools={EQUIPMENT_AUTO_MAPPER.garden_maintenance}
                    shedNote={bundle.json.site_mode === "completed_estate"}
                  />
                </div>
              </div>
            </div>

            {/* Right / Below: Tabs for Placement/Direction Guide / 5 Zones / Strict JSON / Prompt */}
            <div
              className={`${
                blueprintExpanded ? "w-full min-h-[260px]" : "lg:col-span-5 min-h-[360px]"
              } flex flex-col rounded-xl border border-white/10 bg-[#080B11] overflow-hidden`}
            >
              <div className="flex flex-wrap items-center gap-1 p-2 border-b border-white/10 bg-white/[0.02]">
                <button
                  type="button"
                  data-testid="site-extractor-tab-guide"
                  onClick={() => setActiveTab("guide")}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-semibold cursor-pointer ${
                    activeTab === "guide"
                      ? "bg-amber-500/20 border border-amber-400/50 text-amber-100"
                      : "text-slate-400 hover:text-white border border-transparent"
                  }`}
                >
                  <Compass className="w-3 h-3" />
                  <span>ទីតាំង & ទិស</span>
                </button>
                <button
                  type="button"
                  data-testid="site-extractor-tab-zones"
                  onClick={() => setActiveTab("zones")}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-semibold cursor-pointer ${
                    activeTab === "zones"
                      ? "bg-cyan-500/20 border border-cyan-400/50 text-cyan-100"
                      : "text-slate-400 hover:text-white border border-transparent"
                  }`}
                >
                  <Layers className="w-3 h-3" />
                  <span>5 តំបន់</span>
                </button>
                <button
                  type="button"
                  data-testid="site-extractor-tab-json"
                  onClick={() => setActiveTab("json")}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-semibold cursor-pointer ${
                    activeTab === "json"
                      ? "bg-emerald-500/20 border border-emerald-400/50 text-emerald-100"
                      : "text-slate-400 hover:text-white border border-transparent"
                  }`}
                >
                  <Code2 className="w-3 h-3" />
                  <span>JSON</span>
                </button>
                <button
                  type="button"
                  data-testid="site-extractor-tab-prompt"
                  onClick={() => setActiveTab("prompt")}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-semibold cursor-pointer ${
                    activeTab === "prompt"
                      ? "bg-sky-500/20 border border-sky-400/50 text-sky-100"
                      : "text-slate-400 hover:text-white border border-transparent"
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>16:9</span>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-2.5 max-h-[420px]">
                {activeTab === "guide" && (
                  <div className="space-y-1.5" data-testid="site-extractor-guide-list">
                    {bundle.layoutNodes.map((node) => {
                      const isSel = selectedNode?.id === node.id;
                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => setSelectedNodeId(node.id)}
                          className={`w-full text-left rounded-lg border px-2.5 py-1.5 transition cursor-pointer ${
                            isSel
                              ? "border-amber-300/60 bg-amber-500/15"
                              : "border-white/10 bg-white/[0.02] hover:bg-white/[0.06]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-[10.5px]">
                            <span className="inline-flex items-center gap-1 font-semibold text-white truncate">
                              <span className="truncate">{node.name_km}</span>
                              {node.origin === "added" && (
                                <span className="px-1 py-0.2 rounded bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 text-[8.5px] shrink-0">
                                  ថ្មី +
                                </span>
                              )}
                              {workflowMode === "append" && node.origin === "base" && (
                                <span className="px-1 py-0.2 rounded bg-white/10 text-slate-300 text-[8.5px] shrink-0">
                                  គំរូចាស់
                                </span>
                              )}
                            </span>
                            <span className="px-1.5 py-0.2 rounded bg-sky-500/20 text-sky-100 text-[9px] shrink-0">
                              {SITE_ZONE_LABELS_KM[node.zone]}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 text-[9.5px] text-amber-200 mt-0.5">
                            <span className="truncate">{node.facingLabelKm}</span>
                            <span className="font-mono text-[8.5px] text-slate-400 shrink-0">
                              ({node.x}, {node.z})
                            </span>
                          </div>
                          <p className="text-[9px] text-slate-400 mt-0.5 leading-snug">
                            {node.placementReasonKm}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}

                {activeTab === "zones" && (
                  <div className="space-y-2.5">
                    {CATEGORY_ORDER.map((cat) => {
                      const items = bundle.layoutNodes.filter((n) => n.category === cat);
                      if (items.length === 0) return null;
                      return (
                        <div key={cat} className="space-y-1">
                          <div className="flex items-center justify-between text-[10.5px] font-semibold text-slate-200">
                            <span>{SITE_CATEGORY_LABELS_KM[cat]}</span>
                            <span className="text-slate-500 font-mono">{items.length}</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                            {items.map((node) => (
                              <button
                                key={node.id}
                                type="button"
                                onClick={() => setSelectedNodeId(node.id)}
                                className="text-left rounded-lg border border-white/10 bg-white/[0.025] hover:bg-white/[0.06] px-2 py-1.5 text-[10px] cursor-pointer"
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="font-semibold text-slate-100 truncate">
                                    {node.name_km}
                                  </span>
                                  <span className="px-1 py-0.2 rounded bg-white/10 text-[8.5px] text-slate-300 shrink-0">
                                    {SITE_ZONE_LABELS_KM[node.zone]}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between gap-1 mt-0.5 text-[8.5px] text-slate-400">
                                  <span className="font-mono truncate">{node.name_en}</span>
                                  <span
                                    className={
                                      node.inferred ? "text-sky-300 shrink-0" : "text-emerald-300 shrink-0"
                                    }
                                  >
                                    {node.facingDir}
                                  </span>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {activeTab === "json" && (
                  <pre
                    data-testid="site-extractor-json-output"
                    className="text-[10.5px] leading-relaxed font-mono text-emerald-100 whitespace-pre-wrap break-words bg-[#05070B] p-2.5 rounded-lg border border-white/10"
                  >
                    {strictJsonText}
                  </pre>
                )}

                {activeTab === "prompt" && (
                  <div
                    data-testid="site-extractor-prompt-output"
                    className="text-xs leading-relaxed text-amber-50 bg-[#05070B] p-3 rounded-lg border border-amber-400/25"
                  >
                    {bundle.json.master_3d_scene_prompt}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t border-white/10 bg-[#121722] shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="site-extractor-copy-json"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/25 cursor-pointer"
            >
              {copiedWhich === "json" ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>ចម្លង JSON</span>
            </button>
            <button
              type="button"
              data-testid="site-extractor-copy-prompt"
              onClick={handleCopyPrompt}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 text-xs font-semibold text-amber-100 hover:bg-amber-500/25 cursor-pointer"
            >
              {copiedWhich === "prompt" ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>ចម្លង 16:9 Prompt</span>
            </button>
          </div>

          <button
            type="button"
            data-testid="site-extractor-apply-scene"
            onClick={handleApply}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
              workflowMode === "append"
                ? "border-emerald-300/65 bg-emerald-500/25 text-emerald-50 hover:bg-emerald-500/35"
                : "border-cyan-300/60 bg-cyan-500/25 text-cyan-50 hover:bg-cyan-500/35"
            }`}
          >
            {workflowMode === "append" ? (
              <PlusCircle className="w-3.5 h-3.5" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>
              {workflowMode === "append"
                ? `បន្ថែមលើឈុត 3D ចាស់ (${stagePropsPreview.length} វត្ថុ)`
                : `បង្កើតផ្លង់ថ្មីដាក់ចូល 3D (${stagePropsPreview.length})`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

const MapperRow: React.FC<{
  label: string;
  active: boolean;
  hidden: boolean;
  tools: readonly string[];
  shedNote?: boolean;
}> = ({ label, active, hidden, tools, shedNote }) => (
  <div
    className={`rounded-lg border px-2 py-1 ${
      !active
        ? "border-white/5 bg-white/[0.01] text-slate-500"
        : hidden
        ? "border-white/10 bg-white/[0.02] text-slate-400 line-through"
        : "border-orange-400/30 bg-orange-500/10 text-orange-50"
    }`}
  >
    <div className="flex items-center justify-between gap-1 font-semibold">
      <span className="truncate">{label}</span>
      {active && hidden && (
        <span className="text-[7.5px] no-underline text-emerald-300 shrink-0">hidden</span>
      )}
      {active && shedNote && (
        <span className="text-[7.5px] text-emerald-300 shrink-0">shed</span>
      )}
    </div>
    <div className="text-[8px] opacity-80 truncate font-mono">
      {tools.join(", ")}
    </div>
  </div>
);
