import React from "react";
import {
  ArrowLeftRight,
  ArrowDown,
  ArrowUp,
  Maximize2,
  Navigation,
  RotateCcw,
  RotateCw,
  ShieldAlert,
  Square,
  Users,
  Workflow,
} from "lucide-react";
import {
  STORY3D_NAV_LIMITS,
  createDefaultNavigationForKind,
  isActorNavigationActive,
  normalizeActorNavigation,
  type Story3DActorNavigation,
  type Story3DNavAvoidSide,
  type Story3DNavMode,
  type Story3DNavTurnStyle,
} from "../utils/story3dNavigation";

export interface Story3DActorNavPanelProps {
  navigation?: Story3DActorNavigation;
  isVehicle: boolean;
  actorCount: number;
  facingYaw?: number;
  socialLife?: boolean;
  onToggleSocialLife?: () => void;
  socialOnCount?: number;
  totalScenesCount?: number;
  onSetAllScenesSocialLife?: (enabled: boolean) => void;
  promptWorkflowSync?: boolean;
  onTogglePromptWorkflowSync?: () => void;
  onOpenPromptAssembler?: () => void;
  onChangeFacingYaw?: (yaw: number) => void;
  onChange: (next: Story3DActorNavigation | undefined) => void;
  onApplyAll: (next: Story3DActorNavigation | undefined) => void;
  onResetPositions: () => void;
}

export const Story3DActorNavPanel: React.FC<Story3DActorNavPanelProps> = ({
  navigation,
  isVehicle,
  actorCount,
  facingYaw = 0,
  socialLife = false,
  onToggleSocialLife,
  socialOnCount = 0,
  totalScenesCount = 0,
  onSetAllScenesSocialLife,
  promptWorkflowSync = true,
  onTogglePromptWorkflowSync,
  onOpenPromptAssembler,
  onChangeFacingYaw,
  onChange,
  onApplyAll,
  onResetPositions,
}) => {
  const defaults = createDefaultNavigationForKind(isVehicle);
  const current = navigation ? normalizeActorNavigation(navigation) : defaults;
  const active = isActorNavigationActive(current);

  const setMode = (mode: Story3DNavMode) => {
    if (mode === "off") {
      onChange(
        current.fullStage
          ? undefined
          : {
              ...current,
              mode: "off",
            }
      );
      return;
    }
    onChange({
      ...current,
      mode,
    });
  };

  const toggleFullStage = () => {
    onChange({
      ...current,
      fullStage: !current.fullStage,
    });
  };

  const updateField = <K extends keyof Story3DActorNavigation>(
    key: K,
    value: Story3DActorNavigation[K]
  ) => {
    onChange({
      ...current,
      mode: current.mode === "off" ? "forward" : current.mode,
      [key]: value,
    });
  };

  const modes: Array<{ id: Story3DNavMode; labelKm: string; icon: React.ReactNode }> = [
    { id: "off", labelKm: "បិទ", icon: <Square className="w-3 h-3" /> },
    { id: "forward", labelKm: "ទៅមុខ", icon: <ArrowUp className="w-3 h-3" /> },
    { id: "backward", labelKm: "ថយក្រោយ", icon: <ArrowDown className="w-3 h-3" /> },
    { id: "patrol", labelKm: "ទៅមក", icon: <ArrowLeftRight className="w-3 h-3" /> },
  ];

  const avoidSides: Array<{ id: Story3DNavAvoidSide; labelKm: string }> = [
    { id: "auto", labelKm: "ស្វ័យប្រវត្តិ" },
    { id: "left", labelKm: "ចៀសឆ្វេង" },
    { id: "right", labelKm: "ចៀសស្ដាំ" },
  ];

  const turnStyles: Array<{ id: Story3DNavTurnStyle; labelKm: string; titleKm: string }> = [
    { id: "turn_around", labelKm: "បត់ 180°/360°", titleKm: "ដើរទៅមុខ រួចបត់ត្រឡប់ 180° មកវិញគ្រប់ជុំ 360°" },
    { id: "loop_360", labelKm: "រង្វង់ 360°", titleKm: "ដើរឬបើកបរជារង្វង់ 360° ជាប់រហូត" },
    { id: "reverse", labelKm: "ថយត្រង់", titleKm: "ថយក្រោយដោយមិនបត់ខ្លួន" },
  ];

  const headingDeg = Math.round((((facingYaw * 180) / Math.PI) % 360 + 360) % 360);

  return (
    <div
      data-testid="story3d-actor-nav-panel"
      className="rounded-lg border border-sky-400/25 bg-[#08101A]/90 p-2.5 space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Navigation className="w-3.5 h-3.5 text-sky-300 shrink-0" />
          <span className="text-[11px] font-semibold text-sky-200 truncate">
            {isVehicle ? "ចលនាឡាន & ចៀសវត្ថុ" : "ចលនាដើរ & ចៀសវត្ថុ"}
          </span>
        </div>
        {active && (
          <button
            type="button"
            data-testid="story3d-nav-reset-btn"
            onClick={onResetPositions}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/12 border border-white/10 text-[10px] text-slate-300 hover:text-white transition cursor-pointer shrink-0"
            title="ត្រឡប់ទៅទីតាំងដើម"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>ទីតាំងដើម</span>
          </button>
        )}
      </div>

      {/* One-click Human Social Life AI toggle */}
      {onToggleSocialLife && !isVehicle && (
        <div className="space-y-1.5">
          <button
            type="button"
            data-testid="story3d-nav-social-toggle"
            onClick={onToggleSocialLife}
            aria-pressed={socialLife}
            className={`w-full flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-[10.5px] font-medium transition cursor-pointer ${
              socialLife
                ? "bg-amber-500/20 border-amber-300/60 text-amber-100"
                : "bg-[#0B0E14] border-white/10 text-slate-300 hover:border-amber-300/40"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>ដើរទៅសួរនាំ និយាយរកគ្នាដូចមនុស្សពិត</span>
            </span>
            <span className="font-mono text-[9.5px] px-1.5 py-0.5 rounded bg-black/30">
              {socialLife ? "ON" : "OFF"}
            </span>
          </button>

          {onSetAllScenesSocialLife && totalScenesCount > 1 && (
            <div
              data-testid="story3d-nav-social-all-group"
              className="flex items-center justify-between gap-1.5 rounded-md border border-white/10 bg-[#0B0E14]/90 px-2 py-1 text-[10px]"
            >
              <span className="text-slate-300 font-medium truncate">
                ឈុតទាំងអស់ ({socialOnCount}/{totalScenesCount})
              </span>
              <div className="inline-flex items-center rounded border border-white/10 overflow-hidden shrink-0">
                <button
                  type="button"
                  data-testid="story3d-nav-social-all-on"
                  onClick={() => onSetAllScenesSocialLife(true)}
                  className={`px-2 py-0.5 text-[9.5px] font-semibold transition cursor-pointer ${
                    socialOnCount === totalScenesCount
                      ? "bg-amber-500/28 text-amber-100"
                      : "text-amber-300 hover:bg-amber-500/15"
                  }`}
                >
                  បើកទាំងអស់
                </button>
                <button
                  type="button"
                  data-testid="story3d-nav-social-all-off"
                  onClick={() => onSetAllScenesSocialLife(false)}
                  className={`px-2 py-0.5 text-[9.5px] font-semibold border-l border-white/10 transition cursor-pointer ${
                    socialOnCount === 0
                      ? "bg-rose-500/25 text-rose-100"
                      : "text-slate-300 hover:bg-rose-500/15 hover:text-rose-100"
                  }`}
                >
                  បិទទាំងអស់
                </button>
              </div>
            </div>
          )}

          {onTogglePromptWorkflowSync && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="story3d-nav-prompt-rules-toggle"
                onClick={onTogglePromptWorkflowSync}
                aria-pressed={promptWorkflowSync}
                className={`flex-1 flex items-center justify-between gap-1.5 rounded-md border px-2.5 py-1.5 text-[10px] font-medium transition cursor-pointer ${
                  promptWorkflowSync
                    ? "bg-emerald-500/15 border-emerald-400/45 text-emerald-100"
                    : "bg-[#0B0E14] border-white/10 text-slate-400 hover:border-emerald-400/35"
                }`}
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <Workflow className="w-3 h-3 text-emerald-300 shrink-0" />
                  <span className="truncate">Prompt Rules 1–3 · n8n ស្វ័យប្រវត្តិ</span>
                </span>
                <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-black/30 shrink-0">
                  {promptWorkflowSync ? "ON" : "OFF"}
                </span>
              </button>
              {onOpenPromptAssembler && (
                <button
                  type="button"
                  data-testid="story3d-nav-open-assembler"
                  onClick={onOpenPromptAssembler}
                  className="px-2 py-1.5 rounded-md border border-amber-300/40 bg-amber-400/15 text-amber-100 hover:bg-amber-400/25 text-[10px] font-semibold shrink-0 cursor-pointer"
                >
                  បើក
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Always-visible Full-screen Roaming ON/OFF toggle button */}
      <button
        type="button"
        data-testid="story3d-nav-fullstage-toggle"
        onClick={toggleFullStage}
        aria-pressed={current.fullStage}
        className={`w-full flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-[10.5px] font-medium transition cursor-pointer ${
          current.fullStage
            ? "bg-sky-500/22 border-sky-300/65 text-sky-100"
            : "bg-[#0B0E14] border-white/15 text-slate-300 hover:border-sky-300/45"
        }`}
      >
        <span className="flex items-center gap-1.5 min-w-0">
          <Maximize2 className="w-3.5 h-3.5 text-sky-300 shrink-0" />
          <span className="truncate">ដើរពេញផ្ទាំងអេក្រង់</span>
          <span className="font-mono text-[9.5px] text-sky-300/80 shrink-0">
            {current.fullStage ? "23×17m" : "5.6×3.2m"}
          </span>
        </span>
        <span
          className={`shrink-0 text-[9.5px] font-semibold px-2 py-0.5 rounded-full border ${
            current.fullStage
              ? "bg-sky-400/25 border-sky-300/60 text-sky-100"
              : "bg-white/5 border-white/15 text-slate-400"
          }`}
        >
          {current.fullStage ? "បើក" : "បិទ"}
        </span>
      </button>

      {/* Mode Selector: Off / Forward / Backward / Patrol */}
      <div className="grid grid-cols-4 gap-1">
        {modes.map((m) => {
          const isSelected = current.mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              data-testid={`story3d-nav-mode-${m.id}`}
              onClick={() => setMode(m.id)}
              className={`inline-flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-md border text-[10px] font-medium transition cursor-pointer ${
                isSelected
                  ? m.id === "off"
                    ? "bg-slate-600/35 border-slate-400/50 text-white"
                    : "bg-sky-500/22 border-sky-400/60 text-sky-100"
                  : "bg-[#0B0E14] border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/25"
              }`}
            >
              {m.icon}
              <span>{m.labelKm}</span>
            </button>
          );
        })}
      </div>

      {active && (
        <div className="space-y-2 pt-0.5">
          {/* 360° Turnaround / Loop Style */}
          {current.mode !== "backward" && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <RotateCw className="w-3 h-3 text-amber-300" />
                  <span>របៀបបត់ត្រឡប់ (360°)</span>
                </span>
                <span className="font-mono text-amber-200">{headingDeg}°</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {turnStyles.map((ts) => {
                  const selected = current.turnStyle === ts.id;
                  return (
                    <button
                      key={ts.id}
                      type="button"
                      data-testid={`story3d-nav-turn-${ts.id}`}
                      title={ts.titleKm}
                      onClick={() => updateField("turnStyle", ts.id)}
                      className={`py-1 px-1 rounded text-[10px] border transition cursor-pointer truncate ${
                        selected
                          ? "bg-amber-500/22 border-amber-300/60 text-amber-100 font-semibold"
                          : "bg-[#0B0E14] border-white/10 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {ts.labelKm}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Optional 0°–360° quick direction selector */}
          {onChangeFacingYaw && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span>ទិសដើរ 0°–360°</span>
                <div className="flex items-center gap-1">
                  {[0, 90, 180, 270].map((deg) => (
                    <button
                      key={deg}
                      type="button"
                      data-testid={`story3d-nav-angle-${deg}`}
                      onClick={() => {
                        const rad = ((deg > 180 ? deg - 360 : deg) * Math.PI) / 180;
                        onChangeFacingYaw(rad);
                      }}
                      className={`px-1.5 py-0.5 rounded font-mono text-[9.5px] border transition cursor-pointer ${
                        Math.abs(headingDeg - deg) < 12 || (deg === 0 && headingDeg > 348)
                          ? "bg-sky-500/25 border-sky-300/60 text-sky-100"
                          : "bg-[#0B0E14] border-white/10 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {deg}°
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="range"
                data-testid="story3d-nav-angle-slider"
                min={0}
                max={360}
                step={5}
                value={headingDeg}
                onChange={(e) => {
                  const deg = Number(e.target.value);
                  const rad = ((deg > 180 ? deg - 360 : deg) * Math.PI) / 180;
                  onChangeFacingYaw(rad);
                }}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>
          )}

          {/* Obstacle Avoidance Toggle */}
          <label className="flex items-center justify-between gap-2 rounded-md border border-emerald-400/25 bg-emerald-950/20 px-2.5 py-1.5 cursor-pointer hover:border-emerald-400/45 transition">
            <span className="flex items-center gap-1.5 text-[10.5px] text-emerald-100">
              <ShieldAlert className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>ប៉ះខាងមុខ ដើរចៀសស្វ័យប្រវត្តិ</span>
            </span>
            <input
              type="checkbox"
              data-testid="story3d-nav-avoid-toggle"
              checked={current.avoidObstacles}
              onChange={(e) => updateField("avoidObstacles", e.target.checked)}
              className="w-3.5 h-3.5 accent-emerald-400 cursor-pointer shrink-0"
            />
          </label>

          {/* Detour Side */}
          {current.avoidObstacles && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span>ទិសដៅចៀសវត្ថុ</span>
                <span className="font-mono text-emerald-300">
                  មើលមុខ {current.avoidDistance.toFixed(1)}m
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {avoidSides.map((s) => {
                  const selected = current.avoidSide === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      data-testid={`story3d-nav-side-${s.id}`}
                      onClick={() => updateField("avoidSide", s.id)}
                      className={`py-1 rounded text-[10px] border transition cursor-pointer ${
                        selected
                          ? "bg-emerald-500/20 border-emerald-400/55 text-emerald-100 font-semibold"
                          : "bg-[#0B0E14] border-white/10 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {s.labelKm}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Speed / Range / Sensor Sliders */}
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[10px] text-slate-400">
              ល្បឿន:{" "}
              <span className="font-mono text-sky-200">{current.speed.toFixed(2)} m/s</span>
              <input
                type="range"
                data-testid="story3d-nav-speed"
                min={STORY3D_NAV_LIMITS.minSpeed}
                max={STORY3D_NAV_LIMITS.maxSpeed}
                step={0.05}
                value={current.speed}
                onChange={(e) => updateField("speed", Number(e.target.value))}
                className="w-full accent-sky-400 mt-1 cursor-pointer"
              />
            </label>
            <label className="text-[10px] text-slate-400">
              ចម្ងាយ:{" "}
              <span className="font-mono text-sky-200">{current.distance.toFixed(1)}m</span>
              <input
                type="range"
                data-testid="story3d-nav-distance"
                min={STORY3D_NAV_LIMITS.minDistance}
                max={STORY3D_NAV_LIMITS.maxDistance}
                step={0.2}
                value={current.distance}
                onChange={(e) => updateField("distance", Number(e.target.value))}
                className="w-full accent-sky-400 mt-1 cursor-pointer"
              />
            </label>
          </div>

          {current.avoidObstacles && (
            <label className="block text-[10px] text-slate-400">
              ចម្ងាយចាប់វត្ថុពីមុខ:{" "}
              <span className="font-mono text-emerald-200">{current.avoidDistance.toFixed(2)}m</span>
              <input
                type="range"
                data-testid="story3d-nav-avoid-distance"
                min={STORY3D_NAV_LIMITS.minAvoidDistance}
                max={STORY3D_NAV_LIMITS.maxAvoidDistance}
                step={0.05}
                value={current.avoidDistance}
                onChange={(e) => updateField("avoidDistance", Number(e.target.value))}
                className="w-full accent-emerald-400 mt-1 cursor-pointer"
              />
            </label>
          )}

          {actorCount > 1 && (
            <button
              type="button"
              data-testid="story3d-nav-apply-all"
              onClick={() => onApplyAll(current)}
              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded-md bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-[10.5px] font-medium text-slate-200 transition cursor-pointer"
            >
              <Users className="w-3 h-3 text-sky-300" />
              <span>ប្រើការកំណត់នេះលើតួ & ឡានទាំងអស់ ({actorCount})</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
