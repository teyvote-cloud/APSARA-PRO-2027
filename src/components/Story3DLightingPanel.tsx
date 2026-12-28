import React, { useState } from "react";
import { ChevronDown, ChevronUp, CloudFog, Link2, RotateCcw, Sun } from "lucide-react";
import {
  DEFAULT_STAGE_LIGHTING,
  STORY3D_LIGHTING_PRESETS,
  getDefaultFogDensityForBackground,
  isCustomStageLighting,
  normalizeStageLighting,
  type Story3DBackgroundId,
  type Story3DLightingSettings,
} from "../utils/story3dState";
import {
  isWeatherMoodLinkEnabled,
  resolveWeatherMoodLink,
  type Story3DWeatherSettings,
} from "../utils/story3dWeather";

interface Story3DLightingPanelProps {
  backgroundId: Story3DBackgroundId;
  lighting?: Story3DLightingSettings;
  weather?: Story3DWeatherSettings;
  onChange: (next: Story3DLightingSettings) => void;
  onReset: () => void;
  onApplyToAll: (settings: Story3DLightingSettings) => void;
}

export const Story3DLightingPanel: React.FC<Story3DLightingPanelProps> = ({
  backgroundId,
  lighting,
  weather,
  onChange,
  onReset,
  onApplyToAll,
}) => {
  const [expanded, setExpanded] = useState(true);
  const current = normalizeStageLighting(lighting, backgroundId);
  const isCustom = isCustomStageLighting(lighting, backgroundId);
  const weatherLinked = isWeatherMoodLinkEnabled(weather);
  const weatherLinkSpec = weatherLinked ? resolveWeatherMoodLink(weather) : null;

  const patch = (partial: Partial<Story3DLightingSettings>) => {
    onChange(normalizeStageLighting({ ...current, ...partial }, backgroundId));
  };

  // Compute mini sun-compass dot coordinates (SVG viewBox 0 0 40 40, center 20,20)
  const azRad = (current.sunAzimuthDeg * Math.PI) / 180;
  const distNorm = Math.cos((current.sunElevationDeg * Math.PI) / 180);
  const sunDotX = 20 + Math.sin(azRad) * distNorm * 14;
  const sunDotY = 20 + Math.cos(azRad) * distNorm * 14;
  const sunColor =
    current.warmth > 0.25 ? "#fbbf24" : current.warmth < -0.25 ? "#7dd3fc" : "#fde68a";

  const handleSelectPreset = (presetSettings: Story3DLightingSettings, presetId: string) => {
    if (presetId === "default") {
      onChange({
        ...DEFAULT_STAGE_LIGHTING,
        fogDensity: getDefaultFogDensityForBackground(backgroundId),
      });
      return;
    }
    onChange({ ...presetSettings });
  };

  return (
    <div
      data-testid="story3d-lighting-panel"
      className="p-2.5 rounded-lg bg-[#0B0E14] border border-amber-300/20 flex flex-col gap-2"
    >
      {/* Header Row */}
      <button
        type="button"
        data-testid="story3d-lighting-toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        className="flex items-center justify-between gap-2 w-full text-left cursor-pointer"
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span className="text-[10.5px] font-semibold text-amber-200 truncate">
            ពន្លឺ & អ័ព្ទឆាក 3D
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[9.5px] font-mono text-slate-400">
            {current.sunAzimuthDeg}°/{current.sunElevationDeg}° · {current.fogDensity.toFixed(3)}
          </span>
          {expanded ? (
            <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="flex flex-col gap-2.5 pt-1 border-t border-white/10">
          {weatherLinkSpec && (
            <div
              data-testid="story3d-lighting-weather-link-banner"
              className="flex items-center justify-between gap-1.5 px-2 py-1 rounded border border-emerald-400/35 bg-emerald-500/10 text-[9.5px] text-emerald-100"
            >
              <span className="inline-flex items-center gap-1 min-w-0">
                <Link2 className="w-3 h-3 text-emerald-300 shrink-0" />
                <span className="truncate">
                  ភ្ជាប់ពីអាកាសធាតុ៖ {weatherLinkSpec.labelKm} → {weatherLinkSpec.lightingLabelKm}
                </span>
              </span>
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: weatherLinkSpec.swatch }}
              />
            </div>
          )}
          {/* Quick Presets + Mini Sun Compass */}
          <div className="flex items-center gap-2">
            <svg
              width={40}
              height={40}
              viewBox="0 0 40 40"
              aria-hidden="true"
              className="shrink-0 rounded-full bg-[#0F141E] border border-white/15"
            >
              <circle cx={20} cy={20} r={14} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={1} />
              <circle cx={20} cy={20} r={7} fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="2 2" strokeWidth={1} />
              <line x1={20} y1={20} x2={sunDotX} y2={sunDotY} stroke={sunColor} strokeOpacity={0.55} strokeWidth={1.2} />
              <circle cx={20} cy={20} r={2} fill="#cbd5e1" />
              <circle cx={sunDotX} cy={sunDotY} r={3.5} fill={sunColor} />
            </svg>

            <div className="flex flex-wrap gap-1 flex-1 min-w-0">
              {STORY3D_LIGHTING_PRESETS.map((preset) => {
                const targetFog =
                  preset.id === "default"
                    ? getDefaultFogDensityForBackground(backgroundId)
                    : preset.settings.fogDensity;
                const isActive =
                  Math.abs(current.sunAzimuthDeg - preset.settings.sunAzimuthDeg) <= 1 &&
                  Math.abs(current.sunElevationDeg - preset.settings.sunElevationDeg) <= 1 &&
                  Math.abs(current.fogDensity - targetFog) <= 0.002;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    data-testid={`story3d-light-preset-${preset.id}`}
                    aria-pressed={isActive}
                    onClick={() => handleSelectPreset(preset.settings, preset.id)}
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9.5px] font-medium transition cursor-pointer ${
                      isActive
                        ? "bg-amber-400/20 border-amber-300/60 text-amber-100"
                        : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
                    }`}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: preset.swatch }}
                    />
                    <span>{preset.labelKm}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sun Angle Controls */}
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-2">
            <label className="text-[10px] text-slate-300 flex flex-col gap-0.5">
              <span className="flex items-center justify-between gap-1">
                <span>មុំព្រះអាទិត្យ</span>
                <span className="font-mono text-amber-200">{current.sunAzimuthDeg}°</span>
              </span>
              <input
                type="range"
                data-testid="story3d-sun-azimuth-slider"
                aria-label="មុំព្រះអាទិត្យ (Azimuth)"
                min={-180}
                max={180}
                step={1}
                value={current.sunAzimuthDeg}
                onChange={(e) => patch({ sunAzimuthDeg: Number(e.target.value) })}
                className="w-full accent-amber-400 h-1.5 cursor-pointer"
              />
            </label>

            <label className="text-[10px] text-slate-300 flex flex-col gap-0.5">
              <span className="flex items-center justify-between gap-1">
                <span>កម្ពស់ព្រះអាទិត្យ</span>
                <span className="font-mono text-amber-200">{current.sunElevationDeg}°</span>
              </span>
              <input
                type="range"
                data-testid="story3d-sun-elevation-slider"
                aria-label="កម្ពស់ព្រះអាទិត្យ (Elevation)"
                min={5}
                max={85}
                step={1}
                value={current.sunElevationDeg}
                onChange={(e) => patch({ sunElevationDeg: Number(e.target.value) })}
                className="w-full accent-amber-400 h-1.5 cursor-pointer"
              />
            </label>

            {/* Fog Density Control (full-width emphasized) */}
            <label className="col-span-2 text-[10px] text-slate-300 flex flex-col gap-0.5">
              <span className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-sky-200 font-medium">
                  <CloudFog className="w-3 h-3 shrink-0" />
                  <span>កំហាប់អ័ព្ទ (Fog Density)</span>
                </span>
                <span className="font-mono text-sky-200">{current.fogDensity.toFixed(3)}</span>
              </span>
              <input
                type="range"
                data-testid="story3d-fog-density-slider"
                aria-label="កំហាប់អ័ព្ទ (Fog Density)"
                min={0}
                max={0.14}
                step={0.002}
                value={current.fogDensity}
                onChange={(e) => patch({ fogDensity: Number(e.target.value) })}
                className="w-full accent-sky-400 h-1.5 cursor-pointer"
              />
            </label>

            <label className="text-[10px] text-slate-300 flex flex-col gap-0.5">
              <span className="flex items-center justify-between gap-1">
                <span>កម្លាំងពន្លឺគោល</span>
                <span className="font-mono text-amber-200">{Math.round(current.sunIntensity * 100)}%</span>
              </span>
              <input
                type="range"
                data-testid="story3d-sun-intensity-slider"
                aria-label="កម្លាំងពន្លឺគោល"
                min={0.2}
                max={2.2}
                step={0.05}
                value={current.sunIntensity}
                onChange={(e) => patch({ sunIntensity: Number(e.target.value) })}
                className="w-full accent-amber-400 h-1.5 cursor-pointer"
              />
            </label>

            <label className="text-[10px] text-slate-300 flex flex-col gap-0.5">
              <span className="flex items-center justify-between gap-1">
                <span>ពន្លឺគែម (Rim)</span>
                <span className="font-mono text-sky-200">{Math.round(current.rimIntensity * 100)}%</span>
              </span>
              <input
                type="range"
                data-testid="story3d-rim-intensity-slider"
                aria-label="ពន្លឺគែម (Rim Light)"
                min={0.2}
                max={2.2}
                step={0.05}
                value={current.rimIntensity}
                onChange={(e) => patch({ rimIntensity: Number(e.target.value) })}
                className="w-full accent-sky-400 h-1.5 cursor-pointer"
              />
            </label>

            <label className="col-span-2 text-[10px] text-slate-300 flex flex-col gap-0.5">
              <span className="flex items-center justify-between gap-1">
                <span>សីតុណ្ហភាពពន្លឺ (ត្រជាក់ ↔ ក្តៅ)</span>
                <span className="font-mono text-amber-200">
                  {current.warmth > 0 ? `+${Math.round(current.warmth * 100)}%` : `${Math.round(current.warmth * 100)}%`}
                </span>
              </span>
              <input
                type="range"
                data-testid="story3d-warmth-slider"
                aria-label="សីតុណ្ហភាពពន្លឺ"
                min={-1}
                max={1}
                step={0.05}
                value={current.warmth}
                onChange={(e) => patch({ warmth: Number(e.target.value) })}
                className="w-full accent-amber-400 h-1.5 cursor-pointer"
              />
            </label>
          </div>

          {/* Actions Row */}
          <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-white/10">
            <button
              type="button"
              data-testid="story3d-lighting-apply-all"
              onClick={() => onApplyToAll(current)}
              className="flex-1 py-1 px-2 rounded-md bg-white/[0.05] hover:bg-amber-400/15 border border-white/10 hover:border-amber-300/45 text-[10px] font-medium text-amber-100 transition cursor-pointer"
            >
              អនុវត្តពន្លឺនេះលើគ្រប់ឈុត
            </button>
            <button
              type="button"
              data-testid="story3d-lighting-reset"
              disabled={!isCustom}
              onClick={onReset}
              aria-label="កំណត់ពន្លឺ & អ័ព្ទដើមឡើងវិញ"
              className="inline-flex items-center gap-1 py-1 px-2 rounded-md bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-[10px] text-slate-300 disabled:opacity-35 transition cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>កំណត់ដើម</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
