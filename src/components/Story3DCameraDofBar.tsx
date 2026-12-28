import React, { useState } from "react";
import {
  Aperture,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Crosshair,
  Orbit,
  RotateCcw,
} from "lucide-react";
import {
  DEFAULT_STORY3D_DOF,
  DEFAULT_STORY3D_ORBIT,
  STORY3D_FOCUS_CATALOG,
  STORY3D_FOCUS_TARGETS,
  computeDofOpticalParams,
  normalizeCameraFocusTarget,
  normalizeDofSettings,
  normalizeOrbitSettings,
  type Story3DCameraFocusTarget,
  type Story3DDofSettings,
  type Story3DOrbitSettings,
} from "../utils/story3dCamera";
import {
  DEFAULT_STORY3D_DIALOGUE_CAMERA,
  STORY3D_DIALOGUE_CAMERA_CATALOG,
  STORY3D_DIALOGUE_CAMERA_MODES,
  normalizeDialogueCameraSettings,
  type Story3DDialogueCameraSettings,
} from "../utils/story3dDialogueCamera";
import type { Story3DScene } from "../utils/story3dState";

interface Story3DCameraDofBarProps {
  scene: Story3DScene | null;
  hasDeer: boolean;
  hasElephant: boolean;
  onChangeFocus: (focus: Story3DCameraFocusTarget) => void;
  onChangeDof: (patch: Partial<Story3DDofSettings>) => void;
  onChangeOrbit: (patch: Partial<Story3DOrbitSettings>) => void;
  onChangeDialogueCamera?: (patch: Partial<Story3DDialogueCameraSettings>) => void;
  onResetOrbit: () => void;
}

export const Story3DCameraDofBar: React.FC<Story3DCameraDofBarProps> = ({
  scene,
  hasDeer,
  hasElephant,
  onChangeFocus,
  onChangeDof,
  onChangeOrbit,
  onChangeDialogueCamera,
  onResetOrbit,
}) => {
  const [userCollapsed, setUserCollapsed] = useState(false);

  const focus = normalizeCameraFocusTarget(scene?.cameraFocus);
  const dof = normalizeDofSettings(scene?.dof ?? DEFAULT_STORY3D_DOF);
  const orbit = normalizeOrbitSettings(scene?.orbitSettings ?? DEFAULT_STORY3D_ORBIT);
  const dialogueCam = normalizeDialogueCameraSettings(
    scene?.dialogueCamera ?? DEFAULT_STORY3D_DIALOGUE_CAMERA
  );

  const hasWildlife = hasDeer || hasElephant;
  const dofOpt = computeDofOpticalParams({
    dof,
    liveFocusDistance: dof.manualFocusDist,
    isWildlifeFocus: focus !== "auto" || dialogueCam.mode !== "off",
    focusRange: 0.85,
    drinkIntensity: 0.4,
  });

  const showSliders =
    !userCollapsed && (focus !== "auto" || dof.enabled || dialogueCam.mode !== "off");

  return (
    <div
      data-testid="story3d-camera-dof-bar"
      className="flex flex-col gap-2 px-3 py-2 rounded-xl bg-[#0F141E] border border-white/10"
    >
      {/* Top Row: Wildlife Focus Targets + Auto-Orbit + DoF Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-medium mr-0.5">
            <Crosshair className="w-3.5 h-3.5 text-amber-300/80" />
            <span>ផ្ដោត:</span>
          </span>
          {STORY3D_FOCUS_TARGETS.map((targetId) => {
            const meta = STORY3D_FOCUS_CATALOG[targetId];
            const isActive = focus === targetId;
            const isMissingSingle =
              (targetId === "deer" && !hasDeer && hasWildlife) ||
              (targetId === "elephant" && !hasElephant && hasWildlife);
            return (
              <button
                key={targetId}
                type="button"
                data-testid={`story3d-focus-${targetId}`}
                aria-pressed={isActive}
                aria-label={`ផ្ដោតកាមេរ៉ា ${meta.labelKm}`}
                title={meta.descKm}
                disabled={isMissingSingle}
                onClick={() => onChangeFocus(targetId)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  isActive
                    ? "bg-amber-400/20 border-amber-300/65 text-amber-100"
                    : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.09]"
                }`}
              >
                {meta.labelKm}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-testid="story3d-auto-orbit-toggle"
            aria-pressed={orbit.autoOrbit}
            aria-label="បើកឬបិទការបង្វិលកាមេរ៉ាស្វ័យប្រវត្តិ"
            onClick={() => {
              const nextAuto = !orbit.autoOrbit;
              onChangeOrbit({ autoOrbit: nextAuto });
              if (nextAuto) {
                onResetOrbit();
              }
            }}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer ${
              orbit.autoOrbit
                ? "bg-sky-500/20 border-sky-300/55 text-sky-100"
                : "bg-white/[0.04] border-white/10 text-slate-400 hover:bg-white/[0.09]"
            }`}
          >
            <Orbit className="w-3.5 h-3.5" />
            <span>វិលស្វ័យប្រវត្តិ</span>
          </button>

          <button
            type="button"
            data-testid="story3d-orbit-reset"
            aria-label="កំណត់មុំកាមេរ៉ាឡើងវិញ"
            title="កំណត់មុំវិលជុំឡើងវិញ"
            onClick={onResetOrbit}
            className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-white/[0.04] border border-white/10 text-slate-300 hover:bg-white/[0.1] hover:text-white transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            data-testid="story3d-dof-toggle"
            aria-pressed={dof.enabled}
            aria-label="បើកឬបិទភាពព្រាលផ្ទៃខាងក្រោយ DoF"
            onClick={() => onChangeDof({ enabled: !dof.enabled })}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer ${
              dof.enabled
                ? "bg-violet-500/22 border-violet-300/60 text-violet-100"
                : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.09]"
            }`}
          >
            <Aperture className="w-3.5 h-3.5" />
            <span>DoF</span>
            <span className="font-mono text-[10px] opacity-90">
              {dof.enabled ? dofOpt.fStopLabel : "OFF"}
            </span>
          </button>

          <button
            type="button"
            data-testid="story3d-camera-dof-tune"
            aria-expanded={showSliders}
            aria-label={showSliders ? "លាក់ការកំណត់លម្អិតកាមេរ៉ា" : "បង្ហាញការកំណត់លម្អិតកាមេរ៉ា"}
            onClick={() => setUserCollapsed((prev) => !prev)}
            className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-white/[0.04] border border-white/10 text-slate-300 hover:bg-white/[0.1] transition cursor-pointer"
          >
            {showSliders ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Dialogue Camera Pan & Zoom Row */}
      {onChangeDialogueCamera && (
        <div
          data-testid="story3d-dialogue-cam-row"
          className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-medium mr-0.5">
              <Clapperboard className="w-3.5 h-3.5 text-emerald-300/85" />
              <span>ប្លង់សន្ទនា:</span>
            </span>
            {STORY3D_DIALOGUE_CAMERA_MODES.map((modeId) => {
              const meta = STORY3D_DIALOGUE_CAMERA_CATALOG[modeId];
              const isActive = dialogueCam.mode === modeId;
              return (
                <button
                  key={modeId}
                  type="button"
                  data-testid={`story3d-dialogue-cam-${modeId}`}
                  aria-pressed={isActive}
                  title={meta.descKm}
                  onClick={() => onChangeDialogueCamera({ mode: modeId })}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer ${
                    isActive
                      ? modeId === "off"
                        ? "bg-white/[0.1] border-white/25 text-slate-100"
                        : "bg-emerald-500/20 border-emerald-300/60 text-emerald-100"
                      : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.09]"
                  }`}
                >
                  {meta.labelKm}
                </button>
              );
            })}
          </div>
          {dialogueCam.mode !== "off" && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="story3d-dialogue-rack-focus"
                aria-pressed={dialogueCam.rackFocus}
                onClick={() => onChangeDialogueCamera({ rackFocus: !dialogueCam.rackFocus })}
                title="ប្ដូរចម្ងាយផ្ដោត DoF ដោយស្វ័យប្រវត្តិតាមតួនិយាយ"
                className={`px-2 py-0.5 rounded text-[10px] font-medium border transition cursor-pointer ${
                  dialogueCam.rackFocus
                    ? "bg-violet-500/20 border-violet-300/55 text-violet-100"
                    : "bg-white/[0.04] border-white/10 text-slate-400 hover:bg-white/[0.09]"
                }`}
              >
                Rack-Focus
              </button>
              <button
                type="button"
                data-testid="story3d-dialogue-social-track"
                aria-pressed={dialogueCam.followSocialChat}
                onClick={() =>
                  onChangeDialogueCamera({ followSocialChat: !dialogueCam.followSocialChat })
                }
                title="តាមដានតួអង្គកំពុងជជែកគ្នាក្នុងរបៀបជីវិតសង្គម"
                className={`px-2 py-0.5 rounded text-[10px] font-medium border transition cursor-pointer ${
                  dialogueCam.followSocialChat
                    ? "bg-amber-500/20 border-amber-300/55 text-amber-100"
                    : "bg-white/[0.04] border-white/10 text-slate-400 hover:bg-white/[0.09]"
                }`}
              >
                តាមជជែកសង្គម
              </button>
            </div>
          )}
        </div>
      )}

      {/* Expandable Optics, Orbit & Dialogue Motion Precision Sliders */}
      {showSliders && (
        <div
          className={`grid grid-cols-1 gap-3 pt-2 border-t border-white/10 ${
            dialogueCam.mode !== "off" ? "lg:grid-cols-3 md:grid-cols-2" : "md:grid-cols-2"
          }`}
        >
          {/* Orbit Controls */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[10.5px] text-slate-300">
              <span className="font-medium text-sky-200">ចលនាវិលកាមេរ៉ា (Orbit)</span>
              <span className="font-mono text-slate-400">
                {orbit.elevationDeg}° · {orbit.distanceScale.toFixed(2)}×
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <label className="flex flex-col gap-0.5 text-[10px] text-slate-400">
                <span className="flex justify-between">
                  <span>ល្បឿន</span>
                  <span className="font-mono text-slate-300">{orbit.speed.toFixed(2)}</span>
                </span>
                <input
                  type="range"
                  data-testid="story3d-orbit-speed"
                  aria-label="ល្បឿនវិលកាមេរ៉ា"
                  min={-0.6}
                  max={0.6}
                  step={0.02}
                  value={orbit.speed}
                  onChange={(e) => onChangeOrbit({ speed: Number(e.target.value) })}
                  className="accent-sky-400 h-1 cursor-pointer"
                />
              </label>

              <label className="flex flex-col gap-0.5 text-[10px] text-slate-400">
                <span className="flex justify-between">
                  <span>កម្ពស់</span>
                  <span className="font-mono text-slate-300">{orbit.elevationDeg}°</span>
                </span>
                <input
                  type="range"
                  data-testid="story3d-orbit-elevation"
                  aria-label="មុំកម្ពស់កាមេរ៉ា"
                  min={8}
                  max={58}
                  step={1}
                  value={orbit.elevationDeg}
                  onChange={(e) => onChangeOrbit({ elevationDeg: Number(e.target.value) })}
                  className="accent-sky-400 h-1 cursor-pointer"
                />
              </label>

              <label className="flex flex-col gap-0.5 text-[10px] text-slate-400">
                <span className="flex justify-between">
                  <span>ចម្ងាយ</span>
                  <span className="font-mono text-slate-300">{orbit.distanceScale.toFixed(2)}×</span>
                </span>
                <input
                  type="range"
                  data-testid="story3d-orbit-distance"
                  aria-label="ចម្ងាយកាមេរ៉ាពីតួអង្គ"
                  min={0.65}
                  max={1.6}
                  step={0.05}
                  value={orbit.distanceScale}
                  onChange={(e) => onChangeOrbit({ distanceScale: Number(e.target.value) })}
                  className="accent-sky-400 h-1 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Dialogue Pan & Zoom Sliders */}
          {dialogueCam.mode !== "off" && onChangeDialogueCamera && (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[10.5px] text-slate-300">
                <span className="font-medium text-emerald-200">
                  Pan & Zoom ({STORY3D_DIALOGUE_CAMERA_CATALOG[dialogueCam.mode].labelKm})
                </span>
                <span className="font-mono text-slate-400">
                  {Math.round(dialogueCam.intensity * 100)}% · {dialogueCam.pace.toFixed(1)}×
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-0.5 text-[10px] text-slate-400">
                  <span className="flex justify-between">
                    <span>ទំហំចលនា</span>
                    <span className="font-mono text-emerald-200">
                      {Math.round(dialogueCam.intensity * 100)}%
                    </span>
                  </span>
                  <input
                    type="range"
                    data-testid="story3d-dialogue-intensity"
                    aria-label="ទំហំចលនា Pan និង Zoom"
                    min={0.2}
                    max={1.5}
                    step={0.05}
                    value={dialogueCam.intensity}
                    onChange={(e) =>
                      onChangeDialogueCamera({ intensity: Number(e.target.value) })
                    }
                    className="accent-emerald-400 h-1 cursor-pointer"
                  />
                </label>

                <label className="flex flex-col gap-0.5 text-[10px] text-slate-400">
                  <span className="flex justify-between">
                    <span>ល្បឿនប្តូរប្លង់</span>
                    <span className="font-mono text-emerald-200">
                      {dialogueCam.pace.toFixed(1)}×
                    </span>
                  </span>
                  <input
                    type="range"
                    data-testid="story3d-dialogue-pace"
                    aria-label="ល្បឿនប្តូរប្លង់សន្ទនា"
                    min={0.5}
                    max={2.0}
                    step={0.1}
                    value={dialogueCam.pace}
                    onChange={(e) => onChangeDialogueCamera({ pace: Number(e.target.value) })}
                    className="accent-emerald-400 h-1 cursor-pointer"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Depth-of-Field Controls */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[10.5px] text-slate-300">
              <span className="font-medium text-violet-200">ភាពព្រាលផ្ទៃខាងក្រោយ (DoF)</span>
              <button
                type="button"
                data-testid="story3d-dof-autofocus"
                aria-pressed={dof.autoFocus}
                aria-label="បើកឬបិទការផ្ដោតចម្ងាយស្វ័យប្រវត្តិ"
                onClick={() => onChangeDof({ autoFocus: !dof.autoFocus })}
                className={`px-1.5 py-0.5 rounded text-[9.5px] border transition cursor-pointer ${
                  dof.autoFocus
                    ? "bg-violet-500/22 border-violet-300/50 text-violet-100"
                    : "bg-white/[0.04] border-white/10 text-slate-400 hover:bg-white/[0.09]"
                }`}
              >
                {dof.autoFocus ? "Auto-Focus" : "Manual"}
              </button>
            </div>
            <div className={`grid gap-2 ${dof.autoFocus ? "grid-cols-1" : "grid-cols-2"}`}>
              <label className="flex flex-col gap-0.5 text-[10px] text-slate-400">
                <span className="flex justify-between">
                  <span>កម្រិតព្រាល (Aperture)</span>
                  <span className="font-mono text-violet-200">
                    {Math.round(dof.strength * 100)}% · {dofOpt.fStopLabel}
                  </span>
                </span>
                <input
                  type="range"
                  data-testid="story3d-dof-strength"
                  aria-label="កម្រិតភាពព្រាលផ្ទៃខាងក្រោយ"
                  min={0}
                  max={1}
                  step={0.02}
                  value={dof.strength}
                  onChange={(e) => {
                    const nextStrength = Number(e.target.value);
                    onChangeDof({
                      strength: nextStrength,
                      enabled: nextStrength > 0.01 ? true : dof.enabled,
                    });
                  }}
                  className="accent-violet-400 h-1 cursor-pointer"
                />
              </label>

              {!dof.autoFocus && (
                <label className="flex flex-col gap-0.5 text-[10px] text-slate-400">
                  <span className="flex justify-between">
                    <span>ចម្ងាយផ្ដោត</span>
                    <span className="font-mono text-slate-300">{dof.manualFocusDist.toFixed(1)}m</span>
                  </span>
                  <input
                    type="range"
                    data-testid="story3d-dof-focus-dist"
                    aria-label="ចម្ងាយផ្ដោតកាមេរ៉ាដោយដៃ"
                    min={1.2}
                    max={12.0}
                    step={0.1}
                    value={dof.manualFocusDist}
                    onChange={(e) => onChangeDof({ manualFocusDist: Number(e.target.value) })}
                    className="accent-violet-400 h-1 cursor-pointer"
                  />
                </label>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
