import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Expand,
  Eye,
  Grid3X3,
  Hand,
  Magnet,
  Move,
  PencilRuler,
  Redo2,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Undo2,
} from "lucide-react";
import {
  DEFAULT_STORY3D_GRID_SETTINGS,
  STORY3D_GRID_ANGLE_PRESETS,
  STORY3D_GRID_LIMITS,
  STORY3D_GRID_SIZE_PRESETS,
  STORY3D_GRID_STEP_OPTIONS,
  isDefaultGridTransform,
  normalizeGridSettings,
  type Story3DGridSettings,
} from "../utils/story3dGrid";

interface Story3DStageDragBarProps {
  snapEnabled: boolean;
  gridSettings: Story3DGridSettings;
  canUndo: boolean;
  canRedo: boolean;
  canReset: boolean;
  isPlaying: boolean;
  undoCount: number;
  redoCount: number;
  actionsSlot?: React.ReactNode;
  onToggleSnap: () => void;
  onToggleGrid: () => void;
  onFocusTopDownGrid?: () => void;
  fenceDrawMode?: boolean;
  onToggleFenceDraw?: () => void;
  onChangeGridSettings: (next: Story3DGridSettings) => void;
  onTriggerGridSpin: (deltaDeg: 180 | 360) => void;
  onResetGridSettings: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
}

export const Story3DStageDragBar: React.FC<Story3DStageDragBarProps> = ({
  snapEnabled,
  gridSettings,
  canUndo,
  canRedo,
  canReset,
  isPlaying,
  undoCount,
  redoCount,
  actionsSlot,
  onToggleSnap,
  onToggleGrid,
  onFocusTopDownGrid,
  fenceDrawMode = false,
  onToggleFenceDraw,
  onChangeGridSettings,
  onTriggerGridSpin,
  onResetGridSettings,
  onUndo,
  onRedo,
  onReset,
}) => {
  const [gridPanelOpen, setGridPanelOpen] = useState(false);

  const totalWidthM = Number((gridSettings.halfWidthX * 2).toFixed(1));
  const totalDepthM = Number((gridSettings.halfDepthZ * 2).toFixed(1));
  const rotDegRounded = Math.round(gridSettings.rotationDeg);
  const gridModified = !isDefaultGridTransform(gridSettings);

  const dragHintText = isPlaying
    ? "ផ្អាកវីដេអូដើម្បីអូសតួអង្គ ឬក្រឡា"
    : gridSettings.enabled && gridSettings.editHandlesEnabled
      ? "ទាញចំណុចជ្រុងដើម្បីលាត · ប៊ូតុងខៀវដើម្បីបត់ 180°/360°"
      : "ចុចលើតួអង្គ/សត្វដើម្បីអូស · ផ្ទៃទទេបង្វិលកាមេរ៉ា";

  const patchGrid = (partial: Partial<Story3DGridSettings>) => {
    onChangeGridSettings(normalizeGridSettings({ ...gridSettings, ...partial }));
  };

  // Compass indicator dot for manual rotation angle (SVG 40x40, center 20,20, +Z points down)
  const rad = (gridSettings.rotationDeg * Math.PI) / 180;
  const knobX = 20 + Math.sin(rad) * 14;
  const knobY = 20 + Math.cos(rad) * 14;

  return (
    <div
      data-testid="story3d-stage-drag-bar"
      className="rounded-xl bg-[#0F141E] border border-white/10 overflow-hidden"
    >
      {/* Main Compact Toolbar Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <span
            title={dragHintText}
            className="inline-flex items-center gap-1 text-[11px] text-slate-300 font-medium mr-0.5 shrink-0"
          >
            <Move className="w-3.5 h-3.5 text-amber-300/90" />
            <span>អូសលើឆាក:</span>
          </span>
          {actionsSlot ? (
            <div className="flex flex-wrap items-center gap-1.5">{actionsSlot}</div>
          ) : (
            <span className="hidden sm:inline text-[10.5px] text-slate-400">
              {dragHintText}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="story3d-snap-toggle"
            aria-pressed={snapEnabled}
            aria-label="បើកឬបិទក្រឡាចត្រង្គ Snap"
            title={`តម្រង់ទីតាំងតាមក្រឡា ${gridSettings.minorStep}m`}
            onClick={onToggleSnap}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer ${
              snapEnabled
                ? "bg-amber-400/18 border-amber-300/55 text-amber-100"
                : "bg-white/[0.04] border-white/10 text-slate-400 hover:bg-white/[0.09]"
            }`}
          >
            <Magnet className="w-3.5 h-3.5" />
            <span>Snap</span>
            <span className="font-mono text-[10px] opacity-90">
              {snapEnabled ? `${gridSettings.minorStep}m` : "OFF"}
            </span>
          </button>

          <div className="inline-flex items-center rounded-md overflow-hidden border border-white/10">
            <button
              type="button"
              data-testid="story3d-grid-toggle"
              aria-pressed={gridSettings.enabled}
              aria-label="បង្ហាញឬលាក់ក្រឡាចត្រង្គជានិច្ច"
              title="បើក/បិទក្រឡាចត្រង្គលើឆាក 3D"
              onClick={onToggleGrid}
              className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium transition cursor-pointer ${
                gridSettings.enabled
                  ? "bg-sky-500/22 text-sky-100"
                  : "bg-white/[0.04] text-slate-400 hover:bg-white/[0.09]"
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span>ក្រឡា</span>
              {(gridSettings.enabled || gridModified) && (
                <span
                  className={`${
                    actionsSlot ? "hidden 2xl:inline" : "hidden md:inline"
                  } font-mono text-[9.5px] text-sky-200/90`}
                >
                  {totalWidthM}×{totalDepthM}·{rotDegRounded}°
                </span>
              )}
            </button>
            <button
              type="button"
              data-testid="story3d-grid-settings-toggle"
              aria-expanded={gridPanelOpen}
              aria-label="បើកការកំណត់ក្រឡា 3D"
              title="កំណត់ទំហំ លាតសន្ធឹង និងបត់ក្រឡា 180°/360°"
              onClick={() => setGridPanelOpen((prev) => !prev)}
              className={`inline-flex items-center gap-0.5 px-1.5 py-1 text-[11px] border-l border-white/10 transition cursor-pointer ${
                gridPanelOpen
                  ? "bg-sky-500/28 text-sky-50"
                  : "bg-white/[0.04] text-slate-300 hover:bg-white/[0.1]"
              }`}
            >
              <SlidersHorizontal className="w-3 h-3" />
              {gridPanelOpen ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
            </button>
          </div>

          {onFocusTopDownGrid && (
            <button
              type="button"
              data-testid="story3d-grid-topdown"
              aria-label="មើលក្រឡាធំពីលើ"
              title="បើកក្រឡា & ដាក់កាមេរ៉ាមើលពីលើ (ស្រួលដាក់របង/ខ្លោងទ្វារ)"
              onClick={onFocusTopDownGrid}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border bg-cyan-500/14 border-cyan-400/40 text-cyan-100 hover:bg-cyan-500/24 transition cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>មើលពីលើ</span>
            </button>
          )}

          {onToggleFenceDraw && (
            <button
              type="button"
              data-testid="story3d-fence-draw-toggle"
              aria-pressed={fenceDrawMode}
              aria-label="គូសខ្សែសង់របងស្វ័យប្រវត្តិ"
              title="គូសខ្សែកំណត់លើផ្លង់ រួចសង់របងតាមខ្សែគូសដោយស្វ័យប្រវត្តិ"
              onClick={onToggleFenceDraw}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
                fenceDrawMode
                  ? "bg-emerald-500/30 border-emerald-300/75 text-emerald-50"
                  : "bg-emerald-500/14 border-emerald-400/45 text-emerald-100 hover:bg-emerald-500/25"
              }`}
            >
              <PencilRuler className="w-3.5 h-3.5" />
              <span>គូសរបង</span>
            </button>
          )}

          <span className="w-px h-4 bg-white/10 mx-0.5" aria-hidden="true" />

          <button
            type="button"
            data-testid="story3d-undo-pos"
            aria-label="ត្រឡប់ទីតាំងថយក្រោយ (Ctrl+Z)"
            title={`Undo (Ctrl+Z)${undoCount > 0 ? ` · ${undoCount}` : ""}`}
            disabled={!canUndo}
            onClick={onUndo}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border bg-white/[0.04] border-white/10 text-slate-200 hover:bg-white/[0.1] transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span className={actionsSlot ? "hidden xl:inline" : "hidden md:inline"}>Undo</span>
          </button>

          <button
            type="button"
            data-testid="story3d-redo-pos"
            aria-label="ត្រឡប់ទីតាំងទៅមុខ (Ctrl+Shift+Z)"
            title={`Redo (Ctrl+Shift+Z)${redoCount > 0 ? ` · ${redoCount}` : ""}`}
            disabled={!canRedo}
            onClick={onRedo}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border bg-white/[0.04] border-white/10 text-slate-200 hover:bg-white/[0.1] transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <Redo2 className="w-3.5 h-3.5" />
            <span className={actionsSlot ? "hidden xl:inline" : "hidden md:inline"}>Redo</span>
          </button>

          <button
            type="button"
            data-testid="story3d-reset-pos"
            aria-label="កំណត់ទីតាំងតួអង្គឡើងវិញ"
            title="កំណត់ទីតាំងតួអង្គ និងសត្វត្រឡប់ដើម"
            disabled={!canReset}
            onClick={onReset}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border bg-white/[0.04] border-white/10 text-slate-200 hover:bg-amber-500/18 hover:border-amber-300/45 hover:text-amber-100 transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>កំណត់ដើម</span>
          </button>
        </div>
      </div>

      {/* Expandable Manual Grid Settings Drawer */}
      {gridPanelOpen && (
        <div
          data-testid="story3d-grid-panel"
          className="px-3 py-2.5 border-t border-white/10 bg-[#0B0E14]/90 flex flex-col gap-2.5"
        >
          {/* Row 1: Quick Toggles & Reset */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-200 mr-1">
                <Grid3X3 className="w-3.5 h-3.5 text-sky-300" />
                <span>ការកំណត់ក្រឡាឆាក 3D</span>
              </span>

              <button
                type="button"
                data-testid="story3d-grid-fullextend"
                aria-pressed={gridSettings.fullExtend}
                onClick={() => patchGrid({ fullExtend: !gridSettings.fullExtend, enabled: true })}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-medium border transition cursor-pointer ${
                  gridSettings.fullExtend
                    ? "bg-sky-500/22 border-sky-300/55 text-sky-100"
                    : "bg-white/[0.04] border-white/10 text-slate-400 hover:bg-white/[0.09]"
                }`}
              >
                <Expand className="w-3 h-3" />
                <span>លាតពេញផ្ទៃ</span>
              </button>

              <button
                type="button"
                data-testid="story3d-grid-handles-toggle"
                aria-pressed={gridSettings.editHandlesEnabled}
                onClick={() =>
                  patchGrid({
                    editHandlesEnabled: !gridSettings.editHandlesEnabled,
                    enabled: true,
                  })
                }
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-medium border transition cursor-pointer ${
                  gridSettings.editHandlesEnabled
                    ? "bg-amber-400/20 border-amber-300/55 text-amber-100"
                    : "bg-white/[0.04] border-white/10 text-slate-400 hover:bg-white/[0.09]"
                }`}
              >
                <Hand className="w-3 h-3" />
                <span>ដៃទាញលើឆាក</span>
              </button>

              {onFocusTopDownGrid && (
                <button
                  type="button"
                  data-testid="story3d-grid-panel-topdown"
                  onClick={onFocusTopDownGrid}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-medium border bg-cyan-500/18 border-cyan-300/50 text-cyan-100 hover:bg-cyan-500/28 transition cursor-pointer"
                >
                  <Eye className="w-3 h-3" />
                  <span>មើលក្រឡាធំពីលើ (ដាក់របង/ខ្លោងទ្វារ)</span>
                </button>
              )}
            </div>

            <button
              type="button"
              data-testid="story3d-grid-reset"
              disabled={!gridModified}
              onClick={onResetGridSettings}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-medium border bg-white/[0.04] border-white/10 text-slate-200 hover:bg-amber-500/18 hover:border-amber-300/45 hover:text-amber-100 transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-3 h-3" />
              <span>កំណត់ក្រឡាដើម</span>
            </button>
          </div>

          {/* Row 2: 3-Column Manual Controls */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {/* Column 1: Expand / Stretch Dimensions (X & Z) */}
            <div className="p-2 rounded-lg bg-[#0F141E] border border-white/10 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="font-semibold text-amber-200">លាតសន្ធឹង (X / Z)</span>
                <span className="font-mono text-slate-300">
                  {totalWidthM}m × {totalDepthM}m
                </span>
              </div>

              <label className="text-[10px] text-slate-300 flex flex-col gap-1">
                <span className="flex items-center justify-between gap-1">
                  <span>ទទឹងឆ្វេង-ស្ដាំ (X)</span>
                  <input
                    type="number"
                    data-testid="story3d-grid-width-input"
                    aria-label="ទទឹងក្រឡា X (ម៉ែត្រ)"
                    min={STORY3D_GRID_LIMITS.minHalfX * 2}
                    max={STORY3D_GRID_LIMITS.maxHalfX * 2}
                    step={0.5}
                    value={totalWidthM}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isFinite(val)) {
                        patchGrid({ halfWidthX: val / 2, enabled: true });
                      }
                    }}
                    className="w-14 px-1.5 py-0.5 rounded bg-[#0B0E14] border border-white/15 font-mono text-[10px] text-amber-200 text-right focus:border-amber-400/60 focus:outline-none"
                  />
                </span>
                <input
                  type="range"
                  data-testid="story3d-grid-width-slider"
                  aria-label="អូសទទឹងក្រឡា X"
                  min={STORY3D_GRID_LIMITS.minHalfX}
                  max={STORY3D_GRID_LIMITS.maxHalfX}
                  step={0.2}
                  value={gridSettings.halfWidthX}
                  onChange={(e) =>
                    patchGrid({ halfWidthX: Number(e.target.value), enabled: true })
                  }
                  className="w-full accent-amber-400 h-1.5 cursor-pointer"
                />
              </label>

              <label className="text-[10px] text-slate-300 flex flex-col gap-1">
                <span className="flex items-center justify-between gap-1">
                  <span>ជម្រៅមុខ-ក្រោយ (Z)</span>
                  <input
                    type="number"
                    data-testid="story3d-grid-depth-input"
                    aria-label="ជម្រៅក្រឡា Z (ម៉ែត្រ)"
                    min={STORY3D_GRID_LIMITS.minHalfZ * 2}
                    max={STORY3D_GRID_LIMITS.maxHalfZ * 2}
                    step={0.5}
                    value={totalDepthM}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isFinite(val)) {
                        patchGrid({ halfDepthZ: val / 2, enabled: true });
                      }
                    }}
                    className="w-14 px-1.5 py-0.5 rounded bg-[#0B0E14] border border-white/15 font-mono text-[10px] text-amber-200 text-right focus:border-amber-400/60 focus:outline-none"
                  />
                </span>
                <input
                  type="range"
                  data-testid="story3d-grid-depth-slider"
                  aria-label="អូសជម្រៅក្រឡា Z"
                  min={STORY3D_GRID_LIMITS.minHalfZ}
                  max={STORY3D_GRID_LIMITS.maxHalfZ}
                  step={0.2}
                  value={gridSettings.halfDepthZ}
                  onChange={(e) =>
                    patchGrid({ halfDepthZ: Number(e.target.value), enabled: true })
                  }
                  className="w-full accent-amber-400 h-1.5 cursor-pointer"
                />
              </label>

              <div className="flex flex-wrap gap-1 pt-0.5">
                {STORY3D_GRID_SIZE_PRESETS.map((preset) => {
                  const active =
                    Math.abs(gridSettings.halfWidthX - preset.halfWidthX) < 0.05 &&
                    Math.abs(gridSettings.halfDepthZ - preset.halfDepthZ) < 0.05;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`story3d-grid-size-${preset.id}`}
                      aria-pressed={active}
                      onClick={() =>
                        patchGrid({
                          halfWidthX: preset.halfWidthX,
                          halfDepthZ: preset.halfDepthZ,
                          fullExtend: preset.fullExtend ?? gridSettings.fullExtend,
                          enabled: true,
                        })
                      }
                      className={`px-1.5 py-0.5 rounded border text-[9.5px] font-medium transition cursor-pointer ${
                        active
                          ? "bg-amber-400/20 border-amber-300/60 text-amber-100"
                          : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
                      }`}
                    >
                      {preset.labelKm}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Column 2: Rotate / Flip 180° & 360° */}
            <div className="p-2 rounded-lg bg-[#0F141E] border border-white/10 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="font-semibold text-sky-200">បត់ / បង្វិល 180° / 360°</span>
                <span className="font-mono text-sky-100">{rotDegRounded}°</span>
              </div>

              <div className="flex items-center gap-2">
                <svg
                  width={40}
                  height={40}
                  viewBox="0 0 40 40"
                  aria-hidden="true"
                  className="shrink-0 rounded-full bg-[#0B0E14] border border-sky-300/25"
                >
                  <circle
                    cx={20}
                    cy={20}
                    r={14}
                    fill="none"
                    stroke="rgba(125,211,252,0.22)"
                    strokeWidth={1.2}
                  />
                  <line
                    x1={20}
                    y1={20}
                    x2={knobX}
                    y2={knobY}
                    stroke="#38bdf8"
                    strokeWidth={1.8}
                  />
                  <circle cx={20} cy={20} r={2.2} fill="#cbd5e1" />
                  <circle cx={knobX} cy={knobY} r={3.6} fill="#38bdf8" />
                </svg>

                <label className="flex-1 min-w-0 text-[10px] text-slate-300 flex flex-col gap-1">
                  <span className="flex items-center justify-between gap-1">
                    <span>មុំ (ដឺក្រេ)</span>
                    <input
                      type="number"
                      data-testid="story3d-grid-rot-input"
                      aria-label="មុំបង្វិលក្រឡា (0-360°)"
                      min={0}
                      max={360}
                      step={1}
                      value={rotDegRounded}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (Number.isFinite(val)) {
                          patchGrid({ rotationDeg: val, enabled: true });
                        }
                      }}
                      className="w-14 px-1.5 py-0.5 rounded bg-[#0B0E14] border border-white/15 font-mono text-[10px] text-sky-200 text-right focus:border-sky-400/60 focus:outline-none"
                    />
                  </span>
                  <input
                    type="range"
                    data-testid="story3d-grid-rot-slider"
                    aria-label="អូសមុំបង្វិលក្រឡា"
                    min={0}
                    max={360}
                    step={1}
                    value={Math.min(360, Math.max(0, rotDegRounded))}
                    onChange={(e) =>
                      patchGrid({ rotationDeg: Number(e.target.value), enabled: true })
                    }
                    className="w-full accent-sky-400 h-1.5 cursor-pointer"
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-1">
                {STORY3D_GRID_ANGLE_PRESETS.map((deg) => {
                  const isSpecial = deg === 180 || deg === 360;
                  const active = Math.abs(rotDegRounded - deg) < 1;
                  return (
                    <button
                      key={deg}
                      type="button"
                      data-testid={`story3d-grid-angle-${deg}`}
                      aria-pressed={active}
                      onClick={() => patchGrid({ rotationDeg: deg, enabled: true })}
                      className={`px-1.5 py-0.5 rounded border font-mono text-[9.5px] font-medium transition cursor-pointer ${
                        active
                          ? "bg-sky-500/28 border-sky-300/70 text-sky-50"
                          : isSpecial
                            ? "bg-sky-500/12 border-sky-300/35 text-sky-200 hover:bg-sky-500/22"
                            : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
                      }`}
                    >
                      {deg}°
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  data-testid="story3d-grid-spin-180"
                  onClick={() => onTriggerGridSpin(180)}
                  className="inline-flex items-center justify-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-semibold bg-sky-500/20 border border-sky-300/45 text-sky-100 hover:bg-sky-500/30 transition cursor-pointer"
                >
                  <RotateCw className="w-3 h-3" />
                  <span>បត់ +180°</span>
                </button>
                <button
                  type="button"
                  data-testid="story3d-grid-spin-360"
                  onClick={() => onTriggerGridSpin(360)}
                  className="inline-flex items-center justify-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-semibold bg-cyan-500/20 border border-cyan-300/45 text-cyan-100 hover:bg-cyan-500/30 transition cursor-pointer"
                >
                  <RotateCw className="w-3 h-3" />
                  <span>បត់ +360°</span>
                </button>
              </div>
            </div>

            {/* Column 3: Cell Density & Opacity */}
            <div className="p-2 rounded-lg bg-[#0F141E] border border-white/10 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="font-semibold text-slate-200">ទំហំក្រឡា & ភាពច្បាស់</span>
                <span className="font-mono text-slate-400">
                  {gridSettings.minorStep}m / {gridSettings.majorStep}m
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-slate-400">ក្រឡាតូច (Snap Step)</span>
                <div className="grid grid-cols-4 gap-1">
                  {STORY3D_GRID_STEP_OPTIONS.map((stepVal) => {
                    const active = Math.abs(gridSettings.minorStep - stepVal) < 0.01;
                    return (
                      <button
                        key={stepVal}
                        type="button"
                        data-testid={`story3d-grid-step-${stepVal}`}
                        aria-pressed={active}
                        onClick={() => patchGrid({ minorStep: stepVal, enabled: true })}
                        className={`py-0.5 rounded border font-mono text-[9.5px] font-medium transition cursor-pointer ${
                          active
                            ? "bg-amber-400/20 border-amber-300/60 text-amber-100"
                            : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
                        }`}
                      >
                        {stepVal}m
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="text-[10px] text-slate-300 flex flex-col gap-0.5">
                <span className="flex items-center justify-between">
                  <span>គម្លាតបន្ទាត់ធំ (Major)</span>
                  <span className="font-mono text-slate-200">{gridSettings.majorStep.toFixed(1)}m</span>
                </span>
                <input
                  type="range"
                  data-testid="story3d-grid-major-slider"
                  aria-label="គម្លាតបន្ទាត់ធំ"
                  min={STORY3D_GRID_LIMITS.minMajorStep}
                  max={STORY3D_GRID_LIMITS.maxMajorStep}
                  step={0.5}
                  value={gridSettings.majorStep}
                  onChange={(e) =>
                    patchGrid({ majorStep: Number(e.target.value), enabled: true })
                  }
                  className="w-full accent-sky-400 h-1.5 cursor-pointer"
                />
              </label>

              <label className="text-[10px] text-slate-300 flex flex-col gap-0.5">
                <span className="flex items-center justify-between">
                  <span>ភាពច្បាស់ (Opacity)</span>
                  <span className="font-mono text-slate-200">
                    {Math.round(gridSettings.opacity * 100)}%
                  </span>
                </span>
                <input
                  type="range"
                  data-testid="story3d-grid-opacity-slider"
                  aria-label="ភាពច្បាស់ក្រឡា"
                  min={STORY3D_GRID_LIMITS.minOpacity}
                  max={STORY3D_GRID_LIMITS.maxOpacity}
                  step={0.05}
                  value={gridSettings.opacity}
                  onChange={(e) =>
                    patchGrid({ opacity: Number(e.target.value), enabled: true })
                  }
                  className="w-full accent-amber-400 h-1.5 cursor-pointer"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400 px-0.5">
            <span>
              គន្លឹះ: ចុចទាញ <span className="text-amber-200 font-medium">បន្ទាត់/ជ្រុងពណ៌មាស</span> លើឆាក 3D ដើម្បីលាតសន្ធឹង · ទាញ <span className="text-sky-200 font-medium">ប៊ូតុងមូលពណ៌ខៀវ</span> ដើម្បីបត់ 180°/360° (សង្កត់ Shift ដើម្បីបត់សេរី)
            </span>
            {gridSettings.halfWidthX === DEFAULT_STORY3D_GRID_SETTINGS.halfWidthX &&
              gridSettings.halfDepthZ === DEFAULT_STORY3D_GRID_SETTINGS.halfDepthZ && (
                <span className="text-slate-500 font-mono">Default 5.6×3.2m</span>
              )}
          </div>
        </div>
      )}
    </div>
  );
};
