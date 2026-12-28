import type {
  Story3DSceneProp,
  Story3DScenePropType,
} from "./story3dSceneProps.ts";

export const SITE_EXTRACTOR_SOURCE_ASSETS = {
  promptTemplate: "/assets/aistudio/gemini-code-1798295332368_a628dd0f.txt",
  equipmentMapper: "/assets/aistudio/gemini-code-1798295329795_6e283049.txt",
  systemRole: "/assets/aistudio/gemini-code-1798295326873_805000df.txt",
} as const;

export type SiteMode = "planning" | "active_construction" | "completed_estate";

export type BlueprintWorkflowMode = "new" | "append";

export type CompassDirection = "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW";

export type BlueprintShapeKind =
  | "house"
  | "road"
  | "driveway"
  | "gate"
  | "fence"
  | "parking"
  | "garden"
  | "vegetable"
  | "orchard"
  | "pond"
  | "shed"
  | "equipment"
  | "utility";

export const COMPASS_DIRECTION_META: Readonly<
  Record<CompassDirection, { labelKm: string; shortKm: string; degFromNorth: number }>
> = {
  N: { labelKm: "ទិសខាងជើង", shortKm: "ជើង (N)", degFromNorth: 0 },
  NE: { labelKm: "ទិសឦសាន", shortKm: "ឦសាន (NE)", degFromNorth: 45 },
  E: { labelKm: "ទិសខាងកើត", shortKm: "កើត (E)", degFromNorth: 90 },
  SE: { labelKm: "ទិសអាគ្នេយ៍", shortKm: "អាគ្នេយ៍ (SE)", degFromNorth: 135 },
  S: { labelKm: "ទិសខាងត្បូង", shortKm: "ត្បូង (S)", degFromNorth: 180 },
  SW: { labelKm: "ទិសនិរតី", shortKm: "និរតី (SW)", degFromNorth: 225 },
  W: { labelKm: "ទិសខាងលិច", shortKm: "លិច (W)", degFromNorth: 270 },
  NW: { labelKm: "ទិសពាយ័ព្យ", shortKm: "ពាយ័ព្យ (NW)", degFromNorth: 315 },
};

export const CARDINAL_FACING_OPTIONS: readonly CompassDirection[] = ["E", "S", "N", "W"];

export type SiteZoneCategory =
  | "perimeter_and_access"
  | "structure_and_house"
  | "landscape_and_agro"
  | "construction_equipment"
  | "props_and_utilities";

export type SiteSpatialZone =
  | "front"
  | "rear"
  | "rear_left"
  | "rear_right"
  | "left_side"
  | "right_side"
  | "center"
  | "perimeter"
  | "storage_shed";

export interface SiteAutoPlacement {
  id: string;
  category: SiteZoneCategory;
  name_km: string;
  name_en: string;
  zone: SiteSpatialZone;
  state: string;
  "3d_prompt_fragment": string;
}

export interface SiteExtractionJson {
  site_mode: SiteMode;
  aspect_ratio: "16:9";
  zones: Record<SiteZoneCategory, string[]>;
  auto_placements: SiteAutoPlacement[];
  master_3d_scene_prompt: string;
}

export interface SiteSpatialNode {
  id: string;
  category: SiteZoneCategory;
  name_km: string;
  name_en: string;
  zone: SiteSpatialZone;
  state: string;
  x: number;
  z: number;
  radius: number;
  promptFragment: string;
  inferred: boolean;
  stagePropType?: Story3DScenePropType;
  /** Real-world compass direction this item faces (rotated relative to house front facing) */
  facingDir: CompassDirection;
  facingLabelKm: string;
  /** Screen/blueprint arrow angle in degrees (0 = right, 90 = down/front toward road, 180 = left, 270 = up/rear) */
  facingArrowDeg: number;
  /** 3D stage Y-rotation in degrees matching the blueprint direction */
  stageRotationDeg: number;
  /** Short Khmer explanation of why it sits in this zone facing that way */
  placementReasonKm: string;
  /** Architectural blueprint shape dimensions in world meters */
  blueprintW: number;
  blueprintH: number;
  blueprintShape: BlueprintShapeKind;
  /** Marks whether this item came from an existing/template blueprint or was newly appended */
  origin?: "base" | "added";
}

export interface SavedSiteBlueprint {
  id: string;
  name: string;
  savedAt: number;
  prompt: string;
  siteMode: SiteMode;
  houseFacing: CompassDirection;
  nodes: SiteSpatialNode[];
}

export interface MergedSiteExtractionBundle extends SiteExtractionBundle {
  addedCount: number;
  keptBaseCount: number;
  baseName: string;
}

export const SAVED_BLUEPRINTS_STORAGE_KEY = "story3d_saved_blueprints_v1";

export interface SiteExtractionBundle {
  json: SiteExtractionJson;
  layoutNodes: SiteSpatialNode[];
  hiddenHeavyMachinery: string[];
  houseFacing: CompassDirection;
  houseFacingLabelKm: string;
  detectedGroups: {
    earthworksOrRoads: boolean;
    houseStructure: boolean;
    fenceOrMasonry: boolean;
    gardenOrAgro: boolean;
  };
  inferredCount: number;
  explicitCount: number;
}

export const SITE_CATEGORY_LABELS_KM: Readonly<Record<SiteZoneCategory, string>> = {
  perimeter_and_access: "របង & ច្រកចូល",
  structure_and_house: "ផ្ទះ & រចនាសម្ព័ន្ធ",
  landscape_and_agro: "សួនច្បារ & កសិកម្ម",
  construction_equipment: "គ្រឿងចក្រ & ឧបករណ៍",
  props_and_utilities: "ភ្លើង ទឹក & ប្រព័ន្ធលូ",
};

export const SITE_ZONE_LABELS_KM: Readonly<Record<SiteSpatialZone, string>> = {
  front: "ខាងមុខ",
  rear: "ខាងក្រោយ",
  rear_left: "ក្រោយ-ឆ្វេង",
  rear_right: "ក្រោយ-ស្ដាំ",
  left_side: "ចំហៀងឆ្វេង",
  right_side: "ចំហៀងស្ដាំ",
  center: "កណ្ដាល",
  perimeter: "ជុំវិញរបង",
  storage_shed: "រោងទុកឧបករណ៍",
};

export const SITE_MODE_LABELS_KM: Readonly<Record<SiteMode, string>> = {
  planning: "គម្រោងប្លង់ (Planning)",
  active_construction: "កំពុងសាងសង់ (Active)",
  completed_estate: "រួចរាល់/រស់នៅ (Completed)",
};

export const EQUIPMENT_AUTO_MAPPER = {
  earthworks: ["excavator", "bulldozer", "compactor", "dump_truck"],
  structure: ["concrete_mixer", "rebar_bender", "scaffolding", "crane", "laser_level"],
  masonry: ["trowel", "mortar_pan", "brick_cutter", "welding_torch"],
  garden_maintenance: [
    "shovel",
    "hoe",
    "wheelbarrow",
    "pruning_shears",
    "drip_irrigation_kit",
    "trellis_poles",
  ],
} as const;

export const HEAVY_MACHINERY_SET: ReadonlySet<string> = new Set([
  ...EQUIPMENT_AUTO_MAPPER.earthworks,
  ...EQUIPMENT_AUTO_MAPPER.structure,
  ...EQUIPMENT_AUTO_MAPPER.masonry,
]);

export const MAINTENANCE_GARDEN_TOOLS_SET: ReadonlySet<string> = new Set(
  EQUIPMENT_AUTO_MAPPER.garden_maintenance
);

interface AssetDefinition {
  name_en: string;
  name_km: string;
  category: SiteZoneCategory;
  zone: SiteSpatialZone;
  radius: number;
  promptByMode: Record<SiteMode, string>;
  stateByMode: Record<SiteMode, string>;
  stagePropType?: Story3DScenePropType;
}

const ASSET_DEFS: Readonly<Record<string, AssetDefinition>> = {
  // === structure_and_house ===
  main_house: {
    name_en: "main_house",
    name_km: "ផ្ទះធំ",
    category: "structure_and_house",
    zone: "center",
    radius: 1.05,
    promptByMode: {
      planning: "main house footprint staked on leveled ground with clear layout markers",
      active_construction: "two-story Khmer-modern house under active construction with reinforced columns and beams",
      completed_estate: "finished modern Khmer family residence with clean painted stucco walls",
    },
    stateByMode: {
      planning: "planned_footprint",
      active_construction: "under_construction",
      completed_estate: "completed_lived_in",
    },
    stagePropType: "house_modern",
  },
  khmer_stilt_house: {
    name_en: "khmer_stilt_house",
    name_km: "ផ្ទះឈើខ្មែរ",
    category: "structure_and_house",
    zone: "center",
    radius: 1.05,
    promptByMode: {
      planning: "traditional Khmer stilt house site plan with pillar foundation stakes",
      active_construction: "traditional Khmer timber stilt house framing in progress",
      completed_estate: "finished traditional Khmer wooden stilt house with warm teak veranda",
    },
    stateByMode: {
      planning: "planned_footprint",
      active_construction: "framing",
      completed_estate: "completed_lived_in",
    },
    stagePropType: "house_khmer_stilt",
  },
  roof_eaves: {
    name_en: "roof_eaves",
    name_km: "ដំបូល & ទ្រនាប់ទឹកភ្លៀង",
    category: "structure_and_house",
    zone: "center",
    radius: 0.48,
    promptByMode: {
      planning: "planned pitched tiled roof elevation with overhanging shade eaves",
      active_construction: "steel roof trusses partially installed above the main house",
      completed_estate: "terracotta-tiled hip roof with crisp eaves and rain gutters",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "installing",
      completed_estate: "completed",
    },
  },
  porch: {
    name_en: "porch",
    name_km: "រានហាលមុខផ្ទះ",
    category: "structure_and_house",
    zone: "front",
    radius: 0.52,
    promptByMode: {
      planning: "front porch outline facing the courtyard entry",
      active_construction: "covered front porch slab cured with temporary support props",
      completed_estate: "shaded front porch veranda with tiled steps and potted plants",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "under_construction",
      completed_estate: "completed_lived_in",
    },
  },
  windows: {
    name_en: "windows",
    name_km: "បង្អួច & ទ្វារកញ្ចក់",
    category: "structure_and_house",
    zone: "center",
    radius: 0.35,
    promptByMode: {
      planning: "window orientation marked for cross-ventilation and daylight",
      active_construction: "aluminum window frames being aligned in masonry openings",
      completed_estate: "wide glass windows with timber louvers letting in warm daylight",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "installing",
      completed_estate: "completed",
    },
  },
  storage_shed: {
    name_en: "storage_shed",
    name_km: "រោងទុកឧបករណ៍",
    category: "structure_and_house",
    zone: "storage_shed",
    radius: 0.62,
    promptByMode: {
      planning: "corner utility storage shed reserve zone behind the yard",
      active_construction: "temporary site tool shack storing hand tools neatly",
      completed_estate: "neat timber garden storage shed housing maintenance tools",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "active_storage",
      completed_estate: "completed_organized",
    },
    stagePropType: "house_cottage",
  },

  // === perimeter_and_access ===
  fence: {
    name_en: "fence",
    name_km: "របងជុំវិញ",
    category: "perimeter_and_access",
    zone: "perimeter",
    radius: 0.6,
    promptByMode: {
      planning: "surveyed perimeter boundary line marked with string stakes",
      active_construction: "concrete block perimeter fence rising along property boundary",
      completed_estate: "finished plastered masonry perimeter fence with decorative iron slats",
    },
    stateByMode: {
      planning: "boundary_staked",
      active_construction: "masonry_in_progress",
      completed_estate: "completed",
    },
    stagePropType: "fence_brick_wall",
  },
  fence_pillars: {
    name_en: "fence_pillars",
    name_km: "សសររបង",
    category: "perimeter_and_access",
    zone: "perimeter",
    radius: 0.4,
    promptByMode: {
      planning: "evenly spaced fence pillar footing markers",
      active_construction: "reinforced concrete fence pillars curing with exposed rebar ties",
      completed_estate: "capped masonry fence pillars supporting warm gate lamps",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "curing",
      completed_estate: "completed",
    },
  },
  main_gate: {
    name_en: "main_gate",
    name_km: "ខ្លោងទ្វារធំ",
    category: "perimeter_and_access",
    zone: "front",
    radius: 0.65,
    promptByMode: {
      planning: "main entry gate opening marked at front perimeter road",
      active_construction: "welded steel entry gate pillars ready for sliding gate leaf",
      completed_estate: "grand welcoming Khmer-modern front gate opening cleanly onto the driveway",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "installing",
      completed_estate: "completed",
    },
    stagePropType: "gate_khmer_arch",
  },
  driveway: {
    name_en: "driveway",
    name_km: "ផ្លូវចូល & ទីធ្លា",
    category: "perimeter_and_access",
    zone: "front",
    radius: 0.72,
    promptByMode: {
      planning: "cleared compacted earth driveway corridor from front road to house",
      active_construction: "graded crushed-stone construction access road leading into the yard",
      completed_estate: "clean paved interlocking-stone driveway leading straight to the porch",
    },
    stateByMode: {
      planning: "graded_plan",
      active_construction: "active_access",
      completed_estate: "completed_paved",
    },
    stagePropType: "road_cobble",
  },
  main_road: {
    name_en: "main_road",
    name_km: "ផ្លូវមុខផ្ទះ",
    category: "perimeter_and_access",
    zone: "front",
    radius: 0.78,
    promptByMode: {
      planning: "front road corridor surveyed cleanly outside the plot",
      active_construction: "newly graded asphalt-ready access road in front of the estate",
      completed_estate: "smooth paved estate frontage road bordered by drainage curbs",
    },
    stateByMode: {
      planning: "surveyed",
      active_construction: "grading",
      completed_estate: "completed",
    },
    stagePropType: "road_asphalt",
  },
  parking_bay: {
    name_en: "parking_bay",
    name_km: "ចំណតរថយន្ត",
    category: "perimeter_and_access",
    zone: "right_side",
    radius: 0.65,
    promptByMode: {
      planning: "two-vehicle shaded parking zone reserved beside the house",
      active_construction: "compacted gravel parking apron clear of main walkway",
      completed_estate: "shaded carport parking bay paved with permeable stone pavers",
    },
    stateByMode: {
      planning: "reserved",
      active_construction: "base_compacted",
      completed_estate: "completed",
    },
  },
  garden_walkway: {
    name_en: "garden_walkway",
    name_km: "ផ្លូវដើរក្នុងសួន",
    category: "perimeter_and_access",
    zone: "left_side",
    radius: 0.45,
    promptByMode: {
      planning: "curved stepping-stone garden path sketched between zones",
      active_construction: "sand-bedded stepping stone path linking porch to rear garden",
      completed_estate: "curved flagstone garden walkway bordered by lush groundcover",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "laying_stones",
      completed_estate: "completed",
    },
  },

  // === landscape_and_agro ===
  ornamental_garden: {
    name_en: "ornamental_garden",
    name_km: "សួនច្បារផ្កាលម្អ",
    category: "landscape_and_agro",
    zone: "left_side",
    radius: 0.68,
    promptByMode: {
      planning: "planned ornamental flowerbed curves flanking the left front yard",
      active_construction: "topsoil beds sculpted for ornamental tropical shrubs and flowers",
      completed_estate: "lush tropical ornamental flower garden with colorful bougainvillea and neat lawn",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "soil_prep",
      completed_estate: "blooming",
    },
    stagePropType: "plant_flower_bed",
  },
  garden_bench: {
    name_en: "garden_bench",
    name_km: "កៅអីអង្គុយសួន",
    category: "landscape_and_agro",
    zone: "left_side",
    radius: 0.36,
    promptByMode: {
      planning: "shaded resting bench spot mapped near the flower garden",
      active_construction: "garden bench pad leveled beside walkway",
      completed_estate: "warm wooden garden bench tucked beneath flowering canopy",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "pad_ready",
      completed_estate: "placed_ready",
    },
  },
  lawn_courtyard: {
    name_en: "lawn_courtyard",
    name_km: "ទីធ្លាស្មៅបៃតង",
    category: "landscape_and_agro",
    zone: "front",
    radius: 0.56,
    promptByMode: {
      planning: "open courtyard grass lawn footprint marked for drainage slope",
      active_construction: "leveled front yard soil being graded and prepped for turf",
      completed_estate: "trimmed emerald front lawn courtyard open and uncluttered",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "grading",
      completed_estate: "lush_maintained",
    },
    stagePropType: "plant_bush",
  },
  vegetable_beds: {
    name_en: "vegetable_beds",
    name_km: "សួនបន្លែ",
    category: "landscape_and_agro",
    zone: "rear_left",
    radius: 0.68,
    promptByMode: {
      planning: "neat raised vegetable plot grid mapped in sunlit rear-left zone",
      active_construction: "fresh timber raised vegetable beds filled with dark rich compost soil",
      completed_estate: "raised wooden vegetable beds thriving with leafy greens and herbs",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "bed_building",
      completed_estate: "active_growth",
    },
    stagePropType: "veg_cabbage",
  },
  fruit_orchard: {
    name_en: "fruit_orchard",
    name_km: "ដំណាំហូបផ្លែ",
    category: "landscape_and_agro",
    zone: "rear_right",
    radius: 0.74,
    promptByMode: {
      planning: "spaced orchard planting pits laid out in rear-right yard",
      active_construction: "young mango and coconut saplings staked along orchard rows",
      completed_estate: "productive tropical fruit orchard with mango, banana, and coconut trees",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "saplings_planted",
      completed_estate: "mature_fruiting",
    },
    stagePropType: "fruit_mango",
  },
  fruit_coconut: {
    name_en: "fruit_coconut",
    name_km: "ដើមដូង/ចេក",
    category: "landscape_and_agro",
    zone: "rear_right",
    radius: 0.52,
    promptByMode: {
      planning: "coconut and banana tree perimeter markers",
      active_construction: "staked young coconut and banana plants beside rear fence",
      completed_estate: "tall swaying coconut palm and lush banana clump near the orchard",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "planted",
      completed_estate: "active_growth",
    },
    stagePropType: "fruit_coconut",
  },
  irrigation_system: {
    name_en: "irrigation_system",
    name_km: "ប្រព័ន្ធស្រោចស្រព",
    category: "landscape_and_agro",
    zone: "rear",
    radius: 0.42,
    promptByMode: {
      planning: "water-saving drip irrigation line layout connecting rear beds and trees",
      active_construction: "black PE drip irrigation manifolds laid neatly across vegetable plots",
      completed_estate: "clean automated drip irrigation lines watering garden beds and fruit trees",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "installing",
      completed_estate: "active_operation",
    },
  },
  compost_bin: {
    name_en: "compost_bin",
    name_km: "ធុងជីកំប៉ុស្ត",
    category: "landscape_and_agro",
    zone: "rear_left",
    radius: 0.36,
    promptByMode: {
      planning: "compost station marked beside vegetable zone",
      active_construction: "slatted timber compost bin assembled near garden corner",
      completed_estate: "tidy wooden compost bin nestled discreetly behind vegetable beds",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "assembled",
      completed_estate: "active_composting",
    },
  },
  garden_pond: {
    name_en: "garden_pond",
    name_km: "ស្រះឈូក",
    category: "landscape_and_agro",
    zone: "right_side",
    radius: 0.62,
    promptByMode: {
      planning: "small cooling lotus pond basin outlined in right-side garden",
      active_construction: "lined lotus pond basin edged with smooth river rocks",
      completed_estate: "clear tranquil lotus pond bordered by stones and aquatic ferns",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "excavated",
      completed_estate: "filled_blooming",
    },
    stagePropType: "plant_lotus",
  },

  // === construction_equipment (mapped verbatim from EQUIPMENT AUTO-MAPPER) ===
  excavator: {
    name_en: "excavator",
    name_km: "គ្រឿងចក្រអេស្កាវ៉ាទ័រ",
    category: "construction_equipment",
    zone: "front",
    radius: 0.68,
    promptByMode: {
      planning: "compact yellow excavator marked on staging pad",
      active_construction: "yellow hydraulic excavator grading earth along the front yard corridor",
      completed_estate: "hidden",
    },
    stateByMode: {
      planning: "scheduled",
      active_construction: "active_earthworks",
      completed_estate: "removed",
    },
  },
  bulldozer: {
    name_en: "bulldozer",
    name_km: "គ្រឿងចក្រឈូសដី",
    category: "construction_equipment",
    zone: "front",
    radius: 0.68,
    promptByMode: {
      planning: "bulldozer access zone designated near driveway entrance",
      active_construction: "crawler bulldozer leveling topsoil for road and yard base",
      completed_estate: "hidden",
    },
    stateByMode: {
      planning: "scheduled",
      active_construction: "active_grading",
      completed_estate: "removed",
    },
  },
  compactor: {
    name_en: "compactor",
    name_km: "ម៉ាស៊ីនកិនបង្ហាប់ដី",
    category: "construction_equipment",
    zone: "front",
    radius: 0.45,
    promptByMode: {
      planning: "soil compaction stage noted for driveway",
      active_construction: "vibratory roller compactor packing gravel sub-base",
      completed_estate: "hidden",
    },
    stateByMode: {
      planning: "scheduled",
      active_construction: "active_compacting",
      completed_estate: "removed",
    },
  },
  dump_truck: {
    name_en: "dump_truck",
    name_km: "ឡានដឹកដី/ខ្សាច់",
    category: "construction_equipment",
    zone: "front",
    radius: 0.72,
    promptByMode: {
      planning: "material drop-off bay planned beside gate",
      active_construction: "heavy dump truck parked cleanly outside driveway delivering sand and gravel",
      completed_estate: "hidden",
    },
    stateByMode: {
      planning: "scheduled",
      active_construction: "delivering_materials",
      completed_estate: "removed",
    },
  },
  concrete_mixer: {
    name_en: "concrete_mixer",
    name_km: "ម៉ាស៊ីនលាយស៊ីម៉ងត៍",
    category: "construction_equipment",
    zone: "right_side",
    radius: 0.52,
    promptByMode: {
      planning: "concrete mixing corner allocated near utility side",
      active_construction: "orange drum concrete mixer operating beside aggregate sacks",
      completed_estate: "hidden",
    },
    stateByMode: {
      planning: "scheduled",
      active_construction: "mixing",
      completed_estate: "removed",
    },
  },
  rebar_bender: {
    name_en: "rebar_bender",
    name_km: "ម៉ាស៊ីនពត់ដែក",
    category: "construction_equipment",
    zone: "right_side",
    radius: 0.42,
    promptByMode: {
      planning: "steel fabrication table marked",
      active_construction: "rebar bender station with neatly bundled steel reinforcement rods",
      completed_estate: "hidden",
    },
    stateByMode: {
      planning: "scheduled",
      active_construction: "active_steelwork",
      completed_estate: "removed",
    },
  },
  scaffolding: {
    name_en: "scaffolding",
    name_km: "រន្ទាសាងសង់",
    category: "construction_equipment",
    zone: "center",
    radius: 0.52,
    promptByMode: {
      planning: "scaffolding safety clearance noted around main house",
      active_construction: "galvanized steel tube scaffolding wrapped safely around house facade",
      completed_estate: "hidden",
    },
    stateByMode: {
      planning: "scheduled",
      active_construction: "erected",
      completed_estate: "removed",
    },
  },
  crane: {
    name_en: "crane",
    name_km: "រថយន្តស្ទូច",
    category: "construction_equipment",
    zone: "right_side",
    radius: 0.72,
    promptByMode: {
      planning: "lifting crane clearance arc plotted",
      active_construction: "compact mobile crane lifting roof trusses into place",
      completed_estate: "hidden",
    },
    stateByMode: {
      planning: "scheduled",
      active_construction: "lifting_trusses",
      completed_estate: "removed",
    },
  },
  laser_level: {
    name_en: "laser_level",
    name_km: "ឧបករណ៍វាស់ឡាស៊ែរ",
    category: "construction_equipment",
    zone: "center",
    radius: 0.3,
    promptByMode: {
      planning: "tripod surveying laser level aligned across stakes",
      active_construction: "tripod-mounted rotary laser level verifying slab elevation",
      completed_estate: "hidden",
    },
    stateByMode: {
      planning: "surveying",
      active_construction: "active_leveling",
      completed_estate: "removed",
    },
  },
  trowel: {
    name_en: "trowel",
    name_km: "ស្លាបព្រាបូក",
    category: "construction_equipment",
    zone: "perimeter",
    radius: 0.25,
    promptByMode: {
      planning: "masonry hand tool kit listed",
      active_construction: "stainless steel masonry trowels beside brick fence course",
      completed_estate: "hidden",
    },
    stateByMode: {
      planning: "listed",
      active_construction: "in_use",
      completed_estate: "removed",
    },
  },
  mortar_pan: {
    name_en: "mortar_pan",
    name_km: "ខ្ទះលាយកំបោរ",
    category: "construction_equipment",
    zone: "perimeter",
    radius: 0.28,
    promptByMode: {
      planning: "mortar station scheduled",
      active_construction: "mortar pan holding fresh cement mix beside fence wall",
      completed_estate: "hidden",
    },
    stateByMode: {
      planning: "listed",
      active_construction: "in_use",
      completed_estate: "removed",
    },
  },
  brick_cutter: {
    name_en: "brick_cutter",
    name_km: "ម៉ាស៊ីនកាត់ឥដ្ឋ",
    category: "construction_equipment",
    zone: "perimeter",
    radius: 0.35,
    promptByMode: {
      planning: "masonry cutting corner assigned",
      active_construction: "table brick cutter staged neatly beside pallet of red bricks",
      completed_estate: "hidden",
    },
    stateByMode: {
      planning: "scheduled",
      active_construction: "active_cutting",
      completed_estate: "removed",
    },
  },
  welding_torch: {
    name_en: "welding_torch",
    name_km: "ឧបករណ៍ផ្សារដែក",
    category: "construction_equipment",
    zone: "front",
    radius: 0.3,
    promptByMode: {
      planning: "gate steelwork weld checklist noted",
      active_construction: "portable welding torch kit fabricating steel gate hinges",
      completed_estate: "hidden",
    },
    stateByMode: {
      planning: "scheduled",
      active_construction: "active_welding",
      completed_estate: "removed",
    },
  },
  shovel: {
    name_en: "shovel",
    name_km: "ចបជីក/ប៉ែល",
    category: "construction_equipment",
    zone: "storage_shed",
    radius: 0.25,
    promptByMode: {
      planning: "garden shovel allocated in shed rack",
      active_construction: "steel garden shovel leaning near vegetable bed prep",
      completed_estate: "clean garden shovel racked neatly inside the storage shed",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "in_use",
      completed_estate: "stored_in_shed",
    },
  },
  hoe: {
    name_en: "hoe",
    name_km: "ចបកាប់",
    category: "construction_equipment",
    zone: "storage_shed",
    radius: 0.25,
    promptByMode: {
      planning: "soil hoe included in agro tool list",
      active_construction: "wooden-handled hoe resting beside raised vegetable beds",
      completed_estate: "garden hoe stored neatly on wall hooks inside the shed",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "in_use",
      completed_estate: "stored_in_shed",
    },
  },
  wheelbarrow: {
    name_en: "wheelbarrow",
    name_km: "រទេះរុញដី",
    category: "construction_equipment",
    zone: "storage_shed",
    radius: 0.38,
    promptByMode: {
      planning: "utility wheelbarrow staged in shed plan",
      active_construction: "sturdy wheelbarrow transporting compost and sand cleanly",
      completed_estate: "tidy garden wheelbarrow parked neatly beside the storage shed",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "in_use",
      completed_estate: "stored_in_shed",
    },
  },
  pruning_shears: {
    name_en: "pruning_shears",
    name_km: "កន្ត្រៃកាត់មែក",
    category: "construction_equipment",
    zone: "storage_shed",
    radius: 0.22,
    promptByMode: {
      planning: "orchard pruning kit listed",
      active_construction: "hand pruning shears ready in garden tool caddy",
      completed_estate: "pruning shears kept organized on the storage shed shelf",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "in_use",
      completed_estate: "stored_in_shed",
    },
  },
  drip_irrigation_kit: {
    name_en: "drip_irrigation_kit",
    name_km: "ឈុតទុយោស្រោចស្រព",
    category: "construction_equipment",
    zone: "rear_left",
    radius: 0.32,
    promptByMode: {
      planning: "drip irrigation tubing coil allocated for agro plots",
      active_construction: "drip irrigation kit laid neatly along raised beds",
      completed_estate: "active drip irrigation kit watering vegetable beds and spare reel in shed",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "installing",
      completed_estate: "active_maintenance",
    },
  },
  trellis_poles: {
    name_en: "trellis_poles",
    name_km: "បង្គោលទ្រើងវល្លិ",
    category: "construction_equipment",
    zone: "rear_left",
    radius: 0.34,
    promptByMode: {
      planning: "bamboo trellis frames planned over vegetable plots",
      active_construction: "bamboo trellis poles lashed over climbing bean beds",
      completed_estate: "sturdy bamboo trellis poles supporting climbing vegetables cleanly",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "erected",
      completed_estate: "in_use_garden",
    },
  },

  // === props_and_utilities ===
  solar_lights: {
    name_en: "solar_lights",
    name_km: "អំពូលសូឡាបំភ្លឺផ្លូវ",
    category: "props_and_utilities",
    zone: "perimeter",
    radius: 0.32,
    promptByMode: {
      planning: "solar pathway lamp posts dotted along front driveway and perimeter",
      active_construction: "temporary site work floodlights plus solar bollard bases",
      completed_estate: "warm solar pillar lights illuminating the gate, driveway, and garden path",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "temp_installed",
      completed_estate: "active_lit",
    },
    stagePropType: "plant_lantern",
  },
  water_tank: {
    name_en: "water_tank",
    name_km: "ធុងស្តុកទឹក",
    category: "props_and_utilities",
    zone: "rear",
    radius: 0.44,
    promptByMode: {
      planning: "elevated water tank pad marked behind house",
      active_construction: "stainless steel water tank erected on rear utility stand",
      completed_estate: "clean rear stainless water storage tank connected to garden drip system",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "installing",
      completed_estate: "active_connected",
    },
    stagePropType: "kitchen_water_jar",
  },
  drainage_channel: {
    name_en: "drainage_channel",
    name_km: "ប្រព័ន្ធលូបង្ហូរទឹក",
    category: "props_and_utilities",
    zone: "perimeter",
    radius: 0.34,
    promptByMode: {
      planning: "perimeter stormwater drainage slope arrows drawn",
      active_construction: "precast concrete U-drainage trench running neatly beside driveway",
      completed_estate: "clean grated stormwater drainage channel along driveway and roof eaves",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "trenching",
      completed_estate: "completed_clear",
    },
  },
  waste_bin: {
    name_en: "waste_bin",
    name_km: "ធុងសំរាមញែកប្រភេទ",
    category: "props_and_utilities",
    zone: "right_side",
    radius: 0.28,
    promptByMode: {
      planning: "covered waste bin alcove assigned beside gate",
      active_construction: "clean site debris skip separated from garden soil",
      completed_estate: "neat dual sorting waste bins tucked in a shaded corner beside the gate",
    },
    stateByMode: {
      planning: "planned",
      active_construction: "active_sorting",
      completed_estate: "placed_neat",
    },
  },
};

const ZONE_ANCHORS: Readonly<Record<SiteSpatialZone, { x: number; z: number }>> = {
  center: { x: 0, z: -0.35 },
  front: { x: 0, z: 1.85 },
  rear: { x: 0.05, z: -2.2 },
  rear_left: { x: -2.05, z: -2.1 },
  rear_right: { x: 2.15, z: -2.1 },
  left_side: { x: -2.65, z: 0.25 },
  right_side: { x: 2.85, z: 0.25 },
  perimeter: { x: -2.2, z: 2.25 },
  storage_shed: { x: -3.55, z: -2.05 },
};

// Dedicated architectural layout slots on the blueprint so major zones align cleanly with zero clutter
const NAMED_BLUEPRINT_SLOTS: Readonly<Record<string, { x: number; z: number }>> = {
  main_house: { x: 0, z: -0.35 },
  khmer_stilt_house: { x: 0, z: -0.35 },
  roof_eaves: { x: 0, z: -0.35 },
  windows: { x: 0, z: -0.35 },
  porch: { x: 0, z: 0.6 },
  driveway: { x: 0, z: 1.7 },
  main_gate: { x: 0, z: 2.65 },
  main_road: { x: 0, z: 3.15 },
  lawn_courtyard: { x: -2.15, z: 1.6 },
  ornamental_garden: { x: -2.6, z: 0.0 },
  garden_walkway: { x: -1.75, z: 0.72 },
  garden_bench: { x: -3.55, z: 0.62 },
  parking_bay: { x: 2.55, z: 1.5 },
  garden_pond: { x: 2.95, z: -0.1 },
  storage_shed: { x: -3.55, z: -2.05 },
  vegetable_beds: { x: -1.75, z: -2.1 },
  compost_bin: { x: -2.85, z: -1.2 },
  trellis_poles: { x: -0.75, z: -1.45 },
  drip_irrigation_kit: { x: -1.75, z: -1.3 },
  fruit_orchard: { x: 1.9, z: -2.1 },
  fruit_coconut: { x: 3.45, z: -2.0 },
  irrigation_system: { x: 1.25, z: -1.35 },
  water_tank: { x: 0.05, z: -2.25 },
  fence: { x: -3.65, z: 2.35 },
  fence_pillars: { x: 3.65, z: 2.35 },
  solar_lights: { x: 1.65, z: 2.45 },
  drainage_channel: { x: -1.7, z: 2.45 },
  waste_bin: { x: 3.55, z: 0.85 },
};

// Real 3D stage layout matching STORY3D_SCENE_PROP_CATALOG ringRadius so props never collide in Three.js
const REAL_3D_PROP_SLOTS: Readonly<
  Partial<Record<Story3DScenePropType, { x: number; z: number; radius: number; scale: number }>>
> = {
  house_modern: { x: 0, z: -2.2, radius: 1.55, scale: 1.0 },
  house_khmer_stilt: { x: 0, z: -2.2, radius: 1.5, scale: 1.0 },
  house_cottage: { x: -8.6, z: -5.8, radius: 1.45, scale: 0.92 },
  road_cobble: { x: 0, z: 2.4, radius: 1.45, scale: 0.95 },
  gate_khmer_arch: { x: 0, z: 6.2, radius: 1.55, scale: 1.0 },
  road_asphalt: { x: 0, z: 10.2, radius: 1.6, scale: 1.05 },
  fence_brick_wall: { x: -4.8, z: 6.2, radius: 1.35, scale: 0.95 },
  plant_lantern: { x: 3.6, z: 5.4, radius: 0.65, scale: 0.95 },
  plant_bush: { x: -4.5, z: 2.5, radius: 0.9, scale: 0.95 },
  plant_flower_bed: { x: -4.6, z: -0.9, radius: 0.88, scale: 1.0 },
  plant_lotus: { x: 5.6, z: 0.2, radius: 0.85, scale: 1.0 },
  kitchen_water_jar: { x: 0, z: -6.6, radius: 0.72, scale: 1.0 },
  veg_cabbage: { x: -4.2, z: -7.0, radius: 0.95, scale: 1.05 },
  fruit_mango: { x: 4.6, z: -6.8, radius: 1.15, scale: 1.0 },
  fruit_coconut: { x: 8.6, z: -5.2, radius: 1.05, scale: 1.0 },
};

const STRUCTURAL_ANCHOR_NAMES = new Set([
  "main_house",
  "khmer_stilt_house",
  "porch",
  "driveway",
  "main_gate",
  "main_road",
  "roof_eaves",
  "windows",
]);

function hasAny(text: string, tokens: readonly string[]): boolean {
  return tokens.some((t) => text.includes(t));
}

export function detectHouseFacing(
  rawPrompt: string,
  override?: CompassDirection | "auto"
): CompassDirection {
  if (override && override !== "auto") return override;
  const text = rawPrompt.toLowerCase();
  if (hasAny(text, ["បែរទៅជើង", "បែរមុខទៅជើង", "ទិសខាងជើង", "facing north", "north-facing", "face north"])) {
    return "N";
  }
  if (hasAny(text, ["បែរទៅត្បូង", "បែរមុខទៅត្បូង", "ទិសខាងត្បូង", "facing south", "south-facing", "face south"])) {
    return "S";
  }
  if (hasAny(text, ["បែរទៅលិច", "បែរមុខទៅលិច", "ទិសខាងលិច", "facing west", "west-facing", "face west"])) {
    return "W";
  }
  if (hasAny(text, ["បែរទៅកើត", "បែរមុខទៅកើត", "ទិសខាងកើត", "facing east", "east-facing", "face east"])) {
    return "E";
  }
  // Traditional auspicious Khmer default: face East for warm morning sun
  return "E";
}

function rotateCompassFromFront(
  frontFacing: CompassDirection,
  localTurnDeg: number
): CompassDirection {
  const order: readonly CompassDirection[] = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const startIdx = order.indexOf(frontFacing);
  const steps = Math.round(localTurnDeg / 45);
  const idx = ((startIdx + steps) % 8 + 8) % 8;
  return order[idx];
}

function resolveBlueprintOrientation(
  nameEn: string,
  category: SiteZoneCategory,
  zone: SiteSpatialZone,
  frontFacing: CompassDirection
): {
  facingDir: CompassDirection;
  facingLabelKm: string;
  facingArrowDeg: number;
  stageRotationDeg: number;
  placementReasonKm: string;
  blueprintW: number;
  blueprintH: number;
  blueprintShape: BlueprintShapeKind;
} {
  // Blueprint convention: bottom (+Z) is front road/gate; arrow 90° points down (front), 270° up (rear), 0° right, 180° left.
  if (nameEn === "main_house" || nameEn === "khmer_stilt_house") {
    return {
      facingDir: frontFacing,
      facingLabelKm: `បែរទៅ${COMPASS_DIRECTION_META[frontFacing].labelKm} (ចេញផ្លូវមុខ)`,
      facingArrowDeg: 90,
      stageRotationDeg: 0,
      placementReasonKm: "ដាក់កណ្ដាលដី ឱ្យមុខផ្ទះទល់មុខខ្លោងទ្វារ & ផ្លូវចូល ទទួលខ្យល់/ពន្លឺល្អ",
      blueprintW: 2.35,
      blueprintH: 1.5,
      blueprintShape: "house",
    };
  }
  if (nameEn === "porch") {
    return {
      facingDir: frontFacing,
      facingLabelKm: `បែរទៅ${COMPASS_DIRECTION_META[frontFacing].labelKm} (មើលទីធ្លា)`,
      facingArrowDeg: 90,
      stageRotationDeg: 0,
      placementReasonKm: "តភ្ជាប់ខាងមុខផ្ទះ បែរមុខចេញទៅទីធ្លាស្មៅ & ផ្លូវចូល",
      blueprintW: 1.35,
      blueprintH: 0.45,
      blueprintShape: "house",
    };
  }
  if (nameEn === "main_gate") {
    return {
      facingDir: frontFacing,
      facingLabelKm: `បើកទៅ${COMPASS_DIRECTION_META[frontFacing].labelKm}`,
      facingArrowDeg: 90,
      stageRotationDeg: 0,
      placementReasonKm: "ចំអ័ក្សផ្លូវចូលមុខផ្ទះ ងាយបើកទទួលភ្ញៀវ/រថយន្ត",
      blueprintW: 1.25,
      blueprintH: 0.42,
      blueprintShape: "gate",
    };
  }
  if (nameEn === "main_road") {
    return {
      facingDir: rotateCompassFromFront(frontFacing, 90),
      facingLabelKm: "រត់កាត់មុខដី (ស្របរបង)",
      facingArrowDeg: 0,
      stageRotationDeg: 0,
      placementReasonKm: "ខាងក្រៅរបងមុខផ្ទះ ភ្ជាប់ចូលខ្លោងទ្វារធំ",
      blueprintW: 3.8,
      blueprintH: 0.56,
      blueprintShape: "road",
    };
  }
  if (nameEn === "driveway") {
    return {
      facingDir: rotateCompassFromFront(frontFacing, 180),
      facingLabelKm: "នាំចូលទៅមុខផ្ទះ",
      facingArrowDeg: 270,
      stageRotationDeg: 90,
      placementReasonKm: "ភ្ជាប់ពីខ្លោងទ្វារត្រង់ចូលរានហាល & ចំណតរថយន្ត",
      blueprintW: 1.0,
      blueprintH: 1.15,
      blueprintShape: "driveway",
    };
  }
  if (nameEn === "parking_bay") {
    const dir = frontFacing;
    return {
      facingDir: dir,
      facingLabelKm: `ចូល/ចេញទៅ${COMPASS_DIRECTION_META[dir].shortKm}`,
      facingArrowDeg: 90,
      stageRotationDeg: 0,
      placementReasonKm: "ចំហៀងស្ដាំជិតខ្លោងទ្វារ មិនបាំងទេសភាពមុខផ្ទះ",
      blueprintW: 1.25,
      blueprintH: 0.9,
      blueprintShape: "parking",
    };
  }
  if (nameEn === "fence" || nameEn === "fence_pillars") {
    return {
      facingDir: frontFacing,
      facingLabelKm: "ព័ទ្ធជុំវិញព្រំដី",
      facingArrowDeg: 90,
      stageRotationDeg: 0,
      placementReasonKm: "កំណត់ព្រំដី និងការពារសុវត្ថិភាពជុំវិញទីតាំង",
      blueprintW: 1.05,
      blueprintH: 0.28,
      blueprintShape: "fence",
    };
  }
  if (nameEn === "ornamental_garden" || nameEn === "garden_bench") {
    const dir = rotateCompassFromFront(frontFacing, -90);
    return {
      facingDir: dir,
      facingLabelKm: "បែររកផ្លូវដើរ & មុខផ្ទះ",
      facingArrowDeg: 0,
      stageRotationDeg: 0,
      placementReasonKm: "ចំហៀងឆ្វេងខាងមុខ លម្អទេសភាពមើលពីរានហាល",
      blueprintW: 1.25,
      blueprintH: 0.88,
      blueprintShape: "garden",
    };
  }
  if (nameEn === "vegetable_beds" || nameEn === "trellis_poles" || nameEn === "drip_irrigation_kit") {
    const dir = rotateCompassFromFront(frontFacing, 135);
    return {
      facingDir: dir,
      facingLabelKm: "បែររកពន្លឺថ្ងៃ & ផ្លូវដើរ",
      facingArrowDeg: 90,
      stageRotationDeg: 0,
      placementReasonKm: "ក្រោយ-ឆ្វេង ទទួលពន្លឺថ្ងៃល្អ ជិតរោងទុកឧបករណ៍ & ធុងទឹក",
      blueprintW: nameEn === "vegetable_beds" ? 1.45 : 0.7,
      blueprintH: nameEn === "vegetable_beds" ? 0.92 : 0.45,
      blueprintShape: "vegetable",
    };
  }
  if (nameEn === "fruit_orchard" || nameEn === "fruit_coconut") {
    const dir = rotateCompassFromFront(frontFacing, -135);
    return {
      facingDir: dir,
      facingLabelKm: "បែរជ្រកម្លប់ឱ្យផ្ទះ",
      facingArrowDeg: 180,
      stageRotationDeg: 0,
      placementReasonKm: "ក្រោយ-ស្ដាំ ដាំជាជួរជួយបាំងខ្យល់ និងផ្ដល់ម្លប់ត្រជាក់",
      blueprintW: nameEn === "fruit_orchard" ? 1.55 : 0.95,
      blueprintH: nameEn === "fruit_orchard" ? 1.0 : 0.75,
      blueprintShape: "orchard",
    };
  }
  if (nameEn === "garden_pond") {
    const dir = rotateCompassFromFront(frontFacing, 90);
    return {
      facingDir: dir,
      facingLabelKm: "បែររកផ្ទះ (នាំខ្យល់ត្រជាក់)",
      facingArrowDeg: 180,
      stageRotationDeg: 0,
      placementReasonKm: "ចំហៀងស្ដាំ ជួយបន្ថយកម្ដៅមុនខ្យល់បក់ចូលផ្ទះ",
      blueprintW: 1.25,
      blueprintH: 0.88,
      blueprintShape: "pond",
    };
  }
  if (nameEn === "storage_shed") {
    const dir = rotateCompassFromFront(frontFacing, -90);
    return {
      facingDir: dir,
      facingLabelKm: "ទ្វារបែរទៅសួនបន្លែ",
      facingArrowDeg: 0,
      stageRotationDeg: 90,
      placementReasonKm: "ជ្រុងក្រោយ-ឆ្វេង ងាយយកឧបករណ៍ថែសួន និងមិនបាំងផ្ទះ",
      blueprintW: 1.0,
      blueprintH: 0.72,
      blueprintShape: "shed",
    };
  }
  if (category === "construction_equipment") {
    return {
      facingDir: frontFacing,
      facingLabelKm: "បែរទៅតំបន់ការងារ",
      facingArrowDeg: zone === "right_side" ? 180 : 270,
      stageRotationDeg: 0,
      placementReasonKm:
        zone === "storage_shed"
          ? "រក្សាទុកក្នុងរោងទុកឧបករណ៍ជ្រុងក្រោយ"
          : "ដាក់ជ្រុងការងារខាងក្រៅផ្ទះ ងាយចេញចូល និងសុវត្ថិភាព",
      blueprintW: 0.78,
      blueprintH: 0.5,
      blueprintShape: "equipment",
    };
  }

  return {
    facingDir: frontFacing,
    facingLabelKm: "តម្រង់តាមអ័ក្សតំបន់",
    facingArrowDeg: zone === "rear" || zone === "rear_left" || zone === "rear_right" ? 90 : 0,
    stageRotationDeg: 0,
    placementReasonKm:
      zone === "perimeter"
        ? "ដាក់តាមបណ្ដោយរបង និងផ្លូវចូល"
        : zone === "rear"
        ? "ដាក់ខាងក្រោយផ្ទះ ជិតបណ្ដាញទឹក/លូ"
        : "រៀបចំតម្រង់តាមអ័ក្សតំបន់ដើម្បីកុំឱ្យជាន់គ្នា",
    blueprintW: 0.72,
    blueprintH: 0.46,
    blueprintShape: "utility",
  };
}

export function detectSiteMode(
  rawPrompt: string,
  overrideMode?: SiteMode | "auto"
): SiteMode {
  if (overrideMode && overrideMode !== "auto") return overrideMode;
  const text = rawPrompt.toLowerCase();
  if (
    hasAny(text, [
      "completed_estate",
      "completed",
      "finished",
      "lived_in",
      "lived in",
      "move in",
      "ready to live",
      "រួចរាល់",
      "សាងសង់រួច",
      "រស់នៅ",
      "ផ្ទះស្អាតរួច",
      "ដំណើរការរួច",
    ])
  ) {
    return "completed_estate";
  }
  if (
    hasAny(text, [
      "planning",
      "blueprint",
      "masterplan",
      "site plan",
      "concept",
      "layout plan",
      "គម្រោង",
      "ប្លង់",
      "រៀបចំផែនការ",
    ])
  ) {
    return "planning";
  }
  return "active_construction";
}

function separateNonOverlappingNodes(nodes: SiteSpatialNode[]): SiteSpatialNode[] {
  const result = nodes.map((n) => ({ ...n }));
  const MIN_GAP = 0.14;
  const MAX_X = 4.15;
  const MAX_Z = 2.85;

  for (let iter = 0; iter < 54; iter++) {
    let moved = false;
    for (let i = 0; i < result.length; i++) {
      for (let j = i + 1; j < result.length; j++) {
        const a = result[i];
        const b = result[j];
        // Skip internal house sub-parts and anchored road/gate/porch/driveway from pushing the house apart
        if (STRUCTURAL_ANCHOR_NAMES.has(a.name_en) && STRUCTURAL_ANCHOR_NAMES.has(b.name_en)) {
          continue;
        }
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const dist = Math.hypot(dx, dz);
        const minDist = a.radius + b.radius + MIN_GAP;
        if (dist < minDist) {
          moved = true;
          const angle = dist > 0.0001 ? Math.atan2(dz, dx) : (i * 1.618 + j * 0.9) % (Math.PI * 2);
          const overlap = minDist - dist;
          const aFixed = STRUCTURAL_ANCHOR_NAMES.has(a.name_en) || a.name_en in NAMED_BLUEPRINT_SLOTS && !a.name_en.includes("tool") && a.category !== "construction_equipment";
          const bFixed = STRUCTURAL_ANCHOR_NAMES.has(b.name_en) || b.name_en in NAMED_BLUEPRINT_SLOTS && !b.name_en.includes("tool") && b.category !== "construction_equipment";
          const shiftA = STRUCTURAL_ANCHOR_NAMES.has(a.name_en) ? 0 : aFixed && !bFixed ? 0.05 : !aFixed && bFixed ? 0.95 : 0.5;
          const shiftB = STRUCTURAL_ANCHOR_NAMES.has(b.name_en) ? 0 : 1 - shiftA;
          a.x = Math.max(-MAX_X, Math.min(MAX_X, a.x - Math.cos(angle) * overlap * shiftA));
          a.z = Math.max(-MAX_Z, Math.min(MAX_Z, a.z - Math.sin(angle) * overlap * shiftA));
          b.x = Math.max(-MAX_X, Math.min(MAX_X, b.x + Math.cos(angle) * overlap * shiftB));
          b.z = Math.max(-MAX_Z, Math.min(MAX_Z, b.z + Math.sin(angle) * overlap * shiftB));
        }
      }
    }
    if (!moved) break;
  }

  return result.map((n) => ({
    ...n,
    x: Number(n.x.toFixed(2)),
    z: Number(n.z.toFixed(2)),
  }));
}

export function extractSiteAndZones(
  userPrompt: string,
  options: { siteModeOverride?: SiteMode | "auto"; houseFacingOverride?: CompassDirection | "auto" } = {}
): SiteExtractionBundle {
  const raw = userPrompt.trim();
  const text = raw.toLowerCase();
  const siteMode = detectSiteMode(raw, options.siteModeOverride);
  const houseFacing = detectHouseFacing(raw, options.houseFacingOverride);

  const explicitKeys = new Set<string>();
  const inferredKeys = new Set<string>();

  const hasKhmerStilt = hasAny(text, ["ផ្ទះឈើ", "ផ្ទះខ្មែរ", "stilt house", "traditional khmer"]);
  const hasHouse =
    hasKhmerStilt ||
    hasAny(text, ["ផ្ទះ", "វីឡា", "អគារ", "បន្ទប់", "house", "villa", "home", "building", "porch", "roof"]);
  const hasRoad = hasAny(text, ["ផ្លូវ", "ថ្នល់", "ចំណត", "road", "driveway", "street", "parking", "earthwork", "grading"]);
  const hasYard = hasAny(text, ["ទីធ្លា", "ធ្លា", "ស្មៅ", "yard", "courtyard", "lawn", "lot"]);
  const hasFence = hasAny(text, ["របង", "ជញ្ជាំង", "fence", "wall", "masonry", "boundary"]);
  const hasGate = hasAny(text, ["ខ្លោងទ្វារ", "ខ្លោងទ្វា", "ទ្វារ", "gate", "entrance"]);
  const hasOrnamentalGarden = hasAny(text, [
    "សួនច្បារ",
    "សួនផ្កា",
    "ផ្កា",
    "garden",
    "flower",
    "ornamental",
    "landscape",
  ]);
  const hasVegetableGarden = hasAny(text, [
    "សួនបន្លែ",
    "បន្លែ",
    "vegetable",
    "veggie",
    "herb",
    "bed",
    "plot",
    "trellis",
  ]);
  const hasFruitTrees = hasAny(text, [
    "ដំណាំហូបផ្លែ",
    "ផ្លែឈើ",
    "ដើមស្វាយ",
    "ដើមដូង",
    "ដើមចេក",
    "fruit",
    "orchard",
    "mango",
    "coconut",
    "banana",
  ]);
  const hasPond = hasAny(text, ["ស្រះ", "ឈូក", "pond", "lotus", "water feature"]);
  const hasUtilities = hasAny(text, [
    "ភ្លើង",
    "អំពូល",
    "សូឡា",
    "ធុងទឹក",
    "លូ",
    "ធុងសំរាម",
    "light",
    "solar",
    "water tank",
    "drain",
    "waste",
    "trash",
    "utility",
    "utilities",
  ]);
  const hasToolsKeyword = hasAny(text, [
    "គ្រឿងចក្រ",
    "ឧបករណ៍",
    "រន្ទា",
    "ឡានដឹក",
    "អេស្កាវ៉ាទ័រ",
    "excavator",
    "bulldozer",
    "compactor",
    "truck",
    "crane",
    "mixer",
    "tool",
    "equipment",
    "construction",
    "build",
    "សាងសង់",
  ]);

  // Fallback comprehensive site if user submits a short/empty prompt
  const nothingMatched =
    !hasHouse &&
    !hasRoad &&
    !hasYard &&
    !hasFence &&
    !hasGate &&
    !hasOrnamentalGarden &&
    !hasVegetableGarden &&
    !hasFruitTrees &&
    !hasPond &&
    !hasUtilities &&
    !hasToolsKeyword;

  const effHouse = hasHouse || nothingMatched;
  const effRoad = hasRoad || nothingMatched;
  const effYard = hasYard || nothingMatched;
  const effFence = hasFence || nothingMatched;
  const effGate = hasGate || nothingMatched;
  const effOrnamental = hasOrnamentalGarden || nothingMatched;
  const effVegetable = hasVegetableGarden || nothingMatched;
  const effFruit = hasFruitTrees || nothingMatched;

  // Register explicit & inferred companion items
  if (effHouse) {
    const houseKey = hasKhmerStilt ? "khmer_stilt_house" : "main_house";
    (hasHouse ? explicitKeys : inferredKeys).add(houseKey);
    inferredKeys.add("roof_eaves");
    inferredKeys.add("porch");
    inferredKeys.add("windows");
    inferredKeys.add("drainage_channel");
  }
  if (effRoad) {
    (hasRoad ? explicitKeys : inferredKeys).add("main_road");
    inferredKeys.add("driveway");
    if (hasAny(text, ["ចំណត", "parking", "garage", "carport"]) || effHouse) {
      (hasAny(text, ["ចំណត", "parking"]) ? explicitKeys : inferredKeys).add("parking_bay");
    }
    inferredKeys.add("drainage_channel");
  }
  if (effYard) {
    (hasYard ? explicitKeys : inferredKeys).add("lawn_courtyard");
  }
  if (effFence) {
    (hasFence ? explicitKeys : inferredKeys).add("fence");
    inferredKeys.add("fence_pillars");
    inferredKeys.add("main_gate");
    inferredKeys.add("solar_lights");
  }
  if (effGate) {
    (hasGate ? explicitKeys : inferredKeys).add("main_gate");
  }
  if (effOrnamental) {
    (hasOrnamentalGarden ? explicitKeys : inferredKeys).add("ornamental_garden");
    inferredKeys.add("garden_walkway");
    inferredKeys.add("garden_bench");
  }
  if (effVegetable) {
    (hasVegetableGarden ? explicitKeys : inferredKeys).add("vegetable_beds");
    inferredKeys.add("irrigation_system");
    inferredKeys.add("compost_bin");
    inferredKeys.add("trellis_poles");
    inferredKeys.add("drip_irrigation_kit");
  }
  if (effFruit) {
    (hasFruitTrees ? explicitKeys : inferredKeys).add("fruit_orchard");
    if (hasAny(text, ["ដូង", "ចេក", "coconut", "banana"]) || nothingMatched) {
      inferredKeys.add("fruit_coconut");
    }
    inferredKeys.add("irrigation_system");
  }
  if (hasPond) {
    explicitKeys.add("garden_pond");
  }

  // Always include core utilities as realistic companions
  (hasUtilities ? explicitKeys : inferredKeys).add("solar_lights");
  (hasUtilities ? explicitKeys : inferredKeys).add("water_tank");
  inferredKeys.add("drainage_channel");
  inferredKeys.add("waste_bin");

  // EQUIPMENT AUTO-MAPPER
  const detectedGroups = {
    earthworksOrRoads: effRoad || effYard || hasAny(text, ["earthwork", "excavator", "bulldozer", "ឈូសដី"]),
    houseStructure: effHouse || hasAny(text, ["foundation", "concrete", "scaffolding", "គ្រឹះ", "សសរ"]),
    fenceOrMasonry: effFence || effGate || hasAny(text, ["masonry", "brick", "weld", "ឥដ្ឋ", "បូក"]),
    gardenOrAgro: effOrnamental || effVegetable || effFruit || hasPond,
  };

  const hiddenHeavyMachinery: string[] = [];
  const rawEquipmentKeys: string[] = [];

  if (detectedGroups.earthworksOrRoads) {
    rawEquipmentKeys.push(...EQUIPMENT_AUTO_MAPPER.earthworks);
  }
  if (detectedGroups.houseStructure) {
    rawEquipmentKeys.push(...EQUIPMENT_AUTO_MAPPER.structure);
  }
  if (detectedGroups.fenceOrMasonry) {
    rawEquipmentKeys.push(...EQUIPMENT_AUTO_MAPPER.masonry);
  }
  if (detectedGroups.gardenOrAgro) {
    rawEquipmentKeys.push(...EQUIPMENT_AUTO_MAPPER.garden_maintenance);
  }

  // Deduplicate equipment & enforce completed_estate rule
  const seenEquip = new Set<string>();
  for (const eq of rawEquipmentKeys) {
    if (seenEquip.has(eq)) continue;
    seenEquip.add(eq);
    if (siteMode === "completed_estate" && HEAVY_MACHINERY_SET.has(eq)) {
      hiddenHeavyMachinery.push(eq);
      continue;
    }
    if (siteMode === "completed_estate" && MAINTENANCE_GARDEN_TOOLS_SET.has(eq)) {
      inferredKeys.add("storage_shed");
    }
    (hasToolsKeyword ? explicitKeys : inferredKeys).add(eq);
  }

  // Merge explicit over inferred
  for (const k of explicitKeys) {
    inferredKeys.delete(k);
  }

  const orderedKeys = [...explicitKeys, ...inferredKeys].filter((k) => k in ASSET_DEFS);

  // Build spatial nodes using crisp architectural slots first, and ordered staging grid for equipment
  const zoneCounts = new Map<SiteSpatialZone, number>();
  let equipIdx = 0;
  const rawNodes: SiteSpatialNode[] = orderedKeys.map((key, idx) => {
    const def = ASSET_DEFS[key];
    const orient = resolveBlueprintOrientation(def.name_en, def.category, def.zone, houseFacing);
    const namedSlot = NAMED_BLUEPRINT_SLOTS[def.name_en];
    let x: number;
    let z: number;

    if (namedSlot) {
      x = namedSlot.x;
      z = namedSlot.z;
    } else if (def.category === "construction_equipment") {
      // Arrange equipment in a neat staging pad on the far right/left side strips (never on front porch/driveway)
      const col = equipIdx % 3;
      const row = Math.floor(equipIdx / 3);
      equipIdx += 1;
      const sideX = row % 2 === 0 ? -3.85 + col * 0.85 : 2.15 + col * 0.85;
      const laneZ = 2.0 + Math.floor(row / 2) * 0.52;
      x = sideX;
      z = Math.min(2.65, laneZ);
    } else {
      const zCount = zoneCounts.get(def.zone) ?? 0;
      zoneCounts.set(def.zone, zCount + 1);
      const anchor = ZONE_ANCHORS[def.zone];
      const ring = Math.floor(zCount / 3);
      const angle = zCount * 2.15 + idx * 0.17;
      const offsetDist = zCount === 0 ? 0 : 0.65 + ring * 0.45;
      x = anchor.x + Math.cos(angle) * offsetDist;
      z = anchor.z + Math.sin(angle) * offsetDist * 0.72;
    }

    return {
      id: `item_${idx + 1}`,
      category: def.category,
      name_km: def.name_km,
      name_en: def.name_en,
      zone: def.zone,
      state: def.stateByMode[siteMode],
      x,
      z,
      radius: def.radius,
      promptFragment: def.promptByMode[siteMode],
      inferred: inferredKeys.has(key),
      stagePropType: def.stagePropType,
      facingDir: orient.facingDir,
      facingLabelKm: orient.facingLabelKm,
      facingArrowDeg: orient.facingArrowDeg,
      stageRotationDeg: orient.stageRotationDeg,
      placementReasonKm: orient.placementReasonKm,
      blueprintW: orient.blueprintW,
      blueprintH: orient.blueprintH,
      blueprintShape: orient.blueprintShape,
    };
  });

  const layoutNodes = separateNonOverlappingNodes(rawNodes);

  // Assemble strict JSON schema output
  const zones: Record<SiteZoneCategory, string[]> = {
    perimeter_and_access: [],
    structure_and_house: [],
    landscape_and_agro: [],
    construction_equipment: [],
    props_and_utilities: [],
  };

  const auto_placements: SiteAutoPlacement[] = layoutNodes.map((n) => {
    zones[n.category].push(n.name_en);
    return {
      id: n.id,
      category: n.category,
      name_km: n.name_km,
      name_en: n.name_en,
      zone: n.zone,
      state: n.state,
      "3d_prompt_fragment": n.promptFragment,
    };
  });

  const modeLead =
    siteMode === "completed_estate"
      ? "16:9 photorealistic 3D architectural aerial-isometric estate view (completed & lived-in, zero heavy machinery, tools stored neatly in garden shed)"
      : siteMode === "planning"
      ? "16:9 clean 3D architectural site masterplan visualization (clearly staked zones, blueprint-ready spacing)"
      : "16:9 photorealistic 3D active construction site visualization (well-organized safe staging, crisp daylight)";

  const zoneSummaries = (
    [
      "structure_and_house",
      "perimeter_and_access",
      "landscape_and_agro",
      "construction_equipment",
      "props_and_utilities",
    ] as const
  )
    .map((cat) => {
      const items = auto_placements
        .filter((p) => p.category === cat)
        .map((p) => `${p["3d_prompt_fragment"]} (${p.zone})`);
      return items.length > 0 ? `${cat.replaceAll("_", " ")}: ${items.join(", ")}` : "";
    })
    .filter(Boolean)
    .join("; ");

  const master_3d_scene_prompt = `${modeLead}. Main house orientation: facing ${houseFacing} (${COMPASS_DIRECTION_META[houseFacing].labelKm}) straight toward the front gate and access road. Clean spatial separation with zero overlapping structures or equipment. ${zoneSummaries}. Natural tropical golden-hour lighting, cohesive perspective, realistic PBR materials, wide establishing composition.`;

  return {
    json: {
      site_mode: siteMode,
      aspect_ratio: "16:9",
      zones,
      auto_placements,
      master_3d_scene_prompt,
    },
    layoutNodes,
    hiddenHeavyMachinery,
    houseFacing,
    houseFacingLabelKm: COMPASS_DIRECTION_META[houseFacing].labelKm,
    detectedGroups,
    inferredCount: inferredKeys.size,
    explicitCount: explicitKeys.size,
  };
}

/**
 * Converts mapped extracted items into spacious, real-scale, strictly non-overlapping 3D stage props
 * aligned with STORY3D_SCENE_PROP_CATALOG radii so buildings, gates, roads, and trees never overlap.
 */
export function buildStagePropsFromExtraction(
  bundle: SiteExtractionBundle
): Story3DSceneProp[] {
  const placed: (Story3DSceneProp & { _radius: number })[] = [];
  const usedTypes = new Set<Story3DScenePropType>();

  for (const node of bundle.layoutNodes) {
    if (!node.stagePropType) continue;
    if (usedTypes.has(node.stagePropType)) continue;
    usedTypes.add(node.stagePropType);

    const realSlot = REAL_3D_PROP_SLOTS[node.stagePropType];
    const isBaseImported = node.origin === "base" && node.state === "existing_template";
    const scale =
      realSlot?.scale ??
      (node.category === "structure_and_house"
        ? 1.0
        : node.category === "perimeter_and_access"
        ? 0.95
        : 0.98);
    const x = isBaseImported ? node.x : realSlot ? realSlot.x : node.x * 2.2;
    const z = isBaseImported ? node.z : realSlot ? realSlot.z : node.z * 2.4;
    const radius = (realSlot?.radius ?? Math.max(0.8, node.radius * 1.35)) * scale;

    placed.push({
      id: `site_${node.id}_${node.stagePropType}`,
      propType: node.stagePropType,
      labelKm: `${node.name_km} (${node.facingDir})`,
      x: Number(Math.max(-14, Math.min(14, x)).toFixed(2)),
      z: Number(Math.max(-12, Math.min(14, z)).toFixed(2)),
      y: 0,
      rotationDeg: node.stageRotationDeg,
      scale,
      _radius: radius,
    });
  }

  // Final strict 3D collision-separation pass (ensuring >= 0.65m clearance between every pair of 3D meshes)
  const MIN_3D_GAP = 0.65;
  for (let iter = 0; iter < 48; iter++) {
    let moved = false;
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        const a = placed[i];
        const b = placed[j];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const dist = Math.hypot(dx, dz);
        const minDist = a._radius + b._radius + MIN_3D_GAP;
        if (dist < minDist) {
          moved = true;
          const angle = dist > 0.0001 ? Math.atan2(dz, dx) : (i * 1.7 + j * 0.8) % (Math.PI * 2);
          const overlap = minDist - dist;
          const aAnchor = a.propType === "house_modern" || a.propType === "house_khmer_stilt";
          const bAnchor = b.propType === "house_modern" || b.propType === "house_khmer_stilt";
          const shiftA = aAnchor ? 0 : bAnchor ? 1 : 0.5;
          const shiftB = bAnchor ? 0 : aAnchor ? 1 : 1 - shiftA;
          a.x = Math.max(-14, Math.min(14, a.x - Math.cos(angle) * overlap * shiftA));
          a.z = Math.max(-12, Math.min(14, a.z - Math.sin(angle) * overlap * shiftA));
          b.x = Math.max(-14, Math.min(14, b.x + Math.cos(angle) * overlap * shiftB));
          b.z = Math.max(-12, Math.min(14, b.z + Math.sin(angle) * overlap * shiftB));
        }
      }
    }
    if (!moved) break;
  }

  return placed.map(({ _radius: _ignored, ...prop }) => ({
    ...prop,
    x: Number(prop.x.toFixed(2)),
    z: Number(prop.z.toFixed(2)),
  }));
}

/**
 * Safely reads saved blueprints from localStorage (returns [] outside browser or on parse error).
 */
export function loadSavedBlueprints(): SavedSiteBlueprint[] {
  try {
    if (typeof window === "undefined" || !window.localStorage) return [];
    const raw = window.localStorage.getItem(SAVED_BLUEPRINTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedSiteBlueprint =>
        item &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        Array.isArray(item.nodes)
    );
  } catch {
    return [];
  }
}

export function persistSavedBlueprints(list: readonly SavedSiteBlueprint[]): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    window.localStorage.setItem(SAVED_BLUEPRINTS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

const PROP_TYPE_TO_ASSET_KEY: Readonly<Partial<Record<Story3DScenePropType, string>>> = {
  house_modern: "main_house",
  house_khmer_stilt: "khmer_stilt_house",
  house_cottage: "storage_shed",
  fence_brick_wall: "fence",
  gate_khmer_arch: "main_gate",
  road_cobble: "driveway",
  road_asphalt: "main_road",
  plant_flower_bed: "ornamental_garden",
  plant_bush: "lawn_courtyard",
  veg_cabbage: "vegetable_beds",
  fruit_mango: "fruit_orchard",
  fruit_coconut: "fruit_coconut",
  plant_lotus: "garden_pond",
  plant_lantern: "solar_lights",
  kitchen_water_jar: "water_tank",
};

/**
 * Converts existing 3D scene props into locked base blueprint nodes so users can extend
 * an already-built 3D scene without erasing existing structures.
 */
export function convertStagePropsToBaseNodes(
  props: readonly Story3DSceneProp[],
  houseFacing: CompassDirection = "E"
): SiteSpatialNode[] {
  return props.map((prop, idx) => {
    const assetKey = PROP_TYPE_TO_ASSET_KEY[prop.propType];
    const def = assetKey ? ASSET_DEFS[assetKey] : undefined;
    const category: SiteZoneCategory = def?.category ?? "props_and_utilities";
    const zone: SiteSpatialZone = def?.zone ?? (prop.z >= 1.2 ? "front" : prop.z <= -1.2 ? "rear" : prop.x < -1.2 ? "left_side" : prop.x > 1.2 ? "right_side" : "center");
    const nameEn = def?.name_en ?? prop.propType;
    const nameKm = prop.labelKm?.replace(/\s*\([NEWS]+\)\s*$/, "").trim() || def?.name_km || prop.propType;
    const orient = resolveBlueprintOrientation(nameEn, category, zone, houseFacing);
    return {
      id: `base_${idx + 1}_${prop.id}`,
      category,
      name_km: nameKm,
      name_en: nameEn,
      zone,
      state: "existing_template",
      x: Number(prop.x.toFixed(2)),
      z: Number(prop.z.toFixed(2)),
      radius: def?.radius ?? 0.55,
      promptFragment: def?.promptByMode.completed_estate ?? `existing ${nameEn} preserved from previous scene`,
      inferred: false,
      stagePropType: prop.propType,
      facingDir: orient.facingDir,
      facingLabelKm: orient.facingLabelKm,
      facingArrowDeg: orient.facingArrowDeg,
      stageRotationDeg: prop.rotationDeg ?? orient.stageRotationDeg,
      placementReasonKm: `រក្សាទុកពីផ្លង់/ឈុត 3D ចាស់ (${orient.placementReasonKm})`,
      blueprintW: orient.blueprintW,
      blueprintH: orient.blueprintH,
      blueprintShape: orient.blueprintShape,
      origin: "base",
    };
  });
}

function positionNewNodesAroundLockedBase(
  baseNodes: readonly SiteSpatialNode[],
  addedNodes: readonly SiteSpatialNode[]
): SiteSpatialNode[] {
  const locked = baseNodes.map((n) => ({ ...n, origin: "base" as const }));
  const placed = addedNodes.map((n) => ({ ...n, origin: "added" as const }));
  const MIN_GAP = 0.16;
  const MAX_X = 4.15;
  const MAX_Z = 3.05;

  for (let iter = 0; iter < 48; iter++) {
    let moved = false;
    // Push newly added nodes away from locked base nodes without moving locked nodes
    for (let i = 0; i < placed.length; i++) {
      const a = placed[i];
      for (let j = 0; j < locked.length; j++) {
        const b = locked[j];
        const dx = a.x - b.x;
        const dz = a.z - b.z;
        const dist = Math.hypot(dx, dz);
        const minDist = a.radius + b.radius + MIN_GAP;
        if (dist < minDist) {
          moved = true;
          const angle = dist > 0.0001 ? Math.atan2(dz, dx) : (i * 1.9 + j * 0.7) % (Math.PI * 2);
          const overlap = minDist - dist;
          a.x = Math.max(-MAX_X, Math.min(MAX_X, a.x + Math.cos(angle) * overlap));
          a.z = Math.max(-MAX_Z, Math.min(MAX_Z, a.z + Math.sin(angle) * overlap));
        }
      }
    }
    // Push newly added nodes away from each other
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        const a = placed[i];
        const b = placed[j];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const dist = Math.hypot(dx, dz);
        const minDist = a.radius + b.radius + MIN_GAP;
        if (dist < minDist) {
          moved = true;
          const angle = dist > 0.0001 ? Math.atan2(dz, dx) : (i * 1.618 + j * 0.9) % (Math.PI * 2);
          const overlap = (minDist - dist) * 0.5;
          a.x = Math.max(-MAX_X, Math.min(MAX_X, a.x - Math.cos(angle) * overlap));
          a.z = Math.max(-MAX_Z, Math.min(MAX_Z, a.z - Math.sin(angle) * overlap));
          b.x = Math.max(-MAX_X, Math.min(MAX_X, b.x + Math.cos(angle) * overlap));
          b.z = Math.max(-MAX_Z, Math.min(MAX_Z, b.z + Math.sin(angle) * overlap));
        }
      }
    }
    if (!moved) break;
  }

  return [
    ...locked,
    ...placed.map((n) => ({
      ...n,
      x: Number(n.x.toFixed(2)),
      z: Number(n.z.toFixed(2)),
    })),
  ];
}

/**
 * Merges newly requested items onto an existing/template blueprint without removing or shifting
 * any base items. If incomingPrompt is blank, returns the base blueprint unchanged.
 */
export function mergeSiteWithExistingBlueprint(
  base: {
    name?: string;
    houseFacing: CompassDirection;
    siteMode: SiteMode;
    nodes: readonly SiteSpatialNode[];
  },
  incomingPrompt: string,
  options: { siteModeOverride?: SiteMode | "auto"; houseFacingOverride?: CompassDirection | "auto" } = {}
): MergedSiteExtractionBundle {
  const baseName = base.name?.trim() || "ផ្លង់គំរូចាស់";
  const effectiveFacing =
    options.houseFacingOverride && options.houseFacingOverride !== "auto"
      ? options.houseFacingOverride
      : base.houseFacing;
  const effectiveMode =
    options.siteModeOverride && options.siteModeOverride !== "auto"
      ? options.siteModeOverride
      : base.siteMode;

  const existingNames = new Set(base.nodes.map((n) => n.name_en));
  const trimmed = incomingPrompt.trim();

  let newCandidates: SiteSpatialNode[] = [];
  let hiddenHeavyMachinery: string[] = [];
  let detectedGroups = {
    earthworksOrRoads: false,
    houseStructure: false,
    fenceOrMasonry: false,
    gardenOrAgro: false,
  };
  let explicitCount = 0;
  let inferredCount = 0;

  if (trimmed.length > 0) {
    const incoming = extractSiteAndZones(trimmed, {
      siteModeOverride: effectiveMode,
      houseFacingOverride: effectiveFacing,
    });
    hiddenHeavyMachinery = incoming.hiddenHeavyMachinery;
    detectedGroups = incoming.detectedGroups;
    explicitCount = incoming.explicitCount;
    inferredCount = incoming.inferredCount;

    // Re-filter so appending a focused prompt like "ស្រះឈូក" does not duplicate existing template pieces
    let nextIdx = base.nodes.length + 1;
    newCandidates = incoming.layoutNodes
      .filter((n) => !existingNames.has(n.name_en))
      .map((n) => ({
        ...n,
        id: `add_${nextIdx++}_${n.name_en}`,
        origin: "added" as const,
      }));
  }

  // Keep locked base nodes at exact original coordinates & orient facing cleanly if overridden
  const lockedBase = base.nodes.map((n) => {
    if (effectiveFacing === base.houseFacing) {
      return { ...n, origin: "base" as const };
    }
    const orient = resolveBlueprintOrientation(n.name_en, n.category, n.zone, effectiveFacing);
    return {
      ...n,
      facingDir: orient.facingDir,
      facingLabelKm: orient.facingLabelKm,
      facingArrowDeg: orient.facingArrowDeg,
      stageRotationDeg: orient.stageRotationDeg,
      origin: "base" as const,
    };
  });

  const mergedNodes = positionNewNodesAroundLockedBase(lockedBase, newCandidates);

  const zones: Record<SiteZoneCategory, string[]> = {
    perimeter_and_access: [],
    structure_and_house: [],
    landscape_and_agro: [],
    construction_equipment: [],
    props_and_utilities: [],
  };

  const auto_placements: SiteAutoPlacement[] = mergedNodes.map((n) => {
    zones[n.category].push(n.name_en);
    return {
      id: n.id,
      category: n.category,
      name_km: n.name_km,
      name_en: n.name_en,
      zone: n.zone,
      state: n.state,
      "3d_prompt_fragment": n.promptFragment,
    };
  });

  const modeLead =
    effectiveMode === "completed_estate"
      ? "16:9 photorealistic 3D architectural aerial-isometric estate view (extended existing blueprint, completed & lived-in)"
      : effectiveMode === "planning"
      ? "16:9 clean 3D architectural site masterplan visualization (extended existing blueprint)"
      : "16:9 photorealistic 3D active construction site visualization (extended existing blueprint)";

  const zoneSummaries = (
    [
      "structure_and_house",
      "perimeter_and_access",
      "landscape_and_agro",
      "construction_equipment",
      "props_and_utilities",
    ] as const
  )
    .map((cat) => {
      const items = auto_placements
        .filter((p) => p.category === cat)
        .map((p) => `${p["3d_prompt_fragment"]} (${p.zone})`);
      return items.length > 0 ? `${cat.replaceAll("_", " ")}: ${items.join(", ")}` : "";
    })
    .filter(Boolean)
    .join("; ");

  const master_3d_scene_prompt = `${modeLead}. Base template preserved (${lockedBase.length} existing items) with ${newCandidates.length} new additions. Main house orientation: facing ${effectiveFacing} (${COMPASS_DIRECTION_META[effectiveFacing].labelKm}). Clean spatial separation with zero overlapping structures or equipment. ${zoneSummaries}. Natural tropical golden-hour lighting, cohesive perspective, realistic PBR materials, wide establishing composition.`;

  return {
    json: {
      site_mode: effectiveMode,
      aspect_ratio: "16:9",
      zones,
      auto_placements,
      master_3d_scene_prompt,
    },
    layoutNodes: mergedNodes,
    hiddenHeavyMachinery,
    houseFacing: effectiveFacing,
    houseFacingLabelKm: COMPASS_DIRECTION_META[effectiveFacing].labelKm,
    detectedGroups,
    inferredCount,
    explicitCount,
    addedCount: newCandidates.length,
    keptBaseCount: lockedBase.length,
    baseName,
  };
}

export const QUICK_APPEND_PRESETS_KM: readonly { labelKm: string; snippet: string }[] = [
  { labelKm: "+ ស្រះឈូក", snippet: "ស្រះឈូក" },
  { labelKm: "+ ចំណតរថយន្ត", snippet: "ចំណតរថយន្ត" },
  { labelKm: "+ សួនបន្លែ", snippet: "សួនបន្លែ" },
  { labelKm: "+ ដើមឈើហូបផ្លែ", snippet: "ដើមស្វាយ ដើមដូង" },
  { labelKm: "+ ភ្លើងសូឡា & ធុងទឹក", snippet: "អំពូលសូឡា ធុងទឹក" },
  { labelKm: "+ សួនផ្កា", snippet: "សួនផ្កា" },
];

export const SAMPLE_SITE_PROMPTS_KM: readonly { labelKm: string; mode: SiteMode; prompt: string }[] = [
  {
    labelKm: "ផ្ទះកំពុងសង់ + សួន",
    mode: "active_construction",
    prompt:
      "ចង់សាងសង់ផ្ទះ២ជាន់ មានផ្លូវចូល ទីធ្លា របង ខ្លោងទ្វារ សួនច្បារ សួនបន្លែ ដើមស្វាយ ដើមដូង និងគ្រឿងចក្រសាងសង់។",
  },
  {
    labelKm: "ភូមិគ្រឹះរួចរាល់ (Completed)",
    mode: "completed_estate",
    prompt:
      "ផ្ទះឈើខ្មែររួចរាល់សម្រាប់រស់នៅ មានរបង ខ្លោងទ្វារ ផ្លូវស្អាត សួនផ្កា សួនបន្លែ ដំណាំហូបផ្លែ ស្រះឈូក អំពូលសូឡា និងធុងទឹក។",
  },
  {
    labelKm: "គម្រោងប្លង់ (Planning)",
    mode: "planning",
    prompt:
      "គម្រោងប្លង់រៀបចំផ្ទះ ផ្លូវ ចំណតរថយន្ត របង ខ្លោងទ្វារ សួនបន្លែ និងដំណាំហូបផ្លែលើដីមួយកន្លែង។",
  },
];
