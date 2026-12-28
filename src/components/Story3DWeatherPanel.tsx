import React, { useState } from "react";
import {
  Activity,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Flower2,
  Heart,
  Link2,
  RotateCcw,
  Sparkles,
  Sun,
  Table2,
  Unlink2,
  Wind,
} from "lucide-react";
import { DOLL_EMOTION_CATALOG, type DollEmotion } from "../utils/emotionCatalog";
import {
  STORY3D_WEATHER_PRESETS,
  WEATHER_ENUM_ORDER,
  WEATHER_MOOD_PIPELINE,
  formatWeatherSummaryKm,
  isWeatherActive,
  isWeatherMoodLinkEnabled,
  normalizeStageWeather,
  resolveActiveWeatherPresetId,
  resolveWeatherMoodLink,
  type Story3DWeatherSettings,
  type WeatherMoodLinkSpec,
} from "../utils/story3dWeather";

interface Story3DWeatherPanelProps {
  weather?: Story3DWeatherSettings;
  onChange: (next: Story3DWeatherSettings) => void;
  onReset: () => void;
  onApplyToAll: (settings: Story3DWeatherSettings) => void;
  onApplyPipelineRow?: (spec: WeatherMoodLinkSpec) => void;
  onApplyEmotionBias?: (emotion: DollEmotion, scope: "lead" | "all") => void;
  onApplyBeatCue?: (spec: WeatherMoodLinkSpec) => void;
}

export const Story3DWeatherPanel: React.FC<Story3DWeatherPanelProps> = ({
  weather,
  onChange,
  onReset,
  onApplyToAll,
  onApplyPipelineRow,
  onApplyEmotionBias,
  onApplyBeatCue,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [showMatrix, setShowMatrix] = useState(true);
  const current = normalizeStageWeather(weather);
  const active = isWeatherActive(current);
  const activePresetId = resolveActiveWeatherPresetId(current);
  const isLinked = isWeatherMoodLinkEnabled(current);
  const activeLink = resolveWeatherMoodLink(current);

  const patch = (partial: Partial<Story3DWeatherSettings>) => {
    onChange(normalizeStageWeather({ ...current, ...partial }));
  };

  const handleTogglePipelineLink = () => {
    const nextLinked = !isLinked;
    const nextSettings = normalizeStageWeather({ ...current, linkMoodPipeline: nextLinked });
    if (nextLinked && onApplyPipelineRow) {
      onApplyPipelineRow({
        ...resolveWeatherMoodLink(nextSettings),
        weatherSettings: nextSettings,
      });
      return;
    }
    onChange(nextSettings);
  };

  const windDirLabel =
    current.wind > 0.12
      ? `ស្ដាំ +${Math.round(current.wind * 100)}%`
      : current.wind < -0.12
      ? `ឆ្វេង ${Math.round(current.wind * 100)}%`
      : "ស្ងប់";

  return (
    <div
      data-testid="story3d-weather-panel"
      className="p-2.5 rounded-lg bg-[#0B0E14] border border-sky-300/20 flex flex-col gap-2"
    >
      {/* Header Row */}
      <button
        type="button"
        data-testid="story3d-weather-toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        className="flex items-center justify-between gap-2 w-full text-left cursor-pointer"
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <CloudRain className="w-3.5 h-3.5 text-sky-300 shrink-0" />
          <span className="text-[10.5px] font-semibold text-sky-200 truncate">
            អាកាសធាតុឆាក 3D
          </span>
          {isLinked && (
            <span
              data-testid="story3d-weather-link-badge"
              className="px-1 py-px rounded bg-emerald-500/20 border border-emerald-400/40 text-[8.5px] font-semibold text-emerald-200 shrink-0"
            >
              ភ្ជាប់
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[9.5px] text-slate-400 truncate max-w-[120px]">
            {formatWeatherSummaryKm(current)}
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
          {/* Individual Combinable Effect Toggles */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              data-testid="story3d-weather-rain-btn"
              aria-pressed={current.rainEnabled}
              onClick={() => patch({ rainEnabled: !current.rainEnabled })}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-md border text-[9.5px] font-semibold transition cursor-pointer ${
                current.rainEnabled
                  ? "bg-sky-500/20 border-sky-300/60 text-sky-100"
                  : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
              }`}
            >
              <CloudRain className="w-3.5 h-3.5" />
              <span className="truncate max-w-full">ភ្លៀងធ្លាក់</span>
            </button>

            <button
              type="button"
              data-testid="story3d-weather-petals-btn"
              aria-pressed={current.petalsEnabled}
              onClick={() => patch({ petalsEnabled: !current.petalsEnabled })}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-md border text-[9.5px] font-semibold transition cursor-pointer ${
                current.petalsEnabled
                  ? "bg-pink-500/20 border-pink-300/60 text-pink-100"
                  : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
              }`}
            >
              <Flower2 className="w-3.5 h-3.5" />
              <span className="truncate max-w-full">ផ្កាសាគូរ៉ា</span>
            </button>

            <button
              type="button"
              data-testid="story3d-weather-fireflies-btn"
              aria-pressed={current.firefliesEnabled}
              onClick={() => patch({ firefliesEnabled: !current.firefliesEnabled })}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-md border text-[9.5px] font-semibold transition cursor-pointer ${
                current.firefliesEnabled
                  ? "bg-amber-500/20 border-amber-300/60 text-amber-100"
                  : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="truncate max-w-full">អំពិលអំពែក</span>
            </button>
          </div>

          {/* Quick Presets Row */}
          <div className="flex flex-wrap gap-1">
            {STORY3D_WEATHER_PRESETS.map((preset) => {
              const isPresetActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`story3d-weather-preset-${preset.id}`}
                  aria-pressed={isPresetActive}
                  onClick={() =>
                    onChange({
                      ...preset.settings,
                      linkMoodPipeline: isLinked ? true : undefined,
                    })
                  }
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9.5px] font-medium transition cursor-pointer ${
                    isPresetActive
                      ? "bg-sky-400/20 border-sky-300/60 text-sky-100"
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

          {/* Weather → Lighting → Emotion → Beat Cue Pipeline Card */}
          <div
            data-testid="story3d-weather-pipeline-card"
            className={`p-2 rounded-md border flex flex-col gap-2 transition ${
              isLinked
                ? "bg-emerald-500/[0.07] border-emerald-400/35"
                : "bg-white/[0.02] border-white/10"
            }`}
          >
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1 min-w-0">
                <span className="text-[10px] font-semibold text-emerald-200 truncate">
                  ភ្ជាប់ អាកាសធាតុ → ពន្លឺ → អារម្មណ៍
                </span>
              </div>
              <button
                type="button"
                data-testid="story3d-weather-link-toggle"
                aria-pressed={isLinked}
                onClick={handleTogglePipelineLink}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[9.5px] font-semibold shrink-0 transition cursor-pointer ${
                  isLinked
                    ? "bg-emerald-500/25 border-emerald-300/60 text-emerald-100"
                    : "bg-white/[0.05] border-white/15 text-slate-300 hover:bg-emerald-500/15 hover:text-emerald-100"
                }`}
              >
                {isLinked ? (
                  <>
                    <Link2 className="w-3 h-3" />
                    <span>បានភ្ជាប់</span>
                  </>
                ) : (
                  <>
                    <Unlink2 className="w-3 h-3" />
                    <span>ភ្ជាប់ឥឡូវ</span>
                  </>
                )}
              </button>
            </div>

            {/* Active Flow Summary (WeatherEnum -> Lighting Preset) */}
            <div className="flex flex-wrap items-center gap-1 text-[9.5px]">
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-300/30 text-sky-100 font-medium">
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: activeLink.swatch }}
                />
                <span>{activeLink.enumLabelEn}</span>
              </span>
              <ArrowRight className="w-2.5 h-2.5 text-slate-500 shrink-0" />
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-300/30 text-amber-100 font-medium">
                <Sun className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                <span>{activeLink.lightingLabelKm}</span>
              </span>
              <ArrowRight className="w-2.5 h-2.5 text-slate-500 shrink-0" />
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-pink-500/15 border border-pink-300/30 text-pink-100 font-medium">
                <Heart className="w-2.5 h-2.5 text-pink-300 shrink-0" />
                <span>{activeLink.emotionBiasLabelKm}</span>
              </span>
            </div>

            {/* Emotion Bias Quick Apply Chips */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-1 text-[9px] text-slate-400">
                <span>ផលប៉ះពាល់លើអារម្មណ៍ (Emotion Bias)</span>
                {onApplyEmotionBias && (
                  <button
                    type="button"
                    data-testid="story3d-weather-apply-emotion-all"
                    onClick={() => onApplyEmotionBias(activeLink.emotionBias[0], "all")}
                    className="text-pink-200 hover:text-pink-100 underline decoration-pink-400/50 cursor-pointer"
                  >
                    អនុវត្តលើតួទាំងអស់
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1">
                {activeLink.emotionBias.map((emoId) => {
                  const emoMeta = DOLL_EMOTION_CATALOG[emoId];
                  return (
                    <button
                      key={emoId}
                      type="button"
                      data-testid={`story3d-weather-emotion-${emoId}`}
                      onClick={() => onApplyEmotionBias?.(emoId, "lead")}
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-white/10 bg-white/[0.04] hover:bg-pink-500/20 hover:border-pink-300/45 text-[9.5px] text-slate-200 transition cursor-pointer"
                      title={`អនុវត្តអារម្មណ៍ «${emoMeta.labelKm}» លើតួចម្បង`}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: emoMeta.accentColor }}
                      />
                      <span>{emoMeta.labelKm}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Beat Cue / Rhythm Row */}
            <div className="p-1.5 rounded bg-[#0B0E14]/80 border border-white/10 flex flex-col gap-1">
              <div className="flex items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-cyan-200 min-w-0">
                  <Activity className="w-3 h-3 text-cyan-300 shrink-0" />
                  <span className="truncate">កាយវិការ/ចង្វាក់ (Beat Cue)</span>
                </span>
                {onApplyBeatCue && (
                  <button
                    type="button"
                    data-testid="story3d-weather-apply-beat-cue"
                    onClick={() => onApplyBeatCue(activeLink)}
                    className="px-1.5 py-0.5 rounded bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-300/45 text-[9px] font-semibold text-cyan-100 shrink-0 transition cursor-pointer"
                  >
                    អនុវត្តកាយវិការ
                  </button>
                )}
              </div>
              <div className="text-[9.5px] text-slate-200">{activeLink.beatCue.labelKm}</div>
              <div className="flex items-center gap-2 text-[9px] font-mono text-slate-400">
                <span>ល្បឿន {Math.round(activeLink.beatCue.strideRate * 100)}%</span>
                <span>· ដង្ហើម {Math.round(activeLink.beatCue.breathRate * 100)}%</span>
                <span>· បង្អង់ {Math.round(activeLink.beatCue.pauseFactor * 100)}%</span>
              </div>
            </div>

            {/* Toggleable 4-Column Pipeline Matrix Table */}
            <button
              type="button"
              data-testid="story3d-weather-matrix-toggle"
              aria-expanded={showMatrix}
              onClick={() => setShowMatrix((prev) => !prev)}
              className="flex items-center justify-between gap-1 text-[9.5px] font-medium text-slate-300 hover:text-white pt-0.5 cursor-pointer"
            >
              <span className="inline-flex items-center gap-1">
                <Table2 className="w-3 h-3 text-sky-300" />
                <span>តារាងភ្ជាប់ទាំង ៥ អាកាសធាតុ</span>
              </span>
              {showMatrix ? (
                <ChevronUp className="w-3 h-3 text-slate-400" />
              ) : (
                <ChevronDown className="w-3 h-3 text-slate-400" />
              )}
            </button>

            {showMatrix && (
              <div
                data-testid="story3d-weather-matrix"
                className="flex flex-col gap-1 pt-1 border-t border-white/10"
              >
                <div className="grid grid-cols-4 gap-1 px-1 text-[8.5px] font-semibold text-slate-400">
                  <span>អាកាសធាតុ</span>
                  <span>ពន្លឺ</span>
                  <span>អារម្មណ៍</span>
                  <span>ចង្វាក់</span>
                </div>
                {WEATHER_ENUM_ORDER.map((wEnum) => {
                  const spec = WEATHER_MOOD_PIPELINE[wEnum];
                  const isRowActive = activeLink.weather === wEnum;
                  return (
                    <button
                      key={wEnum}
                      type="button"
                      data-testid={`story3d-weather-matrix-row-${wEnum}`}
                      aria-pressed={isRowActive}
                      onClick={() => {
                        if (onApplyPipelineRow) {
                          onApplyPipelineRow(spec);
                        } else {
                          onChange({ ...spec.weatherSettings });
                        }
                      }}
                      className={`grid grid-cols-4 gap-1 items-center text-left px-1.5 py-1 rounded border text-[8.5px] transition cursor-pointer ${
                        isRowActive
                          ? "bg-emerald-500/20 border-emerald-300/60 text-white"
                          : "bg-white/[0.02] border-white/10 text-slate-300 hover:bg-white/[0.08]"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1 min-w-0 font-semibold">
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: spec.swatch }}
                        />
                        <span className="truncate">{spec.labelKm}</span>
                      </span>
                      <span className="truncate text-amber-200">{spec.lightingLabelKm}</span>
                      <span className="truncate text-pink-200">
                        {DOLL_EMOTION_CATALOG[spec.emotionBias[0]].labelKm}
                      </span>
                      <span className="truncate text-cyan-200">{spec.beatCue.shortLabelKm}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sliders: Intensity & Wind */}
          <div className="grid grid-cols-1 gap-2">
            <label className="text-[10px] text-slate-300 flex flex-col gap-0.5">
              <span className="flex items-center justify-between gap-1">
                <span>កម្រិតបរិមាណ (Intensity)</span>
                <span className="font-mono text-sky-200">{Math.round(current.intensity * 100)}%</span>
              </span>
              <input
                type="range"
                data-testid="story3d-weather-intensity-slider"
                aria-label="កម្រិតបរិមាណអាកាសធាតុ"
                min={0.1}
                max={1.5}
                step={0.05}
                value={current.intensity}
                onChange={(e) => patch({ intensity: Number(e.target.value) })}
                className="w-full accent-sky-400 h-1.5 cursor-pointer"
              />
            </label>

            <label className="text-[10px] text-slate-300 flex flex-col gap-0.5">
              <span className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-slate-200">
                  <Wind className="w-3 h-3 shrink-0 text-sky-300" />
                  <span>ទិស និងកម្លាំងខ្យល់ (Wind)</span>
                </span>
                <span className="font-mono text-amber-200">{windDirLabel}</span>
              </span>
              <input
                type="range"
                data-testid="story3d-weather-wind-slider"
                aria-label="ទិស និងកម្លាំងខ្យល់"
                min={-1}
                max={1}
                step={0.05}
                value={current.wind}
                onChange={(e) => patch({ wind: Number(e.target.value) })}
                className="w-full accent-amber-400 h-1.5 cursor-pointer"
              />
            </label>
          </div>

          <p className="text-[9.5px] text-slate-400 leading-snug">
            រំកិលម៉ៅលើឆាក 3D ដើម្បីបក់ខ្យល់ប៉ះផ្កាសាគូរ៉ា ដំណក់ភ្លៀង និងអំពិលអំពែក។
          </p>

          {/* Actions Row */}
          <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-white/10">
            <button
              type="button"
              data-testid="story3d-weather-apply-all"
              onClick={() => onApplyToAll(current)}
              className="flex-1 py-1 px-2 rounded-md bg-white/[0.05] hover:bg-sky-400/15 border border-white/10 hover:border-sky-300/45 text-[10px] font-medium text-sky-100 transition cursor-pointer"
            >
              អនុវត្តអាកាសធាតុលើគ្រប់ឈុត
            </button>
            <button
              type="button"
              data-testid="story3d-weather-reset"
              disabled={!active && !isLinked && current.intensity === 0.8 && current.wind === 0.25}
              onClick={onReset}
              aria-label="កំណត់អាកាសធាតុដើមឡើងវិញ"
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

