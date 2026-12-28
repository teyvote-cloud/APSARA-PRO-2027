import {
  STORY3D_SCENE_PROP_CATALOG,
  type Story3DSceneProp,
  type Story3DScenePropCategory,
  type Story3DScenePropType,
} from "./story3dSceneProps.ts";
import {
  STORY3D_VEHICLE_CATALOG,
  isStory3DVehicleCharacterId,
} from "./story3dVehicles.ts";
import {
  STORY3D_WILDLIFE_CATALOG,
  isStory3DWildlifeCharacterId,
} from "./story3dWildlife.ts";
import type { Story3DNavObstacle } from "./story3dNavigation.ts";
import type { CharacterAgeSpeechProfile } from "./story3dAgeDialogue.ts";
import { resolveObjectKnowledge } from "./story3dObjectKnowledge.ts";

export type PerceivedObjectCategory =
  | "vehicle"
  | "wildlife"
  | "house"
  | "shop"
  | "fruit_tree"
  | "tree"
  | "plant"
  | "kitchen"
  | "meat"
  | "dining"
  | "fence"
  | "road"
  | "bridge"
  | "electronics"
  | "weapons"
  | "fire"
  | "water"
  | "farm"
  | "construction"
  | "pets"
  | "khmer_music"
  | "landmark"
  | "terrain";

export interface PerceivedSceneObject {
  id: string;
  source: "scene_prop" | "stage_obstacle" | "vehicle" | "wildlife";
  category: PerceivedObjectCategory;
  typeKey: string;
  /** Exact authoritative Khmer name of the object (custom label if renamed, otherwise catalog name) */
  nameKm: string;
  /** Clean spoken Khmer name (strips decorative " 3D" suffixes) */
  spokenNameKm: string;
  /** Edge-to-edge horizontal distance from actor in meters */
  distanceM: number;
  /** Direction relative to the actor's current facing yaw */
  directionKm: "នៅខាងមុខ" | "នៅខាងស្តាំ" | "នៅខាងក្រោយ" | "នៅខាងឆ្វេង";
  /** Signed relative angle in radians (0 = straight ahead, + = right/left depending on facing) */
  angleRad: number;
  x: number;
  z: number;
  radius: number;
  /** Optional vehicle subtype for strict car/moto/bike/boat/aircraft/military accuracy */
  vehicleCategory?: "car" | "moto" | "bike" | "boat" | "aircraft" | "military";
  /** True if the user explicitly assigned a custom labelKm to the prop */
  isCustomLabel: boolean;
  /** What this object is in clear, factual Khmer (ថាវាជារបស់អ្វី) */
  whatIsKm: string;
  /** How to use / interact with this object in Khmer (ប្រើប្រាស់ដោយរបៀបណា) */
  howToUseKm: string;
  /** When / in what context to use this object in Khmer (នៅពេលណា) */
  whenToUseKm: string;
}

export interface NearbyPerceptionSnapshot {
  focused: PerceivedSceneObject | null;
  nearby: PerceivedSceneObject[];
  standingOnKm: string | null;
  summaryKm: string;
  promptContextEn: string;
}

export interface PerceptionPeerInput {
  id: string;
  kind: "doll" | "wildlife" | "vehicle";
  characterId?: string;
  x: number;
  z: number;
  radius: number;
  vehicleCategory?: "car" | "moto" | "bike" | "boat" | "aircraft" | "military";
  labelKm?: string;
}

const GENERIC_TERRAIN_LABELS = new Set([
  "",
  "ដី",
  "ដីធម្មតា",
  "ផ្ទៃដី",
  "ground",
]);

const GENERIC_VEHICLE_FALLBACK_KM: Record<"car" | "moto" | "bike" | "boat" | "aircraft" | "military", string> = {
  car: "ឡាន",
  moto: "ម៉ូតូ",
  bike: "កង់",
  boat: "ទូក",
  aircraft: "យន្តហោះ",
  military: "យានយោធា",
};

/**
 * Strips decorative trailing " 3D" or "(...)" suffixes only when helpful for natural Khmer speech
 * while preserving the real identity of the object.
 */
export function toSpokenObjectNameKm(rawNameKm: string): string {
  const trimmed = (rawNameKm || "").trim();
  if (!trimmed) return "";
  return trimmed.replace(/\s*3D$/iu, "").trim();
}

/**
 * Resolves the exact authoritative Khmer name for a vehicle actor.
 */
export function getVehicleExactLabelKm(
  characterId: string | undefined,
  fallbackCategory?: "car" | "moto" | "bike" | "boat" | "aircraft" | "military",
  fallbackLabelKm?: string
): string {
  if (characterId && isStory3DVehicleCharacterId(characterId)) {
    return STORY3D_VEHICLE_CATALOG[characterId].nameKm;
  }
  const clean = (fallbackLabelKm || "").trim();
  if (clean) return clean;
  if (fallbackCategory && GENERIC_VEHICLE_FALLBACK_KM[fallbackCategory]) {
    return GENERIC_VEHICLE_FALLBACK_KM[fallbackCategory];
  }
  return "យានជំនិះ";
}

/**
 * Resolves the exact authoritative Khmer name for a wildlife/animal actor.
 */
export function getWildlifeExactLabelKm(
  characterId: string | undefined,
  fallbackLabelKm?: string
): string {
  if (characterId && isStory3DWildlifeCharacterId(characterId)) {
    return STORY3D_WILDLIFE_CATALOG[characterId].nameKm;
  }
  const clean = (fallbackLabelKm || "").trim();
  if (clean) return clean;
  return "សត្វព្រៃ";
}

/**
 * Resolves the exact authoritative Khmer name for a placed Story 3D scene prop.
 * Always prefers an explicit user-entered labelKm; otherwise uses the catalog nameKm.
 */
export function getScenePropExactLabelKm(
  prop: Pick<Story3DSceneProp, "propType" | "labelKm">
): { nameKm: string; isCustomLabel: boolean } {
  const custom = (prop.labelKm || "").trim();
  if (custom) return { nameKm: custom, isCustomLabel: true };
  const meta = STORY3D_SCENE_PROP_CATALOG[prop.propType];
  return { nameKm: meta?.nameKm || String(prop.propType), isCustomLabel: false };
}

function wrapAngleRad(a: number): number {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

/**
 * Computes exact relative Khmer direction ("នៅខាងមុខ", "នៅខាងស្តាំ", "នៅខាងក្រោយ", "នៅខាងឆ្វេង")
 * given the character's position (x, z) and facing yaw (0 = +Z, +PI/2 = +X).
 */
export function resolveObjectDirectionKm(
  actorX: number,
  actorZ: number,
  actorYaw: number,
  objX: number,
  objZ: number
): {
  directionKm: PerceivedSceneObject["directionKm"];
  angleRad: number;
} {
  const dx = objX - actorX;
  const dz = objZ - actorZ;
  if (Math.hypot(dx, dz) < 0.05) {
    return { directionKm: "នៅខាងមុខ", angleRad: 0 };
  }
  const worldAngle = Math.atan2(dx, dz);
  const rel = wrapAngleRad(worldAngle - actorYaw);
  const absRel = Math.abs(rel);
  if (absRel <= Math.PI * 0.25) {
    return { directionKm: "នៅខាងមុខ", angleRad: rel };
  }
  if (absRel >= Math.PI * 0.75) {
    return { directionKm: "នៅខាងក្រោយ", angleRad: rel };
  }
  // In standard right-handed (0 = +Z, +PI/2 = +X), turning right faces -X (rel < 0)
  return {
    directionKm: rel < 0 ? "នៅខាងស្តាំ" : "នៅខាងឆ្វេង",
    angleRad: rel,
  };
}

function mapPropCategory(cat: Story3DScenePropCategory): PerceivedObjectCategory {
  switch (cat) {
    case "house":
    case "shop":
    case "fruit_tree":
    case "tree":
    case "plant":
    case "kitchen":
    case "meat":
    case "dining":
    case "fence":
    case "road":
    case "bridge":
    case "electronics":
    case "weapons":
    case "fire":
    case "water":
    case "farm":
    case "construction":
    case "pets":
    case "khmer_music":
      return cat;
    default:
      return "landmark";
  }
}

/**
 * Infers a sensible Khmer classifier so characters speak natural, grammatically accurate Khmer.
 */
export function getKhmerObjectClassifier(obj: Pick<PerceivedSceneObject, "category" | "typeKey" | "spokenNameKm">): string {
  switch (obj.category) {
    case "vehicle":
      return "មួយគ្រឿង";
    case "wildlife":
      return "មួយក្បាល";
    case "tree":
    case "fruit_tree":
      return "មួយដើម";
    case "house":
    case "shop":
      return "មួយខ្នង";
    case "bridge":
      return "មួយខ្សែ";
    case "dining":
      if (obj.typeKey.startsWith("drink_")) return "មួយកែវ";
      if (obj.typeKey.startsWith("chair_")) return "មួយ";
      if (obj.typeKey.startsWith("table_")) return "មួយឈុត";
      return "មួយចាន";
    case "meat":
      return "មួយមុខ";
    case "kitchen":
      return "មួយ";
    case "plant":
      return "មួយគុម្ព";
    case "electronics":
      return "មួយគ្រឿង";
    case "weapons":
      return "មួយដើម";
    case "fire":
      if (obj.typeKey === "fire_torch_bamboo" || obj.typeKey === "fire_candle_cluster") return "មួយដើម";
      return "មួយកន្លែង";
    case "water":
      if (obj.typeKey === "water_watering_can") return "មួយ";
      return "មួយកន្លែង";
    case "farm":
      if (
        obj.typeKey === "farm_power_tiller" ||
        obj.typeKey === "farm_rice_thresher" ||
        obj.typeKey === "farm_irrigation_pump_motor" ||
        obj.typeKey === "farm_wheelbarrow_harvest"
      ) {
        return "មួយគ្រឿង";
      }
      if (obj.typeKey === "farm_paddy_bed_sprouts") return "មួយរង";
      return "មួយ";
    case "construction":
      if (
        obj.typeKey === "build_concrete_mixer" ||
        obj.typeKey === "build_excavator_mini" ||
        obj.typeKey === "build_table_saw" ||
        obj.typeKey === "build_drill_driver" ||
        obj.typeKey === "build_welder_station" ||
        obj.typeKey === "build_wheelbarrow_brick" ||
        obj.typeKey === "build_generator_light" ||
        obj.typeKey === "build_tower_crane" ||
        obj.typeKey === "build_road_roller" ||
        obj.typeKey === "build_jackhammer_station" ||
        obj.typeKey === "build_tile_cutter_bench"
      ) {
        return "មួយគ្រឿង";
      }
      if (obj.typeKey === "build_scaffolding_tower" || obj.typeKey === "build_safety_barricade") return "មួយឈុត";
      if (obj.typeKey === "build_brick_wall_trowel" || obj.typeKey === "build_roof_truss_frame") return "មួយផ្ទាំង";
      if (obj.typeKey === "build_concrete_pillar_form") return "មួយដើម";
      if (obj.typeKey === "build_pile_wood_rebar") return "មួយគំនរ";
      return "មួយ";
    case "pets":
      if (obj.typeKey === "pet_goldfish_bowl") return "មួយទូ";
      if (obj.typeKey === "pet_hen_chicks" || obj.typeKey === "pet_duck_family") return "មួយហ្វូង";
      return "មួយក្បាល";
    case "khmer_music":
      if (
        obj.typeKey === "khmer_music_kong_vong_thom" ||
        obj.typeKey === "khmer_music_kong_vong_touch"
      ) {
        return "មួយវង់";
      }
      if (
        obj.typeKey === "khmer_music_khloy" ||
        obj.typeKey === "khmer_music_sralai" ||
        obj.typeKey === "khmer_music_pey_pok" ||
        obj.typeKey === "khmer_music_pey_prabauh" ||
        obj.typeKey === "khmer_music_chapei" ||
        obj.typeKey === "khmer_music_chapey_touch" ||
        obj.typeKey === "khmer_music_tro_ou" ||
        obj.typeKey === "khmer_music_tro_sau" ||
        obj.typeKey === "khmer_music_tro_khmer"
      ) {
        return "មួយដើម";
      }
      if (
        obj.typeKey === "khmer_music_skor_dai" ||
        obj.typeKey === "khmer_music_chhing_krap" ||
        obj.typeKey === "khmer_music_chhing_meas" ||
        obj.typeKey === "khmer_music_krap_thom" ||
        obj.typeKey === "khmer_music_snao"
      ) {
        return "មួយគូ";
      }
      return "មួយឈុត";
    default:
      return "";
  }
}

function inferObstacleCategory(labelKm: string): PerceivedObjectCategory {
  const s = labelKm.toLowerCase();
  if (/ទឹកបាញ់តន្ត្រី|ពាងទឹកប្រោះព្រំ|ស្រះប្រទីប|ស្រះបណ្តែតប្រទីប|ស្រះទៀនផ្កាឈូកមាឃបូជា|ស្រះផ្កាឈូកលុម្ពិនី|ស្រះផ្កាឈូកទឹកភ្លៀង|ស្រះផ្កាឈូកចេញព្រះវស្សា|ស្រះផ្កាឈូកកឋិនទាន|ស្រះផ្កាឈូកអភិសេក|^ទន្លេចតុមុខ$/u.test(s)) return "water";
  if (/ឆាករាំ|បាល់កញ្ចក់|តុចាក់ភ្លេង|ធុងបាស|មីក្រូហ្វូន|ហ្គីតា|រនាតឯក|រនាតធំ|រនាតដែក|ស្គរដៃ|ស្គរធំ|ស្គររាំង|ស្គរយីកេ|ស្គរឆៃយ៉ាំ|ស្គរឈុត|ស្គរខងហ្គា|សំភោរ|គងវង់|គងឈ្មោល|គងស្គរ|គងមេ|តាខេ|ចាប៉ី|សាដៀវ|ពិណអង្គរ|ទ្រអ៊ូ|ទ្រសោ|ទ្រខ្មែរ|ឃឹម|ឈិង|ឈឹង|ក្រាប់|ខ្លុយឫស្សី|ស្រឡៃ|ប៉ីពក|ប៉ីប្រប៉ោះ|ភ្លុយ|ស្នែង|ខ្សៀ|ព្យាណូ|ឃីបត|ត្រាំប៉េត|សាក់សូហ្វូន|វីយូឡុង|ម៉ារ៉ាកាស|តាំប៊ូរីន|សេះយោលតន្ត្រី|សង្ក្រាន្ត|ភ្នំខ្សាច់|រានទទួលទេវតា|ល្បែងទាញព្រ័ត្រ|ល្បែងបោះអង្គញ់|ល្បែងចោលឈូង|ក្លស់ខ្មែរ|ក្ដារបង្ហាញ ៣ ថ្ងៃ|ទីលានរាំវង់|ភ្ជុំបិណ្ឌ|បាយបិណ្ឌ|ចេតិយបុព្វការីជន|តុរាប់បាត្រ|នំអន្សម|ប៉មជួងវត្ត|ក្ដារបង្ហាញ ១៥ ថ្ងៃ|ទីធ្លាវត្តភ្ជុំបិណ្ឌ|បុណ្យអុំទូក|ទូកងប្រណាំង|ប្រទីបបណ្តែត|ព្រះទីនាំងចន្ទឆាយា|សំពះព្រះខែ|អកអំបុក|ទីលានមាត់ទន្លេចតុមុខ|បង្កាន់ដៃមាត់ទន្លេចតុមុខ|ស្គរជ័យបុណ្យអុំទូក|មាឃបូជា|ឱវាទបាតិមោក្ខ|ព្រះវិហារបុណ្យមាឃបូជា|ព្រះចេតិយ & រានបូជា|ទៀនធូបប្រទក្សិណ|ដើមពោធិ៍មាឃបូជា|ទីធ្លាធម្មចក្រ|វិសាខបូជា|អភិលក្ខិតសម័យទាំង ៣|ព្រះវិហារបុណ្យវិសាខបូជា|ទៀនធូបផ្កាឈូកវិសាខបូជា|ដើមពោធិ៍ត្រាស់ដឹង|ដើមសាលព្រឹក្សវិសាខបូជា|ទីធ្លាផ្កាឈូកវិសាខបូជា|ចូលព្រះវស្សា|ទៀនវស្សា|សាដកភ្លៀង|ព្រះវិហារគង់ចាំព្រះវស្សា|ដើមពោធិ៍រដូវវស្សា|សាលាជ្រកភ្លៀងចូលព្រះវស្សា|ទីធ្លាវត្តចូលព្រះវស្សា|ចេញព្រះវស្សា|គោមទៀនបុណ្យចេញព្រះវស្សា|តុរាប់បាត្រទេវោ|ដើមពោធិ៍ចេញព្រះវស្សា|ប៉មជួងវត្តចេញព្រះវស្សា|ទីធ្លាវត្តចេញព្រះវស្សា|កឋិនទាន|ដើមផ្កាប្រាក់កឋិនទាន|រានវេរត្រៃចីវរកឋិនទាន|ស្គរឆៃយ៉ាំដង្ហែកឋិន|ព្រះវិហារបុណ្យកឋិនទាន|ដើមពោធិ៍កឋិនទាន|ទីធ្លាវត្តបុណ្យកឋិនទាន|បុណ្យផ្កាប្រាក់|ដើមផ្កាប្រាក់|ភ្នំខ្សាច់វាលុកចេតិយ|ព្រះពុទ្ធរូបអភិសេក|ព្រះវិហារបុណ្យកុសល|ដើមពោធិ៍បុណ្យកុសល|ទីធ្លាវត្តបុណ្យកុសល/u.test(s)) return "landmark";
  if (/ផ្ទះ|ខ្ទម|ប្រាសាទ|វត្ត|សាលា/u.test(s)) return "house";
  if (/ហាង|ផ្សារ|តូប|កាហ្វេ/u.test(s)) return "shop";
  if (/ដើមស្វាយ|ដើមចេក|ដើមដូង|ដើមធុរេន|ដើមល្ហុង|ដើមខ្នុរ|ដើមក្រូច|ដើមត្នោត/u.test(s)) {
    return "fruit_tree";
  }
  if (/ដើមឈើ|ដើម|ឈើ|ប្ញស្សី|ឫស្សី/u.test(s)) return "tree";
  if (/ផ្កា|ស្មៅ|គុម្ព|រុក្ខជាតិ|ឈូក|ត្រែង|កំប្លោក|ផ្សិត/u.test(s)) return "plant";
  if (/ស្ពាន/u.test(s)) return "bridge";
  if (/ផ្លូវ/u.test(s)) return "road";
  if (/របង|ទ្វារ/u.test(s)) return "fence";
  if (/ឡាន|ម៉ូតូ|កង់|ទូក|ក្បូន|រថយន្ត/u.test(s)) return "vehicle";
  if (/តុ|កៅអី|បាយ|ម្ហូប|ភេសជ្ជៈ/u.test(s)) return "dining";
  if (/ចង្ក្រាន|ឆ្នាំង|ខ្ទះ|ឡ/u.test(s.replace(/សំឡេង/gu, ""))) return "kitchen";
  if (/សាច់|មាន់អាំង|បង្គា|ត្រីអាំង|ត្រីចៀន|ត្រីស្ងោរ/u.test(s)) return "meat";
  if (/ទូរស័ព្ទ|កុំព្យូទ័រ|ទូរទស្សន៍|ថេបផ្លេត|\btv\b|អេក្រង់/u.test(s)) return "electronics";
  if (/កាំភ្លើង|ដាវ|ខែល|ធ្នូ|ព្រួញ|កាំជ្រួច|គ្រាប់បែក|rpg|sniper|pistol|rifle|shotgun|smg|katana|minigun/iu.test(s)) return "weapons";
  if (/ភ្លើង|ចន្លុះ|ទៀន|ចង្កៀង|ប្រទីប|កំអែល|អគ្គិភ័យ|campfire|bonfire|wildfire|brazier|lava|torch|candle|lantern|blaze/iu.test(s)) return "fire";
  if (/នង្គ័ល|ចប|ប៉ែល|កណ្ដៀវ|កណ្ដាប់|រទេះរុញ|គោយន្ត|រហាត់ទឹក|បោកស្រូវ|ដំណាំ|ស្រែ|ភ្ជួរ|ធុងបាញ់|ស៊ីទែន|plough|tiller|noria|thresher|wheelbarrow|sickle|koyun|sprayer/iu.test(s)) return "farm";
  if (/ស៊ីម៉ង់ត៍|អេស្កាវ៉ាទ័រ|អារឈើ|ញញួរ|ប្រអប់ឧបករណ៍|ខួង|ផ្សារដែក|រន្ទា|ដឹកឥដ្ឋ|ជញ្ជាំងឥដ្ឋ|ស្លាបព្រាកំបោរ|លាបថ្នាំ|រ៉ូឡូ|ម៉ាស៊ីនភ្លើង|ដែកសរសៃ|ដងស្ទូច|កិនផ្លូវ|បំបែកថ្ម|របាំងការដ្ឋាន|គ្រោងដំបូល|កាត់ការ៉ូ|ប្លង់ផ្ទះ|ពុម្ពសសរ|concrete|mixer|excavator|table saw|hammer|toolbox|drill|welder|scaffolding|trowel|paint roller|generator|rebar|crane|roller|jackhammer|barricade|truss|tile cutter|blueprint|formwork/iu.test(s)) return "construction";
  if (/ឆ្កែ|ឆ្មា|កូនឆ្កែ|កូនឆ្មា|មាន់គក|មេមាន់|កូនមាន់|ទា|ជ្រូក|គោខ្មែរ|ក្របី|ពពែ|ចៀម|សេះតូច|សេក(?!ចម្រុះពណ៌រាំ)|ត្រីមាស|សត្វចិញ្ចឹម|dog|puppy|cat|kitten|rabbit|rooster|hen|duck|pig|cow|buffalo|goat|sheep|pony|parrot|goldfish/iu.test(s.replace(/តន្ត្រី/gu, ""))) return "pets";
  if (/ដំរី|ប្រើស|ឈ្លូស|ខ្លា|ទន្សាយ|ស្វា|ក្រពើ|ចចក|ទីទុយ|ពស់|ឥន្ទ្រី|ក្ងោក|ហ្វ្លាមីងហ្គោ|ហ្លាមីងហ្គោ|ហ្សីរ៉ាហ្វ|ទូកាន|កង្កែប|ក្រសាស|ហង្ស|សេកចម្រុះពណ៌|ត្រី|មេអំបៅ|អំពិលអំពែក|បក្សី|សត្វ/u.test(s.replace(/តន្ត្រី/gu, ""))) {
    return "wildlife";
  }
  if (/ទឹក|ភ្លៀង|ស្រះ|ទឹកជ្រោះ|ទឹកបាញ់|ស្ទឹង|ទន្លេ|អូរ|អណ្តូង|បូមទឹក|ស្រោច|sprinkler|waterfall|fountain|pond|rain|irrigation|pump/iu.test(s)) return "water";
  return "landmark";
}

function isSamePropObstacle(obs: Story3DNavObstacle, props: readonly Story3DSceneProp[]): boolean {
  for (let i = 0; i < props.length; i += 1) {
    const p = props[i];
    if (obs.id === p.id || obs.id.startsWith(`${p.id}:`) || obs.id.startsWith(`${p.id}_`)) {
      return true;
    }
    const dist = Math.hypot(obs.x - p.x, obs.z - p.z);
    if (dist < 0.45 && obs.labelKm) {
      const pName = getScenePropExactLabelKm(p).nameKm;
      if (obs.labelKm.trim() === pName.trim()) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Strictly grounds a character's perception in the actual objects present in the current 3D scene.
 * Nothing is guessed or fabricated: if an object is not in range or was removed, it will NOT appear.
 */
export function perceiveNearbySceneObjects(params: {
  actorId: string;
  x: number;
  z: number;
  yaw: number;
  ownRadius?: number;
  sceneProps?: readonly Story3DSceneProp[];
  stageObstacles?: readonly Story3DNavObstacle[];
  peers?: readonly PerceptionPeerInput[];
  terrainLabelKm?: string;
  maxDistanceM?: number;
  maxItems?: number;
}): NearbyPerceptionSnapshot {
  const {
    actorId,
    x,
    z,
    yaw,
    ownRadius = 0.34,
    sceneProps = [],
    stageObstacles = [],
    peers = [],
    terrainLabelKm,
    maxDistanceM = 5.5,
    maxItems = 6,
  } = params;

  const candidates: PerceivedSceneObject[] = [];
  const seenIds = new Set<string>();

  // 1. User-placed Story 3D scene props (authoritative catalog name or custom labelKm)
  for (let i = 0; i < sceneProps.length; i += 1) {
    const prop = sceneProps[i];
    if (!prop || prop.id === actorId) continue;
    const meta = STORY3D_SCENE_PROP_CATALOG[prop.propType];
    if (!meta) continue;
    const { nameKm, isCustomLabel } = getScenePropExactLabelKm(prop);
    const radius = Math.max(0.25, (meta.ringRadius || 0.7) * (prop.scale || 1) * 0.75);
    const rawDist = Math.hypot(prop.x - x, prop.z - z);
    const edgeDist = Math.max(0, rawDist - ownRadius - radius);
    if (edgeDist > maxDistanceM) continue;
    const { directionKm, angleRad } = resolveObjectDirectionKm(x, z, yaw, prop.x, prop.z);
    seenIds.add(prop.id);
    const propCat = mapPropCategory(meta.category);
    const spokenNameKm = toSpokenObjectNameKm(nameKm);
    const knowledge = resolveObjectKnowledge({
      category: propCat,
      typeKey: prop.propType,
      nameKm,
      spokenNameKm,
    });
    candidates.push({
      id: prop.id,
      source: "scene_prop",
      category: propCat,
      typeKey: prop.propType,
      nameKm,
      spokenNameKm,
      distanceM: Number(edgeDist.toFixed(2)),
      directionKm,
      angleRad,
      x: prop.x,
      z: prop.z,
      radius,
      isCustomLabel,
      ...knowledge,
    });
  }

  // 2. Live vehicles & wildlife peers (exact catalog names!)
  for (let i = 0; i < peers.length; i += 1) {
    const p = peers[i];
    if (!p || p.id === actorId || p.kind === "doll") continue;
    if (seenIds.has(p.id)) continue;
    const rawDist = Math.hypot(p.x - x, p.z - z);
    const edgeDist = Math.max(0, rawDist - ownRadius - p.radius);
    if (edgeDist > maxDistanceM) continue;
    const { directionKm, angleRad } = resolveObjectDirectionKm(x, z, yaw, p.x, p.z);
    const isVehicle = p.kind === "vehicle";
    const exactName = isVehicle
      ? getVehicleExactLabelKm(p.characterId, p.vehicleCategory, p.labelKm)
      : getWildlifeExactLabelKm(p.characterId, p.labelKm);
    const inferredVehicleCat: "car" | "moto" | "bike" | "boat" | "aircraft" | "military" | undefined = isVehicle
      ? p.vehicleCategory ??
        (p.characterId && isStory3DVehicleCharacterId(p.characterId)
          ? STORY3D_VEHICLE_CATALOG[p.characterId].category
          : inferVehicleSubtypeFromName(exactName))
      : undefined;
    seenIds.add(p.id);
    const peerCat = isVehicle ? "vehicle" : "wildlife";
    const peerSpokenName = toSpokenObjectNameKm(exactName);
    const peerKnowledge = resolveObjectKnowledge({
      category: peerCat,
      typeKey: p.characterId || p.id,
      nameKm: exactName,
      spokenNameKm: peerSpokenName,
      vehicleCategory: inferredVehicleCat,
    });
    candidates.push({
      id: p.id,
      source: isVehicle ? "vehicle" : "wildlife",
      category: peerCat,
      typeKey: p.characterId || p.id,
      nameKm: exactName,
      spokenNameKm: peerSpokenName,
      distanceM: Number(edgeDist.toFixed(2)),
      directionKm,
      angleRad,
      x: p.x,
      z: p.z,
      radius: p.radius,
      vehicleCategory: inferredVehicleCat,
      isCustomLabel: false,
      ...peerKnowledge,
    });
  }

  // 3. Built-in background stage obstacles (deduplicated against sceneProps!)
  for (let i = 0; i < stageObstacles.length; i += 1) {
    const obs = stageObstacles[i];
    if (!obs || obs.id === actorId || seenIds.has(obs.id)) continue;
    const cleanLabel = (obs.labelKm || "").trim();
    if (!cleanLabel) continue;
    if (isSamePropObstacle(obs, sceneProps)) continue;
    const rawDist = Math.hypot(obs.x - x, obs.z - z);
    const edgeDist = Math.max(0, rawDist - ownRadius - obs.radius);
    if (edgeDist > maxDistanceM) continue;
    const { directionKm, angleRad } = resolveObjectDirectionKm(x, z, yaw, obs.x, obs.z);
    seenIds.add(obs.id);
    const obsCat = inferObstacleCategory(cleanLabel);
    const obsSpokenName = toSpokenObjectNameKm(cleanLabel);
    const obsVehicleCat = inferVehicleSubtypeFromName(cleanLabel);
    const obsKnowledge = resolveObjectKnowledge({
      category: obsCat,
      typeKey: obs.id,
      nameKm: cleanLabel,
      spokenNameKm: obsSpokenName,
      vehicleCategory: obsVehicleCat,
    });
    candidates.push({
      id: obs.id,
      source: "stage_obstacle",
      category: obsCat,
      typeKey: obs.id,
      nameKm: cleanLabel,
      spokenNameKm: obsSpokenName,
      distanceM: Number(edgeDist.toFixed(2)),
      directionKm,
      angleRad,
      x: obs.x,
      z: obs.z,
      radius: obs.radius,
      vehicleCategory: obsVehicleCat,
      isCustomLabel: false,
      ...obsKnowledge,
    });
  }

  // Prioritize closest objects, with a small tie-breaker favoring objects straight ahead in view
  candidates.sort((a, b) => {
    const aAheadBonus = Math.abs(a.angleRad) <= Math.PI * 0.3 ? -0.18 : 0;
    const bAheadBonus = Math.abs(b.angleRad) <= Math.PI * 0.3 ? -0.18 : 0;
    const diff = a.distanceM + aAheadBonus - (b.distanceM + bAheadBonus);
    if (Math.abs(diff) > 0.001) return diff;
    return a.distanceM - b.distanceM;
  });

  // Deduplicate identical-name props right beside each other (keep closest one per exact name when > 1.5m apart? Keep up to 2 of same name only if distinct)
  const nearby: PerceivedSceneObject[] = [];
  const nameCount = new Map<string, number>();
  for (let i = 0; i < candidates.length && nearby.length < maxItems; i += 1) {
    const item = candidates[i];
    const key = item.nameKm;
    const count = nameCount.get(key) ?? 0;
    if (count >= 1 && item.source === "stage_obstacle") continue;
    if (count >= 2) continue;
    nameCount.set(key, count + 1);
    nearby.push(item);
  }

  // Pick single focused object: prefer non-road/non-ground objects unless only road/bridge is nearby
  const nonFloorFocus = nearby.find(
    (item) => item.category !== "road" || item.distanceM <= 1.2
  );
  const focused = nonFloorFocus ?? nearby[0] ?? null;

  const cleanTerrain = (terrainLabelKm || "").trim();
  const standingOnKm =
    cleanTerrain && !GENERIC_TERRAIN_LABELS.has(cleanTerrain.toLowerCase())
      ? cleanTerrain
      : null;

  const summaryParts = nearby
    .slice(0, 3)
    .map((obj) => `${obj.directionKm}មាន ${obj.spokenNameKm} (${obj.distanceM.toFixed(1)}m)`);
  if (standingOnKm && summaryParts.length < 3) {
    summaryParts.push(`កំពុងឈរលើ ${standingOnKm}`);
  }
  const summaryKm =
    summaryParts.length > 0
      ? summaryParts.join(" · ")
      : "មិនមានវត្ថុនៅជិតខ្លួនទេ";

  const promptParts = nearby.slice(0, 4).map((obj) => {
    const dirEn =
      obj.directionKm === "នៅខាងមុខ"
        ? "in front"
        : obj.directionKm === "នៅខាងក្រោយ"
          ? "behind"
          : obj.directionKm === "នៅខាងស្តាំ"
            ? "to the right"
            : "to the left";
    return `${obj.spokenNameKm} (${dirEn}, ${obj.distanceM.toFixed(1)}m — what: ${obj.whatIsKm}; how: ${obj.howToUseKm}; when: ${obj.whenToUseKm})`;
  });
  const promptContextEn =
    promptParts.length > 0
      ? `Nearby verified objects: ${promptParts.join("; ")}. Only name and explain objects actually listed here.`
      : "No named objects are immediately nearby.";

  return {
    focused,
    nearby,
    standingOnKm,
    summaryKm,
    promptContextEn,
  };
}

function inferVehicleSubtypeFromName(
  nameKm: string
): "car" | "moto" | "bike" | "boat" | "aircraft" | "military" | undefined {
  const s = (nameKm || "").trim();
  if (!s) return undefined;
  if (/រថក្រោះ|រថពាសដែក|កាំភ្លើងធំ|មីស៊ីល|រ៉ាដា|នាវាចម្បាំង|មនុស្សយន្តពាសដែក|យោធា|tank|apc|howitzer|missile|radar|gunboat|mech/iu.test(s)) return "military";
  if (/យន្តហោះ|ឧទ្ធម្ភាគចក្រ|ប៉េងប៉ោង|ដ្រូន|plane|jet|heli|balloon|evtol|drone/iu.test(s)) return "aircraft";
  if (/ទូក|កាណូត/u.test(s)) return "boat";
  if (/ម៉ូតូ/u.test(s)) return "moto";
  if (/កង់បី|tuk-?tuk/iu.test(s)) return "moto";
  if (/កង់/u.test(s)) return "bike";
  if (/ឡាន|រថយន្ត/u.test(s)) return "car";
  return undefined;
}

/**
 * Generates a natural, strictly factual Khmer sentence naming the exact perceived object around the character.
 */
export function buildVerifiedObjectLineKm(
  obj: PerceivedSceneObject,
  ageInfo?: CharacterAgeSpeechProfile | null,
  mode: "notice" | "admire" | "avoid" | "usage" | "when" = "notice"
): string {
  const name = obj.spokenNameKm || obj.nameKm;
  const classifier = getKhmerObjectClassifier(obj);
  const stageId = ageInfo?.stageId;

  if (stageId === "infant_8m") {
    return `${name}! អ៊ឺៗ ${name}!`;
  }

  if (mode === "avoid") {
    return `ប្រយ័ត្ន! ${obj.directionKm}មាន ${name}!`;
  }

  if (mode === "usage") {
    if (stageId === "child_5y") return `${name} គេ${obj.howToUseKm}!`;
    if (stageId === "elder_83y") return `${name} នេះ ${obj.howToUseKm} ណាចៅ។`;
    return `${name}៖ ${obj.howToUseKm}។`;
  }

  if (mode === "when") {
    if (stageId === "child_5y") return `${name} ប្រើ${obj.whenToUseKm}!`;
    if (stageId === "elder_83y") return `${name} គេប្រើ${obj.whenToUseKm} ណាចៅ។`;
    return `${name} គេប្រើ${obj.whenToUseKm}។`;
  }

  if (mode === "admire") {
    if (obj.category === "vehicle") {
      if (stageId === "child_5y") return `វ៉ោវ! ${name} ស្អាតណាស់!`;
      if (stageId === "elder_83y") return `${name} ${classifier}នេះមើលទៅស្អាតល្អណាស់ណាចៅ`;
      return `វ៉ោវ! ${name} នេះស្អាតណាស់!`;
    }
    if (obj.category === "wildlife") {
      if (stageId === "child_5y") return `អេ៎! ${name} គួរឱ្យស្រឡាញ់!`;
      if (stageId === "elder_83y") return `មើល${name} ${classifier}នោះទៅ គួរឱ្យស្រឡាញ់ណាស់`;
      return `អេ៎ ${name} នេះគួរឱ្យស្រឡាញ់ណាស់!`;
    }
    if (obj.category === "fruit_tree") {
      return `មើលទៅ ${name} នោះផ្លែល្អណាស់!`;
    }
    if (obj.category === "dining" || obj.category === "meat") {
      return `${name} នេះមើលទៅឆ្ងាញ់ណាស់!`;
    }
    return `${obj.directionKm}នេះ ${name} ស្អាតណាស់!`;
  }

  if (stageId === "child_5y") {
    return `អូ! នោះ ${name}!`;
  }
  if (stageId === "elder_83y") {
    return `${obj.directionKm}នេះគឺ ${name}${classifier ? ` ${classifier}` : ""} ណា`;
  }
  if (stageId === "teen_14y") {
    return `អេ៎! ${obj.directionKm}មាន ${name}!`;
  }
  return `${obj.directionKm}នេះគឺ ${name}${classifier ? ` ${classifier}` : ""}!`;
}

export type ObjectQuestionIntent = "name" | "what" | "how" | "when" | "all";

const OBJECT_HOW_RE =
  /ប្រើប្រាស់(?:ដោយ)?របៀបណា|ប្រើ(?:ដោយ)?របៀបណា|របៀបប្រើ|ប្រើម៉េច|ប្រើយ៉ាងម៉េច|ប្រើធ្វើអ្វី|យកទៅធ្វើអ្វី|ត្រូវប្រើយ៉ាងណា|លេងម៉េច|ញ៉ាំម៉េច|ដាំម៉េច|បើកម៉េច/u;
const OBJECT_WHEN_RE =
  /ប្រើ(?:នៅ)?ពេលណា|ពេលណា.*ប្រើ|គួរប្រើ.*ពេលណា|ញ៉ាំ(?:នៅ)?ពេលណា|ពេលណា.*ញ៉ាំ|បេះ(?:នៅ)?ពេលណា|ប្រើក្នុងឱកាសណា|នៅពេលណា/u;
const OBJECT_NAME_RE =
  /នេះជា(?:របស់|វត្ថុ)?អ្វី|របស់នេះឈ្មោះអ្វី|វត្ថុនេះឈ្មោះអ្វី|អ្វីនៅជិត|មានអ្វីនៅ(?:ជិត|ក្បែរ|ជុំវិញ|ខាងមុខ)|នៅក្បែរនេះមានអ្វី|នោះជា(?:របស់|វត្ថុ|ដើម|សត្វ|ឡាន|ម៉ូតូ|កង់|ទូក|យន្តហោះ|ឧទ្ធម្ភាគចក្រ|រថក្រោះ|រថពាសដែក|នាវាចម្បាំង|កាំភ្លើងធំ)?អ្វី|ឈ្មោះអ្វី.*(?:នៅជិត|នៅក្បែរ|នេះ|នោះ)|(?:របស់|វត្ថុ).*ឈ្មោះអ្វី/u;
const OBJECT_WHAT_RE = /វាជារបស់អ្វី|ជារបស់អ្វី|ជាឧបករណ៍អ្វី|មានប្រយោជន៍អ្វី|សម្រាប់ធ្វើអ្វី/u;

/**
 * Classifies whether a Khmer question asks about an object's name, what it is, how to use it,
 * when to use it, or all three together.
 */
export function detectObjectQuestionIntentKm(textKm: string): ObjectQuestionIntent | null {
  const s = (textKm || "").trim();
  if (!s) return null;
  const asksHow = OBJECT_HOW_RE.test(s);
  const asksWhen = OBJECT_WHEN_RE.test(s);
  const asksWhat = OBJECT_WHAT_RE.test(s);
  const asksName = OBJECT_NAME_RE.test(s);
  const count = (asksHow ? 1 : 0) + (asksWhen ? 1 : 0) + (asksWhat || asksName ? 1 : 0);
  if (count >= 2) return "all";
  if (asksHow) return "how";
  if (asksWhen) return "when";
  if (asksWhat) return "what";
  if (asksName) return "name";
  return null;
}

/**
 * Returns true when a Khmer sentence asks what an object/thing nearby is, how to use it, or when to use it.
 */
export function isObjectQuestionKm(textKm: string): boolean {
  return detectObjectQuestionIntentKm(textKm) !== null;
}

/**
 * Produces an accurate, zero-hallucination Khmer answer naming ONLY the real objects currently nearby,
 * including what they are, how to use them, and when to use them.
 */
export function buildVerifiedObjectAnswerKm(
  snapshot: NearbyPerceptionSnapshot | null | undefined,
  ageInfo?: CharacterAgeSpeechProfile | null,
  intent: ObjectQuestionIntent = "name"
): string {
  const stageId = ageInfo?.stageId;
  if (!snapshot || (snapshot.nearby.length === 0 && !snapshot.standingOnKm)) {
    if (stageId === "infant_8m") return "អត់មានទេ… អ៊ឺៗ";
    if (stageId === "elder_83y") return "ជុំវិញតាឥឡូវមិនទាន់ឃើញវត្ថុអ្វីនៅជិតទេចៅ";
    return "ជុំវិញខ្ញុំឥឡូវនេះមិនទាន់ឃើញវត្ថុអ្វីនៅជិតទេ។";
  }

  if (snapshot.nearby.length === 0 && snapshot.standingOnKm) {
    return `ឥឡូវនេះយើងកំពុងនៅលើ ${snapshot.standingOnKm} តែមិនទាន់មានវត្ថុផ្សេងនៅជិតទេ។`;
  }

  const first = snapshot.focused ?? snapshot.nearby[0];
  const second = snapshot.nearby.find((o) => o.id !== first.id);

  if (stageId === "infant_8m") {
    return `${first.spokenNameKm}! ${first.spokenNameKm}!`;
  }

  if (intent === "how") {
    const tail = stageId === "elder_83y" ? "ណាចៅ។" : "";
    return `នេះគឺ ${first.spokenNameKm}៖ ${first.howToUseKm} ${tail}`.trim();
  }
  if (intent === "when") {
    const tail = stageId === "elder_83y" ? "ណាចៅ។" : "";
    return `${first.spokenNameKm} គេប្រើ${first.whenToUseKm} ${tail}`.trim();
  }
  if (intent === "what") {
    const tail = stageId === "elder_83y" ? "ណាចៅ។" : "";
    return `នេះគឺ ${first.spokenNameKm} — ${first.whatIsKm} ${tail}`.trim();
  }
  if (intent === "all") {
    const base = `នេះគឺ ${first.spokenNameKm} (${first.whatIsKm})។ របៀបប្រើ៖ ${first.howToUseKm}។ គួរប្រើ${first.whenToUseKm}។`;
    return stageId === "elder_83y" ? `${base} ចងចាំណាចៅ។` : base;
  }

  const firstPart = `${first.directionKm}គឺ ${first.spokenNameKm}`;
  if (!second) {
    if (stageId === "elder_83y") {
      return `${firstPart} ណាចៅ។`;
    }
    return `នៅជិតនេះ ${firstPart}!`;
  }

  const secondPart = `${second.directionKm}មាន ${second.spokenNameKm}`;
  if (stageId === "elder_83y") {
    return `${firstPart} ហើយ${secondPart} ណាចៅ។`;
  }
  return `នៅជិតនេះ ${firstPart} ហើយ${secondPart}!`;
}

/**
 * Known fruit tree Khmer keywords used by the anti-mismatch guard so characters never
 * misname e.g. a mango tree as a banana tree when a different real fruit tree is right beside them.
 */
const FRUIT_TREE_NAMES_KM: readonly string[] = [
  "ដើមធុរេន",
  "ដើមសាវម៉ាវ",
  "ដើមមង្ឃុត",
  "ដើមស្វាយ",
  "ដើមចេក",
  "ដើមដូង",
  "ដើមត្នោត",
  "ដើមល្ហុង",
  "ដើមខ្នុរ",
  "ដើមក្រូច",
  "ដើមត្របែក",
  "ដើមមៀន",
  "ដើមទៀប",
  "ដើមប៉ោម",
];

/**
 * Anti-hallucination / anti-mismatch sanitizer:
 * Ensures a spoken Khmer line does NOT misname a nearby vehicle (car vs bike vs moto vs boat),
 * does NOT replace a known specific wildlife species with generic "សត្វ",
 * and does NOT misname a nearby fruit tree as a different fruit tree that isn't present.
 */
export function sanitizeObjectMentionsInLineKm(
  lineKm: string,
  snapshot: NearbyPerceptionSnapshot | null | undefined
): string {
  const raw = (lineKm || "").trim();
  if (!raw || !snapshot || snapshot.nearby.length === 0) return raw;

  let out = raw;

  // 1) Guard vehicle subtype accuracy (car ≠ bike ≠ moto ≠ boat)
  const nearbyVehicles = snapshot.nearby.filter((o) => o.category === "vehicle");
  if (nearbyVehicles.length > 0) {
    const presentCats = new Set(nearbyVehicles.map((v) => v.vehicleCategory).filter(Boolean));
    const primaryVehicle = nearbyVehicles[0];
    const primaryName = primaryVehicle.spokenNameKm || primaryVehicle.nameKm;
    const checks: Array<{ cat: "car" | "moto" | "bike" | "boat"; re: RegExp }> = [
      { cat: "car", re: /ឡាន|រថយន្ត/gu },
      { cat: "moto", re: /ម៉ូតូ/gu },
      { cat: "bike", re: /(?<!បី)កង់(?!បី)/gu },
      { cat: "boat", re: /ទូក/gu },
    ];
    for (const chk of checks) {
      if (!presentCats.has(chk.cat) && chk.re.test(out)) {
        out = out.replace(chk.re, primaryName);
      }
    }
  }

  // 2) Guard generic "សត្វ" mention when a specific known animal species is right in front/nearby
  const primaryWildlife = snapshot.nearby.find((o) => o.category === "wildlife");
  if (primaryWildlife && primaryWildlife.spokenNameKm && primaryWildlife.spokenNameKm !== "សត្វព្រៃ") {
    if (/សត្វនេះ|សត្វនោះ/u.test(out) && !out.includes(primaryWildlife.spokenNameKm)) {
      out = out.replace(/សត្វ(នេះ|នោះ)/gu, `${primaryWildlife.spokenNameKm}$1`);
    }
  }

  // 3) Guard fruit tree name accuracy (don't say "ដើមស្វាយ" if only "ដើមចេក" is nearby!)
  const nearbyFruitTrees = snapshot.nearby.filter((o) => o.category === "fruit_tree");
  if (nearbyFruitTrees.length > 0) {
    const actualNames = nearbyFruitTrees.map((t) => t.spokenNameKm);
    const primaryTree = actualNames[0];
    for (const candidateName of FRUIT_TREE_NAMES_KM) {
      const actuallyPresent = actualNames.some((n) => n.includes(candidateName));
      if (!actuallyPresent && out.includes(candidateName)) {
        out = out.split(candidateName).join(primaryTree);
      }
    }
  }

  return out;
}

/**
 * Convenience helper to compute a character's verified nearby object perception directly from
 * raw Story 3D studio scene actors & props (used by Inspector / Dialogue Brain Panel).
 */
export function buildActorNearbyPerceptionFromScene(params: {
  actor: { id: string; x: number; z: number; facingYaw: number; scale?: number };
  allActors: ReadonlyArray<{ id: string; characterId: string; x: number; z: number; scale?: number }>;
  sceneProps: readonly Story3DSceneProp[];
  stageObstacles: readonly Story3DNavObstacle[];
  terrainLabelKm?: string;
  maxDistanceM?: number;
}): NearbyPerceptionSnapshot {
  const peers: PerceptionPeerInput[] = params.allActors
    .filter((a) => a.id !== params.actor.id)
    .map((a) => {
      if (isStory3DVehicleCharacterId(a.characterId)) {
        const meta = STORY3D_VEHICLE_CATALOG[a.characterId];
        return {
          id: a.id,
          kind: "vehicle" as const,
          characterId: a.characterId,
          x: a.x,
          z: a.z,
          radius: 0.72 * (a.scale ?? 1),
          vehicleCategory: meta.category,
          labelKm: meta.nameKm,
        };
      }
      if (isStory3DWildlifeCharacterId(a.characterId)) {
        const meta = STORY3D_WILDLIFE_CATALOG[a.characterId];
        return {
          id: a.id,
          kind: "wildlife" as const,
          characterId: a.characterId,
          x: a.x,
          z: a.z,
          radius: 0.42 * (a.scale ?? 1),
          labelKm: meta.nameKm,
        };
      }
      return {
        id: a.id,
        kind: "doll" as const,
        characterId: a.characterId,
        x: a.x,
        z: a.z,
        radius: 0.34 * (a.scale ?? 1),
      };
    });

  return perceiveNearbySceneObjects({
    actorId: params.actor.id,
    x: params.actor.x,
    z: params.actor.z,
    yaw: params.actor.facingYaw,
    ownRadius: 0.34 * (params.actor.scale ?? 1),
    sceneProps: params.sceneProps,
    stageObstacles: params.stageObstacles,
    peers,
    terrainLabelKm: params.terrainLabelKm,
    maxDistanceM: params.maxDistanceM ?? 5.5,
  });
}

export type { Story3DScenePropType };
