import {
  STORY3D_PROP_CATEGORY_META,
  STORY3D_SCENE_PROP_CATALOG,
  clampPropXZ,
  isValidStory3DScenePropType,
  normalizePropRotationDeg,
  type Story3DSceneProp,
  type Story3DScenePropCategory,
  type Story3DScenePropType,
} from "./story3dSceneProps.ts";
import {
  STORY3D_BACKGROUND_CATALOG,
  type Story3DBackgroundId,
  type Story3DProject,
  type Story3DScene,
} from "./story3dState.ts";
import { getStory3DCharacterMeta } from "./story3dWildlife.ts";

export type PropNeedPriority = "required" | "recommended" | "atmosphere";
export type PropPresenceStatus = "missing" | "present_prop" | "in_background";
export type AnalysisSourceMode = "local" | "ai_hybrid";

export interface ScenePropRecommendation {
  propType: Story3DScenePropType;
  category: Story3DScenePropCategory;
  nameKm: string;
  categoryLabelKm: string;
  priority: PropNeedPriority;
  status: PropPresenceStatus;
  reasonKm: string;
  evidenceText: string;
  score: number;
  source: "local" | "ai";
}

export interface ScenePropAnalysisResult {
  sceneId: string;
  sceneIndex: number;
  sceneTitleKm: string;
  backgroundId: Story3DBackgroundId;
  backgroundLabelKm: string;
  summaryKm: string;
  detectedThemesKm: string[];
  recommendations: ScenePropRecommendation[];
  missingCount: number;
  presentPropCount: number;
  inBackgroundCount: number;
  requiredMissingCount: number;
  sourceMode: AnalysisSourceMode;
}

export interface ProjectScenePropsAnalysis {
  scenes: ScenePropAnalysisResult[];
  totalMissingCount: number;
  totalRequiredMissingCount: number;
  scenesWithMissingCount: number;
}

export interface AiPropSuggestionInput {
  propType: string;
  priority?: string;
  reasonKm?: string;
  evidenceText?: string;
}

export interface AiScenePropAnalysisPayload {
  summaryKm?: string;
  detectedThemesKm?: string[];
  suggestions?: AiPropSuggestionInput[];
}

/**
 * Prop types already visibly depicted inside each built-in background stage.
 * We still allow users to add custom interactive versions, while clearly
 * distinguishing truly missing story objects from built-in scenery.
 */
export const BACKGROUND_INCLUDED_PROP_TYPES: Partial<
  Record<Story3DBackgroundId, readonly Story3DScenePropType[]>
> = {
  angkor_courtyard: ["house_angkor_stone", "plant_lantern", "tree_palm"],
  ancient_temple_river: ["tree_broadleaf", "plant_lotus", "plant_fern", "plant_rocks"],
  khmer_millionaire_mansion: ["tree_broadleaf", "plant_flower_bed", "plant_lantern", "pet_dog_golden"],
  khmer_classroom: ["dining_chair_wood", "shop_bookstore"],
  khmer_living_room: ["dining_chair_wood", "kitchen_teapot_set", "pet_cat_orange", "pet_goldfish_bowl"],
  khmer_train_station: ["dining_chair_wood", "plant_lantern", "tree_palm"],
  lotus_pond: ["plant_lotus", "bridge_wood", "plant_lantern"],
  palace_sunset: ["plant_lantern", "plant_flower_bed"],
  bamboo_moon: ["tree_bamboo", "plant_fern"],
  rice_field: ["plant_rice_patch", "house_khmer_stilt", "tree_palm"],
  khmer_village: ["house_khmer_stilt", "tree_palm", "tree_banana", "plant_bush"],
  mountain_waterfall: ["tree_palm", "plant_fern", "bridge_wood", "plant_rocks"],
  forest_mountains: ["tree_broadleaf", "tree_pine", "plant_fern"],
  rainy_ancient_village: ["house_khmer_stilt", "house_angkor_stone", "road_dirt", "tree_palm"],
  studio_night: [],
  misty_dawn_lake: ["plant_rocks", "plant_fern", "tree_broadleaf"],
  chinese_market_street: ["house_chinese_courtyard", "shop_cafe", "shop_ramen", "plant_lantern"],
  khmer_market_street: ["house_khmer_stilt", "shop_khmer_stall", "shop_cafe", "tree_palm"],
  korean_market_street: ["shop_cafe", "tree_sakura", "plant_lantern"],
  european_market_street: ["shop_cafe", "road_cobble", "plant_flower_bed"],
  asian_market_street: ["shop_cafe", "shop_khmer_stall", "tree_bamboo", "plant_lotus"],
  highrise_market_street: ["road_asphalt", "shop_cafe", "plant_lantern"],
  khmer_lakeside_village: ["house_khmer_stilt", "tree_broadleaf", "tree_palm", "plant_rice_patch"],
  khmer_school_campus: ["plant_flower_bed", "tree_broadleaf", "tree_palm"],
  khmer_pagoda_garden: ["plant_flower_bed", "tree_broadleaf", "plant_lantern"],
  deep_jungle_wildlife: ["tree_broadleaf", "plant_fern", "plant_lotus", "plant_rocks"],
  deep_jungle_village_lake: [
    "tree_broadleaf",
    "plant_fern",
    "house_khmer_stilt",
    "fence_bamboo",
    "road_dirt",
    "tree_palm",
  ],
  wildlife_river_courtyard: [
    "tree_broadleaf",
    "tree_palm",
    "bridge_wood",
    "plant_lotus",
    "plant_rocks",
  ],
  kids_playground_wildlife: [
    "tree_broadleaf",
    "tree_palm",
    "bridge_wood",
    "plant_lotus",
    "plant_flower_bed",
  ],
  kids_playground_khmer_alphabet: [
    "tree_broadleaf",
    "tree_palm",
    "bridge_wood",
    "plant_lotus",
    "plant_flower_bed",
  ],
  kids_playground_alphabet_popup: [
    "tree_broadleaf",
    "plant_flower_bed",
    "plant_bush",
  ],
  kids_playground_khmer_pond_popup: [
    "tree_broadleaf",
    "tree_palm",
    "bridge_wood",
    "plant_lotus",
    "plant_flower_bed",
    "plant_bush",
  ],
  kids_playground_srah_popup: [
    "tree_broadleaf",
    "tree_palm",
    "bridge_wood",
    "plant_lotus",
    "plant_flower_bed",
    "plant_bush",
  ],
  kids_playground_khmer_numbers_popup: [
    "tree_broadleaf",
    "tree_palm",
    "bridge_wood",
    "plant_lotus",
    "plant_flower_bed",
    "plant_bush",
  ],
  kids_playground_khmer_literacy_popup: [
    "tree_broadleaf",
    "tree_palm",
    "bridge_wood",
    "plant_lotus",
    "plant_flower_bed",
    "plant_bush",
  ],
  kids_playground_az_popup: [
    "tree_broadleaf",
    "tree_palm",
    "bridge_wood",
    "plant_lotus",
    "plant_flower_bed",
    "plant_bush",
  ],
  living_nature_sanctuary: [
    "tree_broadleaf",
    "tree_palm",
    "tree_bamboo",
    "tree_banana",
    "tree_pine",
    "tree_sakura",
    "bridge_wood",
    "plant_lotus",
    "plant_fern",
    "plant_rocks",
    "plant_flower_bed",
    "plant_bush",
  ],
  music_nature_festival: [
    "tree_broadleaf",
    "tree_palm",
    "tree_bamboo",
    "tree_banana",
    "tree_pine",
    "tree_sakura",
    "bridge_wood",
    "plant_lotus",
    "plant_fern",
    "plant_rocks",
    "plant_flower_bed",
    "plant_bush",
  ],
  khmer_new_year_sangkran: [
    "tree_palm",
    "tree_broadleaf",
    "tree_banana",
    "plant_lotus",
    "plant_flower_bed",
    "plant_bush",
  ],
  khmer_pchum_ben: [
    "tree_broadleaf",
    "tree_palm",
    "plant_lotus",
    "plant_flower_bed",
    "plant_bush",
  ],
  khmer_bon_om_touk: [
    "tree_palm",
    "plant_lotus",
    "khmer_music_skor_thom",
  ],
  khmer_meak_bochea: [
    "tree_broadleaf",
    "plant_lotus",
    "plant_flower_bed",
  ],
  khmer_visak_bochea: [
    "tree_broadleaf",
    "plant_lotus",
    "plant_flower_bed",
  ],
  khmer_chol_preah_vossa: [
    "tree_broadleaf",
    "plant_lotus",
    "plant_bush",
  ],
  khmer_chenh_preah_vossa: [
    "tree_broadleaf",
    "plant_lotus",
    "plant_flower_bed",
  ],
  khmer_kathin_tean: [
    "tree_broadleaf",
    "plant_lotus",
    "plant_flower_bed",
  ],
  khmer_phka_prak_phnom_khsach_abhisek: [
    "tree_broadleaf",
    "plant_lotus",
    "plant_flower_bed",
  ],
  khmer_chrot_preah_nongkoal: [
    "tree_broadleaf",
    "plant_lotus",
    "plant_flower_bed",
  ],
  khmer_bon_dar_lean: [
    "tree_broadleaf",
    "plant_lotus",
    "plant_flower_bed",
  ],
  khmer_chinese_new_year: [
    "tree_broadleaf",
    "plant_lotus",
    "plant_flower_bed",
  ],
  khmer_leang_neak_ta: [
    "tree_broadleaf",
    "plant_lotus",
    "plant_flower_bed",
  ],
  khmer_sen_donta_housewarming: [
    "tree_broadleaf",
    "plant_lotus",
    "plant_flower_bed",
  ],
};

interface SemanticPropRule {
  id: string;
  themeKm?: string;
  pattern: RegExp;
  props: ReadonlyArray<{
    propType: Story3DScenePropType;
    priority: PropNeedPriority;
    reasonKm: string;
    weight: number;
  }>;
}

const SEMANTIC_PROP_RULES: readonly SemanticPropRule[] = [
  // === Traditional & Modern Houses ===
  {
    id: "house_khmer_stilt",
    themeKm: "ផ្ទះឈើខ្មែរ",
    pattern: /(ផ្ទះឈើ|ផ្ទះខ្មែរ|ផ្ទះលើជើង|រានហាល|មុខផ្ទះ|កាំជណ្ដើរ|ជណ្តើរ|stilt house|khmer house|porch|veranda)/iu,
    props: [
      { propType: "house_khmer_stilt", priority: "required", reasonKm: "សាច់រឿងនិយាយអំពីផ្ទះឈើខ្មែរ ឬរានហាលមុខផ្ទះ", weight: 95 },
      { propType: "kitchen_water_jar", priority: "atmosphere", reasonKm: "ពាងទឹកក្បែរផ្ទះខ្មែរជួយបង្កើនបរិយាកាសភូមិពិតៗ", weight: 58 },
    ],
  },
  {
    id: "house_roong_doeung",
    themeKm: "ផ្ទះរោងដោល",
    pattern: /(រោងដោល|roong doeung)/iu,
    props: [
      { propType: "house_khmer_roong_doeung", priority: "required", reasonKm: "ឈុតនេះរៀបរាប់ពីផ្ទះរោងដោលខ្មែរ", weight: 98 },
    ],
  },
  {
    id: "house_kantaing",
    themeKm: "ផ្ទះកន្តាំង",
    pattern: /(កន្ដាំង|កន្តាំង|kantaing)/iu,
    props: [
      { propType: "house_khmer_kantaing", priority: "required", reasonKm: "ឈុតនេះរៀបរាប់ពីផ្ទះកន្តាំងខ្មែរ", weight: 98 },
    ],
  },
  {
    id: "house_angkor",
    themeKm: "ប្រាសាទ & ផ្ទះបុរាណ",
    pattern: /(ប្រាសាទ|អង្គរ|ថ្មបុរាណ|angkor|sandstone|temple)/iu,
    props: [
      { propType: "house_angkor_stone", priority: "required", reasonKm: "សាច់រឿងកើតឡើងនៅប្រាសាទ ឬស្ថាបត្យកម្មថ្មអង្គរ", weight: 92 },
      { propType: "plant_lantern", priority: "recommended", reasonKm: "ចង្កៀងភ្លើងជួយបញ្ចេញបរិយាកាសបុរាណកក់ក្ដៅ", weight: 68 },
    ],
  },
  {
    id: "house_modern",
    themeKm: "ផ្ទះទំនើប & វីឡា",
    pattern: /(វីឡា|ផ្ទះទំនើប|ផ្ទះកញ្ចក់|ផ្ទះថ្ម|ផ្ទះល្វែង|villa|modern house|mansion|townhouse)/iu,
    props: [
      { propType: "house_luxury_villa", priority: "required", reasonKm: "សាច់រឿងបង្ហាញពីវីឡា ឬផ្ទះទំនើប", weight: 94 },
      { propType: "fence_modern_iron", priority: "recommended", reasonKm: "របងដែកទំនើបស៊ីគ្នានឹងរចនាប័ទ្មវីឡា", weight: 66 },
    ],
  },
  {
    id: "house_generic_home",
    themeKm: "សាច់រឿងនៅផ្ទះ",
    pattern: /(នៅផ្ទះ|មកផ្ទះ|ទៅផ្ទះ|ចូលផ្ទះ|ត្រឡប់មកផ្ទះ|ម្ចាស់ផ្ទះ|ទីធ្លាផ្ទះ|សួនមុខផ្ទះ|home|house|yard)/iu,
    props: [
      { propType: "house_khmer_stilt", priority: "recommended", reasonKm: "ឈុតនេះពាក់ព័ន្ធនឹងផ្ទះ — គួរមានផ្ទះជាផ្ទៃច្បាស់", weight: 78 },
      { propType: "fence_khmer_wood", priority: "atmosphere", reasonKm: "របងឈើជួយបែងចែកទីធ្លាផ្ទះឱ្យមានជីវិត", weight: 52 },
    ],
  },
  {
    id: "house_chinese_japanese",
    themeKm: "ផ្ទះចិន / ជប៉ុន",
    pattern: /(ផ្ទះចិន|ភូមិចិន|សួនចិន|chinese house|siheyuan|ផ្ទះជប៉ុន|japanese house|machiya)/iu,
    props: [
      { propType: "house_chinese_courtyard", priority: "recommended", reasonKm: "សាច់រឿងមានបរិយាកាសផ្ទះបុរាណចិន", weight: 82 },
      { propType: "house_japanese", priority: "atmosphere", reasonKm: "ជម្រើសផ្ទះជប៉ុនប្រសិនបើជាឈុតជប៉ុន", weight: 60 },
    ],
  },

  // === Fences & Gates ===
  {
    id: "fence_gate",
    themeKm: "របង & ខ្លោងទ្វារ",
    pattern: /(របង|ខ្លោងទ្វារ|ទ្វាររបង|ច្រកចូល|បើកទ្វារ|fence|gate|entrance arch)/iu,
    props: [
      { propType: "gate_khmer_arch", priority: "required", reasonKm: "ឈុតនេះនិយាយអំពីច្រកចូល ឬខ្លោងទ្វារផ្ទះ", weight: 90 },
      { propType: "fence_bamboo", priority: "recommended", reasonKm: "របងឫស្សីជួយកំណត់ព្រំដីឱ្យសមស្របតាមឈុត", weight: 72 },
    ],
  },
  {
    id: "garden_arch",
    themeKm: "ខ្លោងទ្វារផ្កាសួន",
    pattern: /(ខ្លោងទ្វារផ្កា|សួនផ្កា|garden arch|pergola)/iu,
    props: [
      { propType: "gate_garden_arch", priority: "recommended", reasonKm: "ខ្លោងទ្វារផ្កាធ្វើឱ្យសួនកាន់តែស្រស់ស្អាត", weight: 74 },
    ],
  },

  // === Roads & Bridges ===
  {
    id: "road_path",
    themeKm: "ផ្លូវដើរ / ធ្វើដំណើរ",
    pattern: /(ផ្លូវ|ដើរតាមផ្លូវ|ធ្វើដំណើរ|ផ្លូវលំ|ផ្លូវភូមិ|ផ្លូវកៅស៊ូ|road|street|path|walkway|crosswalk)/iu,
    props: [
      { propType: "road_dirt", priority: "recommended", reasonKm: "ឈុតនេះមានការធ្វើដំណើរ ឬដើរតាមផ្លូវ", weight: 80 },
      { propType: "plant_lantern", priority: "atmosphere", reasonKm: "ចង្កៀងតាមដងផ្លូវជួយបំភ្លឺផ្លូវដើរ", weight: 56 },
    ],
  },
  {
    id: "road_city",
    themeKm: "ផ្លូវទីក្រុង",
    pattern: /(ផ្លូវទីក្រុង|ផ្លូវជាតិ|ផ្លូវកៅស៊ូ|គំនូសឆ្លង|បើកឡាន|ជិះឡាន|asphalt|highway|crosswalk)/iu,
    props: [
      { propType: "road_asphalt", priority: "required", reasonKm: "ឈុតនេះនិយាយអំពីផ្លូវកៅស៊ូ ឬចរាចរណ៍ទីក្រុង", weight: 88 },
      { propType: "road_crosswalk", priority: "recommended", reasonKm: "គំនូសឆ្លងផ្លូវជួយឱ្យឆាកទីក្រុងមើលទៅប្រាកដនិយម", weight: 68 },
    ],
  },
  {
    id: "bridge",
    themeKm: "ស្ពាន & ឆ្លងទឹក",
    pattern: /(ស្ពាន|ឆ្លងស្ពាន|ឆ្លងទឹក|ស្ទឹង|ព្រែក|ទន្លេ|bridge|stream|river crossing)/iu,
    props: [
      { propType: "bridge_wood", priority: "required", reasonKm: "ឈុតនេះនិយាយពីការឆ្លងស្ពាន ឬទឹកស្ទឹង", weight: 92 },
    ],
  },

  // === Shops & Markets ===
  {
    id: "market_stall",
    themeKm: "ផ្សារ & លក់ដូរ",
    pattern: /(ផ្សារ|លក់ដូរ|ទិញឥវ៉ាន់|ទិញម្ហូប|តូបលក់|អ្នកលក់|ទិញ|លក់|market|stall|sell|buy|shopping)/iu,
    props: [
      { propType: "shop_khmer_stall", priority: "required", reasonKm: "សាច់រឿងពាក់ព័ន្ធនឹងការទិញលក់នៅផ្សារ", weight: 91 },
      { propType: "shop_fruit_market", priority: "recommended", reasonKm: "តូបផ្លែឈើបន្ថែមពណ៌ និងបរិយាកាសផ្សារខ្មែរ", weight: 74 },
    ],
  },
  {
    id: "coffee_cafe",
    themeKm: "កាហ្វេ & ជជែកគ្នា",
    pattern: /(កាហ្វេ|ហាងកាហ្វេ|ផឹកកាហ្វេ|ណាត់ជួប|coffee|cafe|espresso|latte)/iu,
    props: [
      { propType: "shop_cafe", priority: "required", reasonKm: "ឈុតនេះនិយាយពីហាងកាហ្វេ ឬការជួបផឹកកាហ្វេ", weight: 95 },
      { propType: "dining_set_cafe_bistro", priority: "required", reasonKm: "តុអង្គុយកាហ្វេស៊ីគ្នាសម្រាប់តួអង្គជជែកគ្នា", weight: 90 },
      { propType: "drink_iced_coffee", priority: "recommended", reasonKm: "កែវកាហ្វេទឹកកកបង្ហាញអត្ថន័យឈុតបានច្បាស់", weight: 82 },
    ],
  },
  {
    id: "tea_conversation",
    themeKm: "ផឹកតែ & សន្ទនា",
    pattern: /(ផឹកតែ|ចាក់តែ|ប៉ាន់តែ|តែក្ដៅ|តែគុជ|តែ|teapot|tea\b|boba|bubble tea)/iu,
    props: [
      { propType: "kitchen_teapot_set", priority: "required", reasonKm: "សាច់រឿងនិយាយអំពីការចាក់តែ ឬផឹកតែជជែកគ្នា", weight: 92 },
      { propType: "drink_hot_tea", priority: "recommended", reasonKm: "កែវតែក្ដៅសម្រាប់ទទួលភ្ញៀវ ឬតួអង្គសន្ទនា", weight: 80 },
      { propType: "dining_set_low_mat", priority: "recommended", reasonKm: "កន្ទេលអង្គុយផឹកតែបែបខ្មែរកក់ក្ដៅ", weight: 72 },
    ],
  },
  {
    id: "bakery",
    themeKm: "ហាងនំប៉័ង",
    pattern: /(នំប៉័ង|ហាងនំ|ដុតនំ|bakery|bread|pastry|cake)/iu,
    props: [
      { propType: "shop_bakery", priority: "required", reasonKm: "សាច់រឿងពាក់ព័ន្ធនឹងនំប៉័ង ឬហាងនំ", weight: 92 },
    ],
  },
  {
    id: "noodle_shop",
    themeKm: "ហាងគុយទាវ / មី",
    pattern: /(គុយទាវ|មី|រ៉ាម៉េន|ហាងមី|បបរ|noodle|ramen|kuy teav|soup shop)/iu,
    props: [
      { propType: "meal_kuy_teav", priority: "required", reasonKm: "ឈុតនេះនិយាយអំពីគុយទាវ ឬមីក្ដៅៗ", weight: 94 },
      { propType: "shop_ramen", priority: "recommended", reasonKm: "ហាងមីជាផ្ទៃសមស្របសម្រាប់ឈុតញ៉ាំគុយទាវ/មី", weight: 76 },
    ],
  },
  {
    id: "pharmacy_clinic",
    themeKm: "ឱសថស្ថាន & ថ្នាំ",
    pattern: /(ឱសថ|ទិញថ្នាំ|ថ្នាំពេទ្យ|ឈឺ|គ្រុន|pharmacy|medicine|drugstore)/iu,
    props: [
      { propType: "shop_pharmacy", priority: "required", reasonKm: "សាច់រឿងនិយាយអំពីថ្នាំ ឬឱសថស្ថាន", weight: 92 },
    ],
  },
  {
    id: "bookstore_school",
    themeKm: "សៀវភៅ & រៀនសូត្រ",
    pattern: /(សៀវភៅ|បណ្ណាគារ|ហាងសៀវភៅ|អានសៀវភៅ|កត់ត្រា|សរសេរ|រៀន|book|notebook|study|school)/iu,
    props: [
      { propType: "shop_bookstore", priority: "recommended", reasonKm: "ឈុតនេះពាក់ព័ន្ធនឹងសៀវភៅ ឬការសិក្សា", weight: 78 },
    ],
  },
  {
    id: "flower_shop",
    themeKm: "ផ្កា & ហាងផ្កា",
    pattern: /(ហាងផ្កា|ទិញផ្កា|បាច់ផ្កា|florist|flower shop|bouquet)/iu,
    props: [
      { propType: "shop_flower", priority: "required", reasonKm: "ឈុតនេះនិយាយពីការទិញ ឬលក់ផ្កា", weight: 90 },
    ],
  },
  {
    id: "clothing_shop",
    themeKm: "ហាងសំលៀកបំពាក់",
    pattern: /(សំលៀកបំពាក់|ទិញអាវ|សម្លៀកបំពាក់|ហាងខោអាវ|clothing|boutique|dress|shirt)/iu,
    props: [
      { propType: "shop_clothing", priority: "required", reasonKm: "សាច់រឿងពាក់ព័ន្ធនឹងសំលៀកបំពាក់", weight: 88 },
    ],
  },
  {
    id: "grocery_mart",
    themeKm: "ម៉ាត & ហាងគ្រឿងទេស",
    pattern: /(ម៉ាត|គ្រឿងទេស|ហាងចាប់ហួយ|minimart|grocery|convenience store)/iu,
    props: [
      { propType: "shop_grocery", priority: "required", reasonKm: "សាច់រឿងនិយាយអំពីម៉ាត ឬហាងគ្រឿងទេស", weight: 90 },
    ],
  },
  {
    id: "juice_boba_shop",
    themeKm: "ភេសជ្ជៈ & ទឹកផ្លែឈើ",
    pattern: /(ទឹកផ្លែឈើ|ទឹកក្រូច|ស្មូទី|ទឹកក្រឡុក|smoothie|orange juice|juice)/iu,
    props: [
      { propType: "drink_orange_juice", priority: "required", reasonKm: "ឈុតនេះនិយាយពីទឹកផ្លែឈើស្រស់", weight: 88 },
      { propType: "shop_juice_boba", priority: "recommended", reasonKm: "ហាងតែគុជ & ទឹកផ្លែឈើបន្ថែមភាពរស់រវើក", weight: 70 },
    ],
  },

  // === Cooking & Kitchen ===
  {
    id: "cooking_general",
    themeKm: "ចម្អិនអាហារ & ផ្ទះបាយ",
    pattern: /(ធ្វើម្ហូប|ដាំបាយ|ស្ល|ឆា|ចម្អិន|ផ្ទះបាយ|ចង្ក្រាន|ក្លិនផ្សែង|ផ្សែងចង្ក្រាន|ដួស|ម្ហូប|cook|kitchen|stove|simmer|boil|stir-?fry)/iu,
    props: [
      { propType: "kitchen_clay_stove", priority: "required", reasonKm: "សាច់រឿងមានសកម្មភាពចម្អិនម្ហូប ឬផ្សែងចង្ក្រាន", weight: 94 },
      { propType: "kitchen_pot_steam", priority: "required", reasonKm: "ឆ្នាំងសម្លក្ដៅៗមានចំហាយជួយបង្ហាញការធ្វើម្ហូប", weight: 90 },
      { propType: "kitchen_table", priority: "recommended", reasonKm: "តុឈើផ្ទះបាយសម្រាប់រៀបចំគ្រឿងផ្សំ", weight: 76 },
      { propType: "kitchen_chopping_board", priority: "recommended", reasonKm: "ជ្រុញ និងកាំបិតសម្រាប់ហាន់បន្លែ និងសាច់", weight: 72 },
      { propType: "kitchen_spice_basket", priority: "atmosphere", reasonKm: "កន្ត្រកគ្រឿងទេសជួយឱ្យផ្ទះបាយមើលទៅពេញលេញ", weight: 62 },
    ],
  },
  {
    id: "gas_stove_modern_kitchen",
    themeKm: "ផ្ទះបាយទំនើប",
    pattern: /(ចង្ក្រានហ្គាស|ទូរទឹកកក|អាងលាងចាន|ឆ្នាំងដាំបាយ|gas stove|fridge|refrigerator|sink|rice cooker)/iu,
    props: [
      { propType: "kitchen_stove", priority: "required", reasonKm: "ឈុតនេះនិយាយពីចង្ក្រានហ្គាស", weight: 92 },
      { propType: "kitchen_fridge", priority: "recommended", reasonKm: "ទូរទឹកកកសមស្របសម្រាប់ផ្ទះបាយទំនើប", weight: 76 },
      { propType: "kitchen_sink", priority: "atmosphere", reasonKm: "អាងលាងចានបំពេញសំណុំផ្ទះបាយ", weight: 64 },
    ],
  },
  {
    id: "bbq_grill",
    themeKm: "អាំងសាច់ & ពិធីជប់លៀង",
    pattern: /(អាំង|ជប់លៀង|bbq|grill|roast|barbecue|ចង្កាក់)/iu,
    props: [
      { propType: "kitchen_bbq_grill", priority: "required", reasonKm: "សាច់រឿងនិយាយអំពីការអាំងសាច់ ឬ BBQ", weight: 96 },
      { propType: "meat_skewer", priority: "recommended", reasonKm: "សាច់ចង្កាក់សមស្របសម្រាប់ចង្ក្រានអាំង", weight: 84 },
      { propType: "meat_pork_ribs", priority: "atmosphere", reasonKm: "ឆ្អឹងជំនីជ្រូកអាំងសម្រាប់ពិធីជប់លៀង", weight: 68 },
    ],
  },
  {
    id: "wok_stirfry",
    themeKm: "ឆាបន្លែ & ម្ហូបក្ដៅ",
    pattern: /(ឆា|ខ្ទះ|wok|stir fry|fried rice|បាយឆា)/iu,
    props: [
      { propType: "kitchen_pan_wok", priority: "required", reasonKm: "ឈុតនេះមានការឆា ឬប្រើខ្ទះឆា", weight: 92 },
      { propType: "meal_stirfry_veggie", priority: "recommended", reasonKm: "ចានបន្លែឆាបង្ហាញលទ្ធផលម្ហូប", weight: 76 },
    ],
  },
  {
    id: "rice_and_meal_sharing",
    themeKm: "ញ៉ាំបាយ & ជួបជុំគ្រួសារ",
    pattern: /(ញ៉ាំបាយ|ហូបបាយ|ពិសាបាយ|ទទួលទាន|តុបាយ|អាហារពេលល្ងាច|អាហារពេលព្រឹក|អាហារថ្ងៃត្រង់|បាយស|បាយ|ម្ហូបឆ្ងាញ់|ឃ្លាន|ភ្ញៀវមកលេង|ជួបជុំគ្រួសារ|eat|eating|dinner|lunch|breakfast|meal|hungry|feast|rice\b)/iu,
    props: [
      { propType: "dining_set_wood_khmer", priority: "required", reasonKm: "ឈុតនេះនិយាយអំពីការញ៉ាំអាហារ ឬជួបជុំតុបាយ", weight: 95 },
      { propType: "meal_steamed_rice", priority: "required", reasonKm: "ចានបាយក្ដៅៗជាចំណុចស្នូលនៃការញ៉ាំបាយ", weight: 91 },
      { propType: "kitchen_plate_set", priority: "recommended", reasonKm: "ឈុតចាន និងសម្លសម្រាប់តួអង្គទទួលទាន", weight: 74 },
      { propType: "kitchen_spoon_fork", priority: "atmosphere", reasonKm: "ស្លាបព្រា សម និងចង្កឹះសម្រាប់តុបាយ", weight: 62 },
      { propType: "drink_pure_water", priority: "atmosphere", reasonKm: "ទឹកផឹកលើតុបំពេញបរិយាកាសអាហារ", weight: 60 },
    ],
  },
  {
    id: "khmer_soup_dishes",
    themeKm: "សម្លខ្មែរ & ម្ហូបប្រពៃណី",
    pattern: /(សម្លកកូរ|សម្ល|អាម៉ុក|ឡុកឡាក់|ការី|បង្អែម|កុលាប|somlor|amok|lok lak|curry|soup|dessert)/iu,
    props: [
      { propType: "meal_somlor_korkor", priority: "required", reasonKm: "ម្ហូបប្រពៃណីខ្មែរ (សម្លកកូរ) ស៊ីនឹងឈុត", weight: 92 },
      { propType: "meal_amok_fish", priority: "recommended", reasonKm: "អាម៉ុកត្រីខ្មែរជួយលើកសម្រស់តុអាហារ", weight: 78 },
      { propType: "kitchen_food_tray", priority: "recommended", reasonKm: "ថាសម្ហូបសម្រាប់ដាក់បម្រើភ្ញៀវ ឬគ្រួសារ", weight: 72 },
    ],
  },
  {
    id: "lok_lak_specific",
    themeKm: "ឡុកឡាក់",
    pattern: /(ឡុកឡាក់|lok\s*lak)/iu,
    props: [{ propType: "meal_lok_lak", priority: "required", reasonKm: "ឈុតនេះនិយាយពីឡុកឡាក់ផ្ទាល់", weight: 96 }],
  },
  {
    id: "fried_rice_specific",
    themeKm: "បាយឆា",
    pattern: /(បាយឆា|fried\s*rice)/iu,
    props: [{ propType: "meal_fried_rice", priority: "required", reasonKm: "ឈុតនេះនិយាយពីបាយឆា", weight: 96 }],
  },
  {
    id: "curry_specific",
    themeKm: "សម្លការី",
    pattern: /(ការី|curry)/iu,
    props: [{ propType: "meal_curry_soup", priority: "required", reasonKm: "ឈុតនេះនិយាយពីសម្លការី", weight: 95 }],
  },
  {
    id: "drinking_water_thirsty",
    themeKm: "ផឹកទឹក & សម្រាក",
    pattern: /(ផឹកទឹក|ស្រេកទឹក|កែវទឹក|ទឹកត្រជាក់|ដបទឹក|thirsty|drink water|water cup)/iu,
    props: [
      { propType: "drink_pure_water", priority: "required", reasonKm: "ឈុតនេះនិយាយអំពីការផឹកទឹក ឬស្រេកទឹក", weight: 92 },
      { propType: "kitchen_water_cup", priority: "recommended", reasonKm: "ថូទឹក និងកែវទឹកសម្រាប់បម្រើភ្ញៀវ", weight: 80 },
    ],
  },
  {
    id: "round_feast",
    themeKm: "តុមូលពិធីបុណ្យ",
    pattern: /(តុមូល|ពិធី|មង្គលការ|បុណ្យ|ភ្ញៀវច្រើន|banquet|feast|party|wedding)/iu,
    props: [
      { propType: "dining_set_round_feast", priority: "required", reasonKm: "តុមូលពិធីសមស្របសម្រាប់ភ្ញៀវច្រើន ឬពិធីបុណ្យ", weight: 95 },
    ],
  },

  // === Specific Meats & Seafood ===
  {
    id: "meat_fish",
    themeKm: "ត្រី & នេសាទ",
    pattern: /(ស្ទូចត្រី|ចាប់ត្រី|អាំងត្រី|ស្ងោរត្រី|ត្រី|fish|fishing)/iu,
    props: [{ propType: "meat_fish", priority: "required", reasonKm: "សាច់រឿងនិយាយអំពីត្រី ឬការនេសាទ", weight: 90 }],
  },
  {
    id: "meat_chicken",
    themeKm: "សាច់មាន់",
    pattern: /(មាន់ដុត|មាន់អាំង|ស្ងោរមាន់|សាច់មាន់|chicken)/iu,
    props: [{ propType: "meat_chicken", priority: "required", reasonKm: "សាច់រឿងនិយាយអំពីសាច់មាន់", weight: 90 }],
  },
  {
    id: "meat_beef",
    themeKm: "សាច់គោ",
    pattern: /(សាច់គោ|beef|steak)/iu,
    props: [{ propType: "meat_beef", priority: "required", reasonKm: "សាច់រឿងនិយាយអំពីសាច់គោ", weight: 90 }],
  },
  {
    id: "meat_pork",
    themeKm: "សាច់ជ្រូក",
    pattern: /(សាច់ជ្រូក|ឆ្អឹងជំនី|pork)/iu,
    props: [{ propType: "meat_pork", priority: "required", reasonKm: "សាច់រឿងនិយាយអំពីសាច់ជ្រូក", weight: 90 }],
  },
  {
    id: "meat_shrimp_crab",
    themeKm: "គ្រឿងសមុទ្រ (បង្គា/ក្ដាម)",
    pattern: /(បង្គា|ក្ដាម|មឹក|គ្រឿងសមុទ្រ|shrimp|crab|squid|seafood)/iu,
    props: [
      { propType: "meat_shrimp", priority: "required", reasonKm: "សាច់រឿងនិយាយអំពីបង្គា ឬគ្រឿងសមុទ្រ", weight: 90 },
      { propType: "meat_crab", priority: "recommended", reasonKm: "ក្ដាមបំពេញសំណុំគ្រឿងសមុទ្រ", weight: 76 },
    ],
  },
  {
    id: "meat_egg",
    themeKm: "ស៊ុត",
    pattern: /(ពងមាន់|ពងទា|ស៊ុត|\begg)/iu,
    props: [{ propType: "meat_egg", priority: "required", reasonKm: "សាច់រឿងនិយាយអំពីស៊ុត ឬពងមាន់", weight: 88 }],
  },

  // === Fruit Trees, Trees & Plants ===
  {
    id: "fruit_mango",
    themeKm: "ដើមស្វាយ",
    pattern: /(ដើមស្វាយ|ផ្លែស្វាយ|ស្វាយ|mango)/iu,
    props: [{ propType: "fruit_mango", priority: "required", reasonKm: "ឈុតនេះរៀបរាប់ពីដើមស្វាយ ឬផ្លែស្វាយ", weight: 94 }],
  },
  {
    id: "fruit_coconut",
    themeKm: "ដើមដូង & ទឹកដូង",
    pattern: /(ដើមដូង|ទឹកដូង|ផ្លែដូង|coconut)/iu,
    props: [
      { propType: "fruit_coconut", priority: "required", reasonKm: "ឈុតនេះរៀបរាប់ពីដើមដូង", weight: 92 },
      { propType: "drink_coconut", priority: "recommended", reasonKm: "ដូងស្រស់សម្រាប់តួអង្គផឹក", weight: 74 },
    ],
  },
  {
    id: "fruit_banana",
    themeKm: "ដើមចេក",
    pattern: /(ដើមចេក|ចេកទុំ|ផ្លែចេក|banana)/iu,
    props: [{ propType: "fruit_banana", priority: "required", reasonKm: "ឈុតនេះរៀបរាប់ពីដើមចេក ឬផ្លែចេក", weight: 92 }],
  },
  {
    id: "fruit_durian",
    themeKm: "ដើមទុរេន",
    pattern: /(ទុរេន|ធុរេន|durian)/iu,
    props: [{ propType: "fruit_durian", priority: "required", reasonKm: "ឈុតនេះនិយាយពីទុរេន", weight: 94 }],
  },
  {
    id: "fruit_rambutan_mangosteen",
    themeKm: "សាវម៉ាវ / មង្ឃុត",
    pattern: /(សាវម៉ាវ|rambutan)/iu,
    props: [{ propType: "fruit_rambutan", priority: "required", reasonKm: "ឈុតនេះនិយាយពីដើមសាវម៉ាវ", weight: 92 }],
  },
  {
    id: "fruit_papaya_orange_apple",
    themeKm: "ដើមឈើហូបផ្លែ",
    pattern: /(ល្ហុង|papaya)/iu,
    props: [{ propType: "fruit_papaya", priority: "required", reasonKm: "ឈុតនេះនិយាយពីដើមល្ហុង", weight: 92 }],
  },
  {
    id: "fruit_orange",
    themeKm: "ដើមក្រូច",
    pattern: /(ដើមក្រូច|ផ្លែក្រូច|orange tree)/iu,
    props: [{ propType: "fruit_orange", priority: "required", reasonKm: "ឈុតនេះនិយាយពីដើមក្រូច", weight: 90 }],
  },
  {
    id: "fruit_apple",
    themeKm: "ដើមប៉ោម",
    pattern: /(ដើមប៉ោម|ផ្លែប៉ោម|apple)/iu,
    props: [{ propType: "fruit_apple", priority: "required", reasonKm: "ឈុតនេះនិយាយពីដើមប៉ោម", weight: 90 }],
  },
  {
    id: "fruit_orchard_generic",
    themeKm: "ចម្ការ & បេះផ្លែឈើ",
    pattern: /(ចម្ការ|សួនផ្លែឈើ|បេះផ្លែ|ផ្លែឈើ|orchard|fruit garden|harvest fruit)/iu,
    props: [
      { propType: "fruit_mango", priority: "recommended", reasonKm: "ចម្ការផ្លែឈើខ្មែរគួរមានដើមស្វាយ", weight: 80 },
      { propType: "fruit_banana", priority: "recommended", reasonKm: "ដើមចេកទុំជួយបង្កើនភាពសម្បូរបែបក្នុងសួន", weight: 74 },
      { propType: "plant_watermelon", priority: "atmosphere", reasonKm: "វល្លិឪឡឹកបន្ថែមពណ៌ដីចម្ការ", weight: 62 },
    ],
  },
  {
    id: "vegetable_garden",
    themeKm: "ដាំបន្លែ & សួនបន្លែ",
    pattern: /(សួនបន្លែ|ដាំបន្លែ|បន្លែ|ស្ពៃ|ត្រកួន|ប៉េងប៉ោះ|ត្រសក់|ល្ពៅ|ការ៉ុត|vegetable|garden bed|cabbage|tomato|carrot|cucumber)/iu,
    props: [
      { propType: "veg_cabbage", priority: "required", reasonKm: "ឈុតនេះនិយាយអំពីសួនបន្លែ ឬការដាំបន្លែ", weight: 90 },
      { propType: "plant_tomato", priority: "recommended", reasonKm: "គុម្ពប៉េងប៉ោះក្រហមជួយឱ្យសួនបន្លែរស់រវើក", weight: 78 },
      { propType: "veg_morning_glory", priority: "recommended", reasonKm: "ត្រកួនខ្មែរស៊ីគ្នានឹងសួនបន្លែគ្រួសារ", weight: 72 },
      { propType: "plant_cucumber", priority: "atmosphere", reasonKm: "ទ្រើងត្រសក់បន្ថែមកម្ពស់ និងជម្រៅសួន", weight: 64 },
    ],
  },
  {
    id: "rice_paddy",
    themeKm: "វាលស្រែ & កសិកម្ម",
    pattern: /(វាលស្រែ|ស្រូវ|ច្រូតស្រូវ|ស្ទូង|កសិករ|paddy|rice field|harvest)/iu,
    props: [
      { propType: "plant_rice_patch", priority: "required", reasonKm: "សាច់រឿងកើតឡើងនៅវាលស្រែ", weight: 94 },
      { propType: "tree_palm", priority: "recommended", reasonKm: "ដើមត្នោតជាសញ្ញាសម្គាល់វាលស្រែខ្មែរ", weight: 78 },
    ],
  },
  {
    id: "lotus_pond_props",
    themeKm: "ស្រះឈូក & បឹង",
    pattern: /(ផ្កាឈូក|ស្រះ|បឹង|មាត់បឹង|ទឹក|lotus|pond|lake)/iu,
    props: [
      { propType: "plant_lotus", priority: "required", reasonKm: "ឈុតនេះនិយាយអំពីផ្កាឈូក ស្រះ ឬមាត់បឹង", weight: 90 },
      { propType: "plant_rocks", priority: "atmosphere", reasonKm: "ដុំថ្មលម្អមាត់ទឹកធ្វើឱ្យទេសភាពធម្មជាតិពិតៗ", weight: 60 },
    ],
  },
  {
    id: "flower_garden_nature",
    themeKm: "សួនផ្កា & សម្រស់ធម្មជាតិ",
    pattern: /(សួនផ្កា|ផ្កា|ស្រស់ស្អាត|សួន|flower|bloom|garden|petals)/iu,
    props: [
      { propType: "plant_flower_bed", priority: "recommended", reasonKm: "សួនផ្កាចម្រុះពណ៌ជួយលើកសម្រស់ឈុត", weight: 80 },
      { propType: "plant_bush", priority: "atmosphere", reasonKm: "គុម្ពោតផ្កាបំពេញគែមឆាកឱ្យណែនស្អាត", weight: 62 },
    ],
  },
  {
    id: "trees_palm_bamboo_sakura",
    themeKm: "ដើមត្នោត / ឫស្សី / សាគូរ៉ា",
    pattern: /(ដើមត្នោត|sugar palm|palm tree)/iu,
    props: [{ propType: "tree_palm", priority: "required", reasonKm: "ឈុតនេះនិយាយអំពីដើមត្នោតខ្មែរ", weight: 90 }],
  },
  {
    id: "tree_bamboo_rule",
    themeKm: "ព្រៃឫស្សី",
    pattern: /(ដើមឫស្សី|ព្រៃឫស្សី|គ្រែឫស្សី|bamboo)/iu,
    props: [{ propType: "tree_bamboo", priority: "required", reasonKm: "ឈុតនេះនិយាយអំពីឫស្សី ឬព្រៃឫស្សី", weight: 90 }],
  },
  {
    id: "tree_sakura_rule",
    themeKm: "ផ្កាសាគូរ៉ា",
    pattern: /(សាគូរ៉ា|sakura|cherry blossom)/iu,
    props: [{ propType: "tree_sakura", priority: "required", reasonKm: "ឈុតនេះនិយាយអំពីផ្កាសាគូរ៉ា", weight: 92 }],
  },
  {
    id: "night_lantern_mood",
    themeKm: "ពេលយប់ & ពន្លឺចង្កៀង",
    pattern: /(យប់|ព្រលប់|ងងឹត|ចង្កៀង|គោម|ភ្លើង|night|evening|dusk|lantern|twilight|dark)/iu,
    props: [
      { propType: "plant_lantern", priority: "recommended", reasonKm: "ឈុតពេលយប់/ព្រលប់ ត្រូវការចង្កៀងបំភ្លឺបរិយាកាស", weight: 82 },
    ],
  },
  {
    id: "forest_nature_mood",
    themeKm: "ព្រៃឈើ & ធម្មជាតិ",
    pattern: /(ព្រៃ|ដើមឈើ|ភ្នំ|ធម្មជាតិ|forest|jungle|woods|mountain|tree)/iu,
    props: [
      { propType: "tree_broadleaf", priority: "recommended", reasonKm: "ដើមឈើធំបង្កើតម្លប់ និងបរិយាកាសព្រៃឈើ", weight: 76 },
      { propType: "plant_fern", priority: "atmosphere", reasonKm: "ស្មៅ និងវល្លិព្រៃបំពេញផ្ទៃដីធម្មជាតិ", weight: 58 },
    ],
  },
  {
    id: "hospitality_respect",
    themeKm: "ទទួលភ្ញៀវ & គោរពគ្នា",
    pattern: /(សំពះ|ស្វាគមន៍|អញ្ជើញអង្គុយ|ទទួលភ្ញៀវ|លេងចាប៉ី|និទានរឿង|ស្នាក់នៅ|guest|welcome|sampeah|storytelling|sit)/iu,
    props: [
      { propType: "dining_set_low_mat", priority: "recommended", reasonKm: "កន្ទេល/គ្រែអង្គុយជួបជុំសមស្របសម្រាប់ទទួលភ្ញៀវ ឬនិទានរឿង", weight: 75 },
      { propType: "kitchen_teapot_set", priority: "atmosphere", reasonKm: "ប៉ាន់តែទទួលភ្ញៀវបង្ហាញភាពកក់ក្ដៅខ្មែរ", weight: 64 },
    ],
  },

  // === Full-Warehouse Coverage Rules (Roads, Bridges, Houses, Fences, Gates) ===
  {
    id: "road_garden_walkways",
    themeKm: "ផ្លូវដើរសួន & ចិញ្ចើមផ្លូវ",
    pattern: /(ផ្លូវក្ដារ|ផ្លូវឈើ|ផ្លូវឥដ្ឋ|ថ្មដំណើរ|ចិញ្ចើមផ្លូវ|boardwalk|brick path|stepping stone|sidewalk|promenade)/iu,
    props: [
      { propType: "road_boardwalk", priority: "recommended", reasonKm: "ផ្លូវក្ដារឈើសមស្របសម្រាប់មាត់ទឹក ឬសួន", weight: 78 },
      { propType: "road_brick_path", priority: "recommended", reasonKm: "ផ្លូវឥដ្ឋក្រហមបង្កើនសម្រស់ទីធ្លាសួនផ្ទះ", weight: 76 },
      { propType: "road_stepping_stone", priority: "atmosphere", reasonKm: "ផ្លូវថ្មដំណើរសួនបែបធម្មជាតិ", weight: 70 },
      { propType: "road_sidewalk", priority: "atmosphere", reasonKm: "ចិញ្ចើមផ្លូវថ្មស៊ីគ្នានឹងឆាកទីក្រុង", weight: 72 },
    ],
  },
  {
    id: "bridge_variants",
    themeKm: "ស្ពានចម្រុះម៉ូដ",
    pattern: /(ស្ពានថ្ម|ស្ពានអង្គរ|ស្ពានក្រហម|ស្ពានជប៉ុន|ស្ពានឫស្សី|ស្ពានបេតុង|ស្ពានថ្មកាត់ទឹក|stone bridge|red bridge|bamboo bridge|concrete bridge|stepping bridge)/iu,
    props: [
      { propType: "bridge_stone", priority: "recommended", reasonKm: "ស្ពានថ្មអង្គរស៊ីគ្នានឹងឆាកបុរាណ ឬប្រាសាទ", weight: 82 },
      { propType: "bridge_red_jp", priority: "atmosphere", reasonKm: "ស្ពានក្រហមជប៉ុនសម្រាប់សួនបែបអាស៊ី", weight: 72 },
      { propType: "bridge_bamboo", priority: "recommended", reasonKm: "ស្ពានឫស្សីខ្មែរបង្កើនបរិយាកាសភូមិស្រុក", weight: 80 },
      { propType: "bridge_concrete", priority: "atmosphere", reasonKm: "ស្ពានបេតុងទំនើបសម្រាប់ឆាកទីក្រុង", weight: 74 },
      { propType: "bridge_stepping_stone", priority: "atmosphere", reasonKm: "ស្ពានថ្មកាត់ទឹករាក់ៗក្នុងសួន", weight: 70 },
    ],
  },
  {
    id: "house_modern_styles",
    themeKm: "ម៉ូដផ្ទះចម្រុះ",
    pattern: /(ផ្ទះតូច|ផ្ទះកក់ក្ដៅ|ផ្ទះល្វែង|ផ្ទះកញ្ចក់|រីសត|ផ្ទះឡប់|ដំបូលត្រីកោណ|cottage|townhouse|glass villa|tropical modern|resort villa|duplex|loft|a-frame|cabin)/iu,
    props: [
      { propType: "house_cottage", priority: "recommended", reasonKm: "ផ្ទះតូចកក់ក្ដៅស៊ីគ្នានឹងរឿងជីវិតសាមញ្ញ", weight: 80 },
      { propType: "house_townhouse", priority: "recommended", reasonKm: "ផ្ទះល្វែងសម័យថ្មីសម្រាប់ឈុតទីក្រុង", weight: 80 },
      { propType: "house_glass_villa", priority: "recommended", reasonKm: "ផ្ទះកញ្ចក់ទំនើបសម្រាប់ឈុតទំនើបស៊ីវិល័យ", weight: 82 },
      { propType: "house_tropical_modern", priority: "atmosphere", reasonKm: "ផ្ទះបែបរីសតសមស្របសម្រាប់សួន ឬមាត់ទឹក", weight: 78 },
      { propType: "house_duplex_loft", priority: "atmosphere", reasonKm: "ផ្ទះពីរជាន់ឡប់សមស្របសម្រាប់គ្រួសារទំនើប", weight: 78 },
      { propType: "house_aframe_cabin", priority: "atmosphere", reasonKm: "ផ្ទះដំបូលត្រីកោណសមស្របសម្រាប់ព្រៃភ្នំ ឬកសិដ្ឋាន", weight: 78 },
    ],
  },
  {
    id: "fences_and_gates_variants",
    themeKm: "របង & ខ្លោងទ្វារចម្រុះ",
    pattern: /(របងឥដ្ឋ|របងថ្ម|របងរុក្ខជាតិ|របងបៃតង|របងពណ៌ស|របងឈើពណ៌ស|សសរថ្ម|ខ្លោងទ្វារជប៉ុន|ខ្លោងទ្វារឫស្សី|ខ្លោងទ្វារទំនើបរំកិល|ខ្លោងទ្វារទំនើប|ខ្លោងទ្វាររំកិល|ខ្លោងទ្វារដែក|torii|brick wall|hedge fence|white picket|sliding gate|iron pillar|bamboo gate)/iu,
    props: [
      { propType: "fence_brick_wall", priority: "recommended", reasonKm: "របងឥដ្ឋ & ថ្មរឹងមាំសម្រាប់បរិវេណផ្ទះ", weight: 82 },
      { propType: "fence_hedge", priority: "atmosphere", reasonKm: "របងរុក្ខជាតិបៃតងធ្វើឱ្យសួនស្រស់ស្រាយ", weight: 76 },
      { propType: "fence_white_picket", priority: "atmosphere", reasonKm: "របងឈើពណ៌សសមស្របនឹងផ្ទះសួនកក់ក្ដៅ", weight: 76 },
      { propType: "gate_iron_pillar", priority: "recommended", reasonKm: "ខ្លោងទ្វារដែក & សសរថ្មបើកបិទស្វ័យប្រវត្តិ", weight: 82 },
      { propType: "gate_japanese_torii", priority: "atmosphere", reasonKm: "ខ្លោងទ្វារជប៉ុនសម្រាប់សួនអាស៊ី", weight: 74 },
      { propType: "gate_bamboo", priority: "recommended", reasonKm: "ខ្លោងទ្វារឫស្សីខ្មែរបើកបិទស្វ័យប្រវត្តិ", weight: 80 },
      { propType: "gate_modern_slide", priority: "recommended", reasonKm: "ខ្លោងទ្វារទំនើបរំកិលសម្រាប់វីឡា", weight: 82 },
    ],
  },

  // === Full-Warehouse Coverage Rules (Specialized Shops) ===
  {
    id: "shops_specialized",
    themeKm: "ហាងជំនាញចម្រុះ",
    pattern: /(ទូរស័ព្ទ|អេឡិចត្រូនិក|សំណង់|ឧបករណ៍|ហាងមាស|អលង្ការ|សត្វចិញ្ចឹម|ប្រដាប់ក្មេងលេង|electronics|phone shop|hardware|jewelry|gold shop|pet shop|toy store)/iu,
    props: [
      { propType: "shop_electronics", priority: "recommended", reasonKm: "ហាងទូរស័ព្ទ & អេឡិចត្រូនិក", weight: 82 },
      { propType: "shop_hardware", priority: "recommended", reasonKm: "ហាងសម្ភារៈសំណង់ & ឧបករណ៍", weight: 80 },
      { propType: "shop_jewelry", priority: "recommended", reasonKm: "ហាងមាស & អលង្ការ", weight: 82 },
      { propType: "shop_pet", priority: "recommended", reasonKm: "ហាងសម្ភារៈសត្វចិញ្ចឹម", weight: 80 },
      { propType: "shop_toy", priority: "recommended", reasonKm: "ហាងប្រដាប់ក្មេងលេង", weight: 80 },
    ],
  },

  // === Full-Warehouse Coverage Rules (Iconic Trees & Fruits) ===
  {
    id: "trees_cambodian_icons",
    themeKm: "ដើមឈើតំណាងភូមិខ្មែរ",
    pattern: /(ដើមពោធិ៍|ដើមជ្រៃ|ដើមចំប៉ី|ដើមក្ងោក|ដើមសោភា|bodhi|banyan|champa|frangipani|flamboyant|poinciana|willow)/iu,
    props: [
      { propType: "tree_bodhi", priority: "recommended", reasonKm: "ដើមពោធិ៍ធំផ្ដល់ម្លប់ និងបរិយាកាសវត្ត/ភូមិខ្មែរ", weight: 88 },
      { propType: "tree_champa", priority: "recommended", reasonKm: "ដើមចំប៉ីក្រអូបជានិមិត្តរូបសួនខ្មែរ", weight: 84 },
      { propType: "tree_flamboyant", priority: "recommended", reasonKm: "ដើមក្ងោកក្រហមបន្ថែមពណ៌រស់រវើកដល់ដងផ្លូវ", weight: 84 },
      { propType: "tree_willow", priority: "recommended", reasonKm: "ដើមសោភាមាត់បឹងបង្កើតភាពស្រស់ស្អាតទន់ភ្លន់", weight: 84 },
    ],
  },
  {
    id: "fruits_extended",
    themeKm: "ផ្លែឈើហូបផ្លែចម្រុះ",
    pattern: /(មង្ឃុត|មៀន|ត្របែក|ខ្នុរ|ស្រកានាគ|ស្ត្រប៊ឺរី|ត្រសក់ផ្អែម|ម្នាស់|ម្ទេស|ត្រប់|ល្ពៅ|ទំពាំងបាយជូរ|ផាសិន|ប្ល៊ូបឺរី|ពោត|ម្ទេសប្លោក|ត្រឡាច|mangosteen|longan|guava|jackfruit|dragonfruit|strawberry|cantaloupe|pineapple|chili|eggplant|pumpkin|grape|passionfruit|blueberry|corn|bell pepper|winter melon)/iu,
    props: [
      { propType: "fruit_mangosteen", priority: "atmosphere", reasonKm: "ដើមមង្ឃុតសម្រាប់ចម្ការផ្លែឈើ", weight: 74 },
      { propType: "fruit_longan", priority: "atmosphere", reasonKm: "ដើមមៀនសម្រាប់ចម្ការផ្លែឈើ", weight: 74 },
      { propType: "fruit_guava", priority: "atmosphere", reasonKm: "ដើមត្របែកបេះហូបបាន", weight: 72 },
      { propType: "fruit_jackfruit", priority: "atmosphere", reasonKm: "ដើមខ្នុរផ្លែធំៗក្បែរផ្ទះ", weight: 74 },
      { propType: "fruit_dragonfruit", priority: "atmosphere", reasonKm: "ដើមស្រកានាគបែបចម្ការទំនើប", weight: 74 },
      { propType: "fruit_strawberry", priority: "atmosphere", reasonKm: "គុម្ពស្ត្រប៊ឺរីពណ៌ក្រហមស្រស់", weight: 72 },
      { propType: "plant_cantaloupe", priority: "atmosphere", reasonKm: "វល្លិត្រសក់ផ្អែម", weight: 68 },
      { propType: "plant_pineapple", priority: "atmosphere", reasonKm: "គុម្ពម្នាស់", weight: 68 },
      { propType: "plant_chili", priority: "atmosphere", reasonKm: "ដើមម្ទេសក្បែរផ្ទះបាយ", weight: 68 },
      { propType: "plant_eggplant", priority: "atmosphere", reasonKm: "ដើមត្រប់សួនគ្រួសារ", weight: 68 },
      { propType: "plant_pumpkin", priority: "atmosphere", reasonKm: "វល្លិល្ពៅ", weight: 68 },
      { propType: "plant_grape", priority: "atmosphere", reasonKm: "ទ្រើងទំពាំងបាយជូរ", weight: 70 },
      { propType: "plant_passionfruit", priority: "atmosphere", reasonKm: "ទ្រើងផាសិន", weight: 70 },
      { propType: "plant_blueberry", priority: "atmosphere", reasonKm: "គុម្ពប្ល៊ូបឺរី", weight: 68 },
      { propType: "plant_corn", priority: "atmosphere", reasonKm: "គុម្ពពោត", weight: 70 },
      { propType: "plant_bell_pepper", priority: "atmosphere", reasonKm: "ដើមម្ទេសប្លោក", weight: 68 },
      { propType: "plant_winter_melon", priority: "atmosphere", reasonKm: "ទ្រើងត្រឡាចខ្មែរ", weight: 68 },
    ],
  },
  {
    id: "vegetables_extended",
    themeKm: "បន្លែសួនគ្រួសារចម្រុះ",
    pattern: /(ស្ពៃតឿ|សាឡាត់|ប្រូខូលី|ខាត់ណា|ការ៉ុត|ឆៃថាវ|ស្លឹកខ្ទឹម|សណ្ដែកគួរ|ម្រះ|ននោង|ពោតបារាំង|ត្រាវ|bok choy|lettuce|broccoli|cauliflower|carrot|radish|onion|yardlong bean|bitter melon|sponge gourd|okra|taro)/iu,
    props: [
      { propType: "veg_bok_choy", priority: "atmosphere", reasonKm: "ស្ពៃតឿសួនបន្លែ", weight: 70 },
      { propType: "veg_lettuce", priority: "atmosphere", reasonKm: "សាឡាត់ស្រស់", weight: 70 },
      { propType: "veg_broccoli", priority: "atmosphere", reasonKm: "ប្រូខូលី", weight: 68 },
      { propType: "veg_cauliflower", priority: "atmosphere", reasonKm: "ខាត់ណាផ្កា", weight: 68 },
      { propType: "veg_carrot", priority: "atmosphere", reasonKm: "ការ៉ុត", weight: 70 },
      { propType: "veg_radish", priority: "atmosphere", reasonKm: "ឆៃថាវ", weight: 68 },
      { propType: "veg_onion", priority: "atmosphere", reasonKm: "ស្លឹកខ្ទឹម", weight: 68 },
      { propType: "veg_yardlong_bean", priority: "atmosphere", reasonKm: "ទ្រើងសណ្ដែកគួរ", weight: 70 },
      { propType: "veg_bitter_melon", priority: "atmosphere", reasonKm: "ទ្រើងម្រះ", weight: 68 },
      { propType: "veg_sponge_gourd", priority: "atmosphere", reasonKm: "ទ្រើងននោង", weight: 68 },
      { propType: "veg_okra", priority: "atmosphere", reasonKm: "ដើមពោតបារាំង", weight: 68 },
      { propType: "veg_taro", priority: "atmosphere", reasonKm: "ត្រាវ", weight: 68 },
    ],
  },

  // === Full-Warehouse Coverage Rules (Kitchen Utensils, Meats & Dining Extras) ===
  {
    id: "kitchen_utensils_extended",
    themeKm: "សម្ភារៈផ្ទះបាយបន្ថែម",
    pattern: /(ឆ្នាំងដាំបាយ|ធ្នើរចាន|កៅអីញ៉ាំបាយ|កំសៀវ|វែកសម្ល|វែកឆា|rice cooker|dish rack|dining chair|kettle|ladle|spatula)/iu,
    props: [
      { propType: "kitchen_rice_cooker", priority: "recommended", reasonKm: "ឆ្នាំងដាំបាយអគ្គិសនី", weight: 80 },
      { propType: "kitchen_dish_rack", priority: "atmosphere", reasonKm: "ធ្នើរដាក់ចាន", weight: 70 },
      { propType: "kitchen_dining_chair", priority: "atmosphere", reasonKm: "កៅអីញ៉ាំបាយ", weight: 70 },
      { propType: "kitchen_kettle", priority: "recommended", reasonKm: "កំសៀវដាំទឹក", weight: 76 },
      { propType: "kitchen_ladle_spatula", priority: "atmosphere", reasonKm: "វែកសម្ល & វែកឆា", weight: 68 },
    ],
  },
  {
    id: "meats_seafood_extended",
    themeKm: "សាច់ & អាហារសមុទ្របន្ថែម",
    pattern: /(ស្លាបមាន់|សាច់ទា|សាច់ចៀម|សាលម៉ុន|មឹក|សាច់ក្រក|ប្រហិត|chicken wing|duck|lamb|salmon|squid|sausage|meatball)/iu,
    props: [
      { propType: "meat_chicken_wing", priority: "recommended", reasonKm: "ស្លាបមាន់អាំង", weight: 78 },
      { propType: "meat_duck", priority: "recommended", reasonKm: "សាច់ទា", weight: 78 },
      { propType: "meat_lamb", priority: "atmosphere", reasonKm: "សាច់ចៀម", weight: 74 },
      { propType: "meat_salmon", priority: "atmosphere", reasonKm: "ត្រីសាលម៉ុន", weight: 76 },
      { propType: "meat_squid", priority: "recommended", reasonKm: "មឹកស្រស់", weight: 78 },
      { propType: "meat_sausage", priority: "recommended", reasonKm: "សាច់ក្រកអាំង", weight: 78 },
      { propType: "meat_meatball", priority: "recommended", reasonKm: "ប្រហិតសាច់គោ", weight: 78 },
    ],
  },
  {
    id: "dining_extras_extended",
    themeKm: "កៅអីតូបបាយ & ទឹកក្រឡុក",
    pattern: /(កៅអីមូល|តូបបាយ|ទឹកក្រឡុក|stool|smoothie)/iu,
    props: [
      { propType: "dining_stool_round", priority: "recommended", reasonKm: "កៅអីមូលតូបបាយ", weight: 76 },
      { propType: "drink_smoothie", priority: "recommended", reasonKm: "ទឹកក្រឡុកផ្លែឈើ", weight: 78 },
    ],
  },
  {
    id: "construction_tools_and_building",
    themeKm: "ការដ្ឋានសាងសង់ & ឧបករណ៍ជាង",
    pattern: /(សាងសង់|ការដ្ឋាន|ស៊ីម៉ង់ត៍|រៀបឥដ្ឋ|ដងស្ទូច|អេស្កាវ៉ាទ័រ|កិនផ្លូវ|បំបែកថ្ម|ប្លង់ផ្ទះ|ពុម្ពសសរ|គ្រោងដំបូល|កាត់ការ៉ូ|construction|build|building site|crane|concrete|mixer|excavator|roller|jackhammer|barricade|scaffolding|blueprint|roof truss|tile cutter)/iu,
    props: [
      { propType: "build_tower_crane", priority: "recommended", reasonKm: "ដងស្ទូចសំណង់សម្រាប់លើកធ្នឹមដែក", weight: 84 },
      { propType: "build_concrete_mixer", priority: "recommended", reasonKm: "ម៉ាស៊ីនលាយស៊ីម៉ង់ត៍", weight: 82 },
      { propType: "build_safety_barricade", priority: "atmosphere", reasonKm: "របាំងការដ្ឋាន & កោណសុវត្ថិភាព", weight: 78 },
      { propType: "build_site_office_cabin", priority: "recommended", reasonKm: "តុប្លង់ផ្ទះ & មួកសុវត្ថិភាព", weight: 80 },
      { propType: "build_roof_truss_frame", priority: "recommended", reasonKm: "គ្រោងដំបូលផ្ទះឈើ", weight: 79 },
      { propType: "build_concrete_pillar_form", priority: "recommended", reasonKm: "ពុម្ពសសរផ្ទះបេតុង", weight: 80 },
      { propType: "build_jackhammer_station", priority: "atmosphere", reasonKm: "ម៉ាស៊ីនខួងបំបែកថ្ម", weight: 76 },
      { propType: "build_tile_cutter_bench", priority: "atmosphere", reasonKm: "ម៉ាស៊ីនកាត់ការ៉ូ & ឥដ្ឋ", weight: 76 },
    ],
  },
];

function inferPresenceStatus(
  propType: Story3DScenePropType,
  sceneProps: readonly Story3DSceneProp[],
  backgroundId: Story3DBackgroundId
): PropPresenceStatus {
  if (sceneProps.some((p) => p.propType === propType)) {
    return "present_prop";
  }
  const bgList = BACKGROUND_INCLUDED_PROP_TYPES[backgroundId] ?? [];
  if (bgList.includes(propType)) {
    return "in_background";
  }
  return "missing";
}

function buildCombinedSceneText(scene: Story3DScene): string {
  const bgMeta = STORY3D_BACKGROUND_CATALOG[scene.backgroundId];
  const actorDescriptions = scene.actors
    .map((a) => {
      const meta = getStory3DCharacterMeta(a.characterId);
      return `${meta.nameKm} ${a.action}`;
    })
    .join(" ");
  return [scene.titleKm, scene.subtitleText, bgMeta?.labelKm ?? "", actorDescriptions]
    .filter(Boolean)
    .join(" \n ");
}

function extractEvidenceSnippet(text: string, pattern: RegExp): string {
  const match = text.match(pattern);
  if (!match || !match[0]) return "";
  return match[0].trim().slice(0, 48);
}

function priorityRank(p: PropNeedPriority): number {
  if (p === "required") return 3;
  if (p === "recommended") return 2;
  return 1;
}

function normalizePriority(raw?: string): PropNeedPriority {
  if (raw === "required" || raw === "recommended" || raw === "atmosphere") {
    return raw;
  }
  return "recommended";
}

function finalizeAnalysisResult(
  scene: Story3DScene,
  sceneIndex: number,
  recommendationsMap: Map<Story3DScenePropType, ScenePropRecommendation>,
  detectedThemes: Set<string>,
  sourceMode: AnalysisSourceMode,
  customSummaryKm?: string
): ScenePropAnalysisResult {
  const bgMeta = STORY3D_BACKGROUND_CATALOG[scene.backgroundId];
  const recommendations = Array.from(recommendationsMap.values()).sort((a, b) => {
    // Missing first, then in_background, then present_prop
    const statusOrder = (s: PropPresenceStatus) =>
      s === "missing" ? 0 : s === "in_background" ? 1 : 2;
    const sDiff = statusOrder(a.status) - statusOrder(b.status);
    if (sDiff !== 0) return sDiff;
    const pDiff = priorityRank(b.priority) - priorityRank(a.priority);
    if (pDiff !== 0) return pDiff;
    return b.score - a.score;
  });

  const missingCount = recommendations.filter((r) => r.status === "missing").length;
  const requiredMissingCount = recommendations.filter(
    (r) => r.status === "missing" && r.priority === "required"
  ).length;
  const presentPropCount = recommendations.filter((r) => r.status === "present_prop").length;
  const inBackgroundCount = recommendations.filter((r) => r.status === "in_background").length;

  let summaryKm = customSummaryKm?.trim() || "";
  if (!summaryKm) {
    if (recommendations.length === 0) {
      summaryKm = `ឈុតទី ${sceneIndex + 1} មិនទាន់មានពាក្យគន្លឹះវត្ថុច្បាស់ទេ — អាចសរសេរសន្ទនាបន្ថែម ឬចុច «AI វិភាគជ្រៅ» ដើម្បីរកវត្ថុ។`;
    } else if (missingCount === 0) {
      summaryKm = `ឈុតទី ${sceneIndex + 1} មានវត្ថុសំខាន់ៗគ្រប់គ្រាន់ហើយ (${presentPropCount} វត្ថុបន្ថែម · ${inBackgroundCount} មានក្នុងផ្ទៃខាងក្រោយ)។`;
    } else {
      const themePreview = Array.from(detectedThemes).slice(0, 2).join(" & ");
      summaryKm = `វិភាគអត្ថន័យឈុតទី ${sceneIndex + 1}${themePreview ? ` (${themePreview})` : ""}៖ រកឃើញខ្វះ ${missingCount} វត្ថុ${requiredMissingCount > 0 ? ` (ចាំបាច់ ${requiredMissingCount})` : ""} — អាចចុចដាក់ដោយស្វ័យប្រវត្តិបានភ្លាមៗ។`;
    }
  }

  return {
    sceneId: scene.id,
    sceneIndex,
    sceneTitleKm: scene.titleKm,
    backgroundId: scene.backgroundId,
    backgroundLabelKm: bgMeta?.labelKm ?? scene.backgroundId,
    summaryKm,
    detectedThemesKm: Array.from(detectedThemes).slice(0, 6),
    recommendations,
    missingCount,
    presentPropCount,
    inBackgroundCount,
    requiredMissingCount,
    sourceMode,
  };
}

/**
 * Instant, deterministic Khmer + English semantic analyzer for one 3D scene.
 * Inspects scene title, dialogue subtitle, background stage, and actor actions
 * to determine what props are needed, what is already placed/in-background, and what is missing.
 */
export function analyzeSceneStoryProps(
  scene: Story3DScene,
  sceneIndex = 0
): ScenePropAnalysisResult {
  const existingProps = scene.props ?? [];
  const text = buildCombinedSceneText(scene);
  const directText = `${scene.titleKm}\n${scene.subtitleText}`;
  const recommendationsMap = new Map<Story3DScenePropType, ScenePropRecommendation>();
  const detectedThemes = new Set<string>();

  for (const rule of SEMANTIC_PROP_RULES) {
    const directMatch = directText.match(rule.pattern);
    const fullMatch = directMatch ?? text.match(rule.pattern);
    if (!fullMatch) continue;
    const isDirect = Boolean(directMatch);
    if (rule.themeKm && isDirect) {
      detectedThemes.add(rule.themeKm);
    }
    const evidence = extractEvidenceSnippet(isDirect ? directText : text, rule.pattern);

    for (const candidate of rule.props) {
      const meta = STORY3D_SCENE_PROP_CATALOG[candidate.propType];
      if (!meta) continue;
      const adjustedScore = candidate.weight + (isDirect ? 10 : -12);
      const existing = recommendationsMap.get(candidate.propType);
      if (existing && existing.score >= adjustedScore) continue;

      recommendationsMap.set(candidate.propType, {
        propType: candidate.propType,
        category: meta.category,
        nameKm: meta.nameKm,
        categoryLabelKm: STORY3D_PROP_CATEGORY_META[meta.category].labelKm,
        priority: isDirect ? candidate.priority : "atmosphere",
        status: inferPresenceStatus(candidate.propType, existingProps, scene.backgroundId),
        reasonKm: candidate.reasonKm,
        evidenceText: evidence,
        score: adjustedScore,
        source: "local",
      });
    }
  }

  // Actor action semantic inference (non-redundant visual storytelling cues)
  for (const actor of scene.actors) {
    if (actor.action === "sampeah_rest" && !recommendationsMap.has("dining_set_low_mat")) {
      const meta = STORY3D_SCENE_PROP_CATALOG.dining_set_low_mat;
      recommendationsMap.set("dining_set_low_mat", {
        propType: "dining_set_low_mat",
        category: meta.category,
        nameKm: meta.nameKm,
        categoryLabelKm: STORY3D_PROP_CATEGORY_META[meta.category].labelKm,
        priority: "recommended",
        status: inferPresenceStatus("dining_set_low_mat", existingProps, scene.backgroundId),
        reasonKm: "តួអង្គកំពុងធ្វើកាយវិការអង្គុយសំពះ — គួរមានកន្ទេលអង្គុយបែបខ្មែរ",
        evidenceText: "អង្គុយសំពះ",
        score: 70,
        source: "local",
      });
    } else if (actor.action === "walk_drink" && !recommendationsMap.has("plant_lotus")) {
      const meta = STORY3D_SCENE_PROP_CATALOG.plant_lotus;
      recommendationsMap.set("plant_lotus", {
        propType: "plant_lotus",
        category: meta.category,
        nameKm: meta.nameKm,
        categoryLabelKm: STORY3D_PROP_CATEGORY_META[meta.category].labelKm,
        priority: "recommended",
        status: inferPresenceStatus("plant_lotus", existingProps, scene.backgroundId),
        reasonKm: "តួអង្គកំពុងដើរផឹកទឹក — ផ្កាឈូកជួយបញ្ជាក់មាត់ទឹក",
        evidenceText: "ដើរផឹកទឹក",
        score: 69,
        source: "local",
      });
    } else if (actor.action === "sit_rest" && !recommendationsMap.has("dining_chair_wood")) {
      const hasTableOrMat =
        recommendationsMap.has("dining_set_wood_khmer") ||
        recommendationsMap.has("dining_set_low_mat") ||
        recommendationsMap.has("dining_set_cafe_bistro") ||
        existingProps.some((p) => p.propType.startsWith("dining_set_"));
      if (!hasTableOrMat) {
        const meta = STORY3D_SCENE_PROP_CATALOG.dining_chair_wood;
        recommendationsMap.set("dining_chair_wood", {
          propType: "dining_chair_wood",
          category: meta.category,
          nameKm: meta.nameKm,
          categoryLabelKm: STORY3D_PROP_CATEGORY_META[meta.category].labelKm,
          priority: "recommended",
          status: inferPresenceStatus("dining_chair_wood", existingProps, scene.backgroundId),
          reasonKm: "តួអង្គមានកាយវិការអង្គុយ — គួរមានកៅអីឈើសម្រាប់អង្គុយ",
          evidenceText: "អង្គុយ",
          score: 71,
          source: "local",
        });
      }
    }
  }

  // Fallback smart atmosphere cue based on lighting/weather when scene has very short text
  if (scene.weather) {
    if (scene.weather.rainEnabled && !recommendationsMap.has("house_khmer_stilt")) {
      const meta = STORY3D_SCENE_PROP_CATALOG.house_khmer_stilt;
      recommendationsMap.set("house_khmer_stilt", {
        propType: "house_khmer_stilt",
        category: meta.category,
        nameKm: meta.nameKm,
        categoryLabelKm: STORY3D_PROP_CATEGORY_META[meta.category].labelKm,
        priority: "atmosphere",
        status: inferPresenceStatus("house_khmer_stilt", existingProps, scene.backgroundId),
        reasonKm: "ឈុតមានភ្លៀងធ្លាក់ — ផ្ទះឈើជួយបង្កើតកន្លែងជ្រកភ្លៀង",
        evidenceText: "អាកាសធាតុភ្លៀង",
        score: 58,
        source: "local",
      });
    }
    if (scene.weather.petalsEnabled && !recommendationsMap.has("tree_sakura")) {
      const meta = STORY3D_SCENE_PROP_CATALOG.tree_sakura;
      recommendationsMap.set("tree_sakura", {
        propType: "tree_sakura",
        category: meta.category,
        nameKm: meta.nameKm,
        categoryLabelKm: STORY3D_PROP_CATEGORY_META[meta.category].labelKm,
        priority: "recommended",
        status: inferPresenceStatus("tree_sakura", existingProps, scene.backgroundId),
        reasonKm: "ផ្កាសាគូរ៉ាកំពុងធ្លាក់ — គួរមានដើមសាគូរ៉ាស៊ីគ្នា",
        evidenceText: "ផ្កាសាគូរ៉ា",
        score: 76,
        source: "local",
      });
    }
    if (scene.weather.firefliesEnabled && !recommendationsMap.has("plant_lantern")) {
      const meta = STORY3D_SCENE_PROP_CATALOG.plant_lantern;
      recommendationsMap.set("plant_lantern", {
        propType: "plant_lantern",
        category: meta.category,
        nameKm: meta.nameKm,
        categoryLabelKm: STORY3D_PROP_CATEGORY_META[meta.category].labelKm,
        priority: "atmosphere",
        status: inferPresenceStatus("plant_lantern", existingProps, scene.backgroundId),
        reasonKm: "មានអំពិលអំពែកពេលយប់ — ចង្កៀងភ្លើងជួយបង្កើនបរិយាកាសវេទមន្ត",
        evidenceText: "អំពិលអំពែក",
        score: 64,
        source: "local",
      });
    }
  }

  return finalizeAnalysisResult(scene, sceneIndex, recommendationsMap, detectedThemes, "local");
}

/**
 * Merges Gemini AI semantic prop analysis into the local result, validating
 * every suggested propType against the real 3D prop catalog.
 */
export function mergeAiScenePropSuggestions(
  scene: Story3DScene,
  sceneIndex: number,
  localResult: ScenePropAnalysisResult,
  aiPayload: AiScenePropAnalysisPayload
): ScenePropAnalysisResult {
  const existingProps = scene.props ?? [];
  const map = new Map<Story3DScenePropType, ScenePropRecommendation>();
  for (const r of localResult.recommendations) {
    map.set(r.propType, {
      ...r,
      status: inferPresenceStatus(r.propType, existingProps, scene.backgroundId),
    });
  }
  const themes = new Set<string>(localResult.detectedThemesKm);
  if (Array.isArray(aiPayload.detectedThemesKm)) {
    for (const t of aiPayload.detectedThemesKm) {
      if (typeof t === "string" && t.trim()) themes.add(t.trim().slice(0, 36));
    }
  }

  if (Array.isArray(aiPayload.suggestions)) {
    aiPayload.suggestions.forEach((item, idx) => {
      if (!item || !isValidStory3DScenePropType(item.propType)) return;
      const meta = STORY3D_SCENE_PROP_CATALOG[item.propType];
      const priority = normalizePriority(item.priority);
      const baseScore = priorityRank(priority) * 32 + Math.max(0, 12 - idx);
      const reasonKm =
        typeof item.reasonKm === "string" && item.reasonKm.trim()
          ? item.reasonKm.trim().slice(0, 140)
          : `AI ណែនាំ ${meta.nameKm} ឱ្យស៊ីនឹងអត្ថន័យឈុត`;
      const evidenceText =
        typeof item.evidenceText === "string" ? item.evidenceText.trim().slice(0, 48) : "AI វិភាគ";

      map.set(item.propType, {
        propType: item.propType,
        category: meta.category,
        nameKm: meta.nameKm,
        categoryLabelKm: STORY3D_PROP_CATEGORY_META[meta.category].labelKm,
        priority,
        status: inferPresenceStatus(item.propType, existingProps, scene.backgroundId),
        reasonKm,
        evidenceText,
        score: Math.max(baseScore, (map.get(item.propType)?.score ?? 0) + 12),
        source: "ai",
      });
    });
  }

  return finalizeAnalysisResult(
    scene,
    sceneIndex,
    map,
    themes,
    "ai_hybrid",
    aiPayload.summaryKm
  );
}

/**
 * Analyzes every scene in a Story 3D project independently.
 */
export function analyzeProjectSceneProps(project: Story3DProject): ProjectScenePropsAnalysis {
  const scenes = project.scenes.map((sc, idx) => analyzeSceneStoryProps(sc, idx));
  let totalMissingCount = 0;
  let totalRequiredMissingCount = 0;
  let scenesWithMissingCount = 0;

  for (const res of scenes) {
    totalMissingCount += res.missingCount;
    totalRequiredMissingCount += res.requiredMissingCount;
    if (res.missingCount > 0) scenesWithMissingCount += 1;
  }

  return {
    scenes,
    totalMissingCount,
    totalRequiredMissingCount,
    scenesWithMissingCount,
  };
}

function createAutoPropUid(): string {
  return `auto-prop-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function isPositionClear(
  x: number,
  z: number,
  minRadius: number,
  actors: ReadonlyArray<{ x: number; z: number }>,
  occupiedProps: ReadonlyArray<{ x: number; z: number; radius: number }>
): boolean {
  for (const a of actors) {
    if (Math.hypot(x - a.x, z - a.z) < Math.max(1.15, minRadius + 0.55)) {
      return false;
    }
  }
  for (const p of occupiedProps) {
    if (Math.hypot(x - p.x, z - p.z) < Math.max(0.85, (minRadius + p.radius) * 0.78)) {
      return false;
    }
  }
  return true;
}

function pickBestCandidateSlot(
  candidates: ReadonlyArray<{ x: number; z: number; rotationDeg: number }>,
  ringRadius: number,
  actors: ReadonlyArray<{ x: number; z: number }>,
  occupiedProps: ReadonlyArray<{ x: number; z: number; radius: number }>
): { x: number; z: number; rotationDeg: number } {
  for (const c of candidates) {
    const safe = clampPropXZ(c.x, c.z);
    if (isPositionClear(safe.x, safe.z, ringRadius, actors, occupiedProps)) {
      return {
        x: Number(safe.x.toFixed(2)),
        z: Number(safe.z.toFixed(2)),
        rotationDeg: normalizePropRotationDeg(c.rotationDeg),
      };
    }
  }
  // Spiral fallback further outward so props NEVER overlap actors or each other
  for (let ring = 0; ring < 10; ring += 1) {
    const r = 2.8 + ring * 1.15;
    const steps = 24;
    for (let step = 0; step < steps; step += 1) {
      // Favor rear/side arcs first (-PI..0), then front flanks so camera sightlines stay open
      const angle =
        step < 14
          ? -Math.PI * 0.08 - (step / 14) * Math.PI * 0.84
          : Math.PI * 0.08 + ((step - 14) / 10) * Math.PI * 0.84;
      const sx = Math.cos(angle) * r;
      const sz = Math.sin(angle) * r - 0.8;
      const safe = clampPropXZ(sx, sz);
      if (isPositionClear(safe.x, safe.z, ringRadius, actors, occupiedProps)) {
        return {
          x: Number(safe.x.toFixed(2)),
          z: Number(safe.z.toFixed(2)),
          rotationDeg: 0,
        };
      }
    }
  }
  // Relaxed spacing fallback (still avoids stacking directly on top of another prop)
  const fallbackIdx = occupiedProps.length;
  const fallbackAngle = (fallbackIdx * 2.399963) % (Math.PI * 2);
  const fallbackRadius = 4.2 + (fallbackIdx % 8) * 0.85;
  const fallbackSafe = clampPropXZ(
    Math.cos(fallbackAngle) * fallbackRadius,
    Math.sin(fallbackAngle) * fallbackRadius - 0.8
  );
  return {
    x: Number(fallbackSafe.x.toFixed(2)),
    z: Number(fallbackSafe.z.toFixed(2)),
    rotationDeg: 0,
  };
}

function buildCategoryCandidates(
  propType: Story3DScenePropType,
  category: Story3DScenePropCategory,
  existingAll: readonly Story3DSceneProp[]
): ReadonlyArray<{ x: number; z: number; rotationDeg: number }> {
  // Place meals/drinks nicely beside an existing dining table if one is present
  const isSmallTableItem =
    propType.startsWith("meal_") ||
    propType.startsWith("drink_") ||
    propType === "kitchen_plate_set" ||
    propType === "kitchen_spoon_fork" ||
    propType === "kitchen_water_cup" ||
    propType === "kitchen_rice_bowl" ||
    propType === "kitchen_teapot_set" ||
    propType === "kitchen_food_tray";

  if (isSmallTableItem) {
    const table = existingAll.find(
      (p) =>
        p.propType.startsWith("dining_set_") ||
        p.propType === "kitchen_dining_table" ||
        p.propType === "kitchen_table"
    );
    if (table) {
      const tableMeta = STORY3D_SCENE_PROP_CATALOG[table.propType];
      const clearDist = Math.max(0.95, (tableMeta?.ringRadius ?? 1.0) * table.scale * 0.78 + 0.34);
      const diag = clearDist * 0.72;
      return [
        { x: table.x - diag, z: table.z + diag, rotationDeg: 0 },
        { x: table.x + diag, z: table.z + diag, rotationDeg: 0 },
        { x: table.x, z: table.z + clearDist, rotationDeg: 0 },
        { x: table.x - clearDist, z: table.z, rotationDeg: 0 },
        { x: table.x + clearDist, z: table.z, rotationDeg: 0 },
        { x: table.x - diag, z: table.z - diag, rotationDeg: 0 },
        { x: table.x + diag, z: table.z - diag, rotationDeg: 0 },
        { x: table.x, z: table.z - clearDist, rotationDeg: 0 },
      ];
    }
  }

  // Group meats near cooking station if present
  if (category === "meat") {
    const stove = existingAll.find(
      (p) =>
        p.propType === "kitchen_stove" ||
        p.propType === "kitchen_clay_stove" ||
        p.propType === "kitchen_bbq_grill" ||
        p.propType === "kitchen_table"
    );
    if (stove) {
      const stoveMeta = STORY3D_SCENE_PROP_CATALOG[stove.propType];
      const clearDist = Math.max(0.95, (stoveMeta?.ringRadius ?? 0.9) * stove.scale * 0.78 + 0.34);
      return [
        { x: stove.x + clearDist, z: stove.z + 0.1, rotationDeg: 0 },
        { x: stove.x - clearDist, z: stove.z + 0.1, rotationDeg: 0 },
        { x: stove.x + clearDist * 0.75, z: stove.z + clearDist * 0.75, rotationDeg: 0 },
        { x: stove.x - clearDist * 0.75, z: stove.z + clearDist * 0.75, rotationDeg: 0 },
      ];
    }
  }

  switch (category) {
    case "house":
      return [
        { x: -3.8, z: -4.4, rotationDeg: 18 },
        { x: 3.8, z: -4.4, rotationDeg: -18 },
        { x: 0, z: -5.2, rotationDeg: 0 },
        { x: -6.2, z: -3.8, rotationDeg: 28 },
        { x: 6.2, z: -3.8, rotationDeg: -28 },
      ];
    case "shop":
      return [
        { x: 3.8, z: -3.8, rotationDeg: -20 },
        { x: -3.8, z: -3.8, rotationDeg: 20 },
        { x: 0, z: -4.8, rotationDeg: 0 },
        { x: 6.0, z: -3.0, rotationDeg: -30 },
        { x: -6.0, z: -3.0, rotationDeg: 30 },
      ];
    case "road":
      return [
        { x: 0, z: 0.4, rotationDeg: 0 },
        { x: -4.0, z: 0.4, rotationDeg: 0 },
        { x: 4.0, z: 0.4, rotationDeg: 0 },
      ];
    case "bridge":
      return [
        { x: 0, z: -2.4, rotationDeg: 0 },
        { x: -3.6, z: -2.4, rotationDeg: 0 },
        { x: 3.6, z: -2.4, rotationDeg: 0 },
      ];
    case "fence":
      return propType.startsWith("gate_")
        ? [
            { x: 0, z: -3.2, rotationDeg: 0 },
            { x: -2.8, z: -3.2, rotationDeg: 0 },
            { x: 2.8, z: -3.2, rotationDeg: 0 },
          ]
        : [
            { x: -3.2, z: -3.0, rotationDeg: 0 },
            { x: 3.2, z: -3.0, rotationDeg: 0 },
            { x: -5.4, z: -2.8, rotationDeg: 0 },
            { x: 5.4, z: -2.8, rotationDeg: 0 },
          ];
    case "tree":
    case "fruit_tree":
      return [
        { x: -3.9, z: -1.8, rotationDeg: 0 },
        { x: 3.9, z: -1.8, rotationDeg: 0 },
        { x: -4.8, z: -3.4, rotationDeg: 0 },
        { x: 4.8, z: -3.4, rotationDeg: 0 },
        { x: -2.8, z: -3.8, rotationDeg: 0 },
        { x: 2.8, z: -3.8, rotationDeg: 0 },
      ];
    case "plant":
      return [
        { x: -2.4, z: -1.4, rotationDeg: 0 },
        { x: 2.4, z: -1.4, rotationDeg: 0 },
        { x: -3.1, z: 0.6, rotationDeg: 0 },
        { x: 3.1, z: 0.6, rotationDeg: 0 },
        { x: -1.8, z: -2.6, rotationDeg: 0 },
        { x: 1.8, z: -2.6, rotationDeg: 0 },
      ];
    case "kitchen":
      return [
        { x: 2.3, z: -1.7, rotationDeg: -15 },
        { x: 3.4, z: -1.5, rotationDeg: -15 },
        { x: 1.5, z: -2.1, rotationDeg: -10 },
        { x: -2.3, z: -1.7, rotationDeg: 15 },
        { x: -3.4, z: -1.5, rotationDeg: 15 },
        { x: 2.8, z: -0.6, rotationDeg: -20 },
      ];
    case "meat":
      return [
        { x: 2.6, z: -0.9, rotationDeg: 0 },
        { x: 1.8, z: -1.3, rotationDeg: 0 },
        { x: -2.6, z: -0.9, rotationDeg: 0 },
        { x: -1.8, z: -1.3, rotationDeg: 0 },
      ];
    case "dining":
      return [
        { x: 0, z: -1.5, rotationDeg: 0 },
        { x: -2.1, z: -0.9, rotationDeg: 12 },
        { x: 2.1, z: -0.9, rotationDeg: -12 },
        { x: 0, z: 1.35, rotationDeg: 0 },
        { x: -1.6, z: -2.3, rotationDeg: 0 },
        { x: 1.6, z: -2.3, rotationDeg: 0 },
      ];
    case "electronics":
      return [
        { x: 0, z: -1.6, rotationDeg: 0 },
        { x: -1.7, z: -1.2, rotationDeg: 14 },
        { x: 1.7, z: -1.2, rotationDeg: -14 },
        { x: -2.6, z: -0.4, rotationDeg: 22 },
        { x: 2.6, z: -0.4, rotationDeg: -22 },
      ];
    case "weapons":
      return [
        { x: 0, z: -1.5, rotationDeg: 0 },
        { x: -1.6, z: -1.2, rotationDeg: 12 },
        { x: 1.6, z: -1.2, rotationDeg: -12 },
        { x: -2.5, z: -0.3, rotationDeg: 20 },
        { x: 2.5, z: -0.3, rotationDeg: -20 },
      ];
    case "fire":
      return [
        { x: 0, z: -1.8, rotationDeg: 0 },
        { x: -2.1, z: -1.4, rotationDeg: 10 },
        { x: 2.1, z: -1.4, rotationDeg: -10 },
        { x: -3.0, z: 0.2, rotationDeg: 18 },
        { x: 3.0, z: 0.2, rotationDeg: -18 },
      ];
    case "water":
      return [
        { x: 0, z: -2.0, rotationDeg: 0 },
        { x: -2.2, z: -1.5, rotationDeg: 8 },
        { x: 2.2, z: -1.5, rotationDeg: -8 },
        { x: -3.1, z: 0.4, rotationDeg: 16 },
        { x: 3.1, z: 0.4, rotationDeg: -16 },
      ];
    case "farm":
      return [
        { x: 0, z: -2.2, rotationDeg: 0 },
        { x: -2.4, z: -1.6, rotationDeg: 6 },
        { x: 2.4, z: -1.6, rotationDeg: -6 },
        { x: -3.3, z: 0.5, rotationDeg: 12 },
        { x: 3.3, z: 0.5, rotationDeg: -12 },
      ];
    case "construction":
      return [
        { x: 0.4, z: -2.1, rotationDeg: 0 },
        { x: -2.3, z: -1.5, rotationDeg: 12 },
        { x: 2.6, z: -1.4, rotationDeg: -12 },
        { x: -3.2, z: 0.6, rotationDeg: 20 },
        { x: 3.2, z: 0.6, rotationDeg: -20 },
      ];
    case "pets":
      return [
        { x: -0.6, z: -1.6, rotationDeg: 14 },
        { x: 1.4, z: -1.5, rotationDeg: -18 },
        { x: -2.1, z: -0.8, rotationDeg: 22 },
        { x: 2.3, z: -0.6, rotationDeg: -24 },
        { x: 0.2, z: 1.4, rotationDeg: 0 },
      ];
    case "khmer_music":
      return [
        { x: -2.4, z: -1.6, rotationDeg: 26 },
        { x: 2.4, z: -1.6, rotationDeg: -26 },
        { x: 0, z: -2.4, rotationDeg: 0 },
        { x: -3.2, z: 0.4, rotationDeg: 40 },
        { x: 3.2, z: 0.4, rotationDeg: -40 },
      ];
  }
}

/**
 * Automatically grabs and places the specified missing props into a scene
 * with smart semantic spatial zoning (never stacking on actors or existing props).
 * Skips exact propTypes that already exist in the scene.
 */
export function applyAutoPropsToScene(
  scene: Story3DScene,
  propTypes: readonly Story3DScenePropType[]
): {
  nextScene: Story3DScene;
  addedProps: Story3DSceneProp[];
  skippedTypes: Story3DScenePropType[];
} {
  const existingProps = scene.props ?? [];
  const workingProps: Story3DSceneProp[] = [...existingProps];
  const addedProps: Story3DSceneProp[] = [];
  const skippedTypes: Story3DScenePropType[] = [];

  const seenTypes = new Set<Story3DScenePropType>(existingProps.map((p) => p.propType));
  const occupied = existingProps.map((p) => {
    const m = STORY3D_SCENE_PROP_CATALOG[p.propType];
    return { x: p.x, z: p.z, radius: (m?.ringRadius ?? 0.8) * p.scale };
  });

  // Sort larger structures (houses, shops, dining sets) first so smaller props cluster sensibly around them
  const ordered = Array.from(new Set(propTypes)).sort((a, b) => {
    const catRank = (t: Story3DScenePropType) => {
      const c = STORY3D_SCENE_PROP_CATALOG[t]?.category;
      if (c === "road" || c === "bridge") return 0;
      if (c === "house" || c === "shop") return 1;
      if (c === "fence") return 2;
      if (c === "dining" && (t.startsWith("dining_set_") || t === "dining_chair_wood")) return 3;
      if (c === "kitchen" && (t === "kitchen_table" || t === "kitchen_stove" || t === "kitchen_clay_stove" || t === "kitchen_bbq_grill")) return 3;
      if (c === "tree" || c === "fruit_tree") return 4;
      if (c === "plant") return 5;
      return 6;
    };
    return catRank(a) - catRank(b);
  });

  for (const propType of ordered) {
    if (!isValidStory3DScenePropType(propType)) continue;
    if (seenTypes.has(propType)) {
      skippedTypes.push(propType);
      continue;
    }
    const meta = STORY3D_SCENE_PROP_CATALOG[propType];
    const isSmallItem =
      propType.startsWith("meal_") ||
      propType.startsWith("drink_") ||
      propType.startsWith("meat_") ||
      propType === "kitchen_plate_set" ||
      propType === "kitchen_spoon_fork" ||
      propType === "kitchen_water_cup" ||
      propType === "kitchen_rice_bowl" ||
      propType === "kitchen_teapot_set" ||
      propType === "kitchen_food_tray";

    const candidates = buildCategoryCandidates(propType, meta.category, workingProps);
    const slot = pickBestCandidateSlot(
      candidates,
      isSmallItem ? 0.3 : meta.ringRadius * meta.defaultScale,
      scene.actors,
      occupied
    );

    const newProp: Story3DSceneProp = {
      id: createAutoPropUid(),
      propType,
      x: slot.x,
      z: slot.z,
      rotationDeg: slot.rotationDeg,
      scale: meta.defaultScale,
    };
    workingProps.push(newProp);
    addedProps.push(newProp);
    seenTypes.add(propType);
    occupied.push({
      x: newProp.x,
      z: newProp.z,
      radius: isSmallItem ? 0.35 : meta.ringRadius * newProp.scale,
    });
  }

  return {
    nextScene:
      addedProps.length > 0
        ? { ...scene, props: workingProps }
        : scene,
    addedProps,
    skippedTypes,
  };
}

/**
 * Builds the request body sent to `/api/story3d/analyze-scene-props` for deeper
 * semantic AI scene understanding.
 */
export function buildScenePropAnalysisRequestBody(
  scene: Story3DScene,
  sceneIndex: number,
  projectTitleKm: string
) {
  const bgMeta = STORY3D_BACKGROUND_CATALOG[scene.backgroundId];
  return {
    projectTitleKm: projectTitleKm.slice(0, 120),
    sceneIndex,
    sceneTitleKm: scene.titleKm.slice(0, 120),
    subtitleText: scene.subtitleText.slice(0, 600),
    backgroundId: scene.backgroundId,
    backgroundLabelKm: bgMeta?.labelKm ?? scene.backgroundId,
    actors: scene.actors.slice(0, 10).map((a) => ({
      nameKm: getStory3DCharacterMeta(a.characterId).nameKm,
      action: a.action,
      emotion: a.emotion,
    })),
    existingPropTypes: Array.from(new Set((scene.props ?? []).map((p) => p.propType))).slice(0, 60),
    backgroundIncludedPropTypes: BACKGROUND_INCLUDED_PROP_TYPES[scene.backgroundId] ?? [],
  };
}
