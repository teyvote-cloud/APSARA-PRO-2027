export type Story3DScenePropCategory =
  | "road"
  | "bridge"
  | "house"
  | "fence"
  | "shop"
  | "tree"
  | "fruit_tree"
  | "plant"
  | "kitchen"
  | "meat"
  | "dining"
  | "electronics"
  | "weapons"
  | "fire"
  | "water"
  | "farm"
  | "construction"
  | "pets"
  | "khmer_music";

export const STORY3D_PROP_CATEGORIES: readonly Story3DScenePropCategory[] = [
  "road",
  "bridge",
  "house",
  "fence",
  "shop",
  "tree",
  "fruit_tree",
  "plant",
  "kitchen",
  "meat",
  "dining",
  "electronics",
  "weapons",
  "fire",
  "water",
  "farm",
  "construction",
  "pets",
  "khmer_music",
] as const;

export const STORY3D_PROP_CATEGORY_META: Record<
  Story3DScenePropCategory,
  { id: Story3DScenePropCategory; labelKm: string; accentClass: string; badgeClass: string }
> = {
  road: {
    id: "road",
    labelKm: "ផ្លូវ",
    accentClass: "text-slate-200",
    badgeClass: "bg-slate-500/18 border-slate-400/35 text-slate-100 hover:bg-slate-500/30",
  },
  bridge: {
    id: "bridge",
    labelKm: "ស្ពាន",
    accentClass: "text-amber-300",
    badgeClass: "bg-amber-500/15 border-amber-400/35 text-amber-100 hover:bg-amber-500/28",
  },
  house: {
    id: "house",
    labelKm: "ផ្ទះ",
    accentClass: "text-orange-300",
    badgeClass: "bg-orange-500/15 border-orange-400/35 text-orange-100 hover:bg-orange-500/28",
  },
  fence: {
    id: "fence",
    labelKm: "របង & ខ្លោងទ្វារ",
    accentClass: "text-amber-300",
    badgeClass: "bg-amber-500/15 border-amber-400/35 text-amber-100 hover:bg-amber-500/28",
  },
  shop: {
    id: "shop",
    labelKm: "ហាង",
    accentClass: "text-rose-300",
    badgeClass: "bg-rose-500/15 border-rose-400/35 text-rose-100 hover:bg-rose-500/28",
  },
  tree: {
    id: "tree",
    labelKm: "ដើមឈើ",
    accentClass: "text-emerald-300",
    badgeClass: "bg-emerald-500/15 border-emerald-400/35 text-emerald-100 hover:bg-emerald-500/28",
  },
  fruit_tree: {
    id: "fruit_tree",
    labelKm: "ដើមឈើហូបផ្លែ",
    accentClass: "text-amber-300",
    badgeClass: "bg-amber-500/16 border-amber-400/40 text-amber-100 hover:bg-amber-500/30",
  },
  plant: {
    id: "plant",
    labelKm: "រុក្ខជាតិ",
    accentClass: "text-lime-300",
    badgeClass: "bg-lime-500/15 border-lime-400/35 text-lime-100 hover:bg-lime-500/28",
  },
  kitchen: {
    id: "kitchen",
    labelKm: "ផ្ទះបាយ",
    accentClass: "text-amber-200",
    badgeClass: "bg-amber-600/18 border-amber-400/40 text-amber-100 hover:bg-amber-500/30",
  },
  meat: {
    id: "meat",
    labelKm: "សាច់ធ្វើម្ហូប",
    accentClass: "text-rose-300",
    badgeClass: "bg-rose-600/18 border-rose-400/40 text-rose-100 hover:bg-rose-500/30",
  },
  dining: {
    id: "dining",
    labelKm: "តុ & អាហារញ៉ាំ",
    accentClass: "text-amber-300",
    badgeClass: "bg-amber-600/20 border-amber-400/45 text-amber-100 hover:bg-amber-500/32",
  },
  electronics: {
    id: "electronics",
    labelKm: "ទូរស័ព្ទ & អេឡិចត្រូនិក",
    accentClass: "text-cyan-300",
    badgeClass: "bg-cyan-500/16 border-cyan-400/40 text-cyan-100 hover:bg-cyan-500/30",
  },
  weapons: {
    id: "weapons",
    labelKm: "អាវុធ & កាំភ្លើង",
    accentClass: "text-amber-300",
    badgeClass: "bg-amber-500/18 border-amber-400/45 text-amber-100 hover:bg-amber-500/30",
  },
  fire: {
    id: "fire",
    labelKm: "ភ្លើងឆេះ",
    accentClass: "text-orange-300",
    badgeClass: "bg-orange-500/20 border-orange-400/50 text-orange-100 hover:bg-orange-500/32",
  },
  water: {
    id: "water",
    labelKm: "ទឹក & ទឹកភ្លៀង",
    accentClass: "text-sky-300",
    badgeClass: "bg-sky-500/20 border-sky-400/50 text-sky-100 hover:bg-sky-500/32",
  },
  farm: {
    id: "farm",
    labelKm: "ស្រែចំការ & ស្រោចដំណាំ",
    accentClass: "text-lime-300",
    badgeClass: "bg-lime-500/20 border-lime-400/50 text-lime-100 hover:bg-lime-500/32",
  },
  construction: {
    id: "construction",
    labelKm: "ឧបករណ៍សាងសង់ផ្ទះ",
    accentClass: "text-amber-300",
    badgeClass: "bg-amber-500/20 border-amber-400/50 text-amber-100 hover:bg-amber-500/32",
  },
  pets: {
    id: "pets",
    labelKm: "សត្វចិញ្ចឹម",
    accentClass: "text-pink-300",
    badgeClass: "bg-pink-500/20 border-pink-400/50 text-pink-100 hover:bg-pink-500/32",
  },
  khmer_music: {
    id: "khmer_music",
    labelKm: "ឧបករណ៍តន្ត្រីខ្មែរ",
    accentClass: "text-amber-300",
    badgeClass: "bg-amber-500/20 border-amber-400/50 text-amber-100 hover:bg-amber-500/32",
  },
};

export const STORY3D_SCENE_PROP_TYPES = [
  // Roads
  "road_asphalt",
  "road_cobble",
  "road_dirt",
  "road_crosswalk",
  "road_boardwalk",
  "road_brick_path",
  "road_stepping_stone",
  "road_sidewalk",
  // Bridges
  "bridge_wood",
  "bridge_stone",
  "bridge_red_jp",
  "bridge_bamboo",
  "bridge_concrete",
  "bridge_stepping_stone",
  // Houses (Traditional / Ancient + Modern / Contemporary)
  "house_khmer_stilt",
  "house_khmer_roong_doeung",
  "house_khmer_kantaing",
  "house_angkor_stone",
  "house_cottage",
  "house_japanese",
  "house_chinese_courtyard",
  "house_modern",
  "house_luxury_villa",
  "house_townhouse",
  "house_glass_villa",
  "house_tropical_modern",
  "house_duplex_loft",
  "house_aframe_cabin",
  // Fences & house gates
  "fence_khmer_wood",
  "fence_bamboo",
  "fence_brick_wall",
  "fence_modern_iron",
  "fence_hedge",
  "fence_white_picket",
  "gate_khmer_arch",
  "gate_iron_pillar",
  "gate_garden_arch",
  "gate_japanese_torii",
  "gate_bamboo",
  "gate_modern_slide",
  // Shops
  "shop_khmer_stall",
  "shop_cafe",
  "shop_bakery",
  "shop_ramen",
  "shop_grocery",
  "shop_clothing",
  "shop_pharmacy",
  "shop_flower",
  "shop_bookstore",
  "shop_fruit_market",
  "shop_juice_boba",
  "shop_electronics",
  "shop_hardware",
  "shop_jewelry",
  "shop_pet",
  "shop_toy",
  // Trees
  "tree_palm",
  "tree_sakura",
  "tree_pine",
  "tree_broadleaf",
  "tree_banana",
  "tree_bamboo",
  "tree_bodhi",
  "tree_champa",
  "tree_flamboyant",
  "tree_willow",
  // Fruit trees (interactive pick-and-eat)
  "fruit_mango",
  "fruit_coconut",
  "fruit_banana",
  "fruit_durian",
  "fruit_rambutan",
  "fruit_mangosteen",
  "fruit_longan",
  "fruit_apple",
  "fruit_orange",
  "fruit_guava",
  "fruit_papaya",
  "fruit_jackfruit",
  "fruit_dragonfruit",
  "fruit_strawberry",
  // Plants & garden details
  "plant_bush",
  "plant_flower_bed",
  "plant_rice_patch",
  "plant_fern",
  "plant_lotus",
  "plant_rocks",
  "plant_lantern",
  // Edible fruit-bearing plants (low bushes, vines, trellises, ground melons)
  "plant_watermelon",
  "plant_cantaloupe",
  "plant_pineapple",
  "plant_tomato",
  "plant_chili",
  "plant_eggplant",
  "plant_cucumber",
  "plant_pumpkin",
  "plant_grape",
  "plant_passionfruit",
  "plant_blueberry",
  "plant_corn",
  "plant_bell_pepper",
  "plant_winter_melon",
  // Edible vegetable plants (leafy greens, brassicas, roots, pods, trellises)
  "veg_cabbage",
  "veg_bok_choy",
  "veg_morning_glory",
  "veg_lettuce",
  "veg_broccoli",
  "veg_cauliflower",
  "veg_carrot",
  "veg_radish",
  "veg_onion",
  "veg_yardlong_bean",
  "veg_bitter_melon",
  "veg_sponge_gourd",
  "veg_okra",
  "veg_taro",
  // Kitchen
  "kitchen_stove",
  "kitchen_clay_stove",
  "kitchen_pot_steam",
  "kitchen_rice_cooker",
  "kitchen_pan_wok",
  "kitchen_table",
  "kitchen_chopping_board",
  "kitchen_fridge",
  "kitchen_sink",
  "kitchen_dish_rack",
  "kitchen_water_jar",
  "kitchen_spice_basket",
  "kitchen_dining_table",
  "kitchen_dining_chair",
  "kitchen_plate_set",
  "kitchen_spoon_fork",
  "kitchen_water_cup",
  "kitchen_rice_bowl",
  "kitchen_teapot_set",
  "kitchen_kettle",
  "kitchen_ladle_spatula",
  "kitchen_food_tray",
  "kitchen_bbq_grill",
  // Cooking Meats & Seafood (interactive pick -> cook -> eat)
  "meat_beef",
  "meat_pork",
  "meat_pork_ribs",
  "meat_chicken",
  "meat_chicken_wing",
  "meat_duck",
  "meat_lamb",
  "meat_fish",
  "meat_salmon",
  "meat_shrimp",
  "meat_crab",
  "meat_squid",
  "meat_sausage",
  "meat_meatball",
  "meat_skewer",
  "meat_egg",
  // Dining tables, chairs, rice/noodle dishes, Khmer soups & drinks (interactive sit -> eat/drink)
  "dining_set_wood_khmer",
  "dining_set_round_feast",
  "dining_set_cafe_bistro",
  "dining_set_low_mat",
  "dining_chair_wood",
  "dining_stool_round",
  "meal_steamed_rice",
  "meal_fried_rice",
  "meal_lok_lak",
  "meal_kuy_teav",
  "meal_amok_fish",
  "meal_somlor_korkor",
  "meal_curry_soup",
  "meal_stirfry_veggie",
  "drink_pure_water",
  "drink_coconut",
  "drink_iced_coffee",
  "drink_orange_juice",
  "drink_hot_tea",
  "drink_smoothie",
  // Modern electronics: Smartphones, Computers, TVs & Tablets (all variants)
  "phone_flagship_pro",
  "phone_foldable_book",
  "phone_flip_compact",
  "phone_gaming_rgb",
  "phone_budget_dual",
  "phone_rugged_outdoor",
  "phone_camera_ultra",
  "phone_charging_dock",
  "pc_desktop_office",
  "pc_gaming_rgb",
  "pc_all_in_one",
  "pc_ultrawide_studio",
  "pc_laptop_ultrabook",
  "pc_laptop_gaming",
  "pc_workstation_dual",
  "pc_mini_server",
  "tv_smart_oled_wall",
  "tv_4k_stand_modern",
  "tv_curved_cinema",
  "tv_home_theater",
  "tv_outdoor_led_billboard",
  "tv_easel_frame",
  "tv_retro_crt",
  "tv_portable_rolling",
  "tablet_pro_stylus",
  "tablet_keyboard_folio",
  "tablet_drawing_pen",
  "tablet_kids_rugged",
  "tablet_mini_reader",
  "tablet_pos_kiosk",
  "tablet_foldable_wide",
  "tablet_wall_smarthome",
  // Interactive animated handheld weapons, firearms & armory props
  "weapon_pistol_9mm",
  "weapon_revolver_gold",
  "weapon_assault_rifle",
  "weapon_sniper_scope",
  "weapon_shotgun_pump",
  "weapon_smg_compact",
  "weapon_rocket_rpg",
  "weapon_minigun_stand",
  "weapon_bow_compound",
  "weapon_katana_sword",
  "weapon_khmer_sword_shield",
  "weapon_grenade_plasma_rack",
  // Interactive animated 3D fire, flame, ember & smoke props
  "fire_campfire",
  "fire_bonfire_giant",
  "fire_torch_bamboo",
  "fire_brazier_khmer",
  "fire_candle_cluster",
  "fire_oil_lantern",
  "fire_house_blaze",
  "fire_forest_wildfire",
  "fire_barrel_drum",
  "fire_lava_fissure",
  "fire_gas_flamethrower",
  "fire_magic_blue",
  // Interactive animated 3D water, rainstorm, waterfall & crop irrigation props
  "water_pond_lotus",
  "water_fountain_tier",
  "water_waterfall_cliff",
  "water_river_stream",
  "water_rain_cloud",
  "water_rain_heavy_storm",
  "water_sprinkler_lawn",
  "water_drip_irrigation",
  "water_watering_can",
  "water_well_bucket",
  "water_pump_hand",
  "water_spray_mist_arch",
  // Interactive animated 3D farming tools & crop-watering irrigation props
  "farm_plough_ox",
  "farm_hoe_shovel",
  "farm_sickle_rice_sheaf",
  "farm_wheelbarrow_harvest",
  "farm_power_tiller",
  "farm_water_wheel_noria",
  "farm_sprinkler_boom",
  "farm_backpack_sprayer",
  "farm_water_tank_solar",
  "farm_rice_thresher",
  "farm_irrigation_pump_motor",
  "farm_paddy_bed_sprouts",
  // Interactive animated 3D house construction tools & heavy equipment
  "build_concrete_mixer",
  "build_excavator_mini",
  "build_table_saw",
  "build_hammer_toolbox",
  "build_drill_driver",
  "build_welder_station",
  "build_scaffolding_tower",
  "build_wheelbarrow_brick",
  "build_brick_wall_trowel",
  "build_ladder_paint_roller",
  "build_generator_light",
  "build_pile_wood_rebar",
  "build_tower_crane",
  "build_road_roller",
  "build_jackhammer_station",
  "build_safety_barricade",
  "build_roof_truss_frame",
  "build_tile_cutter_bench",
  "build_site_office_cabin",
  "build_concrete_pillar_form",
  // Interactive animated 3D pets & domesticated animals
  "pet_dog_golden",
  "pet_dog_puppy",
  "pet_cat_orange",
  "pet_cat_white_kitten",
  "pet_rabbit_floppy",
  "pet_chicken_rooster",
  "pet_hen_chicks",
  "pet_duck_family",
  "pet_pig_pink",
  "pet_cow_khmer",
  "pet_buffalo_water",
  "pet_goat_white",
  "pet_sheep_fluffy",
  "pet_horse_pony",
  "pet_parrot_macaw",
  "pet_goldfish_bowl",
  // Interactive animated 3D traditional Khmer musical instruments (all 4 classical families)
  "khmer_music_roneat_ek",
  "khmer_music_roneat_thung",
  "khmer_music_roneat_dek",
  "khmer_music_kong_vong_thom",
  "khmer_music_kong_vong_touch",
  "khmer_music_kong_chhmol",
  "khmer_music_takhe",
  "khmer_music_chapei",
  "khmer_music_tro_ou",
  "khmer_music_tro_sau",
  "khmer_music_tro_khmer",
  "khmer_music_khim",
  "khmer_music_khloy",
  "khmer_music_sralai",
  "khmer_music_pey_pok",
  "khmer_music_snao",
  "khmer_music_skor_thom",
  "khmer_music_sampho",
  "khmer_music_skor_dai",
  "khmer_music_chhing_krap",
  "khmer_music_skor_reang",
  "khmer_music_skor_dai_arak",
  "khmer_music_chhing_meas",
  "khmer_music_skor_yike",
  "khmer_music_krap_thom",
  "khmer_music_pin_angkor",
  "khmer_music_chapey_touch",
  "khmer_music_kong_skor",
  "khmer_music_pey_prabauh",
  "khmer_music_skor_chhayam",
] as const;

export type Story3DScenePropType = (typeof STORY3D_SCENE_PROP_TYPES)[number];

export interface Story3DScenePropMeta {
  type: Story3DScenePropType;
  category: Story3DScenePropCategory;
  nameKm: string;
  promptEn: string;
  defaultScale: number;
  ringRadius: number;
  /** Default step used when duplicating roads/bridges/hedges in a neat row */
  duplicateStepX: number;
  duplicateStepZ: number;
  hasWindSway?: boolean;
}

export const STORY3D_SCENE_PROP_CATALOG: Record<Story3DScenePropType, Story3DScenePropMeta> = {
  // Roads
  road_asphalt: {
    type: "road_asphalt",
    category: "road",
    nameKm: "ផ្លូវកៅស៊ូ",
    promptEn: "asphalt road lane with yellow center markings and stone curbs",
    defaultScale: 1,
    ringRadius: 1.5,
    duplicateStepX: 4.0,
    duplicateStepZ: 0,
  },
  road_cobble: {
    type: "road_cobble",
    category: "road",
    nameKm: "ផ្លូវថ្ម",
    promptEn: "cobblestone village street segment",
    defaultScale: 1,
    ringRadius: 1.4,
    duplicateStepX: 3.8,
    duplicateStepZ: 0,
  },
  road_dirt: {
    type: "road_dirt",
    category: "road",
    nameKm: "ផ្លូវដីភូមិ",
    promptEn: "warm ochre rural dirt road track",
    defaultScale: 1,
    ringRadius: 1.4,
    duplicateStepX: 4.0,
    duplicateStepZ: 0,
  },
  road_crosswalk: {
    type: "road_crosswalk",
    category: "road",
    nameKm: "ផ្លូវបំបែក / គំនូសឆ្លង",
    promptEn: "road crosswalk intersection with zebra stripes",
    defaultScale: 1,
    ringRadius: 1.5,
    duplicateStepX: 4.0,
    duplicateStepZ: 0,
  },
  road_boardwalk: {
    type: "road_boardwalk",
    category: "road",
    nameKm: "ផ្លូវក្ដារឈើ",
    promptEn: "wooden plank lakeside boardwalk walkway with low timber side rails",
    defaultScale: 1,
    ringRadius: 1.45,
    duplicateStepX: 3.8,
    duplicateStepZ: 0,
  },
  road_brick_path: {
    type: "road_brick_path",
    category: "road",
    nameKm: "ផ្លូវឥដ្ឋក្រហម",
    promptEn: "warm terracotta brick garden walkway edged with sandstone curbing",
    defaultScale: 1,
    ringRadius: 1.4,
    duplicateStepX: 3.8,
    duplicateStepZ: 0,
  },
  road_stepping_stone: {
    type: "road_stepping_stone",
    category: "road",
    nameKm: "ផ្លូវថ្មដំណើរសួន",
    promptEn: "natural mossy flagstone stepping stone garden path",
    defaultScale: 1,
    ringRadius: 1.35,
    duplicateStepX: 3.6,
    duplicateStepZ: 0,
  },
  road_sidewalk: {
    type: "road_sidewalk",
    category: "road",
    nameKm: "ចិញ្ចើមផ្លូវថ្ម",
    promptEn: "urban stone-tiled sidewalk promenade with concrete curb and low steel bollards",
    defaultScale: 1,
    ringRadius: 1.45,
    duplicateStepX: 4.0,
    duplicateStepZ: 0,
  },
  // Bridges
  bridge_wood: {
    type: "bridge_wood",
    category: "bridge",
    nameKm: "ស្ពានឈើ",
    promptEn: "arched wooden plank footbridge with timber railings",
    defaultScale: 1,
    ringRadius: 1.55,
    duplicateStepX: 3.8,
    duplicateStepZ: 0,
  },
  bridge_stone: {
    type: "bridge_stone",
    category: "bridge",
    nameKm: "ស្ពានថ្មអង្គរ",
    promptEn: "carved sandstone arched bridge with Naga-style stone balustrades",
    defaultScale: 1,
    ringRadius: 1.7,
    duplicateStepX: 4.2,
    duplicateStepZ: 0,
  },
  bridge_red_jp: {
    type: "bridge_red_jp",
    category: "bridge",
    nameKm: "ស្ពានក្រហមជប៉ុន",
    promptEn: "vermilion red Japanese arched taiko-bashi bridge with brass caps",
    defaultScale: 1,
    ringRadius: 1.65,
    duplicateStepX: 4.0,
    duplicateStepZ: 0,
  },
  bridge_bamboo: {
    type: "bridge_bamboo",
    category: "bridge",
    nameKm: "ស្ពានឫស្សីខ្មែរ",
    promptEn: "traditional rustic Cambodian bamboo arched footbridge with lashed bamboo handrails",
    defaultScale: 1,
    ringRadius: 1.55,
    duplicateStepX: 3.8,
    duplicateStepZ: 0,
  },
  bridge_concrete: {
    type: "bridge_concrete",
    category: "bridge",
    nameKm: "ស្ពានបេតុងទំនើប",
    promptEn: "modern concrete road bridge with painted steel guardrails and corner lamps",
    defaultScale: 1,
    ringRadius: 1.7,
    duplicateStepX: 4.2,
    duplicateStepZ: 0,
  },
  bridge_stepping_stone: {
    type: "bridge_stepping_stone",
    category: "bridge",
    nameKm: "ស្ពានថ្មកាត់ទឹក",
    promptEn: "low flat sandstone slab stepping bridge with mossy river piers",
    defaultScale: 1,
    ringRadius: 1.5,
    duplicateStepX: 3.8,
    duplicateStepZ: 0,
  },
  // Houses (Traditional / Ancient + Modern / Contemporary)
  house_khmer_stilt: {
    type: "house_khmer_stilt",
    category: "house",
    nameKm: "ផ្ទះខ្មែរឈើ",
    promptEn: "traditional Khmer wooden stilt house with veranda, wooden staircase, and gable roof",
    defaultScale: 1,
    ringRadius: 1.45,
    duplicateStepX: 3.2,
    duplicateStepZ: 0,
  },
  house_khmer_roong_doeung: {
    type: "house_khmer_roong_doeung",
    category: "house",
    nameKm: "ផ្ទះរោងដោលខ្មែរ",
    promptEn: "classic traditional Khmer Roong Doeung stilt house with wide terracotta roof, carved Naga finials, veranda, and central wooden stairs",
    defaultScale: 1,
    ringRadius: 1.6,
    duplicateStepX: 3.6,
    duplicateStepZ: 0,
  },
  house_khmer_kantaing: {
    type: "house_khmer_kantaing",
    category: "house",
    nameKm: "ផ្ទះកន្ដាំងខ្មែរ",
    promptEn: "stately traditional Khmer Kantaing timber stilt house with stepped gable roof, teal shutters, wide veranda, and grand staircase",
    defaultScale: 1,
    ringRadius: 1.62,
    duplicateStepX: 3.7,
    duplicateStepZ: 0,
  },
  house_angkor_stone: {
    type: "house_angkor_stone",
    category: "house",
    nameKm: "ផ្ទះថ្មបុរាណអង្គរ",
    promptEn: "ancient Angkor sandstone pavilion house with tiered corbelled roof, carved columns, stone steps, and warm lanterns",
    defaultScale: 1,
    ringRadius: 1.55,
    duplicateStepX: 3.5,
    duplicateStepZ: 0,
  },
  house_cottage: {
    type: "house_cottage",
    category: "house",
    nameKm: "ផ្ទះតូចកក់ក្ដៅ",
    promptEn: "cozy stucco cottage house with terracotta roof and chimney",
    defaultScale: 1,
    ringRadius: 1.4,
    duplicateStepX: 3.0,
    duplicateStepZ: 0,
  },
  house_japanese: {
    type: "house_japanese",
    category: "house",
    nameKm: "ផ្ទះជប៉ុន",
    promptEn: "traditional Japanese wooden machiya house with tiled roof and sliding shoji doors",
    defaultScale: 1,
    ringRadius: 1.4,
    duplicateStepX: 3.1,
    duplicateStepZ: 0,
  },
  house_chinese_courtyard: {
    type: "house_chinese_courtyard",
    category: "house",
    nameKm: "ផ្ទះបុរាណចិន",
    promptEn: "traditional Chinese Siheyuan house with upturned curved tile roof, red lanterns, moon window, and sliding lattice doors",
    defaultScale: 1,
    ringRadius: 1.55,
    duplicateStepX: 3.4,
    duplicateStepZ: 0,
  },
  house_modern: {
    type: "house_modern",
    category: "house",
    nameKm: "ផ្ទះទំនើប",
    promptEn: "modern two-story minimalist villa with glass balcony",
    defaultScale: 1,
    ringRadius: 1.5,
    duplicateStepX: 3.4,
    duplicateStepZ: 0,
  },
  house_luxury_villa: {
    type: "house_luxury_villa",
    category: "house",
    nameKm: "វីឡាទំនើប",
    promptEn: "grand white marble luxury modern villa with portico columns, glass terrace balcony, grand front stairs, and automatic sliding glass doors",
    defaultScale: 1,
    ringRadius: 1.72,
    duplicateStepX: 3.9,
    duplicateStepZ: 0,
  },
  house_townhouse: {
    type: "house_townhouse",
    category: "house",
    nameKm: "ផ្ទះល្វែងសម័យថ្មី",
    promptEn: "contemporary three-story urban townhouse with balconies, rooftop garden parapet, and automatic glass door",
    defaultScale: 1,
    ringRadius: 1.38,
    duplicateStepX: 2.8,
    duplicateStepZ: 0,
  },
  house_glass_villa: {
    type: "house_glass_villa",
    category: "house",
    nameKm: "ផ្ទះកញ្ចក់ទំនើប",
    promptEn: "sleek modern architectural glass and steel cube house with timber deck, glowing interior wood wall, and twin sliding glass doors",
    defaultScale: 1,
    ringRadius: 1.56,
    duplicateStepX: 3.5,
    duplicateStepZ: 0,
  },
  house_tropical_modern: {
    type: "house_tropical_modern",
    category: "house",
    nameKm: "ផ្ទះទំនើបបែបរីសត",
    promptEn: "elevated modern tropical resort villa on stone piers with cantilevered timber roof, wide deck, full wooden staircase, and sliding glass doors",
    defaultScale: 1,
    ringRadius: 1.65,
    duplicateStepX: 3.7,
    duplicateStepZ: 0,
  },
  house_duplex_loft: {
    type: "house_duplex_loft",
    category: "house",
    nameKm: "ផ្ទះពីរជាន់ឡប់",
    promptEn: "modern elevated duplex loft house with exterior steel-and-oak staircase, concrete accents, cedar siding, and automatic glass entrance",
    defaultScale: 1,
    ringRadius: 1.64,
    duplicateStepX: 3.6,
    duplicateStepZ: 0,
  },
  house_aframe_cabin: {
    type: "house_aframe_cabin",
    category: "house",
    nameKm: "ផ្ទះដំបូលត្រីកោណ",
    promptEn: "modern Nordic A-frame timber cabin with steep dark metal roof, tall triangular glass facade, porch deck, and front steps",
    defaultScale: 1,
    ringRadius: 1.48,
    duplicateStepX: 3.2,
    duplicateStepZ: 0,
  },
  // Fences & house gates
  fence_khmer_wood: {
    type: "fence_khmer_wood",
    category: "fence",
    nameKm: "របងឈើខ្មែរ",
    promptEn: "traditional Khmer wooden courtyard fence with stone post bases and pointed timber pickets",
    defaultScale: 1,
    ringRadius: 1.2,
    duplicateStepX: 2.2,
    duplicateStepZ: 0,
  },
  fence_bamboo: {
    type: "fence_bamboo",
    category: "fence",
    nameKm: "របងឫស្សី",
    promptEn: "rustic bamboo garden fence with vertical bamboo culms and lashed crossbars",
    defaultScale: 1,
    ringRadius: 1.2,
    duplicateStepX: 2.2,
    duplicateStepZ: 0,
  },
  fence_brick_wall: {
    type: "fence_brick_wall",
    category: "fence",
    nameKm: "របងឥដ្ឋ & ថ្ម",
    promptEn: "low brick and sandstone compound wall with terracotta pillar caps and wrought iron railing",
    defaultScale: 1,
    ringRadius: 1.3,
    duplicateStepX: 2.4,
    duplicateStepZ: 0,
  },
  fence_modern_iron: {
    type: "fence_modern_iron",
    category: "fence",
    nameKm: "របងដែកទំនើប",
    promptEn: "modern minimalist concrete plinth fence with matte dark iron slats and warm pillar lights",
    defaultScale: 1,
    ringRadius: 1.3,
    duplicateStepX: 2.4,
    duplicateStepZ: 0,
  },
  fence_hedge: {
    type: "fence_hedge",
    category: "fence",
    nameKm: "របងរុក្ខជាតិបៃតង",
    promptEn: "neatly trimmed lush green garden hedge fence resting on a low stone border with blossoms",
    defaultScale: 1,
    ringRadius: 1.25,
    duplicateStepX: 2.3,
    duplicateStepZ: 0,
  },
  fence_white_picket: {
    type: "fence_white_picket",
    category: "fence",
    nameKm: "របងឈើពណ៌ស",
    promptEn: "classic white painted wooden picket garden fence with capped posts",
    defaultScale: 1,
    ringRadius: 1.2,
    duplicateStepX: 2.2,
    duplicateStepZ: 0,
  },
  gate_khmer_arch: {
    type: "gate_khmer_arch",
    category: "fence",
    nameKm: "ខ្លោងទ្វារផ្ទះខ្មែរ",
    promptEn: "traditional Khmer house entrance archway with tiled gable roof, golden finials, lanterns, and double wooden gates",
    defaultScale: 1,
    ringRadius: 1.5,
    duplicateStepX: 3.0,
    duplicateStepZ: 0,
  },
  gate_iron_pillar: {
    type: "gate_iron_pillar",
    category: "fence",
    nameKm: "ខ្លោងទ្វារដែក & សសរថ្ម",
    promptEn: "classic brick and sandstone villa gate pillars with glowing lantern globes and double wrought iron gates",
    defaultScale: 1,
    ringRadius: 1.5,
    duplicateStepX: 3.0,
    duplicateStepZ: 0,
  },
  gate_garden_arch: {
    type: "gate_garden_arch",
    category: "fence",
    nameKm: "ខ្លោងទ្វារផ្កាសួន",
    promptEn: "wooden arched garden pergola entrance gate draped with lush green vines and colorful blossoms",
    defaultScale: 1,
    ringRadius: 1.35,
    duplicateStepX: 2.8,
    duplicateStepZ: 0,
  },
  gate_japanese_torii: {
    type: "gate_japanese_torii",
    category: "fence",
    nameKm: "ខ្លោងទ្វារជប៉ុន",
    promptEn: "vermilion red Japanese entrance archway gate with dark tiled beam cap and stone pedestals",
    defaultScale: 1,
    ringRadius: 1.4,
    duplicateStepX: 2.9,
    duplicateStepZ: 0,
  },
  gate_bamboo: {
    type: "gate_bamboo",
    category: "fence",
    nameKm: "ខ្លោងទ្វារឫស្សីខ្មែរ",
    promptEn: "rustic Cambodian bamboo village archway gate with pitched thatch roof and double hinged bamboo gates",
    defaultScale: 1,
    ringRadius: 1.45,
    duplicateStepX: 2.9,
    duplicateStepZ: 0,
  },
  gate_modern_slide: {
    type: "gate_modern_slide",
    category: "fence",
    nameKm: "ខ្លោងទ្វារទំនើបរំកិល",
    promptEn: "sleek modern concrete and matte iron sliding villa gate with glowing LED pillars and timber accents",
    defaultScale: 1,
    ringRadius: 1.5,
    duplicateStepX: 3.0,
    duplicateStepZ: 0,
  },
  // Shops
  shop_khmer_stall: {
    type: "shop_khmer_stall",
    category: "shop",
    nameKm: "តូបលក់ដូរខ្មែរ",
    promptEn: "Khmer market stall with striped awning and produce baskets",
    defaultScale: 1,
    ringRadius: 1.05,
    duplicateStepX: 2.4,
    duplicateStepZ: 0,
  },
  shop_cafe: {
    type: "shop_cafe",
    category: "shop",
    nameKm: "ហាងកាហ្វេ",
    promptEn: "cozy brick corner cafe storefront with striped awning and warm lights",
    defaultScale: 1,
    ringRadius: 1.35,
    duplicateStepX: 3.0,
    duplicateStepZ: 0,
  },
  shop_bakery: {
    type: "shop_bakery",
    category: "shop",
    nameKm: "ហាងនំប៉័ង",
    promptEn: "charming pastel bakery shopfront with scalloped awning and display window",
    defaultScale: 1,
    ringRadius: 1.3,
    duplicateStepX: 2.9,
    duplicateStepZ: 0,
  },
  shop_ramen: {
    type: "shop_ramen",
    category: "shop",
    nameKm: "ហាងមី / រ៉ាម៉េន",
    promptEn: "Japanese street noodle shop with crimson noren curtains and glowing paper lanterns",
    defaultScale: 1,
    ringRadius: 1.25,
    duplicateStepX: 2.8,
    duplicateStepZ: 0,
  },
  shop_grocery: {
    type: "shop_grocery",
    category: "shop",
    nameKm: "ម៉ាត / ហាងគ្រឿងទេស",
    promptEn: "modern convenience grocery minimart with bright awning, automatic sliding glass doors, and stocked shelves",
    defaultScale: 1,
    ringRadius: 1.38,
    duplicateStepX: 3.1,
    duplicateStepZ: 0,
  },
  shop_clothing: {
    type: "shop_clothing",
    category: "shop",
    nameKm: "ហាងសំលៀកបំពាក់",
    promptEn: "stylish fashion clothing boutique with display mannequins, sliding glass doors, and pastel awning",
    defaultScale: 1,
    ringRadius: 1.36,
    duplicateStepX: 3.0,
    duplicateStepZ: 0,
  },
  shop_pharmacy: {
    type: "shop_pharmacy",
    category: "shop",
    nameKm: "ឱសថស្ថាន",
    promptEn: "clean neighborhood pharmacy drugstore with glowing green cross sign and automatic sliding glass doors",
    defaultScale: 1,
    ringRadius: 1.35,
    duplicateStepX: 3.0,
    duplicateStepZ: 0,
  },
  shop_flower: {
    type: "shop_flower",
    category: "shop",
    nameKm: "ហាងលក់ផ្កា",
    promptEn: "charming florist flower shop with overflowing blossom buckets, awning, and glass storefront door",
    defaultScale: 1,
    ringRadius: 1.3,
    duplicateStepX: 2.9,
    duplicateStepZ: 0,
  },
  shop_bookstore: {
    type: "shop_bookstore",
    category: "shop",
    nameKm: "បណ្ណាគារ / ហាងសៀវភៅ",
    promptEn: "warm wooden bookstore with colorful book shelves, cozy awning, and hinged glass door",
    defaultScale: 1,
    ringRadius: 1.34,
    duplicateStepX: 2.95,
    duplicateStepZ: 0,
  },
  shop_fruit_market: {
    type: "shop_fruit_market",
    category: "shop",
    nameKm: "តូបលក់ផ្លែឈើ",
    promptEn: "vibrant tropical fruit market stall with tiered mango, watermelon, banana, and apple crates",
    defaultScale: 1,
    ringRadius: 1.15,
    duplicateStepX: 2.55,
    duplicateStepZ: 0,
  },
  shop_juice_boba: {
    type: "shop_juice_boba",
    category: "shop",
    nameKm: "ហាងតែគុជ & ទឹកផ្លែឈើ",
    promptEn: "bright bubble tea and fresh fruit juice kiosk with pastel striped awning and glowing drink sign",
    defaultScale: 1,
    ringRadius: 1.18,
    duplicateStepX: 2.6,
    duplicateStepZ: 0,
  },
  shop_electronics: {
    type: "shop_electronics",
    category: "shop",
    nameKm: "ហាងទូរស័ព្ទ & អេឡិចត្រូនិក",
    promptEn: "sleek modern electronics and smartphone shop with glowing cyan LED signage and automatic sliding glass doors",
    defaultScale: 1,
    ringRadius: 1.38,
    duplicateStepX: 3.1,
    duplicateStepZ: 0,
  },
  shop_hardware: {
    type: "shop_hardware",
    category: "shop",
    nameKm: "ហាងសម្ភារៈសំណង់",
    promptEn: "practical hardware and tools shop with orange awning, rolling shutter gate, and organized tool shelves",
    defaultScale: 1,
    ringRadius: 1.34,
    duplicateStepX: 2.95,
    duplicateStepZ: 0,
  },
  shop_jewelry: {
    type: "shop_jewelry",
    category: "shop",
    nameKm: "ហាងមាស & អលង្ការ",
    promptEn: "elegant gold and jewelry boutique with dark emerald trim, velvet display cases, and sliding glass doors",
    defaultScale: 1,
    ringRadius: 1.36,
    duplicateStepX: 3.0,
    duplicateStepZ: 0,
  },
  shop_pet: {
    type: "shop_pet",
    category: "shop",
    nameKm: "ហាងសម្ភារៈសត្វចិញ្ចឹម",
    promptEn: "cheerful pet supply shop with teal awning, cozy pet food shelves, and glass entrance door",
    defaultScale: 1,
    ringRadius: 1.3,
    duplicateStepX: 2.9,
    duplicateStepZ: 0,
  },
  shop_toy: {
    type: "shop_toy",
    category: "shop",
    nameKm: "ហាងប្រដាប់ក្មេងលេង",
    promptEn: "colorful children toy store with playful scalloped awning, automatic sliding doors, and toy shelves",
    defaultScale: 1,
    ringRadius: 1.36,
    duplicateStepX: 3.0,
    duplicateStepZ: 0,
  },
  // Trees
  tree_palm: {
    type: "tree_palm",
    category: "tree",
    nameKm: "ដើមត្នោត",
    promptEn: "tall Cambodian sugar palm tree",
    defaultScale: 1,
    ringRadius: 0.72,
    duplicateStepX: 1.8,
    duplicateStepZ: 0.4,
    hasWindSway: true,
  },
  tree_sakura: {
    type: "tree_sakura",
    category: "tree",
    nameKm: "ដើមសាគូរ៉ា",
    promptEn: "blooming pink sakura cherry blossom tree",
    defaultScale: 1,
    ringRadius: 0.85,
    duplicateStepX: 2.1,
    duplicateStepZ: 0.4,
    hasWindSway: true,
  },
  tree_pine: {
    type: "tree_pine",
    category: "tree",
    nameKm: "ដើមស្រល់",
    promptEn: "layered evergreen pine tree",
    defaultScale: 1,
    ringRadius: 0.72,
    duplicateStepX: 1.7,
    duplicateStepZ: 0.4,
    hasWindSway: true,
  },
  tree_broadleaf: {
    type: "tree_broadleaf",
    category: "tree",
    nameKm: "ដើមឈើធំ",
    promptEn: "lush broadleaf shade tree",
    defaultScale: 1,
    ringRadius: 0.85,
    duplicateStepX: 2.0,
    duplicateStepZ: 0.4,
    hasWindSway: true,
  },
  tree_banana: {
    type: "tree_banana",
    category: "tree",
    nameKm: "ដើមចេក",
    promptEn: "tropical banana tree cluster",
    defaultScale: 1,
    ringRadius: 0.65,
    duplicateStepX: 1.4,
    duplicateStepZ: 0.3,
    hasWindSway: true,
  },
  tree_bamboo: {
    type: "tree_bamboo",
    category: "tree",
    nameKm: "ដើមឫស្សី",
    promptEn: "clustered green bamboo grove",
    defaultScale: 1,
    ringRadius: 0.65,
    duplicateStepX: 1.4,
    duplicateStepZ: 0.3,
    hasWindSway: true,
  },
  tree_bodhi: {
    type: "tree_bodhi",
    category: "tree",
    nameKm: "ដើមពោធិ៍",
    promptEn: "sacred Cambodian Bodhi banyan shade tree with broad buttressed trunk and sprawling emerald canopy",
    defaultScale: 1,
    ringRadius: 1.05,
    duplicateStepX: 2.6,
    duplicateStepZ: 0.5,
    hasWindSway: true,
  },
  tree_champa: {
    type: "tree_champa",
    category: "tree",
    nameKm: "ដើមចំប៉ី",
    promptEn: "graceful Cambodian frangipani champa tree dotted with creamy ivory-gold blossoms",
    defaultScale: 1,
    ringRadius: 0.78,
    duplicateStepX: 1.9,
    duplicateStepZ: 0.4,
    hasWindSway: true,
  },
  tree_flamboyant: {
    type: "tree_flamboyant",
    category: "tree",
    nameKm: "ដើមក្ងោក",
    promptEn: "vibrant royal poinciana flame tree with umbrella-shaped fiery crimson-orange blossom canopy",
    defaultScale: 1,
    ringRadius: 0.95,
    duplicateStepX: 2.3,
    duplicateStepZ: 0.45,
    hasWindSway: true,
  },
  tree_willow: {
    type: "tree_willow",
    category: "tree",
    nameKm: "ដើមសោភា",
    promptEn: "graceful lakeside weeping willow tree with cascading emerald green leaf curtains",
    defaultScale: 1,
    ringRadius: 0.92,
    duplicateStepX: 2.3,
    duplicateStepZ: 0.45,
    hasWindSway: true,
  },
  // Fruit trees (interactive pick-and-eat)
  fruit_mango: {
    type: "fruit_mango",
    category: "fruit_tree",
    nameKm: "ដើមស្វាយ",
    promptEn: "lush tropical mango tree laden with ripe golden-yellow mangoes",
    defaultScale: 1,
    ringRadius: 0.92,
    duplicateStepX: 2.3,
    duplicateStepZ: 0.4,
    hasWindSway: true,
  },
  fruit_coconut: {
    type: "fruit_coconut",
    category: "fruit_tree",
    nameKm: "ដើមដូង",
    promptEn: "curved Cambodian coconut palm tree bearing clusters of green-gold coconuts",
    defaultScale: 1,
    ringRadius: 0.85,
    duplicateStepX: 2.1,
    duplicateStepZ: 0.4,
    hasWindSway: true,
  },
  fruit_banana: {
    type: "fruit_banana",
    category: "fruit_tree",
    nameKm: "ដើមចេកទុំ",
    promptEn: "tropical banana plant loaded with bright ripe yellow banana bunches",
    defaultScale: 1,
    ringRadius: 0.72,
    duplicateStepX: 1.6,
    duplicateStepZ: 0.3,
    hasWindSway: true,
  },
  fruit_durian: {
    type: "fruit_durian",
    category: "fruit_tree",
    nameKm: "ដើមទុរេន",
    promptEn: "tall Kampot durian tree with large spiky olive-gold durians hanging below the branches",
    defaultScale: 1,
    ringRadius: 0.98,
    duplicateStepX: 2.6,
    duplicateStepZ: 0.5,
    hasWindSway: true,
  },
  fruit_rambutan: {
    type: "fruit_rambutan",
    category: "fruit_tree",
    nameKm: "ដើមសាវម៉ាវ",
    promptEn: "Cambodian rambutan fruit tree covered in vibrant crimson rambutan clusters",
    defaultScale: 1,
    ringRadius: 0.88,
    duplicateStepX: 2.2,
    duplicateStepZ: 0.4,
    hasWindSway: true,
  },
  fruit_mangosteen: {
    type: "fruit_mangosteen",
    category: "fruit_tree",
    nameKm: "ដើមមង្ឃុត",
    promptEn: "glossy-leafed mangosteen tree bearing deep purple mangosteen fruits",
    defaultScale: 1,
    ringRadius: 0.86,
    duplicateStepX: 2.1,
    duplicateStepZ: 0.4,
    hasWindSway: true,
  },
  fruit_longan: {
    type: "fruit_longan",
    category: "fruit_tree",
    nameKm: "ដើមមៀន",
    promptEn: "spreading Pailin longan tree laden with golden-brown round fruit clusters",
    defaultScale: 1,
    ringRadius: 0.88,
    duplicateStepX: 2.2,
    duplicateStepZ: 0.4,
    hasWindSway: true,
  },
  fruit_apple: {
    type: "fruit_apple",
    category: "fruit_tree",
    nameKm: "ដើមប៉ោម",
    promptEn: "classic orchard apple tree bursting with crisp glossy red apples",
    defaultScale: 1,
    ringRadius: 0.86,
    duplicateStepX: 2.1,
    duplicateStepZ: 0.4,
    hasWindSway: true,
  },
  fruit_orange: {
    type: "fruit_orange",
    category: "fruit_tree",
    nameKm: "ដើមក្រូច",
    promptEn: "bright citrus orange tree dotted with ripe glowing orange fruits",
    defaultScale: 1,
    ringRadius: 0.82,
    duplicateStepX: 2.0,
    duplicateStepZ: 0.4,
    hasWindSway: true,
  },
  fruit_guava: {
    type: "fruit_guava",
    category: "fruit_tree",
    nameKm: "ដើមត្របែក",
    promptEn: "tropical guava tree bearing plump lime-green guava fruits",
    defaultScale: 1,
    ringRadius: 0.8,
    duplicateStepX: 1.9,
    duplicateStepZ: 0.35,
    hasWindSway: true,
  },
  fruit_papaya: {
    type: "fruit_papaya",
    category: "fruit_tree",
    nameKm: "ដើមល្ហុង",
    promptEn: "slender papaya tree crowned with palmate leaves and ripe golden-orange papayas",
    defaultScale: 1,
    ringRadius: 0.68,
    duplicateStepX: 1.6,
    duplicateStepZ: 0.3,
    hasWindSway: true,
  },
  fruit_jackfruit: {
    type: "fruit_jackfruit",
    category: "fruit_tree",
    nameKm: "ដើមខ្នុរ",
    promptEn: "sturdy jackfruit tree with huge golden-green jackfruits hanging off the trunk",
    defaultScale: 1,
    ringRadius: 0.94,
    duplicateStepX: 2.4,
    duplicateStepZ: 0.4,
    hasWindSway: true,
  },
  fruit_dragonfruit: {
    type: "fruit_dragonfruit",
    category: "fruit_tree",
    nameKm: "ដើមស្រកានាគ",
    promptEn: "wooden trellis post draped with dragon fruit cactus stems and vibrant magenta fruits",
    defaultScale: 1,
    ringRadius: 0.68,
    duplicateStepX: 1.7,
    duplicateStepZ: 0.3,
    hasWindSway: true,
  },
  fruit_strawberry: {
    type: "fruit_strawberry",
    category: "fruit_tree",
    nameKm: "គុម្ពស្ត្រប៊ឺរី",
    promptEn: "low garden strawberry bush patch dotted with white blossoms and plump red berries",
    defaultScale: 1,
    ringRadius: 0.66,
    duplicateStepX: 1.4,
    duplicateStepZ: 0.25,
    hasWindSway: true,
  },
  // Plants & garden details
  plant_bush: {
    type: "plant_bush",
    category: "plant",
    nameKm: "គុម្ពោតផ្កា",
    promptEn: "flowering garden shrub",
    defaultScale: 1,
    ringRadius: 0.58,
    duplicateStepX: 1.2,
    duplicateStepZ: 0.2,
    hasWindSway: true,
  },
  plant_flower_bed: {
    type: "plant_flower_bed",
    category: "plant",
    nameKm: "សួនផ្កា",
    promptEn: "stone-bordered colorful flower bed",
    defaultScale: 1,
    ringRadius: 0.78,
    duplicateStepX: 1.5,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  plant_rice_patch: {
    type: "plant_rice_patch",
    category: "plant",
    nameKm: "វាលស្រូវ",
    promptEn: "lush Khmer rice paddy patch",
    defaultScale: 1,
    ringRadius: 1.25,
    duplicateStepX: 2.5,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  plant_fern: {
    type: "plant_fern",
    category: "plant",
    nameKm: "ស្មៅ / វល្លិព្រៃ",
    promptEn: "wild fern and tall grass cluster",
    defaultScale: 1,
    ringRadius: 0.52,
    duplicateStepX: 1.0,
    duplicateStepZ: 0.2,
    hasWindSway: true,
  },
  plant_lotus: {
    type: "plant_lotus",
    category: "plant",
    nameKm: "គុម្ពឈូក",
    promptEn: "pink lotus flowers and floating lily pads",
    defaultScale: 1,
    ringRadius: 0.65,
    duplicateStepX: 1.2,
    duplicateStepZ: 0.2,
    hasWindSway: true,
  },
  plant_rocks: {
    type: "plant_rocks",
    category: "plant",
    nameKm: "ដុំថ្មលម្អ",
    promptEn: "mossy natural garden boulder cluster",
    defaultScale: 1,
    ringRadius: 0.65,
    duplicateStepX: 1.2,
    duplicateStepZ: 0.2,
  },
  plant_lantern: {
    type: "plant_lantern",
    category: "plant",
    nameKm: "ចង្កៀងផ្លូវ",
    promptEn: "warm glowing classic street lantern post",
    defaultScale: 1,
    ringRadius: 0.45,
    duplicateStepX: 2.2,
    duplicateStepZ: 0,
  },
  // Edible fruit-bearing plants (interactive pick-and-eat)
  plant_watermelon: {
    type: "plant_watermelon",
    category: "plant",
    nameKm: "វល្លិឪឡឹក",
    promptEn: "creeping watermelon vine garden bed with large striped dark-green watermelons and yellow blossoms",
    defaultScale: 1,
    ringRadius: 0.86,
    duplicateStepX: 1.9,
    duplicateStepZ: 0.4,
    hasWindSway: true,
  },
  plant_cantaloupe: {
    type: "plant_cantaloupe",
    category: "plant",
    nameKm: "វល្លិត្រសក់ផ្អែម",
    promptEn: "sprawling cantaloupe melon vine patch bearing sweet netted golden-green melons",
    defaultScale: 1,
    ringRadius: 0.84,
    duplicateStepX: 1.85,
    duplicateStepZ: 0.4,
    hasWindSway: true,
  },
  plant_pineapple: {
    type: "plant_pineapple",
    category: "plant",
    nameKm: "គុម្ពម្នាស់",
    promptEn: "cluster of tropical pineapple plants with spiky sword leaves and ripe golden pineapples",
    defaultScale: 1,
    ringRadius: 0.72,
    duplicateStepX: 1.6,
    duplicateStepZ: 0.35,
    hasWindSway: true,
  },
  plant_tomato: {
    type: "plant_tomato",
    category: "plant",
    nameKm: "គុម្ពប៉េងប៉ោះ",
    promptEn: "staked garden tomato bush heavy with clusters of glossy ripe red tomatoes",
    defaultScale: 1,
    ringRadius: 0.68,
    duplicateStepX: 1.5,
    duplicateStepZ: 0.3,
    hasWindSway: true,
  },
  plant_chili: {
    type: "plant_chili",
    category: "plant",
    nameKm: "ដើមម្ទេស",
    promptEn: "Cambodian chili pepper shrub dotted with bright crimson and golden hanging chili pods",
    defaultScale: 1,
    ringRadius: 0.64,
    duplicateStepX: 1.4,
    duplicateStepZ: 0.3,
    hasWindSway: true,
  },
  plant_eggplant: {
    type: "plant_eggplant",
    category: "plant",
    nameKm: "ដើមត្រប់",
    promptEn: "broad-leafed eggplant garden bush bearing glossy deep-purple teardrop eggplants",
    defaultScale: 1,
    ringRadius: 0.68,
    duplicateStepX: 1.5,
    duplicateStepZ: 0.3,
    hasWindSway: true,
  },
  plant_cucumber: {
    type: "plant_cucumber",
    category: "plant",
    nameKm: "ទ្រើងត្រសក់",
    promptEn: "bamboo A-frame trellis draped with climbing cucumber vines and hanging crisp green cucumbers",
    defaultScale: 1,
    ringRadius: 0.8,
    duplicateStepX: 1.8,
    duplicateStepZ: 0.35,
    hasWindSway: true,
  },
  plant_pumpkin: {
    type: "plant_pumpkin",
    category: "plant",
    nameKm: "វល្លិល្ពៅ",
    promptEn: "autumnal pumpkin vine patch with broad leaves and plump ribbed orange pumpkins",
    defaultScale: 1,
    ringRadius: 0.86,
    duplicateStepX: 1.9,
    duplicateStepZ: 0.4,
    hasWindSway: true,
  },
  plant_grape: {
    type: "plant_grape",
    category: "plant",
    nameKm: "ទ្រើងទំពាំងបាយជូរ",
    promptEn: "rustic wooden grapevine arbor trellis heavy with hanging clusters of royal-purple grapes",
    defaultScale: 1,
    ringRadius: 0.88,
    duplicateStepX: 2.0,
    duplicateStepZ: 0.4,
    hasWindSway: true,
  },
  plant_passionfruit: {
    type: "plant_passionfruit",
    category: "plant",
    nameKm: "ទ្រើងផាសិន",
    promptEn: "bamboo pergola passion fruit vine covered in trailing foliage and glossy maroon passion fruits",
    defaultScale: 1,
    ringRadius: 0.84,
    duplicateStepX: 1.9,
    duplicateStepZ: 0.35,
    hasWindSway: true,
  },
  plant_blueberry: {
    type: "plant_blueberry",
    category: "plant",
    nameKm: "គុម្ពប្ល៊ូបឺរី",
    promptEn: "lush garden blueberry shrub brimming with dusty indigo-blue berry clusters",
    defaultScale: 1,
    ringRadius: 0.68,
    duplicateStepX: 1.5,
    duplicateStepZ: 0.3,
    hasWindSway: true,
  },
  plant_corn: {
    type: "plant_corn",
    category: "plant",
    nameKm: "គុម្ពពោត",
    promptEn: "small patch of tall sweet corn stalks with arching leaves, golden tassels, and ripe corn cobs",
    defaultScale: 1,
    ringRadius: 0.78,
    duplicateStepX: 1.75,
    duplicateStepZ: 0.35,
    hasWindSway: true,
  },
  plant_bell_pepper: {
    type: "plant_bell_pepper",
    category: "plant",
    nameKm: "ដើមម្ទេសប្លោក",
    promptEn: "staked leafy bell pepper plant bearing glossy red, yellow, and orange sweet peppers",
    defaultScale: 1,
    ringRadius: 0.66,
    duplicateStepX: 1.45,
    duplicateStepZ: 0.3,
    hasWindSway: true,
  },
  plant_winter_melon: {
    type: "plant_winter_melon",
    category: "plant",
    nameKm: "ទ្រើងត្រឡាច",
    promptEn: "bamboo trellis vine bearing large frosted pale-green Khmer winter melons",
    defaultScale: 1,
    ringRadius: 0.84,
    duplicateStepX: 1.9,
    duplicateStepZ: 0.35,
    hasWindSway: true,
  },
  // Edible vegetable plants (interactive pick-and-eat)
  veg_cabbage: {
    type: "veg_cabbage",
    category: "plant",
    nameKm: "ស្ពៃក្ដោប",
    promptEn: "raised wooden vegetable bed filled with plump round pale-green cabbage heads",
    defaultScale: 1,
    ringRadius: 0.8,
    duplicateStepX: 1.75,
    duplicateStepZ: 0.35,
    hasWindSway: true,
  },
  veg_bok_choy: {
    type: "veg_bok_choy",
    category: "plant",
    nameKm: "ស្ពៃតឿ",
    promptEn: "tidy garden bed of crisp bok choy clusters with white stalks and glossy green spoon leaves",
    defaultScale: 1,
    ringRadius: 0.78,
    duplicateStepX: 1.7,
    duplicateStepZ: 0.35,
    hasWindSway: true,
  },
  veg_morning_glory: {
    type: "veg_morning_glory",
    category: "plant",
    nameKm: "ត្រកួន",
    promptEn: "lush Khmer morning glory water spinach garden patch with arching arrow leaves and pale blossoms",
    defaultScale: 1,
    ringRadius: 0.78,
    duplicateStepX: 1.7,
    duplicateStepZ: 0.35,
    hasWindSway: true,
  },
  veg_lettuce: {
    type: "veg_lettuce",
    category: "plant",
    nameKm: "សាឡាត់",
    promptEn: "fresh kitchen garden bed packed with ruffled bright-green lettuce rosettes",
    defaultScale: 1,
    ringRadius: 0.78,
    duplicateStepX: 1.7,
    duplicateStepZ: 0.35,
    hasWindSway: true,
  },
  veg_broccoli: {
    type: "veg_broccoli",
    category: "plant",
    nameKm: "ប្រូខូលី",
    promptEn: "raised soil bed growing sturdy broccoli plants with dense dark-green domed floret heads",
    defaultScale: 1,
    ringRadius: 0.8,
    duplicateStepX: 1.75,
    duplicateStepZ: 0.35,
    hasWindSway: true,
  },
  veg_cauliflower: {
    type: "veg_cauliflower",
    category: "plant",
    nameKm: "ខាត់ណាផ្កា",
    promptEn: "garden vegetable bed of snowy cream cauliflower heads wrapped in blue-green collar leaves",
    defaultScale: 1,
    ringRadius: 0.8,
    duplicateStepX: 1.75,
    duplicateStepZ: 0.35,
    hasWindSway: true,
  },
  veg_carrot: {
    type: "veg_carrot",
    category: "plant",
    nameKm: "ការ៉ុត",
    promptEn: "raised soil mound growing bright orange carrot shoulders topped with feathery green fronds",
    defaultScale: 1,
    ringRadius: 0.78,
    duplicateStepX: 1.7,
    duplicateStepZ: 0.35,
    hasWindSway: true,
  },
  veg_radish: {
    type: "veg_radish",
    category: "plant",
    nameKm: "ឆៃថាវ",
    promptEn: "garden row bed of crisp white daikon radish roots peeking from dark earth with leafy tops",
    defaultScale: 1,
    ringRadius: 0.78,
    duplicateStepX: 1.7,
    duplicateStepZ: 0.35,
    hasWindSway: true,
  },
  veg_onion: {
    type: "veg_onion",
    category: "plant",
    nameKm: "ស្លឹកខ្ទឹម",
    promptEn: "neat wooden planter bed of tall green spring onion scallions rising from white bulb bases",
    defaultScale: 1,
    ringRadius: 0.76,
    duplicateStepX: 1.65,
    duplicateStepZ: 0.3,
    hasWindSway: true,
  },
  veg_yardlong_bean: {
    type: "veg_yardlong_bean",
    category: "plant",
    nameKm: "សណ្ដែកគួរ",
    promptEn: "bamboo garden trellis covered in climbing vines hanging long slender green yardlong beans",
    defaultScale: 1,
    ringRadius: 0.82,
    duplicateStepX: 1.85,
    duplicateStepZ: 0.35,
    hasWindSway: true,
  },
  veg_bitter_melon: {
    type: "veg_bitter_melon",
    category: "plant",
    nameKm: "ម្រះ",
    promptEn: "rustic bamboo pergola trellis draped with bitter melon vines and hanging ridged emerald gourds",
    defaultScale: 1,
    ringRadius: 0.84,
    duplicateStepX: 1.9,
    duplicateStepZ: 0.35,
    hasWindSway: true,
  },
  veg_sponge_gourd: {
    type: "veg_sponge_gourd",
    category: "plant",
    nameKm: "ននោង",
    promptEn: "bamboo trellis vine bearing long ribbed green Khmer sponge gourd luffa fruits",
    defaultScale: 1,
    ringRadius: 0.84,
    duplicateStepX: 1.9,
    duplicateStepZ: 0.35,
    hasWindSway: true,
  },
  veg_okra: {
    type: "veg_okra",
    category: "plant",
    nameKm: "ពោតបារាំង",
    promptEn: "staked upright okra vegetable stalks with broad green leaves, cream blossoms, and pointed green pods",
    defaultScale: 1,
    ringRadius: 0.68,
    duplicateStepX: 1.5,
    duplicateStepZ: 0.3,
    hasWindSway: true,
  },
  veg_taro: {
    type: "veg_taro",
    category: "plant",
    nameKm: "ត្រាវ",
    promptEn: "lush tropical taro patch with giant heart-shaped elephant-ear leaves and plump earthen tubers",
    defaultScale: 1,
    ringRadius: 0.84,
    duplicateStepX: 1.85,
    duplicateStepZ: 0.4,
    hasWindSway: true,
  },
  // Kitchen
  kitchen_stove: {
    type: "kitchen_stove",
    category: "kitchen",
    nameKm: "ចង្ក្រានហ្គាស",
    promptEn: "two-burner stainless gas stove cabinet with glowing blue flames and cast-iron grates",
    defaultScale: 1,
    ringRadius: 0.68,
    duplicateStepX: 1.5,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  kitchen_clay_stove: {
    type: "kitchen_clay_stove",
    category: "kitchen",
    nameKm: "ចង្ក្រានដីខ្មែរ",
    promptEn: "traditional Cambodian terracotta charcoal clay brazier stove with glowing embers and gentle smoke",
    defaultScale: 1,
    ringRadius: 0.42,
    duplicateStepX: 1.0,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  kitchen_pot_steam: {
    type: "kitchen_pot_steam",
    category: "kitchen",
    nameKm: "ឆ្នាំងសម្ល",
    promptEn: "simmering metal soup pot with broth, twin handles, tilted lid, and rising steam",
    defaultScale: 1,
    ringRadius: 0.4,
    duplicateStepX: 0.9,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  kitchen_rice_cooker: {
    type: "kitchen_rice_cooker",
    category: "kitchen",
    nameKm: "ឆ្នាំងដាំបាយ",
    promptEn: "glossy white electric rice cooker with indicator lamp and gentle rising steam",
    defaultScale: 1,
    ringRadius: 0.36,
    duplicateStepX: 0.85,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  kitchen_pan_wok: {
    type: "kitchen_pan_wok",
    category: "kitchen",
    nameKm: "ខ្ទះឆា",
    promptEn: "seasoned cast-iron wok pan with wooden handle, colorful stir-fry vegetables, and rising sizzle steam",
    defaultScale: 1,
    ringRadius: 0.44,
    duplicateStepX: 0.95,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  kitchen_table: {
    type: "kitchen_table",
    category: "kitchen",
    nameKm: "តុឈើផ្ទះបាយ",
    promptEn: "warm wooden kitchen prep table with butcher-block top, lower shelf, and ceramic spice jars",
    defaultScale: 1,
    ringRadius: 0.88,
    duplicateStepX: 1.9,
    duplicateStepZ: 0,
  },
  kitchen_chopping_board: {
    type: "kitchen_chopping_board",
    category: "kitchen",
    nameKm: "ជ្រុញ & កាំបិត",
    promptEn: "wooden chopping board with steel chef knife, sliced carrots, red tomatoes, and fresh herbs",
    defaultScale: 1,
    ringRadius: 0.4,
    duplicateStepX: 0.9,
    duplicateStepZ: 0,
  },
  kitchen_fridge: {
    type: "kitchen_fridge",
    category: "kitchen",
    nameKm: "ទូរទឹកកក",
    promptEn: "retro rounded pastel mint double-door kitchen refrigerator with chrome handles and magnets",
    defaultScale: 1,
    ringRadius: 0.65,
    duplicateStepX: 1.4,
    duplicateStepZ: 0,
  },
  kitchen_sink: {
    type: "kitchen_sink",
    category: "kitchen",
    nameKm: "អាងលាងចាន",
    promptEn: "wooden kitchen sink cabinet with stainless steel basin, curved chrome faucet, dish soap, and running water",
    defaultScale: 1,
    ringRadius: 0.7,
    duplicateStepX: 1.5,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  kitchen_dish_rack: {
    type: "kitchen_dish_rack",
    category: "kitchen",
    nameKm: "ធ្នើរដាក់ចាន",
    promptEn: "wooden kitchen dish rack neatly stacked with ceramic plates, soup bowls, and mugs",
    defaultScale: 1,
    ringRadius: 0.48,
    duplicateStepX: 1.1,
    duplicateStepZ: 0,
  },
  kitchen_water_jar: {
    type: "kitchen_water_jar",
    category: "kitchen",
    nameKm: "ពាងទឹក & ត្រឡោក",
    promptEn: "glazed brown Cambodian terracotta water jar with wooden cover and coconut-shell ladle",
    defaultScale: 1,
    ringRadius: 0.46,
    duplicateStepX: 1.0,
    duplicateStepZ: 0,
  },
  kitchen_spice_basket: {
    type: "kitchen_spice_basket",
    category: "kitchen",
    nameKm: "កន្ត្រកគ្រឿងទេស & បន្លែ",
    promptEn: "woven bamboo kitchen basket filled with red chilies, limes, cabbage, lemongrass, and oil bottle",
    defaultScale: 1,
    ringRadius: 0.46,
    duplicateStepX: 1.0,
    duplicateStepZ: 0,
  },
  kitchen_dining_table: {
    type: "kitchen_dining_table",
    category: "kitchen",
    nameKm: "តុញ៉ាំបាយ & កៅអី",
    promptEn: "warm wooden family dining table with four chairs, woven cloth runner, and rice dish centerpiece",
    defaultScale: 1,
    ringRadius: 1.38,
    duplicateStepX: 2.8,
    duplicateStepZ: 0,
  },
  kitchen_dining_chair: {
    type: "kitchen_dining_chair",
    category: "kitchen",
    nameKm: "កៅអីញ៉ាំបាយ",
    promptEn: "classic wooden dining chair with slatted backrest",
    defaultScale: 1,
    ringRadius: 0.36,
    duplicateStepX: 0.85,
    duplicateStepZ: 0,
  },
  kitchen_plate_set: {
    type: "kitchen_plate_set",
    category: "kitchen",
    nameKm: "ឈុតចានបាយ & សម្ល",
    promptEn: "neatly stacked ceramic dinner plates and matching soup bowls with golden rims",
    defaultScale: 1,
    ringRadius: 0.34,
    duplicateStepX: 0.78,
    duplicateStepZ: 0,
  },
  kitchen_spoon_fork: {
    type: "kitchen_spoon_fork",
    category: "kitchen",
    nameKm: "ស្លាបព្រា សម & ចង្កឹះ",
    promptEn: "wooden utensil organizer cup filled with stainless spoons, forks, and bamboo chopsticks",
    defaultScale: 1,
    ringRadius: 0.24,
    duplicateStepX: 0.56,
    duplicateStepZ: 0,
  },
  kitchen_water_cup: {
    type: "kitchen_water_cup",
    category: "kitchen",
    nameKm: "កែវទឹក & ថូទឹក",
    promptEn: "wooden serving tray holding a clear glass water pitcher and two chilled drinking glasses",
    defaultScale: 1,
    ringRadius: 0.34,
    duplicateStepX: 0.76,
    duplicateStepZ: 0,
  },
  kitchen_rice_bowl: {
    type: "kitchen_rice_bowl",
    category: "kitchen",
    nameKm: "ចានបាយក្ដៅ & ចង្កឹះ",
    promptEn: "ceramic bowl mounded with steaming fluffy white jasmine rice and bamboo chopsticks resting on top",
    defaultScale: 1,
    ringRadius: 0.26,
    duplicateStepX: 0.6,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  kitchen_teapot_set: {
    type: "kitchen_teapot_set",
    category: "kitchen",
    nameKm: "ប៉ាន់តែ & ពែងតែ",
    promptEn: "warm ceramic teapot with steaming spout and two teacups arranged on a bamboo tray",
    defaultScale: 1,
    ringRadius: 0.34,
    duplicateStepX: 0.76,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  kitchen_kettle: {
    type: "kitchen_kettle",
    category: "kitchen",
    nameKm: "កំសៀវដាំទឹក",
    promptEn: "polished stainless stovetop whistling kettle with curved wooden handle and rising steam",
    defaultScale: 1,
    ringRadius: 0.32,
    duplicateStepX: 0.72,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  kitchen_ladle_spatula: {
    type: "kitchen_ladle_spatula",
    category: "kitchen",
    nameKm: "វែកសម្ល & វែកឆា",
    promptEn: "kitchen utensil stand holding a steel soup ladle, wooden wok spatula, and slotted skimmer",
    defaultScale: 1,
    ringRadius: 0.28,
    duplicateStepX: 0.62,
    duplicateStepZ: 0,
  },
  kitchen_food_tray: {
    type: "kitchen_food_tray",
    category: "kitchen",
    nameKm: "ថាសម្ហូបខ្មែរ",
    promptEn: "traditional round brass Cambodian meal tray holding steaming soup bowl, rice, grilled fish plate, and dipping sauce",
    defaultScale: 1,
    ringRadius: 0.44,
    duplicateStepX: 0.96,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  kitchen_bbq_grill: {
    type: "kitchen_bbq_grill",
    category: "kitchen",
    nameKm: "ចង្ក្រានអាំងសាច់ BBQ",
    promptEn: "outdoor charcoal BBQ meat grill with glowing red embers, steel grates, wooden side tray, skewers, and rising savory smoke",
    defaultScale: 1,
    ringRadius: 0.72,
    duplicateStepX: 1.6,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  // Cooking Meats & Seafood (interactive pick -> cook -> eat)
  meat_beef: {
    type: "meat_beef",
    category: "meat",
    nameKm: "សាច់គោ",
    promptEn: "wooden butcher platter holding thick marbled raw red beef steaks with rosemary sprigs and garlic cloves",
    defaultScale: 1,
    ringRadius: 0.42,
    duplicateStepX: 0.95,
    duplicateStepZ: 0,
  },
  meat_pork: {
    type: "meat_pork",
    category: "meat",
    nameKm: "សាច់ជ្រូក",
    promptEn: "wooden meat tray presenting layered raw pork belly slabs with white fat streaks and fresh herbs",
    defaultScale: 1,
    ringRadius: 0.42,
    duplicateStepX: 0.95,
    duplicateStepZ: 0,
  },
  meat_pork_ribs: {
    type: "meat_pork_ribs",
    category: "meat",
    nameKm: "ឆ្អឹងជំនីរជ្រូក",
    promptEn: "butcher tray holding a rack of fresh raw pork ribs with bone ends and red pepper seasoning",
    defaultScale: 1,
    ringRadius: 0.44,
    duplicateStepX: 0.98,
    duplicateStepZ: 0,
  },
  meat_chicken: {
    type: "meat_chicken",
    category: "meat",
    nameKm: "សាច់មាន់",
    promptEn: "clean kitchen tray holding a fresh raw whole chicken and plump drumsticks with lime halves",
    defaultScale: 1,
    ringRadius: 0.44,
    duplicateStepX: 0.96,
    duplicateStepZ: 0,
  },
  meat_chicken_wing: {
    type: "meat_chicken_wing",
    category: "meat",
    nameKm: "ស្លាបមាន់",
    promptEn: "plate neatly stacked with marinated raw chicken wings garnished with green scallions",
    defaultScale: 1,
    ringRadius: 0.4,
    duplicateStepX: 0.9,
    duplicateStepZ: 0,
  },
  meat_duck: {
    type: "meat_duck",
    category: "meat",
    nameKm: "សាច់ទា",
    promptEn: "ceramic butcher platter displaying a whole plump raw duck prepared for roasting",
    defaultScale: 1,
    ringRadius: 0.44,
    duplicateStepX: 0.98,
    duplicateStepZ: 0,
  },
  meat_lamb: {
    type: "meat_lamb",
    category: "meat",
    nameKm: "សាច់ចៀម",
    promptEn: "wooden board holding bone-in raw lamb rib chops with garlic and fresh herbs",
    defaultScale: 1,
    ringRadius: 0.42,
    duplicateStepX: 0.94,
    duplicateStepZ: 0,
  },
  meat_fish: {
    type: "meat_fish",
    category: "meat",
    nameKm: "ត្រីស្រស់",
    promptEn: "fresh silver Cambodian river fish displayed on banana leaves with lemongrass and lime wedges",
    defaultScale: 1,
    ringRadius: 0.44,
    duplicateStepX: 0.98,
    duplicateStepZ: 0,
  },
  meat_salmon: {
    type: "meat_salmon",
    category: "meat",
    nameKm: "ត្រីសាលម៉ុន",
    promptEn: "wooden sushi tray holding bright coral-orange salmon fillets with white marbling and lemon slices",
    defaultScale: 1,
    ringRadius: 0.42,
    duplicateStepX: 0.94,
    duplicateStepZ: 0,
  },
  meat_shrimp: {
    type: "meat_shrimp",
    category: "meat",
    nameKm: "បង្គា",
    promptEn: "woven tray overflowing with fresh curved tiger prawns on crushed ice with lime halves",
    defaultScale: 1,
    ringRadius: 0.42,
    duplicateStepX: 0.94,
    duplicateStepZ: 0,
  },
  meat_crab: {
    type: "meat_crab",
    category: "meat",
    nameKm: "ក្ដាម",
    promptEn: "coastal market bamboo tray holding plump fresh blue-shell sea crabs with prominent claws",
    defaultScale: 1,
    ringRadius: 0.44,
    duplicateStepX: 0.98,
    duplicateStepZ: 0,
  },
  meat_squid: {
    type: "meat_squid",
    category: "meat",
    nameKm: "មឹក",
    promptEn: "clean platter holding fresh whole pearly-white squid with trailing tentacles and red chili",
    defaultScale: 1,
    ringRadius: 0.42,
    duplicateStepX: 0.94,
    duplicateStepZ: 0,
  },
  meat_sausage: {
    type: "meat_sausage",
    category: "meat",
    nameKm: "សាច់ក្រក",
    promptEn: "traditional wooden platter holding plump linked Cambodian beef and pork sausages",
    defaultScale: 1,
    ringRadius: 0.42,
    duplicateStepX: 0.94,
    duplicateStepZ: 0,
  },
  meat_meatball: {
    type: "meat_meatball",
    category: "meat",
    nameKm: "ប្រហិតសាច់គោ",
    promptEn: "ceramic dish piled with bouncy raw beef meatballs and bamboo skewers ready for grilling",
    defaultScale: 1,
    ringRadius: 0.4,
    duplicateStepX: 0.9,
    duplicateStepZ: 0,
  },
  meat_skewer: {
    type: "meat_skewer",
    category: "meat",
    nameKm: "សាច់អាំងចង្កាក់",
    promptEn: "bamboo tray loaded with marinated Cambodian beef skewers alternating with colorful bell peppers",
    defaultScale: 1,
    ringRadius: 0.44,
    duplicateStepX: 0.96,
    duplicateStepZ: 0,
  },
  meat_egg: {
    type: "meat_egg",
    category: "meat",
    nameKm: "ពងមាន់ & ពងទា",
    promptEn: "woven kitchen basket filled with speckled brown chicken eggs and smooth cream duck eggs",
    defaultScale: 1,
    ringRadius: 0.38,
    duplicateStepX: 0.88,
    duplicateStepZ: 0,
  },
  // Dining sets, chairs, rice dishes, Khmer soups & drinks
  dining_set_wood_khmer: {
    type: "dining_set_wood_khmer",
    category: "dining",
    nameKm: "ឈុតតុឈើខ្មែរ & កៅអី",
    promptEn: "warm Khmer wooden dining table with 4 matching chairs laden with steaming rice bowl, grilled fish, sour soup pot, water pitcher and glasses",
    defaultScale: 1,
    ringRadius: 1.25,
    duplicateStepX: 2.8,
    duplicateStepZ: 0,
  },
  dining_set_round_feast: {
    type: "dining_set_round_feast",
    category: "dining",
    nameKm: "តុមូលម្ហូបជុំគ្នា",
    promptEn: "round banquet dining table with cream tablecloth, lazy Susan, 4 cushioned chairs, roast chicken, stir-fry dishes, rice pot and fruit juices",
    defaultScale: 1,
    ringRadius: 1.2,
    duplicateStepX: 2.8,
    duplicateStepZ: 0,
  },
  dining_set_cafe_bistro: {
    type: "dining_set_cafe_bistro",
    category: "dining",
    nameKm: "តុកាហ្វេ & បង្អែម",
    promptEn: "cozy bistro round cafe table with 2 curved wooden chairs, iced milk coffee, pastry cake and hot tea cup",
    defaultScale: 1,
    ringRadius: 0.92,
    duplicateStepX: 2.2,
    duplicateStepZ: 0,
  },
  dining_set_low_mat: {
    type: "dining_set_low_mat",
    category: "dining",
    nameKm: "កន្ទេលឈុតអាហារខ្មែរ",
    promptEn: "traditional woven Khmer reed floor mat with low wooden tray table, 4 silk cushions, Lok Lak rice, somlor korkor pot, tea kettle and water cups",
    defaultScale: 1,
    ringRadius: 1.18,
    duplicateStepX: 2.6,
    duplicateStepZ: 0,
  },
  dining_chair_wood: {
    type: "dining_chair_wood",
    category: "dining",
    nameKm: "កៅអីឈើបង្អែក",
    promptEn: "classic sturdy wooden dining chair with slatted backrest and warm cushioned seat",
    defaultScale: 1,
    ringRadius: 0.36,
    duplicateStepX: 0.8,
    duplicateStepZ: 0,
  },
  dining_stool_round: {
    type: "dining_stool_round",
    category: "dining",
    nameKm: "កៅអីមូលតូបបាយ",
    promptEn: "round Cambodian street-food dining stool with wooden seat and sturdy painted metal legs",
    defaultScale: 1,
    ringRadius: 0.34,
    duplicateStepX: 0.75,
    duplicateStepZ: 0,
  },
  meal_steamed_rice: {
    type: "meal_steamed_rice",
    category: "dining",
    nameKm: "បាយសក្ដៅ & ម្ហូប",
    promptEn: "wooden dining stand serving fluffy steaming jasmine rice bowls with bamboo chopsticks, side soup and water glass",
    defaultScale: 1,
    ringRadius: 0.42,
    duplicateStepX: 0.95,
    duplicateStepZ: 0,
  },
  meal_fried_rice: {
    type: "meal_fried_rice",
    category: "dining",
    nameKm: "បាយឆាសាច់គោ & ពង",
    promptEn: "serving table holding golden Cambodian fried rice plates topped with sunny-side-up fried eggs, cucumber slices and sauce dish",
    defaultScale: 1,
    ringRadius: 0.42,
    duplicateStepX: 0.95,
    duplicateStepZ: 0,
  },
  meal_lok_lak: {
    type: "meal_lok_lak",
    category: "dining",
    nameKm: "បាយឡុកឡាក់សាច់គោ",
    promptEn: "signature Khmer beef Lok Lak platter with domed white rice, seared beef cubes, fried egg, tomatoes and lime-pepper dip",
    defaultScale: 1,
    ringRadius: 0.44,
    duplicateStepX: 0.98,
    duplicateStepZ: 0,
  },
  meal_kuy_teav: {
    type: "meal_kuy_teav",
    category: "dining",
    nameKm: "គុយទាវសាច់គោ",
    promptEn: "steaming porcelain bowls of Khmer Kuy Teav noodle soup with golden broth, beef meatballs, fresh herbs and chopsticks",
    defaultScale: 1,
    ringRadius: 0.42,
    duplicateStepX: 0.95,
    duplicateStepZ: 0,
  },
  meal_amok_fish: {
    type: "meal_amok_fish",
    category: "dining",
    nameKm: "អាម៉ុកត្រីខ្មែរ",
    promptEn: "traditional Cambodian fish Amok steamed in green banana leaf cups swirled with coconut cream and red chili strips",
    defaultScale: 1,
    ringRadius: 0.42,
    duplicateStepX: 0.95,
    duplicateStepZ: 0,
  },
  meal_somlor_korkor: {
    type: "meal_somlor_korkor",
    category: "dining",
    nameKm: "សម្លរកកូរខ្មែរ",
    promptEn: "steaming earthen clay pot of traditional Khmer Somlor Korkor soup loaded with pumpkin, vegetables and fragrant herbs",
    defaultScale: 1,
    ringRadius: 0.44,
    duplicateStepX: 0.98,
    duplicateStepZ: 0,
  },
  meal_curry_soup: {
    type: "meal_curry_soup",
    category: "dining",
    nameKm: "សម្លរការីមាន់",
    promptEn: "rich red-golden Cambodian chicken curry bowl with tender potatoes, carrots and crusty sliced baguette",
    defaultScale: 1,
    ringRadius: 0.42,
    duplicateStepX: 0.95,
    duplicateStepZ: 0,
  },
  meal_stirfry_veggie: {
    type: "meal_stirfry_veggie",
    category: "dining",
    nameKm: "ឆាបន្លែចម្រុះ",
    promptEn: "ceramic platter of glossy wok stir-fried broccoli, carrot slices, bell peppers and savory garlic sauce",
    defaultScale: 1,
    ringRadius: 0.42,
    duplicateStepX: 0.95,
    duplicateStepZ: 0,
  },
  drink_pure_water: {
    type: "drink_pure_water",
    category: "dining",
    nameKm: "ទឹកបរិសុទ្ធ & កែវ",
    promptEn: "crystal glass water pitcher filled with chilled pure water and ice alongside clear drinking glasses on a wooden tray",
    defaultScale: 1,
    ringRadius: 0.42,
    duplicateStepX: 0.92,
    duplicateStepZ: 0,
  },
  drink_coconut: {
    type: "drink_coconut",
    category: "dining",
    nameKm: "ដូងខ្ចីស្រស់",
    promptEn: "wooden stand displaying fresh chilled green Cambodian young coconuts with open tops and bamboo drinking straws",
    defaultScale: 1,
    ringRadius: 0.42,
    duplicateStepX: 0.94,
    duplicateStepZ: 0,
  },
  drink_iced_coffee: {
    type: "drink_iced_coffee",
    category: "dining",
    nameKm: "កាហ្វេទឹកដោះគោទឹកកក",
    promptEn: "tall clear glasses of layered Khmer iced milk coffee with ice cubes and striped straws on a serving table",
    defaultScale: 1,
    ringRadius: 0.4,
    duplicateStepX: 0.9,
    duplicateStepZ: 0,
  },
  drink_orange_juice: {
    type: "drink_orange_juice",
    category: "dining",
    nameKm: "ទឹកក្រូចច្របាច់",
    promptEn: "vibrant glasses of freshly squeezed orange juice garnished with citrus wheel slices and straws",
    defaultScale: 1,
    ringRadius: 0.4,
    duplicateStepX: 0.9,
    duplicateStepZ: 0,
  },
  drink_hot_tea: {
    type: "drink_hot_tea",
    category: "dining",
    nameKm: "តែក្ដៅបុរាណ",
    promptEn: "steaming glazed ceramic teapot and small porcelain teacups arranged neatly on a bamboo serving tray",
    defaultScale: 1,
    ringRadius: 0.42,
    duplicateStepX: 0.92,
    duplicateStepZ: 0,
  },
  drink_smoothie: {
    type: "drink_smoothie",
    category: "dining",
    nameKm: "ទឹកក្រឡុកផ្លែឈើ",
    promptEn: "colorful berry and mango fruit smoothie cups with domed creamy whipped tops and pastel straws",
    defaultScale: 1,
    ringRadius: 0.4,
    duplicateStepX: 0.9,
    duplicateStepZ: 0,
  },
  // Electronics — Smartphones (8 types)
  phone_flagship_pro: {
    type: "phone_flagship_pro",
    category: "electronics",
    nameKm: "ទូរស័ព្ទទំនើប Pro",
    promptEn: "modern titanium flagship pro smartphone displayed on a sleek brushed aluminum stand with glowing OLED screen and triple-lens camera island",
    defaultScale: 1,
    ringRadius: 0.34,
    duplicateStepX: 0.72,
    duplicateStepZ: 0,
  },
  phone_foldable_book: {
    type: "phone_foldable_book",
    category: "electronics",
    nameKm: "ទូរស័ព្ទបត់សៀវភៅ",
    promptEn: "unfolded book-style foldable smartphone showing a wide dual-panel split screen on a minimalist display stand",
    defaultScale: 1,
    ringRadius: 0.38,
    duplicateStepX: 0.8,
    duplicateStepZ: 0,
  },
  phone_flip_compact: {
    type: "phone_flip_compact",
    category: "electronics",
    nameKm: "ទូរស័ព្ទបត់ Flip",
    promptEn: "sleek clamshell flip smartphone angled open with metallic hinge and bright compact cover display",
    defaultScale: 1,
    ringRadius: 0.32,
    duplicateStepX: 0.68,
    duplicateStepZ: 0,
  },
  phone_gaming_rgb: {
    type: "phone_gaming_rgb",
    category: "electronics",
    nameKm: "ទូរស័ព្ទហ្គេម RGB",
    promptEn: "angular gaming smartphone in landscape dock with glowing RGB accent strips, cooling vent fins, and vibrant game HUD screen",
    defaultScale: 1,
    ringRadius: 0.38,
    duplicateStepX: 0.8,
    duplicateStepZ: 0,
  },
  phone_budget_dual: {
    type: "phone_budget_dual",
    category: "electronics",
    nameKm: "ទូរស័ព្ទដៃទូទៅ",
    promptEn: "clean modern everyday smartphone with pastel frame, dual rear camera bump, and bright home screen on a compact cradle",
    defaultScale: 1,
    ringRadius: 0.32,
    duplicateStepX: 0.68,
    duplicateStepZ: 0,
  },
  phone_rugged_outdoor: {
    type: "phone_rugged_outdoor",
    category: "electronics",
    nameKm: "ទូរស័ព្ទធន់ជ្រាបទឹក",
    promptEn: "armored rugged outdoor smartphone with ribbed shockproof rubber bumpers, yellow trim accents, and GPS map display",
    defaultScale: 1,
    ringRadius: 0.34,
    duplicateStepX: 0.72,
    duplicateStepZ: 0,
  },
  phone_camera_ultra: {
    type: "phone_camera_ultra",
    category: "electronics",
    nameKm: "ទូរស័ព្ទកាមេរ៉ា Ultra",
    promptEn: "photography ultra smartphone with leather-textured back, oversized circular pro camera ring, and live viewfinder screen",
    defaultScale: 1,
    ringRadius: 0.34,
    duplicateStepX: 0.72,
    duplicateStepZ: 0,
  },
  phone_charging_dock: {
    type: "phone_charging_dock",
    category: "electronics",
    nameKm: "ទូរស័ព្ទលើបន្ទះសាក",
    promptEn: "modern smartphone mounted upright on a magnetic wireless charging dock with glowing cyan status ring",
    defaultScale: 1,
    ringRadius: 0.34,
    duplicateStepX: 0.72,
    duplicateStepZ: 0,
  },
  // Electronics — Computers (8 types)
  pc_desktop_office: {
    type: "pc_desktop_office",
    category: "electronics",
    nameKm: "កុំព្យូទ័រលើតុការិយាល័យ",
    promptEn: "clean modern office desktop computer setup with matte tower PC, flat widescreen monitor, keyboard, and wireless mouse on a wood desk",
    defaultScale: 1,
    ringRadius: 0.78,
    duplicateStepX: 1.65,
    duplicateStepZ: 0,
  },
  pc_gaming_rgb: {
    type: "pc_gaming_rgb",
    category: "electronics",
    nameKm: "កុំព្យូទ័រហ្គេម RGB",
    promptEn: "tempered-glass RGB gaming PC tower with glowing fans alongside curved gaming monitor, mechanical RGB keyboard, and headset stand on a dark desk",
    defaultScale: 1,
    ringRadius: 0.88,
    duplicateStepX: 1.85,
    duplicateStepZ: 0,
  },
  pc_all_in_one: {
    type: "pc_all_in_one",
    category: "electronics",
    nameKm: "កុំព្យូទ័រ All-in-One",
    promptEn: "ultra-slim aluminum all-in-one desktop computer with pastel anodized chin, crisp display, slim keyboard, and wireless mouse on a minimalist desk",
    defaultScale: 1,
    ringRadius: 0.68,
    duplicateStepX: 1.45,
    duplicateStepZ: 0,
  },
  pc_ultrawide_studio: {
    type: "pc_ultrawide_studio",
    category: "electronics",
    nameKm: "កុំព្យូទ័រអេក្រង់កោងវែង",
    promptEn: "creative studio computer desk featuring a wide curved ultrawide monitor, twin studio monitor speakers, compact cube PC, and wireless keyboard",
    defaultScale: 1,
    ringRadius: 0.86,
    duplicateStepX: 1.8,
    duplicateStepZ: 0,
  },
  pc_laptop_ultrabook: {
    type: "pc_laptop_ultrabook",
    category: "electronics",
    nameKm: "កុំព្យូទ័រយួរដៃស្ដើង",
    promptEn: "thin brushed aluminum ultrabook laptop open on a sleek small table with illuminated screen, chiclet keyboard, and precision trackpad",
    defaultScale: 1,
    ringRadius: 0.52,
    duplicateStepX: 1.15,
    duplicateStepZ: 0,
  },
  pc_laptop_gaming: {
    type: "pc_laptop_gaming",
    category: "electronics",
    nameKm: "កុំព្យូទ័រយួរដៃហ្គេម",
    promptEn: "performance gaming laptop with matte obsidian chassis, rear exhaust vents, glowing RGB keyboard deck, and vivid game screen on a stand desk",
    defaultScale: 1,
    ringRadius: 0.56,
    duplicateStepX: 1.2,
    duplicateStepZ: 0,
  },
  pc_workstation_dual: {
    type: "pc_workstation_dual",
    category: "electronics",
    nameKm: "កុំព្យូទ័រអេក្រង់ភ្លោះ",
    promptEn: "dual-monitor productivity workstation on articulated desk arm with dark workstation tower, wide desk mat, and mechanical keyboard",
    defaultScale: 1,
    ringRadius: 0.88,
    duplicateStepX: 1.85,
    duplicateStepZ: 0,
  },
  pc_mini_server: {
    type: "pc_mini_server",
    category: "electronics",
    nameKm: "កុំព្យូទ័រ Mini PC",
    promptEn: "compact brushed silver Mini PC cube paired with crisp landscape monitor, USB hub, and compact wireless keyboard on a tidy stand",
    defaultScale: 1,
    ringRadius: 0.62,
    duplicateStepX: 1.35,
    duplicateStepZ: 0,
  },
  // Electronics — TVs (8 types)
  tv_smart_oled_wall: {
    type: "tv_smart_oled_wall",
    category: "electronics",
    nameKm: "ទូរទស្សន៍ Smart OLED",
    promptEn: "ultra-thin bezel-less Smart OLED television mounted on a sleek dark floor column stand with vivid cinematic screen glow",
    defaultScale: 1,
    ringRadius: 0.92,
    duplicateStepX: 2.0,
    duplicateStepZ: 0,
  },
  tv_4k_stand_modern: {
    type: "tv_4k_stand_modern",
    category: "electronics",
    nameKm: "ទូរទស្សន៍ 4K លើតុ",
    promptEn: "large 4K smart flat-screen TV resting on a mid-century walnut wood media console with slatted cabinet doors",
    defaultScale: 1,
    ringRadius: 1.05,
    duplicateStepX: 2.25,
    duplicateStepZ: 0,
  },
  tv_curved_cinema: {
    type: "tv_curved_cinema",
    category: "electronics",
    nameKm: "ទូរទស្សន៍អេក្រង់កោង",
    promptEn: "wide curved cinema television on a sculpted brushed-chrome pedestal stand with soft ambient rear glow",
    defaultScale: 1,
    ringRadius: 1.02,
    duplicateStepX: 2.2,
    duplicateStepZ: 0,
  },
  tv_home_theater: {
    type: "tv_home_theater",
    category: "electronics",
    nameKm: "ឈុត TV រោងកុនគ្រួសារ",
    promptEn: "full home theater TV setup with oversized smart TV, wide soundbar, floor-standing left and right tower speakers, and matte subwoofer on a low console",
    defaultScale: 1,
    ringRadius: 1.25,
    duplicateStepX: 2.65,
    duplicateStepZ: 0,
  },
  tv_outdoor_led_billboard: {
    type: "tv_outdoor_led_billboard",
    category: "electronics",
    nameKm: "អេក្រង់ TV LED ធំ",
    promptEn: "giant outdoor commercial LED TV screen supported by a rugged steel truss frame and concrete weighted base",
    defaultScale: 1,
    ringRadius: 1.35,
    duplicateStepX: 2.9,
    duplicateStepZ: 0,
  },
  tv_easel_frame: {
    type: "tv_easel_frame",
    category: "electronics",
    nameKm: "ទូរទស្សន៍ស៊ុមគំនូរ",
    promptEn: "designer gallery Frame TV with light oak picture bezel mounted on slim Scandinavian tripod easel legs displaying artwork",
    defaultScale: 1,
    ringRadius: 0.85,
    duplicateStepX: 1.85,
    duplicateStepZ: 0,
  },
  tv_retro_crt: {
    type: "tv_retro_crt",
    category: "electronics",
    nameKm: "ទូរទស្សន៍បុរាណ CRT",
    promptEn: "nostalgic vintage walnut wood-cabinet CRT television with curved glass tube screen, brass tuning dials, and chrome rabbit-ear antennas",
    defaultScale: 1,
    ringRadius: 0.65,
    duplicateStepX: 1.4,
    duplicateStepZ: 0,
  },
  tv_portable_rolling: {
    type: "tv_portable_rolling",
    category: "electronics",
    nameKm: "ទូរទស្សន៍ចល័តមានកង់",
    promptEn: "modern smart conference TV mounted on a wheeled rolling steel presentation cart with utility media shelf and camera bar",
    defaultScale: 1,
    ringRadius: 0.72,
    duplicateStepX: 1.6,
    duplicateStepZ: 0,
  },
  // Electronics — Tablets (8 types)
  tablet_pro_stylus: {
    type: "tablet_pro_stylus",
    category: "electronics",
    nameKm: "ថេបផ្លេត Pro & ប៊ិច",
    promptEn: "ultra-thin pro tablet resting on a brushed aluminum stand with white magnetic stylus pen beside a glowing creative UI screen",
    defaultScale: 1,
    ringRadius: 0.42,
    duplicateStepX: 0.9,
    duplicateStepZ: 0,
  },
  tablet_keyboard_folio: {
    type: "tablet_keyboard_folio",
    category: "electronics",
    nameKm: "ថេបផ្លេតក្តារចុច 2-in-1",
    promptEn: "2-in-1 tablet computer docked upright in a charcoal magnetic keyboard folio cover with trackpad and bright document screen",
    defaultScale: 1,
    ringRadius: 0.44,
    duplicateStepX: 0.96,
    duplicateStepZ: 0,
  },
  tablet_drawing_pen: {
    type: "tablet_drawing_pen",
    category: "electronics",
    nameKm: "ថេបផ្លេតគូររូបឌីជីថល",
    promptEn: "tilted graphic pen display tablet on an ergonomic stand showing a colorful digital illustration canvas with express keys and stylus holder",
    defaultScale: 1,
    ringRadius: 0.52,
    duplicateStepX: 1.12,
    duplicateStepZ: 0,
  },
  tablet_kids_rugged: {
    type: "tablet_kids_rugged",
    category: "electronics",
    nameKm: "ថេបផ្លេតកុមារធន់",
    promptEn: "playful thick shockproof foam-cased kids tablet with bright carry-handle kickstand and colorful educational learning screen",
    defaultScale: 1,
    ringRadius: 0.44,
    duplicateStepX: 0.95,
    duplicateStepZ: 0,
  },
  tablet_mini_reader: {
    type: "tablet_mini_reader",
    category: "electronics",
    nameKm: "ថេបផ្លេតតូចអានសៀវភៅ",
    promptEn: "compact matte mini tablet e-reader on a warm oak cradle displaying crisp book pages",
    defaultScale: 1,
    ringRadius: 0.36,
    duplicateStepX: 0.78,
    duplicateStepZ: 0,
  },
  tablet_pos_kiosk: {
    type: "tablet_pos_kiosk",
    category: "electronics",
    nameKm: "ថេបផ្លេតគិតលុយ POS",
    promptEn: "sleek cafe and retail swivel tablet POS checkout terminal with integrated card reader and bright order dashboard screen",
    defaultScale: 1,
    ringRadius: 0.48,
    duplicateStepX: 1.05,
    duplicateStepZ: 0,
  },
  tablet_foldable_wide: {
    type: "tablet_foldable_wide",
    category: "electronics",
    nameKm: "ថេបផ្លេតបត់ទំនើប",
    promptEn: "futuristic wide dual-panel foldable glass tablet on angled display cradle showing multi-window workspace",
    defaultScale: 1,
    ringRadius: 0.52,
    duplicateStepX: 1.12,
    duplicateStepZ: 0,
  },
  tablet_wall_smarthome: {
    type: "tablet_wall_smarthome",
    category: "electronics",
    nameKm: "ថេបផ្លេតផ្ទះឆ្លាតវៃ",
    promptEn: "architectural smart-home control tablet mounted on a sleek matte floor pedestal showing lighting and climate dashboard",
    defaultScale: 1,
    ringRadius: 0.48,
    duplicateStepX: 1.05,
    duplicateStepZ: 0,
  },
  // Animated interactive handheld weapons, firearms & armory props
  weapon_pistol_9mm: {
    type: "weapon_pistol_9mm",
    category: "weapons",
    nameKm: "កាំភ្លើងខ្លី 9mm",
    promptEn: "stylized 3D animated semi-automatic 9mm tactical pistol on sleek display pedestal with red laser sight, brushed steel slide, and crisp muzzle flash pulse",
    defaultScale: 1,
    ringRadius: 0.48,
    duplicateStepX: 1.0,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  weapon_revolver_gold: {
    type: "weapon_revolver_gold",
    category: "weapons",
    nameKm: "កាំភ្លើងវិលមាស",
    promptEn: "stylized 3D animated polished gold classic revolver with spinning six-round cylinder, walnut grip, and golden spark muzzle glint on display stand",
    defaultScale: 1,
    ringRadius: 0.5,
    duplicateStepX: 1.05,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  weapon_assault_rifle: {
    type: "weapon_assault_rifle",
    category: "weapons",
    nameKm: "កាំភ្លើងវែងតាក់ទិក",
    promptEn: "stylized 3D animated modular tactical assault rifle on folding bipod stand with holographic red-dot sight, curved magazine, rail attachments, and bright muzzle flash",
    defaultScale: 1,
    ringRadius: 0.68,
    duplicateStepX: 1.45,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  weapon_sniper_scope: {
    type: "weapon_sniper_scope",
    category: "weapons",
    nameKm: "កាំភ្លើងស្នៃព័រ",
    promptEn: "stylized 3D animated long-range precision sniper rifle on tall bipod with emerald-tinted telescopic optic scope, fluted barrel, muzzle brake, and glowing laser dot",
    defaultScale: 1,
    ringRadius: 0.78,
    duplicateStepX: 1.65,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  weapon_shotgun_pump: {
    type: "weapon_shotgun_pump",
    category: "weapons",
    nameKm: "កាំភ្លើងប្រមាញ់",
    promptEn: "stylized 3D animated tactical pump-action shotgun on display stand with animated sliding forend pump, side shell rack holding red brass shells, and bright spark flash",
    defaultScale: 1,
    ringRadius: 0.66,
    duplicateStepX: 1.4,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  weapon_smg_compact: {
    type: "weapon_smg_compact",
    category: "weapons",
    nameKm: "កាំភ្លើងយន្តតូច SMG",
    promptEn: "stylized 3D animated compact tactical submachine gun with round drum magazine, cyan reflex optic, folding stock, and rapid-fire muzzle flicker",
    defaultScale: 1,
    ringRadius: 0.56,
    duplicateStepX: 1.2,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  weapon_rocket_rpg: {
    type: "weapon_rocket_rpg",
    category: "weapons",
    nameKm: "កាំជ្រួច RPG",
    promptEn: "stylized 3D animated shoulder-fired rocket launcher mounted on tactical cradle with olive tube, bright orange warhead nose cone, and glowing rear exhaust flare vent",
    defaultScale: 1,
    ringRadius: 0.72,
    duplicateStepX: 1.55,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  weapon_minigun_stand: {
    type: "weapon_minigun_stand",
    category: "weapons",
    nameKm: "កាំភ្លើងយន្តបង្វិល",
    promptEn: "stylized 3D animated tripod-mounted six-barrel rotary minigun turret with continuously spinning gunmetal barrels, brass ammo drum, and pulsing amber muzzle blast",
    defaultScale: 1,
    ringRadius: 0.74,
    duplicateStepX: 1.5,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  weapon_bow_compound: {
    type: "weapon_bow_compound",
    category: "weapons",
    nameKm: "ធ្នូ & ព្រួញ",
    promptEn: "stylized 3D animated modern compound bow with glowing energy arrow tip, taut bowstring, dual pulley cams, and wooden quiver stand filled with fletched arrows",
    defaultScale: 1,
    ringRadius: 0.62,
    duplicateStepX: 1.3,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  weapon_katana_sword: {
    type: "weapon_katana_sword",
    category: "weapons",
    nameKm: "ដាវសាមូរ៉ៃ",
    promptEn: "stylized 3D animated polished curved steel katana sword resting on crimson-and-black lacquered rack with gold tsuba guard and shimmering light glint",
    defaultScale: 1,
    ringRadius: 0.64,
    duplicateStepX: 1.35,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  weapon_khmer_sword_shield: {
    type: "weapon_khmer_sword_shield",
    category: "weapons",
    nameKm: "ដាវ & ខែលខ្មែរ",
    promptEn: "stylized 3D animated traditional Cambodian bronze-and-gold round warrior shield embossed with radiant lotus medallion paired with a gleaming curved Khmer sword on carved stand",
    defaultScale: 1,
    ringRadius: 0.62,
    duplicateStepX: 1.32,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  weapon_grenade_plasma_rack: {
    type: "weapon_grenade_plasma_rack",
    category: "weapons",
    nameKm: "ប្រអប់គ្រាប់បែក & ភ្លើងសញ្ញា",
    promptEn: "stylized 3D animated tactical field case holding cartoon flashbang, green smoke canister, and pulsing red-amber signal flare beacon with glowing readiness LEDs",
    defaultScale: 1,
    ringRadius: 0.56,
    duplicateStepX: 1.2,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  fire_campfire: {
    type: "fire_campfire",
    category: "fire",
    nameKm: "ភ្លើងជំរុំព្រៃ",
    promptEn: "stylized 3D animated forest campfire with crossed wooden logs inside a ring of smooth river stones, warm flickering orange-gold multi-layered flames, rising glowing embers, soft smoke puffs, and warm ground glow",
    defaultScale: 1,
    ringRadius: 0.72,
    duplicateStepX: 1.6,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  fire_bonfire_giant: {
    type: "fire_bonfire_giant",
    category: "fire",
    nameKm: "ភ្លើងគំនរឈើធំ",
    promptEn: "stylized 3D animated giant teepee bonfire stacked with tall timber logs, roaring tall dancing flames, swirling bright ember sparks, billowing smoke plume, and rich warm ground illumination",
    defaultScale: 1,
    ringRadius: 1.05,
    duplicateStepX: 2.3,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  fire_torch_bamboo: {
    type: "fire_torch_bamboo",
    category: "fire",
    nameKm: "ចន្លុះឬស្សី",
    promptEn: "stylized 3D animated traditional bamboo village torch wrapped with rope, blazing flickering flame crown at the top, rising spark embers, and warm golden glow ring on the ground",
    defaultScale: 1,
    ringRadius: 0.36,
    duplicateStepX: 0.95,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  fire_brazier_khmer: {
    type: "fire_brazier_khmer",
    category: "fire",
    nameKm: "ចង្ក្រានភ្លើងលោហៈខ្មែរ",
    promptEn: "stylized 3D animated ornate bronze Khmer temple fire brazier bowl on a carved stone pedestal with glowing red coals, dancing golden flame tongues, and floating amber embers",
    defaultScale: 1,
    ringRadius: 0.56,
    duplicateStepX: 1.35,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  fire_candle_cluster: {
    type: "fire_candle_cluster",
    category: "fire",
    nameKm: "ទៀនបំភ្លឺ",
    promptEn: "stylized 3D animated cluster of three ivory wax candles of varying heights on a brass dish with gently swaying warm teardrop flames and soft golden glow",
    defaultScale: 1,
    ringRadius: 0.36,
    duplicateStepX: 0.85,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  fire_oil_lantern: {
    type: "fire_oil_lantern",
    category: "fire",
    nameKm: "ចង្កៀងប្រេងកាត",
    promptEn: "stylized 3D animated vintage brass oil hurricane lantern on a stone block with clear glass chimney housing a lively warm flickering flame core and amber glow",
    defaultScale: 1,
    ringRadius: 0.36,
    duplicateStepX: 0.85,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  fire_house_blaze: {
    type: "fire_house_blaze",
    category: "fire",
    nameKm: "ភ្លើងឆេះផ្ទះ",
    promptEn: "stylized cartoon 3D animated burning wooden shed frame with roaring orange-crimson flames bursting from roof and doorway, swirling embers, and billowing dark smoke puffs for dramatic action storytelling",
    defaultScale: 1,
    ringRadius: 1.3,
    duplicateStepX: 2.8,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  fire_forest_wildfire: {
    type: "fire_forest_wildfire",
    category: "fire",
    nameKm: "ភ្លើងឆេះព្រៃ",
    promptEn: "stylized cartoon 3D animated wildfire patch of charred fallen trunks and blazing brush with spreading flickering flame tongues, rising sparks, and thick drifting smoke plume",
    defaultScale: 1,
    ringRadius: 1.25,
    duplicateStepX: 2.6,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  fire_barrel_drum: {
    type: "fire_barrel_drum",
    category: "fire",
    nameKm: "ធុងភ្លើងដែក",
    promptEn: "stylized 3D animated industrial steel burn barrel drum with glowing air vents, roaring orange flame billowing from the top rim, floating embers, and wispy smoke",
    defaultScale: 1,
    ringRadius: 0.48,
    duplicateStepX: 1.15,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  fire_lava_fissure: {
    type: "fire_lava_fissure",
    category: "fire",
    nameKm: "ភ្លើងកំអែលភ្នំភ្លើង",
    promptEn: "stylized 3D animated cracked obsidian volcanic rock mound with pulsing molten orange magma fissures, rising lava bubbles, flame jets, and glowing magma halo",
    defaultScale: 1,
    ringRadius: 0.96,
    duplicateStepX: 2.1,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  fire_gas_flamethrower: {
    type: "fire_gas_flamethrower",
    category: "fire",
    nameKm: "ប៉ុស្តិ៍ភ្លើងហ្គាស",
    promptEn: "stylized 3D animated concert stage pyrotechnic gas flame jet projector box with pressurized brass nozzle shooting tall rhythmic orange flame plumes straight upward",
    defaultScale: 1,
    ringRadius: 0.52,
    duplicateStepX: 1.25,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  fire_magic_blue: {
    type: "fire_magic_blue",
    category: "fire",
    nameKm: "ភ្លើងវេទមន្តពណ៌ខៀវ",
    promptEn: "stylized 3D animated enchanted crystal brazier pedestal with swirling vivid cyan-blue arcane flame tongues, orbiting glowing blue sparks, and shimmering magic ground ring",
    defaultScale: 1,
    ringRadius: 0.62,
    duplicateStepX: 1.45,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  water_pond_lotus: {
    type: "water_pond_lotus",
    category: "water",
    nameKm: "ស្រះទឹក & ផ្កាឈូក",
    promptEn: "stylized 3D animated stone-rimmed lotus pond with shimmering turquoise water, gently bobbing lily pads, pink lotus flowers, and expanding concentric ripples",
    defaultScale: 1,
    ringRadius: 1.18,
    duplicateStepX: 2.5,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  water_fountain_tier: {
    type: "water_fountain_tier",
    category: "water",
    nameKm: "ទឹកបាញ់តុបតែង",
    promptEn: "stylized 3D animated tiered stone courtyard water fountain with arching droplet jets spraying into a rippling blue basin",
    defaultScale: 1,
    ringRadius: 1.05,
    duplicateStepX: 2.3,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  water_waterfall_cliff: {
    type: "water_waterfall_cliff",
    category: "water",
    nameKm: "ទឹកជ្រោះភ្នំ",
    promptEn: "stylized 3D animated rocky cliff waterfall with cascading translucent water curtain, splashing mist puffs, falling droplets, and rippling plunge pool",
    defaultScale: 1,
    ringRadius: 1.25,
    duplicateStepX: 2.7,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  water_river_stream: {
    type: "water_river_stream",
    category: "water",
    nameKm: "ស្ទឹង & អូរទឹកហូរ",
    promptEn: "stylized 3D animated pebble-lined village stream segment with continuously flowing white current foam streaks and glistening rippling water",
    defaultScale: 1,
    ringRadius: 1.32,
    duplicateStepX: 2.6,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  water_rain_cloud: {
    type: "water_rain_cloud",
    category: "water",
    nameKm: "ពពកទឹកភ្លៀង",
    promptEn: "stylized 3D animated floating rain cloud pouring slanted shimmering raindrops onto a rippling puddle on the ground",
    defaultScale: 1,
    ringRadius: 1.02,
    duplicateStepX: 2.2,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  water_rain_heavy_storm: {
    type: "water_rain_heavy_storm",
    category: "water",
    nameKm: "ភ្លៀងធ្លាក់ខ្លាំង & រន្ទះ",
    promptEn: "stylized 3D animated heavy rainstorm dark cloud with dense falling rain curtain, periodic bright yellow lightning bolt flash, and splashing ripples",
    defaultScale: 1,
    ringRadius: 1.36,
    duplicateStepX: 2.9,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  water_sprinkler_lawn: {
    type: "water_sprinkler_lawn",
    category: "water",
    nameKm: "ក្បាលបាញ់ទឹកស្រោចដំណាំ",
    promptEn: "stylized 3D animated rotating 360-degree brass and green garden sprinkler spraying twin curving translucent water arcs and fine mist puffs",
    defaultScale: 1,
    ringRadius: 0.65,
    duplicateStepX: 2.0,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  water_drip_irrigation: {
    type: "water_drip_irrigation",
    category: "water",
    nameKm: "ប្រព័ន្ធទឹកដំណក់ស្រោចបន្លែ",
    promptEn: "stylized 3D animated raised wooden vegetable planter bed with overhead drip irrigation pipe dripping glowing water droplets continuously onto green sprouts",
    defaultScale: 1,
    ringRadius: 1.0,
    duplicateStepX: 2.1,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  water_watering_can: {
    type: "water_watering_can",
    category: "water",
    nameKm: "ប៉ោតស្រោចផ្កា",
    promptEn: "stylized 3D animated green garden watering can mounted and tilting gently to pour shimmering water droplets onto a blooming flower bed",
    defaultScale: 1,
    ringRadius: 0.72,
    duplicateStepX: 1.65,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  water_well_bucket: {
    type: "water_well_bucket",
    category: "water",
    nameKm: "អណ្តូងទឹកភូមិ",
    promptEn: "stylized 3D animated traditional stone village water well with bamboo canopy roof, bobbing wooden rope bucket, and rippling water inside",
    defaultScale: 1,
    ringRadius: 0.85,
    duplicateStepX: 2.0,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  water_pump_hand: {
    type: "water_pump_hand",
    category: "water",
    nameKm: "បូមទឹកស្នប់ដៃ",
    promptEn: "stylized 3D animated classic blue village hand water pump with oscillating steel handle pouring an arching stream into a stone water basin",
    defaultScale: 1,
    ringRadius: 0.62,
    duplicateStepX: 1.5,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  water_spray_mist_arch: {
    type: "water_spray_mist_arch",
    category: "water",
    nameKm: "ខ្លោងទឹកស្រោច & ផ្សែងទឹក",
    promptEn: "stylized 3D animated sleek garden cooling mist arch tunnel spraying fine falling water droplets and soft translucent mist puffs",
    defaultScale: 1,
    ringRadius: 1.05,
    duplicateStepX: 2.3,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  farm_plough_ox: {
    type: "farm_plough_ox",
    category: "farm",
    nameKm: "នង្គ័លភ្ជួរស្រែ",
    promptEn: "stylized 3D animated traditional Cambodian wooden and steel ox plough rocking over furrowed wet soil with flying soil clods",
    defaultScale: 1,
    ringRadius: 1.05,
    duplicateStepX: 2.2,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  farm_hoe_shovel: {
    type: "farm_hoe_shovel",
    category: "farm",
    nameKm: "ចបកាប់ & ប៉ែល",
    promptEn: "stylized 3D animated wooden farm tool rack with gently swinging steel hoe, digging shovel, and garden rake over tilled soil",
    defaultScale: 1,
    ringRadius: 0.88,
    duplicateStepX: 1.9,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  farm_sickle_rice_sheaf: {
    type: "farm_sickle_rice_sheaf",
    category: "farm",
    nameKm: "កណ្ដៀវ & កណ្ដាប់ស្រូវ",
    promptEn: "stylized 3D animated golden Cambodian rice sheaf on a woven bamboo mat with rocking curved iron harvest sickle and floating golden chaff",
    defaultScale: 1,
    ringRadius: 0.82,
    duplicateStepX: 1.75,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  farm_wheelbarrow_harvest: {
    type: "farm_wheelbarrow_harvest",
    category: "farm",
    nameKm: "រទេះរុញដឹកដំណាំ",
    promptEn: "stylized 3D animated green steel farm wheelbarrow piled with bright pumpkins and cabbages with a spinning spoked front wheel",
    defaultScale: 1,
    ringRadius: 0.92,
    duplicateStepX: 2.0,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  farm_power_tiller: {
    type: "farm_power_tiller",
    category: "farm",
    nameKm: "គោយន្តភ្ជួរដី",
    promptEn: "stylized 3D animated Cambodian red walk-behind diesel power tiller koyun with spinning iron cage wheels, rotary blades, headlights, and exhaust puffs",
    defaultScale: 1,
    ringRadius: 1.25,
    duplicateStepX: 2.5,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  farm_water_wheel_noria: {
    type: "farm_water_wheel_noria",
    category: "farm",
    nameKm: "រហាត់ទឹកស្រោចស្រែ",
    promptEn: "stylized 3D animated traditional bamboo noria irrigation water wheel rotating smoothly in a concrete canal and pouring water arcs into a flume",
    defaultScale: 1,
    ringRadius: 1.28,
    duplicateStepX: 2.6,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  farm_sprinkler_boom: {
    type: "farm_sprinkler_boom",
    category: "farm",
    nameKm: "ដៃបាញ់ទឹកស្រោចស្រែ",
    promptEn: "stylized 3D animated sweeping galvanized crop-irrigation sprinkler boom spraying twin arcs of shimmering water droplets over lush green seedlings",
    defaultScale: 1,
    ringRadius: 1.22,
    duplicateStepX: 2.5,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  farm_backpack_sprayer: {
    type: "farm_backpack_sprayer",
    category: "farm",
    nameKm: "ធុងបាញ់ថ្នាំ & ស្រោចដំណាំ",
    promptEn: "stylized 3D animated blue agricultural backpack pump sprayer with oscillating handle and brass wand misting green crop rows",
    defaultScale: 1,
    ringRadius: 0.96,
    duplicateStepX: 2.0,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  farm_water_tank_solar: {
    type: "farm_water_tank_solar",
    category: "farm",
    nameKm: "ស៊ីទែនទឹកស្រោចដំណាំសូឡា",
    promptEn: "stylized 3D animated elevated blue farm water tower tank topped with a tilted solar panel pouring a steady irrigation stream into a concrete trough",
    defaultScale: 1,
    ringRadius: 1.15,
    duplicateStepX: 2.4,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  farm_rice_thresher: {
    type: "farm_rice_thresher",
    category: "farm",
    nameKm: "ម៉ាស៊ីនបោកស្រូវ",
    promptEn: "stylized 3D animated blue and yellow mechanical paddy rice thresher with spinning drum cylinder, golden rice mound, and drifting chaff particles",
    defaultScale: 1,
    ringRadius: 1.16,
    duplicateStepX: 2.4,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  farm_irrigation_pump_motor: {
    type: "farm_irrigation_pump_motor",
    category: "farm",
    nameKm: "ម៉ាស៊ីនបូមទឹកស្រែ",
    promptEn: "stylized 3D animated red centrifugal farm irrigation pump motor vibrating with exhaust puffs and shooting a pressurized water arc into a canal basin",
    defaultScale: 1,
    ringRadius: 1.18,
    duplicateStepX: 2.4,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  farm_paddy_bed_sprouts: {
    type: "farm_paddy_bed_sprouts",
    category: "farm",
    nameKm: "រងដំណាំ & ទុយោបាញ់ទឹក",
    promptEn: "stylized 3D animated raised wooden farm bed of lush young green crop sprouts with rotating brass center micro-sprinkler spraying twin water arcs",
    defaultScale: 1,
    ringRadius: 1.24,
    duplicateStepX: 2.5,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_concrete_mixer: {
    type: "build_concrete_mixer",
    category: "construction",
    nameKm: "ម៉ាស៊ីនលាយស៊ីម៉ង់ត៍",
    promptEn: "stylized 3D animated orange construction concrete cement mixer with spinning tilted drum, pneumatic wheels, wet mortar pile, and cement dust puffs",
    defaultScale: 1,
    ringRadius: 1.05,
    duplicateStepX: 2.2,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_excavator_mini: {
    type: "build_excavator_mini",
    category: "construction",
    nameKm: "គ្រឿងចក្រជីកដី (អេស្កាវ៉ាទ័រ)",
    promptEn: "stylized 3D animated yellow mini excavator crawler digger with rotating cab, flashing amber safety beacon, articulated swinging boom bucket, and dirt clods",
    defaultScale: 1,
    ringRadius: 1.38,
    duplicateStepX: 2.9,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_table_saw: {
    type: "build_table_saw",
    category: "construction",
    nameKm: "ម៉ាស៊ីនអារឈើតុ",
    promptEn: "stylized 3D animated woodworking construction table saw bench with spinning circular toothed blade, sliding timber plank, and flying golden sawdust",
    defaultScale: 1,
    ringRadius: 0.96,
    duplicateStepX: 2.0,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_hammer_toolbox: {
    type: "build_hammer_toolbox",
    category: "construction",
    nameKm: "ញញួរ & ប្រអប់ឧបករណ៍ជាង",
    promptEn: "stylized 3D animated carpenter workbench with open red metal toolbox, spirit level, timber beam, swinging claw hammer striking nails, and sparks",
    defaultScale: 1,
    ringRadius: 0.98,
    duplicateStepX: 2.1,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_drill_driver: {
    type: "build_drill_driver",
    category: "construction",
    nameKm: "ម៉ាស៊ីនខួង & វីសអគ្គិសនី",
    promptEn: "stylized 3D animated yellow cordless electric power drill reciprocating into a wooden framing post with spinning steel bit, LED light, and wood shavings",
    defaultScale: 1,
    ringRadius: 0.88,
    duplicateStepX: 1.9,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_welder_station: {
    type: "build_welder_station",
    category: "construction",
    nameKm: "ម៉ាស៊ីនផ្សារដែក",
    promptEn: "stylized 3D animated blue electric arc welding station on wheeled cart with gas cylinder, steel truss beam, pulsing bright cyan arc flash, sparks, and smoke",
    defaultScale: 1,
    ringRadius: 1.02,
    duplicateStepX: 2.2,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_scaffolding_tower: {
    type: "build_scaffolding_tower",
    category: "construction",
    nameKm: "រន្ទាសាងសង់ផ្ទះ",
    promptEn: "stylized 3D animated multi-tier galvanized steel construction scaffolding tower with wood plank decks, flashing warning beacon, and pulley hoist lifting bricks",
    defaultScale: 1,
    ringRadius: 1.24,
    duplicateStepX: 2.6,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_wheelbarrow_brick: {
    type: "build_wheelbarrow_brick",
    category: "construction",
    nameKm: "រទេះរុញដឹកឥដ្ឋ & ខ្សាច់",
    promptEn: "stylized 3D animated yellow steel construction wheelbarrow piled with red clay bricks and grey cement sack rocking with a spinning front wheel",
    defaultScale: 1,
    ringRadius: 0.92,
    duplicateStepX: 2.0,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_brick_wall_trowel: {
    type: "build_brick_wall_trowel",
    category: "construction",
    nameKm: "ជញ្ជាំងឥដ្ឋ & ស្លាបព្រាកំបោរ",
    promptEn: "stylized 3D animated half-built red brick house wall on concrete footing with mortar bucket, animated swinging mason trowel, and lime dust puffs",
    defaultScale: 1,
    ringRadius: 1.06,
    duplicateStepX: 2.2,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_ladder_paint_roller: {
    type: "build_ladder_paint_roller",
    category: "construction",
    nameKm: "ជណ្តើរ & រ៉ូឡូលាបថ្នាំផ្ទះ",
    promptEn: "stylized 3D animated aluminum A-frame step ladder next to a cream house wall panel with blue paint tray and animated rolling paint roller",
    defaultScale: 1,
    ringRadius: 1.04,
    duplicateStepX: 2.2,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_generator_light: {
    type: "build_generator_light",
    category: "construction",
    nameKm: "ម៉ាស៊ីនភ្លើង & អំពូលការដ្ឋាន",
    promptEn: "stylized 3D animated yellow construction diesel generator with spinning cooling fan, exhaust puffs, and tall telescoping tripod halogen work floodlight tower",
    defaultScale: 1,
    ringRadius: 1.02,
    duplicateStepX: 2.2,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_pile_wood_rebar: {
    type: "build_pile_wood_rebar",
    category: "construction",
    nameKm: "គំនរឈើ ស៊ីម៉ង់ត៍ & ដែកសរសៃ",
    promptEn: "stylized 3D animated wooden construction pallet stacked with grey cement sacks, timber planks, steel rebar bundle, and pulsing rebar cutter lever with sparks",
    defaultScale: 1,
    ringRadius: 1.08,
    duplicateStepX: 2.3,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_tower_crane: {
    type: "build_tower_crane",
    category: "construction",
    nameKm: "ដងស្ទូចសំណង់",
    promptEn: "stylized 3D animated yellow lattice tower crane with rotating slewing jib, counterweight, sliding trolley lifting steel beam, and flashing warning beacon",
    defaultScale: 1,
    ringRadius: 1.48,
    duplicateStepX: 3.1,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_road_roller: {
    type: "build_road_roller",
    category: "construction",
    nameKm: "ឡានកិនផ្លូវ",
    promptEn: "stylized 3D animated yellow road roller compactor with spinning heavy steel front drum, canopy cab, flashing amber beacon, exhaust smoke, and dust puffs",
    defaultScale: 1,
    ringRadius: 1.24,
    duplicateStepX: 2.6,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_jackhammer_station: {
    type: "build_jackhammer_station",
    category: "construction",
    nameKm: "ម៉ាស៊ីនខួងបំបែកថ្ម",
    promptEn: "stylized 3D animated pneumatic jackhammer breaking a concrete slab connected to a yellow portable air compressor with flying rock chips and dust",
    defaultScale: 1,
    ringRadius: 0.96,
    duplicateStepX: 2.0,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_safety_barricade: {
    type: "build_safety_barricade",
    category: "construction",
    nameKm: "របាំងការដ្ឋាន & កោណសុវត្ថិភាព",
    promptEn: "stylized 3D animated orange and white striped construction barricade fence with flashing strobe light and flanking traffic safety cones",
    defaultScale: 1,
    ringRadius: 1.12,
    duplicateStepX: 2.3,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_roof_truss_frame: {
    type: "build_roof_truss_frame",
    category: "construction",
    nameKm: "គ្រោងដំបូលផ្ទះឈើ",
    promptEn: "stylized 3D animated timber house roof truss framing with A-frame rafters, ridge beam, galvanized plates, swinging mallet, and sawdust puffs",
    defaultScale: 1,
    ringRadius: 1.26,
    duplicateStepX: 2.6,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_tile_cutter_bench: {
    type: "build_tile_cutter_bench",
    category: "construction",
    nameKm: "ម៉ាស៊ីនកាត់ការ៉ូ & ឥដ្ឋ",
    promptEn: "stylized 3D animated wet tile saw cutting workbench with spinning diamond blade, water tray, sliding ceramic tile, and spray mist",
    defaultScale: 1,
    ringRadius: 0.94,
    duplicateStepX: 2.0,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_site_office_cabin: {
    type: "build_site_office_cabin",
    category: "construction",
    nameKm: "តុប្លង់ផ្ទះ & មួកសុវត្ថិភាព",
    promptEn: "stylized 3D animated construction site blueprint drafting desk with blue house floorplan, yellow and white hard hats, and waving orange flag",
    defaultScale: 1,
    ringRadius: 0.98,
    duplicateStepX: 2.1,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  build_concrete_pillar_form: {
    type: "build_concrete_pillar_form",
    category: "construction",
    nameKm: "ពុម្ពសសរផ្ទះបេតុង",
    promptEn: "stylized 3D animated wooden vertical concrete column formwork with steel tie clamps, protruding rebar cage, rising wet mortar pour, and dust puffs",
    defaultScale: 1,
    ringRadius: 0.88,
    duplicateStepX: 1.9,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  pet_dog_golden: {
    type: "pet_dog_golden",
    category: "pets",
    nameKm: "ឆ្កែពូជមាស",
    promptEn: "stylized 3D animated friendly golden dog with red collar, brass bell, kibble bowl, wagging tail, blinking floppy ears, and happy play hop",
    defaultScale: 1,
    ringRadius: 0.78,
    duplicateStepX: 1.7,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  pet_dog_puppy: {
    type: "pet_dog_puppy",
    category: "pets",
    nameKm: "កូនឆ្កែខ្មែរគួរឱ្យស្រលាញ់",
    promptEn: "stylized 3D animated cute tan-and-white Khmer puppy with blue collar, bone toy, bouncing floppy ears, and fast tail wag",
    defaultScale: 1,
    ringRadius: 0.64,
    duplicateStepX: 1.4,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  pet_cat_orange: {
    type: "pet_cat_orange",
    category: "pets",
    nameKm: "ឆ្មាពណ៌ទឹកក្រូច",
    promptEn: "stylized 3D animated striped orange tabby cat on teal cushion with swaying tall tail, whiskers, pink nose, and ear flicks",
    defaultScale: 1,
    ringRadius: 0.62,
    duplicateStepX: 1.4,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  pet_cat_white_kitten: {
    type: "pet_cat_white_kitten",
    category: "pets",
    nameKm: "កូនឆ្មាស",
    promptEn: "stylized 3D animated fluffy white kitten with cyan bell collar playing next to a rolling pink yarn ball",
    defaultScale: 1,
    ringRadius: 0.62,
    duplicateStepX: 1.4,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  pet_rabbit_floppy: {
    type: "pet_rabbit_floppy",
    category: "pets",
    nameKm: "ទន្សាយសត្រចៀកវែង",
    promptEn: "stylized 3D animated plush white bunny rabbit with long pink-lined ears hopping gently next to a bright orange carrot",
    defaultScale: 1,
    ringRadius: 0.58,
    duplicateStepX: 1.3,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  pet_chicken_rooster: {
    type: "pet_chicken_rooster",
    category: "pets",
    nameKm: "មាន់គកខ្មែរ",
    promptEn: "stylized 3D animated colorful Khmer rooster with vivid red comb, iridescent teal tail plumes, pecking head bob, and flapping wings",
    defaultScale: 1,
    ringRadius: 0.56,
    duplicateStepX: 1.3,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  pet_hen_chicks: {
    type: "pet_hen_chicks",
    category: "pets",
    nameKm: "មេមាន់ & កូនមាន់",
    promptEn: "stylized 3D animated brown mother hen pecking on straw mat with three tiny golden chicks orbiting playfully around her",
    defaultScale: 1,
    ringRadius: 0.72,
    duplicateStepX: 1.6,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  pet_duck_family: {
    type: "pet_duck_family",
    category: "pets",
    nameKm: "ទា & កូនទា",
    promptEn: "stylized 3D animated white duck with orange bill and two yellow ducklings bobbing and swimming in a bright shallow puddle",
    defaultScale: 1,
    ringRadius: 0.74,
    duplicateStepX: 1.6,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  pet_pig_pink: {
    type: "pet_pig_pink",
    category: "pets",
    nameKm: "ជ្រូកពណ៌ផ្កាឈូក",
    promptEn: "stylized 3D animated chubby pastel pink pet pig with curly tail, snout, wooden feed trough, and playful happy bounce",
    defaultScale: 1,
    ringRadius: 0.78,
    duplicateStepX: 1.7,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  pet_cow_khmer: {
    type: "pet_cow_khmer",
    category: "pets",
    nameKm: "គោខ្មែរ",
    promptEn: "stylized 3D animated warm brown Khmer cattle cow with ivory horns, brass neck bell, chewing head nod, and swishing tail",
    defaultScale: 1,
    ringRadius: 1.02,
    duplicateStepX: 2.2,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  pet_buffalo_water: {
    type: "pet_buffalo_water",
    category: "pets",
    nameKm: "ក្របីខ្មែរ",
    promptEn: "stylized 3D animated slate Cambodian water buffalo with wide sweeping crescent horns, calm breathing torso, and swishing tail",
    defaultScale: 1,
    ringRadius: 1.08,
    duplicateStepX: 2.3,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  pet_goat_white: {
    type: "pet_goat_white",
    category: "pets",
    nameKm: "ពពែស",
    promptEn: "stylized 3D animated nimble white farm goat with little beard, curved horns, red collar, tail wag, and nodding head",
    defaultScale: 1,
    ringRadius: 0.76,
    duplicateStepX: 1.7,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  pet_sheep_fluffy: {
    type: "pet_sheep_fluffy",
    category: "pets",
    nameKm: "ចៀមរោមក្រាស់",
    promptEn: "stylized 3D animated fluffy cloud-wool sheep with dark face and hooves dipping its head playfully on green grass",
    defaultScale: 1,
    ringRadius: 0.78,
    duplicateStepX: 1.7,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  pet_horse_pony: {
    type: "pet_horse_pony",
    category: "pets",
    nameKm: "សេះតូច",
    promptEn: "stylized 3D animated chestnut pony horse with dark flowing mane and tail, brass bridle, prancing hooves, and nodding neck",
    defaultScale: 1,
    ringRadius: 0.98,
    duplicateStepX: 2.1,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  pet_parrot_macaw: {
    type: "pet_parrot_macaw",
    category: "pets",
    nameKm: "សេកពណ៌ចម្រុះ",
    promptEn: "stylized 3D animated colorful green red and blue macaw parrot perched on a wooden stand flapping wings and swaying tail",
    defaultScale: 1,
    ringRadius: 0.56,
    duplicateStepX: 1.3,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  pet_goldfish_bowl: {
    type: "pet_goldfish_bowl",
    category: "pets",
    nameKm: "ត្រីមាសក្នុងទូកញ្ចក់",
    promptEn: "stylized 3D animated glass goldfish bowl aquarium on wood stand with three bright orange and golden fish swimming amid rising bubbles",
    defaultScale: 1,
    ringRadius: 0.58,
    duplicateStepX: 1.3,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  // Traditional Khmer Musical Instruments (20 props across 4 classical families)
  khmer_music_roneat_ek: {
    type: "khmer_music_roneat_ek",
    category: "khmer_music",
    nameKm: "រនាតឯកខ្មែរ",
    promptEn: "traditional Khmer curved bamboo xylophone Roneat Ek with red lacquer boat resonator, gold lotus trim, and animated striking mallets",
    defaultScale: 1,
    ringRadius: 0.85,
    duplicateStepX: 1.8,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_roneat_thung: {
    type: "khmer_music_roneat_thung",
    category: "khmer_music",
    nameKm: "រនាតធំខ្មែរ",
    promptEn: "traditional Khmer deep bass bamboo xylophone Roneat Thung with wide carved wooden stand and rhythmic animated mallets",
    defaultScale: 1,
    ringRadius: 0.9,
    duplicateStepX: 1.9,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_roneat_dek: {
    type: "khmer_music_roneat_dek",
    category: "khmer_music",
    nameKm: "រនាតដែកខ្មែរ",
    promptEn: "traditional Khmer iron metallophone xylophone Roneat Dek with gleaming steel bars, dark rosewood resonator, and bronze mallets",
    defaultScale: 1,
    ringRadius: 0.82,
    duplicateStepX: 1.75,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_kong_vong_thom: {
    type: "khmer_music_kong_vong_thom",
    category: "khmer_music",
    nameKm: "គងវង់ធំខ្មែរ",
    promptEn: "traditional Khmer large circular brass gong chime Kong Vong Thom with 14 bossed golden gongs on curved rattan frame",
    defaultScale: 1,
    ringRadius: 0.95,
    duplicateStepX: 2.0,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_kong_vong_touch: {
    type: "khmer_music_kong_vong_touch",
    category: "khmer_music",
    nameKm: "គងវង់តូចខ្មែរ",
    promptEn: "traditional Khmer small high-pitched circular brass gong chime Kong Vong Touch with shimmering gold gongs",
    defaultScale: 1,
    ringRadius: 0.78,
    duplicateStepX: 1.7,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_kong_chhmol: {
    type: "khmer_music_kong_chhmol",
    category: "khmer_music",
    nameKm: "គងឈ្មោល / គងធំ",
    promptEn: "ceremonial large hanging Khmer bronze gong Kong Chhmol suspended from gilded red lacquer wooden arch frame",
    defaultScale: 1,
    ringRadius: 0.92,
    duplicateStepX: 1.9,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_takhe: {
    type: "khmer_music_takhe",
    category: "khmer_music",
    nameKm: "តាខេខ្មែរ",
    promptEn: "traditional Khmer 3-string crocodile-shaped floor zither Takhe with gilded soundboard, high ivory frets, and gliding pick",
    defaultScale: 1,
    ringRadius: 0.88,
    duplicateStepX: 1.9,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_chapei: {
    type: "khmer_music_chapei",
    category: "khmer_music",
    nameKm: "ចាប៉ីដងវែង",
    promptEn: "traditional Khmer long-necked lute Chapei Dang Veng on ornamental stand with carved golden scroll finial and animated plucking pick",
    defaultScale: 1,
    ringRadius: 0.65,
    duplicateStepX: 1.4,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_tro_ou: {
    type: "khmer_music_tro_ou",
    category: "khmer_music",
    nameKm: "ទ្រអ៊ូខ្មែរ",
    promptEn: "traditional Khmer low two-string coconut-shell fiddle Tro Ou on carved stand with animated gliding horsehair bow",
    defaultScale: 1,
    ringRadius: 0.58,
    duplicateStepX: 1.3,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_tro_sau: {
    type: "khmer_music_tro_sau",
    category: "khmer_music",
    nameKm: "ទ្រសោខ្មែរ",
    promptEn: "traditional Khmer high cylindrical hardwood two-string fiddle Tro Sau on stand with animated bowing motion",
    defaultScale: 1,
    ringRadius: 0.58,
    duplicateStepX: 1.3,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_tro_khmer: {
    type: "khmer_music_tro_khmer",
    category: "khmer_music",
    nameKm: "ទ្រខ្មែរ",
    promptEn: "royal Khmer 3-string spike fiddle Tro Khmer with lacquered red body, golden spire finial, and animated bow",
    defaultScale: 1,
    ringRadius: 0.6,
    duplicateStepX: 1.35,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_khim: {
    type: "khmer_music_khim",
    category: "khmer_music",
    nameKm: "ឃឹមខ្មែរ",
    promptEn: "traditional Khmer hammered dulcimer Khim on turned rosewood legs with golden bridges, steel strings, and bamboo beaters",
    defaultScale: 1,
    ringRadius: 0.78,
    duplicateStepX: 1.7,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_khloy: {
    type: "khmer_music_khloy",
    category: "khmer_music",
    nameKm: "ខ្លុយឫស្សីខ្មែរ",
    promptEn: "traditional Khmer bamboo end-blown duct flute Khloy with red silk tassel displayed on carved teak stand",
    defaultScale: 1,
    ringRadius: 0.54,
    duplicateStepX: 1.25,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_sralai: {
    type: "khmer_music_sralai",
    category: "khmer_music",
    nameKm: "ស្រឡៃខ្មែរ",
    promptEn: "traditional Khmer quadruple-reed rosewood oboe Sralai with flared gilded bell on ornamental wooden stand",
    defaultScale: 1,
    ringRadius: 0.54,
    duplicateStepX: 1.25,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_pey_pok: {
    type: "khmer_music_pey_pok",
    category: "khmer_music",
    nameKm: "ប៉ីពក / ភ្លុយ",
    promptEn: "traditional Khmer free-reed bamboo mouth organ Pey Pok with amber gourd chamber and graded pipes",
    defaultScale: 1,
    ringRadius: 0.56,
    duplicateStepX: 1.3,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_snao: {
    type: "khmer_music_snao",
    category: "khmer_music",
    nameKm: "ស្នែង & ខ្សៀ",
    promptEn: "traditional Khmer curved buffalo horn Sneng paired with bamboo reed pipe Khsier on carved teak stand",
    defaultScale: 1,
    ringRadius: 0.62,
    duplicateStepX: 1.35,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_skor_thom: {
    type: "khmer_music_skor_thom",
    category: "khmer_music",
    nameKm: "ស្គរធំខ្មែរ",
    promptEn: "giant Khmer red lacquer barrel drum Skor Thom with stretched hide drumheads, gold hoop, and animated drumsticks",
    defaultScale: 1,
    ringRadius: 0.92,
    duplicateStepX: 1.9,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_sampho: {
    type: "khmer_music_sampho",
    category: "khmer_music",
    nameKm: "សំភោរខ្មែរ",
    promptEn: "sacred Khmer Pinpeat double-headed barrel drum Sampho laced with leather straps on gilded cradle stand",
    defaultScale: 1,
    ringRadius: 0.72,
    duplicateStepX: 1.6,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_skor_dai: {
    type: "khmer_music_skor_dai",
    category: "khmer_music",
    nameKm: "ស្គរដៃរាំវង់",
    promptEn: "pair of traditional Khmer goblet hand drums Skor Dai for Romvong folk dance with clay bases and skin drumheads",
    defaultScale: 1,
    ringRadius: 0.68,
    duplicateStepX: 1.5,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_chhing_krap: {
    type: "khmer_music_chhing_krap",
    category: "khmer_music",
    nameKm: "ឈិង & ក្រាប់",
    promptEn: "traditional Khmer hanging golden bronze finger cymbals Chhing paired with rosewood clappers Krap on brass stand",
    defaultScale: 1,
    ringRadius: 0.62,
    duplicateStepX: 1.35,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  // 10 Additional Traditional Khmer Musical Instruments
  khmer_music_skor_reang: {
    type: "khmer_music_skor_reang",
    category: "khmer_music",
    nameKm: "ស្គររាំងខ្មែរ",
    promptEn: "traditional Khmer long waisted folk drum Skor Reang with red lacquer shell, gold waist band, and flowing silk ribbons on carved wooden cradle",
    defaultScale: 1,
    ringRadius: 0.78,
    duplicateStepX: 1.65,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_skor_dai_arak: {
    type: "khmer_music_skor_dai_arak",
    category: "khmer_music",
    nameKm: "ស្គរដៃអារក្ស",
    promptEn: "ceremonial slender Khmer clay goblet hand drum Skor Dai Arak with gilded neck and lacquered crimson bowl",
    defaultScale: 1,
    ringRadius: 0.56,
    duplicateStepX: 1.25,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_chhing_meas: {
    type: "khmer_music_chhing_meas",
    category: "khmer_music",
    nameKm: "ឈឹងមាសប្រពៃណី",
    promptEn: "gleaming pair of traditional Khmer golden bronze finger cymbals Chhing Meas hanging by red silk cords on gilded stand",
    defaultScale: 1,
    ringRadius: 0.58,
    duplicateStepX: 1.25,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_skor_yike: {
    type: "khmer_music_skor_yike",
    category: "khmer_music",
    nameKm: "ស្គរយីកេខ្មែរ",
    promptEn: "large round traditional Khmer Yike theater frame drum with gilded rim and red-tipped mallet on carved wooden cradle",
    defaultScale: 1,
    ringRadius: 0.86,
    duplicateStepX: 1.75,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_krap_thom: {
    type: "khmer_music_krap_thom",
    category: "khmer_music",
    nameKm: "ក្រាប់ធំខ្មែរ",
    promptEn: "pair of large carved rosewood and amber hardwood ceremonial Khmer clappers Krap Thom with golden trim on brass stand",
    defaultScale: 1,
    ringRadius: 0.56,
    duplicateStepX: 1.25,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_pin_angkor: {
    type: "khmer_music_pin_angkor",
    category: "khmer_music",
    nameKm: "ពិណអង្គរខ្មែរ",
    promptEn: "ancient Angkorian arched royal Khmer harp Pin Angkor with red lacquer soundbox, curved golden neck, and shimmering vertical strings",
    defaultScale: 1,
    ringRadius: 0.78,
    duplicateStepX: 1.65,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_chapey_touch: {
    type: "khmer_music_chapey_touch",
    category: "khmer_music",
    nameKm: "ចាប៉ីតូច (សាដៀវ)",
    promptEn: "sacred ancient Khmer chest-resonated monocord gourd lute Sadiev with rosewood neck and golden finial on stand",
    defaultScale: 1,
    ringRadius: 0.58,
    duplicateStepX: 1.3,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_kong_skor: {
    type: "khmer_music_kong_skor",
    category: "khmer_music",
    nameKm: "គងស្គរ (គងមេ)",
    promptEn: "resonant ceremonial Khmer hanging mother bronze gong Kong Me suspended by golden silk ropes from gilded teak frame",
    defaultScale: 1,
    ringRadius: 0.88,
    duplicateStepX: 1.85,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_pey_prabauh: {
    type: "khmer_music_pey_prabauh",
    category: "khmer_music",
    nameKm: "ប៉ីប្រប៉ោះ",
    promptEn: "traditional Khmer double-reed bamboo oboe Pey Prabauh with gold rings, flared dark horn bell, and red silk tassel",
    defaultScale: 1,
    ringRadius: 0.54,
    duplicateStepX: 1.25,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
  khmer_music_skor_chhayam: {
    type: "khmer_music_skor_chhayam",
    category: "khmer_music",
    nameKm: "ស្គរឆៃយ៉ាំ",
    promptEn: "festive Cambodian long-tailed dance drum Skor Chhayam with red lacquer head, jade tapered tail, and golden silk skirt",
    defaultScale: 1,
    ringRadius: 0.84,
    duplicateStepX: 1.75,
    duplicateStepZ: 0,
    hasWindSway: true,
  },
};

export interface Story3DSceneProp {
  id: string;
  propType: Story3DScenePropType;
  labelKm?: string;
  x: number;
  z: number;
  y?: number;
  rotationDeg: number;
  scale: number;
  /** Optional local-X width multiplier (used by auto-built fence lines for uniform height & exact fit) */
  scaleX?: number;
  /** Interactive door state for shops (true = door open & walk-in, false/undefined = closed solid) */
  doorOpen?: boolean;
  /** Interactive auto-action toggle for weapons (true/undefined = auto-active animation, false = standby) */
  autoActive?: boolean;
  /** When true, object transform (position, rotation, scale) and deletion are locked */
  locked?: boolean;
}

export function isShopPropType(propType: Story3DScenePropType): boolean {
  return STORY3D_SCENE_PROP_CATALOG[propType]?.category === "shop";
}

export function isHousePropType(propType: Story3DScenePropType): boolean {
  return STORY3D_SCENE_PROP_CATALOG[propType]?.category === "house";
}

export function isFencePropType(propType: Story3DScenePropType): boolean {
  return STORY3D_SCENE_PROP_CATALOG[propType]?.category === "fence";
}

export function isGateDoorPropType(propType: Story3DScenePropType): boolean {
  return (
    propType === "gate_khmer_arch" ||
    propType === "gate_iron_pillar" ||
    propType === "gate_bamboo" ||
    propType === "gate_modern_slide"
  );
}

export function isAutoDoorPropType(propType: Story3DScenePropType): boolean {
  return isShopPropType(propType) || isHousePropType(propType) || isGateDoorPropType(propType);
}

export function isFruitTreePropType(propType: Story3DScenePropType): boolean {
  return (
    STORY3D_SCENE_PROP_CATALOG[propType]?.category === "fruit_tree" ||
    Boolean(STORY3D_FRUIT_TREE_SPECS[propType])
  );
}

export function hasDoorPropType(propType: Story3DScenePropType): boolean {
  return isShopPropType(propType) || isHousePropType(propType) || isGateDoorPropType(propType);
}

export function isMeatPropType(propType: Story3DScenePropType): boolean {
  return (
    STORY3D_SCENE_PROP_CATALOG[propType]?.category === "meat" ||
    Boolean(STORY3D_MEAT_SPECS[propType])
  );
}

export function isCookingStationPropType(propType: Story3DScenePropType): boolean {
  return (
    propType === "kitchen_bbq_grill" ||
    propType === "kitchen_stove" ||
    propType === "kitchen_clay_stove" ||
    propType === "kitchen_pan_wok" ||
    propType === "kitchen_pot_steam"
  );
}

export function isDiningPropType(propType: Story3DScenePropType): boolean {
  return (
    STORY3D_SCENE_PROP_CATALOG[propType]?.category === "dining" ||
    Boolean(STORY3D_DINING_SPECS[propType])
  );
}

export type ElectronicsDeviceSubgroup = "phone" | "pc" | "tv" | "tablet";

export function isElectronicsPropType(propType: Story3DScenePropType): boolean {
  return STORY3D_SCENE_PROP_CATALOG[propType]?.category === "electronics";
}

export function isWeaponPropType(propType: Story3DScenePropType): boolean {
  return STORY3D_SCENE_PROP_CATALOG[propType]?.category === "weapons";
}

export function isFirePropType(propType: Story3DScenePropType): boolean {
  return STORY3D_SCENE_PROP_CATALOG[propType]?.category === "fire";
}

export function isWaterPropType(propType: Story3DScenePropType): boolean {
  return STORY3D_SCENE_PROP_CATALOG[propType]?.category === "water";
}

export function isFarmPropType(propType: Story3DScenePropType): boolean {
  return STORY3D_SCENE_PROP_CATALOG[propType]?.category === "farm";
}

export function isConstructionPropType(propType: Story3DScenePropType): boolean {
  return STORY3D_SCENE_PROP_CATALOG[propType]?.category === "construction";
}

export function isPetPropType(propType: Story3DScenePropType): boolean {
  return STORY3D_SCENE_PROP_CATALOG[propType]?.category === "pets";
}

export function isKhmerMusicPropType(propType: Story3DScenePropType): boolean {
  return STORY3D_SCENE_PROP_CATALOG[propType]?.category === "khmer_music";
}

export function getKhmerMusicSoundFamily(
  propType: Story3DScenePropType
): "gong" | "xylophone" | "string_pluck" | "string_bow" | "wind" | "drum" | "cymbal" {
  switch (propType) {
    case "khmer_music_roneat_ek":
    case "khmer_music_roneat_thung":
    case "khmer_music_roneat_dek":
      return "xylophone";
    case "khmer_music_kong_vong_thom":
    case "khmer_music_kong_vong_touch":
    case "khmer_music_kong_chhmol":
    case "khmer_music_kong_skor":
      return "gong";
    case "khmer_music_takhe":
    case "khmer_music_chapei":
    case "khmer_music_khim":
    case "khmer_music_pin_angkor":
    case "khmer_music_chapey_touch":
      return "string_pluck";
    case "khmer_music_tro_ou":
    case "khmer_music_tro_sau":
    case "khmer_music_tro_khmer":
      return "string_bow";
    case "khmer_music_khloy":
    case "khmer_music_sralai":
    case "khmer_music_pey_pok":
    case "khmer_music_snao":
    case "khmer_music_pey_prabauh":
      return "wind";
    case "khmer_music_skor_thom":
    case "khmer_music_sampho":
    case "khmer_music_skor_dai":
    case "khmer_music_skor_reang":
    case "khmer_music_skor_dai_arak":
    case "khmer_music_skor_yike":
    case "khmer_music_skor_chhayam":
      return "drum";
    case "khmer_music_chhing_krap":
    case "khmer_music_chhing_meas":
    case "khmer_music_krap_thom":
      return "cymbal";
    default:
      return "gong";
  }
}

export function getElectronicsSubgroup(
  propType: Story3DScenePropType
): ElectronicsDeviceSubgroup | null {
  if (!isElectronicsPropType(propType)) return null;
  if (propType.startsWith("phone_")) return "phone";
  if (propType.startsWith("pc_")) return "pc";
  if (propType.startsWith("tv_")) return "tv";
  if (propType.startsWith("tablet_")) return "tablet";
  return null;
}

export interface HouseRoleSpec {
  propType: Story3DScenePropType;
  styleGroup: "traditional" | "modern";
  hasFullStairs: boolean;
  enterLinesKm: readonly string[];
  exitLinesKm: readonly string[];
}

export const STORY3D_HOUSE_SPECS: Partial<Record<Story3DScenePropType, HouseRoleSpec>> = {
  house_khmer_stilt: {
    propType: "house_khmer_stilt",
    styleGroup: "traditional",
    hasFullStairs: true,
    enterLinesKm: ["ឡើងជណ្តើរចូលផ្ទះខ្មែរឈើសិន!", "ខ្យល់ត្រជាក់ល្អណាស់លើផ្ទះខ្មែរ!"],
    exitLinesKm: ["ចុះជណ្តើរចេញក្រៅលេងសិន!", "ស្រស់ស្រាយណាស់ តោះចេញក្រៅ!"],
  },
  house_khmer_roong_doeung: {
    propType: "house_khmer_roong_doeung",
    styleGroup: "traditional",
    hasFullStairs: true,
    enterLinesKm: ["ឡើងផ្ទះរោងដោលខ្មែរសិន!", "ផ្ទះរោងដោលនេះស្អាត និងធំទូលាយ!"],
    exitLinesKm: ["ចុះជណ្តើរពីផ្ទះរោងដោលវិញ!", "ជម្រាបលាផ្ទះឈើបុរាណ!"],
  },
  house_khmer_kantaing: {
    propType: "house_khmer_kantaing",
    styleGroup: "traditional",
    hasFullStairs: true,
    enterLinesKm: ["ឡើងផ្ទះកន្ដាំងខ្មែរសម្រាកសិន!", "រានហាលផ្ទះកន្ដាំងត្រជាក់ណាស់!"],
    exitLinesKm: ["ចុះជណ្តើរចេញពីផ្ទះកន្ដាំង!", "សម្រាកស្រួលហើយ ចេញទៅក្រៅ!"],
  },
  house_angkor_stone: {
    propType: "house_angkor_stone",
    styleGroup: "traditional",
    hasFullStairs: false,
    enterLinesKm: ["ចូលទស្សនាផ្ទះថ្មបុរាណអង្គរ!", "ថ្មចម្លាក់បុរាណអស្ចារ្យណាស់!"],
    exitLinesKm: ["ចេញពីផ្ទះថ្មបុរាណវិញ!", "ក្លិនអង្គរស្រស់ថ្លាណាស់!"],
  },
  house_cottage: {
    propType: "house_cottage",
    styleGroup: "traditional",
    hasFullStairs: false,
    enterLinesKm: ["ចូលផ្ទះតូចកក់ក្ដៅសិន!", "ក្នុងផ្ទះកក់ក្ដៅសុខស្រួលណាស់!"],
    exitLinesKm: ["ចេញមកស្រូបខ្យល់ក្រៅសិន!", "ស្រួលខ្លួនហើយ!"],
  },
  house_japanese: {
    propType: "house_japanese",
    styleGroup: "traditional",
    hasFullStairs: false,
    enterLinesKm: ["ទ្វាររុញជប៉ុនបើកហើយ ចូលក្នុង!", "បន្ទប់តាតាមីស្ងប់ស្ងាត់ណាស់!"],
    exitLinesKm: ["ចេញពីផ្ទះជប៉ុនវិញ!", "អរគុណណា ស្ងប់ចិត្តណាស់!"],
  },
  house_chinese_courtyard: {
    propType: "house_chinese_courtyard",
    styleGroup: "traditional",
    hasFullStairs: false,
    enterLinesKm: ["ចូលផ្ទះបុរាណចិនសិន!", "ចង្កៀងក្រហមស្អាតណាស់!"],
    exitLinesKm: ["ចេញពីផ្ទះបុរាណចិនវិញ!", "រីករាយណាស់!"],
  },
  house_modern: {
    propType: "house_modern",
    styleGroup: "modern",
    hasFullStairs: false,
    enterLinesKm: ["ទ្វារស្វ័យប្រវត្តិបើកហើយ ចូលផ្ទះទំនើប!", "ផ្ទះទំនើបនេះស្អាតណាស់!"],
    exitLinesKm: ["ចេញពីផ្ទះទំនើបវិញ!", "តោះដើរលេងក្រៅ!"],
  },
  house_luxury_villa: {
    propType: "house_luxury_villa",
    styleGroup: "modern",
    hasFullStairs: false,
    enterLinesKm: ["ចូលវីឡាទំនើបដ៏ប្រណីត!", "វីឡានេះធំទូលាយដូចសណ្ឋាគារ!"],
    exitLinesKm: ["ចេញពីវីឡាទំនើបវិញ!", "ស្រស់ស្រាយមែន!"],
  },
  house_townhouse: {
    propType: "house_townhouse",
    styleGroup: "modern",
    hasFullStairs: false,
    enterLinesKm: ["ចូលផ្ទះល្វែងសម័យថ្មីសិន!", "ផ្ទះល្វែងនេះមានយ៉លើស្អាត!"],
    exitLinesKm: ["ចេញពីផ្ទះល្វែងវិញ!", "តោះទៅផ្សារ!"],
  },
  house_glass_villa: {
    propType: "house_glass_villa",
    styleGroup: "modern",
    hasFullStairs: false,
    enterLinesKm: ["ទ្វារកញ្ចក់បើកហើយ ចូលផ្ទះកញ្ចក់!", "ពន្លឺចាំងចូលភ្លឺថ្លាណាស់!"],
    exitLinesKm: ["ចេញពីផ្ទះកញ្ចក់វិញ!", "ទំនើបមែនទែន!"],
  },
  house_tropical_modern: {
    propType: "house_tropical_modern",
    styleGroup: "modern",
    hasFullStairs: true,
    enterLinesKm: ["ឡើងជណ្តើរផ្ទះរីសតទំនើប!", "ដូចបានមកសម្រាកលំហែរកាយ!"],
    exitLinesKm: ["ចុះជណ្តើរពីផ្ទះរីសតវិញ!", "ស្រស់ស្រាយចិត្តណាស់!"],
  },
  house_duplex_loft: {
    propType: "house_duplex_loft",
    styleGroup: "modern",
    hasFullStairs: true,
    enterLinesKm: ["ឡើងជណ្តើរទៅផ្ទះពីរជាន់ឡប់!", "រានហាលខាងលើមើលទេសភាពស្អាត!"],
    exitLinesKm: ["ចុះជណ្តើរពីផ្ទះឡប់វិញ!", "អារម្មណ៍ល្អណាស់!"],
  },
  house_aframe_cabin: {
    propType: "house_aframe_cabin",
    styleGroup: "modern",
    hasFullStairs: false,
    enterLinesKm: ["ចូលផ្ទះដំបូលត្រីកោណសិន!", "ផ្ទះនេះគួរឲ្យស្រឡាញ់ណាស់!"],
    exitLinesKm: ["ចេញពីផ្ទះដំបូលត្រីកោណវិញ!", "ខ្យល់ធម្មជាតិល្អណាស់!"],
  },
};

export function getHouseSpec(propType: Story3DScenePropType): HouseRoleSpec | null {
  return STORY3D_HOUSE_SPECS[propType] ?? null;
}

export type ShopDoorStyle = "slide" | "hinge_left" | "hinge_right" | "flip";

export interface ShopRoleSpec {
  propType: Story3DScenePropType;
  itemNameKm: string;
  bagColorHex: number;
  bagAccentHex: number;
  doorStyle: ShopDoorStyle;
  buyLinesKm: readonly string[];
  sellLinesKm: readonly string[];
}

export const STORY3D_SHOP_SPECS: Partial<Record<Story3DScenePropType, ShopRoleSpec>> = {
  shop_khmer_stall: {
    propType: "shop_khmer_stall",
    itemNameKm: "កន្ត្រកអីវ៉ាន់",
    bagColorHex: 0xd97706,
    bagAccentHex: 0xfef08a,
    doorStyle: "flip",
    buyLinesKm: ["សូមទិញបន្លែផ្លែឈើ!", "លក់ប៉ុន្មានបង?", "អរគុណណា! ទិញរួចហើយ"],
    sellLinesKm: ["អញ្ជើញទិញបន្លែផ្លែឈើស្រស់ៗ!", "លក់ធូរថ្លៃណាស់បង!", "អរគុណដែលជួយទិញ!"],
  },
  shop_cafe: {
    propType: "shop_cafe",
    itemNameKm: "កាហ្វេ",
    bagColorHex: 0x78350f,
    bagAccentHex: 0xf5f5f4,
    doorStyle: "hinge_left",
    buyLinesKm: ["សុំកាហ្វេទឹកដោះគោមួយកែវ!", "កាហ្វេឈ្ងុយណាស់!", "អរគុណសម្រាប់កាហ្វេ!"],
    sellLinesKm: ["ស្វាគមន៍មកកាន់ហាងកាហ្វេ!", "កាហ្វេឆុងថ្មីៗឈ្ងុយឆ្ងាញ់!", "អរគុណ! អញ្ជើញមកលេងទៀត"],
  },
  shop_bakery: {
    propType: "shop_bakery",
    itemNameKm: "នំប៉័ង & នំខេក",
    bagColorHex: 0xf472b6,
    bagAccentHex: 0xfef3c7,
    doorStyle: "hinge_right",
    buyLinesKm: ["យកនំប៉័ង ២ ដុំ!", "នំថ្មីៗគួរឲ្យឆ្ងាញ់!", "ទិញនំបានហើយ!"],
    sellLinesKm: ["នំប៉័ងទើបដុតក្ដៅៗ!", "សូមអញ្ជើញជ្រើសរើសនំខេក!", "អរគុណច្រើនណា!"],
  },
  shop_ramen: {
    propType: "shop_ramen",
    itemNameKm: "មីរ៉ាម៉េន",
    bagColorHex: 0xdc2626,
    bagAccentHex: 0xfef08a,
    doorStyle: "slide",
    buyLinesKm: ["មីជប៉ុនមួយចាន!", "ឈ្ងុយមីណាស់!", "អរគុណណា ឆ្ងាញ់មែន!"],
    sellLinesKm: ["សូមអញ្ជើញញ៉ាំមីរ៉ាម៉េនក្ដៅៗ!", "ទឹកស៊ុបពិសេសប្រចាំហាង!", "អរគុណដែលគាំទ្រ!"],
  },
  shop_grocery: {
    propType: "shop_grocery",
    itemNameKm: "គ្រឿងទេស",
    bagColorHex: 0x16a34a,
    bagAccentHex: 0xfef9c3,
    doorStyle: "slide",
    buyLinesKm: ["ចូលម៉ាតទិញម្ហូបសិន!", "យកទឹកនិងនំមួយកញ្ចប់!", "ទិញគ្រឿងទេសរួចហើយ!"],
    sellLinesKm: ["ស្វាគមន៍មកកាន់ម៉ាត!", "មានគ្រឿងទេសគ្រប់មុខ!", "គិតលុយនៅកន្លែងនេះបាទ/ចាស!"],
  },
  shop_clothing: {
    propType: "shop_clothing",
    itemNameKm: "សំលៀកបំពាក់",
    bagColorHex: 0xec4899,
    bagAccentHex: 0xfdf2f8,
    doorStyle: "slide",
    buyLinesKm: ["អាវនេះស្អាតណាស់!", "សុំសាកឈុតនេះមួយ!", "ទិញសំលៀកបំពាក់ថ្មីហើយ!"],
    sellLinesKm: ["ម៉ូដថ្មីទើបមកដល់!", "បញ្ចុះតម្លៃពិសេសថ្ងៃនេះ!", "សាកមើលបានបង ស្អាតណាស់!"],
  },
  shop_pharmacy: {
    propType: "shop_pharmacy",
    itemNameKm: "ថ្នាំ & វីតាមីន",
    bagColorHex: 0x10b981,
    bagAccentHex: 0xffffff,
    doorStyle: "slide",
    buyLinesKm: ["សុំទិញថ្នាំផ្ដាសាយនិងវីតាមីន!", "តើថ្នាំនេះញ៉ាំយ៉ាងម៉េច?", "អរគុណលោកគ្រូ/អ្នកគ្រូពេទ្យ!"],
    sellLinesKm: ["សូមអញ្ជើញ! ត្រូវការថ្នាំអ្វីដែរ?", "ញ៉ាំក្រោយបាយ ៣ ពេលណា!", "សូមឱ្យឆាប់ជាសះស្បើយ!"],
  },
  shop_flower: {
    propType: "shop_flower",
    itemNameKm: "បាច់ផ្កា",
    bagColorHex: 0xf43f5e,
    bagAccentHex: 0x86efac,
    doorStyle: "hinge_left",
    buyLinesKm: ["ទិញបាច់ផ្កាស្រស់មួយ!", "ផ្កាកុលាបនេះក្រអូបណាស់!", "ផ្កាស្អាតសម្រាប់ជូនមិត្ត!"],
    sellLinesKm: ["ផ្កាស្រស់ទើបកាត់ពីចម្ការ!", "ចង់រៀបបាច់ផ្កាបែបណាដែរ?", "អរគុណ! សូមឱ្យថ្ងៃនេះស្រស់ស្រាយ!"],
  },
  shop_bookstore: {
    propType: "shop_bookstore",
    itemNameKm: "សៀវភៅ",
    bagColorHex: 0x2563eb,
    bagAccentHex: 0xfde68a,
    doorStyle: "hinge_right",
    buyLinesKm: ["ចង់រកសៀវភៅរឿងថ្មីមួយក្បាល!", "សៀវភៅនេះគួរឱ្យចាប់អារម្មណ៍!", "ទិញសៀវភៅអានលេងហើយ!"],
    sellLinesKm: ["ស្វាគមន៍មកកាន់បណ្ណាគារ!", "មានសៀវភៅអក្សរសាស្ត្រនិងរឿងព្រេង!", "រីករាយនឹងការអានណា!"],
  },
  shop_fruit_market: {
    propType: "shop_fruit_market",
    itemNameKm: "ផ្លែឈើស្រស់",
    bagColorHex: 0xf97316,
    bagAccentHex: 0xfef08a,
    doorStyle: "flip",
    buyLinesKm: ["យកស្វាយនិងក្រូច ២ គីឡូ!", "ផ្លែឈើស្រស់ល្អណាស់!", "ទិញផ្លែឈើពេញថង់ហើយ!"],
    sellLinesKm: ["ផ្លែឈើខ្មែរផ្អែមស្រស់ៗ!", "សាកភ្លក់មើលសិនបាន!", "អរគុណច្រើនណា!"],
  },
  shop_juice_boba: {
    propType: "shop_juice_boba",
    itemNameKm: "តែគុជ & ទឹកផ្លែឈើ",
    bagColorHex: 0xa855f7,
    bagAccentHex: 0xfde047,
    doorStyle: "flip",
    buyLinesKm: ["សុំតែគុជស្ករត្នោតមួយកែវ!", "ទឹកផ្លែឈើស្រស់ត្រជាក់ចិត្ត!", "ឆ្ងាញ់ស្រស់ស្រាយណាស់!"],
    sellLinesKm: ["តែគុជឆ្ងាញ់ៗ ស្ករតិចឬធម្មតា?", "ទឹកផ្លែឈើក្រឡុកថ្មីៗ!", "នេះកែវរបស់បង អរគុណ!"],
  },
  shop_electronics: {
    propType: "shop_electronics",
    itemNameKm: "ទូរស័ព្ទ & គ្រឿងបន្លាស់",
    bagColorHex: 0x0284c7,
    bagAccentHex: 0xe0f2fe,
    doorStyle: "slide",
    buyLinesKm: ["ចង់មើលទូរស័ព្ទស៊េរីថ្មី!", "យកកាស និងឆ្នាំងសាកមួយ!", "ទិញឧបករណ៍ថ្មីបានហើយ!"],
    sellLinesKm: ["ស្វាគមន៍មកកាន់ហាងទូរស័ព្ទ!", "ធានាគុណភាព ១ ឆ្នាំពេញ!", "សូមអរគុណដែលជឿជាក់!"],
  },
  shop_hardware: {
    propType: "shop_hardware",
    itemNameKm: "ឧបករណ៍សំណង់",
    bagColorHex: 0xea580c,
    bagAccentHex: 0xd6d3d1,
    doorStyle: "flip",
    buyLinesKm: ["សុំទិញញញួរ និងដែកគោល!", "មានថ្នាំលាបផ្ទះទេបង?", "បានឧបករណ៍ជួសជុលហើយ!"],
    sellLinesKm: ["ត្រូវការសម្ភារៈសំណង់អ្វីដែរ?", "ឧបករណ៍រឹងមាំ តម្លៃសមរម្យ!", "អរគុណច្រើនបាទ!"],
  },
  shop_jewelry: {
    propType: "shop_jewelry",
    itemNameKm: "ប្រអប់អលង្ការ",
    bagColorHex: 0x065f46,
    bagAccentHex: 0xfbbf24,
    doorStyle: "slide",
    buyLinesKm: ["ចិញ្ចៀននេះចាំងស្អាតណាស់!", "សុំមើលខ្សែកមាសមួយ!", "ទិញអលង្ការភ្លឺរលោងហើយ!"],
    sellLinesKm: ["ស្វាគមន៍មកកាន់ហាងមាស!", "មាសសុទ្ធ ច្នៃម៉ូដយ៉ាងប្រណីត!", "សូមអរគុណច្រើនណា!"],
  },
  shop_pet: {
    propType: "shop_pet",
    itemNameKm: "អាហារសត្វ",
    bagColorHex: 0x0d9488,
    bagAccentHex: 0xfef08a,
    doorStyle: "hinge_left",
    buyLinesKm: ["ទិញចំណីឱ្យកូនឆ្កែនិងឆ្មា!", "ប្រដាប់លេងសត្វគួរឱ្យស្រឡាញ់!", "អរគុណ កូនសត្វប្រាកដជាសប្បាយ!"],
    sellLinesKm: ["ស្វាគមន៍! មានចំណីសត្វគ្រប់មុខ!", "ថែទាំសត្វចិញ្ចឹមឱ្យមានសុខភាពល្អ!", "អរគុណច្រើនណា!"],
  },
  shop_toy: {
    propType: "shop_toy",
    itemNameKm: "ប្រអប់ប្រដាប់លេង",
    bagColorHex: 0xeab308,
    bagAccentHex: 0xf43f5e,
    doorStyle: "slide",
    buyLinesKm: ["តុក្កតានេះគួរឱ្យស្រឡាញ់ណាស់!", "យកប្រដាប់ក្មេងលេងមួយប្រអប់!", "សប្បាយចិត្តណាស់ បានប្រដាប់លេងថ្មី!"],
    sellLinesKm: ["ស្វាគមន៍មកកាន់ហាងប្រដាប់ក្មេងលេង!", "មានតុក្កតានិងឡានជ័រស្អាតៗ!", "រីករាយនឹងការលេងណា!"],
  },
};

export function getShopSpec(propType: Story3DScenePropType): ShopRoleSpec | null {
  return STORY3D_SHOP_SPECS[propType] ?? null;
}

export type FruitShapeKind = "round" | "oval" | "banana" | "spiky" | "berry" | "long";

export interface FruitTreeSpec {
  propType: Story3DScenePropType;
  fruitNameKm: string;
  fruitColorHex: number;
  accentColorHex: number;
  shape: FruitShapeKind;
  fruitCount: number;
  /** True for low bushes/plants (e.g. strawberry) where actor bends down slightly to pick */
  lowPick: boolean;
  /** Stand distance outward from trunk center in local meters */
  standDist: number;
  /** Approximate local Y height of pickable fruits */
  pickHeight: number;
  pickLinesKm: readonly string[];
  eatLinesKm: readonly string[];
}

export const STORY3D_FRUIT_TREE_SPECS: Partial<Record<Story3DScenePropType, FruitTreeSpec>> = {
  fruit_mango: {
    propType: "fruit_mango",
    fruitNameKm: "ផ្លែស្វាយ",
    fruitColorHex: 0xf7b731,
    accentColorHex: 0x3b8a32,
    shape: "oval",
    fruitCount: 8,
    lowPick: false,
    standDist: 0.96,
    pickHeight: 1.65,
    pickLinesKm: ["បេះស្វាយទុំមួយផ្លែ!", "ស្វាយនេះលឿងស្អាតណាស់!"],
    eatLinesKm: ["ផ្លែស្វាយនេះផ្អែមឆ្ងាញ់ណាស់!", "អឺម! ស្វាយទុំក្រអូបឈ្ងុយមែន!"],
  },
  fruit_coconut: {
    propType: "fruit_coconut",
    fruitNameKm: "ផ្លែដូង",
    fruitColorHex: 0x7ab83e,
    accentColorHex: 0xf5ecd8,
    shape: "round",
    fruitCount: 6,
    lowPick: false,
    standDist: 0.92,
    pickHeight: 2.0,
    pickLinesKm: ["បេះដូងក្រអូបផឹកទឹក!", "ដូងនេះទឹកផ្អែមណាស់!"],
    eatLinesKm: ["ទឹកដូងត្រជាក់ស្រស់ស្រាយណាស់!", "អឺម! សាច់ដូងខ្ចីផ្អែមឆ្ងាញ់!"],
  },
  fruit_banana: {
    propType: "fruit_banana",
    fruitNameKm: "ផ្លែចេក",
    fruitColorHex: 0xfde047,
    accentColorHex: 0x92400e,
    shape: "banana",
    fruitCount: 6,
    lowPick: false,
    standDist: 0.85,
    pickHeight: 1.25,
    pickLinesKm: ["កាច់ចេកទុំមួយផ្លែ!", "ស្ទងចេកនេះទុំល្អណាស់!"],
    eatLinesKm: ["ផ្លែចេកទុំផ្អែមឆ្ងាញ់ណាស់!", "ញ៉ាំចេកមានកម្លាំងមែនទែន!"],
  },
  fruit_durian: {
    propType: "fruit_durian",
    fruitNameKm: "ផ្លែទុរេន",
    fruitColorHex: 0xa3a637,
    accentColorHex: 0xfef08a,
    shape: "spiky",
    fruitCount: 5,
    lowPick: false,
    standDist: 1.05,
    pickHeight: 1.7,
    pickLinesKm: ["បេះទុរេនកំពត!", "ទុរេននេះធំហើយក្រអូបណាស់!"],
    eatLinesKm: ["ទុរេនកំពតឆ្ងាញ់ផ្អែមឈ្ងុយមែន!", "អឺម! សាច់ទុរេនទន់រមៀតណាស់!"],
  },
  fruit_rambutan: {
    propType: "fruit_rambutan",
    fruitNameKm: "ផ្លែសាវម៉ាវ",
    fruitColorHex: 0xdc2626,
    accentColorHex: 0x84cc16,
    shape: "spiky",
    fruitCount: 9,
    lowPick: false,
    standDist: 0.94,
    pickHeight: 1.55,
    pickLinesKm: ["បេះសាវម៉ាវក្រហម!", "សាវម៉ាវចង្កោមនេះគួរឱ្យចង់ញ៉ាំ!"],
    eatLinesKm: ["ផ្លែសាវម៉ាវផ្អែមត្រជាក់ឆ្ងាញ់ណាស់!", "អឺម! សាច់សាវម៉ាវស្រួយផ្អែម!"],
  },
  fruit_mangosteen: {
    propType: "fruit_mangosteen",
    fruitNameKm: "ផ្លែមង្ឃុត",
    fruitColorHex: 0x581c87,
    accentColorHex: 0x4d7c0f,
    shape: "round",
    fruitCount: 8,
    lowPick: false,
    standDist: 0.92,
    pickHeight: 1.55,
    pickLinesKm: ["បេះមង្ឃុតទុំស្វាយ!", "មង្ឃុតនេះស្បែករលោងណាស់!"],
    eatLinesKm: ["មង្ឃុតផ្អែមជូរអែមឆ្ងាញ់មែន!", "អឺម! ស្ដេចផ្លែឈើឆ្ងាញ់ណាស់!"],
  },
  fruit_longan: {
    propType: "fruit_longan",
    fruitNameKm: "ផ្លែមៀន",
    fruitColorHex: 0xc28b42,
    accentColorHex: 0x3b6e26,
    shape: "round",
    fruitCount: 10,
    lowPick: false,
    standDist: 0.94,
    pickHeight: 1.55,
    pickLinesKm: ["បេះមៀនប៉ៃលិន!", "មៀនពេញដើមតែម្ដង!"],
    eatLinesKm: ["ផ្លែមៀនផ្អែមឆ្ងាញ់ណាស់!", "អឺម! សាច់ក្រាស់គ្រាប់តូច!"],
  },
  fruit_apple: {
    propType: "fruit_apple",
    fruitNameKm: "ផ្លែប៉ោម",
    fruitColorHex: 0xd9303e,
    accentColorHex: 0x3b7d32,
    shape: "round",
    fruitCount: 9,
    lowPick: false,
    standDist: 0.92,
    pickHeight: 1.6,
    pickLinesKm: ["បេះប៉ោមក្រហម!", "ផ្លែប៉ោមនេះស្រស់ស្អាតណាស់!"],
    eatLinesKm: ["ក្រឹប! ផ្លែប៉ោមស្រួយផ្អែមឆ្ងាញ់!", "អឺម! ប៉ោមស្រស់ឆ្ងាញ់មែនទែន!"],
  },
  fruit_orange: {
    propType: "fruit_orange",
    fruitNameKm: "ផ្លែក្រូច",
    fruitColorHex: 0xf97316,
    accentColorHex: 0x3b7d32,
    shape: "round",
    fruitCount: 9,
    lowPick: false,
    standDist: 0.9,
    pickHeight: 1.5,
    pickLinesKm: ["បេះក្រូចពោធិ៍សាត់!", "ផ្លែក្រូចនេះធំល្អណាស់!"],
    eatLinesKm: ["ផ្លែក្រូចផ្អែមត្រជាក់ច្រើនទឹក!", "អឺម! ក្រអូបឈ្ងុយឆ្ងាញ់ណាស់!"],
  },
  fruit_guava: {
    propType: "fruit_guava",
    fruitNameKm: "ផ្លែត្របែក",
    fruitColorHex: 0x84cc16,
    accentColorHex: 0xf43f5e,
    shape: "oval",
    fruitCount: 8,
    lowPick: false,
    standDist: 0.88,
    pickHeight: 1.48,
    pickLinesKm: ["បេះត្របែកស្រួយ!", "ត្របែកនេះធំហើយស្រស់!"],
    eatLinesKm: ["ក្រឹប! ត្របែកស្រួយផ្អែមឆ្ងាញ់!", "អឺម! ញ៉ាំត្របែកស្រស់ស្រាយ!"],
  },
  fruit_papaya: {
    propType: "fruit_papaya",
    fruitNameKm: "ផ្លែល្ហុង",
    fruitColorHex: 0xf59e0b,
    accentColorHex: 0x65a30d,
    shape: "long",
    fruitCount: 6,
    lowPick: false,
    standDist: 0.82,
    pickHeight: 1.52,
    pickLinesKm: ["បេះល្ហុងទុំ!", "ល្ហុងទុំពណ៌ទឹកក្រូចស្អាតណាស់!"],
    eatLinesKm: ["ល្ហុងទុំផ្អែមទន់ឆ្ងាញ់ណាស់!", "អឺម! ផ្លែល្ហុងស្រស់ល្អណាស់!"],
  },
  fruit_jackfruit: {
    propType: "fruit_jackfruit",
    fruitNameKm: "ផ្លែខ្នុរ",
    fruitColorHex: 0x9ca32e,
    accentColorHex: 0xfbbf24,
    shape: "spiky",
    fruitCount: 5,
    lowPick: false,
    standDist: 1.0,
    pickHeight: 1.32,
    pickLinesKm: ["កាត់ផ្លែខ្នុរទុំ!", "ខ្នុរនេះធំណាស់ហើយក្រអូប!"],
    eatLinesKm: ["ក្លែបខ្នុរក្រអូបផ្អែមឆ្ងាញ់ណាស់!", "អឺម! ផ្លែខ្នុរទុំស្រួយផ្អែម!"],
  },
  fruit_dragonfruit: {
    propType: "fruit_dragonfruit",
    fruitNameKm: "ផ្លែស្រកានាគ",
    fruitColorHex: 0xdb2777,
    accentColorHex: 0x84cc16,
    shape: "oval",
    fruitCount: 7,
    lowPick: false,
    standDist: 0.84,
    pickHeight: 1.38,
    pickLinesKm: ["បេះស្រកានាគទុំក្រហម!", "ផ្លែស្រកានាគពណ៌ស្អាតមែន!"],
    eatLinesKm: ["ស្រកានាគផ្អែមត្រជាក់ឆ្ងាញ់ណាស់!", "អឺម! ញ៉ាំស្រកានាគស្រស់!"],
  },
  fruit_strawberry: {
    propType: "fruit_strawberry",
    fruitNameKm: "ផ្លែស្ត្រប៊ឺរី",
    fruitColorHex: 0xe11d48,
    accentColorHex: 0x22c55e,
    shape: "berry",
    fruitCount: 10,
    lowPick: true,
    standDist: 0.78,
    pickHeight: 0.42,
    pickLinesKm: ["បេះស្ត្រប៊ឺរីក្រហម!", "ស្ត្រប៊ឺរីស្រស់ៗគួរឱ្យស្រលាញ់!"],
    eatLinesKm: ["ស្ត្រប៊ឺរីផ្អែមជូរអែមឆ្ងាញ់ណាស់!", "អឺម! ផ្លែស្ត្រប៊ឺរីស្រស់មែន!"],
  },
  // Edible fruit-bearing plants (low bushes, vines, trellises, ground crops)
  plant_watermelon: {
    propType: "plant_watermelon",
    fruitNameKm: "ផ្លែឪឡឹក",
    fruitColorHex: 0x166534,
    accentColorHex: 0xef4444,
    shape: "oval",
    fruitCount: 6,
    lowPick: true,
    standDist: 1.06,
    pickHeight: 0.34,
    pickLinesKm: ["កាត់ផ្លែឪឡឹកធំទុំ!", "ឪឡឹកនេះមូលស្អាតណាស់!"],
    eatLinesKm: ["ឪឡឹកផ្អែមត្រជាក់ច្រើនទឹកណាស់!", "អឺម! ញ៉ាំឪឡឹកស្រស់ស្រាយមែន!"],
  },
  plant_cantaloupe: {
    propType: "plant_cantaloupe",
    fruitNameKm: "ត្រសក់ផ្អែម",
    fruitColorHex: 0x9ab36b,
    accentColorHex: 0xfb923c,
    shape: "round",
    fruitCount: 6,
    lowPick: true,
    standDist: 1.04,
    pickHeight: 0.32,
    pickLinesKm: ["បេះត្រសក់ផ្អែមទុំ!", "ក្លិនត្រសក់ផ្អែមក្រអូបណាស់!"],
    eatLinesKm: ["ត្រសក់ផ្អែមឈ្ងុយឆ្ងាញ់ណាស់!", "អឺម! សាច់ត្រសក់ផ្អែមទន់មែន!"],
  },
  plant_pineapple: {
    propType: "plant_pineapple",
    fruitNameKm: "ផ្លែម្នាស់",
    fruitColorHex: 0xd97706,
    accentColorHex: 0x16a34a,
    shape: "spiky",
    fruitCount: 6,
    lowPick: true,
    standDist: 0.88,
    pickHeight: 0.42,
    pickLinesKm: ["កាត់ផ្លែម្នាស់ទុំ!", "ម្នាស់នេះពណ៌មាសស្អាតណាស់!"],
    eatLinesKm: ["ម្នាស់ផ្អែមជូរអែមឆ្ងាញ់ណាស់!", "អឺម! ញ៉ាំម្នាស់ត្រជាក់ចិត្ត!"],
  },
  plant_tomato: {
    propType: "plant_tomato",
    fruitNameKm: "ប៉េងប៉ោះ",
    fruitColorHex: 0xdc2626,
    accentColorHex: 0x22c55e,
    shape: "round",
    fruitCount: 10,
    lowPick: true,
    standDist: 0.82,
    pickHeight: 0.56,
    pickLinesKm: ["បេះប៉េងប៉ោះក្រហមទុំ!", "ប៉េងប៉ោះពេញគុម្ពតែម្ដង!"],
    eatLinesKm: ["ប៉េងប៉ោះស្រស់ផ្អែមឆ្ងាញ់!", "អឺម! ផ្លែប៉េងប៉ោះមានទឹកច្រើន!"],
  },
  plant_chili: {
    propType: "plant_chili",
    fruitNameKm: "ផ្លែម្ទេស",
    fruitColorHex: 0xb91c1c,
    accentColorHex: 0x4d7c0f,
    shape: "long",
    fruitCount: 10,
    lowPick: true,
    standDist: 0.8,
    pickHeight: 0.52,
    pickLinesKm: ["បេះម្ទេសក្រហមស្រស់!", "ម្ទេសនេះផ្លែច្រើនណាស់!"],
    eatLinesKm: ["អូយ! ម្ទេសហឹរឆ្ងាញ់មែន!", "ហឹរក្តៅៗ តែមានរសជាតិ!"],
  },
  plant_eggplant: {
    propType: "plant_eggplant",
    fruitNameKm: "ផ្លែត្រប់",
    fruitColorHex: 0x5b21b6,
    accentColorHex: 0x4d7c0f,
    shape: "long",
    fruitCount: 8,
    lowPick: true,
    standDist: 0.82,
    pickHeight: 0.48,
    pickLinesKm: ["បេះផ្លែត្រប់ស្វាយ!", "ត្រប់នេះរលោងស្អាតណាស់!"],
    eatLinesKm: ["ផ្លែត្រប់ស្រស់ល្អណាស់!", "យកទៅចៀន ឬស្ងោរឆ្ងាញ់ណាស់!"],
  },
  plant_cucumber: {
    propType: "plant_cucumber",
    fruitNameKm: "ផ្លែត្រសក់",
    fruitColorHex: 0x2f855a,
    accentColorHex: 0x84cc16,
    shape: "long",
    fruitCount: 8,
    lowPick: false,
    standDist: 1.0,
    pickHeight: 1.05,
    pickLinesKm: ["បេះត្រសក់ខ្ចីពីទ្រើង!", "ត្រសក់នេះវែងស្រស់ណាស់!"],
    eatLinesKm: ["ក្រឹប! ត្រសក់ស្រួយត្រជាក់ឆ្ងាញ់!", "អឺម! ញ៉ាំត្រសក់ស្រស់ស្រាយ!"],
  },
  plant_pumpkin: {
    propType: "plant_pumpkin",
    fruitNameKm: "ផ្លែល្ពៅ",
    fruitColorHex: 0xea580c,
    accentColorHex: 0x4d7c0f,
    shape: "round",
    fruitCount: 6,
    lowPick: true,
    standDist: 1.08,
    pickHeight: 0.36,
    pickLinesKm: ["កាត់ផ្លែល្ពៅទុំ!", "ល្ពៅនេះធំល្អណាស់!"],
    eatLinesKm: ["ល្ពៅទុំផ្អែមឈ្ងុយឆ្ងាញ់!", "យកទៅធ្វើសង្ខ្យាល្ពៅឆ្ងាញ់មែន!"],
  },
  plant_grape: {
    propType: "plant_grape",
    fruitNameKm: "ទំពាំងបាយជូរ",
    fruitColorHex: 0x6b21a8,
    accentColorHex: 0x3f6212,
    shape: "berry",
    fruitCount: 8,
    lowPick: false,
    standDist: 1.06,
    pickHeight: 1.38,
    pickLinesKm: ["បេះចង្កោមទំពាំងបាយជូរ!", "ទំពាំងបាយជូរស្វាយទុំពេញទ្រើង!"],
    eatLinesKm: ["ទំពាំងបាយជូរផ្អែមត្រជាក់ឆ្ងាញ់!", "អឺម! ផ្លែទំពាំងបាយជូរផ្អែមមែន!"],
  },
  plant_passionfruit: {
    propType: "plant_passionfruit",
    fruitNameKm: "ផ្លែផាសិន",
    fruitColorHex: 0x701a75,
    accentColorHex: 0xfacc15,
    shape: "round",
    fruitCount: 8,
    lowPick: false,
    standDist: 1.04,
    pickHeight: 1.32,
    pickLinesKm: ["បេះផ្លែផាសិនក្រអូប!", "ផាសិនពេញទ្រើងតែម្ដង!"],
    eatLinesKm: ["ផាសិនជូរអែមក្រអូបឆ្ងាញ់!", "អឺម! ទឹកផាសិនស្រស់ស្រាយណាស់!"],
  },
  plant_blueberry: {
    propType: "plant_blueberry",
    fruitNameKm: "ប្ល៊ូបឺរី",
    fruitColorHex: 0x3730a3,
    accentColorHex: 0x16a34a,
    shape: "berry",
    fruitCount: 12,
    lowPick: true,
    standDist: 0.84,
    pickHeight: 0.56,
    pickLinesKm: ["បេះផ្លែប្ល៊ូបឺរី!", "ប្ល៊ូបឺរីតូចៗគួរឱ្យចង់ញ៉ាំ!"],
    eatLinesKm: ["ប្ល៊ូបឺរីផ្អែមឆ្ងាញ់ណាស់!", "អឺម! ផ្លែប្ល៊ូបឺរីស្រស់!"],
  },
  plant_corn: {
    propType: "plant_corn",
    fruitNameKm: "ផ្លែពោត",
    fruitColorHex: 0xfacc15,
    accentColorHex: 0x65a30d,
    shape: "long",
    fruitCount: 8,
    lowPick: false,
    standDist: 1.0,
    pickHeight: 0.96,
    pickLinesKm: ["កាច់ផ្លែពោតស្ងោរ!", "ពោតនេះផ្លែធំល្អណាស់!"],
    eatLinesKm: ["ផ្លែពោតផ្អែមឆ្ងាញ់ណាស់!", "អឺម! ពោតស្រស់ក្រអូបឈ្ងុយ!"],
  },
  plant_bell_pepper: {
    propType: "plant_bell_pepper",
    fruitNameKm: "ម្ទេសប្លោក",
    fruitColorHex: 0xf59e0b,
    accentColorHex: 0x15803d,
    shape: "round",
    fruitCount: 9,
    lowPick: true,
    standDist: 0.8,
    pickHeight: 0.54,
    pickLinesKm: ["បេះម្ទេសប្លោកចម្រុះពណ៌!", "ម្ទេសប្លោកនេះរលោងស្អាតណាស់!"],
    eatLinesKm: ["ម្ទេសប្លោកស្រួយផ្អែមឆ្ងាញ់!", "អឺម! ស្រស់ល្អណាស់!"],
  },
  plant_winter_melon: {
    propType: "plant_winter_melon",
    fruitNameKm: "ផ្លែត្រឡាច",
    fruitColorHex: 0x86efac,
    accentColorHex: 0x4d7c0f,
    shape: "oval",
    fruitCount: 6,
    lowPick: false,
    standDist: 1.0,
    pickHeight: 1.02,
    pickLinesKm: ["កាត់ផ្លែត្រឡាចស្រស់!", "ត្រឡាចនេះធំហើយស្រស់ល្អ!"],
    eatLinesKm: ["ត្រឡាចផ្អែមត្រជាក់ឆ្ងាញ់ណាស់!", "យកទៅស្ងោរទឹកស៊ុបឆ្ងាញ់មែន!"],
  },
  // Edible vegetable plants (leafy greens, brassicas, roots, pods, trellises)
  veg_cabbage: {
    propType: "veg_cabbage",
    fruitNameKm: "ស្ពៃក្ដោប",
    fruitColorHex: 0x86efac,
    accentColorHex: 0x16a34a,
    shape: "round",
    fruitCount: 6,
    lowPick: true,
    standDist: 1.0,
    pickHeight: 0.34,
    pickLinesKm: ["កាត់ស្ពៃក្ដោបស្រស់!", "ស្ពៃក្ដោបនេះណែនល្អណាស់!"],
    eatLinesKm: ["ស្ពៃក្ដោបស្រួយផ្អែមឆ្ងាញ់!", "អឺម! បន្លែស្រស់សុខភាពល្អ!"],
  },
  veg_bok_choy: {
    propType: "veg_bok_choy",
    fruitNameKm: "ស្ពៃតឿ",
    fruitColorHex: 0x22c55e,
    accentColorHex: 0xf8fafc,
    shape: "oval",
    fruitCount: 8,
    lowPick: true,
    standDist: 1.0,
    pickHeight: 0.32,
    pickLinesKm: ["ដកស្ពៃតឿខ្ចី!", "ស្ពៃតឿស្លឹកខៀវស្រស់ណាស់!"],
    eatLinesKm: ["ស្ពៃតឿស្រួយឆ្ងាញ់!", "យកទៅឆាខ្ទឹមសឆ្ងាញ់មែន!"],
  },
  veg_morning_glory: {
    propType: "veg_morning_glory",
    fruitNameKm: "ត្រកួន",
    fruitColorHex: 0x16a34a,
    accentColorHex: 0x84cc16,
    shape: "long",
    fruitCount: 9,
    lowPick: true,
    standDist: 1.0,
    pickHeight: 0.34,
    pickLinesKm: ["បេះត្រកួនខ្ចី!", "ត្រកួននេះល្អណាស់!"],
    eatLinesKm: ["ត្រកួនឆាប្រេងខ្យងឆ្ងាញ់!", "បន្លែត្រកួនស្រស់ណាស់!"],
  },
  veg_lettuce: {
    propType: "veg_lettuce",
    fruitNameKm: "សាឡាត់",
    fruitColorHex: 0x84cc16,
    accentColorHex: 0xd9f99d,
    shape: "round",
    fruitCount: 6,
    lowPick: true,
    standDist: 1.0,
    pickHeight: 0.32,
    pickLinesKm: ["កាត់សាឡាត់ស្រស់!", "ស្លឹកសាឡាត់ខ្ចីស្រួយណាស់!"],
    eatLinesKm: ["ក្រឹប! សាឡាត់ស្រស់ស្រាយឆ្ងាញ់!", "អឺម! ញ៉ាំសាឡាត់សុខភាពល្អ!"],
  },
  veg_broccoli: {
    propType: "veg_broccoli",
    fruitNameKm: "ប្រូខូលី",
    fruitColorHex: 0x15803d,
    accentColorHex: 0x4ade80,
    shape: "round",
    fruitCount: 6,
    lowPick: true,
    standDist: 1.0,
    pickHeight: 0.38,
    pickLinesKm: ["កាត់ផ្កាប្រូខូលី!", "ប្រូខូលីនេះផ្កាណែនស្អាត!"],
    eatLinesKm: ["ប្រូខូលីស្រួយផ្អែមឆ្ងាញ់!", "អឺម! បន្លែសម្បូរជីវជាតិ!"],
  },
  veg_cauliflower: {
    propType: "veg_cauliflower",
    fruitNameKm: "ខាត់ណាផ្កា",
    fruitColorHex: 0xfefce8,
    accentColorHex: 0x16a34a,
    shape: "round",
    fruitCount: 6,
    lowPick: true,
    standDist: 1.0,
    pickHeight: 0.38,
    pickLinesKm: ["កាត់ខាត់ណាផ្កាស!", "ខាត់ណាផ្កានេះធំស្អាតណាស់!"],
    eatLinesKm: ["ខាត់ណាផ្កាផ្អែមស្រួយឆ្ងាញ់!", "អឺម! បន្លែស្រស់ល្អណាស់!"],
  },
  veg_carrot: {
    propType: "veg_carrot",
    fruitNameKm: "ការ៉ុត",
    fruitColorHex: 0xf97316,
    accentColorHex: 0x22c55e,
    shape: "long",
    fruitCount: 8,
    lowPick: true,
    standDist: 1.0,
    pickHeight: 0.32,
    pickLinesKm: ["ដកមើមការ៉ុត!", "ការ៉ុតនេះពណ៌ទឹកក្រូចស្អាតណាស់!"],
    eatLinesKm: ["ក្រឹប! ការ៉ុតស្រួយផ្អែមឆ្ងាញ់!", "អឺម! ញ៉ាំការ៉ុតល្អសម្រាប់ភ្នែក!"],
  },
  veg_radish: {
    propType: "veg_radish",
    fruitNameKm: "ឆៃថាវ",
    fruitColorHex: 0xf8fafc,
    accentColorHex: 0x4ade80,
    shape: "long",
    fruitCount: 8,
    lowPick: true,
    standDist: 1.0,
    pickHeight: 0.34,
    pickLinesKm: ["ដកមើមឆៃថាវស!", "ឆៃថាវនេះធំល្អណាស់!"],
    eatLinesKm: ["ឆៃថាវផ្អែមត្រជាក់ឆ្ងាញ់!", "យកទៅស្ងោរស៊ុបផ្អែមមែន!"],
  },
  veg_onion: {
    propType: "veg_onion",
    fruitNameKm: "ស្លឹកខ្ទឹម",
    fruitColorHex: 0x22c55e,
    accentColorHex: 0xf1f5f9,
    shape: "long",
    fruitCount: 10,
    lowPick: true,
    standDist: 1.0,
    pickHeight: 0.38,
    pickLinesKm: ["ដកស្លឹកខ្ទឹមស្រស់!", "ស្លឹកខ្ទឹមក្រអូបឈ្ងុយណាស់!"],
    eatLinesKm: ["ស្លឹកខ្ទឹមស្រស់ឈ្ងុយ!", "ដាក់សម្លឬបបរកាន់តែឆ្ងាញ់!"],
  },
  veg_yardlong_bean: {
    propType: "veg_yardlong_bean",
    fruitNameKm: "សណ្ដែកគួរ",
    fruitColorHex: 0x4d7c0f,
    accentColorHex: 0x84cc16,
    shape: "long",
    fruitCount: 9,
    lowPick: false,
    standDist: 1.02,
    pickHeight: 1.06,
    pickLinesKm: ["បេះសណ្ដែកគួរខ្ចី!", "សណ្ដែកគួរពេញទ្រើងតែម្ដង!"],
    eatLinesKm: ["ក្រឹប! សណ្ដែកគួរស្រួយផ្អែម!", "ញ៉ាំជាមួយទឹកគ្រឿងឆ្ងាញ់មែន!"],
  },
  veg_bitter_melon: {
    propType: "veg_bitter_melon",
    fruitNameKm: "ផ្លែម្រះ",
    fruitColorHex: 0x15803d,
    accentColorHex: 0x86efac,
    shape: "long",
    fruitCount: 7,
    lowPick: false,
    standDist: 1.02,
    pickHeight: 1.08,
    pickLinesKm: ["កាត់ផ្លែម្រះស្រស់!", "ម្រះនេះធំហើយខៀវស្អាត!"],
    eatLinesKm: ["ម្រះល្វីងតិចៗ តែល្អសុខភាព!", "យកទៅញាត់សាច់ស្ងោរឆ្ងាញ់!"],
  },
  veg_sponge_gourd: {
    propType: "veg_sponge_gourd",
    fruitNameKm: "ផ្លែននោង",
    fruitColorHex: 0x166534,
    accentColorHex: 0x4ade80,
    shape: "long",
    fruitCount: 7,
    lowPick: false,
    standDist: 1.02,
    pickHeight: 1.08,
    pickLinesKm: ["បេះផ្លែននោងខ្ចី!", "ននោងវែងៗពេញទ្រើង!"],
    eatLinesKm: ["ននោងផ្អែមទន់ឆ្ងាញ់!", "យកទៅស្ងោរសម្លកកូរឆ្ងាញ់មែន!"],
  },
  veg_okra: {
    propType: "veg_okra",
    fruitNameKm: "ពោតបារាំង",
    fruitColorHex: 0x4d7c0f,
    accentColorHex: 0xa3e635,
    shape: "long",
    fruitCount: 9,
    lowPick: false,
    standDist: 0.84,
    pickHeight: 0.82,
    pickLinesKm: ["បេះពោតបារាំងខ្ចី!", "ពោតបារាំងស្រស់ៗល្អណាស់!"],
    eatLinesKm: ["ពោតបារាំងទន់ឆ្ងាញ់!", "អឺម! ល្អសម្រាប់សុខភាពណាស់!"],
  },
  veg_taro: {
    propType: "veg_taro",
    fruitNameKm: "មើមត្រាវ",
    fruitColorHex: 0x6b21a8,
    accentColorHex: 0x16a34a,
    shape: "oval",
    fruitCount: 6,
    lowPick: true,
    standDist: 1.04,
    pickHeight: 0.34,
    pickLinesKm: ["ដកមើមត្រាវធំ!", "គុម្ពត្រាវនេះស្លឹកធំស្អាតណាស់!"],
    eatLinesKm: ["មើមត្រាវផ្អែមរមៀតឆ្ងាញ់!", "យកទៅធ្វើបង្អែមត្រាវឆ្ងាញ់មែន!"],
  },
};

export function getFruitTreeSpec(propType: Story3DScenePropType): FruitTreeSpec | null {
  return STORY3D_FRUIT_TREE_SPECS[propType] ?? null;
}

export interface FruitTreeInteractionTarget {
  id: string;
  propType: Story3DScenePropType;
  labelKm: string;
  fruitNameKm: string;
  fruitColorHex: number;
  accentColorHex: number;
  shape: FruitShapeKind;
  lowPick: boolean;
  availableCount: number;
  maxCount: number;
  treeX: number;
  treeZ: number;
  /** World stand point around the canopy perimeter facing the trunk */
  standX: number;
  standZ: number;
  faceYaw: number;
  pickLinesKm: readonly string[];
  eatLinesKm: readonly string[];
}

export function getFruitTreeInteractionTargets(
  props: readonly Story3DSceneProp[] | undefined | null,
  availableCountByPropId?: ReadonlyMap<string, number>,
  actorX = 0,
  actorZ = 0
): FruitTreeInteractionTarget[] {
  if (!props || props.length === 0) return [];
  const out: FruitTreeInteractionTarget[] = [];
  for (const prop of props) {
    const spec = STORY3D_FRUIT_TREE_SPECS[prop.propType];
    if (!spec) continue;
    const meta = STORY3D_SCENE_PROP_CATALOG[prop.propType];
    const avail = availableCountByPropId?.has(prop.id)
      ? Math.max(0, availableCountByPropId.get(prop.id) ?? spec.fruitCount)
      : spec.fruitCount;
    const dx = actorX - prop.x;
    const dz = actorZ - prop.z;
    const len = Math.hypot(dx, dz);
    const dirX = len > 0.05 ? dx / len : 0;
    const dirZ = len > 0.05 ? dz / len : 1;
    const worldStandDist = spec.standDist * prop.scale;
    const standX = prop.x + dirX * worldStandDist;
    const standZ = prop.z + dirZ * worldStandDist;
    const faceYaw = Math.atan2(prop.x - standX, prop.z - standZ);
    out.push({
      id: prop.id,
      propType: prop.propType,
      labelKm: prop.labelKm || meta.nameKm,
      fruitNameKm: spec.fruitNameKm,
      fruitColorHex: spec.fruitColorHex,
      accentColorHex: spec.accentColorHex,
      shape: spec.shape,
      lowPick: spec.lowPick,
      availableCount: avail,
      maxCount: spec.fruitCount,
      treeX: prop.x,
      treeZ: prop.z,
      standX,
      standZ,
      faceYaw,
      pickLinesKm: spec.pickLinesKm,
      eatLinesKm: spec.eatLinesKm,
    });
  }
  return out;
}

export type MeatShapeKind =
  | "steak"
  | "pork_belly"
  | "ribs"
  | "chicken"
  | "wing"
  | "duck"
  | "lamb"
  | "fish"
  | "salmon"
  | "shrimp"
  | "crab"
  | "squid"
  | "sausage"
  | "meatball"
  | "skewer"
  | "egg";

export interface MeatItemSpec {
  propType: Story3DScenePropType;
  rawNameKm: string;
  cookedNameKm: string;
  shape: MeatShapeKind;
  rawColorHex: number;
  cookedColorHex: number;
  accentColorHex: number;
  portionCount: number;
  standDist: number;
  cookDurationSec: number;
  energyRestorePerSec: number;
  pickLinesKm: readonly string[];
  cookLinesKm: readonly string[];
  eatLinesKm: readonly string[];
}

export const STORY3D_MEAT_SPECS: Partial<Record<Story3DScenePropType, MeatItemSpec>> = {
  meat_beef: {
    propType: "meat_beef",
    rawNameKm: "សាច់គោ",
    cookedNameKm: "សាច់គោអាំង",
    shape: "steak",
    rawColorHex: 0xb92b27,
    cookedColorHex: 0x6e371f,
    accentColorHex: 0xf4e3d2,
    portionCount: 5,
    standDist: 0.72,
    cookDurationSec: 3.4,
    energyRestorePerSec: 15,
    pickLinesKm: ["យកសាច់គោស្រស់នេះទៅអាំង!", "សាច់គោល្អណាស់!"],
    cookLinesKm: ["កំពុងអាំងសាច់គោឱ្យឈ្ងុយ...", "ត្រឡប់សាច់គោសិន!"],
    eatLinesKm: ["សាច់គោអាំងទន់ឆ្ងាញ់ណាស់!", "ឈ្ងុយឆ្ងាញ់ពិតៗ!"],
  },
  meat_pork: {
    propType: "meat_pork",
    rawNameKm: "សាច់ជ្រូក",
    cookedNameKm: "សាច់ជ្រូកបីជាន់អាំង",
    shape: "pork_belly",
    rawColorHex: 0xe27c7c,
    cookedColorHex: 0x9c4d1e,
    accentColorHex: 0xfce7e3,
    portionCount: 5,
    standDist: 0.72,
    cookDurationSec: 3.4,
    energyRestorePerSec: 14,
    pickLinesKm: ["យកសាច់ជ្រូកបីជាន់ទៅអាំង!"],
    cookLinesKm: ["អាំងសាច់ជ្រូកឱ្យស្រួយ!", "ក្លិនសាច់ជ្រូកឈ្ងុយណាស់!"],
    eatLinesKm: ["សាច់ជ្រូកអាំងស្រួយឆ្ងាញ់!", "ឆ្ងាញ់ជាប់មាត់!"],
  },
  meat_pork_ribs: {
    propType: "meat_pork_ribs",
    rawNameKm: "ឆ្អឹងជំនីរជ្រូក",
    cookedNameKm: "ឆ្អឹងជំនីរជ្រូកអាំង",
    shape: "ribs",
    rawColorHex: 0xcf5652,
    cookedColorHex: 0x7c2d12,
    accentColorHex: 0xf5f0e6,
    portionCount: 5,
    standDist: 0.74,
    cookDurationSec: 3.6,
    energyRestorePerSec: 15,
    pickLinesKm: ["យកឆ្អឹងជំនីរជ្រូកទៅអាំង BBQ!"],
    cookLinesKm: ["លាបទឹកឃ្មុំលើឆ្អឹងជំនីរ...", "កំពុងអាំងឆ្អឹងជំនីរ!"],
    eatLinesKm: ["ឆ្អឹងជំនីរអាំងឆ្ងាញ់ហួស!"],
  },
  meat_chicken: {
    propType: "meat_chicken",
    rawNameKm: "សាច់មាន់",
    cookedNameKm: "មាន់អាំងទឹកឃ្មុំ",
    shape: "chicken",
    rawColorHex: 0xf4c4b0,
    cookedColorHex: 0xc86d24,
    accentColorHex: 0xfef3c7,
    portionCount: 5,
    standDist: 0.74,
    cookDurationSec: 3.5,
    energyRestorePerSec: 14,
    pickLinesKm: ["យកសាច់មាន់ទៅអាំងទឹកឃ្មុំ!"],
    cookLinesKm: ["អាំងមាន់ឱ្យក្រហមល្អ...", "ក្លិនមាន់អាំងឈ្ងុយមែន!"],
    eatLinesKm: ["មាន់អាំងក្រអូបឆ្ងាញ់ណាស់!"],
  },
  meat_chicken_wing: {
    propType: "meat_chicken_wing",
    rawNameKm: "ស្លាបមាន់",
    cookedNameKm: "ស្លាបមាន់អាំង",
    shape: "wing",
    rawColorHex: 0xf5cbb8,
    cookedColorHex: 0xbe5a1b,
    accentColorHex: 0xfde68a,
    portionCount: 6,
    standDist: 0.7,
    cookDurationSec: 3.0,
    energyRestorePerSec: 13,
    pickLinesKm: ["យកស្លាបមាន់ទៅអាំងញ៉ាំ!"],
    cookLinesKm: ["កំពុងអាំងស្លាបមាន់ឱ្យស្រួយ..."],
    eatLinesKm: ["ស្លាបមាន់អាំងឆ្ងាញ់ណាស់!"],
  },
  meat_duck: {
    propType: "meat_duck",
    rawNameKm: "សាច់ទា",
    cookedNameKm: "ទាខ្វៃ",
    shape: "duck",
    rawColorHex: 0xe6b49c,
    cookedColorHex: 0x9a3412,
    accentColorHex: 0xd97706,
    portionCount: 5,
    standDist: 0.74,
    cookDurationSec: 3.8,
    energyRestorePerSec: 15,
    pickLinesKm: ["យកសាច់ទាទៅខ្វៃ!"],
    cookLinesKm: ["កំពុងខ្វៃទាឱ្យឡើងពណ៌មាស..."],
    eatLinesKm: ["ទាខ្វៃស្បែកស្រួយឆ្ងាញ់ណាស់!"],
  },
  meat_lamb: {
    propType: "meat_lamb",
    rawNameKm: "សាច់ចៀម",
    cookedNameKm: "សាច់ចៀមអាំង",
    shape: "lamb",
    rawColorHex: 0xa83232,
    cookedColorHex: 0x5c2c18,
    accentColorHex: 0xf3ece4,
    portionCount: 5,
    standDist: 0.72,
    cookDurationSec: 3.4,
    energyRestorePerSec: 15,
    pickLinesKm: ["យកសាច់ចៀមទៅអាំង!"],
    cookLinesKm: ["អាំងសាច់ចៀមជាមួយគ្រឿងទេស..."],
    eatLinesKm: ["សាច់ចៀមអាំងឆ្ងាញ់អស្ចារ្យ!"],
  },
  meat_fish: {
    propType: "meat_fish",
    rawNameKm: "ត្រីស្រស់",
    cookedNameKm: "ត្រីអាំង",
    shape: "fish",
    rawColorHex: 0x94a3b8,
    cookedColorHex: 0xc27a34,
    accentColorHex: 0xe2e8f0,
    portionCount: 5,
    standDist: 0.74,
    cookDurationSec: 3.2,
    energyRestorePerSec: 14,
    pickLinesKm: ["យកត្រីស្រស់នេះទៅអាំង!"],
    cookLinesKm: ["អាំងត្រីឱ្យឆ្អិនល្អ...", "ក្លិនត្រីអាំងឈ្ងុយណាស់!"],
    eatLinesKm: ["ត្រីអាំងផ្អែមឆ្ងាញ់ណាស់!"],
  },
  meat_salmon: {
    propType: "meat_salmon",
    rawNameKm: "ត្រីសាលម៉ុន",
    cookedNameKm: "សាលម៉ុនអាំង",
    shape: "salmon",
    rawColorHex: 0xfa8072,
    cookedColorHex: 0xd9734e,
    accentColorHex: 0xffe4d6,
    portionCount: 5,
    standDist: 0.72,
    cookDurationSec: 3.0,
    energyRestorePerSec: 15,
    pickLinesKm: ["យកសាលម៉ុនទៅចៀន/អាំង!"],
    cookLinesKm: ["អាំងត្រីសាលម៉ុនតិចៗ..."],
    eatLinesKm: ["សាលម៉ុនអាំងរលាយក្នុងមាត់!"],
  },
  meat_shrimp: {
    propType: "meat_shrimp",
    rawNameKm: "បង្គា",
    cookedNameKm: "បង្គាអាំង",
    shape: "shrimp",
    rawColorHex: 0x7a8a99,
    cookedColorHex: 0xea580c,
    accentColorHex: 0xfed7aa,
    portionCount: 6,
    standDist: 0.72,
    cookDurationSec: 2.8,
    energyRestorePerSec: 14,
    pickLinesKm: ["យកបង្គាស្រស់ទៅអាំង!"],
    cookLinesKm: ["បង្គាឡើងពណ៌ក្រហមស្អាតហើយ!"],
    eatLinesKm: ["បង្គាអាំងផ្អែមឆ្ងាញ់ណាស់!"],
  },
  meat_crab: {
    propType: "meat_crab",
    rawNameKm: "ក្ដាម",
    cookedNameKm: "ក្ដាមស្ងោរ",
    shape: "crab",
    rawColorHex: 0x3b6e8c,
    cookedColorHex: 0xdc2626,
    accentColorHex: 0xfca5a5,
    portionCount: 5,
    standDist: 0.74,
    cookDurationSec: 3.4,
    energyRestorePerSec: 15,
    pickLinesKm: ["យកក្ដាមស្រស់ទៅស្ងោរ/ឆា!"],
    cookLinesKm: ["ក្ដាមក្រហមឆ្អៅគួរឱ្យចង់ញ៉ាំ!"],
    eatLinesKm: ["សាច់ក្ដាមផ្អែមឆ្ងាញ់ណាស់!"],
  },
  meat_squid: {
    propType: "meat_squid",
    rawNameKm: "មឹក",
    cookedNameKm: "មឹកអាំង",
    shape: "squid",
    rawColorHex: 0xe8dff0,
    cookedColorHex: 0xc26e42,
    accentColorHex: 0xfef08a,
    portionCount: 5,
    standDist: 0.72,
    cookDurationSec: 2.9,
    energyRestorePerSec: 13,
    pickLinesKm: ["យកមឹកស្រស់ទៅអាំង!"],
    cookLinesKm: ["អាំងមឹកឱ្យក្រអូបឈ្ងុយ..."],
    eatLinesKm: ["មឹកអាំងស្រួយឆ្ងាញ់ណាស់!"],
  },
  meat_sausage: {
    propType: "meat_sausage",
    rawNameKm: "សាច់ក្រក",
    cookedNameKm: "សាច់ក្រកចៀន",
    shape: "sausage",
    rawColorHex: 0xc84b4b,
    cookedColorHex: 0x8b261d,
    accentColorHex: 0xf3d4c4,
    portionCount: 6,
    standDist: 0.7,
    cookDurationSec: 2.8,
    energyRestorePerSec: 13,
    pickLinesKm: ["យកសាច់ក្រកទៅចៀន/អាំង!"],
    cookLinesKm: ["សាច់ក្រកឡើងក្រហមឈ្ងុយហើយ!"],
    eatLinesKm: ["សាច់ក្រកចៀនឆ្ងាញ់ណាស់!"],
  },
  meat_meatball: {
    propType: "meat_meatball",
    rawNameKm: "ប្រហិតសាច់គោ",
    cookedNameKm: "ប្រហិតអាំង",
    shape: "meatball",
    rawColorHex: 0xb06b65,
    cookedColorHex: 0x7a4229,
    accentColorHex: 0xf5d0a9,
    portionCount: 6,
    standDist: 0.7,
    cookDurationSec: 2.7,
    energyRestorePerSec: 13,
    pickLinesKm: ["យកប្រហិតសាច់គោទៅអាំង!"],
    cookLinesKm: ["អាំងប្រហិតឱ្យក្ដៅៗ..."],
    eatLinesKm: ["ប្រហិតអាំងស្វិតឆ្ងាញ់ណាស់!"],
  },
  meat_skewer: {
    propType: "meat_skewer",
    rawNameKm: "សាច់អាំងចង្កាក់",
    cookedNameKm: "សាច់គោអាំងចង្កាក់",
    shape: "skewer",
    rawColorHex: 0xb83830,
    cookedColorHex: 0x6b3218,
    accentColorHex: 0x65a30d,
    portionCount: 6,
    standDist: 0.72,
    cookDurationSec: 2.9,
    energyRestorePerSec: 14,
    pickLinesKm: ["យកសាច់ចង្កាក់ទៅអាំង!"],
    cookLinesKm: ["អាំងសាច់ចង្កាក់ឱ្យឈ្ងុយ..."],
    eatLinesKm: ["សាច់អាំងចង្កាក់ឆ្ងាញ់ណាស់!"],
  },
  meat_egg: {
    propType: "meat_egg",
    rawNameKm: "ពងមាន់ & ពងទា",
    cookedNameKm: "ពងចៀន",
    shape: "egg",
    rawColorHex: 0xe6c79c,
    cookedColorHex: 0xfacc15,
    accentColorHex: 0xfefce8,
    portionCount: 6,
    standDist: 0.68,
    cookDurationSec: 2.5,
    energyRestorePerSec: 12,
    pickLinesKm: ["យកពងមាន់ទៅចៀន!"],
    cookLinesKm: ["កំពុងចៀនពងមាន់ឱ្យឆ្ងាញ់..."],
    eatLinesKm: ["ពងចៀនក្ដៅៗឆ្ងាញ់ណាស់!"],
  },
};

export function getMeatSpec(propType: Story3DScenePropType): MeatItemSpec | null {
  return STORY3D_MEAT_SPECS[propType] ?? null;
}

export interface MeatInteractionTarget {
  id: string;
  propType: Story3DScenePropType;
  labelKm: string;
  rawNameKm: string;
  cookedNameKm: string;
  shape: MeatShapeKind;
  rawColorHex: number;
  cookedColorHex: number;
  accentColorHex: number;
  availableCount: number;
  maxCount: number;
  meatX: number;
  meatZ: number;
  standX: number;
  standZ: number;
  cookDurationSec: number;
  energyRestorePerSec: number;
  pickLinesKm: readonly string[];
  cookLinesKm: readonly string[];
  eatLinesKm: readonly string[];
}

export interface CookingStationTarget {
  id: string;
  propType: Story3DScenePropType;
  labelKm: string;
  stationX: number;
  stationZ: number;
  standX: number;
  standZ: number;
  faceYaw: number;
}

export function getMeatInteractionTargets(
  props: readonly Story3DSceneProp[] | undefined | null,
  availableCountByPropId?: ReadonlyMap<string, number>,
  actorX = 0,
  actorZ = 0
): MeatInteractionTarget[] {
  if (!props || props.length === 0) return [];
  const out: MeatInteractionTarget[] = [];
  for (const prop of props) {
    const spec = STORY3D_MEAT_SPECS[prop.propType];
    if (!spec) continue;
    const meta = STORY3D_SCENE_PROP_CATALOG[prop.propType];
    const avail = availableCountByPropId?.has(prop.id)
      ? Math.max(0, availableCountByPropId.get(prop.id) ?? spec.portionCount)
      : spec.portionCount;
    const dx = actorX - prop.x;
    const dz = actorZ - prop.z;
    const len = Math.hypot(dx, dz);
    const dirX = len > 0.05 ? dx / len : 0;
    const dirZ = len > 0.05 ? dz / len : 1;
    const worldStandDist = spec.standDist * prop.scale;
    out.push({
      id: prop.id,
      propType: prop.propType,
      labelKm: prop.labelKm || meta.nameKm,
      rawNameKm: spec.rawNameKm,
      cookedNameKm: spec.cookedNameKm,
      shape: spec.shape,
      rawColorHex: spec.rawColorHex,
      cookedColorHex: spec.cookedColorHex,
      accentColorHex: spec.accentColorHex,
      availableCount: avail,
      maxCount: spec.portionCount,
      meatX: prop.x,
      meatZ: prop.z,
      standX: prop.x + dirX * worldStandDist,
      standZ: prop.z + dirZ * worldStandDist,
      cookDurationSec: spec.cookDurationSec,
      energyRestorePerSec: spec.energyRestorePerSec,
      pickLinesKm: spec.pickLinesKm,
      cookLinesKm: spec.cookLinesKm,
      eatLinesKm: spec.eatLinesKm,
    });
  }
  return out;
}

export function getCookingStationTargets(
  props: readonly Story3DSceneProp[] | undefined | null
): CookingStationTarget[] {
  if (!props || props.length === 0) return [];
  const out: CookingStationTarget[] = [];
  for (const prop of props) {
    if (!isCookingStationPropType(prop.propType)) continue;
    const meta = STORY3D_SCENE_PROP_CATALOG[prop.propType];
    const frontLocalZ =
      prop.propType === "kitchen_stove" || prop.propType === "kitchen_bbq_grill" ? 0.96 : 0.78;
    const stand = propLocalToWorld(prop, 0, frontLocalZ);
    const faceYaw = Math.atan2(prop.x - stand.x, prop.z - stand.z);
    out.push({
      id: prop.id,
      propType: prop.propType,
      labelKm: prop.labelKm || meta.nameKm,
      stationX: prop.x,
      stationZ: prop.z,
      standX: stand.x,
      standZ: stand.z,
      faceYaw,
    });
  }
  return out;
}

export type DiningItemKind = "table_set" | "chair" | "meal" | "drink";

export interface DiningLocalSeatSpec {
  /** Clear standing/approach position behind or beside the seat (avoids solid collision) */
  lx: number;
  lz: number;
  /** Exact chair/cushion center in prop-local coordinates where the seated doll rests */
  seatLx?: number;
  seatLz?: number;
  /** True for standalone chairs/stools that face +Z outward (so doll does not face into the backrest) */
  faceOutward?: boolean;
}

export interface DiningItemSpec {
  propType: Story3DScenePropType;
  kind: DiningItemKind;
  itemNameKm: string;
  isDrink: boolean;
  shouldSit: boolean;
  portionCount: number;
  eatDurationSec: number;
  energyRestorePerSec: number;
  standDist: number;
  /** World-space cushion height (at scale 1) for seated dining items */
  seatY?: number;
  localSeats?: readonly DiningLocalSeatSpec[];
  heldColorHex: number;
  accentColorHex: number;
  actionLabelKm: string;
  eatLinesKm: readonly string[];
}

export const STORY3D_DINING_SPECS: Partial<Record<Story3DScenePropType, DiningItemSpec>> = {
  dining_set_wood_khmer: {
    propType: "dining_set_wood_khmer",
    kind: "table_set",
    itemNameKm: "អាហារឈុតខ្មែរ",
    isDrink: false,
    shouldSit: true,
    portionCount: 5,
    eatDurationSec: 5.2,
    energyRestorePerSec: 15,
    standDist: 1.05,
    seatY: 0.46,
    localSeats: [
      { lx: -0.44, lz: 1.04, seatLx: -0.44, seatLz: 0.76 },
      { lx: 0.44, lz: 1.04, seatLx: 0.44, seatLz: 0.76 },
      { lx: -0.44, lz: -1.04, seatLx: -0.44, seatLz: -0.76 },
      { lx: 0.44, lz: -1.04, seatLx: 0.44, seatLz: -0.76 },
    ],
    heldColorHex: 0xfefdf7,
    accentColorHex: 0xd97706,
    actionLabelKm: "អង្គុយញ៉ាំបាយ",
    eatLinesKm: ["បាយជុំគ្នាឆ្ងាញ់ណាស់!", "អង្គុយញ៉ាំបាយក្ដៅៗសិន!", "ម្ហូបលើតុនេះឈ្ងុយមែន!"],
  },
  dining_set_round_feast: {
    propType: "dining_set_round_feast",
    kind: "table_set",
    itemNameKm: "ម្ហូបជុំគ្នា",
    isDrink: false,
    shouldSit: true,
    portionCount: 5,
    eatDurationSec: 5.4,
    energyRestorePerSec: 16,
    standDist: 1.24,
    seatY: 0.46,
    localSeats: [
      { lx: 0, lz: 1.26, seatLx: 0, seatLz: 0.96 },
      { lx: 1.26, lz: 0, seatLx: 0.96, seatLz: 0 },
      { lx: 0, lz: -1.26, seatLx: 0, seatLz: -0.96 },
      { lx: -1.26, lz: 0, seatLx: -0.96, seatLz: 0 },
    ],
    heldColorHex: 0xfff8e7,
    accentColorHex: 0xb91c1c,
    actionLabelKm: "អង្គុយញ៉ាំជុំគ្នា",
    eatLinesKm: ["តុមូលម្ហូបឆ្ងាញ់ពេញតុ!", "ញ៉ាំជុំគ្នាសប្បាយណាស់!", "ថែមបាយមួយចានទៀត!"],
  },
  dining_set_cafe_bistro: {
    propType: "dining_set_cafe_bistro",
    kind: "table_set",
    itemNameKm: "កាហ្វេ & បង្អែម",
    isDrink: true,
    shouldSit: true,
    portionCount: 4,
    eatDurationSec: 4.8,
    energyRestorePerSec: 13,
    standDist: 0.96,
    seatY: 0.46,
    localSeats: [
      { lx: -0.96, lz: 0, seatLx: -0.74, seatLz: 0 },
      { lx: 0.96, lz: 0, seatLx: 0.74, seatLz: 0 },
    ],
    heldColorHex: 0x78350f,
    accentColorHex: 0xfde68a,
    actionLabelKm: "អង្គុយផឹកកាហ្វេ",
    eatLinesKm: ["កាហ្វេនេះឈ្ងុយឆ្ងាញ់!", "អង្គុយសម្រាកផឹកកាហ្វេសិន!", "បង្អែមផ្អែមឆ្ងាញ់ណាស់!"],
  },
  dining_set_low_mat: {
    propType: "dining_set_low_mat",
    kind: "table_set",
    itemNameKm: "បាយកន្ទេលខ្មែរ",
    isDrink: false,
    shouldSit: true,
    portionCount: 5,
    eatDurationSec: 5.2,
    energyRestorePerSec: 15,
    standDist: 1.0,
    seatY: 0.09,
    localSeats: [
      { lx: -0.38, lz: 1.02, seatLx: -0.38, seatLz: 0.74 },
      { lx: 0.38, lz: 1.02, seatLx: 0.38, seatLz: 0.74 },
      { lx: -0.38, lz: -1.02, seatLx: -0.38, seatLz: -0.74 },
      { lx: 0.38, lz: -1.02, seatLx: 0.38, seatLz: -0.74 },
    ],
    heldColorHex: 0xfefce8,
    accentColorHex: 0x16a34a,
    actionLabelKm: "អង្គុយញ៉ាំលើកន្ទេល",
    eatLinesKm: ["អង្គុយកន្ទេលញ៉ាំបាយកក់ក្ដៅ!", "ម្ហូបខ្មែរឈ្ងុយដូចនៅផ្ទះ!", "ហុចកែវទឹកបន្តិចមក!"],
  },
  dining_chair_wood: {
    propType: "dining_chair_wood",
    kind: "chair",
    itemNameKm: "កៅអីឈើ",
    isDrink: false,
    shouldSit: true,
    portionCount: 5,
    eatDurationSec: 4.4,
    energyRestorePerSec: 9,
    standDist: 0.68,
    seatY: 0.46,
    localSeats: [{ lx: 0, lz: 0.68, seatLx: 0, seatLz: 0.02, faceOutward: true }],
    heldColorHex: 0xfefdf7,
    accentColorHex: 0x92400e,
    actionLabelKm: "អង្គុយសម្រាក",
    eatLinesKm: ["អង្គុយសម្រាកស្រួលខ្លួនណាស់!", "កៅអីឈើនេះមាំល្អ!", "សម្រាកបន្តិចមានកម្លាំង!"],
  },
  dining_stool_round: {
    propType: "dining_stool_round",
    kind: "chair",
    itemNameKm: "កៅអីមូល",
    isDrink: false,
    shouldSit: true,
    portionCount: 5,
    eatDurationSec: 4.2,
    energyRestorePerSec: 8,
    standDist: 0.68,
    seatY: 0.41,
    localSeats: [{ lx: 0, lz: 0.68, seatLx: 0, seatLz: 0, faceOutward: true }],
    heldColorHex: 0xfefdf7,
    accentColorHex: 0x2563eb,
    actionLabelKm: "អង្គុយកៅអី",
    eatLinesKm: ["អង្គុយកៅអីមូលតូបបាយ!", "ស្រួលអង្គុយចាំម្ហូប!", "អាហារឈ្ងុយណាស់!"],
  },
  meal_steamed_rice: {
    propType: "meal_steamed_rice",
    kind: "meal",
    itemNameKm: "បាយសក្ដៅ",
    isDrink: false,
    shouldSit: false,
    portionCount: 5,
    eatDurationSec: 4.2,
    energyRestorePerSec: 14,
    standDist: 0.88,
    heldColorHex: 0xffffff,
    accentColorHex: 0xeab308,
    actionLabelKm: "ញ៉ាំបាយសក្ដៅ",
    eatLinesKm: ["បាយសក្ដៅៗក្រអូបមែន!", "ញ៉ាំបាយមានកម្លាំង!", "បាយថ្មីទន់ឆ្ងាញ់ណាស់!"],
  },
  meal_fried_rice: {
    propType: "meal_fried_rice",
    kind: "meal",
    itemNameKm: "បាយឆា",
    isDrink: false,
    shouldSit: false,
    portionCount: 5,
    eatDurationSec: 4.4,
    energyRestorePerSec: 15,
    standDist: 0.88,
    heldColorHex: 0xf59e0b,
    accentColorHex: 0xfacc15,
    actionLabelKm: "ញ៉ាំបាយឆា",
    eatLinesKm: ["បាយឆាសាច់គោឈ្ងុយណាស់!", "មានពងចៀនពីលើទៀត!", "ឆ្ងាញ់ដល់ហើយ!"],
  },
  meal_lok_lak: {
    propType: "meal_lok_lak",
    kind: "meal",
    itemNameKm: "បាយឡុកឡាក់",
    isDrink: false,
    shouldSit: false,
    portionCount: 5,
    eatDurationSec: 4.6,
    energyRestorePerSec: 16,
    standDist: 0.88,
    heldColorHex: 0x7c2d12,
    accentColorHex: 0xdc2626,
    actionLabelKm: "ញ៉ាំឡុកឡាក់",
    eatLinesKm: ["ឡុកឡាក់សាច់គោទន់ឆ្ងាញ់!", "ទឹកម្រេចក្រូចឆ្មារជូរហិរ!", "ម្ហូបប្រចាំខ្មែរពិតៗ!"],
  },
  meal_kuy_teav: {
    propType: "meal_kuy_teav",
    kind: "meal",
    itemNameKm: "គុយទាវសាច់គោ",
    isDrink: false,
    shouldSit: false,
    portionCount: 5,
    eatDurationSec: 4.5,
    energyRestorePerSec: 15,
    standDist: 0.88,
    heldColorHex: 0xfef08a,
    accentColorHex: 0x16a34a,
    actionLabelKm: "ញ៉ាំគុយទាវ",
    eatLinesKm: ["ទឹកស៊ុបគុយទាវផ្អែមឈ្ងុយ!", "ហុតទឹកក្ដៅៗស្រួលក!", "គុយទាវពេលព្រឹកឆ្ងាញ់ណាស់!"],
  },
  meal_amok_fish: {
    propType: "meal_amok_fish",
    kind: "meal",
    itemNameKm: "អាម៉ុកត្រី",
    isDrink: false,
    shouldSit: false,
    portionCount: 5,
    eatDurationSec: 4.5,
    energyRestorePerSec: 15,
    standDist: 0.88,
    heldColorHex: 0xea580c,
    accentColorHex: 0x15803d,
    actionLabelKm: "ញ៉ាំអាម៉ុក",
    eatLinesKm: ["អាម៉ុកត្រីខ្ទិះដូងឈ្ងុយ!", "រសជាតិខ្មែរដើមឆ្ងាញ់!", "សុំបាយមួយចានទៀត!"],
  },
  meal_somlor_korkor: {
    propType: "meal_somlor_korkor",
    kind: "meal",
    itemNameKm: "សម្លរកកូរ",
    isDrink: false,
    shouldSit: false,
    portionCount: 5,
    eatDurationSec: 4.5,
    energyRestorePerSec: 16,
    standDist: 0.88,
    heldColorHex: 0xca8a04,
    accentColorHex: 0x166534,
    actionLabelKm: "ញ៉ាំសម្លរកកូរ",
    eatLinesKm: ["សម្លរកកូរបន្លែចម្រុះឈ្ងុយ!", "ហុតសម្លរក្ដៅៗឆ្ងាញ់ណាស់!", "ម្ហូបជំនួយសុខភាព!"],
  },
  meal_curry_soup: {
    propType: "meal_curry_soup",
    kind: "meal",
    itemNameKm: "សម្លរការី",
    isDrink: false,
    shouldSit: false,
    portionCount: 5,
    eatDurationSec: 4.4,
    energyRestorePerSec: 15,
    standDist: 0.88,
    heldColorHex: 0xdc2626,
    accentColorHex: 0xfde047,
    actionLabelKm: "ញ៉ាំការី",
    eatLinesKm: ["ការីមាន់ខ្ទិះខាប់ឈ្ងុយ!", "ជ្រលក់នំប៉័ងឆ្ងាញ់ណាស់!", "ឈ្ងុយគ្រឿងការីមែន!"],
  },
  meal_stirfry_veggie: {
    propType: "meal_stirfry_veggie",
    kind: "meal",
    itemNameKm: "ឆាបន្លែ",
    isDrink: false,
    shouldSit: false,
    portionCount: 5,
    eatDurationSec: 4.0,
    energyRestorePerSec: 13,
    standDist: 0.88,
    heldColorHex: 0x22c55e,
    accentColorHex: 0xf97316,
    actionLabelKm: "ញ៉ាំឆាបន្លែ",
    eatLinesKm: ["ឆាបន្លែស្រួយឆ្ងាញ់ណាស់!", "បន្លែស្រស់មានជីវជាតិ!", "ឈ្ងុយខ្ទឹមសល្អ!"],
  },
  drink_pure_water: {
    propType: "drink_pure_water",
    kind: "drink",
    itemNameKm: "ទឹកបរិសុទ្ធ",
    isDrink: true,
    shouldSit: false,
    portionCount: 6,
    eatDurationSec: 3.0,
    energyRestorePerSec: 14,
    standDist: 0.86,
    heldColorHex: 0x7dd3fc,
    accentColorHex: 0xe0f2fe,
    actionLabelKm: "ផឹកទឹក",
    eatLinesKm: ["ទឹកត្រជាក់ស្រស់ស្រាយណាស់!", "ផឹកទឹកបំបាត់ស្រេក!", "ស្រួលខ្លួនភ្លាម!"],
  },
  drink_coconut: {
    propType: "drink_coconut",
    kind: "drink",
    itemNameKm: "ដូងខ្ចី",
    isDrink: true,
    shouldSit: false,
    portionCount: 5,
    eatDurationSec: 3.4,
    energyRestorePerSec: 15,
    standDist: 0.86,
    heldColorHex: 0x4d7c0f,
    accentColorHex: 0xfefce8,
    actionLabelKm: "ផឹកទឹកដូង",
    eatLinesKm: ["ទឹកដូងខ្ចីផ្អែមត្រជាក់!", "ស្រស់ស្រាយពេលថ្ងៃ!", "ដូងខ្ចីសាច់ទន់ឆ្ងាញ់!"],
  },
  drink_iced_coffee: {
    propType: "drink_iced_coffee",
    kind: "drink",
    itemNameKm: "កាហ្វេទឹកកក",
    isDrink: true,
    shouldSit: false,
    portionCount: 5,
    eatDurationSec: 3.4,
    energyRestorePerSec: 16,
    standDist: 0.86,
    heldColorHex: 0x78350f,
    accentColorHex: 0xfef3c7,
    actionLabelKm: "ផឹកកាហ្វេ",
    eatLinesKm: ["កាហ្វេទឹកដោះគោឈ្ងុយណាស់!", "ផឹកហើយស្វាងងងុយ!", "ផ្អែមល្មមឆ្ងាញ់!"],
  },
  drink_orange_juice: {
    propType: "drink_orange_juice",
    kind: "drink",
    itemNameKm: "ទឹកក្រូច",
    isDrink: true,
    shouldSit: false,
    portionCount: 5,
    eatDurationSec: 3.2,
    energyRestorePerSec: 15,
    standDist: 0.86,
    heldColorHex: 0xf97316,
    accentColorHex: 0xfef08a,
    actionLabelKm: "ផឹកទឹកក្រូច",
    eatLinesKm: ["ទឹកក្រូចស្រស់ជូរអែម!", "វីតាមីន C ស្រស់ស្រាយ!", "ឆ្ងាញ់ត្រជាក់ចិត្ត!"],
  },
  drink_hot_tea: {
    propType: "drink_hot_tea",
    kind: "drink",
    itemNameKm: "តែក្ដៅ",
    isDrink: true,
    shouldSit: false,
    portionCount: 6,
    eatDurationSec: 3.4,
    energyRestorePerSec: 12,
    standDist: 0.86,
    heldColorHex: 0xb45309,
    accentColorHex: 0xfef3c7,
    actionLabelKm: "ផឹកតែក្ដៅ",
    eatLinesKm: ["តែក្ដៅក្រអូបស្រួលក!", "ជីបតែកក់ក្ដៅចិត្ត!", "ក្រអូបឈ្ងុយតែខ្មែរ!"],
  },
  drink_smoothie: {
    propType: "drink_smoothie",
    kind: "drink",
    itemNameKm: "ទឹកក្រឡុក",
    isDrink: true,
    shouldSit: false,
    portionCount: 5,
    eatDurationSec: 3.4,
    energyRestorePerSec: 16,
    standDist: 0.86,
    heldColorHex: 0xec4899,
    accentColorHex: 0xfdf2f8,
    actionLabelKm: "ផឹកទឹកក្រឡុក",
    eatLinesKm: ["ទឹកក្រឡុកផ្លែឈើផ្អែមឆ្ងាញ់!", "ត្រជាក់ស្រួលអារម្មណ៍!", "ឆ្ងាញ់ណាស់!"],
  },
  // Existing kitchen dining props also become interactive
  kitchen_dining_table: {
    propType: "kitchen_dining_table",
    kind: "table_set",
    itemNameKm: "បាយលើតុ",
    isDrink: false,
    shouldSit: true,
    portionCount: 5,
    eatDurationSec: 4.8,
    energyRestorePerSec: 14,
    standDist: 1.38,
    seatY: 0.46,
    localSeats: [
      { lx: -0.44, lz: 1.38, seatLx: -0.44, seatLz: 0.66 },
      { lx: 0.44, lz: 1.38, seatLx: 0.44, seatLz: 0.66 },
      { lx: -0.44, lz: -1.38, seatLx: -0.44, seatLz: -0.66 },
      { lx: 0.44, lz: -1.38, seatLx: 0.44, seatLz: -0.66 },
    ],
    heldColorHex: 0xffffff,
    accentColorHex: 0xd97706,
    actionLabelKm: "អង្គុយញ៉ាំបាយ",
    eatLinesKm: ["អង្គុយញ៉ាំបាយជុំគ្នា!", "ម្ហូបឆ្ងាញ់ណាស់!"],
  },
  kitchen_dining_chair: {
    propType: "kitchen_dining_chair",
    kind: "chair",
    itemNameKm: "កៅអី",
    isDrink: false,
    shouldSit: true,
    portionCount: 5,
    eatDurationSec: 4.0,
    energyRestorePerSec: 8,
    standDist: 0.68,
    seatY: 0.46,
    localSeats: [{ lx: 0, lz: 0.68, seatLx: 0, seatLz: 0.02, faceOutward: true }],
    heldColorHex: 0xffffff,
    accentColorHex: 0x92400e,
    actionLabelKm: "អង្គុយសម្រាក",
    eatLinesKm: ["អង្គុយសម្រាកបន្តិច!", "ស្រួលខ្លួនណាស់!"],
  },
  kitchen_rice_bowl: {
    propType: "kitchen_rice_bowl",
    kind: "meal",
    itemNameKm: "បាយក្ដៅ",
    isDrink: false,
    shouldSit: false,
    portionCount: 4,
    eatDurationSec: 4.0,
    energyRestorePerSec: 13,
    standDist: 0.72,
    heldColorHex: 0xffffff,
    accentColorHex: 0xeab308,
    actionLabelKm: "ញ៉ាំបាយ",
    eatLinesKm: ["បាយក្ដៅៗឆ្ងាញ់ណាស់!"],
  },
  kitchen_water_cup: {
    propType: "kitchen_water_cup",
    kind: "drink",
    itemNameKm: "ទឹកត្រជាក់",
    isDrink: true,
    shouldSit: false,
    portionCount: 4,
    eatDurationSec: 3.0,
    energyRestorePerSec: 12,
    standDist: 0.74,
    heldColorHex: 0x7dd3fc,
    accentColorHex: 0xe0f2fe,
    actionLabelKm: "ផឹកទឹក",
    eatLinesKm: ["ទឹកត្រជាក់ស្រស់ស្រាយ!"],
  },
  kitchen_teapot_set: {
    propType: "kitchen_teapot_set",
    kind: "drink",
    itemNameKm: "តែក្ដៅ",
    isDrink: true,
    shouldSit: false,
    portionCount: 5,
    eatDurationSec: 3.2,
    energyRestorePerSec: 11,
    standDist: 0.74,
    heldColorHex: 0xb45309,
    accentColorHex: 0xfef3c7,
    actionLabelKm: "ផឹកតែ",
    eatLinesKm: ["តែក្ដៅក្រអូបឈ្ងុយ!"],
  },
  kitchen_food_tray: {
    propType: "kitchen_food_tray",
    kind: "meal",
    itemNameKm: "ម្ហូបខ្មែរ",
    isDrink: false,
    shouldSit: false,
    portionCount: 5,
    eatDurationSec: 4.4,
    energyRestorePerSec: 15,
    standDist: 0.88,
    heldColorHex: 0xfef3c7,
    accentColorHex: 0xd97706,
    actionLabelKm: "ញ៉ាំម្ហូប",
    eatLinesKm: ["ថាសម្ហូបខ្មែរឆ្ងាញ់ណាស់!"],
  },
};

export function getDiningSpec(propType: Story3DScenePropType): DiningItemSpec | null {
  return STORY3D_DINING_SPECS[propType] ?? null;
}

export interface DiningWorldSeat {
  standX: number;
  standZ: number;
  seatX: number;
  seatZ: number;
  seatY: number;
  faceYaw: number;
}

export interface DiningInteractionTarget {
  id: string;
  propType: Story3DScenePropType;
  labelKm: string;
  kind: DiningItemKind;
  itemNameKm: string;
  isDrink: boolean;
  shouldSit: boolean;
  availableCount: number;
  maxCount: number;
  propX: number;
  propZ: number;
  standX: number;
  standZ: number;
  seatX: number;
  seatZ: number;
  seatY: number;
  faceYaw: number;
  seats: readonly DiningWorldSeat[];
  eatDurationSec: number;
  energyRestorePerSec: number;
  eatLinesKm: readonly string[];
}

export function getDiningInteractionTargets(
  props: readonly Story3DSceneProp[] | undefined | null,
  availableCountByPropId?: ReadonlyMap<string, number>,
  actorX = 0,
  actorZ = 0
): DiningInteractionTarget[] {
  if (!props || props.length === 0) return [];
  const out: DiningInteractionTarget[] = [];
  for (const prop of props) {
    const spec = STORY3D_DINING_SPECS[prop.propType];
    if (!spec) continue;
    const meta = STORY3D_SCENE_PROP_CATALOG[prop.propType];
    const avail = availableCountByPropId?.has(prop.id)
      ? Math.max(0, availableCountByPropId.get(prop.id) ?? spec.portionCount)
      : spec.portionCount;
    const baseSeatY = (prop.y ?? 0) + (spec.seatY ?? 0) * prop.scale;
    const rotRad = (prop.rotationDeg * Math.PI) / 180;
    const seats: DiningWorldSeat[] = [];
    let bestIdx = 0;
    if (spec.localSeats && spec.localSeats.length > 0) {
      let bestDist = Infinity;
      for (let si = 0; si < spec.localSeats.length; si += 1) {
        const s = spec.localSeats[si];
        const standW = propLocalToWorld(prop, s.lx, s.lz);
        const seatW = propLocalToWorld(
          prop,
          s.seatLx ?? s.lx,
          s.seatLz ?? s.lz
        );
        const seatYaw = s.faceOutward
          ? rotRad
          : Math.atan2(prop.x - seatW.x, prop.z - seatW.z);
        seats.push({
          standX: standW.x,
          standZ: standW.z,
          seatX: seatW.x,
          seatZ: seatW.z,
          seatY: baseSeatY,
          faceYaw: seatYaw,
        });
        const d = Math.hypot(standW.x - actorX, standW.z - actorZ);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = si;
        }
      }
    } else {
      const dx = actorX - prop.x;
      const dz = actorZ - prop.z;
      const len = Math.hypot(dx, dz);
      const dirX = len > 0.05 ? dx / len : 0;
      const dirZ = len > 0.05 ? dz / len : 1;
      const worldStandDist = spec.standDist * prop.scale;
      const sx = prop.x + dirX * worldStandDist;
      const sz = prop.z + dirZ * worldStandDist;
      const faceYaw = Math.atan2(prop.x - sx, prop.z - sz);
      seats.push({
        standX: sx,
        standZ: sz,
        seatX: sx,
        seatZ: sz,
        seatY: prop.y ?? 0,
        faceYaw,
      });
    }
    const chosenSeat = seats[bestIdx];
    out.push({
      id: prop.id,
      propType: prop.propType,
      labelKm: prop.labelKm || meta.nameKm,
      kind: spec.kind,
      itemNameKm: spec.itemNameKm,
      isDrink: spec.isDrink,
      shouldSit: spec.shouldSit,
      availableCount: avail,
      maxCount: spec.portionCount,
      propX: prop.x,
      propZ: prop.z,
      standX: chosenSeat.standX,
      standZ: chosenSeat.standZ,
      seatX: chosenSeat.seatX,
      seatZ: chosenSeat.seatZ,
      seatY: chosenSeat.seatY,
      faceYaw: chosenSeat.faceYaw,
      seats,
      eatDurationSec: spec.eatDurationSec,
      energyRestorePerSec: spec.energyRestorePerSec,
      eatLinesKm: spec.eatLinesKm,
    });
  }
  return out;
}

export const PROP_POS_LIMIT = 28;
export const PROP_Y_MIN = -2;
export const PROP_Y_MAX = 12;
export const PROP_SCALE_MIN = 0.25;
export const PROP_SCALE_MAX = 4.5;
export const PROP_SCALE_X_MIN = 0.2;
export const PROP_SCALE_X_MAX = 2.5;

export function isValidStory3DScenePropType(value: unknown): value is Story3DScenePropType {
  return typeof value === "string" && value in STORY3D_SCENE_PROP_CATALOG;
}

export function getScenePropsByCategory(
  category: Story3DScenePropCategory | "all"
): Story3DScenePropType[] {
  if (category === "all") return [...STORY3D_SCENE_PROP_TYPES];
  return STORY3D_SCENE_PROP_TYPES.filter(
    (type) => STORY3D_SCENE_PROP_CATALOG[type].category === category
  );
}

function createPropUid(): string {
  return `prop-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function clampPropXZ(x: number, z: number): { x: number; z: number } {
  const safeX = Number.isFinite(x) ? Math.max(-PROP_POS_LIMIT, Math.min(PROP_POS_LIMIT, x)) : 0;
  const safeZ = Number.isFinite(z) ? Math.max(-PROP_POS_LIMIT, Math.min(PROP_POS_LIMIT, z)) : 0;
  return { x: round2(safeX), z: round2(safeZ) };
}

export function normalizePropRotationDeg(deg: number): number {
  if (!Number.isFinite(deg)) return 0;
  const mod = deg % 360;
  return Math.round(mod < 0 ? mod + 360 : mod);
}

export function normalizeStory3DSceneProp(raw: unknown, fallbackIndex = 0): Story3DSceneProp | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<Story3DSceneProp>;
  if (!isValidStory3DScenePropType(r.propType)) return null;
  const meta = STORY3D_SCENE_PROP_CATALOG[r.propType];
  const { x, z } = clampPropXZ(typeof r.x === "number" ? r.x : 0, typeof r.z === "number" ? r.z : 0);
  const y =
    typeof r.y === "number" && Number.isFinite(r.y)
      ? round2(Math.max(PROP_Y_MIN, Math.min(PROP_Y_MAX, r.y)))
      : 0;
  const scale =
    typeof r.scale === "number" && Number.isFinite(r.scale)
      ? round2(Math.max(PROP_SCALE_MIN, Math.min(PROP_SCALE_MAX, r.scale)))
      : meta.defaultScale;
  const labelKm =
    typeof r.labelKm === "string" && r.labelKm.trim().length > 0 ? r.labelKm.trim().slice(0, 64) : undefined;
  return {
    id:
      typeof r.id === "string" && r.id.trim().length > 0
        ? r.id.trim()
        : `prop-${fallbackIndex}-${createPropUid()}`,
    propType: r.propType,
    labelKm,
    x,
    z,
    y: y === 0 ? undefined : y,
    rotationDeg: normalizePropRotationDeg(typeof r.rotationDeg === "number" ? r.rotationDeg : 0),
    scale,
    ...(typeof r.scaleX === "number" &&
    Number.isFinite(r.scaleX) &&
    Math.abs(r.scaleX - 1) > 0.01
      ? {
          scaleX: round2(
            Math.max(PROP_SCALE_X_MIN, Math.min(PROP_SCALE_X_MAX, r.scaleX))
          ),
        }
      : {}),
    ...(isAutoDoorPropType(r.propType) && r.doorOpen === true ? { doorOpen: true } : {}),
    ...((isWeaponPropType(r.propType) ||
      isFirePropType(r.propType) ||
      isWaterPropType(r.propType) ||
      isFarmPropType(r.propType) ||
      isConstructionPropType(r.propType) ||
      isPetPropType(r.propType) ||
      isKhmerMusicPropType(r.propType)) &&
    r.autoActive === false
      ? { autoActive: false }
      : {}),
    ...(r.locked === true ? { locked: true } : {}),
  };
}

/** Normalizes any number of scene props with NO upper limit. */
export function normalizeStory3DSceneProps(raw: unknown): Story3DSceneProp[] {
  if (!Array.isArray(raw)) return [];
  const out: Story3DSceneProp[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const normalized = normalizeStory3DSceneProp(raw[i], i);
    if (normalized) out.push(normalized);
  }
  return out;
}

/** Creates a new prop placed cleanly near the scene edge or lined up after the last matching prop. */
export function createStory3DSceneProp(
  propType: Story3DScenePropType,
  existingProps: readonly Story3DSceneProp[] = []
): Story3DSceneProp {
  const meta = STORY3D_SCENE_PROP_CATALOG[propType];
  // If user already placed this exact prop type, continue placing beside the last one for fast road/forest building
  const sameType = existingProps.filter((p) => p.propType === propType);
  if (sameType.length > 0) {
    const last = sameType[sameType.length - 1];
    const rad = (last.rotationDeg * Math.PI) / 180;
    const dx =
      (meta.duplicateStepX * Math.cos(rad) + meta.duplicateStepZ * Math.sin(rad)) * last.scale;
    const dz =
      (-meta.duplicateStepX * Math.sin(rad) + meta.duplicateStepZ * Math.cos(rad)) * last.scale;
    const pos = clampPropXZ(last.x + dx, last.z + dz);
    return {
      id: createPropUid(),
      propType,
      x: pos.x,
      z: pos.z,
      y: last.y,
      rotationDeg: last.rotationDeg,
      scale: last.scale,
      ...(isAutoDoorPropType(propType) ? { doorOpen: last.doorOpen ?? true } : {}),
    };
  }

  // Spread initial prop positions outward in a spiral so props never stack on top of actors at (0,0)
  const idx = existingProps.length;
  const angle = idx * 0.95 + (meta.category === "road" ? 0 : -Math.PI * 0.72);
  const ringDist =
    meta.category === "road" || meta.category === "bridge"
      ? 0
      : meta.category === "house" || meta.category === "shop"
        ? 3.8 + Math.floor(idx / 6) * 2.8
        : 2.6 + Math.floor(idx / 8) * 1.6;
  const baseZ = meta.category === "road" ? 0.2 : meta.category === "bridge" ? -0.4 : -Math.abs(Math.sin(angle)) * ringDist - 1.4;
  const baseX = meta.category === "road" || meta.category === "bridge" ? 0 : Math.cos(angle) * ringDist;
  const pos = clampPropXZ(baseX, baseZ);

  return {
    id: createPropUid(),
    propType,
    x: pos.x,
    z: pos.z,
    rotationDeg: 0,
    scale: meta.defaultScale,
    ...(isAutoDoorPropType(propType) ? { doorOpen: true } : {}),
  };
}

export function duplicateStory3DSceneProp(source: Story3DSceneProp): Story3DSceneProp {
  const meta = STORY3D_SCENE_PROP_CATALOG[source.propType];
  const rad = (source.rotationDeg * Math.PI) / 180;
  const dx =
    (meta.duplicateStepX * Math.cos(rad) + meta.duplicateStepZ * Math.sin(rad)) * source.scale;
  const dz =
    (-meta.duplicateStepX * Math.sin(rad) + meta.duplicateStepZ * Math.cos(rad)) * source.scale;
  const pos = clampPropXZ(source.x + dx, source.z + dz);
  return {
    id: createPropUid(),
    propType: source.propType,
    labelKm: source.labelKm,
    x: pos.x,
    z: pos.z,
    y: source.y,
    rotationDeg: source.rotationDeg,
    scale: source.scale,
    ...(isAutoDoorPropType(source.propType) && source.doorOpen === true ? { doorOpen: true } : {}),
  };
}

export function isScenePropLocked(prop: Pick<Story3DSceneProp, "locked"> | null | undefined): boolean {
  return Boolean(prop?.locked);
}

export function countLockedSceneProps(props: readonly Pick<Story3DSceneProp, "locked">[]): number {
  let count = 0;
  for (let i = 0; i < props.length; i += 1) {
    if (props[i]?.locked) count += 1;
  }
  return count;
}

/**
 * Safely applies a patch to a scene prop while protecting spatial transforms
 * (x, y, z, rotationDeg, scale) when the prop is locked unless explicitly unlocking.
 */
export function applyScenePropUpdateSafe(
  prop: Story3DSceneProp,
  patch: Partial<Omit<Story3DSceneProp, "id" | "propType">>
): { next: Story3DSceneProp; blockedByLock: boolean } {
  const unlocking = "locked" in patch && !patch.locked;
  const effectiveLocked = "locked" in patch ? Boolean(patch.locked) : Boolean(prop.locked);
  if (prop.locked && !unlocking) {
    const hasTransformChange =
      ("x" in patch && patch.x !== prop.x) ||
      ("y" in patch && patch.y !== prop.y) ||
      ("z" in patch && patch.z !== prop.z) ||
      ("rotationDeg" in patch && patch.rotationDeg !== prop.rotationDeg) ||
      ("scale" in patch && patch.scale !== prop.scale);
    const { x: _x, y: _y, z: _z, rotationDeg: _r, scale: _s, ...nonTransformPatch } = patch;
    const next: Story3DSceneProp = {
      ...prop,
      ...nonTransformPatch,
      ...(effectiveLocked ? { locked: true } : { locked: undefined }),
    };
    return { next, blockedByLock: hasTransformChange };
  }
  const next: Story3DSceneProp = {
    ...prop,
    ...patch,
    ...(effectiveLocked ? { locked: true } : { locked: undefined }),
  };
  if (!effectiveLocked) delete next.locked;
  return { next, blockedByLock: false };
}

/** Keeps locked props intact during bulk clear or scene blueprint replacement. */
export function filterLockedSceneProps(props: readonly Story3DSceneProp[]): Story3DSceneProp[] {
  return props.filter((p) => p.locked === true);
}

export function describeScenePropsPromptEn(props?: readonly Story3DSceneProp[]): string {
  if (!props || props.length === 0) return "";
  const counts = new Map<Story3DScenePropType, number>();
  const openShops = new Set<Story3DScenePropType>();
  const openHouses = new Set<Story3DScenePropType>();
  for (const p of props) {
    counts.set(p.propType, (counts.get(p.propType) ?? 0) + 1);
    if (isShopPropType(p.propType) && p.doorOpen === true) {
      openShops.add(p.propType);
    } else if (isHousePropType(p.propType) && p.doorOpen === true) {
      openHouses.add(p.propType);
    }
  }
  const items: string[] = [];
  counts.forEach((count, type) => {
    const baseDesc = STORY3D_SCENE_PROP_CATALOG[type]?.promptEn ?? type;
    const desc = openShops.has(type)
      ? `${baseDesc} with open door and friendly shopkeeper serving inside`
      : openHouses.has(type)
        ? `${baseDesc} with open front door revealing a cozy bed inside`
        : baseDesc;
    items.push(count > 1 ? `${count}x ${desc}` : desc);
  });
  return items.length > 0 ? `custom environment props: ${items.join(", ")}.` : "";
}

export interface CustomPropObstacleSpec {
  id: string;
  labelKm: string;
  kind: "house" | "stall" | "tree" | "bush" | "rock" | "prop";
  x: number;
  z: number;
  radius: number;
}

export type CustomPropSurfaceKind = "road" | "bridge" | "stair" | "veranda" | "floor" | "plant";

export interface CustomPropSurfaceHit {
  propId: string;
  propType: Story3DScenePropType;
  labelKm: string;
  groundY: number;
  surfaceKind?: CustomPropSurfaceKind;
}

interface PropBoxFootprint {
  halfX: number;
  halfZ: number;
  kind: CustomPropObstacleSpec["kind"];
  offsetX?: number;
  offsetZ?: number;
}

const SOLID_BOX_FOOTPRINTS: Partial<Record<Story3DScenePropType, PropBoxFootprint>> = {
  // Houses (for stilt/elevated houses with full staircases, front veranda & stairs remain outside the cabin box so actors can climb even when door is closed)
  house_khmer_stilt: { halfX: 1.18, halfZ: 0.72, offsetZ: -0.02, kind: "house" },
  house_khmer_roong_doeung: { halfX: 1.38, halfZ: 0.78, offsetZ: -0.08, kind: "house" },
  house_khmer_kantaing: { halfX: 1.42, halfZ: 0.8, offsetZ: -0.08, kind: "house" },
  house_angkor_stone: { halfX: 1.28, halfZ: 0.96, kind: "house" },
  house_cottage: { halfX: 1.18, halfZ: 0.94, kind: "house" },
  house_japanese: { halfX: 1.16, halfZ: 0.9, kind: "house" },
  house_chinese_courtyard: { halfX: 1.3, halfZ: 0.94, kind: "house" },
  house_modern: { halfX: 1.32, halfZ: 1.02, kind: "house" },
  house_luxury_villa: { halfX: 1.48, halfZ: 1.06, kind: "house" },
  house_townhouse: { halfX: 1.08, halfZ: 0.96, kind: "house" },
  house_glass_villa: { halfX: 1.32, halfZ: 0.96, kind: "house" },
  house_tropical_modern: { halfX: 1.38, halfZ: 0.8, offsetZ: -0.08, kind: "house" },
  house_duplex_loft: { halfX: 1.36, halfZ: 0.8, offsetZ: -0.08, kind: "house" },
  house_aframe_cabin: { halfX: 1.18, halfZ: 0.98, kind: "house" },
  // Shops (used when doorOpen is false/closed)
  shop_khmer_stall: { halfX: 1.08, halfZ: 0.72, kind: "stall" },
  shop_cafe: { halfX: 1.24, halfZ: 0.96, kind: "stall" },
  shop_bakery: { halfX: 1.24, halfZ: 0.96, kind: "stall" },
  shop_ramen: { halfX: 1.24, halfZ: 0.94, kind: "stall" },
  shop_grocery: { halfX: 1.28, halfZ: 0.96, kind: "stall" },
  shop_clothing: { halfX: 1.26, halfZ: 0.96, kind: "stall" },
  shop_pharmacy: { halfX: 1.24, halfZ: 0.96, kind: "stall" },
  shop_flower: { halfX: 1.24, halfZ: 0.96, kind: "stall" },
  shop_bookstore: { halfX: 1.24, halfZ: 0.96, kind: "stall" },
  shop_fruit_market: { halfX: 1.12, halfZ: 0.74, kind: "stall" },
  shop_juice_boba: { halfX: 1.12, halfZ: 0.76, kind: "stall" },
  shop_electronics: { halfX: 1.28, halfZ: 0.96, kind: "stall" },
  shop_hardware: { halfX: 1.24, halfZ: 0.92, kind: "stall" },
  shop_jewelry: { halfX: 1.26, halfZ: 0.96, kind: "stall" },
  shop_pet: { halfX: 1.24, halfZ: 0.96, kind: "stall" },
  shop_toy: { halfX: 1.26, halfZ: 0.96, kind: "stall" },
  // Fences (solid yard perimeter barriers)
  fence_khmer_wood: { halfX: 1.12, halfZ: 0.16, kind: "prop" },
  fence_bamboo: { halfX: 1.12, halfZ: 0.16, kind: "prop" },
  fence_brick_wall: { halfX: 1.22, halfZ: 0.2, kind: "prop" },
  fence_modern_iron: { halfX: 1.22, halfZ: 0.18, kind: "prop" },
  fence_hedge: { halfX: 1.18, halfZ: 0.34, kind: "bush" },
  fence_white_picket: { halfX: 1.14, halfZ: 0.15, kind: "prop" },
  // Hinged & sliding gates when closed
  gate_khmer_arch: { halfX: 1.34, halfZ: 0.28, kind: "prop" },
  gate_iron_pillar: { halfX: 1.32, halfZ: 0.26, kind: "prop" },
  gate_bamboo: { halfX: 1.28, halfZ: 0.24, kind: "prop" },
  gate_modern_slide: { halfX: 1.34, halfZ: 0.24, kind: "prop" },
  // Solid garden planter & edible plant beds/trellises
  plant_flower_bed: { halfX: 0.78, halfZ: 0.44, kind: "bush" },
  plant_watermelon: { halfX: 0.54, halfZ: 0.42, kind: "bush" },
  plant_cantaloupe: { halfX: 0.52, halfZ: 0.4, kind: "bush" },
  plant_pumpkin: { halfX: 0.56, halfZ: 0.42, kind: "bush" },
  plant_cucumber: { halfX: 0.52, halfZ: 0.32, kind: "bush" },
  plant_grape: { halfX: 0.56, halfZ: 0.36, kind: "bush" },
  plant_passionfruit: { halfX: 0.54, halfZ: 0.34, kind: "bush" },
  plant_corn: { halfX: 0.48, halfZ: 0.36, kind: "bush" },
  plant_winter_melon: { halfX: 0.52, halfZ: 0.34, kind: "bush" },
  // Edible vegetable beds & trellises
  veg_cabbage: { halfX: 0.5, halfZ: 0.36, kind: "bush" },
  veg_bok_choy: { halfX: 0.5, halfZ: 0.36, kind: "bush" },
  veg_morning_glory: { halfX: 0.5, halfZ: 0.36, kind: "bush" },
  veg_lettuce: { halfX: 0.5, halfZ: 0.36, kind: "bush" },
  veg_broccoli: { halfX: 0.5, halfZ: 0.36, kind: "bush" },
  veg_cauliflower: { halfX: 0.5, halfZ: 0.36, kind: "bush" },
  veg_carrot: { halfX: 0.5, halfZ: 0.36, kind: "bush" },
  veg_radish: { halfX: 0.5, halfZ: 0.36, kind: "bush" },
  veg_onion: { halfX: 0.48, halfZ: 0.34, kind: "bush" },
  veg_yardlong_bean: { halfX: 0.52, halfZ: 0.32, kind: "bush" },
  veg_bitter_melon: { halfX: 0.52, halfZ: 0.32, kind: "bush" },
  veg_sponge_gourd: { halfX: 0.52, halfZ: 0.32, kind: "bush" },
  veg_taro: { halfX: 0.52, halfZ: 0.38, kind: "bush" },
  // Kitchen furniture
  kitchen_stove: { halfX: 0.6, halfZ: 0.4, kind: "prop" },
  kitchen_bbq_grill: { halfX: 0.66, halfZ: 0.42, kind: "prop" },
  kitchen_table: { halfX: 0.82, halfZ: 0.46, kind: "prop" },
  kitchen_fridge: { halfX: 0.48, halfZ: 0.44, kind: "prop" },
  kitchen_sink: { halfX: 0.62, halfZ: 0.4, kind: "prop" },
  kitchen_dish_rack: { halfX: 0.42, halfZ: 0.28, kind: "prop" },
  kitchen_dining_table: { halfX: 1.02, halfZ: 0.88, kind: "prop" },
  kitchen_dining_chair: { halfX: 0.24, halfZ: 0.24, kind: "prop" },
  // Dining sets & standalone chairs
  dining_set_wood_khmer: { halfX: 0.92, halfZ: 0.52, kind: "prop" },
  dining_set_round_feast: { halfX: 0.78, halfZ: 0.78, kind: "prop" },
  dining_set_cafe_bistro: { halfX: 0.48, halfZ: 0.48, kind: "prop" },
  dining_set_low_mat: { halfX: 0.72, halfZ: 0.52, kind: "prop" },
  dining_chair_wood: { halfX: 0.24, halfZ: 0.24, kind: "prop" },
  dining_stool_round: { halfX: 0.22, halfZ: 0.22, kind: "prop" },
  // Modern electronics (smartphones, computers, TVs, tablets)
  phone_flagship_pro: { halfX: 0.22, halfZ: 0.22, kind: "prop" },
  phone_foldable_book: { halfX: 0.26, halfZ: 0.22, kind: "prop" },
  phone_flip_compact: { halfX: 0.2, halfZ: 0.2, kind: "prop" },
  phone_gaming_rgb: { halfX: 0.28, halfZ: 0.22, kind: "prop" },
  phone_budget_dual: { halfX: 0.22, halfZ: 0.22, kind: "prop" },
  phone_rugged_outdoor: { halfX: 0.24, halfZ: 0.22, kind: "prop" },
  phone_camera_ultra: { halfX: 0.24, halfZ: 0.22, kind: "prop" },
  phone_charging_dock: { halfX: 0.22, halfZ: 0.22, kind: "prop" },
  pc_desktop_office: { halfX: 0.72, halfZ: 0.42, kind: "prop" },
  pc_gaming_rgb: { halfX: 0.82, halfZ: 0.46, kind: "prop" },
  pc_all_in_one: { halfX: 0.62, halfZ: 0.36, kind: "prop" },
  pc_ultrawide_studio: { halfX: 0.82, halfZ: 0.44, kind: "prop" },
  pc_laptop_ultrabook: { halfX: 0.42, halfZ: 0.32, kind: "prop" },
  pc_laptop_gaming: { halfX: 0.46, halfZ: 0.34, kind: "prop" },
  pc_workstation_dual: { halfX: 0.86, halfZ: 0.46, kind: "prop" },
  pc_mini_server: { halfX: 0.54, halfZ: 0.34, kind: "prop" },
  tv_smart_oled_wall: { halfX: 0.84, halfZ: 0.36, kind: "prop" },
  tv_4k_stand_modern: { halfX: 0.96, halfZ: 0.38, kind: "prop" },
  tv_curved_cinema: { halfX: 0.92, halfZ: 0.38, kind: "prop" },
  tv_home_theater: { halfX: 1.24, halfZ: 0.42, kind: "prop" },
  tv_outdoor_led_billboard: { halfX: 1.28, halfZ: 0.56, kind: "prop" },
  tv_easel_frame: { halfX: 0.76, halfZ: 0.42, kind: "prop" },
  tv_retro_crt: { halfX: 0.46, halfZ: 0.36, kind: "prop" },
  tv_portable_rolling: { halfX: 0.62, halfZ: 0.4, kind: "prop" },
  tablet_pro_stylus: { halfX: 0.32, halfZ: 0.24, kind: "prop" },
  tablet_keyboard_folio: { halfX: 0.34, halfZ: 0.26, kind: "prop" },
  tablet_drawing_pen: { halfX: 0.42, halfZ: 0.3, kind: "prop" },
  tablet_kids_rugged: { halfX: 0.34, halfZ: 0.24, kind: "prop" },
  tablet_mini_reader: { halfX: 0.28, halfZ: 0.22, kind: "prop" },
  tablet_pos_kiosk: { halfX: 0.36, halfZ: 0.28, kind: "prop" },
  tablet_foldable_wide: { halfX: 0.42, halfZ: 0.26, kind: "prop" },
  tablet_wall_smarthome: { halfX: 0.32, halfZ: 0.28, kind: "prop" },
  weapon_pistol_9mm: { halfX: 0.32, halfZ: 0.32, kind: "prop" },
  weapon_revolver_gold: { halfX: 0.34, halfZ: 0.34, kind: "prop" },
  weapon_assault_rifle: { halfX: 0.56, halfZ: 0.34, kind: "prop" },
  weapon_sniper_scope: { halfX: 0.68, halfZ: 0.34, kind: "prop" },
  weapon_shotgun_pump: { halfX: 0.54, halfZ: 0.32, kind: "prop" },
  weapon_smg_compact: { halfX: 0.44, halfZ: 0.32, kind: "prop" },
  weapon_rocket_rpg: { halfX: 0.6, halfZ: 0.34, kind: "prop" },
  weapon_minigun_stand: { halfX: 0.58, halfZ: 0.54, kind: "prop" },
  weapon_bow_compound: { halfX: 0.46, halfZ: 0.38, kind: "prop" },
  weapon_katana_sword: { halfX: 0.56, halfZ: 0.3, kind: "prop" },
  weapon_khmer_sword_shield: { halfX: 0.52, halfZ: 0.34, kind: "prop" },
  weapon_grenade_plasma_rack: { halfX: 0.44, halfZ: 0.34, kind: "prop" },
  fire_campfire: { halfX: 0.62, halfZ: 0.62, kind: "prop" },
  fire_bonfire_giant: { halfX: 0.92, halfZ: 0.92, kind: "prop" },
  fire_torch_bamboo: { halfX: 0.28, halfZ: 0.28, kind: "prop" },
  fire_brazier_khmer: { halfX: 0.48, halfZ: 0.48, kind: "prop" },
  fire_candle_cluster: { halfX: 0.28, halfZ: 0.28, kind: "prop" },
  fire_oil_lantern: { halfX: 0.28, halfZ: 0.28, kind: "prop" },
  fire_house_blaze: { halfX: 1.15, halfZ: 1.0, kind: "prop" },
  fire_forest_wildfire: { halfX: 1.1, halfZ: 0.95, kind: "prop" },
  fire_barrel_drum: { halfX: 0.42, halfZ: 0.42, kind: "prop" },
  fire_lava_fissure: { halfX: 0.85, halfZ: 0.82, kind: "prop" },
  fire_gas_flamethrower: { halfX: 0.44, halfZ: 0.44, kind: "prop" },
  fire_magic_blue: { halfX: 0.52, halfZ: 0.52, kind: "prop" },
  water_pond_lotus: { halfX: 1.05, halfZ: 1.05, kind: "prop" },
  water_fountain_tier: { halfX: 0.96, halfZ: 0.96, kind: "prop" },
  water_waterfall_cliff: { halfX: 1.08, halfZ: 0.92, kind: "prop" },
  water_river_stream: { halfX: 1.28, halfZ: 0.52, kind: "prop" },
  water_rain_cloud: { halfX: 0.72, halfZ: 0.72, kind: "prop" },
  water_rain_heavy_storm: { halfX: 0.95, halfZ: 0.92, kind: "prop" },
  water_sprinkler_lawn: { halfX: 0.34, halfZ: 0.34, kind: "prop" },
  water_drip_irrigation: { halfX: 0.88, halfZ: 0.48, kind: "prop" },
  water_watering_can: { halfX: 0.62, halfZ: 0.5, kind: "prop" },
  water_well_bucket: { halfX: 0.72, halfZ: 0.72, kind: "prop" },
  water_pump_hand: { halfX: 0.48, halfZ: 0.48, kind: "prop" },
  water_spray_mist_arch: { halfX: 1.02, halfZ: 0.32, kind: "prop" },
  farm_plough_ox: { halfX: 0.94, halfZ: 0.48, kind: "prop" },
  farm_hoe_shovel: { halfX: 0.72, halfZ: 0.44, kind: "prop" },
  farm_sickle_rice_sheaf: { halfX: 0.72, halfZ: 0.72, kind: "prop" },
  farm_wheelbarrow_harvest: { halfX: 0.82, halfZ: 0.46, kind: "prop" },
  farm_power_tiller: { halfX: 1.18, halfZ: 0.56, kind: "prop" },
  farm_water_wheel_noria: { halfX: 1.08, halfZ: 0.46, kind: "prop" },
  farm_sprinkler_boom: { halfX: 1.08, halfZ: 0.52, kind: "prop" },
  farm_backpack_sprayer: { halfX: 0.86, halfZ: 0.42, kind: "prop" },
  farm_water_tank_solar: { halfX: 0.98, halfZ: 0.64, kind: "prop" },
  farm_rice_thresher: { halfX: 1.02, halfZ: 0.52, kind: "prop" },
  farm_irrigation_pump_motor: { halfX: 1.08, halfZ: 0.48, kind: "prop" },
  farm_paddy_bed_sprouts: { halfX: 1.04, halfZ: 0.64, kind: "prop" },
  build_concrete_mixer: { halfX: 0.88, halfZ: 0.56, kind: "prop" },
  build_excavator_mini: { halfX: 1.18, halfZ: 0.62, kind: "prop" },
  build_table_saw: { halfX: 0.72, halfZ: 0.58, kind: "prop" },
  build_hammer_toolbox: { halfX: 0.8, halfZ: 0.48, kind: "prop" },
  build_drill_driver: { halfX: 0.68, halfZ: 0.46, kind: "prop" },
  build_welder_station: { halfX: 0.86, halfZ: 0.46, kind: "prop" },
  build_scaffolding_tower: { halfX: 1.06, halfZ: 0.56, kind: "prop" },
  build_wheelbarrow_brick: { halfX: 0.82, halfZ: 0.46, kind: "prop" },
  build_brick_wall_trowel: { halfX: 0.88, halfZ: 0.48, kind: "prop" },
  build_ladder_paint_roller: { halfX: 0.94, halfZ: 0.52, kind: "prop" },
  build_generator_light: { halfX: 0.84, halfZ: 0.48, kind: "prop" },
  build_pile_wood_rebar: { halfX: 0.88, halfZ: 0.62, kind: "prop" },
  build_tower_crane: { halfX: 0.84, halfZ: 0.84, kind: "prop" },
  build_road_roller: { halfX: 1.12, halfZ: 0.66, kind: "prop" },
  build_jackhammer_station: { halfX: 0.82, halfZ: 0.56, kind: "prop" },
  build_safety_barricade: { halfX: 1.08, halfZ: 0.42, kind: "prop" },
  build_roof_truss_frame: { halfX: 0.96, halfZ: 0.62, kind: "prop" },
  build_tile_cutter_bench: { halfX: 0.72, halfZ: 0.46, kind: "prop" },
  build_site_office_cabin: { halfX: 0.82, halfZ: 0.48, kind: "prop" },
  build_concrete_pillar_form: { halfX: 0.68, halfZ: 0.68, kind: "prop" },
  pet_dog_golden: { halfX: 0.62, halfZ: 0.56, kind: "prop" },
  pet_dog_puppy: { halfX: 0.48, halfZ: 0.44, kind: "prop" },
  pet_cat_orange: { halfX: 0.5, halfZ: 0.46, kind: "prop" },
  pet_cat_white_kitten: { halfX: 0.48, halfZ: 0.44, kind: "prop" },
  pet_rabbit_floppy: { halfX: 0.44, halfZ: 0.42, kind: "prop" },
  pet_chicken_rooster: { halfX: 0.42, halfZ: 0.42, kind: "prop" },
  pet_hen_chicks: { halfX: 0.58, halfZ: 0.58, kind: "prop" },
  pet_duck_family: { halfX: 0.6, halfZ: 0.6, kind: "prop" },
  pet_pig_pink: { halfX: 0.64, halfZ: 0.56, kind: "prop" },
  pet_cow_khmer: { halfX: 0.72, halfZ: 0.86, kind: "prop" },
  pet_buffalo_water: { halfX: 0.78, halfZ: 0.9, kind: "prop" },
  pet_goat_white: { halfX: 0.52, halfZ: 0.6, kind: "prop" },
  pet_sheep_fluffy: { halfX: 0.54, halfZ: 0.62, kind: "prop" },
  pet_horse_pony: { halfX: 0.62, halfZ: 0.78, kind: "prop" },
  pet_parrot_macaw: { halfX: 0.42, halfZ: 0.42, kind: "prop" },
  pet_goldfish_bowl: { halfX: 0.46, halfZ: 0.46, kind: "prop" },
  khmer_music_roneat_ek: { halfX: 0.72, halfZ: 0.38, kind: "prop" },
  khmer_music_roneat_thung: { halfX: 0.78, halfZ: 0.4, kind: "prop" },
  khmer_music_roneat_dek: { halfX: 0.68, halfZ: 0.38, kind: "prop" },
  khmer_music_kong_vong_thom: { halfX: 0.76, halfZ: 0.76, kind: "prop" },
  khmer_music_kong_vong_touch: { halfX: 0.62, halfZ: 0.62, kind: "prop" },
  khmer_music_kong_chhmol: { halfX: 0.74, halfZ: 0.36, kind: "prop" },
  khmer_music_takhe: { halfX: 0.82, halfZ: 0.36, kind: "prop" },
  khmer_music_chapei: { halfX: 0.46, halfZ: 0.42, kind: "prop" },
  khmer_music_tro_ou: { halfX: 0.4, halfZ: 0.4, kind: "prop" },
  khmer_music_tro_sau: { halfX: 0.4, halfZ: 0.4, kind: "prop" },
  khmer_music_tro_khmer: { halfX: 0.42, halfZ: 0.42, kind: "prop" },
  khmer_music_khim: { halfX: 0.62, halfZ: 0.42, kind: "prop" },
  khmer_music_khloy: { halfX: 0.38, halfZ: 0.38, kind: "prop" },
  khmer_music_sralai: { halfX: 0.38, halfZ: 0.38, kind: "prop" },
  khmer_music_pey_pok: { halfX: 0.4, halfZ: 0.4, kind: "prop" },
  khmer_music_snao: { halfX: 0.46, halfZ: 0.38, kind: "prop" },
  khmer_music_skor_thom: { halfX: 0.7, halfZ: 0.48, kind: "prop" },
  khmer_music_sampho: { halfX: 0.56, halfZ: 0.38, kind: "prop" },
  khmer_music_skor_dai: { halfX: 0.54, halfZ: 0.4, kind: "prop" },
  khmer_music_chhing_krap: { halfX: 0.48, halfZ: 0.38, kind: "prop" },
  khmer_music_skor_reang: { halfX: 0.66, halfZ: 0.38, kind: "prop" },
  khmer_music_skor_dai_arak: { halfX: 0.38, halfZ: 0.38, kind: "prop" },
  khmer_music_chhing_meas: { halfX: 0.4, halfZ: 0.36, kind: "prop" },
  khmer_music_skor_yike: { halfX: 0.64, halfZ: 0.4, kind: "prop" },
  khmer_music_krap_thom: { halfX: 0.38, halfZ: 0.36, kind: "prop" },
  khmer_music_pin_angkor: { halfX: 0.6, halfZ: 0.38, kind: "prop" },
  khmer_music_chapey_touch: { halfX: 0.4, halfZ: 0.38, kind: "prop" },
  khmer_music_kong_skor: { halfX: 0.66, halfZ: 0.38, kind: "prop" },
  khmer_music_pey_prabauh: { halfX: 0.36, halfZ: 0.36, kind: "prop" },
  khmer_music_skor_chhayam: { halfX: 0.68, halfZ: 0.4, kind: "prop" },
};

interface GateInteriorSpec {
  openWalls: readonly LocalWallRect[];
  hasDoor: boolean;
}

/**
 * Single source of truth for walk-through house entrance gates & archways.
 * Pillars remain solid while the center archway stays wide open for actors to walk through.
 */
export const GATE_INTERIOR_SPECS: Partial<Record<Story3DScenePropType, GateInteriorSpec>> = {
  gate_khmer_arch: {
    hasDoor: true,
    openWalls: [
      { minX: -1.36, maxX: -0.78, minZ: -0.34, maxZ: 0.34 },
      { minX: 0.78, maxX: 1.36, minZ: -0.34, maxZ: 0.34 },
    ],
  },
  gate_iron_pillar: {
    hasDoor: true,
    openWalls: [
      { minX: -1.34, maxX: -0.78, minZ: -0.3, maxZ: 0.3 },
      { minX: 0.78, maxX: 1.34, minZ: -0.3, maxZ: 0.3 },
    ],
  },
  gate_garden_arch: {
    hasDoor: false,
    openWalls: [
      { minX: -1.16, maxX: -0.78, minZ: -0.32, maxZ: 0.32 },
      { minX: 0.78, maxX: 1.16, minZ: -0.32, maxZ: 0.32 },
    ],
  },
  gate_japanese_torii: {
    hasDoor: false,
    openWalls: [
      { minX: -1.24, maxX: -0.82, minZ: -0.26, maxZ: 0.26 },
      { minX: 0.82, maxX: 1.24, minZ: -0.26, maxZ: 0.26 },
    ],
  },
  gate_bamboo: {
    hasDoor: true,
    openWalls: [
      { minX: -1.28, maxX: -0.78, minZ: -0.26, maxZ: 0.26 },
      { minX: 0.78, maxX: 1.28, minZ: -0.26, maxZ: 0.26 },
    ],
  },
  gate_modern_slide: {
    hasDoor: true,
    openWalls: [
      { minX: -1.36, maxX: -0.8, minZ: -0.26, maxZ: 0.26 },
      { minX: 0.8, maxX: 1.36, minZ: -0.26, maxZ: 0.26 },
    ],
  },
};

interface LocalWallRect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

interface ShopInteriorSpec {
  floorY: number;
  floorMinX: number;
  floorMaxX: number;
  floorMinZ: number;
  floorMaxZ: number;
  /** Solid wall & counter segments active when doorOpen === true */
  openWalls: readonly LocalWallRect[];
  /** Clear front doorway X span where actors walk smoothly in/out */
  doorMinX: number;
  doorMaxX: number;
}

/**
 * Single source of truth for hollow walk-in shop interiors so collision walls,
 * doorway gaps, counters, and interior floor heights match the 3D meshes precisely.
 */
export const SHOP_INTERIOR_SPECS: Partial<Record<Story3DScenePropType, ShopInteriorSpec>> = {
  shop_khmer_stall: {
    floorY: 0,
    floorMinX: -1.04,
    floorMaxX: 1.04,
    floorMinZ: 0.08,
    floorMaxZ: 0.8,
    doorMinX: -0.92,
    doorMaxX: 0.92,
    openWalls: [
      // Counter + vendor zone stays solid so customers stand naturally at the counter
      { minX: -1.02, maxX: 1.02, minZ: -0.68, maxZ: 0.16 },
      // Timber side posts
      { minX: -1.06, maxX: -0.9, minZ: 0.45, maxZ: 0.66 },
      { minX: 0.9, maxX: 1.06, minZ: 0.45, maxZ: 0.66 },
    ],
  },
  shop_cafe: {
    floorY: 0.16,
    floorMinX: -1.16,
    floorMaxX: 1.16,
    floorMinZ: -0.84,
    floorMaxZ: 1.02,
    doorMinX: -0.98,
    doorMaxX: 0.04,
    openWalls: [
      // Back wall + barista counter zone
      { minX: -1.24, maxX: 1.24, minZ: -0.96, maxZ: -0.2 },
      // Left exterior wall
      { minX: -1.24, maxX: -1.04, minZ: -0.96, maxZ: 0.88 },
      // Right exterior wall
      { minX: 1.04, maxX: 1.24, minZ: -0.96, maxZ: 0.88 },
      // Front right display window wall (leaves doorway -0.98..+0.04 wide open!)
      { minX: 0.04, maxX: 1.24, minZ: 0.72, maxZ: 0.92 },
    ],
  },
  shop_bakery: {
    floorY: 0.16,
    floorMinX: -1.16,
    floorMaxX: 1.16,
    floorMinZ: -0.84,
    floorMaxZ: 1.02,
    doorMinX: -0.04,
    doorMaxX: 0.98,
    openWalls: [
      // Back wall + baker counter zone
      { minX: -1.24, maxX: 1.24, minZ: -0.96, maxZ: -0.2 },
      // Left exterior wall
      { minX: -1.24, maxX: -1.04, minZ: -0.96, maxZ: 0.88 },
      // Right exterior wall
      { minX: 1.04, maxX: 1.24, minZ: -0.96, maxZ: 0.88 },
      // Front left pastry display window wall (leaves doorway -0.04..+0.98 wide open!)
      { minX: -1.24, maxX: -0.04, minZ: 0.72, maxZ: 0.92 },
    ],
  },
  shop_ramen: {
    floorY: 0.16,
    floorMinX: -1.16,
    floorMaxX: 1.16,
    floorMinZ: -0.82,
    floorMaxZ: 1.02,
    doorMinX: -0.78,
    doorMaxX: 0.78,
    openWalls: [
      // Back wall + chef counter zone
      { minX: -1.24, maxX: 1.24, minZ: -0.94, maxZ: -0.2 },
      // Left exterior wall
      { minX: -1.24, maxX: -1.04, minZ: -0.94, maxZ: 0.86 },
      // Right exterior wall
      { minX: 1.04, maxX: 1.24, minZ: -0.94, maxZ: 0.86 },
      // Narrow front wall jambs leaving wide center shoji doorway (-0.78..+0.78) open!
      { minX: -1.24, maxX: -0.78, minZ: 0.7, maxZ: 0.88 },
      { minX: 0.78, maxX: 1.24, minZ: 0.7, maxZ: 0.88 },
    ],
  },
  shop_grocery: {
    floorY: 0.16,
    floorMinX: -1.2,
    floorMaxX: 1.2,
    floorMinZ: -0.84,
    floorMaxZ: 1.02,
    doorMinX: -0.78,
    doorMaxX: 0.78,
    openWalls: [
      { minX: -1.28, maxX: 1.28, minZ: -0.96, maxZ: -0.2 },
      { minX: -1.28, maxX: -1.06, minZ: -0.96, maxZ: 0.88 },
      { minX: 1.06, maxX: 1.28, minZ: -0.96, maxZ: 0.88 },
      { minX: -1.28, maxX: -0.78, minZ: 0.72, maxZ: 0.9 },
      { minX: 0.78, maxX: 1.28, minZ: 0.72, maxZ: 0.9 },
    ],
  },
  shop_clothing: {
    floorY: 0.16,
    floorMinX: -1.18,
    floorMaxX: 1.18,
    floorMinZ: -0.84,
    floorMaxZ: 1.02,
    doorMinX: -0.74,
    doorMaxX: 0.74,
    openWalls: [
      { minX: -1.26, maxX: 1.26, minZ: -0.96, maxZ: -0.2 },
      { minX: -1.26, maxX: -1.04, minZ: -0.96, maxZ: 0.88 },
      { minX: 1.04, maxX: 1.26, minZ: -0.96, maxZ: 0.88 },
      { minX: -1.26, maxX: -0.74, minZ: 0.72, maxZ: 0.9 },
      { minX: 0.74, maxX: 1.26, minZ: 0.72, maxZ: 0.9 },
    ],
  },
  shop_pharmacy: {
    floorY: 0.16,
    floorMinX: -1.16,
    floorMaxX: 1.16,
    floorMinZ: -0.84,
    floorMaxZ: 1.02,
    doorMinX: -0.74,
    doorMaxX: 0.74,
    openWalls: [
      { minX: -1.24, maxX: 1.24, minZ: -0.96, maxZ: -0.2 },
      { minX: -1.24, maxX: -1.04, minZ: -0.96, maxZ: 0.88 },
      { minX: 1.04, maxX: 1.24, minZ: -0.96, maxZ: 0.88 },
      { minX: -1.24, maxX: -0.74, minZ: 0.72, maxZ: 0.9 },
      { minX: 0.74, maxX: 1.24, minZ: 0.72, maxZ: 0.9 },
    ],
  },
  shop_flower: {
    floorY: 0.16,
    floorMinX: -1.16,
    floorMaxX: 1.16,
    floorMinZ: -0.84,
    floorMaxZ: 1.02,
    doorMinX: -0.98,
    doorMaxX: 0.04,
    openWalls: [
      { minX: -1.24, maxX: 1.24, minZ: -0.96, maxZ: -0.2 },
      { minX: -1.24, maxX: -1.04, minZ: -0.96, maxZ: 0.88 },
      { minX: 1.04, maxX: 1.24, minZ: -0.96, maxZ: 0.88 },
      { minX: 0.04, maxX: 1.24, minZ: 0.72, maxZ: 0.92 },
    ],
  },
  shop_bookstore: {
    floorY: 0.16,
    floorMinX: -1.16,
    floorMaxX: 1.16,
    floorMinZ: -0.84,
    floorMaxZ: 1.02,
    doorMinX: -0.04,
    doorMaxX: 0.98,
    openWalls: [
      { minX: -1.24, maxX: 1.24, minZ: -0.96, maxZ: -0.2 },
      { minX: -1.24, maxX: -1.04, minZ: -0.96, maxZ: 0.88 },
      { minX: 1.04, maxX: 1.24, minZ: -0.96, maxZ: 0.88 },
      { minX: -1.24, maxX: -0.04, minZ: 0.72, maxZ: 0.92 },
    ],
  },
  shop_fruit_market: {
    floorY: 0,
    floorMinX: -1.08,
    floorMaxX: 1.08,
    floorMinZ: 0.08,
    floorMaxZ: 0.82,
    doorMinX: -0.94,
    doorMaxX: 0.94,
    openWalls: [
      { minX: -1.06, maxX: 1.06, minZ: -0.68, maxZ: 0.16 },
      { minX: -1.1, maxX: -0.94, minZ: 0.45, maxZ: 0.66 },
      { minX: 0.94, maxX: 1.1, minZ: 0.45, maxZ: 0.66 },
    ],
  },
  shop_juice_boba: {
    floorY: 0,
    floorMinX: -1.08,
    floorMaxX: 1.08,
    floorMinZ: 0.08,
    floorMaxZ: 0.82,
    doorMinX: -0.94,
    doorMaxX: 0.94,
    openWalls: [
      { minX: -1.06, maxX: 1.06, minZ: -0.68, maxZ: 0.16 },
      { minX: -1.1, maxX: -0.94, minZ: 0.45, maxZ: 0.66 },
      { minX: 0.94, maxX: 1.1, minZ: 0.45, maxZ: 0.66 },
    ],
  },
  shop_electronics: {
    floorY: 0.16,
    floorMinX: -1.2,
    floorMaxX: 1.2,
    floorMinZ: -0.84,
    floorMaxZ: 1.02,
    doorMinX: -0.78,
    doorMaxX: 0.78,
    openWalls: [
      { minX: -1.28, maxX: 1.28, minZ: -0.96, maxZ: -0.2 },
      { minX: -1.28, maxX: -1.06, minZ: -0.96, maxZ: 0.88 },
      { minX: 1.06, maxX: 1.28, minZ: -0.96, maxZ: 0.88 },
      { minX: -1.28, maxX: -0.78, minZ: 0.72, maxZ: 0.9 },
      { minX: 0.78, maxX: 1.28, minZ: 0.72, maxZ: 0.9 },
    ],
  },
  shop_hardware: {
    floorY: 0.12,
    floorMinX: -1.16,
    floorMaxX: 1.16,
    floorMinZ: 0.04,
    floorMaxZ: 0.96,
    doorMinX: -0.94,
    doorMaxX: 0.94,
    openWalls: [
      { minX: -1.22, maxX: 1.22, minZ: -0.88, maxZ: -0.14 },
      { minX: -1.22, maxX: -1.02, minZ: -0.88, maxZ: 0.82 },
      { minX: 1.02, maxX: 1.22, minZ: -0.88, maxZ: 0.82 },
    ],
  },
  shop_jewelry: {
    floorY: 0.16,
    floorMinX: -1.18,
    floorMaxX: 1.18,
    floorMinZ: -0.84,
    floorMaxZ: 1.02,
    doorMinX: -0.74,
    doorMaxX: 0.74,
    openWalls: [
      { minX: -1.26, maxX: 1.26, minZ: -0.96, maxZ: -0.2 },
      { minX: -1.26, maxX: -1.04, minZ: -0.96, maxZ: 0.88 },
      { minX: 1.04, maxX: 1.26, minZ: -0.96, maxZ: 0.88 },
      { minX: -1.26, maxX: -0.74, minZ: 0.72, maxZ: 0.9 },
      { minX: 0.74, maxX: 1.26, minZ: 0.72, maxZ: 0.9 },
    ],
  },
  shop_pet: {
    floorY: 0.16,
    floorMinX: -1.16,
    floorMaxX: 1.16,
    floorMinZ: -0.84,
    floorMaxZ: 1.02,
    doorMinX: -0.98,
    doorMaxX: 0.04,
    openWalls: [
      { minX: -1.24, maxX: 1.24, minZ: -0.96, maxZ: -0.2 },
      { minX: -1.24, maxX: -1.04, minZ: -0.96, maxZ: 0.88 },
      { minX: 1.04, maxX: 1.24, minZ: -0.96, maxZ: 0.88 },
      { minX: 0.04, maxX: 1.24, minZ: 0.72, maxZ: 0.92 },
    ],
  },
  shop_toy: {
    floorY: 0.16,
    floorMinX: -1.18,
    floorMaxX: 1.18,
    floorMinZ: -0.84,
    floorMaxZ: 1.02,
    doorMinX: -0.74,
    doorMaxX: 0.74,
    openWalls: [
      { minX: -1.26, maxX: 1.26, minZ: -0.96, maxZ: -0.2 },
      { minX: -1.26, maxX: -1.04, minZ: -0.96, maxZ: 0.88 },
      { minX: 1.04, maxX: 1.26, minZ: -0.96, maxZ: 0.88 },
      { minX: -1.26, maxX: -0.74, minZ: 0.72, maxZ: 0.9 },
      { minX: 0.74, maxX: 1.26, minZ: 0.72, maxZ: 0.9 },
    ],
  },
};

export interface ShopInteractionTarget {
  id: string;
  propType: Story3DScenePropType;
  labelKm: string;
  isOpen: boolean;
  /** World point just outside the open doorway */
  doorOutsideX: number;
  doorOutsideZ: number;
  /** World point inside the shop in front of the vendor counter */
  counterX: number;
  counterZ: number;
  /** Yaw facing from the customer toward the vendor inside */
  counterFaceYaw: number;
  /** World point where a character stands to sell / tend the shop */
  sellerX?: number;
  sellerZ?: number;
  /** Yaw facing outward from the shop toward approaching buyers */
  sellerFaceYaw?: number;
  itemNameKm?: string;
  buyLinesKm?: readonly string[];
  sellLinesKm?: readonly string[];
}

export interface HouseStairSpec {
  /** Local X center of the staircase */
  centerX: number;
  /** Half-width of the staircase treads */
  halfWidth: number;
  /** Local Z at the foot of the stairs (ground level, Y = 0) */
  bottomZ: number;
  /** Local Z at the top edge of the stairs meeting the veranda/porch (Y = topY) */
  topZ: number;
  /** Elevation at the top of the stairs */
  topY: number;
  /** Ground-level approach Z just outside the bottom step */
  approachZ: number;
  /** Landing position on the veranda/porch at the top of the stairs */
  landingX: number;
  landingZ: number;
  /** Threshold position right in front of the open doorway */
  doorThresholdX: number;
  doorThresholdZ: number;
  /** True for full staircases (e.g. stilt house); false for low porch steps */
  isFullStaircase: boolean;
}

export interface HouseVerandaSpec {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  floorY: number;
}

export interface HouseInteriorSpec {
  floorY: number;
  floorMinX: number;
  floorMaxX: number;
  floorMinZ: number;
  floorMaxZ: number;
  openWalls: readonly LocalWallRect[];
  doorMinX: number;
  doorMaxX: number;
  doorOutsideZ: number;
  bedLocalX: number;
  bedLocalZ: number;
  veranda?: HouseVerandaSpec;
  stair?: HouseStairSpec;
}

/**
 * Single source of truth for hollow walk-in house interiors (bedroom + articulated doorway + stairs/veranda).
 * Door openings, stairs, and floor elevations match all 4 house builders in buildStory3DSceneProps.ts.
 */
export const HOUSE_INTERIOR_SPECS: Partial<Record<Story3DScenePropType, HouseInteriorSpec>> = {
  house_khmer_stilt: {
    floorY: 1.09,
    floorMinX: -1.04,
    floorMaxX: 1.04,
    floorMinZ: -0.62,
    floorMaxZ: 0.72,
    doorMinX: 0.24,
    doorMaxX: 0.8,
    doorOutsideZ: 2.28,
    bedLocalX: -0.35,
    bedLocalZ: -0.04,
    veranda: {
      minX: -1.2,
      maxX: 1.2,
      minZ: 0.64,
      maxZ: 1.2,
      floorY: 1.12,
    },
    stair: {
      centerX: 0.8,
      halfWidth: 0.28,
      bottomZ: 2.02,
      topZ: 1.195,
      topY: 1.12,
      approachZ: 2.28,
      landingX: 0.8,
      landingZ: 0.96,
      doorThresholdX: 0.52,
      doorThresholdZ: 0.92,
      isFullStaircase: true,
    },
    openWalls: [
      { minX: -1.14, maxX: 1.14, minZ: -0.74, maxZ: -0.52 },
      { minX: -1.14, maxX: -0.92, minZ: -0.74, maxZ: 0.74 },
      { minX: 0.92, maxX: 1.14, minZ: -0.74, maxZ: 0.74 },
      { minX: -1.14, maxX: 0.24, minZ: 0.54, maxZ: 0.74 },
      { minX: 0.8, maxX: 1.14, minZ: 0.54, maxZ: 0.74 },
    ],
  },
  house_cottage: {
    floorY: 0.22,
    floorMinX: -1.02,
    floorMaxX: 1.02,
    floorMinZ: -0.76,
    floorMaxZ: 0.82,
    doorMinX: -0.76,
    doorMaxX: -0.14,
    doorOutsideZ: 1.56,
    bedLocalX: 0.36,
    bedLocalZ: -0.12,
    stair: {
      centerX: -0.45,
      halfWidth: 0.34,
      bottomZ: 1.24,
      topZ: 0.82,
      topY: 0.22,
      approachZ: 1.56,
      landingX: -0.45,
      landingZ: 0.86,
      doorThresholdX: -0.45,
      doorThresholdZ: 0.82,
      isFullStaircase: false,
    },
    openWalls: [
      { minX: -1.1, maxX: 1.1, minZ: -0.86, maxZ: -0.62 },
      { minX: -1.1, maxX: -0.9, minZ: -0.86, maxZ: 0.84 },
      { minX: 0.9, maxX: 1.1, minZ: -0.86, maxZ: 0.84 },
      { minX: -1.1, maxX: -0.76, minZ: 0.68, maxZ: 0.86 },
      { minX: -0.14, maxX: 1.1, minZ: 0.68, maxZ: 0.86 },
    ],
  },
  house_modern: {
    floorY: 0.16,
    floorMinX: -1.18,
    floorMaxX: 0.92,
    floorMinZ: -0.76,
    floorMaxZ: 0.82,
    doorMinX: -1.1,
    doorMaxX: -0.54,
    doorOutsideZ: 1.58,
    bedLocalX: 0.22,
    bedLocalZ: -0.12,
    stair: {
      centerX: -0.82,
      halfWidth: 0.32,
      bottomZ: 1.26,
      topZ: 0.82,
      topY: 0.16,
      approachZ: 1.58,
      landingX: -0.82,
      landingZ: 0.86,
      doorThresholdX: -0.82,
      doorThresholdZ: 0.82,
      isFullStaircase: false,
    },
    openWalls: [
      { minX: -1.26, maxX: 0.98, minZ: -0.84, maxZ: -0.6 },
      { minX: -1.26, maxX: -1.08, minZ: -0.84, maxZ: 0.84 },
      { minX: 0.78, maxX: 0.98, minZ: -0.84, maxZ: 0.84 },
      { minX: -0.54, maxX: 0.98, minZ: 0.66, maxZ: 0.86 },
    ],
  },
  house_japanese: {
    floorY: 0.2,
    floorMinX: -1.0,
    floorMaxX: 1.0,
    floorMinZ: -0.72,
    floorMaxZ: 0.8,
    doorMinX: -0.48,
    doorMaxX: 0.48,
    doorOutsideZ: 1.54,
    bedLocalX: 0,
    bedLocalZ: -0.14,
    stair: {
      centerX: 0,
      halfWidth: 0.48,
      bottomZ: 1.2,
      topZ: 0.8,
      topY: 0.2,
      approachZ: 1.54,
      landingX: 0,
      landingZ: 0.84,
      doorThresholdX: 0,
      doorThresholdZ: 0.8,
      isFullStaircase: false,
    },
    openWalls: [
      { minX: -1.08, maxX: 1.08, minZ: -0.82, maxZ: -0.58 },
      { minX: -1.08, maxX: -0.88, minZ: -0.82, maxZ: 0.82 },
      { minX: 0.88, maxX: 1.08, minZ: -0.82, maxZ: 0.82 },
      { minX: -1.08, maxX: -0.48, minZ: 0.64, maxZ: 0.84 },
      { minX: 0.48, maxX: 1.08, minZ: 0.64, maxZ: 0.84 },
    ],
  },
  house_khmer_roong_doeung: {
    floorY: 1.08,
    floorMinX: -1.24,
    floorMaxX: 1.24,
    floorMinZ: -0.68,
    floorMaxZ: 0.66,
    doorMinX: -0.42,
    doorMaxX: 0.42,
    doorOutsideZ: 2.34,
    bedLocalX: -0.52,
    bedLocalZ: -0.12,
    veranda: {
      minX: -1.42,
      maxX: 1.42,
      minZ: 0.58,
      maxZ: 1.22,
      floorY: 1.08,
    },
    stair: {
      centerX: 0,
      halfWidth: 0.34,
      bottomZ: 2.06,
      topZ: 1.2,
      topY: 1.08,
      approachZ: 2.34,
      landingX: 0,
      landingZ: 0.96,
      doorThresholdX: 0,
      doorThresholdZ: 0.82,
      isFullStaircase: true,
    },
    openWalls: [
      { minX: -1.36, maxX: 1.36, minZ: -0.82, maxZ: -0.58 },
      { minX: -1.36, maxX: -1.14, minZ: -0.82, maxZ: 0.68 },
      { minX: 1.14, maxX: 1.36, minZ: -0.82, maxZ: 0.68 },
      { minX: -1.36, maxX: -0.42, minZ: 0.48, maxZ: 0.68 },
      { minX: 0.42, maxX: 1.36, minZ: 0.48, maxZ: 0.68 },
    ],
  },
  house_khmer_kantaing: {
    floorY: 1.12,
    floorMinX: -1.28,
    floorMaxX: 1.28,
    floorMinZ: -0.7,
    floorMaxZ: 0.64,
    doorMinX: -0.44,
    doorMaxX: 0.44,
    doorOutsideZ: 2.42,
    bedLocalX: 0.52,
    bedLocalZ: -0.1,
    veranda: {
      minX: -1.46,
      maxX: 1.46,
      minZ: 0.58,
      maxZ: 1.26,
      floorY: 1.12,
    },
    stair: {
      centerX: 0.86,
      halfWidth: 0.3,
      bottomZ: 2.12,
      topZ: 1.24,
      topY: 1.12,
      approachZ: 2.42,
      landingX: 0.86,
      landingZ: 0.96,
      doorThresholdX: 0,
      doorThresholdZ: 0.84,
      isFullStaircase: true,
    },
    openWalls: [
      { minX: -1.4, maxX: 1.4, minZ: -0.84, maxZ: -0.6 },
      { minX: -1.4, maxX: -1.18, minZ: -0.84, maxZ: 0.68 },
      { minX: 1.18, maxX: 1.4, minZ: -0.84, maxZ: 0.68 },
      { minX: -1.4, maxX: -0.44, minZ: 0.48, maxZ: 0.68 },
      { minX: 0.44, maxX: 1.4, minZ: 0.48, maxZ: 0.68 },
    ],
  },
  house_angkor_stone: {
    floorY: 0.38,
    floorMinX: -1.12,
    floorMaxX: 1.12,
    floorMinZ: -0.78,
    floorMaxZ: 0.82,
    doorMinX: -0.46,
    doorMaxX: 0.46,
    doorOutsideZ: 1.72,
    bedLocalX: 0,
    bedLocalZ: -0.18,
    stair: {
      centerX: 0,
      halfWidth: 0.52,
      bottomZ: 1.42,
      topZ: 0.82,
      topY: 0.38,
      approachZ: 1.72,
      landingX: 0,
      landingZ: 0.9,
      doorThresholdX: 0,
      doorThresholdZ: 0.82,
      isFullStaircase: false,
    },
    openWalls: [
      { minX: -1.24, maxX: 1.24, minZ: -0.92, maxZ: -0.66 },
      { minX: -1.24, maxX: -1.0, minZ: -0.92, maxZ: 0.86 },
      { minX: 1.0, maxX: 1.24, minZ: -0.92, maxZ: 0.86 },
      { minX: -1.24, maxX: -0.46, minZ: 0.66, maxZ: 0.88 },
      { minX: 0.46, maxX: 1.24, minZ: 0.66, maxZ: 0.88 },
    ],
  },
  house_chinese_courtyard: {
    floorY: 0.28,
    floorMinX: -1.14,
    floorMaxX: 1.14,
    floorMinZ: -0.76,
    floorMaxZ: 0.82,
    doorMinX: -0.5,
    doorMaxX: 0.5,
    doorOutsideZ: 1.66,
    bedLocalX: -0.34,
    bedLocalZ: -0.16,
    stair: {
      centerX: 0,
      halfWidth: 0.54,
      bottomZ: 1.36,
      topZ: 0.82,
      topY: 0.28,
      approachZ: 1.66,
      landingX: 0,
      landingZ: 0.88,
      doorThresholdX: 0,
      doorThresholdZ: 0.82,
      isFullStaircase: false,
    },
    openWalls: [
      { minX: -1.26, maxX: 1.26, minZ: -0.88, maxZ: -0.64 },
      { minX: -1.26, maxX: -1.02, minZ: -0.88, maxZ: 0.86 },
      { minX: 1.02, maxX: 1.26, minZ: -0.88, maxZ: 0.86 },
      { minX: -1.26, maxX: -0.5, minZ: 0.66, maxZ: 0.88 },
      { minX: 0.5, maxX: 1.26, minZ: 0.66, maxZ: 0.88 },
    ],
  },
  house_luxury_villa: {
    floorY: 0.36,
    floorMinX: -1.32,
    floorMaxX: 1.32,
    floorMinZ: -0.86,
    floorMaxZ: 0.88,
    doorMinX: -0.58,
    doorMaxX: 0.58,
    doorOutsideZ: 1.82,
    bedLocalX: 0.44,
    bedLocalZ: -0.18,
    stair: {
      centerX: 0,
      halfWidth: 0.66,
      bottomZ: 1.52,
      topZ: 0.88,
      topY: 0.36,
      approachZ: 1.82,
      landingX: 0,
      landingZ: 0.94,
      doorThresholdX: 0,
      doorThresholdZ: 0.88,
      isFullStaircase: false,
    },
    openWalls: [
      { minX: -1.44, maxX: 1.44, minZ: -0.98, maxZ: -0.74 },
      { minX: -1.44, maxX: -1.2, minZ: -0.98, maxZ: 0.92 },
      { minX: 1.2, maxX: 1.44, minZ: -0.98, maxZ: 0.92 },
      { minX: -1.44, maxX: -0.58, minZ: 0.72, maxZ: 0.94 },
      { minX: 0.58, maxX: 1.44, minZ: 0.72, maxZ: 0.94 },
    ],
  },
  house_townhouse: {
    floorY: 0.24,
    floorMinX: -0.92,
    floorMaxX: 0.92,
    floorMinZ: -0.78,
    floorMaxZ: 0.82,
    doorMinX: -0.52,
    doorMaxX: 0.52,
    doorOutsideZ: 1.62,
    bedLocalX: 0,
    bedLocalZ: -0.18,
    stair: {
      centerX: 0,
      halfWidth: 0.52,
      bottomZ: 1.3,
      topZ: 0.82,
      topY: 0.24,
      approachZ: 1.62,
      landingX: 0,
      landingZ: 0.88,
      doorThresholdX: 0,
      doorThresholdZ: 0.82,
      isFullStaircase: false,
    },
    openWalls: [
      { minX: -1.04, maxX: 1.04, minZ: -0.9, maxZ: -0.66 },
      { minX: -1.04, maxX: -0.82, minZ: -0.9, maxZ: 0.86 },
      { minX: 0.82, maxX: 1.04, minZ: -0.9, maxZ: 0.86 },
      { minX: -1.04, maxX: -0.52, minZ: 0.68, maxZ: 0.88 },
      { minX: 0.52, maxX: 1.04, minZ: 0.68, maxZ: 0.88 },
    ],
  },
  house_glass_villa: {
    floorY: 0.22,
    floorMinX: -1.16,
    floorMaxX: 1.16,
    floorMinZ: -0.78,
    floorMaxZ: 0.82,
    doorMinX: -0.56,
    doorMaxX: 0.56,
    doorOutsideZ: 1.64,
    bedLocalX: 0.34,
    bedLocalZ: -0.16,
    stair: {
      centerX: 0,
      halfWidth: 0.56,
      bottomZ: 1.32,
      topZ: 0.82,
      topY: 0.22,
      approachZ: 1.64,
      landingX: 0,
      landingZ: 0.88,
      doorThresholdX: 0,
      doorThresholdZ: 0.82,
      isFullStaircase: false,
    },
    openWalls: [
      { minX: -1.28, maxX: 1.28, minZ: -0.9, maxZ: -0.66 },
      { minX: -1.28, maxX: -1.04, minZ: -0.9, maxZ: 0.86 },
      { minX: 1.04, maxX: 1.28, minZ: -0.9, maxZ: 0.86 },
      { minX: -1.28, maxX: -0.56, minZ: 0.68, maxZ: 0.88 },
      { minX: 0.56, maxX: 1.28, minZ: 0.68, maxZ: 0.88 },
    ],
  },
  house_tropical_modern: {
    floorY: 0.92,
    floorMinX: -1.24,
    floorMaxX: 1.24,
    floorMinZ: -0.68,
    floorMaxZ: 0.66,
    doorMinX: -0.56,
    doorMaxX: 0.56,
    doorOutsideZ: 2.34,
    bedLocalX: -0.44,
    bedLocalZ: -0.14,
    veranda: {
      minX: -1.42,
      maxX: 1.42,
      minZ: 0.58,
      maxZ: 1.22,
      floorY: 0.92,
    },
    stair: {
      centerX: 0,
      halfWidth: 0.4,
      bottomZ: 2.04,
      topZ: 1.2,
      topY: 0.92,
      approachZ: 2.34,
      landingX: 0,
      landingZ: 0.95,
      doorThresholdX: 0,
      doorThresholdZ: 0.82,
      isFullStaircase: true,
    },
    openWalls: [
      { minX: -1.36, maxX: 1.36, minZ: -0.82, maxZ: -0.58 },
      { minX: -1.36, maxX: -1.14, minZ: -0.82, maxZ: 0.68 },
      { minX: 1.14, maxX: 1.36, minZ: -0.82, maxZ: 0.68 },
      { minX: -1.36, maxX: -0.56, minZ: 0.48, maxZ: 0.68 },
      { minX: 0.56, maxX: 1.36, minZ: 0.48, maxZ: 0.68 },
    ],
  },
  house_duplex_loft: {
    floorY: 0.96,
    floorMinX: -1.22,
    floorMaxX: 1.22,
    floorMinZ: -0.68,
    floorMaxZ: 0.66,
    doorMinX: -0.54,
    doorMaxX: 0.54,
    doorOutsideZ: 2.36,
    bedLocalX: 0.42,
    bedLocalZ: -0.14,
    veranda: {
      minX: -1.4,
      maxX: 1.4,
      minZ: 0.58,
      maxZ: 1.22,
      floorY: 0.96,
    },
    stair: {
      centerX: -0.84,
      halfWidth: 0.3,
      bottomZ: 2.06,
      topZ: 1.2,
      topY: 0.96,
      approachZ: 2.36,
      landingX: -0.84,
      landingZ: 0.96,
      doorThresholdX: 0,
      doorThresholdZ: 0.82,
      isFullStaircase: true,
    },
    openWalls: [
      { minX: -1.34, maxX: 1.34, minZ: -0.82, maxZ: -0.58 },
      { minX: -1.34, maxX: -1.12, minZ: -0.82, maxZ: 0.68 },
      { minX: 1.12, maxX: 1.34, minZ: -0.82, maxZ: 0.68 },
      { minX: -1.34, maxX: -0.54, minZ: 0.48, maxZ: 0.68 },
      { minX: 0.54, maxX: 1.34, minZ: 0.48, maxZ: 0.68 },
    ],
  },
  house_aframe_cabin: {
    floorY: 0.34,
    floorMinX: -1.04,
    floorMaxX: 1.04,
    floorMinZ: -0.8,
    floorMaxZ: 0.8,
    doorMinX: -0.44,
    doorMaxX: 0.44,
    doorOutsideZ: 1.66,
    bedLocalX: 0,
    bedLocalZ: -0.22,
    stair: {
      centerX: 0,
      halfWidth: 0.48,
      bottomZ: 1.34,
      topZ: 0.8,
      topY: 0.34,
      approachZ: 1.66,
      landingX: 0,
      landingZ: 0.88,
      doorThresholdX: 0,
      doorThresholdZ: 0.8,
      isFullStaircase: false,
    },
    openWalls: [
      { minX: -1.14, maxX: 1.14, minZ: -0.92, maxZ: -0.68 },
      { minX: -1.14, maxX: -0.94, minZ: -0.92, maxZ: 0.84 },
      { minX: 0.94, maxX: 1.14, minZ: -0.92, maxZ: 0.84 },
      { minX: -1.14, maxX: -0.44, minZ: 0.66, maxZ: 0.86 },
      { minX: 0.44, maxX: 1.14, minZ: 0.66, maxZ: 0.86 },
    ],
  },
};

export interface HouseInteractionTarget {
  id: string;
  propType: Story3DScenePropType;
  labelKm: string;
  isOpen: boolean;
  doorOutsideX: number;
  doorOutsideZ: number;
  bedX: number;
  bedZ: number;
  bedY: number;
  doorFaceYaw: number;
  /** True when the house has a full staircase (e.g. Khmer stilt house) that actors must climb up & down */
  hasStairs?: boolean;
  stairBottomX?: number;
  stairBottomZ?: number;
  stairTopX?: number;
  stairTopZ?: number;
  stairTopY?: number;
  doorThresholdX?: number;
  doorThresholdZ?: number;
}

export function getHouseInteractionTargets(
  props: readonly Story3DSceneProp[] | undefined | null,
  doorOverrides?: ReadonlyMap<string, boolean>
): HouseInteractionTarget[] {
  if (!props || props.length === 0) return [];
  const out: HouseInteractionTarget[] = [];
  for (const prop of props) {
    const spec = HOUSE_INTERIOR_SPECS[prop.propType];
    if (!spec) continue;
    const meta = STORY3D_SCENE_PROP_CATALOG[prop.propType];
    const doorCenterX = (spec.doorMinX + spec.doorMaxX) * 0.5;
    const doorOutside = propLocalToWorld(prop, doorCenterX, spec.doorOutsideZ);
    const bedWorld = propLocalToWorld(prop, spec.bedLocalX, spec.bedLocalZ);
    const doorInside = propLocalToWorld(prop, doorCenterX, 0.25);
    const doorFaceYaw = Math.atan2(doorInside.x - doorOutside.x, doorInside.z - doorOutside.z);
    const isOpen = doorOverrides?.has(prop.id)
      ? Boolean(doorOverrides.get(prop.id))
      : prop.doorOpen === true;
    const stair = spec.stair;
    const stairBottom = stair ? propLocalToWorld(prop, stair.centerX, stair.approachZ) : null;
    const stairTop = stair ? propLocalToWorld(prop, stair.landingX, stair.landingZ) : null;
    const doorThreshold = stair
      ? propLocalToWorld(prop, stair.doorThresholdX, stair.doorThresholdZ)
      : null;
    out.push({
      id: prop.id,
      propType: prop.propType,
      labelKm: prop.labelKm || meta.nameKm,
      isOpen,
      doorOutsideX: doorOutside.x,
      doorOutsideZ: doorOutside.z,
      bedX: bedWorld.x,
      bedZ: bedWorld.z,
      bedY: (prop.y ?? 0) + spec.floorY * prop.scale,
      doorFaceYaw,
      hasStairs: Boolean(stair?.isFullStaircase),
      stairBottomX: stairBottom?.x,
      stairBottomZ: stairBottom?.z,
      stairTopX: stairTop?.x,
      stairTopZ: stairTop?.z,
      stairTopY: stair ? (prop.y ?? 0) + stair.topY * prop.scale : undefined,
      doorThresholdX: doorThreshold?.x,
      doorThresholdZ: doorThreshold?.z,
    });
  }
  return out;
}

export function getShopInteractionTargets(
  props: readonly Story3DSceneProp[] | undefined | null
): ShopInteractionTarget[] {
  if (!props || props.length === 0) return [];
  const out: ShopInteractionTarget[] = [];
  for (const prop of props) {
    const spec = SHOP_INTERIOR_SPECS[prop.propType];
    if (!spec) continue;
    const meta = STORY3D_SCENE_PROP_CATALOG[prop.propType];
    const roleSpec = STORY3D_SHOP_SPECS[prop.propType];
    const doorCenterX = (spec.doorMinX + spec.doorMaxX) * 0.5;
    const outsideLocalZ = spec.floorMaxZ + 0.72;
    const counterLocalZ = Math.min(spec.floorMaxZ - 0.16, Math.max(spec.floorMinZ + 0.28, 0.26));
    const doorOutside = propLocalToWorld(prop, doorCenterX, outsideLocalZ);
    const counterInside = propLocalToWorld(prop, doorCenterX, counterLocalZ);
    const vendorPos = propLocalToWorld(prop, doorCenterX, counterLocalZ - 0.8);
    const counterFaceYaw = Math.atan2(vendorPos.x - counterInside.x, vendorPos.z - counterInside.z);
    // Stand seller right inside the open doorway threshold facing outward (+Z) to greet buyers clearly
    const sellerLocalX = Math.max(-0.55, Math.min(0.55, doorCenterX - 0.18));
    const sellerLocalZ = Math.max(spec.floorMinZ + 0.3, Math.min(spec.floorMaxZ - 0.22, 0.52));
    const sellerSpot = propLocalToWorld(prop, sellerLocalX, sellerLocalZ);
    const sellerLook = propLocalToWorld(prop, sellerLocalX, outsideLocalZ + 0.4);
    const sellerFaceYaw = Math.atan2(sellerLook.x - sellerSpot.x, sellerLook.z - sellerSpot.z);
    out.push({
      id: prop.id,
      propType: prop.propType,
      labelKm: prop.labelKm || meta.nameKm,
      isOpen: prop.doorOpen === true,
      doorOutsideX: doorOutside.x,
      doorOutsideZ: doorOutside.z,
      counterX: counterInside.x,
      counterZ: counterInside.z,
      counterFaceYaw,
      sellerX: sellerSpot.x,
      sellerZ: sellerSpot.z,
      sellerFaceYaw,
      itemNameKm: roleSpec?.itemNameKm,
      buyLinesKm: roleSpec?.buyLinesKm,
      sellLinesKm: roleSpec?.sellLinesKm,
    });
  }
  return out;
}

export interface ShopAutoDoorActorPoint {
  x: number;
  z: number;
  radius?: number;
}

/**
 * Computes automatic open/close state for every placed shop, house, and gate door based on character proximity
 * in local space (handling arbitrary position, rotation, and scale) with subtle hysteresis
 * so doors stay steady near the threshold and close smoothly after everyone walks past.
 */
export function resolveShopAutoDoorOverrides(
  props: readonly Story3DSceneProp[] | undefined | null,
  actors: readonly ShopAutoDoorActorPoint[],
  activeShopIds?: ReadonlySet<string>,
  previousOverrides?: ReadonlyMap<string, boolean>,
  closedHouseIds?: ReadonlySet<string>
): Map<string, boolean> {
  const out = new Map<string, boolean>();
  if (!props || props.length === 0) return out;

  for (let i = 0; i < props.length; i += 1) {
    const prop = props[i];
    if ((prop.y ?? 0) > 1.8) continue;

    const isGateDoor = isGateDoorPropType(prop.propType);
    const isHouseDoor = isHousePropType(prop.propType);
    if (!isShopPropType(prop.propType) && !isGateDoor && !isHouseDoor) continue;

    if (activeShopIds?.has(prop.id)) {
      out.set(prop.id, true);
      continue;
    }

    if (isHouseDoor && closedHouseIds?.has(prop.id)) {
      out.set(prop.id, false);
      continue;
    }

    const wasOpen = previousOverrides?.get(prop.id) === true;
    const scale = Math.max(0.05, prop.scale);

    let minX = 0;
    let maxX = 0;
    let minZ = 0;
    let maxZ = 0;

    if (isGateDoor) {
      const padX = wasOpen ? 1.85 : 1.55;
      const padZ = wasOpen ? 2.35 : 1.95;
      minX = -padX;
      maxX = padX;
      minZ = -padZ;
      maxZ = padZ;
    } else if (isHouseDoor) {
      const spec = HOUSE_INTERIOR_SPECS[prop.propType];
      if (!spec) continue;
      const marginX = wasOpen ? 0.95 : 0.65;
      const frontBase = Math.max(spec.floorMaxZ, spec.stair?.bottomZ ?? spec.floorMaxZ, spec.veranda?.maxZ ?? spec.floorMaxZ);
      const marginFrontZ = wasOpen ? 1.85 : 1.35;
      const marginBackZ = wasOpen ? 0.3 : 0.12;
      minX = spec.floorMinX - marginX;
      maxX = spec.floorMaxX + marginX;
      minZ = spec.floorMinZ - marginBackZ;
      maxZ = frontBase + marginFrontZ;
    } else {
      const spec = SHOP_INTERIOR_SPECS[prop.propType];
      if (!spec) continue;
      const marginX = wasOpen ? 0.95 : 0.65;
      const marginFrontZ = wasOpen ? 2.25 : 1.85;
      const marginBackZ = wasOpen ? 0.35 : 0.15;
      minX = spec.floorMinX - marginX;
      maxX = spec.floorMaxX + marginX;
      minZ = spec.floorMinZ - marginBackZ;
      maxZ = spec.floorMaxZ + marginFrontZ;
    }

    let shouldOpen = false;
    for (let j = 0; j < actors.length; j += 1) {
      const actor = actors[j];
      const localR = (actor.radius ?? 0) / scale;
      const { lx, lz } = worldToPropLocal(prop, actor.x, actor.z);
      if (
        lx >= minX - localR &&
        lx <= maxX + localR &&
        lz >= minZ - localR &&
        lz <= maxZ + localR
      ) {
        shouldOpen = true;
        break;
      }
    }

    out.set(prop.id, shouldOpen);
  }

  return out;
}

const SOLID_CIRCLE_RADII: Partial<
  Record<Story3DScenePropType, { radius: number; kind: CustomPropObstacleSpec["kind"] }>
> = {
  tree_palm: { radius: 0.28, kind: "tree" },
  tree_sakura: { radius: 0.34, kind: "tree" },
  tree_pine: { radius: 0.32, kind: "tree" },
  tree_broadleaf: { radius: 0.34, kind: "tree" },
  tree_banana: { radius: 0.26, kind: "tree" },
  tree_bamboo: { radius: 0.36, kind: "tree" },
  tree_bodhi: { radius: 0.44, kind: "tree" },
  tree_champa: { radius: 0.28, kind: "tree" },
  tree_flamboyant: { radius: 0.38, kind: "tree" },
  tree_willow: { radius: 0.36, kind: "tree" },
  fruit_mango: { radius: 0.34, kind: "tree" },
  fruit_coconut: { radius: 0.3, kind: "tree" },
  fruit_banana: { radius: 0.28, kind: "tree" },
  fruit_durian: { radius: 0.38, kind: "tree" },
  fruit_rambutan: { radius: 0.34, kind: "tree" },
  fruit_mangosteen: { radius: 0.32, kind: "tree" },
  fruit_longan: { radius: 0.34, kind: "tree" },
  fruit_apple: { radius: 0.32, kind: "tree" },
  fruit_orange: { radius: 0.3, kind: "tree" },
  fruit_guava: { radius: 0.3, kind: "tree" },
  fruit_papaya: { radius: 0.26, kind: "tree" },
  fruit_jackfruit: { radius: 0.36, kind: "tree" },
  fruit_dragonfruit: { radius: 0.32, kind: "tree" },
  fruit_strawberry: { radius: 0.44, kind: "bush" },
  plant_pineapple: { radius: 0.48, kind: "bush" },
  plant_tomato: { radius: 0.42, kind: "bush" },
  plant_chili: { radius: 0.38, kind: "bush" },
  plant_eggplant: { radius: 0.42, kind: "bush" },
  plant_blueberry: { radius: 0.45, kind: "bush" },
  plant_bell_pepper: { radius: 0.4, kind: "bush" },
  veg_okra: { radius: 0.44, kind: "bush" },
  plant_bush: { radius: 0.56, kind: "bush" },
  plant_fern: { radius: 0.42, kind: "bush" },
  plant_rocks: { radius: 0.52, kind: "rock" },
  plant_lantern: { radius: 0.24, kind: "prop" },
  kitchen_clay_stove: { radius: 0.34, kind: "prop" },
  kitchen_pot_steam: { radius: 0.28, kind: "prop" },
  kitchen_rice_cooker: { radius: 0.26, kind: "prop" },
  kitchen_pan_wok: { radius: 0.32, kind: "prop" },
  kitchen_chopping_board: { radius: 0.28, kind: "prop" },
  kitchen_water_jar: { radius: 0.36, kind: "prop" },
  kitchen_spice_basket: { radius: 0.34, kind: "prop" },
  kitchen_plate_set: { radius: 0.24, kind: "prop" },
  kitchen_spoon_fork: { radius: 0.16, kind: "prop" },
  kitchen_water_cup: { radius: 0.24, kind: "prop" },
  kitchen_rice_bowl: { radius: 0.18, kind: "prop" },
  kitchen_teapot_set: { radius: 0.24, kind: "prop" },
  kitchen_kettle: { radius: 0.22, kind: "prop" },
  kitchen_ladle_spatula: { radius: 0.18, kind: "prop" },
  kitchen_food_tray: { radius: 0.34, kind: "prop" },
  // Cooking meats & seafood platters
  meat_beef: { radius: 0.34, kind: "prop" },
  meat_pork: { radius: 0.34, kind: "prop" },
  meat_pork_ribs: { radius: 0.36, kind: "prop" },
  meat_chicken: { radius: 0.35, kind: "prop" },
  meat_chicken_wing: { radius: 0.32, kind: "prop" },
  meat_duck: { radius: 0.36, kind: "prop" },
  meat_lamb: { radius: 0.34, kind: "prop" },
  meat_fish: { radius: 0.36, kind: "prop" },
  meat_salmon: { radius: 0.34, kind: "prop" },
  meat_shrimp: { radius: 0.34, kind: "prop" },
  meat_crab: { radius: 0.36, kind: "prop" },
  meat_squid: { radius: 0.34, kind: "prop" },
  meat_sausage: { radius: 0.34, kind: "prop" },
  meat_meatball: { radius: 0.32, kind: "prop" },
  meat_skewer: { radius: 0.34, kind: "prop" },
  meat_egg: { radius: 0.3, kind: "prop" },
  // Dining food & drink serving tables
  meal_steamed_rice: { radius: 0.34, kind: "prop" },
  meal_fried_rice: { radius: 0.34, kind: "prop" },
  meal_lok_lak: { radius: 0.35, kind: "prop" },
  meal_kuy_teav: { radius: 0.34, kind: "prop" },
  meal_amok_fish: { radius: 0.34, kind: "prop" },
  meal_somlor_korkor: { radius: 0.35, kind: "prop" },
  meal_curry_soup: { radius: 0.34, kind: "prop" },
  meal_stirfry_veggie: { radius: 0.34, kind: "prop" },
  drink_pure_water: { radius: 0.34, kind: "prop" },
  drink_coconut: { radius: 0.34, kind: "prop" },
  drink_iced_coffee: { radius: 0.32, kind: "prop" },
  drink_orange_juice: { radius: 0.32, kind: "prop" },
  drink_hot_tea: { radius: 0.34, kind: "prop" },
  drink_smoothie: { radius: 0.32, kind: "prop" },
};

function propLocalToWorld(
  prop: Story3DSceneProp,
  lx: number,
  lz: number
): { x: number; z: number } {
  const rad = (prop.rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const sx = lx * prop.scale;
  const sz = lz * prop.scale;
  return {
    x: prop.x + sx * cos + sz * sin,
    z: prop.z - sx * sin + sz * cos,
  };
}

function worldToPropLocal(
  prop: Story3DSceneProp,
  worldX: number,
  worldZ: number
): { lx: number; lz: number } {
  const rad = (prop.rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = (worldX - prop.x) / prop.scale;
  const dz = (worldZ - prop.z) / prop.scale;
  return {
    lx: dx * cos - dz * sin,
    lz: dx * sin + dz * cos,
  };
}

/**
 * Expands every solid custom scene prop (houses, shops, trees, bushes, rocks, lanterns,
 * and bridge side railings) into accurate rotated collision circles so characters steer
 * around or slide cleanly along them instead of walking through them.
 */
export function getCustomPropObstacles(
  props?: readonly Story3DSceneProp[],
  doorOverrides?: ReadonlyMap<string, boolean>
): CustomPropObstacleSpec[] {
  if (!props || props.length === 0) return [];
  const out: CustomPropObstacleSpec[] = [];

  for (let i = 0; i < props.length; i += 1) {
    const prop = props[i];
    const meta = STORY3D_SCENE_PROP_CATALOG[prop.propType];
    if (!meta) continue;
    const labelKm = prop.labelKm || meta.nameKm;
    const baseY = prop.y ?? 0;
    // Skip collision if a prop was lifted far overhead (flying/floating decoration)
    if (baseY > 1.8) continue;

    // 1. Hollow open shop/house walls & walk-through gate pillars (leaves doorway/archway clear!)
    const isDoorOpen = doorOverrides?.has(prop.id)
      ? Boolean(doorOverrides.get(prop.id))
      : prop.doorOpen === true;
    const gateSpec = GATE_INTERIOR_SPECS[prop.propType];
    const interiorSpec = SHOP_INTERIOR_SPECS[prop.propType] ?? HOUSE_INTERIOR_SPECS[prop.propType];
    const activeOpenWalls =
      gateSpec && (!gateSpec.hasDoor || isDoorOpen)
        ? gateSpec.openWalls
        : interiorSpec && isDoorOpen
          ? interiorSpec.openWalls
          : null;
    if (activeOpenWalls) {
      const obsKind: CustomPropObstacleSpec["kind"] = isHousePropType(prop.propType)
        ? "house"
        : gateSpec
          ? "prop"
          : "stall";
      activeOpenWalls.forEach((wall, wi) => {
        const wcx = (wall.minX + wall.maxX) * 0.5;
        const wcz = (wall.minZ + wall.maxZ) * 0.5;
        const wLenX = wall.maxX - wall.minX;
        const wLenZ = wall.maxZ - wall.minZ;
        const r = Math.min(0.22, Math.max(0.08, Math.min(wLenX, wLenZ) * 0.5));
        const nx = Math.max(1, Math.ceil(wLenX / (r * 1.9)));
        const nz = Math.max(1, Math.ceil(wLenZ / (r * 1.9)));
        for (let ix = 0; ix < nx; ix += 1) {
          const lx = nx === 1 ? wcx : wall.minX + r + (ix / (nx - 1)) * Math.max(0, wLenX - 2 * r);
          for (let iz = 0; iz < nz; iz += 1) {
            const lz = nz === 1 ? wcz : wall.minZ + r + (iz / (nz - 1)) * Math.max(0, wLenZ - 2 * r);
            const w = propLocalToWorld(prop, lx, lz);
            out.push({
              id: `cprop_${prop.id}_w${wi}_${ix}_${iz}`,
              labelKm,
              kind: obsKind,
              x: w.x,
              z: w.z,
              radius: r * prop.scale,
            });
          }
        }
      });
      continue;
    }

    // 2. Solid rectangular buildings, closed shops, and flower beds
    const box = SOLID_BOX_FOOTPRINTS[prop.propType];
    if (box) {
      const offX = box.offsetX ?? 0;
      const offZ = box.offsetZ ?? 0;
      const minHalf = Math.min(box.halfX, box.halfZ);
      const circleR = Math.max(0.24, minHalf * 0.56);
      const step = circleR * 1.15;
      const nx = Math.max(2, Math.ceil((box.halfX * 2) / step));
      const nz = Math.max(1, Math.ceil((box.halfZ * 2) / step));
      const effHalfX = Math.max(0, box.halfX - circleR * 0.65);
      const effHalfZ = Math.max(0, box.halfZ - circleR * 0.65);

      for (let ix = 0; ix < nx; ix += 1) {
        const tx = nx === 1 ? 0 : ix / (nx - 1) - 0.5;
        const lx = offX + tx * 2 * effHalfX;
        for (let iz = 0; iz < nz; iz += 1) {
          const tz = nz === 1 ? 0 : iz / (nz - 1) - 0.5;
          const lz = offZ + tz * 2 * effHalfZ;
          // Only populate perimeter + interior spine for wide boxes to stay fast
          const isEdge = ix === 0 || ix === nx - 1 || iz === 0 || iz === nz - 1;
          if (!isEdge && nx > 3 && nz > 3) continue;
          const w = propLocalToWorld(prop, lx, lz);
          out.push({
            id: `cprop_${prop.id}_${ix}_${iz}`,
            labelKm,
            kind: box.kind,
            x: w.x,
            z: w.z,
            radius: circleR * prop.scale,
          });
        }
      }
      continue;
    }

    // 2. Solid trunks, bushes, ferns, boulders, street lanterns
    const circle = SOLID_CIRCLE_RADII[prop.propType];
    if (circle) {
      out.push({
        id: `cprop_${prop.id}`,
        labelKm,
        kind: circle.kind,
        x: prop.x,
        z: prop.z,
        radius: circle.radius * prop.scale,
      });
      continue;
    }

    // 3. Arched & flat bridges: keep deck open for walking over, protect BOTH side railings!
    if (
      prop.propType === "bridge_wood" ||
      prop.propType === "bridge_stone" ||
      prop.propType === "bridge_red_jp" ||
      prop.propType === "bridge_bamboo" ||
      prop.propType === "bridge_concrete"
    ) {
      const railZ = 0.78;
      const railR = 0.1 * prop.scale;
      for (const side of [-1, 1] as const) {
        for (let k = 0; k < 5; k += 1) {
          const lx = (k / 4 - 0.5) * 3.6;
          const w = propLocalToWorld(prop, lx, side * railZ);
          out.push({
            id: `cprop_${prop.id}_rail_${side > 0 ? "p" : "n"}_${k}`,
            labelKm,
            kind: "prop",
            x: w.x,
            z: w.z,
            radius: railR,
          });
        }
      }
    }
  }

  return out;
}

/**
 * Resolves exact walkable surface elevation when an actor stands on a custom road,
 * arched bridge, rice paddy plot, or lotus pad. Supports arbitrary rotation & scale.
 * Returns null if (worldX, worldZ) is not over any walkable custom prop.
 */
export function resolveCustomPropSurface(
  props: readonly Story3DSceneProp[] | undefined,
  worldX: number,
  worldZ: number,
  doorOverrides?: ReadonlyMap<string, boolean>
): CustomPropSurfaceHit | null {
  if (!props || props.length === 0) return null;
  let best: CustomPropSurfaceHit | null = null;

  for (let i = 0; i < props.length; i += 1) {
    const prop = props[i];
    const meta = STORY3D_SCENE_PROP_CATALOG[prop.propType];
    if (!meta) continue;
    const baseY = prop.y ?? 0;
    const { lx, lz } = worldToPropLocal(prop, worldX, worldZ);
    let surfaceY: number | null = null;
    let surfaceKind: CustomPropSurfaceKind | undefined;

    switch (prop.propType) {
      case "road_asphalt":
      case "road_dirt":
      case "road_crosswalk": {
        if (Math.abs(lx) <= 2.02 && Math.abs(lz) <= 1.24) {
          surfaceY = baseY + 0.05 * prop.scale;
          surfaceKind = "road";
        }
        break;
      }
      case "road_cobble":
      case "road_boardwalk":
      case "road_brick_path": {
        if (Math.abs(lx) <= 1.92 && Math.abs(lz) <= 1.14) {
          surfaceY = baseY + 0.05 * prop.scale;
          surfaceKind = "road";
        }
        break;
      }
      case "road_stepping_stone": {
        if (Math.abs(lx) <= 1.88 && Math.abs(lz) <= 0.92) {
          surfaceY = baseY + 0.06 * prop.scale;
          surfaceKind = "road";
        }
        break;
      }
      case "road_sidewalk": {
        if (Math.abs(lx) <= 2.02 && Math.abs(lz) <= 1.16) {
          surfaceY = baseY + 0.08 * prop.scale;
          surfaceKind = "road";
        }
        break;
      }
      case "bridge_wood":
      case "bridge_stone":
      case "bridge_red_jp":
      case "bridge_bamboo":
      case "bridge_concrete": {
        // Generous longitudinal lip so actors climb smoothly up from ground/water at both ends
        if (Math.abs(lx) <= 2.06 && Math.abs(lz) <= 0.72) {
          const spanX = 3.8;
          const t = Math.max(-0.5, Math.min(0.5, lx / spanX));
          const archH =
            prop.propType === "bridge_red_jp"
              ? 0.62
              : prop.propType === "bridge_concrete"
                ? 0.28
                : 0.42;
          surfaceY = baseY + (Math.cos(t * Math.PI) * archH + 0.12) * prop.scale;
          surfaceKind = "bridge";
        }
        break;
      }
      case "bridge_stepping_stone": {
        if (Math.abs(lx) <= 1.98 && Math.abs(lz) <= 0.68) {
          surfaceY = baseY + 0.14 * prop.scale;
          surfaceKind = "bridge";
        }
        break;
      }
      case "plant_rice_patch": {
        if (Math.abs(lx) <= 1.26 && Math.abs(lz) <= 0.83) {
          surfaceY = baseY + 0.09 * prop.scale;
          surfaceKind = "plant";
        }
        break;
      }
      case "plant_lotus": {
        if (Math.hypot(lx, lz) <= 0.68) {
          surfaceY = baseY + 0.045 * prop.scale;
          surfaceKind = "plant";
        }
        break;
      }
      default: {
        const houseSpec = HOUSE_INTERIOR_SPECS[prop.propType];
        const interiorSpec = SHOP_INTERIOR_SPECS[prop.propType] ?? houseSpec;
        const isOpen = doorOverrides?.has(prop.id)
          ? Boolean(doorOverrides.get(prop.id))
          : prop.doorOpen === true;

        // Exterior house stairs & open veranda remain walkable even when the front door is closed
        if (houseSpec?.stair) {
          const st = houseSpec.stair;
          if (
            Math.abs(lx - st.centerX) <= st.halfWidth + 0.1 &&
            lz >= st.topZ - 0.06 &&
            lz <= st.bottomZ + 0.08
          ) {
            const span = Math.max(0.05, st.bottomZ - st.topZ);
            const t = Math.max(0, Math.min(1, (st.bottomZ - lz) / span));
            surfaceY = baseY + t * st.topY * prop.scale;
            surfaceKind = "stair";
          }
        }
        if (houseSpec?.veranda) {
          const vd = houseSpec.veranda;
          if (lx >= vd.minX && lx <= vd.maxX && lz >= vd.minZ && lz <= vd.maxZ) {
            const vy = baseY + vd.floorY * prop.scale;
            if (surfaceY === null || vy >= surfaceY) {
              surfaceY = vy;
              surfaceKind = "veranda";
            }
          }
        }

        // Walkable interior floor step when a shop or house's door is open
        if (
          interiorSpec &&
          isOpen &&
          interiorSpec.floorY > 0 &&
          lx >= interiorSpec.floorMinX &&
          lx <= interiorSpec.floorMaxX &&
          lz >= interiorSpec.floorMinZ &&
          lz <= interiorSpec.floorMaxZ
        ) {
          const fy = baseY + interiorSpec.floorY * prop.scale;
          if (surfaceY === null || fy > surfaceY) {
            surfaceY = fy;
            surfaceKind = "floor";
          }
        }
        break;
      }
    }

    if (surfaceY !== null && (!best || surfaceY > best.groundY)) {
      best = {
        propId: prop.id,
        propType: prop.propType,
        labelKm: prop.labelKm || meta.nameKm,
        groundY: surfaceY,
        surfaceKind,
      };
    }
  }

  return best;
}

/**
 * Hard collision push-out ensuring an actor never remains inside any solid obstacle circle.
 * Returns adjusted (x, z), whether a push occurred, and the colliding prop's Khmer label.
 */
export function pushOutOfObstaclesWithLabel(
  obstacles: readonly CustomPropObstacleSpec[],
  x: number,
  z: number,
  actorRadius = 0.36
): { x: number; z: number; collided: boolean; obstacleLabelKm: string | null } {
  let outX = x;
  let outZ = z;
  let collided = false;
  let obstacleLabelKm: string | null = null;

  for (let pass = 0; pass < 3; pass += 1) {
    for (let i = 0; i < obstacles.length; i += 1) {
      const obs = obstacles[i];
      const dx = outX - obs.x;
      const dz = outZ - obs.z;
      const minDist = obs.radius + actorRadius;
      const dist = Math.hypot(dx, dz);
      if (dist < minDist) {
        collided = true;
        obstacleLabelKm = obs.labelKm;
        if (dist > 0.0001) {
          outX = obs.x + (dx / dist) * minDist;
          outZ = obs.z + (dz / dist) * minDist;
        } else {
          outZ = obs.z + minDist;
        }
      }
    }
  }

  return { x: outX, z: outZ, collided, obstacleLabelKm };
}

/**
 * Exact solid collision push-out against every custom scene prop:
 * - Houses, shops & flower beds use exact Oriented Bounding Box (OBB) push-out
 *   so there is NEVER a hollow interior or corner gap at any rotation/scale.
 * - Trees, bushes, ferns, boulders, lanterns & bridge side railings use solid circle push-out.
 */
export function pushOutOfCustomProps(
  props: readonly Story3DSceneProp[] | undefined,
  x: number,
  z: number,
  actorRadius = 0.36,
  doorOverrides?: ReadonlyMap<string, boolean>
): { x: number; z: number; collided: boolean; obstacleLabelKm: string | null } {
  if (!props || props.length === 0) {
    return { x, z, collided: false, obstacleLabelKm: null };
  }

  let outX = x;
  let outZ = z;
  let collided = false;
  let obstacleLabelKm: string | null = null;

  for (let pass = 0; pass < 3; pass += 1) {
    for (let i = 0; i < props.length; i += 1) {
      const prop = props[i];
      const meta = STORY3D_SCENE_PROP_CATALOG[prop.propType];
      if (!meta) continue;
      if ((prop.y ?? 0) > 1.8) continue;
      const labelKm = prop.labelKm || meta.nameKm;

      // 1. Hollow open shops, houses & walk-through gates: push out of solid walls/pillars, keeping doorway clear!
      const isDoorOpen = doorOverrides?.has(prop.id)
        ? Boolean(doorOverrides.get(prop.id))
        : prop.doorOpen === true;
      const gateSpec = GATE_INTERIOR_SPECS[prop.propType];
      const interiorSpec = SHOP_INTERIOR_SPECS[prop.propType] ?? HOUSE_INTERIOR_SPECS[prop.propType];
      const activeOpenWalls =
        gateSpec && (!gateSpec.hasDoor || isDoorOpen)
          ? gateSpec.openWalls
          : interiorSpec && isDoorOpen
            ? interiorSpec.openWalls
            : null;
      if (activeOpenWalls) {
        // Slightly tighter radius while passing through doorway so actors never snag on jambs
        const localR = Math.min(actorRadius, 0.24) / prop.scale;
        for (let wi = 0; wi < activeOpenWalls.length; wi += 1) {
          const wall = activeOpenWalls[wi];
          const wcx = (wall.minX + wall.maxX) * 0.5;
          const wcz = (wall.minZ + wall.maxZ) * 0.5;
          const halfX = (wall.maxX - wall.minX) * 0.5;
          const halfZ = (wall.maxZ - wall.minZ) * 0.5;
          const { lx, lz } = worldToPropLocal(prop, outX, outZ);
          const relX = lx - wcx;
          const relZ = lz - wcz;
          const limX = halfX + localR;
          const limZ = halfZ + localR;
          if (Math.abs(relX) < limX && Math.abs(relZ) < limZ) {
            collided = true;
            obstacleLabelKm = labelKm;
            const penX = limX - Math.abs(relX);
            const penZ = limZ - Math.abs(relZ);
            let nextLx = lx;
            let nextLz = lz;
            if (penX < penZ) {
              nextLx = wcx + (relX >= 0 ? limX : -limX);
            } else {
              nextLz = wcz + (relZ >= 0 ? limZ : -limZ);
            }
            const pushedWorld = propLocalToWorld(prop, nextLx, nextLz);
            outX = pushedWorld.x;
            outZ = pushedWorld.z;
          }
        }
        continue;
      }

      // 2. Exact rotated OBB push-out for solid buildings, closed shops, and flower beds
      const box = SOLID_BOX_FOOTPRINTS[prop.propType];
      if (box) {
        const localR = actorRadius / prop.scale;
        const { lx, lz } = worldToPropLocal(prop, outX, outZ);
        const relX = lx - (box.offsetX ?? 0);
        const relZ = lz - (box.offsetZ ?? 0);
        const limX = box.halfX + localR;
        const limZ = box.halfZ + localR;
        if (Math.abs(relX) < limX && Math.abs(relZ) < limZ) {
          collided = true;
          obstacleLabelKm = labelKm;
          const penX = limX - Math.abs(relX);
          const penZ = limZ - Math.abs(relZ);
          let nextLx = lx;
          let nextLz = lz;
          if (penX < penZ) {
            nextLx = (box.offsetX ?? 0) + (relX >= 0 ? limX : -limX);
          } else {
            nextLz = (box.offsetZ ?? 0) + (relZ >= 0 ? limZ : -limZ);
          }
          const pushedWorld = propLocalToWorld(prop, nextLx, nextLz);
          outX = pushedWorld.x;
          outZ = pushedWorld.z;
        }
        continue;
      }

      // 2. Solid circle push-out for trunks, bushes, ferns, boulders, street lanterns
      const circle = SOLID_CIRCLE_RADII[prop.propType];
      if (circle) {
        const dx = outX - prop.x;
        const dz = outZ - prop.z;
        const minDist = circle.radius * prop.scale + actorRadius;
        const dist = Math.hypot(dx, dz);
        if (dist < minDist) {
          collided = true;
          obstacleLabelKm = labelKm;
          if (dist > 0.0001) {
            outX = prop.x + (dx / dist) * minDist;
            outZ = prop.z + (dz / dist) * minDist;
          } else {
            outZ = prop.z + minDist;
          }
        }
        continue;
      }

      // 3. Arched & railed bridge side railings (deck center remains open for walking up & over!)
      if (
        prop.propType === "bridge_wood" ||
        prop.propType === "bridge_stone" ||
        prop.propType === "bridge_red_jp" ||
        prop.propType === "bridge_bamboo" ||
        prop.propType === "bridge_concrete"
      ) {
        const localR = actorRadius / prop.scale;
        const { lx, lz } = worldToPropLocal(prop, outX, outZ);
        if (Math.abs(lx) <= 1.9 + localR) {
          const railZ = 0.78;
          const railHalf = 0.1;
          for (const side of [-1, 1] as const) {
            const centerZ = side * railZ;
            const dz = lz - centerZ;
            const minZ = railHalf + localR;
            if (Math.abs(dz) < minZ) {
              collided = true;
              obstacleLabelKm = labelKm;
              const nextLz = centerZ + (dz >= 0 ? minZ : -minZ);
              const pushedWorld = propLocalToWorld(prop, lx, nextLz);
              outX = pushedWorld.x;
              outZ = pushedWorld.z;
            }
          }
        }
      }
    }
  }

  return { x: outX, z: outZ, collided, obstacleLabelKm };
}
