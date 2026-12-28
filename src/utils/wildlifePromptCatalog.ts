import type { Story3DBackgroundId } from "./story3dState.ts";

export type WildlifeMoodId =
  | "peaceful"
  | "awe"
  | "playful"
  | "tense"
  | "alert"
  | "lonely"
  | "mysterious"
  | "tender";

export const WILDLIFE_MOOD_IDS: readonly WildlifeMoodId[] = [
  "peaceful",
  "awe",
  "playful",
  "tense",
  "alert",
  "lonely",
  "mysterious",
  "tender",
] as const;

export interface WildlifeMoodMeta {
  id: WildlifeMoodId;
  moodKm: string;
  animalMotionKm: string;
  settingLightingKm: string;
  promptEn: string;
  ambientSoundKm: string;
  ambientSoundEn: string;
  accentColor: string;
  suggestedBackgroundId: Story3DBackgroundId;
}

export interface WildlifePromptModifier {
  id: string;
  labelKm: string;
  tokenEn: string;
}

export const WILDLIFE_LENS_MODIFIERS: readonly WildlifePromptModifier[] = [
  { id: "telephoto", labelKm: "Telephoto", tokenEn: "telephoto lens" },
  { id: "shallow_dof", labelKm: "ព្រាលផ្ទៃក្រោយ", tokenEn: "shallow depth of field" },
  { id: "handheld_drift", labelKm: "កាមេរ៉ាកាន់ដៃ", tokenEn: "natural handheld drift" },
] as const;

export const WILDLIFE_MOTION_MODIFIERS: readonly WildlifePromptModifier[] = [
  { id: "swaying_grass", labelKm: "ស្មៅយោល", tokenEn: "swaying grass" },
  { id: "drifting_dust", labelKm: "ធូលីអណ្ដែត", tokenEn: "drifting dust motes" },
  { id: "rippling_water", labelKm: "ទឹករលក", tokenEn: "rippling water" },
  { id: "soft_rain", labelKm: "ភ្លៀងរលឹម", tokenEn: "soft falling rain" },
] as const;

export const WILDLIFE_CAMBODIA_LOCATIONS: readonly WildlifePromptModifier[] = [
  {
    id: "cardamom",
    labelKm: "ជួរភ្នំក្រវាញ",
    tokenEn: "Cambodian Cardamom Mountains rainforest",
  },
  {
    id: "tonle_sap",
    labelKm: "ទន្លេសាប",
    tokenEn: "Tonle Sap flooded forest",
  },
  {
    id: "koh_rong",
    labelKm: "កោះរ៉ុង",
    tokenEn: "Koh Rong coastal mangroves",
  },
] as const;

export interface WildlifePromptBuildOptions {
  lensIds?: readonly string[];
  motionIds?: readonly string[];
  cambodiaLocationId?: string | null;
  includeAmbientSound?: boolean;
}

export const WILDLIFE_MOOD_CATALOG: Record<WildlifeMoodId, WildlifeMoodMeta> = {
  peaceful: {
    id: "peaceful",
    moodKm: "ស្ងប់ស្ងាត់ / សន្តិភាព",
    animalMotionKm: "ក្តាន់ ឬដំរី ដើរយឺតៗ ផឹកទឹក",
    settingLightingKm: "វាលស្មៅ ឬមាត់បឹងពេលព្រឹកព្រលឹម មានអ័ព្ទ",
    promptEn:
      "A majestic elephant drinking calmly by a misty river at dawn, slow gentle ripples, soft golden morning sunlight filtering through tropical forest, peaceful serene atmosphere, 4K wildlife documentary style, smooth slow tracking shot",
    ambientSoundKm: "ទឹកហូរស្រាលៗ សំឡេងសត្វស្លាបពេលព្រឹក ខ្យល់បក់កាត់ព្រៃ",
    ambientSoundEn: "gentle river ripples, distant morning birdsong, soft breeze through tropical leaves",
    accentColor: "#34d399",
    suggestedBackgroundId: "lotus_pond",
  },
  awe: {
    id: "awe",
    moodKm: "អស្ចារ្យ / មោទនភាព",
    animalMotionKm: "ឥន្ទ្រី ឬសត្វស្លាបធំ កំពុងត្រដាងស្លាបហោះ",
    settingLightingKm: "កំពូលភ្នំ ឬជ្រលងថ្មខ្ពស់ ពេលថ្ងៃលិច",
    promptEn:
      "A golden eagle soaring majestically over rugged mountain peaks during sunset, dramatic golden hour rim lighting, vast clouds below, epic awe-inspiring mood, cinematic aerial drone shot, crisp 8K detail",
    ambientSoundKm: "ខ្យល់ភ្នំបក់ខ្លាំង សំឡេងឥន្ទ្រីបន្លឺពីលើមេឃ",
    ambientSoundEn: "sweeping high-altitude mountain wind, distant resonant eagle cry echoing over valleys",
    accentColor: "#fb923c",
    suggestedBackgroundId: "mountain_waterfall",
  },
  playful: {
    id: "playful",
    moodKm: "សប្បាយរីករាយ / រស់រវើក",
    animalMotionKm: "កូនឆ្មាព្រៃ កូនខ្លា ឬសត្វស្វា លេងប្រឡែងគ្នា",
    settingLightingKm: "វាលស្មៅបៃតង ឬលើមែកឈើមានពន្លឺថ្ងៃ",
    promptEn:
      "Two playful baby tiger cubs tumbling and wrestling playfully in lush green meadow, lively energetic motion, bright dappled afternoon sunlight, joyful heartwarming mood, shallow depth of field, handheld natural camera",
    ambientSoundKm: "សំឡេងកូនខ្លាគ្រហឹមលេង ស្មៅកក្រើក សត្វល្អិតស្រែក",
    ambientSoundEn: "soft playful cub chirps and light rustling grass, warm afternoon crickets",
    accentColor: "#facc15",
    suggestedBackgroundId: "rice_field",
  },
  tense: {
    id: "tense",
    moodKm: "តានតឹង / កំហឹង",
    animalMotionKm: "ខ្លាធំ ឬក្រពើ ត្រៀមខ្លួនបរបាញ់ សម្លឹងមុខច្បាស់",
    settingLightingKm: "ព្រៃក្រាស់ ឬទឹកល្អក់ មានស្រមោលងងឹត",
    promptEn:
      "A fierce Bengal tiger crouching low in dense tall grass, intense locked gaze, twitching tail, dramatic overcast lighting, deep contrast shadows, tense suspenseful atmosphere, telephoto close-up, slow creeping motion",
    ambientSoundKm: "ស្ងាត់ឈឹង ស្មៅប៉ះគ្នាស្រាលៗ សំឡេងគ្រហឹមទាប",
    ambientSoundEn: "hushed jungle silence, subtle dry grass brushing, low deep guttural tiger rumble",
    accentColor: "#ef4444",
    suggestedBackgroundId: "palace_sunset",
  },
  alert: {
    id: "alert",
    moodKm: "ភ័យខ្លាច / ប្រុងប្រយ័ត្ន",
    animalMotionKm: "ឈ្លូស ឬទន្សាយព្រៃ ផ្ទៀងត្រចៀក រត់គេច",
    settingLightingKm: "ព្រៃអ័ព្ទពេលល្ងាច ឬយប់ងងឹត",
    promptEn:
      "A startled wild deer freezing with ears perked up, then darting swiftly through a foggy twilight forest, cool blue ambient light, drifting mist, nervous fast-paced reaction, cinematic tracking motion",
    ambientSoundKm: "មែកឈើបាក់ស្រួយ សំឡេងជើងរត់លើស្លឹកស្ងួត",
    ambientSoundEn: "sudden snapping twig, rapid hoofbeats over dry forest leaves, uneasy twilight hush",
    accentColor: "#38bdf8",
    suggestedBackgroundId: "bamboo_moon",
  },
  lonely: {
    id: "lonely",
    moodKm: "ឯកោ / សោកសៅ",
    animalMotionKm: "ឆ្កែចចក ឬខ្លាឃ្មុំ អង្គុយ ឬដើរតែម្នាក់ឯង",
    settingLightingKm: "ឆ្នេរសមុទ្រស្ងាត់ ឬព្រៃភ្លៀង",
    promptEn:
      "A lone wolf standing silently under light rain on a misty rocky ridge, lowered head, cool desaturated blue-gray tones, soft rain droplets, melancholic lonely atmosphere, wide static cinematic frame",
    ambientSoundKm: "ភ្លៀងរលឹមស្រិចៗ ខ្យល់ត្រជាក់បក់ល្វើយៗ",
    ambientSoundEn: "soft steady drizzle on stone, hollow cold wind, faint distant thunder",
    accentColor: "#60a5fa",
    suggestedBackgroundId: "studio_night",
  },
  mysterious: {
    id: "mysterious",
    moodKm: "អាថ៌កំបាំង / ស្រទំ",
    animalMotionKm: "ទីទុយ ឬពស់ ងាកក្បាលយឺតៗ ភ្នែកភ្លឺ",
    settingLightingKm: "ដើមឈើចាស់ពេលយប់ ពន្លឺព្រះច័ន្ទ",
    promptEn:
      "A wise owl perched on a mossy ancient branch at night, slowly turning its head with glowing amber eyes, soft silver moonlight beaming through dark canopy, mysterious enchanting mood, crisp macro wildlife shot",
    ambientSoundKm: "សំឡេងទីទុយយំរាត្រី ចង្រិត និងស្លឹកឈើយោលយឺតៗ",
    ambientSoundEn: "soft low owl hoot, shimmering nocturnal crickets, subtle creaking old branches",
    accentColor: "#a78bfa",
    suggestedBackgroundId: "bamboo_moon",
  },
  tender: {
    id: "tender",
    moodKm: "ទន់ភ្លន់ / ក្តីស្រឡាញ់",
    animalMotionKm: "មេបក្សីបញ្ចុកចំណីកូន ឬដំរីយកប្រមោយអង្អែលកូន",
    settingLightingKm: "សំបុកលើដើមឈើ ឬវាលស្មៅពន្លឺទន់",
    promptEn:
      "A mother bird gently feeding her chirping chicks inside a cozy twig nest, soft warm morning glow, gentle swaying leaves, tender loving atmosphere, intimate close-up, natural bokeh background",
    ambientSoundKm: "សំឡេងកូនបក្សីស្រែកតូចៗ ស្លឹកឈើរសៀកៗពេលព្រឹក",
    ambientSoundEn: "tiny soft baby bird chirps, gentle morning breeze rustling nest leaves",
    accentColor: "#f472b6",
    suggestedBackgroundId: "khmer_village",
  },
};

export function buildEnhancedWildlifePrompt(
  id: WildlifeMoodId,
  options: WildlifePromptBuildOptions = {}
): string {
  const item = WILDLIFE_MOOD_CATALOG[id];
  const baseLower = item.promptEn.toLowerCase();
  const extras: string[] = [];

  if (options.cambodiaLocationId) {
    const loc = WILDLIFE_CAMBODIA_LOCATIONS.find((l) => l.id === options.cambodiaLocationId);
    if (loc && !baseLower.includes(loc.tokenEn.toLowerCase())) {
      extras.push(`set in ${loc.tokenEn}`);
    }
  }

  if (options.lensIds?.length) {
    for (const lid of options.lensIds) {
      const mod = WILDLIFE_LENS_MODIFIERS.find((m) => m.id === lid);
      if (mod && !baseLower.includes(mod.tokenEn.toLowerCase())) {
        extras.push(mod.tokenEn);
      }
    }
  }

  if (options.motionIds?.length) {
    for (const mid of options.motionIds) {
      const mod = WILDLIFE_MOTION_MODIFIERS.find((m) => m.id === mid);
      if (mod && !baseLower.includes(mod.tokenEn.toLowerCase())) {
        extras.push(mod.tokenEn);
      }
    }
  }

  let result = extras.length > 0 ? `${item.promptEn}, ${extras.join(", ")}` : item.promptEn;

  if (options.includeAmbientSound) {
    result = `${result}, ambient sound: ${item.ambientSoundEn}`;
  }

  return result;
}

export function formatAllWildlifePromptsText(options: WildlifePromptBuildOptions = {}): string {
  return WILDLIFE_MOOD_IDS.map((id, idx) => {
    const item = WILDLIFE_MOOD_CATALOG[id];
    const prompt = buildEnhancedWildlifePrompt(id, options);
    const soundLine = options.includeAmbientSound ? `\nSound: ${item.ambientSoundKm}` : "";
    return `${idx + 1}. ${item.moodKm}\n${item.animalMotionKm} · ${item.settingLightingKm}${soundLine}\n${prompt}`;
  }).join("\n\n");
}
