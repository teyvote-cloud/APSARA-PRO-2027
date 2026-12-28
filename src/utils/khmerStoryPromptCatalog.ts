import type { DollEmotion } from "./roamingDollState.ts";
import type { Story3DBackgroundId } from "./story3dState.ts";

export type KhmerStoryPromptId =
  | "joyful_kite"
  | "serene_lotus"
  | "melancholic_rain"
  | "proud_angkor"
  | "tense_storm"
  | "fearful_forest"
  | "comedic_village"
  | "confident_music";

export const KHMER_STORY_PROMPT_IDS: readonly KhmerStoryPromptId[] = [
  "joyful_kite",
  "serene_lotus",
  "melancholic_rain",
  "proud_angkor",
  "tense_storm",
  "fearful_forest",
  "comedic_village",
  "confident_music",
] as const;

export interface KhmerStoryPromptMeta {
  id: KhmerStoryPromptId;
  moodKm: string;
  characterMotionKm: string;
  locationKm: string;
  promptEn: string;
  accentColor: string;
  suggestedBackgroundId: Story3DBackgroundId;
  suggestedEmotion: DollEmotion;
}

export const KHMER_STORY_PROMPT_CATALOG: Record<KhmerStoryPromptId, KhmerStoryPromptMeta> = {
  joyful_kite: {
    id: "joyful_kite",
    moodKm: "សប្បាយរីករាយ / រំភើប",
    characterMotionKm: "ក្មេងប្រុសខ្មែរ (ពាក់ក្រមា) រត់លេងខ្លែង ញញឹមរីករាយ",
    locationKm: "វាលស្រែពណ៌មាស ជួរដើមត្នោត ពេលល្ងាច",
    promptEn:
      "Cinematic 3D animation style, Pixar quality. A cheerful 10-year-old Cambodian boy with a traditional blue checkered krama scarf around his neck, running joyfully through a lush golden rice paddy field during harvest season, holding the string of a colorful traditional Khmer kite (Kleng Ek) flying high. Wide authentic smile, sparkling eyes, wind blowing his hair, authentic rural Khmer everyday clothing. Setting: Golden-hour sunlit Cambodian countryside, towering sugar palm trees (thnout), wooden stilt houses in background, flock of birds taking flight, warm natural sunlight, rich vibrant colors, smooth dynamic camera tracking shot, 3D animated movie style.",
    accentColor: "#facc15",
    suggestedBackgroundId: "rice_field",
    suggestedEmotion: "joy_happy",
  },
  serene_lotus: {
    id: "serene_lotus",
    moodKm: "ស្ងប់ស្ងាត់ / ជ្រះថ្លា",
    characterMotionKm: "ក្មេងស្រីខ្មែរ ឬយាយ-ចៅ អង្គុយសំពះ ឬសម្រាក",
    locationKm: "មាត់ទឹកបឹងឈូក ក្រោមដើមពោធិ៍/ដើមឈើធំ",
    promptEn:
      "Pixar-style 3D animated film still. A gentle Cambodian grandmother and her 7-year-old granddaughter wearing traditional modest Khmer shirts and sampot, sitting together on a wooden riverside deck overlooking a serene lotus pond. The young girl is gently touching a blooming pink lotus flower with a soft, peaceful, wonder-filled smile. Setting: Rural Cambodian village at peaceful morning dawn, misty lotus pond with blooming pink and white lotuses, distant wooden stilt houses, soft golden morning light, gentle rising mist, warm atmospheric haze, slow calm camera pan, touching emotional 3D animation.",
    accentColor: "#34d399",
    suggestedBackgroundId: "lotus_pond",
    suggestedEmotion: "shy_bashful",
  },
  melancholic_rain: {
    id: "melancholic_rain",
    moodKm: "សោកសៅ / នឹករលឹក",
    characterMotionKm: "យុវជន/កុមារ អង្គុយអោបជង្គង់ ឬមើលភ្លៀងធ្លាក់",
    locationKm: "មាត់បង្អួចផ្ទះឈើខ្មែរ ពេលមេឃភ្លៀង",
    promptEn:
      "Emotional 3D animated movie still, DreamWorks/Pixar style. A young Cambodian boy sitting on the wooden veranda of a traditional elevated stilt house, chin resting on his hand or hugging his knees, gazing sadly out into the heavy falling rain. Slumped shoulders, melancholic downcast eyes, subtle slow sigh, worn traditional krama draped over his shoulder. Setting: Rural Cambodia during monsoon season, pouring rain drenching banana trees and sugar palms, rain droplets dripping from thatched roof eaves, puddles on ground, cool moody desaturated blue-gray tones, cinematic slow tracking shot, emotional storytelling.",
    accentColor: "#60a5fa",
    suggestedBackgroundId: "khmer_village",
    suggestedEmotion: "sad",
  },
  proud_angkor: {
    id: "proud_angkor",
    moodKm: "អស្ចារ្យ / មោទនភាព",
    characterMotionKm: "ក្មេងស្រី/តួអង្គ ពាក់របាំ ឬឡើងលើទួលខ្ពស់",
    locationKm: "កំពូលប្រាសាទបុរាណ (អង្គរ) ពេលថ្ងៃរះ",
    promptEn:
      "Epic 3D animated movie scene, cinematic Pixar style. A young Cambodian girl in traditional training attire standing proudly atop an ancient mossy stone temple terrace overlooking the vast forest of Angkor. She strikes a graceful traditional Khmer Apsara dance posture with raised curved hand, head held high with a confident, proud, and awe-inspired expression. Setting: Golden sunrise over Angkor temple complex, ancient carved stone towers, sprawling jungle canopy with morning mist below, warm golden sunrays breaking through, cinematic drone-like camera reveal, heroic and majestic lighting.",
    accentColor: "#fb923c",
    suggestedBackgroundId: "angkor_courtyard",
    suggestedEmotion: "proud",
  },
  tense_storm: {
    id: "tense_storm",
    moodKm: "តានតឹង / កំហឹង",
    characterMotionKm: "ក្មេងប្រុស/យុវជន ជិះទូក ឬដើរកាត់ព្យុះ",
    locationKm: "ព្រៃលិចទឹក ឬទន្លេសាប ពេលមេឃខ្មៅងងឹត",
    promptEn:
      "Intense 3D animated movie still, Pixar/Disney style. A young Cambodian youth gripping an oar, rowing aggressively through a turbulent river, knitted brows, clenched jaw, intense determination and anger, rain and wind whipping his wet hair and traditional checkered krama. Setting: Stormy Tonle Sap flooded forest, choppy murky waters, dark ominous storm clouds rolling in, tangled mangrove roots, splashing waves, dramatic high-contrast moody lighting, heavy wind-blown rain, suspenseful dynamic camera angle.",
    accentColor: "#ef4444",
    suggestedBackgroundId: "mountain_waterfall",
    suggestedEmotion: "angry",
  },
  fearful_forest: {
    id: "fearful_forest",
    moodKm: "ភ័យខ្លាច / ប្រុងប្រយ័ត្ន",
    characterMotionKm: "ក្មេងប្រុស-ស្រី ដើរកាត់ព្រៃ",
    locationKm: "ព្រៃក្រាស់ជួរភ្នំក្រវាញ ពេលព្រលប់/យប់",
    promptEn:
      "Suspenseful 3D animated film scene, Pixar style. A Cambodian brother and sister (ages 9 and 12) cautiously walking through a dense, shadowy tropical rainforest. The boy holds a small bamboo torch, wide fearful eyes, clutching his sister's traditional krama, stepping carefully among twisted tree roots and glowing fireflies. Setting: Misty Cambodian Cardamom Mountains jungle at deep twilight, towering banyan trees, tangled vines, cool eerie blue-green moonlight filtering through canopy, gentle fog, nervous cautious expressions, dramatic low-angle cinematic shot.",
    accentColor: "#38bdf8",
    suggestedBackgroundId: "bamboo_moon",
    suggestedEmotion: "scared_fearful",
  },
  comedic_village: {
    id: "comedic_village",
    moodKm: "កំប្លែង / ញញើតញញើម",
    characterMotionKm: "ក្មេងប្រុសលួចដកផ្កាឈូក ឬដេញចាប់មាន់",
    locationKm: "ក្រោមផ្ទះឈើ ឬរបងភូមិ",
    promptEn:
      "Humorous 3D animated movie still, colorful Pixar style. A mischievous young Cambodian boy with an expressive funny face, tip-toeing clumsily with wide cheeky eyes as he tries to catch a startled rooster under a traditional wooden stilt house. A playful dog barking in the background. Setting: Sunny Cambodian village yard, dusty ground, wooden stilts, oxcart, banana plants, warm dappled afternoon sunlight, energetic comedic timing, exaggerated animated expressions, warm rustic palette.",
    accentColor: "#f472b6",
    suggestedBackgroundId: "khmer_village",
    suggestedEmotion: "surprised",
  },
  confident_music: {
    id: "confident_music",
    moodKm: "ស្ងប់ស្ងាត់ / ទំនុកចិត្ត",
    characterMotionKm: "យុវជនអង្គុយលេងឧបករណ៍ភ្លេង (រនាត/ចាប៉ី)",
    locationKm: "ក្រោមម្លប់ឈើក្បែរវាលស្រែ",
    promptEn:
      "Cinematic 3D animation still, Pixar-style. A young Cambodian man sitting cross-legged under a giant shady banyan tree, serenely playing a traditional Khmer Roneat (xylophone) or Chapei Dong Veng. Calm focused expression, gentle confident smile, eyes closed slightly in musical concentration, wearing a rustic traditional shirt with a krama wrapped around his waist. Setting: Rural Cambodian countryside in the late afternoon, golden light dappling through leaves, grazing water buffaloes in the background, sugar palm trees against a soft pastel sunset sky, peaceful poetic atmosphere.",
    accentColor: "#a78bfa",
    suggestedBackgroundId: "rice_field",
    suggestedEmotion: "proud",
  },
};

export function formatAllKhmerStoryPromptsText(): string {
  return KHMER_STORY_PROMPT_IDS.map((id, idx) => {
    const item = KHMER_STORY_PROMPT_CATALOG[id];
    return `${idx + 1}. ${item.moodKm}\n${item.characterMotionKm} · ${item.locationKm}\n${item.promptEn}`;
  }).join("\n\n");
}
