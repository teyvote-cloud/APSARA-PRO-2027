import {
  STORY3D_BACKGROUNDS,
  STORY3D_BACKGROUND_CATALOG,
  type Story3DBackgroundId,
} from "./story3dState.ts";

export type Story3DBackgroundCategoryId =
  | "kids_khmer_popup"
  | "kids_alphabet_play"
  | "khmer_heritage"
  | "khmer_school_lotus"
  | "khmer_village"
  | "mountains_water"
  | "deep_jungle_wildlife"
  | "khmer_asian_markets"
  | "world_modern_cities"
  | "studio_indoor";

export interface Story3DBackgroundCategoryMeta {
  id: Story3DBackgroundCategoryId;
  labelKm: string;
  shortLabelKm: string;
  descKm: string;
  accentHex: string;
  backgroundIds: readonly Story3DBackgroundId[];
}

/** ទីតាំងខ្លីសម្រាប់បង្ហាញលើកាតផ្ទៃខាងក្រោយឆាកនីមួយៗ */
export const STORY3D_BACKGROUND_LOCATION_KM: Record<Story3DBackgroundId, string> = {
  // 1. Kids Playground & Khmer Pond Pop-Up
  kids_playground_khmer_literacy_popup: "សួនកុមារ · ស្រះខ្មែរ",
  kids_playground_khmer_numbers_popup: "សួនកុមារ · ស្រះខ្មែរ",
  kids_playground_srah_popup: "សួនកុមារ · ស្រះខ្មែរ",
  kids_playground_khmer_pond_popup: "សួនកុមារ · ស្រះខ្មែរ",

  // 2. Kids Playground Alphabet & Wildlife
  kids_playground_az_popup: "សួនកុមារ · A-Z",
  kids_playground_alphabet_popup: "សួនកុមារ · ពន្លឺថ្ងៃ",
  kids_playground_khmer_alphabet: "សួនកុមារ · អក្សរ ក-អ",
  kids_playground_wildlife: "សួនកុមារ · ដងទន្លេ",

  // 3. Angkor, Palace & Pagoda Heritage
  angkor_courtyard: "សៀមរាប · ប្រាសាទអង្គរ",
  ancient_temple_river: "ប្រាសាទបុរាណ & ទឹកហូរសត្វព្រៃ",
  palace_sunset: "រាជធានី · ព្រះបរមរាជវាំង",
  khmer_pagoda_garden: "វត្តអារាមខ្មែរ",
  khmer_new_year_sangkran: "បុណ្យជាតិធំៗ · ចូលឆ្នាំខ្មែរ (៣ថ្ងៃ · ខែមេសា)",
  khmer_pchum_ben: "បុណ្យជាតិធំៗ · ភ្ជុំបិណ្ឌ (១៥ថ្ងៃ · ខែភទ្របទ)",
  khmer_bon_om_touk: "បុណ្យជាតិធំៗ · អុំទូក បណ្តែតប្រទីប (៣ថ្ងៃ · ខែកត្តិក)",
  khmer_meak_bochea: "បុណ្យជាតិធំៗ · មាឃបូជា (១៥ កើត ខែមាឃ)",
  khmer_visak_bochea: "បុណ្យជាតិធំៗ · វិសាខបូជា (១៥ កើត ខែពិសាខ)",
  khmer_chol_preah_vossa: "បុណ្យជាតិធំៗ · ចូលព្រះវស្សា (១ រោច ខែអាសាឍ)",
  khmer_chenh_preah_vossa: "បុណ្យជាតិធំៗ · ចេញព្រះវស្សា (១៥ កើត ខែអស្សុជ)",
  khmer_kathin_tean: "បុណ្យជាតិធំៗ · កឋិនទាន (១ រោច អស្សុជ – ១៥ កើត កត្តិក)",
  khmer_phka_prak_phnom_khsach_abhisek: "បុណ្យផ្កាប្រាក់ · ពូនភ្នំខ្សាច់ · អភិសេកព្រះពុទ្ធរូប",
  khmer_chrot_preah_nongkoal: "ព្រះរាជពិធីជាតិ · ខែពិសាខ · វាលព្រះមេរុ",
  khmer_bon_dar_lean: "បុណ្យភូមិ · បញ្ចប់ការប្រមូលផលស្រូវ",
  khmer_chinese_new_year: "ប្រតិទិនចន្ទគតិ · ខ្មែរកាត់ចិន & មហាជន",
  khmer_leang_neak_ta: "ជំនឿសហគមន៍ · បុណ្យឡើងអ្នកតា / បំបួសនាគ",
  khmer_sen_donta_housewarming: "ពិធីគ្រួសារខ្មែរ · សែនដូនតា / ឡើងផ្ទះ / កាត់សក់បង្កក់សិរី",

  // 4. School & Lotus Pond
  khmer_school_campus: "សាលារៀនខ្មែរ",
  khmer_classroom: "បន្ទប់រៀនខ្មែរ · តុអង្គុយរៀន",
  lotus_pond: "ស្រះឈូកខ្មែរ",

  // 5. Khmer Villages & Countryside
  khmer_village: "ភូមិផ្ទះឈើខ្មែរ",
  khmer_millionaire_mansion: "ផ្ទះមហាសេដ្ឋីបុរាណខ្មែរ",
  khmer_living_room: "បន្ទប់ទទួលភ្ញៀវ · សាឡុង & តុរៀន",
  khmer_lakeside_village: "ភូមិមាត់បឹងខ្មែរ",
  rainy_ancient_village: "ភូមិបុរាណ · មេឃភ្លៀង",
  rice_field: "ជនបទ · វាលស្រែខ្មែរ",

  // 6. Mountains, Waterfall & Misty Lakes
  mountain_waterfall: "ភ្នំ & ទឹកជ្រោះ",
  forest_mountains: "ព្រៃភ្នំអ័ព្ទ",
  misty_dawn_lake: "បឹងអ័ព្ទពេលព្រឹក",
  bamboo_moon: "ព្រៃឫស្សី · យប់ពេញបូណ៌មី",

  // 7. Deep Jungle & Wildlife River
  deep_jungle_wildlife: "ព្រៃជ្រៅ & សត្វព្រៃ",
  deep_jungle_village_lake: "ភូមិព្រៃជ្រៅ · បឹង",
  wildlife_river_courtyard: "ដងទន្លេ & ទីធ្លាសត្វព្រៃ",
  living_nature_sanctuary: "ព្រៃធម្មជាតិ & ទន្លេរស់រវើក",
  music_nature_festival: "ឆាកតន្ត្រីរាំលេង & ព្រៃធម្មជាតិទឹកហូរ",

  // 8. Khmer & Asian Market Streets
  khmer_market_street: "កម្ពុជា · ផ្សារខ្មែរ",
  chinese_market_street: "ចិន · ផ្លូវផ្សារចិន",
  korean_market_street: "កូរ៉េ · ផ្លូវផ្សារកូរ៉េ",
  asian_market_street: "អាស៊ី · ផ្លូវផ្សារអាស៊ី",

  // 9. European & Modern Highrise Cities
  european_market_street: "អឺរ៉ុប · ផ្លូវផ្សារអឺរ៉ុប",
  highrise_market_street: "ទីក្រុងទំនើប · អគារខ្ពស់ៗ",
  khmer_train_station: "ស្ថានីយ & ផ្លូវរថភ្លើងខ្មែរ",

  // 10. Studio Night
  studio_night: "ស្ទូឌីយោ · ពេលយប់",
};

/** ផ្នែកទាំង ១០ សម្រាប់បែងចែកផ្ទៃខាងក្រោយឆាក 3D ទាំង ៣០ ឲ្យច្បាស់លាស់ */
export const STORY3D_BACKGROUND_CATEGORIES: readonly Story3DBackgroundCategoryMeta[] = [
  {
    id: "kids_khmer_popup",
    labelKm: "១. សួនកុមារ · ស្រះខ្មែរ (លោតម្តង១)",
    shortLabelKm: "១. ស្រះលោត១",
    descKm: "ឆាកលោតកាត អក្សរសាស្ត្រខ្មែរ · លេខ ១-៩៩ · ស្រៈ ា-ោះ · ស្រះខ្មែរ",
    accentHex: "#f59e0b",
    backgroundIds: [
      "kids_playground_khmer_literacy_popup",
      "kids_playground_khmer_numbers_popup",
      "kids_playground_srah_popup",
      "kids_playground_khmer_pond_popup",
    ],
  },
  {
    id: "kids_alphabet_play",
    labelKm: "២. សួនកុមារ · អក្សរ & សត្វព្រៃ",
    shortLabelKm: "២. សួនកុមារ",
    descKm: "សួនកុមារពន្លឺថ្ងៃ អក្សរ A-Z · ក-អ និងសួនសត្វព្រៃដងទន្លេ",
    accentHex: "#fb923c",
    backgroundIds: [
      "kids_playground_az_popup",
      "kids_playground_alphabet_popup",
      "kids_playground_khmer_alphabet",
      "kids_playground_wildlife",
    ],
  },
  {
    id: "khmer_heritage",
    labelKm: "៣. ប្រាសាទ ព្រះរាជវាំង & បុណ្យជាតិ",
    shortLabelKm: "៣. បុណ្យជាតិ & ប្រាសាទ",
    descKm: "ចូលឆ្នាំថ្មីសង្ក្រាន្ត · ភ្ជុំបិណ្ឌ · បុណ្យអុំទូក · បុណ្យមាឃបូជា · បុណ្យវិសាខបូជា · បុណ្យចូលព្រះវស្សា · បុណ្យចេញព្រះវស្សា · បុណ្យកឋិនទាន · បុណ្យផ្កាប្រាក់/ពូនភ្នំខ្សាច់/អភិសេកព្រះពុទ្ធរូប · ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល · បុណ្យដារលាន · បុណ្យចូលឆ្នាំចិន · បុណ្យឡើងអ្នកតា/បំបួសនាគ · បុណ្យសែនដូនតា/ឡើងផ្ទះ/កាត់សក់បង្កក់សិរី · ប្រាសាទអង្គរ · ព្រះបរមរាជវាំង · វត្តអារាមខ្មែរ",
    accentHex: "#eab308",
    backgroundIds: [
      "khmer_new_year_sangkran",
      "khmer_pchum_ben",
      "khmer_bon_om_touk",
      "khmer_meak_bochea",
      "khmer_visak_bochea",
      "khmer_chol_preah_vossa",
      "khmer_chenh_preah_vossa",
      "khmer_kathin_tean",
      "khmer_phka_prak_phnom_khsach_abhisek",
      "khmer_chrot_preah_nongkoal",
      "khmer_bon_dar_lean",
      "khmer_chinese_new_year",
      "khmer_leang_neak_ta",
      "khmer_sen_donta_housewarming",
      "angkor_courtyard",
      "ancient_temple_river",
      "palace_sunset",
      "khmer_pagoda_garden",
    ],
  },
  {
    id: "khmer_school_lotus",
    labelKm: "៤. សាលារៀន & ស្រះឈូក",
    shortLabelKm: "៤. សាលា & ឈូក",
    descKm: "បរិវេណសាលារៀនខ្មែរ និងស្រះឈូកសុខសាន្ត",
    accentHex: "#ec4899",
    backgroundIds: ["khmer_school_campus", "khmer_classroom", "lotus_pond"],
  },
  {
    id: "khmer_village",
    labelKm: "៥. ភូមិស្រុក & ជនបទខ្មែរ",
    shortLabelKm: "៥. ភូមិ & ស្រែ",
    descKm: "ភូមិផ្ទះឈើ · ភូមិមាត់បឹង · ភូមិបុរាណភ្លៀង · វាលស្រែ",
    accentHex: "#10b981",
    backgroundIds: [
      "khmer_village",
      "khmer_millionaire_mansion",
      "khmer_living_room",
      "khmer_lakeside_village",
      "rainy_ancient_village",
      "rice_field",
    ],
  },
  {
    id: "mountains_water",
    labelKm: "៦. ភ្នំ ទឹកជ្រោះ & បឹងអ័ព្ទ",
    shortLabelKm: "៦. ភ្នំ & បឹង",
    descKm: "ទឹកជ្រោះ · ព្រៃភ្នំអ័ព្ទ · បឹងពេលព្រឹក · ព្រៃឫស្សីរាត្រី",
    accentHex: "#06b6d4",
    backgroundIds: [
      "mountain_waterfall",
      "forest_mountains",
      "misty_dawn_lake",
      "bamboo_moon",
    ],
  },
  {
    id: "deep_jungle_wildlife",
    labelKm: "៧. ព្រៃជ្រៅ & ដងទន្លេសត្វព្រៃ",
    shortLabelKm: "៧. ព្រៃសត្វ",
    descKm: "ព្រៃជ្រៅសត្វព្រៃ · ភូមិព្រៃជ្រៅមាត់បឹង · ដងទន្លេសត្វព្រៃ",
    accentHex: "#0ea5e9",
    backgroundIds: [
      "music_nature_festival",
      "living_nature_sanctuary",
      "deep_jungle_wildlife",
      "deep_jungle_village_lake",
      "wildlife_river_courtyard",
    ],
  },
  {
    id: "khmer_asian_markets",
    labelKm: "៨. ផ្សារខ្មែរ & ផ្សារអាស៊ី",
    shortLabelKm: "៨. ផ្សារអាស៊ី",
    descKm: "ផ្សារខ្មែរ · ចិន · កូរ៉េ · អាស៊ី",
    accentHex: "#f43f5e",
    backgroundIds: [
      "khmer_market_street",
      "chinese_market_street",
      "korean_market_street",
      "asian_market_street",
    ],
  },
  {
    id: "world_modern_cities",
    labelKm: "៩. ទីក្រុងអឺរ៉ុប & ទំនើប",
    shortLabelKm: "៩. ទីក្រុង",
    descKm: "ផ្លូវផ្សារអឺរ៉ុប និងទីក្រុងទំនើបអគារខ្ពស់ៗ",
    accentHex: "#6366f1",
    backgroundIds: [
      "european_market_street",
      "highrise_market_street",
      "khmer_train_station",
    ],
  },
  {
    id: "studio_indoor",
    labelKm: "១០. ស្ទូឌីយោ & ឆាករាត្រី",
    shortLabelKm: "១០. ស្ទូឌីយោ",
    descKm: "ឆាកស្ទូឌីយោភ្លើងរាត្រីសម្រាប់កិច្ចសន្ទនា ឬនិទានរឿង",
    accentHex: "#8b5cf6",
    backgroundIds: ["studio_night"],
  },
] as const;

export function getBackgroundCategory(
  bgId: Story3DBackgroundId
): Story3DBackgroundCategoryMeta {
  for (const cat of STORY3D_BACKGROUND_CATEGORIES) {
    if (cat.backgroundIds.includes(bgId)) return cat;
  }
  return STORY3D_BACKGROUND_CATEGORIES[0];
}

export function getBackgroundLocationKm(bgId: Story3DBackgroundId): string {
  return STORY3D_BACKGROUND_LOCATION_KM[bgId] ?? "";
}

export interface GroupedBackgroundSection {
  category: Story3DBackgroundCategoryMeta;
  backgroundIds: Story3DBackgroundId[];
}

export function filterAndGroupBackgrounds(
  categoryFilter: "all" | Story3DBackgroundCategoryId,
  searchQuery: string
): GroupedBackgroundSection[] {
  const q = searchQuery.trim().toLowerCase();
  const sections: GroupedBackgroundSection[] = [];

  for (const cat of STORY3D_BACKGROUND_CATEGORIES) {
    if (categoryFilter !== "all" && cat.id !== categoryFilter) continue;
    const matched = cat.backgroundIds.filter((bgId) => {
      if (!q) return true;
      const meta = STORY3D_BACKGROUND_CATALOG[bgId];
      const loc = STORY3D_BACKGROUND_LOCATION_KM[bgId] ?? "";
      return (
        meta.labelKm.toLowerCase().includes(q) ||
        meta.descKm.toLowerCase().includes(q) ||
        loc.toLowerCase().includes(q) ||
        cat.labelKm.toLowerCase().includes(q) ||
        bgId.toLowerCase().includes(q)
      );
    });
    if (matched.length > 0) {
      sections.push({ category: cat, backgroundIds: matched });
    }
  }

  return sections;
}

/** Convenience check used in tests to confirm every background ID is categorized exactly once */
export function getAllCategorizedBackgroundIds(): Story3DBackgroundId[] {
  return STORY3D_BACKGROUND_CATEGORIES.flatMap((c) => [...c.backgroundIds]);
}

export const TOTAL_STAGE_BACKGROUNDS_COUNT = STORY3D_BACKGROUNDS.length;
