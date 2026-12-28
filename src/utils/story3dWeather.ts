import type { DollEmotion } from "./emotionCatalog.ts";

export enum WeatherEnum {
  Clear = "clear",
  Rain = "rain",
  Petals = "petals",
  Fireflies = "fireflies",
  Enchanted = "enchanted",
}

export interface Story3DWeatherSettings {
  rainEnabled: boolean;
  petalsEnabled: boolean;
  firefliesEnabled: boolean;
  /** Particle density multiplier (0.1..1.5, default 0.8) */
  intensity: number;
  /** Horizontal wind velocity (-1 left .. 0 calm .. +1 right, default 0.25) */
  wind: number;
  /** Optional: automatically link WeatherEnum → Lighting Preset → Emotion Bias → Beat Cue */
  linkMoodPipeline?: boolean;
}

export type Story3DWeatherPresetId =
  | "none"
  | "rain"
  | "petals"
  | "fireflies"
  | "enchanted";

export interface Story3DWeatherPreset {
  id: Story3DWeatherPresetId;
  weatherEnum: WeatherEnum;
  labelKm: string;
  swatch: string;
  settings: Story3DWeatherSettings;
}

export interface WeatherLightingSnapshot {
  sunAzimuthDeg: number;
  sunElevationDeg: number;
  sunIntensity: number;
  fogDensity: number;
  rimIntensity: number;
  warmth: number;
}

export type WeatherLightingPresetKey =
  | "default"
  | "golden_dawn"
  | "high_noon"
  | "dramatic_dusk"
  | "moonlit_mist";

export type WeatherBeatActionKey =
  | "idle"
  | "wave"
  | "bow"
  | "dance"
  | "talk"
  | "cheer_hop"
  | "slow_turn_glow"
  | "hug_knees_rain";

export interface WeatherBeatCue {
  id: string;
  labelKm: string;
  shortLabelKm: string;
  /** Movement & animation pacing multiplier (0.65..1.2) */
  strideRate: number;
  /** Breathing cycle frequency multiplier (0.75..1.2) */
  breathRate: number;
  /** Pause / beat hold multiplier (0.85..1.55) */
  pauseFactor: number;
  /** Gesture energy multiplier (0.6..1.25) */
  gestureEnergy: number;
  /** Subtle ambient head sway amplitude in radians */
  headSwayAmp: number;
  /** Suggested Story3DAction matched to the beat cue */
  suggestedAction: WeatherBeatActionKey;
  /** English prompt description for this rhythm/beat cue */
  promptPhraseEn: string;
}

export interface WeatherMoodLinkSpec {
  weather: WeatherEnum;
  presetId: Story3DWeatherPresetId;
  enumLabelEn: string;
  labelKm: string;
  swatch: string;
  lightingPresetId: WeatherLightingPresetKey;
  lightingLabelKm: string;
  lightingSwatch: string;
  lightingSettings: WeatherLightingSnapshot;
  /** Subtle fog density additive shift when linked (keeps scene grounded) */
  fogTintShift: number;
  /** Ordered Emotion Bias list (index 0 is primary bias) */
  emotionBias: readonly DollEmotion[];
  emotionBiasLabelKm: string;
  beatCue: WeatherBeatCue;
  /** Base weather toggle preset applied when choosing this pipeline row */
  weatherSettings: Story3DWeatherSettings;
}

export interface WeatherBeatCueFrame {
  breathScale: number;
  headSwayX: number;
  headSwayZ: number;
  pacingRate: number;
  gestureEnergy: number;
}

export interface WeatherParticleBudgets {
  rainStreaks: number;
  rainSplashes: number;
  petals: number;
  fireflies: number;
}

export const DEFAULT_STORY3D_WEATHER: Story3DWeatherSettings = {
  rainEnabled: false,
  petalsEnabled: false,
  firefliesEnabled: false,
  intensity: 0.8,
  wind: 0.25,
};

export const STORY3D_WEATHER_PRESETS: readonly Story3DWeatherPreset[] = [
  {
    id: "none",
    weatherEnum: WeatherEnum.Clear,
    labelKm: "គ្មាន",
    swatch: "#64748b",
    settings: {
      rainEnabled: false,
      petalsEnabled: false,
      firefliesEnabled: false,
      intensity: 0.8,
      wind: 0.25,
    },
  },
  {
    id: "rain",
    weatherEnum: WeatherEnum.Rain,
    labelKm: "ភ្លៀងធ្លាក់",
    swatch: "#38bdf8",
    settings: {
      rainEnabled: true,
      petalsEnabled: false,
      firefliesEnabled: false,
      intensity: 0.95,
      wind: 0.3,
    },
  },
  {
    id: "petals",
    weatherEnum: WeatherEnum.Petals,
    labelKm: "ផ្កាសាគូរ៉ា",
    swatch: "#f472b6",
    settings: {
      rainEnabled: false,
      petalsEnabled: true,
      firefliesEnabled: false,
      intensity: 0.85,
      wind: 0.35,
    },
  },
  {
    id: "fireflies",
    weatherEnum: WeatherEnum.Fireflies,
    labelKm: "អំពិលអំពែក",
    swatch: "#fbbf24",
    settings: {
      rainEnabled: false,
      petalsEnabled: false,
      firefliesEnabled: true,
      intensity: 0.9,
      wind: 0.1,
    },
  },
  {
    id: "enchanted",
    weatherEnum: WeatherEnum.Enchanted,
    labelKm: "ផ្កា + អំពិល",
    swatch: "#fb923c",
    settings: {
      rainEnabled: false,
      petalsEnabled: true,
      firefliesEnabled: true,
      intensity: 0.9,
      wind: 0.22,
    },
  },
] as const;

export const WEATHER_ENUM_ORDER: readonly WeatherEnum[] = [
  WeatherEnum.Clear,
  WeatherEnum.Rain,
  WeatherEnum.Petals,
  WeatherEnum.Fireflies,
  WeatherEnum.Enchanted,
] as const;

export const WEATHER_MOOD_PIPELINE: Record<WeatherEnum, WeatherMoodLinkSpec> = {
  [WeatherEnum.Clear]: {
    weather: WeatherEnum.Clear,
    presetId: "none",
    enumLabelEn: "Clear",
    labelKm: "មេឃស្រឡះ",
    swatch: "#fde047",
    lightingPresetId: "high_noon",
    lightingLabelKm: "ថ្ងៃត្រង់",
    lightingSwatch: "#fde047",
    lightingSettings: {
      sunAzimuthDeg: 14,
      sunElevationDeg: 74,
      sunIntensity: 1.3,
      fogDensity: 0.014,
      rimIntensity: 0.78,
      warmth: 0.1,
    },
    fogTintShift: 0,
    emotionBias: ["joy_happy", "confident", "proud", "excited"],
    emotionBiasLabelKm: "រីករាយ · ទំនុកចិត្ត",
    beatCue: {
      id: "bright_upbeat",
      labelKm: "ជំហានរហ័ស & ដកដង្ហើមស្រស់ស្រាយ",
      shortLabelKm: "ចង្វាក់រហ័ស",
      strideRate: 1.08,
      breathRate: 1.05,
      pauseFactor: 0.9,
      gestureEnergy: 1.15,
      headSwayAmp: 0.028,
      suggestedAction: "wave",
      promptPhraseEn: "upbeat bright pacing, crisp confident posture, lively open gestures",
    },
    weatherSettings: {
      rainEnabled: false,
      petalsEnabled: false,
      firefliesEnabled: false,
      intensity: 0.8,
      wind: 0.25,
      linkMoodPipeline: true,
    },
  },
  [WeatherEnum.Rain]: {
    weather: WeatherEnum.Rain,
    presetId: "rain",
    enumLabelEn: "Rain",
    labelKm: "ភ្លៀងធ្លាក់",
    swatch: "#38bdf8",
    lightingPresetId: "moonlit_mist",
    lightingLabelKm: "រាត្រីអ័ព្ទ",
    lightingSwatch: "#38bdf8",
    lightingSettings: {
      sunAzimuthDeg: -38,
      sunElevationDeg: 32,
      sunIntensity: 0.72,
      fogDensity: 0.092,
      rimIntensity: 1.6,
      warmth: -0.78,
    },
    fogTintShift: 0.012,
    emotionBias: ["sad", "lonely", "nostalgic", "anxious_worried"],
    emotionBiasLabelKm: "សោកសៅ · នឹករលឹក",
    beatCue: {
      id: "rain_reflective",
      labelKm: "ជំហានយឺត បង្អង់ដង្ហើម & មើលភ្លៀង",
      shortLabelKm: "យឺត & បង្អង់",
      strideRate: 0.72,
      breathRate: 0.82,
      pauseFactor: 1.45,
      gestureEnergy: 0.65,
      headSwayAmp: 0.052,
      suggestedAction: "hug_knees_rain",
      promptPhraseEn: "slow contemplative pacing, gentle sighing breaths, quiet reflective pauses",
    },
    weatherSettings: {
      rainEnabled: true,
      petalsEnabled: false,
      firefliesEnabled: false,
      intensity: 0.95,
      wind: 0.3,
      linkMoodPipeline: true,
    },
  },
  [WeatherEnum.Petals]: {
    weather: WeatherEnum.Petals,
    presetId: "petals",
    enumLabelEn: "Petals",
    labelKm: "ផ្កាសាគូរ៉ា",
    swatch: "#f472b6",
    lightingPresetId: "golden_dawn",
    lightingLabelKm: "ព្រឹកមាស",
    lightingSwatch: "#fbbf24",
    lightingSettings: {
      sunAzimuthDeg: 26,
      sunElevationDeg: 16,
      sunIntensity: 1.35,
      fogDensity: 0.056,
      rimIntensity: 1.3,
      warmth: 0.58,
    },
    fogTintShift: 0.004,
    emotionBias: ["loving_affectionate", "calm_peaceful", "hopeful", "shy_bashful"],
    emotionBiasLabelKm: "កក់ក្ដៅ · ផ្អែមល្ហែម",
    beatCue: {
      id: "petal_sway",
      labelKm: "យោលខ្លួនស្រទន់ ងើយមើលផ្កាហោះ",
      shortLabelKm: "យោលស្រទន់",
      strideRate: 0.86,
      breathRate: 0.92,
      pauseFactor: 1.18,
      gestureEnergy: 0.85,
      headSwayAmp: 0.064,
      suggestedAction: "bow",
      promptPhraseEn: "gentle swaying rhythm, soft dreamy glances, graceful unhurried gestures",
    },
    weatherSettings: {
      rainEnabled: false,
      petalsEnabled: true,
      firefliesEnabled: false,
      intensity: 0.85,
      wind: 0.35,
      linkMoodPipeline: true,
    },
  },
  [WeatherEnum.Fireflies]: {
    weather: WeatherEnum.Fireflies,
    presetId: "fireflies",
    enumLabelEn: "Fireflies",
    labelKm: "អំពិលអំពែក",
    swatch: "#fbbf24",
    lightingPresetId: "dramatic_dusk",
    lightingLabelKm: "ល្ងាចអ័ព្ទ",
    lightingSwatch: "#fb7185",
    lightingSettings: {
      sunAzimuthDeg: -68,
      sunElevationDeg: 14,
      sunIntensity: 1.25,
      fogDensity: 0.082,
      rimIntensity: 1.65,
      warmth: 0.45,
    },
    fogTintShift: 0.008,
    emotionBias: ["curious", "nostalgic", "surprised", "calm_peaceful"],
    emotionBiasLabelKm: "ងឿងឆ្ងល់ · អស្ចារ្យ",
    beatCue: {
      id: "firefly_wonder",
      labelKm: "ងាកមើលពន្លឺ & បង្អង់ភ្ញាក់ផ្អើល",
      shortLabelKm: "ងាកមើលពន្លឺ",
      strideRate: 0.78,
      breathRate: 0.88,
      pauseFactor: 1.32,
      gestureEnergy: 0.78,
      headSwayAmp: 0.072,
      suggestedAction: "slow_turn_glow",
      promptPhraseEn: "hushed wonder pacing, slow curious head turns, lingering beats tracking glowing fireflies",
    },
    weatherSettings: {
      rainEnabled: false,
      petalsEnabled: false,
      firefliesEnabled: true,
      intensity: 0.9,
      wind: 0.1,
      linkMoodPipeline: true,
    },
  },
  [WeatherEnum.Enchanted]: {
    weather: WeatherEnum.Enchanted,
    presetId: "enchanted",
    enumLabelEn: "Enchanted",
    labelKm: "ផ្កា + អំពិល",
    swatch: "#fb923c",
    lightingPresetId: "golden_dawn",
    lightingLabelKm: "ព្រឹកមាស",
    lightingSwatch: "#fb923c",
    lightingSettings: {
      sunAzimuthDeg: 28,
      sunElevationDeg: 18,
      sunIntensity: 1.38,
      fogDensity: 0.064,
      rimIntensity: 1.72,
      warmth: 0.62,
    },
    fogTintShift: 0.006,
    emotionBias: ["hopeful", "grateful", "loving_affectionate", "excited"],
    emotionBiasLabelKm: "វេទមន្ត · ក្តីសង្ឃឹម",
    beatCue: {
      id: "enchanted_lilt",
      labelKm: "រាំយោលវេទមន្ត & ញញឹមកក់ក្ដៅ",
      shortLabelKm: "រាំយោលវេទមន្ត",
      strideRate: 0.92,
      breathRate: 0.95,
      pauseFactor: 1.12,
      gestureEnergy: 1.05,
      headSwayAmp: 0.078,
      suggestedAction: "dance",
      promptPhraseEn: "lyrical enchanting rhythm, gentle buoyant sway, luminous wonder beats",
    },
    weatherSettings: {
      rainEnabled: false,
      petalsEnabled: true,
      firefliesEnabled: true,
      intensity: 0.9,
      wind: 0.22,
      linkMoodPipeline: true,
    },
  },
};

export const WEATHER_MAX_COUNTS = {
  rainStreaks: 520,
  rainStreaksSoftware: 260,
  rainSplashes: 48,
  rainSplashesSoftware: 24,
  petals: 180,
  petalsSoftware: 96,
  fireflies: 96,
  firefliesSoftware: 56,
} as const;

function clampFinite(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}

export function normalizeStageWeather(
  raw?: Partial<Story3DWeatherSettings> | null
): Story3DWeatherSettings {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_STORY3D_WEATHER };
  }
  const base: Story3DWeatherSettings = {
    rainEnabled: Boolean(raw.rainEnabled),
    petalsEnabled: Boolean(raw.petalsEnabled),
    firefliesEnabled: Boolean(raw.firefliesEnabled),
    intensity: Number(clampFinite(raw.intensity, 0.1, 1.5, DEFAULT_STORY3D_WEATHER.intensity).toFixed(2)),
    wind: Number(clampFinite(raw.wind, -1, 1, DEFAULT_STORY3D_WEATHER.wind).toFixed(2)),
  };
  if (typeof raw.linkMoodPipeline === "boolean") {
    base.linkMoodPipeline = raw.linkMoodPipeline;
  }
  return base;
}

export function isWeatherActive(raw?: Partial<Story3DWeatherSettings> | null): boolean {
  if (!raw || typeof raw !== "object") return false;
  return Boolean(raw.rainEnabled || raw.petalsEnabled || raw.firefliesEnabled);
}

export function isWeatherMoodLinkEnabled(raw?: Partial<Story3DWeatherSettings> | null): boolean {
  return Boolean(raw && typeof raw === "object" && raw.linkMoodPipeline === true);
}

export function resolveWeatherEnum(raw?: Partial<Story3DWeatherSettings> | null): WeatherEnum {
  const s = normalizeStageWeather(raw);
  if (s.rainEnabled) return WeatherEnum.Rain;
  if (s.petalsEnabled && s.firefliesEnabled) return WeatherEnum.Enchanted;
  if (s.petalsEnabled) return WeatherEnum.Petals;
  if (s.firefliesEnabled) return WeatherEnum.Fireflies;
  return WeatherEnum.Clear;
}

export function resolveWeatherMoodLink(
  raw?: Partial<Story3DWeatherSettings> | null
): WeatherMoodLinkSpec {
  return WEATHER_MOOD_PIPELINE[resolveWeatherEnum(raw)];
}

export function resolveActiveWeatherPresetId(
  settings: Story3DWeatherSettings
): Story3DWeatherPresetId | null {
  for (const preset of STORY3D_WEATHER_PRESETS) {
    if (
      preset.settings.rainEnabled === settings.rainEnabled &&
      preset.settings.petalsEnabled === settings.petalsEnabled &&
      preset.settings.firefliesEnabled === settings.firefliesEnabled
    ) {
      return preset.id;
    }
  }
  return null;
}

export function computeWeatherBeatCueAtTime(
  raw: Partial<Story3DWeatherSettings> | null | undefined,
  timeSec: number,
  phaseOffset = 0
): WeatherBeatCueFrame {
  const s = normalizeStageWeather(raw);
  const spec = resolveWeatherMoodLink(s);
  if (!s.linkMoodPipeline && !isWeatherActive(s)) {
    return {
      breathScale: 0,
      headSwayX: 0,
      headSwayZ: 0,
      pacingRate: 1,
      gestureEnergy: 1,
    };
  }
  // Full strength when explicitly linked, gentle atmospheric hint otherwise
  const strength = s.linkMoodPipeline ? Math.min(1.15, 0.72 + s.intensity * 0.28) : 0.35;
  const bc = spec.beatCue;
  const t = Number.isFinite(timeSec) ? timeSec : 0;
  const ph = Number.isFinite(phaseOffset) ? phaseOffset : 0;
  const breathCycle = Math.sin(t * 2.15 * bc.breathRate + ph);
  const swayCycle = Math.sin(t * 1.1 * bc.strideRate + ph * 1.37);
  const pitchCycle = Math.cos(t * 0.78 * bc.breathRate + ph * 0.85);
  return {
    breathScale: breathCycle * 0.022 * strength,
    headSwayX: pitchCycle * bc.headSwayAmp * 0.65 * strength,
    headSwayZ: swayCycle * bc.headSwayAmp * strength,
    pacingRate: 1 + (bc.strideRate - 1) * strength,
    gestureEnergy: 1 + (bc.gestureEnergy - 1) * strength,
  };
}

export function computeWeatherParticleBudgets(
  raw: Story3DWeatherSettings,
  isSoftwareGl = false
): WeatherParticleBudgets {
  const s = normalizeStageWeather(raw);
  const ratio = Math.max(0.1, Math.min(1, s.intensity / 1.5));

  const maxRain = isSoftwareGl ? WEATHER_MAX_COUNTS.rainStreaksSoftware : WEATHER_MAX_COUNTS.rainStreaks;
  const maxSplash = isSoftwareGl ? WEATHER_MAX_COUNTS.rainSplashesSoftware : WEATHER_MAX_COUNTS.rainSplashes;
  const maxPetals = isSoftwareGl ? WEATHER_MAX_COUNTS.petalsSoftware : WEATHER_MAX_COUNTS.petals;
  const maxFireflies = isSoftwareGl ? WEATHER_MAX_COUNTS.firefliesSoftware : WEATHER_MAX_COUNTS.fireflies;

  return {
    rainStreaks: s.rainEnabled ? Math.max(24, Math.round(maxRain * ratio)) : 0,
    rainSplashes: s.rainEnabled ? Math.max(6, Math.round(maxSplash * ratio)) : 0,
    petals: s.petalsEnabled ? Math.max(14, Math.round(maxPetals * ratio)) : 0,
    fireflies: s.firefliesEnabled ? Math.max(10, Math.round(maxFireflies * ratio)) : 0,
  };
}

export function formatWeatherSummaryKm(raw?: Partial<Story3DWeatherSettings> | null): string {
  const s = normalizeStageWeather(raw);
  const labels: string[] = [];
  if (s.rainEnabled) labels.push("ភ្លៀង");
  if (s.petalsEnabled) labels.push("ផ្កាសាគូរ៉ា");
  if (s.firefliesEnabled) labels.push("អំពិលអំពែក");
  return labels.length > 0 ? labels.join(" + ") : "គ្មាន";
}

export function describeWeatherPromptEn(raw?: Partial<Story3DWeatherSettings> | null): string {
  const s = normalizeStageWeather(raw);
  if (!isWeatherActive(s)) return "";

  const effects: string[] = [];
  const strength = s.intensity >= 1.15 ? "heavy " : s.intensity <= 0.45 ? "light " : "gentle ";
  if (s.rainEnabled) effects.push(`${strength}falling rain with subtle ground splash ripples`);
  if (s.petalsEnabled) effects.push(`${strength}drifting pink cherry blossom petals tumbling in the air`);
  if (s.firefliesEnabled) effects.push("warm glowing golden fireflies floating and twinkling softly");

  const windAbs = Math.abs(s.wind);
  const windPhrase =
    windAbs >= 0.65
      ? s.wind > 0
        ? ", blown by a brisk breeze to the right"
        : ", blown by a brisk breeze to the left"
      : windAbs >= 0.25
      ? s.wind > 0
        ? ", drifting softly right on the breeze"
        : ", drifting softly left on the breeze"
      : "";

  return `weather effects: ${effects.join(", ")}${windPhrase}.`;
}

export function describeWeatherMoodPipelinePromptEn(
  raw?: Partial<Story3DWeatherSettings> | null
): string {
  const s = normalizeStageWeather(raw);
  if (!s.linkMoodPipeline) return "";
  const spec = resolveWeatherMoodLink(s);
  const emotionList = spec.emotionBias.slice(0, 3).join(", ");
  return `mood pipeline (${spec.enumLabelEn} -> ${spec.lightingPresetId}): emotion bias [${emotionList}], beat cue: ${spec.beatCue.promptPhraseEn}.`;
}

