import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  BookOpen,
  Camera,
  Check,
  Copy,
  Download,
  FileText,
  Film,
  Layers,
  LayoutGrid,
  Maximize2,
  Mic,
  Move3d,
  Music,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  ScanText,
  Sparkles,
  Subtitles,
  Sun,
  Trees,
  Upload,
  Users,
  Video,
  Volume2,
  VolumeX,
  Workflow,
  X,
} from "lucide-react";

const ORB_SIZE = 54;
const RADIAL_BTN_SIZE = 46;
const ADD_BTN_SIZE = 32;
const VIEWPORT_MARGIN = 12;
const PANEL_WIDTH = 300;
const DRAG_THRESHOLD_PX = 6;
const POS_STORAGE_KEY = "apsara_story3d_assistive_touch_pos_v2";
const CONFIG_STORAGE_KEY = "apsara_story3d_assistive_touch_config_v3";

export type TouchAccentColor = "amber" | "emerald" | "sky" | "rose" | "violet";

export type Story3DInspectorTabId = "scene" | "actors" | "props" | "audio";

export type Story3DTouchItemId =
  | "tab-scene"
  | "tab-actors"
  | "tab-props"
  | "tab-audio"
  | "ai-story"
  | "story-scanner"
  | "site-extractor"
  | "prompt-assembler"
  | "literacy-guide"
  | "khmer-quiz"
  | "copy-prompt"
  | "templates"
  | "presets"
  | "export-srt"
  | "export-json"
  | "import-json"
  | "export-webm"
  | "snapshot"
  | "add-scene"
  | "synth-voices"
  | "toggle-play"
  | "toggle-subtitles"
  | "toggle-cinema"
  | "toggle-orbit"
  | "toggle-snap"
  | "toggle-mute";

type TouchCategory = "panel" | "tool" | "control";

interface TouchCatalogItem {
  id: Story3DTouchItemId;
  shortLabel: string;
  fullLabel: string;
  category: TouchCategory;
  accent: TouchAccentColor;
  icon: React.ComponentType<{ className?: string }>;
}

const ACCENT_STYLES: Record<
  TouchAccentColor,
  { orb: string; orbActive: string; icon: string; dot: string; labelActive: string }
> = {
  amber: {
    orb: "bg-[#111622]/92 border-amber-300/45 hover:bg-amber-500/28 hover:border-amber-300/80 shadow-[0_8px_22px_rgba(0,0,0,0.65)]",
    orbActive:
      "bg-amber-500/32 border-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.55),0_8px_22px_rgba(0,0,0,0.65)]",
    icon: "text-amber-300",
    dot: "bg-amber-400",
    labelActive: "bg-amber-950/95 border-amber-300/70 text-amber-100",
  },
  emerald: {
    orb: "bg-[#111622]/92 border-emerald-300/45 hover:bg-emerald-500/28 hover:border-emerald-300/80 shadow-[0_8px_22px_rgba(0,0,0,0.65)]",
    orbActive:
      "bg-emerald-500/32 border-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.55),0_8px_22px_rgba(0,0,0,0.65)]",
    icon: "text-emerald-300",
    dot: "bg-emerald-400",
    labelActive: "bg-emerald-950/95 border-emerald-300/70 text-emerald-100",
  },
  sky: {
    orb: "bg-[#111622]/92 border-sky-300/45 hover:bg-sky-500/28 hover:border-sky-300/80 shadow-[0_8px_22px_rgba(0,0,0,0.65)]",
    orbActive:
      "bg-sky-500/32 border-sky-300 shadow-[0_0_20px_rgba(14,165,233,0.55),0_8px_22px_rgba(0,0,0,0.65)]",
    icon: "text-sky-300",
    dot: "bg-sky-400",
    labelActive: "bg-sky-950/95 border-sky-300/70 text-sky-100",
  },
  rose: {
    orb: "bg-[#111622]/92 border-rose-300/45 hover:bg-rose-500/28 hover:border-rose-300/80 shadow-[0_8px_22px_rgba(0,0,0,0.65)]",
    orbActive:
      "bg-rose-500/32 border-rose-300 shadow-[0_0_20px_rgba(244,63,94,0.55),0_8px_22px_rgba(0,0,0,0.65)]",
    icon: "text-rose-300",
    dot: "bg-rose-400",
    labelActive: "bg-rose-950/95 border-rose-300/70 text-rose-100",
  },
  violet: {
    orb: "bg-[#111622]/92 border-violet-300/45 hover:bg-violet-500/28 hover:border-violet-300/80 shadow-[0_8px_22px_rgba(0,0,0,0.65)]",
    orbActive:
      "bg-violet-500/32 border-violet-300 shadow-[0_0_20px_rgba(139,92,246,0.55),0_8px_22px_rgba(0,0,0,0.65)]",
    icon: "text-violet-300",
    dot: "bg-violet-400",
    labelActive: "bg-violet-950/95 border-violet-300/70 text-violet-100",
  },
};

const DEFAULT_ITEM_IDS: Story3DTouchItemId[] = [
  "tab-scene",
  "tab-actors",
  "tab-props",
  "tab-audio",
];

const CATEGORY_META: Array<{ id: TouchCategory; label: string }> = [
  { id: "panel", label: "ផ្ទាំងមេជុំវិញ Touch" },
  { id: "tool", label: "ម៉ូដុល & ឧបករណ៍ 3D" },
  { id: "control", label: "បញ្ជាឆាក & លេង 3D" },
];

const STORY3D_TOUCH_CATALOG: TouchCatalogItem[] = [
  // Primary Radial Buttons (Scene / Actors / Props / Audio)
  {
    id: "tab-scene",
    shortLabel: "ឈុត",
    fullLabel: "ផ្ទាំងឈុត ទីកន្លែង & ពន្លឺ",
    category: "panel",
    accent: "amber",
    icon: Sun,
  },
  {
    id: "tab-actors",
    shortLabel: "តួអង្គ",
    fullLabel: "ផ្ទាំងតួអង្គ & អារម្មណ៍ 3D",
    category: "panel",
    accent: "emerald",
    icon: Users,
  },
  {
    id: "tab-props",
    shortLabel: "វត្ថុ",
    fullLabel: "ផ្ទាំងវត្ថុ ដេគ័រ & យានយន្ត",
    category: "panel",
    accent: "sky",
    icon: Trees,
  },
  {
    id: "tab-audio",
    shortLabel: "ភ្លេង",
    fullLabel: "ផ្ទាំងភ្លេង & សំឡេង 3D",
    category: "panel",
    accent: "violet",
    icon: Music,
  },

  // Tools & Modals
  {
    id: "ai-story",
    shortLabel: "រឿង AI",
    fullLabel: "បង្កើតសាច់រឿង និងការសន្ទនាដោយ AI",
    category: "tool",
    accent: "emerald",
    icon: Sparkles,
  },
  {
    id: "story-scanner",
    shortLabel: "ស្កេនរឿង",
    fullLabel: "ស្កេនឯកសារសាច់រឿង",
    category: "tool",
    accent: "amber",
    icon: ScanText,
  },
  {
    id: "site-extractor",
    shortLabel: "Extractor",
    fullLabel: "Auto-Extractor & Spatial Zoning",
    category: "tool",
    accent: "sky",
    icon: Layers,
  },
  {
    id: "prompt-assembler",
    shortLabel: "Assembler",
    fullLabel: "បើក Prompt Assembler 3D",
    category: "tool",
    accent: "violet",
    icon: Workflow,
  },
  {
    id: "literacy-guide",
    shortLabel: "អក្សរខ្មែរ",
    fullLabel: "មូលដ្ឋានអក្សរសាស្ត្រខ្មែរ 3D",
    category: "tool",
    accent: "amber",
    icon: BookOpen,
  },
  {
    id: "khmer-quiz",
    shortLabel: "សំណួរ",
    fullLabel: "បើកល្បែងសំណួរភាសាខ្មែរ",
    category: "tool",
    accent: "sky",
    icon: Film,
  },
  {
    id: "copy-prompt",
    shortLabel: "Prompt",
    fullLabel: "ចម្លង Prompt ឈុតនេះ",
    category: "tool",
    accent: "amber",
    icon: Copy,
  },
  {
    id: "templates",
    shortLabel: "រឿងគំរូ",
    fullLabel: "ជ្រើសរឿងគំរូ 3D ភ្លាមៗ",
    category: "tool",
    accent: "amber",
    icon: LayoutGrid,
  },
  {
    id: "presets",
    shortLabel: "Preset",
    fullLabel: "រក្សាទុក / ផ្ទុក JSON Preset",
    category: "tool",
    accent: "sky",
    icon: BookmarkPlus,
  },
  {
    id: "export-srt",
    shortLabel: "SRT",
    fullLabel: "នាំចេញអត្ថបទរង SRT",
    category: "tool",
    accent: "sky",
    icon: FileText,
  },
  {
    id: "export-json",
    shortLabel: "JSON",
    fullLabel: "នាំចេញគម្រោង JSON",
    category: "tool",
    accent: "emerald",
    icon: Download,
  },
  {
    id: "import-json",
    shortLabel: "បើក",
    fullLabel: "នាំចូល / បើកឯកសារ JSON",
    category: "tool",
    accent: "violet",
    icon: Upload,
  },
  {
    id: "export-webm",
    shortLabel: "WebM",
    fullLabel: "ថត / នាំចេញវីដេអូ WebM",
    category: "tool",
    accent: "rose",
    icon: Video,
  },
  {
    id: "snapshot",
    shortLabel: "ថតរូប",
    fullLabel: "ថតរូបឆាក 3D ជា PNG",
    category: "tool",
    accent: "sky",
    icon: Camera,
  },
  {
    id: "add-scene",
    shortLabel: "ថែមឈុត",
    fullLabel: "បន្ថែមឈុតថ្មីក្នុងរឿង 3D",
    category: "tool",
    accent: "emerald",
    icon: Plus,
  },
  {
    id: "synth-voices",
    shortLabel: "សំឡេង",
    fullLabel: "បង្កើតសំឡេងគ្រប់ឈុត",
    category: "tool",
    accent: "emerald",
    icon: Mic,
  },

  // Stage Controls
  {
    id: "toggle-play",
    shortLabel: "លេង",
    fullLabel: "លេង ឬ ផ្អាកឈុត 3D",
    category: "control",
    accent: "amber",
    icon: Play,
  },
  {
    id: "toggle-subtitles",
    shortLabel: "អត្ថបទ",
    fullLabel: "បិទ/បើក អក្សររត់លើឆាក 3D",
    category: "control",
    accent: "amber",
    icon: Subtitles,
  },
  {
    id: "toggle-cinema",
    shortLabel: "Cinema",
    fullLabel: "បិទ/បើក ទម្រង់ Cinema ពេញ",
    category: "control",
    accent: "violet",
    icon: Maximize2,
  },
  {
    id: "toggle-orbit",
    shortLabel: "កាមេរ៉ា",
    fullLabel: "បិទ/បើក បង្វិលកាមេរ៉ាសេរី",
    category: "control",
    accent: "sky",
    icon: Move3d,
  },
  {
    id: "toggle-snap",
    shortLabel: "Snap",
    fullLabel: "បិទ/បើក ក្រឡា Snap លើដី",
    category: "control",
    accent: "emerald",
    icon: LayoutGrid,
  },
  {
    id: "toggle-mute",
    shortLabel: "បិទសំឡេង",
    fullLabel: "បិទ/បើក សំឡេងក្នុងរឿង 3D",
    category: "control",
    accent: "rose",
    icon: Volume2,
  },
];

const CATALOG_MAP = new Map<Story3DTouchItemId, TouchCatalogItem>(
  STORY3D_TOUCH_CATALOG.map((item) => [item.id, item])
);

function getViewportSize() {
  if (typeof window === "undefined") return { vw: 1280, vh: 720 };
  const vv = window.visualViewport;
  return {
    vw: vv ? vv.width : window.innerWidth,
    vh: vv ? vv.height : window.innerHeight,
  };
}

function clampOrbPos(x: number, y: number): { x: number; y: number } {
  const { vw, vh } = getViewportSize();
  const maxX = Math.max(VIEWPORT_MARGIN, vw - ORB_SIZE - VIEWPORT_MARGIN);
  const maxY = Math.max(VIEWPORT_MARGIN, vh - ORB_SIZE - VIEWPORT_MARGIN);
  return {
    x: Math.round(Math.max(VIEWPORT_MARGIN, Math.min(maxX, x))),
    y: Math.round(Math.max(VIEWPORT_MARGIN, Math.min(maxY, y))),
  };
}

function loadInitialPos(): { x: number; y: number } {
  const { vw, vh } = getViewportSize();
  const fallback = clampOrbPos(vw - ORB_SIZE - 46, vh - ORB_SIZE - 68);
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(POS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as { x?: unknown; y?: unknown };
    if (
      typeof parsed.x === "number" &&
      typeof parsed.y === "number" &&
      Number.isFinite(parsed.x) &&
      Number.isFinite(parsed.y)
    ) {
      return clampOrbPos(parsed.x, parsed.y);
    }
  } catch {
    // ignore storage read errors
  }
  return fallback;
}

function loadInitialItemIds(): Story3DTouchItemId[] {
  if (typeof window === "undefined") return [...DEFAULT_ITEM_IDS];
  try {
    const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return [...DEFAULT_ITEM_IDS];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [...DEFAULT_ITEM_IDS];
    const valid = parsed.filter(
      (id): id is Story3DTouchItemId =>
        typeof id === "string" && CATALOG_MAP.has(id as Story3DTouchItemId)
    );
    return valid.length > 0 ? Array.from(new Set(valid)) : [...DEFAULT_ITEM_IDS];
  } catch {
    return [...DEFAULT_ITEM_IDS];
  }
}

interface RadialSlot {
  x: number;
  y: number;
  angleRad: number;
}

/**
 * Computes orbiting positions around the Assistive Touch orb center.
 * Uses a full 360° compass ring when there is room all around, and smoothly
 * adapts into a visible arc facing into the viewport when near an edge/corner.
 */
function computeRadialPositions(
  orbX: number,
  orbY: number,
  count: number,
  vw: number,
  vh: number
): { slots: RadialSlot[]; addPos: { x: number; y: number }; radius: number } {
  const cx = orbX + ORB_SIZE / 2;
  const cy = orbY + ORB_SIZE / 2;

  const baseRadius =
    count <= 4 ? 82 : Math.min(134, 86 + (count - 4) * 11);

  const safeClearance = baseRadius + RADIAL_BTN_SIZE / 2 + VIEWPORT_MARGIN;
  const nearLeft = cx < safeClearance;
  const nearRight = vw - cx < safeClearance;
  const nearTop = cy < safeClearance;
  const nearBottom = vh - cy < safeClearance + 14; // extra room for label pill

  const slots: RadialSlot[] = [];

  if (!nearLeft && !nearRight && !nearTop && !nearBottom) {
    // Full 360° compass ring around the orb (Top = ឈុត, Right = តួអង្គ, Bottom = វត្ថុ, Left = ភ្លេង)
    for (let i = 0; i < count; i++) {
      const angleDeg = -90 + (360 / Math.max(1, count)) * i;
      const angleRad = (angleDeg * Math.PI) / 180;
      slots.push({
        x: Math.round(cx + Math.cos(angleRad) * baseRadius - RADIAL_BTN_SIZE / 2),
        y: Math.round(cy + Math.sin(angleRad) * baseRadius - RADIAL_BTN_SIZE / 2),
        angleRad,
      });
    }
    // Place the compact "+" customize orb at top-right diagonal (clear of all 4 compass slots)
    const addAngleRad = (-45 * Math.PI) / 180;
    const addRadius = baseRadius - 2;
    return {
      slots,
      radius: baseRadius,
      addPos: {
        x: Math.round(
          Math.max(
            VIEWPORT_MARGIN,
            Math.min(vw - ADD_BTN_SIZE - VIEWPORT_MARGIN, cx + Math.cos(addAngleRad) * addRadius - ADD_BTN_SIZE / 2)
          )
        ),
        y: Math.round(
          Math.max(
            VIEWPORT_MARGIN,
            Math.min(vh - ADD_BTN_SIZE - VIEWPORT_MARGIN, cy + Math.sin(addAngleRad) * addRadius - ADD_BTN_SIZE / 2)
          )
        ),
      },
    };
  }

  // Pick a visible arc facing toward the open interior of the screen
  let arcStartDeg = 180;
  let arcEndDeg = 270;
  let arcRadius = Math.max(baseRadius, count <= 4 ? 104 : 118);

  if (nearBottom && nearRight) {
    arcStartDeg = 172;
    arcEndDeg = 278;
    arcRadius = Math.max(arcRadius, count <= 4 ? 112 : 128);
  } else if (nearBottom && nearLeft) {
    arcStartDeg = -98;
    arcEndDeg = 8;
    arcRadius = Math.max(arcRadius, count <= 4 ? 112 : 128);
  } else if (nearTop && nearRight) {
    arcStartDeg = 82;
    arcEndDeg = 188;
    arcRadius = Math.max(arcRadius, count <= 4 ? 112 : 128);
  } else if (nearTop && nearLeft) {
    arcStartDeg = -8;
    arcEndDeg = 98;
    arcRadius = Math.max(arcRadius, count <= 4 ? 112 : 128);
  } else if (nearRight) {
    arcStartDeg = 98;
    arcEndDeg = 262;
  } else if (nearLeft) {
    arcStartDeg = -82;
    arcEndDeg = 82;
  } else if (nearBottom) {
    arcStartDeg = 188;
    arcEndDeg = 352;
  } else if (nearTop) {
    arcStartDeg = 8;
    arcEndDeg = 172;
  }

  // Include space for the compact "+" button at the end of the arc if many items
  for (let i = 0; i < count; i++) {
    const t = count <= 1 ? 0.5 : i / (count - 1);
    const angleDeg = arcStartDeg + (arcEndDeg - arcStartDeg) * t;
    const angleRad = (angleDeg * Math.PI) / 180;
    const rawX = cx + Math.cos(angleRad) * arcRadius - RADIAL_BTN_SIZE / 2;
    const rawY = cy + Math.sin(angleRad) * arcRadius - RADIAL_BTN_SIZE / 2;
    slots.push({
      x: Math.round(Math.max(VIEWPORT_MARGIN, Math.min(vw - RADIAL_BTN_SIZE - VIEWPORT_MARGIN, rawX))),
      y: Math.round(Math.max(VIEWPORT_MARGIN, Math.min(vh - RADIAL_BTN_SIZE - VIEWPORT_MARGIN - 16, rawY))),
      angleRad,
    });
  }

  // Place compact "+" button comfortably inside the inner diagonal facing screen center
  const midRad = (((arcStartDeg + arcEndDeg) / 2) * Math.PI) / 180;
  const addRadius = Math.max(52, arcRadius * 0.5);
  const rawAddX = cx + Math.cos(midRad) * addRadius - ADD_BTN_SIZE / 2;
  const rawAddY = cy + Math.sin(midRad) * addRadius - ADD_BTN_SIZE / 2;

  return {
    slots,
    radius: arcRadius,
    addPos: {
      x: Math.round(Math.max(VIEWPORT_MARGIN, Math.min(vw - ADD_BTN_SIZE - VIEWPORT_MARGIN, rawAddX))),
      y: Math.round(Math.max(VIEWPORT_MARGIN, Math.min(vh - ADD_BTN_SIZE - VIEWPORT_MARGIN, rawAddY))),
    },
  };
}

export interface FloatingAssistiveTouchProps {
  activeInspectorTab: Story3DInspectorTabId | null;
  isPlaying: boolean;
  showSubtitles: boolean;
  isCinemaMode: boolean;
  freeOrbit: boolean;
  snapEnabled: boolean;
  isAudioMuted: boolean;
  isRecording: boolean;
  copiedPrompt: boolean;
  onAction: (id: Story3DTouchItemId) => void;
}

export const FloatingAssistiveTouch: React.FC<FloatingAssistiveTouchProps> = ({
  activeInspectorTab,
  isPlaying,
  showSubtitles,
  isCinemaMode,
  freeOrbit,
  snapEnabled,
  isAudioMuted,
  isRecording,
  copiedPrompt,
  onAction,
}) => {
  const [pos, setPos] = useState<{ x: number; y: number }>(() => loadInitialPos());
  const [viewport, setViewport] = useState(() => getViewportSize());
  const [itemIds, setItemIds] = useState<Story3DTouchItemId[]>(() => loadInitialItemIds());
  const [open, setOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const orbRef = useRef<HTMLButtonElement | null>(null);
  const radialRef = useRef<HTMLDivElement | null>(null);
  const managePanelRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const suppressNextClickRef = useRef(false);

  // Persist selected Story 3D buttons
  useEffect(() => {
    try {
      window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(itemIds));
    } catch {
      // ignore storage write errors
    }
  }, [itemIds]);

  // Keep orb & ring inside viewport on resize
  useEffect(() => {
    const handleResize = () => {
      setViewport(getViewportSize());
      setPos((prev) => clampOrbPos(prev.x, prev.y));
    };
    window.addEventListener("resize", handleResize);
    window.visualViewport?.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.visualViewport?.removeEventListener("resize", handleResize);
    };
  }, []);

  const closeAll = useCallback(() => {
    setOpen(false);
    setManageOpen(false);
  }, []);

  // Close radial ring / manage panel on outside click or Escape
  useEffect(() => {
    if (!open && !manageOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target;
      if (target instanceof Node) {
        if (
          orbRef.current?.contains(target) ||
          radialRef.current?.contains(target) ||
          managePanelRef.current?.contains(target)
        ) {
          return;
        }
      }
      closeAll();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAll();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, manageOpen, closeAll]);

  const handleOrbPointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        originX: pos.x,
        originY: pos.y,
        moved: false,
      };
      suppressNextClickRef.current = false;
    },
    [pos.x, pos.y]
  );

  const handleOrbPointerMove = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
      d.moved = true;
      setIsDragging(true);
    }
    if (d.moved) {
      setPos(clampOrbPos(d.originX + dx, d.originY + dy));
    }
  }, []);

  const finishDrag = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    dragRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (d.moved) {
      suppressNextClickRef.current = true;
      setIsDragging(false);
      const next = clampOrbPos(
        d.originX + (e.clientX - d.startX),
        d.originY + (e.clientY - d.startY)
      );
      setPos(next);
      try {
        window.localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage write errors
      }
    }
  }, []);

  const handleOrbClick = useCallback(() => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    if (manageOpen) {
      setManageOpen(false);
      setOpen(true);
      return;
    }
    setOpen((prev) => !prev);
  }, [manageOpen]);

  const pinnedSet = useMemo(() => new Set(itemIds), [itemIds]);

  const toggleItem = useCallback((id: Story3DTouchItemId) => {
    setItemIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const moveItem = useCallback((index: number, delta: -1 | 1) => {
    setItemIds((prev) => {
      const targetIdx = index + delta;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(targetIdx, 0, item);
      return next;
    });
  }, []);

  const handleResetDefaults = useCallback(() => {
    setItemIds([...DEFAULT_ITEM_IDS]);
    const { vw, vh } = getViewportSize();
    const next = clampOrbPos(vw - ORB_SIZE - 46, vh - ORB_SIZE - 68);
    setPos(next);
    try {
      window.localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, []);

  const shouldCloseAfterAction = (id: Story3DTouchItemId): boolean => {
    switch (id) {
      case "toggle-play":
      case "toggle-subtitles":
      case "toggle-orbit":
      case "toggle-snap":
      case "toggle-mute":
      case "copy-prompt":
        return false;
      default:
        return true;
    }
  };

  const getItemActiveState = (id: Story3DTouchItemId): boolean => {
    switch (id) {
      case "tab-scene":
        return activeInspectorTab === "scene";
      case "tab-actors":
        return activeInspectorTab === "actors";
      case "tab-props":
        return activeInspectorTab === "props";
      case "tab-audio":
        return activeInspectorTab === "audio";
      case "toggle-play":
        return isPlaying;
      case "toggle-subtitles":
        return showSubtitles;
      case "toggle-cinema":
        return isCinemaMode;
      case "toggle-orbit":
        return freeOrbit;
      case "toggle-snap":
        return snapEnabled;
      case "toggle-mute":
        return isAudioMuted;
      case "export-webm":
        return isRecording;
      case "copy-prompt":
        return copiedPrompt;
      default:
        return false;
    }
  };

  const renderItemIcon = (item: TouchCatalogItem, className: string) => {
    if (item.id === "toggle-play") {
      return isPlaying ? <Pause className={className} /> : <Play className={className} />;
    }
    if (item.id === "toggle-mute") {
      return isAudioMuted ? <VolumeX className={className} /> : <Volume2 className={className} />;
    }
    if (item.id === "copy-prompt" && copiedPrompt) {
      return <Check className={className} />;
    }
    const Icon = item.icon;
    return <Icon className={className} />;
  };

  const getItemLabel = (item: TouchCatalogItem): string => {
    if (item.id === "toggle-play") return isPlaying ? "ផ្អាក" : "លេង";
    if (item.id === "toggle-mute") return isAudioMuted ? "បើកសំឡេង" : "បិទសំឡេង";
    if (item.id === "copy-prompt" && copiedPrompt) return "បានចម្លង";
    if (item.id === "export-webm" && isRecording) return "បញ្ឈប់";
    return item.shortLabel;
  };

  const radial = useMemo(
    () => computeRadialPositions(pos.x, pos.y, itemIds.length, viewport.vw, viewport.vh),
    [pos.x, pos.y, itemIds.length, viewport.vw, viewport.vh]
  );

  // Clamped panel position for the "+" customize drawer
  const managePanelStyle = useMemo<React.CSSProperties>(() => {
    const { vw, vh } = viewport;
    const width = Math.min(PANEL_WIDTH, vw - VIEWPORT_MARGIN * 2);
    const orbCenterX = pos.x + ORB_SIZE / 2;
    const orbCenterY = pos.y + ORB_SIZE / 2;
    const gap = 12;

    let left = orbCenterX > vw / 2 ? pos.x + ORB_SIZE - width : pos.x;
    left = Math.max(VIEWPORT_MARGIN, Math.min(vw - width - VIEWPORT_MARGIN, left));

    const openAbove = orbCenterY > vh / 2;
    if (openAbove) {
      const bottom = Math.max(VIEWPORT_MARGIN, vh - pos.y + gap);
      const maxHeight = Math.max(200, Math.min(440, pos.y - gap - VIEWPORT_MARGIN));
      return { left, bottom, width, maxHeight };
    }
    const top = Math.max(VIEWPORT_MARGIN, pos.y + ORB_SIZE + gap);
    const maxHeight = Math.max(200, Math.min(440, vh - top - VIEWPORT_MARGIN));
    return { left, top, width, maxHeight };
  }, [pos.x, pos.y, viewport]);

  const orbCenterX = pos.x + ORB_SIZE / 2;
  const orbCenterY = pos.y + ORB_SIZE / 2;

  return (
    <>
      {/* Orbiting Radial Ring Buttons Around the Assistive Touch Orb */}
      {open && !manageOpen && (
        <div
          ref={radialRef}
          data-testid="assistive-touch-radial"
          className="fixed inset-0 z-[94] pointer-events-none"
        >
          {/* Subtle connecting halo ring */}
          <div
            style={{
              left: `${orbCenterX - radial.radius}px`,
              top: `${orbCenterY - radial.radius}px`,
              width: `${radial.radius * 2}px`,
              height: `${radial.radius * 2}px`,
            }}
            className="fixed rounded-full border border-amber-300/20 bg-[#0B0E14]/20 backdrop-blur-[2px] pointer-events-none transition-all duration-150"
          />

          {/* Orbiting Story 3D Action Buttons (default: ឈុត, តួអង្គ, វត្ថុ, ភ្លេង) */}
          {itemIds.map((id, idx) => {
            const item = CATALOG_MAP.get(id);
            const slot = radial.slots[idx];
            if (!item || !slot) return null;
            const accent = ACCENT_STYLES[item.accent];
            const active = getItemActiveState(id);
            const label = getItemLabel(item);
            return (
              <div
                key={id}
                style={{
                  left: `${slot.x}px`,
                  top: `${slot.y}px`,
                  width: `${RADIAL_BTN_SIZE}px`,
                }}
                className="fixed pointer-events-auto flex flex-col items-center gap-1 transition-all duration-150"
              >
                <button
                  type="button"
                  data-testid={`assistive-touch-item-${id}`}
                  aria-label={item.fullLabel}
                  aria-pressed={active}
                  title={item.fullLabel}
                  onClick={() => {
                    onAction(id);
                    if (shouldCloseAfterAction(id)) closeAll();
                  }}
                  style={{ width: `${RADIAL_BTN_SIZE}px`, height: `${RADIAL_BTN_SIZE}px` }}
                  className={`relative rounded-full border backdrop-blur-xl flex items-center justify-center transition duration-150 hover:scale-110 active:scale-95 cursor-pointer ${
                    active ? accent.orbActive : accent.orb
                  }`}
                >
                  {renderItemIcon(item, `w-5 h-5 ${accent.icon} drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]`)}
                  {active && (
                    <span
                      className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-[#0B0E14] ${accent.dot}`}
                    />
                  )}
                </button>
                <span
                  className={`px-1.5 py-0.5 rounded-md border text-[10px] font-semibold leading-none whitespace-nowrap shadow-[0_4px_12px_rgba(0,0,0,0.75)] ${
                    active
                      ? accent.labelActive
                      : "bg-[#0B0E14]/92 border-white/15 text-slate-100"
                  }`}
                >
                  {label}
                </span>
              </div>
            );
          })}

          {/* Compact "+" Satellite Orb to Add/Manage More Story 3D Buttons */}
          <button
            type="button"
            data-testid="assistive-touch-add-btn"
            aria-label="បន្ថែម ឬកែប៊ូតុងជុំវិញ Touch"
            title="បន្ថែម / កែប៊ូតុងក្នុងរឿង 3D"
            onClick={() => {
              setOpen(false);
              setManageOpen(true);
            }}
            style={{
              left: `${radial.addPos.x}px`,
              top: `${radial.addPos.y}px`,
              width: `${ADD_BTN_SIZE}px`,
              height: `${ADD_BTN_SIZE}px`,
            }}
            className="fixed pointer-events-auto rounded-full bg-[#111622]/92 border border-amber-300/45 text-amber-200 hover:bg-amber-400/25 hover:border-amber-200 hover:scale-110 active:scale-95 flex items-center justify-center shadow-[0_6px_18px_rgba(0,0,0,0.65)] backdrop-blur-md transition duration-150 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Draggable Circular Assistive Touch Orb (Story 3D Only) */}
      <button
        ref={orbRef}
        type="button"
        data-testid="assistive-touch-orb"
        aria-label="Assistive Touch រឿង 3D — អូសបានពេញអេក្រង់ ឬចុចដើម្បីបង្ហាញប៊ូតុងជុំវិញ"
        aria-expanded={open || manageOpen}
        title="Assistive Touch រឿង 3D · អូសបានពេញអេក្រង់ · ចុចបង្ហាញ ឈុត / តួអង្គ / វត្ថុ / ភ្លេង"
        onPointerDown={handleOrbPointerDown}
        onPointerMove={handleOrbPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onClick={handleOrbClick}
        style={{
          left: `${pos.x}px`,
          top: `${pos.y}px`,
          width: `${ORB_SIZE}px`,
          height: `${ORB_SIZE}px`,
          touchAction: "none",
        }}
        className={`fixed z-[95] rounded-full select-none flex items-center justify-center border backdrop-blur-md transition-[opacity,transform,box-shadow,border-color] duration-150 cursor-grab active:cursor-grabbing ${
          isDragging
            ? "scale-110 opacity-100 bg-[#121826]/92 border-amber-300/90 shadow-[0_0_28px_rgba(245,158,11,0.55),0_10px_28px_rgba(0,0,0,0.65)]"
            : open || manageOpen
              ? "scale-105 opacity-100 bg-[#121826]/95 border-amber-300/85 shadow-[0_0_24px_rgba(245,158,11,0.48),0_8px_24px_rgba(0,0,0,0.65)]"
              : "opacity-85 hover:opacity-100 hover:scale-105 bg-[#0F141E]/85 border-white/25 hover:border-amber-300/60 shadow-[0_8px_24px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.22)]"
        }`}
      >
        {/* Classic AssistiveTouch Concentric Rings */}
        <span className="pointer-events-none absolute inset-[6px] rounded-full border border-white/22 bg-white/[0.06]" />
        <span className="pointer-events-none absolute inset-[12px] rounded-full border border-white/32 bg-white/[0.12]" />
        {open || manageOpen ? (
          <X className="pointer-events-none relative w-5 h-5 text-amber-200 drop-shadow-[0_0_8px_rgba(251,191,36,0.85)]" />
        ) : (
          <span
            className={`pointer-events-none relative w-[18px] h-[18px] rounded-full transition-colors ${
              isDragging
                ? "bg-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.9)]"
                : isRecording
                  ? "bg-rose-400 shadow-[0_0_12px_rgba(251,113,133,0.9)] animate-pulse"
                  : "bg-white/90 shadow-[0_0_10px_rgba(255,255,255,0.55)]"
            }`}
          />
        )}
      </button>

      {/* Add / Reorder Story 3D Buttons Drawer */}
      {manageOpen && (
        <div
          ref={managePanelRef}
          role="dialog"
          aria-label="បន្ថែម ឬកែប៊ូតុងជុំវិញ Assistive Touch"
          data-testid="assistive-touch-panel"
          style={managePanelStyle}
          className="fixed z-[96] flex flex-col rounded-2xl bg-[#0F141E]/95 backdrop-blur-xl border border-amber-300/30 shadow-[0_18px_48px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.12)] overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2 px-3 py-2.5 border-b border-white/10 shrink-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <Pencil className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span className="text-xs font-semibold text-amber-100 truncate">
                កែប៊ូតុងជុំវិញ Touch ({itemIds.length})
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setManageOpen(false);
                  setOpen(true);
                }}
                className="px-2 py-1 rounded-lg bg-amber-400/20 border border-amber-300/50 text-[10.5px] font-semibold text-amber-100 hover:bg-amber-400/30 transition cursor-pointer"
              >
                រួចរាល់
              </button>
              <button
                type="button"
                aria-label="បិទផ្ទាំង"
                onClick={closeAll}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain p-3 flex flex-col gap-3">
            {/* Active Ring Order */}
            {itemIds.length > 0 && (
              <div className="flex flex-col gap-1.5 pb-2 border-b border-white/10">
                <div className="text-[10.5px] font-semibold text-slate-300">
                  លំដាប់ប៊ូតុងលើរង្វង់ ({itemIds.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {itemIds.map((id, idx) => {
                    const item = CATALOG_MAP.get(id);
                    if (!item) return null;
                    const accent = ACCENT_STYLES[item.accent];
                    return (
                      <div
                        key={id}
                        className="inline-flex items-center gap-1 pl-2 pr-1 py-1 rounded-lg bg-white/[0.05] border border-white/12 text-[10.5px] text-slate-100"
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
                        <span>{item.shortLabel}</span>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveItem(idx, -1)}
                          aria-label={`រំកិល ${item.shortLabel} ទៅឆ្វេង`}
                          className="p-0.5 rounded hover:bg-white/[0.12] disabled:opacity-25 cursor-pointer"
                        >
                          <ArrowLeft className="w-2.5 h-2.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === itemIds.length - 1}
                          onClick={() => moveItem(idx, 1)}
                          aria-label={`រំកិល ${item.shortLabel} ទៅស្តាំ`}
                          className="p-0.5 rounded hover:bg-white/[0.12] disabled:opacity-25 cursor-pointer"
                        >
                          <ArrowRight className="w-2.5 h-2.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleItem(id)}
                          aria-label={`ដក ${item.shortLabel}`}
                          className="p-0.5 rounded text-slate-400 hover:text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Add / Remove Catalog */}
            {CATEGORY_META.map((cat) => {
              const catItems = STORY3D_TOUCH_CATALOG.filter((i) => i.category === cat.id);
              return (
                <div key={cat.id} className="flex flex-col gap-1.5">
                  <div className="text-[11px] font-semibold text-amber-200 px-0.5">
                    {cat.label}
                  </div>
                  {catItems.map((item) => {
                    const accent = ACCENT_STYLES[item.accent];
                    const added = pinnedSet.has(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`assistive-touch-toggle-${item.id}`}
                        onClick={() => toggleItem(item.id)}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-left transition cursor-pointer ${
                          added
                            ? "bg-emerald-500/12 border-emerald-400/45 text-emerald-100"
                            : "bg-white/[0.04] border-white/10 text-slate-200 hover:bg-white/[0.08]"
                        }`}
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          <span
                            className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 ${accent.orb}`}
                          >
                            {renderItemIcon(item, `w-3.5 h-3.5 ${accent.icon}`)}
                          </span>
                          <span className="text-[11px] font-medium truncate">
                            {item.fullLabel}
                          </span>
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-semibold shrink-0 ${
                            added ? "text-emerald-300" : "text-slate-400"
                          }`}
                        >
                          {added ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>មានហើយ</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3 h-3" />
                              <span>ដាក់ចូល</span>
                            </>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })}

            <button
              type="button"
              onClick={handleResetDefaults}
              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-[10.5px] text-slate-300 transition cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>ស្ដារលំនាំដើម (ឈុត / តួអង្គ / វត្ថុ / ភ្លេង)</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};
