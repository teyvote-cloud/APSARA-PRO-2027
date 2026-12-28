import type { Story3DBackgroundId } from "./story3dState.ts";
import type { Story3DNavObstacle } from "./story3dNavigation.ts";

export type StageTerrainZoneKind = "ground" | "water" | "platform";

export type StageObstacleKind =
  | "house"
  | "tree"
  | "bush"
  | "rock"
  | "pillar"
  | "stall"
  | "fountain"
  | "wildlife"
  | "wall"
  | "prop";

export interface StageObstacleSpec extends Story3DNavObstacle {
  labelKm: string;
  kind: StageObstacleKind;
}

export interface StagePlatformBox {
  id: string;
  labelKm: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  topY: number;
}

export interface StagePlatformCircle {
  id: string;
  labelKm: string;
  cx: number;
  cz: number;
  radius: number;
  topY: number;
}

export interface StageTerrainResolution {
  kind: StageTerrainZoneKind;
  /** World Y position where actor's feet / submerged base should sit */
  groundY: number;
  /** Water surface Y when inside water, otherwise null */
  waterSurfaceY: number | null;
  /** Estimated water depth at this XZ coordinate (0 on dry land/platform) */
  waterDepth: number;
  /** Vertical sink offset below water surface (capped so actor stays expressive) */
  sinkDepth: number;
  /** Human-readable Khmer label of what the character is standing in/on */
  labelKm: string;
  /** 0..1 intensity for concentric water ripples */
  rippleStrength: number;
  /** True when meaningfully submerged in water */
  wading: boolean;
}

export interface StageObstaclePushResult {
  x: number;
  z: number;
  collided: boolean;
  obstacleLabelKm: string | null;
}

export interface WadingPoseAdjustment {
  bobY: number;
  armLift: number;
  speedMultiplier: number;
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

/** Evaluates quadratic Bezier Z for a given X using monotone sampling (t in 0..1). */
function evalQuadBezierZAtX(
  x0: number,
  z0: number,
  cx: number,
  cz: number,
  x1: number,
  z1: number,
  targetX: number
): number {
  let lo = 0;
  let hi = 1;
  const increasing = x1 >= x0;
  for (let i = 0; i < 12; i += 1) {
    const mid = (lo + hi) * 0.5;
    const inv = 1 - mid;
    const x = inv * inv * x0 + 2 * inv * mid * cx + mid * mid * x1;
    if ((increasing && x < targetX) || (!increasing && x > targetX)) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const t = (lo + hi) * 0.5;
  const inv = 1 - t;
  return inv * inv * z0 + 2 * inv * t * cz + t * t * z1;
}

/** Helper to expand a straight wall or fence segment into overlapping circular obstacle specs. */
function makeWallSegments(
  idPrefix: string,
  labelKm: string,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  radius: number,
  kind: StageObstacleKind = "wall"
): StageObstacleSpec[] {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const step = Math.max(0.28, radius * 1.45);
  const count = Math.max(2, Math.ceil(len / step) + 1);
  const out: StageObstacleSpec[] = [];
  for (let i = 0; i < count; i += 1) {
    const t = i / (count - 1);
    out.push({
      id: `${idPrefix}_${i}`,
      labelKm,
      kind,
      x: x0 + (x1 - x0) * t,
      z: z0 + (z1 - z0) * t,
      radius,
    });
  }
  return out;
}

/** Helper to generate rotated shop/stall footprint as overlapping obstacle circles matching real width/depth. */
function makeRotatedBoxObstacles(
  idPrefix: string,
  labelKm: string,
  cx: number,
  cz: number,
  rotY: number,
  halfLen: number,
  radius: number,
  kind: StageObstacleKind = "stall"
): StageObstacleSpec[] {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  return [
    { id: `${idPrefix}_c`, labelKm, kind, x: cx, z: cz, radius },
    {
      id: `${idPrefix}_l`,
      labelKm,
      kind,
      x: cx - cos * halfLen,
      z: cz + sin * halfLen,
      radius: radius * 0.88,
    },
    {
      id: `${idPrefix}_r`,
      labelKm,
      kind,
      x: cx + cos * halfLen,
      z: cz - sin * halfLen,
      radius: radius * 0.88,
    },
  ];
}

/** Smooth shoreline Z contour of the near bank in `khmer_lakeside_village` (matches nearBankShape exactly). */
export function getKhmerLakesideNearShoreZ(x: number): number {
  const ax = Math.abs(x);
  if (ax <= 3.15) {
    return evalQuadBezierZAtX(0.0, -1.06, 1.8, -1.02, 3.15, x >= 0 ? -1.45 : -1.42, ax);
  }
  if (ax <= 4.35) {
    return evalQuadBezierZAtX(3.15, x >= 0 ? -1.45 : -1.42, 4.2, -1.75, 4.35, -3.1, ax);
  }
  if (ax <= 6.4) {
    return evalQuadBezierZAtX(4.35, -3.1, 4.6, -4.6, 6.4, -5.85, ax);
  }
  if (ax <= 18.0) {
    return evalQuadBezierZAtX(6.4, -5.85, 10.8, -7.5, 18.0, -7.8, ax);
  }
  return -7.8;
}

/** Smooth shoreline Z contour of the far bank in `khmer_lakeside_village` (matches farBankShape exactly). */
export function getKhmerLakesideFarShoreZ(x: number): number {
  if (x >= 0) {
    if (x <= 7.6) {
      return evalQuadBezierZAtX(0.0, -8.7, 3.4, -9.4, 7.6, -8.8, x);
    }
    if (x <= 22.0) {
      return evalQuadBezierZAtX(7.6, -8.8, 13.0, -7.8, 22.0, -8.3, x);
    }
    return -8.3;
  }
  if (x >= -7.8) {
    return evalQuadBezierZAtX(0.0, -8.7, -3.4, -7.9, -7.8, -8.6, x);
  }
  if (x >= -22.0) {
    return evalQuadBezierZAtX(-7.8, -8.6, -13.5, -9.4, -22.0, -8.4, x);
  }
  return -8.4;
}

/** Front (+Z) shoreline Z contour of `misty_dawn_lake` bank peninsula (matches bankShape exactly). */
function getMistyDawnLakeFrontShoreZ(x: number): number {
  if (x >= 0) {
    if (x <= 4.3) {
      return evalQuadBezierZAtX(0.0, 0.36, 2.7, 0.5, 4.3, -0.32, x);
    }
    if (x <= 6.8) {
      return evalQuadBezierZAtX(4.3, -0.32, 5.9, -1.65, 6.8, -4.4, x);
    }
    return -4.4;
  }
  if (x >= -4.2) {
    return evalQuadBezierZAtX(0.0, 0.36, -2.6, 0.52, -4.2, -0.35, x);
  }
  if (x >= -6.8) {
    return evalQuadBezierZAtX(-4.2, -0.35, -5.8, -1.7, -6.8, -4.4, x);
  }
  return -4.4;
}

/** Rear (-Z) shoreline Z contour of `misty_dawn_lake` bank peninsula (water sits behind z < backShoreZ). */
function getMistyDawnLakeBackShoreZ(x: number): number {
  const ax = Math.min(6.8, Math.abs(x));
  return evalQuadBezierZAtX(0.0, -4.8, 3.4, -4.8, 6.8, -4.4, ax);
}

/** Meandering river centerline matching buildStory3DRiverCourtyardStage.ts (pure math for terrain & tests). */
export function getRiverCourtyardCenterZ(x: number): number {
  return -6.7 + Math.sin(x * 0.16) * 0.72;
}

const RIVER_COURTYARD_HALF_WIDTH = 2.05;

const STAGE_PLATFORMS_RECT: Partial<Record<Story3DBackgroundId, readonly StagePlatformBox[]>> = {
  khmer_lakeside_village: [
    {
      id: "lakeside_pier",
      labelKm: "ស្ពានកំពង់ទឹកឈើ",
      minX: 0.4,
      maxX: 1.5,
      minZ: -8.75,
      maxZ: -6.45,
      topY: 0.22,
    },
    {
      id: "lakeside_boat",
      labelKm: "ទូកឈើលើបឹង",
      minX: -1.68,
      maxX: -0.02,
      minZ: -5.32,
      maxZ: -4.58,
      topY: 0.16,
    },
  ],
  khmer_millionaire_mansion: [
    {
      id: "mansion_veranda",
      labelKm: "រានហាលផ្ទះមហាសេដ្ឋី",
      minX: -5.55,
      maxX: 5.55,
      minZ: -6.75,
      maxZ: -2.35,
      topY: 1.65,
    },
  ],
  khmer_classroom: [
    {
      id: "kcm_dais",
      labelKm: "វេទិកាគ្រូបង្រៀន",
      minX: -4.4,
      maxX: 4.4,
      minZ: -5.6,
      maxZ: -4.0,
      topY: 0.22,
    },
    {
      id: "kcm_hero_bench_l",
      labelKm: "កៅអីតុរៀនខាងឆ្វេង",
      minX: -2.52,
      maxX: -0.78,
      minZ: 1.65,
      maxZ: 2.15,
      topY: 0.38,
    },
    {
      id: "kcm_hero_bench_r",
      labelKm: "កៅអីតុរៀនខាងស្ដាំ",
      minX: 0.78,
      maxX: 2.52,
      minZ: 1.65,
      maxZ: 2.15,
      topY: 0.38,
    },
  ],
  khmer_living_room: [
    {
      id: "klr_sofa",
      labelKm: "សាឡុងបន្ទប់ទទួលភ្ញៀវ",
      minX: -1.65,
      maxX: 1.65,
      minZ: -2.05,
      maxZ: -1.25,
      topY: 0.42,
    },
    {
      id: "klr_armchair_l",
      labelKm: "កៅអីទទួលភ្ញៀវខាងឆ្វេង",
      minX: -3.3,
      maxX: -2.4,
      minZ: -0.45,
      maxZ: 0.55,
      topY: 0.42,
    },
    {
      id: "klr_armchair_r",
      labelKm: "កៅអីទទួលភ្ញៀវខាងស្ដាំ",
      minX: 2.4,
      maxX: 3.3,
      minZ: -0.45,
      maxZ: 0.55,
      topY: 0.42,
    },
    {
      id: "klr_study_chair",
      labelKm: "កៅអីតុរៀន",
      minX: 4.15,
      maxX: 5.15,
      minZ: -1.95,
      maxZ: -1.25,
      topY: 0.42,
    },
  ],
  khmer_train_station: [
    // List the 4 sittable train seats BEFORE the carriage interior floor so resolveStageTerrain hits topY=0.42 first!
    {
      id: "kts_seat_1",
      labelKm: "កៅអីរថភ្លើងទី១",
      minX: -1.9,
      maxX: -0.8,
      minZ: -2.42,
      maxZ: -1.68,
      topY: 0.42,
    },
    {
      id: "kts_seat_2",
      labelKm: "កៅអីរថភ្លើងទី២",
      minX: -0.45,
      maxX: 0.65,
      minZ: -2.42,
      maxZ: -1.68,
      topY: 0.42,
    },
    {
      id: "kts_seat_3",
      labelKm: "កៅអីរថភ្លើងទី៣",
      minX: 0.8,
      maxX: 1.9,
      minZ: -2.42,
      maxZ: -1.68,
      topY: 0.42,
    },
    {
      id: "kts_seat_4",
      labelKm: "កៅអីរថភ្លើងទី៤",
      minX: 2.05,
      maxX: 3.15,
      minZ: -2.42,
      maxZ: -1.68,
      topY: 0.42,
    },
    // Walkable interior passenger carriage floor (flush step from station platform y=0 -> y=0.08)
    {
      id: "kts_coach_floor",
      labelKm: "កម្រាលក្នុងទូរថភ្លើង",
      minX: -2.25,
      maxX: 3.55,
      minZ: -2.68,
      maxZ: -0.68,
      topY: 0.08,
    },
    // Far-left station waiting bench (sittable)
    {
      id: "kts_station_bench",
      labelKm: "កៅអីរង់ចាំនៅស្ថានីយ",
      minX: -7.95,
      maxX: -6.05,
      minZ: 2.25,
      maxZ: 2.85,
      topY: 0.42,
    },
  ],
  rice_field: [
    {
      id: "rice_bridge",
      labelKm: "ស្ពានឈើឆ្លងអូរ",
      minX: 0.67,
      maxX: 2.43,
      minZ: -3.93,
      maxZ: -2.27,
      topY: 0.18,
    },
  ],
  lotus_pond: [
    {
      id: "lotus_arch_bridge",
      labelKm: "ស្ពានឈើស្រះផ្កាឈូក",
      minX: -2.65,
      maxX: 2.65,
      minZ: -5.25,
      maxZ: -3.95,
      topY: 0.34,
    },
  ],
  wildlife_river_courtyard: [
    {
      id: "rc_bridge",
      labelKm: "ស្ពានឈើឆ្លងទឹកទន្លេ",
      minX: -0.95,
      maxX: 0.95,
      minZ: -8.9,
      maxZ: -4.5,
      topY: 0.28,
    },
    {
      id: "rc_pier",
      labelKm: "ស្ពានកំពង់ទឹកឈើ",
      minX: 2.2,
      maxX: 3.6,
      minZ: -6.1,
      maxZ: -4.4,
      topY: 0.18,
    },
    {
      id: "rc_boat",
      labelKm: "ទូកឈើលើទឹកទន្លេ",
      minX: -3.55,
      maxX: -1.45,
      minZ: -7.08,
      maxZ: -6.18,
      topY: 0.22,
    },
  ],
  kids_playground_wildlife: [
    {
      id: "rc_bridge",
      labelKm: "ស្ពានឈើឆ្លងទឹកទន្លេ",
      minX: -0.95,
      maxX: 0.95,
      minZ: -8.9,
      maxZ: -4.5,
      topY: 0.28,
    },
    {
      id: "rc_pier",
      labelKm: "ស្ពានកំពង់ទឹកឈើ",
      minX: 2.2,
      maxX: 3.6,
      minZ: -6.1,
      maxZ: -4.4,
      topY: 0.18,
    },
    {
      id: "rc_boat",
      labelKm: "ទូកឈើលើទឹកទន្លេ",
      minX: -3.55,
      maxX: -1.45,
      minZ: -7.08,
      maxZ: -6.18,
      topY: 0.22,
    },
  ],
};

STAGE_PLATFORMS_RECT.kids_playground_khmer_alphabet = STAGE_PLATFORMS_RECT.kids_playground_wildlife;
STAGE_PLATFORMS_RECT.kids_playground_khmer_pond_popup = [
  ...(STAGE_PLATFORMS_RECT.kids_playground_wildlife ?? []),
  {
    id: "kpp_duck_boat",
    labelKm: "ទូកទាស្រះខ្មែរ",
    minX: -0.68,
    maxX: 0.68,
    minZ: 4.18,
    maxZ: 5.26,
    topY: 0.34,
  },
  {
    id: "kpp_sala_deck",
    labelKm: "សាលាស្រះខ្មែរ",
    minX: -1.25,
    maxX: 1.25,
    minZ: -11.0,
    maxZ: -8.9,
    topY: 0.38,
  },
];
STAGE_PLATFORMS_RECT.kids_playground_srah_popup = STAGE_PLATFORMS_RECT.kids_playground_khmer_pond_popup;
STAGE_PLATFORMS_RECT.kids_playground_khmer_numbers_popup = STAGE_PLATFORMS_RECT.kids_playground_khmer_pond_popup;
STAGE_PLATFORMS_RECT.kids_playground_khmer_literacy_popup = STAGE_PLATFORMS_RECT.kids_playground_khmer_pond_popup;
STAGE_PLATFORMS_RECT.kids_playground_az_popup = STAGE_PLATFORMS_RECT.kids_playground_khmer_pond_popup;
STAGE_PLATFORMS_RECT.living_nature_sanctuary = [
  { id: "lns_bridge", labelKm: "ស្ពានឈើឆ្លងទន្លេ", minX: -0.95, maxX: 0.95, minZ: -9.0, maxZ: -4.4, topY: 0.28 },
  { id: "lns_pier", labelKm: "ស្ពានកំពង់ទឹកឈើ", minX: 2.2, maxX: 3.65, minZ: -6.1, maxZ: -4.3, topY: 0.18 },
  { id: "lns_boat", labelKm: "ទូកឈើលើទន្លេ", minX: -3.55, maxX: -1.45, minZ: -7.12, maxZ: -6.18, topY: 0.22 },
  { id: "lns_raft", labelKm: "ក្បូនឫស្សី", minX: 4.65, maxX: 6.45, minZ: -6.9, maxZ: -5.65, topY: 0.16 },
  { id: "lns_duck_boat", labelKm: "ទូកទាស្រះឈូក", minX: 4.15, maxX: 5.55, minZ: 2.3, maxZ: 3.38, topY: 0.26 },
  { id: "lns_log_bench", labelKm: "គល់ឈើអង្គុយលេង", minX: -3.85, maxX: -2.15, minZ: 1.55, maxZ: 2.25, topY: 0.34 },
  { id: "lns_swing", labelKm: "ទោងខ្សែពួរដើមឈើ", minX: -4.9, maxX: -4.1, minZ: -1.85, maxZ: -1.15, topY: 0.38 },
];
STAGE_PLATFORMS_RECT.music_nature_festival = [
  ...STAGE_PLATFORMS_RECT.living_nature_sanctuary,
  { id: "mnf_dance_floor", labelKm: "ឆាករាំ LED តន្ត្រី", minX: -2.65, maxX: 2.65, minZ: -1.18, maxZ: 1.32, topY: 0.09 },
  { id: "mnf_music_pony", labelKm: "សេះយោលតន្ត្រី", minX: 2.8, maxX: 3.9, minZ: 0.6, maxZ: 1.7, topY: 0.56 },
];

const STAGE_PLATFORMS_CIRCLE: Partial<Record<Story3DBackgroundId, readonly StagePlatformCircle[]>> = {
  mountain_waterfall: [
    {
      id: "waterfall_deck",
      labelKm: "រានឈើមើលទឹកជ្រោះ",
      cx: 0,
      cz: 0.2,
      radius: 3.55,
      topY: 0.05,
    },
  ],
  lotus_pond: [
    {
      id: "lotus_center_stage",
      labelKm: "ទីលានឈើកណ្ដាលស្រះឈូក",
      cx: 0,
      cz: 0,
      radius: 3.45,
      topY: 0.05,
    },
  ],
  living_nature_sanctuary: [
    { id: "lns_stone_0", labelKm: "ថ្មឈានឆ្លងអូរ", cx: -6.95, cz: -9.25, radius: 0.48, topY: 0.12 },
    { id: "lns_stone_1", labelKm: "ថ្មឈានឆ្លងអូរ", cx: -6.42, cz: -8.55, radius: 0.5, topY: 0.12 },
    { id: "lns_stone_2", labelKm: "ថ្មឈានឆ្លងអូរ", cx: -6.05, cz: -7.85, radius: 0.48, topY: 0.12 },
  ],
  music_nature_festival: [
    { id: "lns_stone_0", labelKm: "ថ្មឈានឆ្លងអូរ", cx: -6.95, cz: -9.25, radius: 0.48, topY: 0.12 },
    { id: "lns_stone_1", labelKm: "ថ្មឈានឆ្លងអូរ", cx: -6.42, cz: -8.55, radius: 0.5, topY: 0.12 },
    { id: "lns_stone_2", labelKm: "ថ្មឈានឆ្លងអូរ", cx: -6.05, cz: -7.85, radius: 0.48, topY: 0.12 },
  ],
  khmer_new_year_sangkran: [
    { id: "sny_lotus_plaza", labelKm: "ទីលានរាំវង់សង្ក្រាន្ត", cx: 0, cz: -0.35, radius: 4.45, topY: 0.06 },
  ],
  khmer_pchum_ben: [
    { id: "pb_courtyard", labelKm: "ទីធ្លាវត្តភ្ជុំបិណ្ឌ", cx: 0, cz: -0.3, radius: 4.5, topY: 0.06 },
  ],
  khmer_bon_om_touk: [
    { id: "bot_promenade_plaza", labelKm: "ទីលានមាត់ទន្លេចតុមុខ", cx: 0, cz: 0.25, radius: 3.0, topY: 0.06 },
  ],
  khmer_meak_bochea: [
    { id: "mb_courtyard", labelKm: "ទីធ្លាធម្មចក្រមាឃបូជា", cx: 0, cz: -0.2, radius: 3.4, topY: 0.06 },
  ],
  khmer_visak_bochea: [
    { id: "vb_courtyard", labelKm: "ទីធ្លាផ្កាឈូកវិសាខបូជា", cx: 0, cz: -0.2, radius: 3.4, topY: 0.06 },
  ],
  khmer_chol_preah_vossa: [
    { id: "cpv_courtyard", labelKm: "ទីធ្លាវត្តចូលព្រះវស្សា", cx: 0, cz: -0.2, radius: 3.4, topY: 0.06 },
  ],
  khmer_chenh_preah_vossa: [
    { id: "cnp_courtyard", labelKm: "ទីធ្លាវត្តចេញព្រះវស្សា", cx: 0, cz: -0.2, radius: 3.4, topY: 0.06 },
  ],
  khmer_kathin_tean: [
    { id: "kt_courtyard", labelKm: "ទីធ្លាវត្តបុណ្យកឋិនទាន", cx: 0, cz: -0.2, radius: 3.4, topY: 0.06 },
  ],
  khmer_phka_prak_phnom_khsach_abhisek: [
    { id: "ppk_courtyard", labelKm: "ទីធ្លាវត្តបុណ្យកុសល", cx: 0, cz: -0.2, radius: 3.4, topY: 0.06 },
  ],
  khmer_chrot_preah_nongkoal: [
    { id: "cpn_plaza", labelKm: "ទីលានវាលព្រះមេរុច្រត់ព្រះនង្គ័ល", cx: 0, cz: -0.2, radius: 3.4, topY: 0.06 },
  ],
  khmer_bon_dar_lean: [
    { id: "bdl_plaza", labelKm: "លានបុណ្យដារលាន", cx: 0, cz: -0.2, radius: 3.4, topY: 0.06 },
  ],
  khmer_chinese_new_year: [
    { id: "cny_plaza", labelKm: "ទីធ្លាបុណ្យចូលឆ្នាំចិន", cx: 0, cz: -0.2, radius: 3.4, topY: 0.06 },
  ],
  khmer_leang_neak_ta: [
    { id: "lnt_plaza", labelKm: "ទីធ្លាបុណ្យឡើងអ្នកតា / បំបួសនាគ", cx: 0, cz: -0.2, radius: 3.4, topY: 0.06 },
  ],
  khmer_sen_donta_housewarming: [
    { id: "sdh_plaza", labelKm: "ទីធ្លាបុណ្យសែនដូនតា / ឡើងផ្ទះ / កាត់សក់បង្កក់សិរី", cx: 0, cz: -0.2, radius: 3.4, topY: 0.06 },
  ],
};

/** Rain puddles in `rainy_ancient_village` (shallow reflective splash pools). */
const RAINY_PUDDLES: readonly { x: number; z: number; rx: number; rz: number }[] = [
  { x: -0.35, z: 0.95, rx: 0.85, rz: 0.55 },
  { x: 0.55, z: -0.55, rx: 0.72, rz: 0.48 },
  { x: -0.25, z: -2.25, rx: 0.68, rz: 0.45 },
  { x: 1.05, z: -3.55, rx: 0.75, rz: 0.5 },
];

const BAMBOO_MOON_STALKS: StageObstacleSpec[] = [
  -4.2, -3.5, -2.9, -2.3, 2.4, 3.0, 3.7, 4.3,
].map((bx, i) => ({
  id: `bm_stalk_${i}`,
  labelKm: "គុម្ពឫស្សី",
  kind: "tree" as const,
  x: bx,
  z: -2.2 - (i % 3) * 0.8,
  radius: 0.28,
}));

const STAGE_OBSTACLES: Partial<Record<Story3DBackgroundId, readonly StageObstacleSpec[]>> = {
  khmer_lakeside_village: [
    { id: "house_left", labelKm: "ផ្ទះអ្នកភូមិខ្មែរ", kind: "house", x: -5.45, z: -4.55, radius: 1.48 },
    { id: "house_right", labelKm: "ផ្ទះអ្នកភូមិខ្មែរ", kind: "house", x: 5.5, z: -4.65, radius: 1.45 },
    { id: "house_far_left", labelKm: "ផ្ទះអ្នកភូមិខ្មែរ", kind: "house", x: -7.5, z: -9.8, radius: 1.5 },
    { id: "house_far_right", labelKm: "ផ្ទះអ្នកភូមិខ្មែរ", kind: "house", x: 7.45, z: -10.1, radius: 1.5 },
    { id: "banyan_left", labelKm: "ដើមឈើធំ", kind: "tree", x: -6.85, z: -4.45, radius: 0.78 },
    { id: "banyan_right", labelKm: "ដើមឈើធំ", kind: "tree", x: 6.95, z: -4.55, radius: 0.78 },
    { id: "banyan_far_left", labelKm: "ដើមឈើធំ", kind: "tree", x: -3.5, z: -10.2, radius: 0.74 },
    { id: "banyan_far_right", labelKm: "ដើមឈើធំ", kind: "tree", x: 3.7, z: -10.4, radius: 0.74 },
    { id: "palm_left_1", labelKm: "ដើមត្នោត", kind: "tree", x: -7.8, z: -5.6, radius: 0.36 },
    { id: "palm_right_1", labelKm: "ដើមត្នោត", kind: "tree", x: 7.7, z: -5.8, radius: 0.36 },
    { id: "banana_left", labelKm: "ដើមចេក", kind: "tree", x: -3.55, z: -2.4, radius: 0.44 },
    { id: "banana_right", labelKm: "ដើមចេក", kind: "tree", x: 3.65, z: -2.55, radius: 0.44 },
    { id: "bush_left", labelKm: "គុម្ពផ្កា", kind: "bush", x: -3.9, z: -1.75, radius: 0.46 },
    { id: "bush_right", labelKm: "គុម្ពផ្កា", kind: "bush", x: 3.95, z: -1.85, radius: 0.46 },
    { id: "rock_left", labelKm: "ថ្មមាត់បឹង", kind: "rock", x: -3.45, z: -2.05, radius: 0.4 },
    { id: "rock_right", labelKm: "ថ្មមាត់បឹង", kind: "rock", x: 3.55, z: -2.18, radius: 0.42 },
    { id: "lantern_left", labelKm: "បង្គោលគោម", kind: "prop", x: -3.65, z: -2.15, radius: 0.22 },
    { id: "lantern_right", labelKm: "បង្គោលគោម", kind: "prop", x: 3.72, z: -2.25, radius: 0.22 },
    { id: "wildlife_deer_bg", labelKm: "សត្វប្រើសផឹកទឹក", kind: "wildlife", x: -3.15, z: -1.18, radius: 0.56 },
    { id: "wildlife_elephant_bg", labelKm: "សត្វដំរីផឹកទឹក", kind: "wildlife", x: 3.45, z: -1.32, radius: 0.78 },
    { id: "wildlife_rabbit_bg", labelKm: "សត្វទន្សាយ", kind: "wildlife", x: 2.15, z: -1.02, radius: 0.34 },
  ],
  khmer_school_campus: [
    ...makeWallSegments("ks_main_front", "អគារសាលាបឋមសិក្សា", -4.1, -8.15, 4.1, -8.15, 0.48),
    { id: "ks_wing_left", labelKm: "អគារ ក", kind: "house", x: -7.1, z: -6.75, radius: 2.15 },
    { id: "ks_wing_right", labelKm: "អគារ ខ", kind: "house", x: 7.1, z: -6.75, radius: 2.15 },
    { id: "ks_bike_shed", labelKm: "រោងកង់សិស្ស", kind: "house", x: 9.4, z: -4.35, radius: 1.45 },
    { id: "ks_flagpole", labelKm: "បង្គោលទង់ជាតិ", kind: "prop", x: 0, z: -4.65, radius: 1.15 },
    { id: "ks_bench_left", labelKm: "បង់អង្គុយ", kind: "prop", x: -2.95, z: -5.0, radius: 0.62 },
    { id: "ks_bench_right", labelKm: "បង់អង្គុយ", kind: "prop", x: 2.95, z: -5.0, radius: 0.62 },
    ...makeWallSegments("ks_flower_garden", "សួនផ្កា", -6.25, -2.45, -3.65, -2.45, 1.05),
    ...makeWallSegments("ks_veg_garden", "សួនបន្លែ", 3.65, -2.45, 6.25, -2.45, 1.05),
    { id: "ks_water_barrel", labelKm: "ធុងទឹកស្រោចបន្លែ", kind: "prop", x: 6.77, z: -2.15, radius: 0.36 },
    { id: "ks_tree_fl", labelKm: "ដើមឈើធំ", kind: "tree", x: -8.4, z: -3.55, radius: 0.72 },
    { id: "ks_tree_fr", labelKm: "ដើមឈើធំ", kind: "tree", x: 8.6, z: -2.95, radius: 0.72 },
    { id: "ks_tree_bl", labelKm: "ដើមឈើធំ", kind: "tree", x: -5.1, z: -9.8, radius: 0.78 },
    { id: "ks_tree_br", labelKm: "ដើមឈើធំ", kind: "tree", x: 5.2, z: -9.9, radius: 0.78 },
    { id: "ks_tree_fbl", labelKm: "ដើមឈើធំ", kind: "tree", x: -11.4, z: -9.2, radius: 0.8 },
    { id: "ks_tree_fbr", labelKm: "ដើមឈើធំ", kind: "tree", x: 11.4, z: -9.4, radius: 0.8 },
  ],
  khmer_pagoda_garden: [
    ...makeWallSegments("kp_vihear_front", "ព្រះវិហារ", -3.95, -7.85, 3.95, -7.85, 0.55),
    { id: "kp_stupa_left", labelKm: "ចេតិយមាស", kind: "house", x: -5.7, z: -9.85, radius: 1.15 },
    { id: "kp_stupa_right", labelKm: "ចេតិយមាស", kind: "house", x: 5.7, z: -9.85, radius: 1.15 },
    { id: "kp_kuti_left", labelKm: "កុដិព្រះសង្ឃ", kind: "house", x: -7.65, z: -6.9, radius: 2.05 },
    { id: "kp_sala_right", labelKm: "សាលាឆាន់", kind: "house", x: 7.65, z: -6.9, radius: 2.1 },
    { id: "kp_incense_urn", labelKm: "ជើងធូប", kind: "prop", x: 0, z: -7.25, radius: 0.55 },
    { id: "kp_flagpole", labelKm: "បង្គោលទង់ជាតិ", kind: "prop", x: 0, z: -4.65, radius: 1.18 },
    { id: "kp_buddhist_flagpole", labelKm: "បង្គោលទង់ពុទ្ធសាសនា", kind: "prop", x: 1.65, z: -5.25, radius: 0.42 },
    { id: "kp_bench_left", labelKm: "បង់អង្គុយ", kind: "prop", x: -3.05, z: -5.05, radius: 0.62 },
    { id: "kp_bench_right", labelKm: "បង់អង្គុយ", kind: "prop", x: 3.05, z: -5.05, radius: 0.62 },
    ...makeWallSegments("kp_flower_garden", "សួនផ្កា", -6.25, -2.45, -3.65, -2.45, 1.05),
    { id: "kp_stone_lantern", labelKm: "ចង្កៀងថ្ម", kind: "prop", x: -6.73, z: -2.0, radius: 0.34 },
    ...makeWallSegments("kp_veg_garden", "សួនបន្លែ", 3.65, -2.45, 6.25, -2.45, 1.05),
    { id: "kp_water_jar", labelKm: "ពាងទឹក", kind: "prop", x: 6.75, z: -2.15, radius: 0.38 },
    { id: "kp_bodhi_fl", labelKm: "ដើមពោធិ៍ធំ", kind: "tree", x: -8.75, z: -3.35, radius: 0.78 },
    { id: "kp_bodhi_fr", labelKm: "ដើមពោធិ៍ធំ", kind: "tree", x: 8.85, z: -3.05, radius: 0.78 },
    { id: "kp_bodhi_bl", labelKm: "ដើមពោធិ៍ធំ", kind: "tree", x: -5.15, z: -11.0, radius: 0.82 },
    { id: "kp_bodhi_br", labelKm: "ដើមពោធិ៍ធំ", kind: "tree", x: 5.25, z: -11.0, radius: 0.82 },
    { id: "kp_bodhi_fbl", labelKm: "ដើមពោធិ៍ធំ", kind: "tree", x: -11.8, z: -9.2, radius: 0.84 },
    { id: "kp_bodhi_fbr", labelKm: "ដើមពោធិ៍ធំ", kind: "tree", x: 11.8, z: -9.4, radius: 0.84 },
  ],
  deep_jungle_wildlife: [
    { id: "dj_tree_l1", labelKm: "ដើមឈើធំ", kind: "tree", x: -7.6, z: -4.8, radius: 1.05 },
    { id: "dj_tree_r1", labelKm: "ដើមឈើធំ", kind: "tree", x: 7.8, z: -5.1, radius: 1.05 },
    { id: "dj_tree_l2", labelKm: "ដើមឈើធំ", kind: "tree", x: -10.8, z: -8.8, radius: 1.15 },
    { id: "dj_tree_r2", labelKm: "ដើមឈើធំ", kind: "tree", x: 10.8, z: -8.6, radius: 1.15 },
    { id: "dj_tree_bl", labelKm: "ដើមឈើធំ", kind: "tree", x: -5.2, z: -11.4, radius: 1.1 },
    { id: "dj_tree_br", labelKm: "ដើមឈើធំ", kind: "tree", x: 5.8, z: -11.6, radius: 1.1 },
    { id: "dj_rock_l", labelKm: "ថ្មស្លែ", kind: "rock", x: -5.8, z: -2.9, radius: 0.85 },
    { id: "dj_rock_r", labelKm: "ថ្មស្លែ", kind: "rock", x: 6.1, z: -3.1, radius: 0.9 },
    { id: "dj_rock_wolf", labelKm: "ថ្មខ្ពស់", kind: "rock", x: -8.2, z: -8.8, radius: 1.55 },
    { id: "dj_rock_tiger", labelKm: "ថ្មស្លែ", kind: "rock", x: 5.1, z: -6.9, radius: 1.0 },
    { id: "dj_elephant", labelKm: "ដំរីព្រៃ", kind: "wildlife", x: -4.2, z: -5.55, radius: 0.9 },
    { id: "dj_deer", labelKm: "ប្រើសព្រៃ", kind: "wildlife", x: -1.95, z: -6.15, radius: 0.65 },
    { id: "dj_tiger", labelKm: "ខ្លាធំ", kind: "wildlife", x: 5.1, z: -6.1, radius: 0.72 },
    { id: "dj_bear", labelKm: "ខ្លាឃ្មុំ", kind: "wildlife", x: 7.15, z: -4.35, radius: 0.75 },
    { id: "dj_peacock", labelKm: "សត្វក្ងោក", kind: "wildlife", x: -4.85, z: -3.75, radius: 0.55 },
    { id: "dj_rabbit", labelKm: "ទន្សាយ", kind: "wildlife", x: -3.55, z: -2.6, radius: 0.38 },
    { id: "dj_giraffe", labelKm: "សត្វហ្សីរ៉ាហ្វ", kind: "wildlife", x: 8.6, z: -8.5, radius: 0.85 },
  ],
  deep_jungle_village_lake: [
    { id: "djvl_tree_l1", labelKm: "ដើមឈើធំ", kind: "tree", x: -7.6, z: -4.8, radius: 1.05 },
    { id: "djvl_tree_r1", labelKm: "ដើមឈើធំ", kind: "tree", x: 7.8, z: -5.1, radius: 1.05 },
    { id: "djvl_tree_l2", labelKm: "ដើមឈើធំ", kind: "tree", x: -10.8, z: -8.8, radius: 1.15 },
    { id: "djvl_tree_r2", labelKm: "ដើមឈើធំ", kind: "tree", x: 10.8, z: -8.6, radius: 1.15 },
    { id: "djvl_tree_bl", labelKm: "ដើមឈើធំ", kind: "tree", x: -5.2, z: -11.4, radius: 1.1 },
    { id: "djvl_tree_br", labelKm: "ដើមឈើធំ", kind: "tree", x: 5.8, z: -11.6, radius: 1.1 },
    { id: "djvl_rock_l", labelKm: "ថ្មស្លែ", kind: "rock", x: -5.8, z: -2.9, radius: 0.85 },
    { id: "djvl_rock_r", labelKm: "ថ្មស្លែ", kind: "rock", x: 6.1, z: -3.1, radius: 0.9 },
    { id: "djvl_rock_wolf", labelKm: "ថ្មខ្ពស់", kind: "rock", x: -8.2, z: -8.8, radius: 1.55 },
    { id: "djvl_rock_tiger", labelKm: "ថ្មស្លែ", kind: "rock", x: 5.1, z: -6.9, radius: 1.0 },
    { id: "djvl_elephant", labelKm: "ដំរីព្រៃ", kind: "wildlife", x: -4.2, z: -5.55, radius: 0.9 },
    { id: "djvl_deer", labelKm: "ប្រើសព្រៃ", kind: "wildlife", x: -1.95, z: -6.15, radius: 0.65 },
    { id: "djvl_tiger", labelKm: "ខ្លាធំ", kind: "wildlife", x: 5.1, z: -6.1, radius: 0.72 },
    { id: "djvl_bear", labelKm: "ខ្លាឃ្មុំ", kind: "wildlife", x: 7.15, z: -4.35, radius: 0.75 },
    { id: "djvl_peacock", labelKm: "សត្វក្ងោក", kind: "wildlife", x: -4.85, z: -3.75, radius: 0.55 },
    { id: "djvl_rabbit", labelKm: "ទន្សាយ", kind: "wildlife", x: -3.55, z: -2.6, radius: 0.38 },
    { id: "djvl_giraffe", labelKm: "សត្វហ្សីរ៉ាហ្វ", kind: "wildlife", x: 8.6, z: -8.5, radius: 0.85 },
    { id: "djvl_stilt_house_l", labelKm: "ផ្ទះឈើខ្មែរ", kind: "house", x: -9.55, z: -2.45, radius: 1.55 },
    { id: "djvl_stilt_house_r", labelKm: "ផ្ទះឈើខ្មែរ", kind: "house", x: 9.65, z: -2.55, radius: 1.55 },
    { id: "djvl_water_jar", labelKm: "ពាងទឹក", kind: "prop", x: -5.25, z: -1.95, radius: 0.36 },
    { id: "djvl_bench", labelKm: "បង់អង្គុយ", kind: "prop", x: 5.45, z: -1.92, radius: 0.62 },
    ...makeWallSegments("djvl_fence_l", "របងឫស្សី", -10.4, -1.65, -4.4, -1.65, 0.24),
    ...makeWallSegments("djvl_fence_r", "របងឫស្សី", 4.4, -1.65, 10.4, -1.65, 0.24),
  ],
  wildlife_river_courtyard: [
    // Giant surrounding courtyard trees & sugar palms
    { id: "rc_tree_fl", labelKm: "ដើមជ្រៃធំ", kind: "tree", x: -8.3, z: 1.4, radius: 1.05 },
    { id: "rc_tree_fr", labelKm: "ដើមជ្រៃធំ", kind: "tree", x: 8.4, z: 1.2, radius: 1.08 },
    { id: "rc_tree_ml", labelKm: "ដើមឈើធំមាត់ទឹក", kind: "tree", x: -8.6, z: -3.8, radius: 1.22 },
    { id: "rc_tree_mr", labelKm: "ដើមឈើធំមាត់ទឹក", kind: "tree", x: 8.7, z: -3.6, radius: 1.18 },
    { id: "rc_tree_bl", labelKm: "ដើមពោធិ៍ធំ", kind: "tree", x: -6.2, z: -10.8, radius: 1.32 },
    { id: "rc_tree_bc", labelKm: "ដើមជ្រៃបុរាណ", kind: "tree", x: 0.5, z: -11.9, radius: 1.38 },
    { id: "rc_tree_br", labelKm: "ដើមពោធិ៍ធំ", kind: "tree", x: 6.8, z: -10.9, radius: 1.28 },
    { id: "rc_tree_far_l", labelKm: "ដើមឈើព្រៃធំ", kind: "tree", x: -12.8, z: -8.5, radius: 1.42 },
    { id: "rc_tree_far_r", labelKm: "ដើមឈើព្រៃធំ", kind: "tree", x: 12.9, z: -8.2, radius: 1.4 },
    { id: "rc_palm_0", labelKm: "ដើមត្នោតខ្ពស់", kind: "tree", x: -7.1, z: -9.8, radius: 0.45 },
    { id: "rc_palm_1", labelKm: "ដើមត្នោតខ្ពស់", kind: "tree", x: 4.4, z: -10.2, radius: 0.45 },
    { id: "rc_palm_2", labelKm: "ដើមត្នោតខ្ពស់", kind: "tree", x: -10.2, z: -1.6, radius: 0.45 },
    { id: "rc_palm_3", labelKm: "ដើមត្នោតខ្ពស់", kind: "tree", x: 10.4, z: -1.8, radius: 0.45 },
    // Riverbank mossy boulders & reeds
    { id: "rc_rock_0", labelKm: "ថ្មស្លែមាត់ទឹក", kind: "rock", x: -4.6, z: getRiverCourtyardCenterZ(-4.6) + 2.0, radius: 0.5 },
    { id: "rc_rock_1", labelKm: "ថ្មស្លែមាត់ទឹក", kind: "rock", x: 4.9, z: getRiverCourtyardCenterZ(4.9) + 1.98, radius: 0.52 },
    { id: "rc_rock_2", labelKm: "ថ្មស្លែមាត់ទឹក", kind: "rock", x: -6.8, z: getRiverCourtyardCenterZ(-6.8) - 1.95, radius: 0.56 },
    { id: "rc_rock_3", labelKm: "ថ្មស្លែមាត់ទឹក", kind: "rock", x: 3.8, z: getRiverCourtyardCenterZ(3.8) - 1.92, radius: 0.48 },
    { id: "rc_rock_4", labelKm: "ថ្មស្លែមាត់ទឹក", kind: "rock", x: -7.1, z: 2.9, radius: 0.45 },
    { id: "rc_rock_5", labelKm: "ថ្មស្លែមាត់ទឹក", kind: "rock", x: 7.2, z: 2.7, radius: 0.44 },
    { id: "rc_reed_0", labelKm: "ស្មៅមាត់ទឹក & កក់", kind: "bush", x: -5.6, z: getRiverCourtyardCenterZ(-5.6) + 1.88, radius: 0.42 },
    { id: "rc_reed_1", labelKm: "ស្មៅមាត់ទឹក & កក់", kind: "bush", x: -3.8, z: getRiverCourtyardCenterZ(-3.8) + 1.92, radius: 0.42 },
    { id: "rc_reed_2", labelKm: "ស្មៅមាត់ទឹក & កក់", kind: "bush", x: 1.8, z: getRiverCourtyardCenterZ(1.8) + 1.9, radius: 0.42 },
    { id: "rc_reed_3", labelKm: "ស្មៅមាត់ទឹក & កក់", kind: "bush", x: 4.4, z: getRiverCourtyardCenterZ(4.4) + 1.92, radius: 0.42 },
    { id: "rc_reed_4", labelKm: "ស្មៅមាត់ទឹក & កក់", kind: "bush", x: 6.1, z: getRiverCourtyardCenterZ(6.1) + 1.9, radius: 0.42 },
    { id: "rc_reed_5", labelKm: "ស្មៅមាត់ទឹក & កក់", kind: "bush", x: -4.8, z: getRiverCourtyardCenterZ(-4.8) - 1.88, radius: 0.42 },
    { id: "rc_reed_6", labelKm: "ស្មៅមាត់ទឹក & កក់", kind: "bush", x: -1.6, z: getRiverCourtyardCenterZ(-1.6) - 1.9, radius: 0.42 },
    { id: "rc_reed_7", labelKm: "ស្មៅមាត់ទឹក & កក់", kind: "bush", x: 2.6, z: getRiverCourtyardCenterZ(2.6) - 1.88, radius: 0.42 },
    { id: "rc_reed_8", labelKm: "ស្មៅមាត់ទឹក & កក់", kind: "bush", x: 5.3, z: getRiverCourtyardCenterZ(5.3) - 1.9, radius: 0.42 },
    // Floating blooming lotus flowers along calm river margins
    { id: "rc_lotus_0", labelKm: "ផ្កាឈូកលើទឹក", kind: "bush", x: -5.1, z: getRiverCourtyardCenterZ(-5.1) + 1.2, radius: 0.28 },
    { id: "rc_lotus_1", labelKm: "ស្លឹកឈូកលើទឹក", kind: "bush", x: -4.3, z: getRiverCourtyardCenterZ(-4.3) + 1.0, radius: 0.28 },
    { id: "rc_lotus_2", labelKm: "ផ្កាឈូកលើទឹក", kind: "bush", x: 4.2, z: getRiverCourtyardCenterZ(4.2) + 1.15, radius: 0.28 },
    { id: "rc_lotus_3", labelKm: "ស្លឹកឈូកលើទឹក", kind: "bush", x: 5.4, z: getRiverCourtyardCenterZ(5.4) + 1.25, radius: 0.28 },
    { id: "rc_lotus_4", labelKm: "ផ្កាឈូកលើទឹក", kind: "bush", x: 1.6, z: getRiverCourtyardCenterZ(1.6) - 1.2, radius: 0.28 },
    { id: "rc_lotus_5", labelKm: "ស្លឹកឈូកលើទឹក", kind: "bush", x: -3.1, z: getRiverCourtyardCenterZ(-3.1) - 1.3, radius: 0.28 },
    { id: "rc_lotus_6", labelKm: "ផ្កាឈូកលើទឹក", kind: "bush", x: 6.3, z: getRiverCourtyardCenterZ(6.3) - 1.15, radius: 0.28 },
    // Diverse interactive wildlife all around the courtyard & riverbanks
    { id: "rc_wl_elephant", labelKm: "ដំរីព្រៃ", kind: "wildlife", x: -5.2, z: -4.75, radius: 0.92 },
    { id: "rc_wl_deer", labelKm: "ប្រើសព្រៃ", kind: "wildlife", x: 4.15, z: -4.45, radius: 0.68 },
    { id: "rc_wl_rabbit", labelKm: "ទន្សាយ", kind: "wildlife", x: -3.45, z: -4.3, radius: 0.4 },
    { id: "rc_wl_muntjac", labelKm: "ឈ្លូស", kind: "wildlife", x: 5.85, z: -4.2, radius: 0.56 },
    { id: "rc_wl_croc", labelKm: "ក្រពើទឹកសាប", kind: "wildlife", x: 1.7, z: getRiverCourtyardCenterZ(1.7) + 0.95, radius: 0.72 },
    { id: "rc_wl_tiger", labelKm: "ខ្លាធំ", kind: "wildlife", x: -4.5, z: -9.85, radius: 0.72 },
    { id: "rc_wl_cub", labelKm: "កូនខ្លា", kind: "wildlife", x: -3.4, z: -9.5, radius: 0.48 },
    { id: "rc_wl_bear", labelKm: "ខ្លាឃ្មុំ", kind: "wildlife", x: 3.1, z: -10.1, radius: 0.76 },
    { id: "rc_wl_wolf", labelKm: "ចចកព្រៃ", kind: "wildlife", x: 5.4, z: -9.6, radius: 0.6 },
    { id: "rc_wl_monkey", labelKm: "ស្វា", kind: "wildlife", x: -7.2, z: -2.5, radius: 0.5 },
    { id: "rc_wl_owl", labelKm: "ទីទុយ", kind: "wildlife", x: 7.35, z: -2.6, radius: 0.46 },
    { id: "rc_wl_snake", labelKm: "ពស់ថ្លាន់", kind: "wildlife", x: -7.5, z: 2.4, radius: 0.52 },
    { id: "rc_wl_peacock", labelKm: "សត្វក្ងោកបញ្ចេញកន្ទុយ", kind: "wildlife", x: 7.1, z: 1.2, radius: 0.56 },
    { id: "rc_wl_flamingo_0", labelKm: "សត្វហ្វ្លាមីងហ្គោ", kind: "wildlife", x: 5.0, z: getRiverCourtyardCenterZ(5.0) - 0.55, radius: 0.48 },
    { id: "rc_wl_flamingo_1", labelKm: "សត្វហ្វ្លាមីងហ្គោ", kind: "wildlife", x: 5.95, z: getRiverCourtyardCenterZ(5.95) - 0.85, radius: 0.48 },
    { id: "rc_wl_giraffe", labelKm: "សត្វហ្សីរ៉ាហ្វកវែង", kind: "wildlife", x: 8.6, z: -9.2, radius: 0.85 },
    { id: "rc_fish_school", labelKm: "ត្រីទន្លេ & ត្រីខយ", kind: "wildlife", x: -1.2, z: getRiverCourtyardCenterZ(-1.2), radius: 0.55 },
  ],
  kids_playground_wildlife: [
    // Giant surrounding courtyard trees & sugar palms
    { id: "rc_tree_fl", labelKm: "ដើមជ្រៃធំ", kind: "tree", x: -8.3, z: 1.4, radius: 1.05 },
    { id: "rc_tree_fr", labelKm: "ដើមជ្រៃធំ", kind: "tree", x: 8.4, z: 1.2, radius: 1.08 },
    { id: "rc_tree_ml", labelKm: "ដើមឈើធំមាត់ទឹក", kind: "tree", x: -8.6, z: -3.8, radius: 1.22 },
    { id: "rc_tree_mr", labelKm: "ដើមឈើធំមាត់ទឹក", kind: "tree", x: 8.7, z: -3.6, radius: 1.18 },
    { id: "rc_tree_bl", labelKm: "ដើមពោធិ៍ធំ", kind: "tree", x: -6.2, z: -10.8, radius: 1.32 },
    { id: "rc_tree_bc", labelKm: "ដើមជ្រៃបុរាណ", kind: "tree", x: 0.5, z: -11.9, radius: 1.38 },
    { id: "rc_tree_br", labelKm: "ដើមពោធិ៍ធំ", kind: "tree", x: 6.8, z: -10.9, radius: 1.28 },
    { id: "rc_tree_far_l", labelKm: "ដើមឈើព្រៃធំ", kind: "tree", x: -12.8, z: -8.5, radius: 1.42 },
    { id: "rc_tree_far_r", labelKm: "ដើមឈើព្រៃធំ", kind: "tree", x: 12.9, z: -8.2, radius: 1.4 },
    { id: "rc_palm_0", labelKm: "ដើមត្នោតខ្ពស់", kind: "tree", x: -7.1, z: -9.8, radius: 0.45 },
    { id: "rc_palm_1", labelKm: "ដើមត្នោតខ្ពស់", kind: "tree", x: 4.4, z: -10.2, radius: 0.45 },
    { id: "rc_palm_2", labelKm: "ដើមត្នោតខ្ពស់", kind: "tree", x: -10.2, z: -1.6, radius: 0.45 },
    { id: "rc_palm_3", labelKm: "ដើមត្នោតខ្ពស់", kind: "tree", x: 10.4, z: -1.8, radius: 0.45 },
    // Riverbank mossy boulders & reeds
    { id: "rc_rock_0", labelKm: "ថ្មស្លែមាត់ទឹក", kind: "rock", x: -4.6, z: getRiverCourtyardCenterZ(-4.6) + 2.0, radius: 0.5 },
    { id: "rc_rock_1", labelKm: "ថ្មស្លែមាត់ទឹក", kind: "rock", x: 4.9, z: getRiverCourtyardCenterZ(4.9) + 1.98, radius: 0.52 },
    { id: "rc_rock_2", labelKm: "ថ្មស្លែមាត់ទឹក", kind: "rock", x: -6.8, z: getRiverCourtyardCenterZ(-6.8) - 1.95, radius: 0.56 },
    { id: "rc_rock_3", labelKm: "ថ្មស្លែមាត់ទឹក", kind: "rock", x: 3.8, z: getRiverCourtyardCenterZ(3.8) - 1.92, radius: 0.48 },
    { id: "rc_rock_4", labelKm: "ថ្មស្លែមាត់ទឹក", kind: "rock", x: -7.1, z: 2.9, radius: 0.45 },
    { id: "rc_rock_5", labelKm: "ថ្មស្លែមាត់ទឹក", kind: "rock", x: 7.2, z: 2.7, radius: 0.44 },
    { id: "rc_reed_0", labelKm: "ស្មៅមាត់ទឹក & កក់", kind: "bush", x: -5.6, z: getRiverCourtyardCenterZ(-5.6) + 1.88, radius: 0.42 },
    { id: "rc_reed_1", labelKm: "ស្មៅមាត់ទឹក & កក់", kind: "bush", x: -3.8, z: getRiverCourtyardCenterZ(-3.8) + 1.92, radius: 0.42 },
    { id: "rc_reed_2", labelKm: "ស្មៅមាត់ទឹក & កក់", kind: "bush", x: 1.8, z: getRiverCourtyardCenterZ(1.8) + 1.9, radius: 0.42 },
    { id: "rc_reed_3", labelKm: "ស្មៅមាត់ទឹក & កក់", kind: "bush", x: 4.4, z: getRiverCourtyardCenterZ(4.4) + 1.92, radius: 0.42 },
    { id: "rc_reed_4", labelKm: "ស្មៅមាត់ទឹក & កក់", kind: "bush", x: 6.1, z: getRiverCourtyardCenterZ(6.1) + 1.9, radius: 0.42 },
    { id: "rc_reed_5", labelKm: "ស្មៅមាត់ទឹក & កក់", kind: "bush", x: -4.8, z: getRiverCourtyardCenterZ(-4.8) - 1.88, radius: 0.42 },
    { id: "rc_reed_6", labelKm: "ស្មៅមាត់ទឹក & កក់", kind: "bush", x: -1.6, z: getRiverCourtyardCenterZ(-1.6) - 1.9, radius: 0.42 },
    { id: "rc_reed_7", labelKm: "ស្មៅមាត់ទឹក & កក់", kind: "bush", x: 2.6, z: getRiverCourtyardCenterZ(2.6) - 1.88, radius: 0.42 },
    { id: "rc_reed_8", labelKm: "ស្មៅមាត់ទឹក & កក់", kind: "bush", x: 5.3, z: getRiverCourtyardCenterZ(5.3) - 1.9, radius: 0.42 },
    // Floating blooming lotus flowers along calm river margins
    { id: "rc_lotus_0", labelKm: "ផ្កាឈូកលើទឹក", kind: "bush", x: -5.1, z: getRiverCourtyardCenterZ(-5.1) + 1.2, radius: 0.28 },
    { id: "rc_lotus_1", labelKm: "ស្លឹកឈូកលើទឹក", kind: "bush", x: -4.3, z: getRiverCourtyardCenterZ(-4.3) + 1.0, radius: 0.28 },
    { id: "rc_lotus_2", labelKm: "ផ្កាឈូកលើទឹក", kind: "bush", x: 4.2, z: getRiverCourtyardCenterZ(4.2) + 1.15, radius: 0.28 },
    { id: "rc_lotus_3", labelKm: "ស្លឹកឈូកលើទឹក", kind: "bush", x: 5.4, z: getRiverCourtyardCenterZ(5.4) + 1.25, radius: 0.28 },
    { id: "rc_lotus_4", labelKm: "ផ្កាឈូកលើទឹក", kind: "bush", x: 1.6, z: getRiverCourtyardCenterZ(1.6) - 1.2, radius: 0.28 },
    { id: "rc_lotus_5", labelKm: "ស្លឹកឈូកលើទឹក", kind: "bush", x: -3.1, z: getRiverCourtyardCenterZ(-3.1) - 1.3, radius: 0.28 },
    { id: "rc_lotus_6", labelKm: "ផ្កាឈូកលើទឹក", kind: "bush", x: 6.3, z: getRiverCourtyardCenterZ(6.3) - 1.15, radius: 0.28 },
    // Diverse interactive wildlife all around the courtyard & riverbanks
    { id: "rc_wl_elephant", labelKm: "ដំរីព្រៃ", kind: "wildlife", x: -5.2, z: -4.75, radius: 0.92 },
    { id: "rc_wl_deer", labelKm: "ប្រើសព្រៃ", kind: "wildlife", x: 4.15, z: -4.45, radius: 0.68 },
    { id: "rc_wl_rabbit", labelKm: "ទន្សាយ", kind: "wildlife", x: -3.45, z: -4.3, radius: 0.4 },
    { id: "rc_wl_muntjac", labelKm: "ឈ្លូស", kind: "wildlife", x: 5.85, z: -4.2, radius: 0.56 },
    { id: "rc_wl_croc", labelKm: "ក្រពើទឹកសាប", kind: "wildlife", x: 1.7, z: getRiverCourtyardCenterZ(1.7) + 0.95, radius: 0.72 },
    { id: "rc_wl_tiger", labelKm: "ខ្លាធំ", kind: "wildlife", x: -4.5, z: -9.85, radius: 0.72 },
    { id: "rc_wl_cub", labelKm: "កូនខ្លា", kind: "wildlife", x: -3.4, z: -9.5, radius: 0.48 },
    { id: "rc_wl_bear", labelKm: "ខ្លាឃ្មុំ", kind: "wildlife", x: 3.1, z: -10.1, radius: 0.76 },
    { id: "rc_wl_wolf", labelKm: "ចចកព្រៃ", kind: "wildlife", x: 5.4, z: -9.6, radius: 0.6 },
    { id: "rc_wl_monkey", labelKm: "ស្វា", kind: "wildlife", x: -7.2, z: -2.5, radius: 0.5 },
    { id: "rc_wl_owl", labelKm: "ទីទុយ", kind: "wildlife", x: 7.35, z: -2.6, radius: 0.46 },
    { id: "rc_wl_snake", labelKm: "ពស់ថ្លាន់", kind: "wildlife", x: -7.5, z: 2.4, radius: 0.52 },
    { id: "rc_wl_peacock", labelKm: "សត្វក្ងោកបញ្ចេញកន្ទុយ", kind: "wildlife", x: 7.1, z: 1.2, radius: 0.56 },
    { id: "rc_wl_flamingo_0", labelKm: "សត្វហ្វ្លាមីងហ្គោ", kind: "wildlife", x: 5.0, z: getRiverCourtyardCenterZ(5.0) - 0.55, radius: 0.48 },
    { id: "rc_wl_flamingo_1", labelKm: "សត្វហ្វ្លាមីងហ្គោ", kind: "wildlife", x: 5.95, z: getRiverCourtyardCenterZ(5.95) - 0.85, radius: 0.48 },
    { id: "rc_wl_giraffe", labelKm: "សត្វហ្សីរ៉ាហ្វកវែង", kind: "wildlife", x: 8.6, z: -9.2, radius: 0.85 },
    { id: "rc_fish_school", labelKm: "ត្រីទន្លេ & ត្រីខយ", kind: "wildlife", x: -1.2, z: getRiverCourtyardCenterZ(-1.2), radius: 0.55 },
    // Kids playground equipment around the perimeter (center remains flat & clear)
    { id: "pg_arch_l", labelKm: "ខ្លោងទ្វារសួនកុមារ", kind: "pillar", x: -1.48, z: -4.05, radius: 0.24 },
    { id: "pg_arch_r", labelKm: "ខ្លោងទ្វារសួនកុមារ", kind: "pillar", x: 1.48, z: -4.05, radius: 0.24 },
    { id: "pg_swing", labelKm: "ទោងកុមារ", kind: "prop", x: -5.05, z: -1.25, radius: 1.18 },
    { id: "pg_slide", labelKm: "ស្លាយកុមារ", kind: "prop", x: 5.05, z: -1.35, radius: 1.25 },
    { id: "pg_seesaw", labelKm: "ក្តារយោលកុមារ", kind: "prop", x: -4.85, z: 2.25, radius: 1.05 },
    { id: "pg_carousel", labelKm: "រង្វង់វិលកុមារ", kind: "prop", x: 4.85, z: 2.3, radius: 1.08 },
    { id: "pg_bench_l", labelKm: "បង់អង្គុយសួនកុមារ", kind: "prop", x: -2.7, z: 3.55, radius: 0.65 },
    { id: "pg_bench_r", labelKm: "បង់អង្គុយសួនកុមារ", kind: "prop", x: 2.7, z: 3.55, radius: 0.65 },
    { id: "pg_ball_l", labelKm: "បាល់លេងកុមារ", kind: "prop", x: -2.85, z: -2.95, radius: 0.28 },
    { id: "pg_ball_r", labelKm: "បាល់លេងកុមារ", kind: "prop", x: 2.85, z: -2.95, radius: 0.28 },
  ],
  kids_playground_khmer_alphabet: [],
  kids_playground_alphabet_popup: [
    // Giant central-back golden star pedestal (center courtyard x:-3.5..3.5, z:-2.0..2.8 stays flat & clear)
    { id: "kap_pedestal", labelKm: "បល្ល័ង្កអក្សរខ្មែរ ក-អ លោតម្តង១", kind: "pillar", x: 0, z: -3.75, radius: 1.78 },
    // Rainbow archway pillars framing behind the pedestal
    { id: "kap_arch_l", labelKm: "ខ្លោងទ្វារឥន្ទធនូ", kind: "pillar", x: -2.45, z: -4.45, radius: 0.28 },
    { id: "kap_arch_r", labelKm: "ខ្លោងទ្វារឥន្ទធនូ", kind: "pillar", x: 2.45, z: -4.45, radius: 0.28 },
    // Animated playground equipment framing the perimeter
    { id: "kap_swing", labelKm: "ទោងកុមារ", kind: "prop", x: -5.15, z: -1.65, radius: 1.18 },
    { id: "kap_slide", labelKm: "ស្លាយកុមារ", kind: "prop", x: 5.15, z: -1.65, radius: 1.24 },
    { id: "kap_seesaw", labelKm: "ក្តារយោលកុមារ", kind: "prop", x: -4.95, z: 2.1, radius: 1.08 },
    { id: "kap_carousel", labelKm: "រង្វង់វិលកុមារ", kind: "prop", x: 4.95, z: 2.1, radius: 1.1 },
    { id: "kap_bench_l", labelKm: "បង់អង្គុយសួនកុមារ", kind: "prop", x: -2.75, z: 3.65, radius: 0.65 },
    { id: "kap_bench_r", labelKm: "បង់អង្គុយសួនកុមារ", kind: "prop", x: 2.75, z: 3.65, radius: 0.65 },
    { id: "kap_ball_l", labelKm: "បាល់លេងកុមារ", kind: "prop", x: -2.85, z: -2.65, radius: 0.28 },
    { id: "kap_ball_r", labelKm: "បាល់លេងកុមារ", kind: "prop", x: 2.85, z: -2.65, radius: 0.28 },
    // Perimeter multi-tier playground trees
    { id: "kap_tree_0", labelKm: "ដើមឈើសួនកុមារ", kind: "tree", x: -8.6, z: -4.2, radius: 0.68 },
    { id: "kap_tree_1", labelKm: "ដើមឈើសួនកុមារ", kind: "tree", x: 8.7, z: -4.1, radius: 0.68 },
    { id: "kap_tree_2", labelKm: "ដើមឈើសួនកុមារ", kind: "tree", x: -6.8, z: -8.1, radius: 0.72 },
    { id: "kap_tree_3", labelKm: "ដើមឈើសួនកុមារ", kind: "tree", x: 6.9, z: -8.0, radius: 0.72 },
    { id: "kap_tree_4", labelKm: "ដើមឈើសួនកុមារ", kind: "tree", x: -10.8, z: 1.2, radius: 0.66 },
    { id: "kap_tree_5", labelKm: "ដើមឈើសួនកុមារ", kind: "tree", x: 10.9, z: 1.4, radius: 0.66 },
    { id: "kap_tree_6", labelKm: "ដើមឈើសួនកុមារ", kind: "tree", x: -2.9, z: -9.8, radius: 0.75 },
    { id: "kap_tree_7", labelKm: "ដើមឈើសួនកុមារ", kind: "tree", x: 3.1, z: -9.6, radius: 0.75 },
  ],
  rice_field: [
    { id: "rf_house", labelKm: "ផ្ទះឈើខ្មែរ", kind: "house", x: -2.05, z: -6.1, radius: 1.55 },
    { id: "rf_palm_1", labelKm: "ដើមត្នោត", kind: "tree", x: -4.1, z: -5.0, radius: 0.36 },
    { id: "rf_palm_2", labelKm: "ដើមត្នោត", kind: "tree", x: -0.25, z: -6.9, radius: 0.34 },
    { id: "rf_palm_3", labelKm: "ដើមត្នោត", kind: "tree", x: 2.85, z: -5.6, radius: 0.36 },
    { id: "rf_palm_4", labelKm: "ដើមត្នោត", kind: "tree", x: 4.65, z: -4.6, radius: 0.36 },
    { id: "rf_banana_l", labelKm: "ដើមចេក", kind: "tree", x: -4.2, z: -4.2, radius: 0.46 },
    { id: "rf_banana_r", labelKm: "ដើមចេក", kind: "tree", x: 3.9, z: -4.0, radius: 0.44 },
    { id: "rf_bush_l", labelKm: "គុម្ពឈើ", kind: "bush", x: -2.85, z: -2.15, radius: 0.42 },
    { id: "rf_bush_r", labelKm: "គុម្ពឈើ", kind: "bush", x: 2.95, z: -2.15, radius: 0.42 },
  ],
  khmer_village: [
    { id: "kv_house_left", labelKm: "ផ្ទះឈើខ្មែរ", kind: "house", x: -2.75, z: -5.4, radius: 1.65 },
    { id: "kv_house_right", labelKm: "ផ្ទះឈើខ្មែរ", kind: "house", x: 2.85, z: -5.9, radius: 1.55 },
    { id: "kv_jar", labelKm: "ពាងទឹក", kind: "prop", x: -1.35, z: -3.55, radius: 0.38 },
    ...makeWallSegments("kv_fence_l", "របងភូមិខ្មែរ", -4.5, -2.25, -1.9, -2.25, 0.22),
    ...makeWallSegments("kv_fence_r", "របងភូមិខ្មែរ", 1.9, -2.25, 4.5, -2.25, 0.22),
    { id: "kv_palm_l", labelKm: "ដើមត្នោត", kind: "tree", x: -4.8, z: -4.5, radius: 0.38 },
    { id: "kv_palm_c", labelKm: "ដើមត្នោត", kind: "tree", x: 0.15, z: -6.9, radius: 0.36 },
    { id: "kv_palm_r", labelKm: "ដើមត្នោត", kind: "tree", x: 4.85, z: -4.4, radius: 0.38 },
    { id: "kv_banana_l", labelKm: "ដើមចេក", kind: "tree", x: -4.35, z: -3.9, radius: 0.45 },
    { id: "kv_banana_r", labelKm: "ដើមចេក", kind: "tree", x: 4.35, z: -3.8, radius: 0.45 },
    { id: "kv_bush_l", labelKm: "គុម្ពផ្កា", kind: "bush", x: -2.15, z: -2.0, radius: 0.4 },
    { id: "kv_bush_r", labelKm: "គុម្ពផ្កា", kind: "bush", x: 2.25, z: -2.0, radius: 0.4 },
  ],
  lotus_pond: [
    { id: "lp_lamp_l", labelKm: "បង្គោលគោម", kind: "prop", x: -2.45, z: -2.7, radius: 0.24 },
    { id: "lp_lamp_r", labelKm: "បង្គោលគោម", kind: "prop", x: 2.45, z: -2.7, radius: 0.24 },
    { id: "lp_banana_l", labelKm: "ដើមចេក", kind: "tree", x: -4.4, z: -3.8, radius: 0.5 },
    { id: "lp_banana_r", labelKm: "ដើមចេក", kind: "tree", x: 4.5, z: -3.6, radius: 0.48 },
  ],
  mountain_waterfall: [
    { id: "mw_cliff", labelKm: "ផ្ទាំងថ្មទឹកជ្រោះ", kind: "rock", x: 0, z: -5.6, radius: 2.2 },
    { id: "mw_palm_l", labelKm: "ដើមត្នោត", kind: "tree", x: -4.25, z: -4.8, radius: 0.4 },
    { id: "mw_palm_r", labelKm: "ដើមត្នោត", kind: "tree", x: 4.25, z: -4.7, radius: 0.4 },
    { id: "mw_banana_l", labelKm: "ដើមចេក", kind: "tree", x: -3.65, z: -2.6, radius: 0.46 },
    { id: "mw_banana_r", labelKm: "ដើមចេក", kind: "tree", x: 3.7, z: -2.5, radius: 0.46 },
    { id: "mw_bush_l", labelKm: "គុម្ពឈើ", kind: "bush", x: -3.45, z: -1.65, radius: 0.46 },
    { id: "mw_bush_r", labelKm: "គុម្ពឈើ", kind: "bush", x: 3.45, z: -1.7, radius: 0.46 },
    { id: "mw_bush_fl", labelKm: "គុម្ពឈើ", kind: "bush", x: -2.05, z: 3.68, radius: 0.4 },
    { id: "mw_bush_fr", labelKm: "គុម្ពឈើ", kind: "bush", x: 2.05, z: 3.65, radius: 0.4 },
  ],
  misty_dawn_lake: [
    { id: "mdl_rock_l1", labelKm: "ថ្មមាត់បឹង", kind: "rock", x: -2.55, z: 0.56, radius: 0.42 },
    { id: "mdl_rock_l2", labelKm: "ថ្មមាត់បឹង", kind: "rock", x: -3.15, z: 0.25, radius: 0.36 },
    { id: "mdl_rock_r1", labelKm: "ថ្មមាត់បឹង", kind: "rock", x: 2.6, z: 0.54, radius: 0.42 },
    { id: "mdl_rock_r2", labelKm: "ថ្មមាត់បឹង", kind: "rock", x: 3.22, z: 0.22, radius: 0.38 },
    { id: "mdl_rock_bl", labelKm: "ថ្មមាត់បឹង", kind: "rock", x: -3.85, z: -0.35, radius: 0.44 },
    { id: "mdl_rock_br", labelKm: "ថ្មមាត់បឹង", kind: "rock", x: 3.95, z: -0.4, radius: 0.44 },
    { id: "mdl_banana_l", labelKm: "ដើមចេក", kind: "tree", x: -4.35, z: -2.1, radius: 0.48 },
    { id: "mdl_banana_r", labelKm: "ដើមចេក", kind: "tree", x: 4.4, z: -2.15, radius: 0.48 },
    { id: "mdl_bush_l", labelKm: "គុម្ពផ្កា", kind: "bush", x: -3.7, z: -1.45, radius: 0.48 },
    { id: "mdl_bush_r", labelKm: "គុម្ពផ្កា", kind: "bush", x: 3.75, z: -1.5, radius: 0.48 },
  ],
  angkor_courtyard: [
    { id: "ak_tower_c", labelKm: "ប្រាង្គប្រាសាទកណ្ដាល", kind: "house", x: 0, z: -5.6, radius: 1.55 },
    { id: "ak_tower_l", labelKm: "ប្រាង្គប្រាសាទ", kind: "house", x: -2.9, z: -6.1, radius: 1.2 },
    { id: "ak_tower_r", labelKm: "ប្រាង្គប្រាសាទ", kind: "house", x: 2.9, z: -6.1, radius: 1.2 },
    ...makeWallSegments("ak_wall", "ជញ្ជាំងថ្មអង្គរ", -5.25, -3.2, 5.25, -3.2, 0.34),
    { id: "ak_lamp_l", labelKm: "បង្គោលគោម", kind: "prop", x: -2.8, z: -1.6, radius: 0.24 },
    { id: "ak_lamp_r", labelKm: "បង្គោលគោម", kind: "prop", x: 2.8, z: -1.6, radius: 0.24 },
    { id: "ak_palm_l", labelKm: "ដើមត្នោត", kind: "tree", x: -4.8, z: -5.4, radius: 0.4 },
    { id: "ak_palm_r", labelKm: "ដើមត្នោត", kind: "tree", x: 4.9, z: -5.1, radius: 0.42 },
    { id: "ak_bush_l", labelKm: "គុម្ពឈើ", kind: "bush", x: -3.9, z: -2.6, radius: 0.42 },
    { id: "ak_bush_r", labelKm: "គុម្ពឈើ", kind: "bush", x: 3.9, z: -2.6, radius: 0.42 },
  ],
  ancient_temple_river: [
    { id: "atr_temple_c", labelKm: "ប្រាង្គប្រាសាទបុរាណ", kind: "house", x: 0, z: -10.5, radius: 3.2 },
    { id: "atr_tree_gl", labelKm: "ដើមជ្រៃធំ", kind: "tree", x: -7.6, z: -8.8, radius: 1.0 },
    { id: "atr_tree_gr", labelKm: "ដើមជ្រៃធំ", kind: "tree", x: 7.8, z: -8.6, radius: 1.0 },
    { id: "atr_tree_fl", labelKm: "ដើមឈើធំ", kind: "tree", x: -10.8, z: 1.2, radius: 0.9 },
    { id: "atr_tree_fr", labelKm: "ដើមឈើធំ", kind: "tree", x: 10.6, z: 0.8, radius: 0.9 },
    { id: "atr_cliff_wf", labelKm: "ថ្មទឹកជ្រោះ", kind: "rock", x: -9.6, z: -4.1, radius: 1.8 },
    { id: "atr_rock_l", labelKm: "ថ្មមាត់ទឹក", kind: "rock", x: -6.2, z: -1.25, radius: 0.62 },
    { id: "atr_rock_r", labelKm: "ថ្មមាត់ទឹក", kind: "rock", x: 5.8, z: -1.35, radius: 0.58 },
  ],
  khmer_millionaire_mansion: [
    // Upper back wall behind the raised veranda (keeps front veranda & stairs completely open!)
    ...makeWallSegments("kmm_back_wall", "ជញ្ជាំងផ្ទះមហាសេដ្ឋី", -5.2, -7.05, 5.2, -7.05, 0.45),
    // Twin lotus fountains flanking the grand staircase
    { id: "kmm_fountain_l", labelKm: "អាងផ្កាឈូកមុខផ្ទះ", kind: "fountain", x: -3.85, z: -0.35, radius: 1.15 },
    { id: "kmm_fountain_r", labelKm: "អាងផ្កាឈូកមុខផ្ទះ", kind: "fountain", x: 3.85, z: -0.35, radius: 1.15 },
    // 6 giant swaying ancient estate trees surrounding the mansion
    { id: "kmm_tree_ml", labelKm: "ដើមឈើធំម្លប់", kind: "tree", x: -9.2, z: -7.2, radius: 1.15 },
    { id: "kmm_tree_mr", labelKm: "ដើមឈើធំម្លប់", kind: "tree", x: 9.4, z: -7.0, radius: 1.15 },
    { id: "kmm_tree_fl", labelKm: "ដើមឈើធំ", kind: "tree", x: -11.2, z: -0.8, radius: 1.05 },
    { id: "kmm_tree_fr", labelKm: "ដើមឈើធំ", kind: "tree", x: 11.4, z: -0.5, radius: 1.05 },
    { id: "kmm_tree_bl", labelKm: "ដើមឈើធំ", kind: "tree", x: -7.6, z: -11.6, radius: 1.1 },
    { id: "kmm_tree_br", labelKm: "ដើមឈើធំ", kind: "tree", x: 7.8, z: -11.4, radius: 1.1 },
  ],
  khmer_classroom: [
    // Perimeter walls (camera side +Z stays open)
    ...makeWallSegments("kcm_wall_front", "ជញ្ជាំងក្ដារខៀន", -7.8, -5.85, 7.8, -5.85, 0.36),
    ...makeWallSegments("kcm_wall_left", "ជញ្ជាំងបង្អួច", -7.85, -5.8, -7.85, 6.2, 0.36),
    ...makeWallSegments("kcm_wall_right", "ជញ្ជាំងបន្ទប់រៀន", 7.85, -5.8, 7.85, 6.2, 0.36),
    // Teacher desk & bookshelf
    { id: "kcm_teacher_desk", labelKm: "តុគ្រូបង្រៀន", kind: "prop", x: -2.25, z: -4.65, radius: 0.72 },
    { id: "kcm_bookshelf", labelKm: "ទូសៀវភៅ", kind: "prop", x: 7.25, z: -2.5, radius: 0.95 },
    // Occupied outer & back desks (center aisle x∈[-0.75, 0.75] & hero benches stay completely clear!)
    { id: "kcm_desk_fl", labelKm: "តុសិស្សរៀន", kind: "prop", x: -4.6, z: 1.45, radius: 0.85 },
    { id: "kcm_desk_fr", labelKm: "តុសិស្សរៀន", kind: "prop", x: 4.6, z: 1.45, radius: 0.85 },
    { id: "kcm_desk_ml", labelKm: "តុសិស្សរៀន", kind: "prop", x: -4.6, z: -0.65, radius: 0.85 },
    { id: "kcm_desk_mcl", labelKm: "តុសិស្សរៀន", kind: "prop", x: -1.65, z: -0.65, radius: 0.85 },
    { id: "kcm_desk_mcr", labelKm: "តុសិស្សរៀន", kind: "prop", x: 1.65, z: -0.65, radius: 0.85 },
    { id: "kcm_desk_mr", labelKm: "តុសិស្សរៀន", kind: "prop", x: 4.6, z: -0.65, radius: 0.85 },
    { id: "kcm_desk_bl", labelKm: "តុសិស្សរៀន", kind: "prop", x: -4.6, z: -2.75, radius: 0.85 },
    { id: "kcm_desk_bcl", labelKm: "តុសិស្សរៀន", kind: "prop", x: -1.65, z: -2.75, radius: 0.85 },
    { id: "kcm_desk_bcr", labelKm: "តុសិស្សរៀន", kind: "prop", x: 1.65, z: -2.75, radius: 0.85 },
    { id: "kcm_desk_br", labelKm: "តុសិស្សរៀន", kind: "prop", x: 4.6, z: -2.75, radius: 0.85 },
    // Front Hero Desk tabletops ONLY (behind the open benches at z=1.65..2.15 so actors sit cleanly behind them!)
    ...makeWallSegments("kcm_hero_top_l", "តុរៀនខាងឆ្វេង", -2.35, 1.25, -0.95, 1.25, 0.24, "prop"),
    ...makeWallSegments("kcm_hero_top_r", "តុរៀនខាងស្ដាំ", 0.95, 1.25, 2.35, 1.25, 0.24, "prop"),
  ],
  khmer_living_room: [
    // Perimeter walls (camera side +Z stays open)
    ...makeWallSegments("klr_wall_back", "ជញ្ជាំងបន្ទប់ទទួលភ្ញៀវ", -7.6, -5.6, 7.6, -5.6, 0.36),
    ...makeWallSegments("klr_wall_left", "ជញ្ជាំងបង្អួច", -7.6, -5.5, -7.6, 6.0, 0.36),
    ...makeWallSegments("klr_wall_right", "ជញ្ជាំងបន្ទប់ទទួលភ្ញៀវ", 7.6, -5.5, 7.6, 6.0, 0.36),
    // Backrest behind the 3-seater sofa (keeps cushion z∈[-2.05,-1.25] unobstructed!)
    ...makeWallSegments("klr_sofa_back", "ខ្នងសាឡុង", -1.65, -2.35, 1.65, -2.35, 0.16, "prop"),
    // Coffee / study table center (x∈[-1.0,1.0], z=0.05) — keeps front rug & armrests clear
    ...makeWallSegments("klr_coffee_table", "តុតែ & តុរៀន", -1.0, 0.05, 1.0, 0.05, 0.45, "prop"),
    // Dedicated right-side study desk top (keeps chair at z=-1.62 unobstructed!)
    ...makeWallSegments("klr_study_desk", "តុរៀនខាងស្ដាំ", 3.9, -2.55, 5.4, -2.55, 0.36, "prop"),
    // Media console, standing lamp, bookcase, potted plants & sleeping cat cushion
    { id: "klr_tv_console", labelKm: "ទូទូរទស្សន៍ & អាងត្រី", kind: "prop", x: -4.35, z: -4.95, radius: 1.05 },
    { id: "klr_floor_lamp", labelKm: "ចង្កៀងឈរ", kind: "prop", x: -2.55, z: -2.05, radius: 0.28 },
    { id: "klr_bookcase", labelKm: "ទូសៀវភៅ", kind: "prop", x: 6.95, z: -3.1, radius: 0.95 },
    { id: "klr_plant_bl", labelKm: "ផើងផ្កា", kind: "bush", x: -6.3, z: -4.45, radius: 0.45 },
    { id: "klr_plant_br", labelKm: "ផើងផ្កា", kind: "bush", x: 2.85, z: -4.85, radius: 0.42 },
    { id: "klr_plant_fl", labelKm: "ផើងផ្កា", kind: "bush", x: -6.35, z: 2.1, radius: 0.45 },
    { id: "klr_cat_cushion", labelKm: "ខ្នើយឆ្មា", kind: "prop", x: -4.35, z: 0.95, radius: 0.62 },
  ],
  khmer_train_station: [
    // Locomotive & trailing passenger coach solid bodies
    ...makeWallSegments("kts_loco", "ក្បាលរថភ្លើង", -7.2, -1.75, -2.75, -1.75, 0.95, "prop"),
    ...makeWallSegments("kts_coach2", "ទូរថភ្លើងខាងក្រោយ", 4.2, -1.75, 9.0, -1.75, 0.98, "prop"),
    // Hero coach interior back wall & end walls (leaves wide doorway x∈[-0.65,1.95] & aisle completely open!)
    ...makeWallSegments("kts_coach_back", "ជញ្ជាំងខាងក្រោយទូរថភ្លើង", -2.35, -2.78, 3.65, -2.78, 0.22, "prop"),
    ...makeWallSegments("kts_coach_end_l", "ជញ្ជាំងទូរថភ្លើងខាងឆ្វេង", -2.32, -2.72, -2.32, -0.72, 0.16, "prop"),
    ...makeWallSegments("kts_coach_end_r", "ជញ្ជាំងទូរថភ្លើងខាងស្ដាំ", 3.62, -2.72, 3.62, -0.72, 0.16, "prop"),
    // Hero coach front flanking walls (DOORWAY x∈[-0.65, 1.95] STAYS WIDE OPEN for walking in & out!)
    ...makeWallSegments("kts_coach_front_l", "ជញ្ជាំងមុខទូរថភ្លើង", -2.3, -0.72, -0.78, -0.72, 0.14, "prop"),
    ...makeWallSegments("kts_coach_front_r", "ជញ្ជាំងមុខទូរថភ្លើង", 2.08, -0.72, 3.6, -0.72, 0.14, "prop"),
    // Station fixtures on the platform
    { id: "kts_signal_post", labelKm: "បង្គោលភ្លើងឆ្លងកាត់ផ្លូវរថភ្លើង", kind: "prop", x: 6.9, z: 0.55, radius: 0.34 },
    { id: "kts_clock_post", labelKm: "នាឡិកាស្ថានីយ", kind: "pillar", x: 8.65, z: 2.45, radius: 0.24 },
    { id: "kts_lamp_l", labelKm: "បង្គោលភ្លើងស្ថានីយ", kind: "pillar", x: -5.2, z: 2.75, radius: 0.22 },
    { id: "kts_lamp_r", labelKm: "បង្គោលភ្លើងស្ថានីយ", kind: "pillar", x: 5.4, z: 2.75, radius: 0.22 },
    { id: "kts_sign_post_l", labelKm: "សសរផ្ទាំងឈ្មោះស្ថានីយ", kind: "pillar", x: -9.4, z: 2.95, radius: 0.28 },
    { id: "kts_sign_post_r", labelKm: "សសរផ្ទាំងឈ្មោះស្ថានីយ", kind: "pillar", x: -4.6, z: 2.95, radius: 0.28 },
    { id: "kts_planter_l", labelKm: "ផើងផ្កាស្ថានីយ", kind: "bush", x: -10.4, z: 2.3, radius: 0.72 },
    { id: "kts_planter_r", labelKm: "ផើងផ្កាស្ថានីយ", kind: "bush", x: 10.2, z: 2.2, radius: 0.72 },
  ],
  palace_sunset: [
    { id: "ps_pillar_1", labelKm: "សសរមាស", kind: "pillar", x: -3.1, z: -3.2, radius: 0.42 },
    { id: "ps_pillar_2", labelKm: "សសរមាស", kind: "pillar", x: -1.8, z: -3.2, radius: 0.42 },
    { id: "ps_pillar_3", labelKm: "សសរមាស", kind: "pillar", x: 1.8, z: -3.2, radius: 0.42 },
    { id: "ps_pillar_4", labelKm: "សសរមាស", kind: "pillar", x: 3.1, z: -3.2, radius: 0.42 },
    { id: "ps_palm_l", labelKm: "ដើមត្នោត", kind: "tree", x: -4.9, z: -4.8, radius: 0.4 },
    { id: "ps_palm_r", labelKm: "ដើមត្នោត", kind: "tree", x: 4.9, z: -4.8, radius: 0.4 },
  ],
  bamboo_moon: [
    ...BAMBOO_MOON_STALKS,
    { id: "bm_bush_l", labelKm: "គុម្ពឈើ", kind: "bush", x: -3.2, z: -2.0, radius: 0.48 },
    { id: "bm_bush_r", labelKm: "គុម្ពឈើ", kind: "bush", x: 3.3, z: -2.0, radius: 0.48 },
  ],
  forest_mountains: [
    { id: "fm_rock_l1", labelKm: "ថ្មភ្នំ", kind: "rock", x: -2.85, z: -1.1, radius: 0.48 },
    { id: "fm_rock_l2", labelKm: "ថ្មភ្នំ", kind: "rock", x: -3.35, z: -2.5, radius: 0.5 },
    { id: "fm_rock_r1", labelKm: "ថ្មភ្នំ", kind: "rock", x: 2.95, z: -1.0, radius: 0.48 },
    { id: "fm_rock_r2", labelKm: "ថ្មភ្នំ", kind: "rock", x: 3.55, z: -2.6, radius: 0.52 },
    { id: "fm_rock_bl", labelKm: "ថ្មភ្នំ", kind: "rock", x: -1.75, z: -3.9, radius: 0.46 },
    { id: "fm_rock_br", labelKm: "ថ្មភ្នំ", kind: "rock", x: 1.85, z: -4.2, radius: 0.46 },
    { id: "fm_tree_l", labelKm: "ដើមឈើធំ", kind: "tree", x: -4.15, z: -2.25, radius: 0.62 },
    { id: "fm_tree_r", labelKm: "ដើមឈើធំ", kind: "tree", x: 4.25, z: -2.4, radius: 0.62 },
    { id: "fm_tree_bl", labelKm: "ដើមឈើធំ", kind: "tree", x: -2.85, z: -5.45, radius: 0.6 },
    { id: "fm_tree_br", labelKm: "ដើមឈើធំ", kind: "tree", x: 3.15, z: -5.65, radius: 0.6 },
    { id: "fm_tree_fl", labelKm: "ដើមឈើធំ", kind: "tree", x: -5.65, z: -4.6, radius: 0.58 },
    { id: "fm_pine_1", labelKm: "ដើមស្រល់", kind: "tree", x: -4.95, z: -6.2, radius: 0.48 },
    { id: "fm_pine_2", labelKm: "ដើមស្រល់", kind: "tree", x: -1.45, z: -7.1, radius: 0.48 },
    { id: "fm_pine_3", labelKm: "ដើមស្រល់", kind: "tree", x: 0.95, z: -7.45, radius: 0.48 },
    { id: "fm_pine_4", labelKm: "ដើមស្រល់", kind: "tree", x: 2.15, z: -6.8, radius: 0.48 },
    { id: "fm_pine_5", labelKm: "ដើមស្រល់", kind: "tree", x: 5.05, z: -5.9, radius: 0.48 },
    { id: "fm_pine_6", labelKm: "ដើមស្រល់", kind: "tree", x: 5.85, z: -3.5, radius: 0.48 },
    { id: "fm_bush_l", labelKm: "គុម្ពឈើ", kind: "bush", x: -2.45, z: -1.55, radius: 0.44 },
    { id: "fm_bush_r", labelKm: "គុម្ពឈើ", kind: "bush", x: 2.55, z: -1.48, radius: 0.44 },
    { id: "fm_bush_bl", labelKm: "គុម្ពឈើ", kind: "bush", x: -3.65, z: -3.5, radius: 0.46 },
    { id: "fm_bush_br", labelKm: "គុម្ពឈើ", kind: "bush", x: 3.75, z: -3.65, radius: 0.46 },
  ],
  rainy_ancient_village: [
    { id: "rav_house", labelKm: "ផ្ទះបុរាណខ្មែរ", kind: "house", x: -2.85, z: -4.85, radius: 1.5 },
    { id: "rav_temple_1", labelKm: "ប្រាសាទបុរាណ", kind: "house", x: 1.95, z: -6.7, radius: 1.5 },
    { id: "rav_temple_2", labelKm: "ប្រាសាទបុរាណ", kind: "house", x: 4.15, z: -7.15, radius: 1.1 },
    ...makeWallSegments("rav_wall", "ជញ្ជាំងប្រាសាទ", -0.3, -4.65, 5.3, -4.65, 0.3),
    ...makeWallSegments("rav_fence_l", "របងភូមិ", -1.78, -0.9, -2.15, -2.1, 0.2),
    ...makeWallSegments("rav_fence_r", "របងភូមិ", 1.92, -1.2, 2.28, -2.55, 0.2),
    { id: "rav_tree_l", labelKm: "ដើមឈើធំ", kind: "tree", x: -4.25, z: -2.15, radius: 0.52 },
    { id: "rav_tree_r", labelKm: "ដើមឈើធំ", kind: "tree", x: 4.15, z: -2.35, radius: 0.52 },
    { id: "rav_tree_b", labelKm: "ដើមឈើធំ", kind: "tree", x: -0.45, z: -6.3, radius: 0.52 },
    { id: "rav_palm_l", labelKm: "ដើមត្នោត", kind: "tree", x: -4.95, z: -4.75, radius: 0.38 },
    { id: "rav_palm_r", labelKm: "ដើមត្នោត", kind: "tree", x: 4.9, z: -4.95, radius: 0.38 },
    { id: "rav_bush_1", labelKm: "គុម្ពឈើ", kind: "bush", x: -2.2, z: -0.65, radius: 0.36 },
    { id: "rav_bush_2", labelKm: "គុម្ពឈើ", kind: "bush", x: 2.35, z: -0.75, radius: 0.36 },
    { id: "rav_bush_3", labelKm: "គុម្ពឈើ", kind: "bush", x: -3.25, z: -3.05, radius: 0.42 },
    { id: "rav_bush_4", labelKm: "គុម្ពឈើ", kind: "bush", x: 3.35, z: -3.55, radius: 0.42 },
  ],
  khmer_market_street: [
    { id: "km_hero", labelKm: "ផ្ទះឈើខ្មែរ", kind: "house", x: 0, z: -8.6, radius: 2.1 },
    { id: "km_flank_l", labelKm: "ផ្ទះផ្សារខ្មែរ", kind: "house", x: -7.8, z: -9.8, radius: 1.9 },
    { id: "km_flank_r", labelKm: "ផ្ទះផ្សារខ្មែរ", kind: "house", x: 7.8, z: -9.8, radius: 1.9 },
    { id: "km_jar", labelKm: "ពាងទឹក", kind: "prop", x: -2.6, z: -6.7, radius: 0.4 },
    { id: "km_gate_l", labelKm: "សសរក្លោងទ្វារផ្សារ", kind: "pillar", x: -2.45, z: -5.6, radius: 0.34 },
    { id: "km_gate_r", labelKm: "សសរក្លោងទ្វារផ្សារ", kind: "pillar", x: 2.45, z: -5.6, radius: 0.34 },
    ...makeRotatedBoxObstacles("km_cafe", "ហាងកាហ្វេខ្មែរ", -4.95, -4.35, 0.58, 1.0, 1.25),
    ...makeRotatedBoxObstacles("km_rice", "ហាងបាយខ្មែរ", 4.95, -4.35, -0.58, 1.0, 1.25),
    ...makeRotatedBoxObstacles("km_stall_l", "តូបផ្សារខ្មែរ", -7.35, -0.95, 1.06, 0.68, 0.8),
    ...makeRotatedBoxObstacles("km_stall_fl", "តូបផ្សារខ្មែរ", -5.45, 1.65, 1.24, 0.68, 0.8),
    ...makeRotatedBoxObstacles("km_stall_r", "តូបផ្សារខ្មែរ", 7.35, -0.95, -1.06, 0.68, 0.8),
    ...makeRotatedBoxObstacles("km_stall_fr", "តូបផ្សារខ្មែរ", 5.45, 1.65, -1.24, 0.68, 0.8),
    { id: "km_palm_l", labelKm: "ដើមត្នោត", kind: "tree", x: -5.2, z: -8.6, radius: 0.4 },
    { id: "km_palm_r", labelKm: "ដើមត្នោត", kind: "tree", x: 5.2, z: -8.8, radius: 0.4 },
    { id: "km_banana_l", labelKm: "ដើមចេក", kind: "tree", x: -3.7, z: -7.5, radius: 0.44 },
    { id: "km_banana_r", labelKm: "ដើមចេក", kind: "tree", x: 3.7, z: -7.5, radius: 0.44 },
  ],
  chinese_market_street: [
    { id: "cm_hero", labelKm: "ផ្ទះបែបចិន", kind: "house", x: 0, z: -6.95, radius: 2.0 },
    { id: "cm_gate_l1", labelKm: "សសរក្លោងទ្វារផ្សារ", kind: "pillar", x: -5.75, z: -6.2, radius: 0.28 },
    { id: "cm_gate_l2", labelKm: "សសរក្លោងទ្វារផ្សារ", kind: "pillar", x: -2.95, z: -6.8, radius: 0.28 },
    { id: "cm_gate_r1", labelKm: "សសរក្លោងទ្វារផ្សារ", kind: "pillar", x: 3.15, z: -6.8, radius: 0.28 },
    { id: "cm_gate_r2", labelKm: "សសរក្លោងទ្វារផ្សារ", kind: "pillar", x: 5.95, z: -6.2, radius: 0.28 },
    ...makeRotatedBoxObstacles("cm_cafe", "ហាងកាហ្វេចិន", -5.05, -3.55, 0.58, 1.05, 1.25),
    ...makeRotatedBoxObstacles("cm_rice", "ហាងបាយចិន", 5.05, -3.55, -0.58, 1.05, 1.25),
    ...makeRotatedBoxObstacles("cm_stall_l", "តូបផ្សារចិន", -6.1, 0.45, 1.05, 0.65, 0.8),
    ...makeRotatedBoxObstacles("cm_stall_bl", "តូបផ្សារចិន", -7.25, -4.95, 0.45, 0.65, 0.8),
    ...makeRotatedBoxObstacles("cm_stall_r", "តូបផ្សារចិន", 6.1, 0.45, -1.05, 0.65, 0.8),
    ...makeRotatedBoxObstacles("cm_stall_br", "តូបផ្សារចិន", 7.25, -4.95, -0.45, 0.65, 0.8),
    { id: "cm_blossom_bl", labelKm: "ផើងផ្កាផ្សារចិន", kind: "bush", x: -3.15, z: -4.65, radius: 0.42 },
    { id: "cm_blossom_br", labelKm: "ផើងផ្កាផ្សារចិន", kind: "bush", x: 3.15, z: -4.65, radius: 0.42 },
    { id: "cm_blossom_fl", labelKm: "ផើងផ្កាផ្សារចិន", kind: "bush", x: -4.95, z: 1.75, radius: 0.38 },
    { id: "cm_blossom_fr", labelKm: "ផើងផ្កាផ្សារចិន", kind: "bush", x: 4.95, z: 1.75, radius: 0.38 },
  ],
  korean_market_street: [
    { id: "krm_hero", labelKm: "ផ្ទះបុរាណកូរ៉េ", kind: "house", x: 0, z: -8.8, radius: 2.0 },
    { id: "krm_flank_l", labelKm: "ផ្ទះកូរ៉េ", kind: "house", x: -8.2, z: -9.8, radius: 1.9 },
    { id: "krm_flank_r", labelKm: "ផ្ទះកូរ៉េ", kind: "house", x: 8.2, z: -9.8, radius: 1.9 },
    { id: "krm_gate_l", labelKm: "សសរក្លោងទ្វារ", kind: "pillar", x: -2.45, z: -5.65, radius: 0.34 },
    { id: "krm_gate_r", labelKm: "សសរក្លោងទ្វារ", kind: "pillar", x: 2.45, z: -5.65, radius: 0.34 },
    ...makeRotatedBoxObstacles("krm_cafe", "ហាងកាហ្វេកូរ៉េ", -4.95, -4.35, 0.58, 1.0, 1.25),
    ...makeRotatedBoxObstacles("krm_rice", "ហាងបាយកូរ៉េ", 4.95, -4.35, -0.58, 1.0, 1.25),
    ...makeRotatedBoxObstacles("krm_stall_l", "តូបផ្សារកូរ៉េ", -7.35, -0.95, 1.06, 0.68, 0.8),
    ...makeRotatedBoxObstacles("krm_stall_fl", "តូបផ្សារកូរ៉េ", -5.45, 1.65, 1.24, 0.68, 0.8),
    ...makeRotatedBoxObstacles("krm_stall_r", "តូបផ្សារកូរ៉េ", 7.35, -0.95, -1.06, 0.68, 0.8),
    ...makeRotatedBoxObstacles("krm_stall_fr", "តូបផ្សារកូរ៉េ", 5.45, 1.65, -1.24, 0.68, 0.8),
    { id: "krm_tree_bl", labelKm: "ដើមសាគូរ៉ា", kind: "tree", x: -5.2, z: -8.5, radius: 0.5 },
    { id: "krm_tree_br", labelKm: "ដើមផ្កាលឿង", kind: "tree", x: 5.2, z: -8.5, radius: 0.5 },
    { id: "krm_tree_ml", labelKm: "ដើមសាគូរ៉ា", kind: "tree", x: -3.4, z: -6.5, radius: 0.4 },
    { id: "krm_tree_mr", labelKm: "ដើមផ្កាលឿង", kind: "tree", x: 3.4, z: -6.5, radius: 0.4 },
  ],
  european_market_street: [
    { id: "em_fountain", labelKm: "ប្រភពទឹកកណ្ដាលផ្សារ", kind: "fountain", x: 0, z: -6.1, radius: 1.55 },
    { id: "em_hero", labelKm: "អគារផ្សារអ៊ឺរ៉ុប", kind: "house", x: 0, z: -10.0, radius: 2.1 },
    { id: "em_flank_l", labelKm: "អគារអ៊ឺរ៉ុប", kind: "house", x: -8.4, z: -9.8, radius: 1.9 },
    { id: "em_flank_r", labelKm: "អគារអ៊ឺរ៉ុប", kind: "house", x: 8.4, z: -9.8, radius: 1.9 },
    ...makeRotatedBoxObstacles("em_cafe", "ហាងកាហ្វេអ៊ឺរ៉ុប", -4.95, -4.35, 0.58, 1.0, 1.25),
    ...makeRotatedBoxObstacles("em_bistro", "ហាងបាយអ៊ឺរ៉ុប", 4.95, -4.35, -0.58, 1.0, 1.25),
    ...makeRotatedBoxObstacles("em_stall_l", "តូបផ្សារអ៊ឺរ៉ុប", -7.35, -0.95, 1.06, 0.68, 0.8),
    ...makeRotatedBoxObstacles("em_stall_fl", "តូបផ្សារអ៊ឺរ៉ុប", -5.45, 1.65, 1.24, 0.68, 0.8),
    ...makeRotatedBoxObstacles("em_stall_r", "តូបផ្សារអ៊ឺរ៉ុប", 7.35, -0.95, -1.06, 0.68, 0.8),
    ...makeRotatedBoxObstacles("em_stall_fr", "តូបផ្សារអ៊ឺរ៉ុប", 5.45, 1.65, -1.24, 0.68, 0.8),
    { id: "em_lamp_1", labelKm: "បង្គោលភ្លើង", kind: "prop", x: -3.0, z: -5.2, radius: 0.24 },
    { id: "em_lamp_2", labelKm: "បង្គោលភ្លើង", kind: "prop", x: 3.0, z: -5.2, radius: 0.24 },
    { id: "em_lamp_3", labelKm: "បង្គោលភ្លើង", kind: "prop", x: -4.2, z: 0.4, radius: 0.24 },
    { id: "em_lamp_4", labelKm: "បង្គោលភ្លើង", kind: "prop", x: 4.2, z: 0.4, radius: 0.24 },
    { id: "em_cypress_1", labelKm: "ផើងដើមឈើ", kind: "bush", x: -2.3, z: -6.2, radius: 0.36 },
    { id: "em_cypress_2", labelKm: "ផើងដើមឈើ", kind: "bush", x: 2.3, z: -6.2, radius: 0.36 },
    { id: "em_cypress_3", labelKm: "ផើងដើមឈើ", kind: "bush", x: -3.5, z: -8.1, radius: 0.38 },
    { id: "em_cypress_4", labelKm: "ផើងដើមឈើ", kind: "bush", x: 3.5, z: -8.1, radius: 0.38 },
  ],
  asian_market_street: [
    { id: "am_hero", labelKm: "ផ្ទះផ្សារអាស៊ី", kind: "house", x: 0, z: -9.8, radius: 2.1 },
    { id: "am_flank_l", labelKm: "ផ្ទះផ្សារអាស៊ី", kind: "house", x: -8.4, z: -9.8, radius: 1.9 },
    { id: "am_flank_r", labelKm: "ផ្ទះផ្សារអាស៊ី", kind: "house", x: 8.4, z: -9.8, radius: 1.9 },
    { id: "am_gate_l", labelKm: "សសរក្លោងទ្វារផ្សារ", kind: "pillar", x: -2.45, z: -5.6, radius: 0.34 },
    { id: "am_gate_r", labelKm: "សសរក្លោងទ្វារផ្សារ", kind: "pillar", x: 2.45, z: -5.6, radius: 0.34 },
    ...makeRotatedBoxObstacles("am_cafe", "ហាងកាហ្វេអាស៊ី", -4.95, -4.35, 0.58, 1.0, 1.25),
    ...makeRotatedBoxObstacles("am_rice", "ហាងបាយអាស៊ី", 4.95, -4.35, -0.58, 1.0, 1.25),
    ...makeRotatedBoxObstacles("am_stall_l", "តូបផ្សារអាស៊ី", -7.35, -0.95, 1.06, 0.68, 0.8),
    ...makeRotatedBoxObstacles("am_stall_fl", "តូបផ្សារអាស៊ី", -5.45, 1.65, 1.24, 0.68, 0.8),
    ...makeRotatedBoxObstacles("am_stall_r", "តូបផ្សារអាស៊ី", 7.35, -0.95, -1.06, 0.68, 0.8),
    ...makeRotatedBoxObstacles("am_stall_fr", "តូបផ្សារអាស៊ី", 5.45, 1.65, -1.24, 0.68, 0.8),
    { id: "am_bamboo_l", labelKm: "គុម្ពឫស្សី", kind: "tree", x: -5.4, z: -7.8, radius: 0.5 },
    { id: "am_bamboo_r", labelKm: "គុម្ពឫស្សី", kind: "tree", x: 5.4, z: -7.8, radius: 0.5 },
  ],
  highrise_market_street: [
    { id: "hm_gate_l", labelKm: "សសរក្លោងទ្វារ", kind: "pillar", x: -2.55, z: -5.65, radius: 0.34 },
    { id: "hm_gate_r", labelKm: "សសរក្លោងទ្វារ", kind: "pillar", x: 2.55, z: -5.65, radius: 0.34 },
    ...makeRotatedBoxObstacles("hm_cafe", "ហាងកាហ្វេក្រុង", -4.95, -4.35, 0.58, 1.0, 1.25),
    ...makeRotatedBoxObstacles("hm_rice", "ហាងបាយក្រុង", 4.95, -4.35, -0.58, 1.0, 1.25),
    ...makeRotatedBoxObstacles("hm_stall_l", "ស្តង់ផ្សារក្រុង", -7.35, -0.95, 1.06, 0.68, 0.8),
    ...makeRotatedBoxObstacles("hm_stall_fl", "ស្តង់ផ្សារក្រុង", -5.45, 1.65, 1.24, 0.68, 0.8),
    ...makeRotatedBoxObstacles("hm_stall_r", "ស្តង់ផ្សារក្រុង", 7.35, -0.95, -1.06, 0.68, 0.8),
    ...makeRotatedBoxObstacles("hm_stall_fr", "ស្តង់ផ្សារក្រុង", 5.45, 1.65, -1.24, 0.68, 0.8),
    { id: "hm_lamp_1", labelKm: "បង្គោលភ្លើង", kind: "prop", x: -3.1, z: -6.1, radius: 0.24 },
    { id: "hm_lamp_2", labelKm: "បង្គោលភ្លើង", kind: "prop", x: 3.1, z: -6.1, radius: 0.24 },
    { id: "hm_lamp_3", labelKm: "បង្គោលភ្លើង", kind: "prop", x: -8.6, z: 2.2, radius: 0.24 },
    { id: "hm_lamp_4", labelKm: "បង្គោលភ្លើង", kind: "prop", x: 8.6, z: 2.2, radius: 0.24 },
    { id: "hm_planter_1", labelKm: "ផើងផ្កាក្រុង", kind: "bush", x: -3.45, z: -1.65, radius: 0.62 },
    { id: "hm_planter_2", labelKm: "ផើងផ្កាក្រុង", kind: "bush", x: 3.45, z: -1.65, radius: 0.62 },
    { id: "hm_planter_3", labelKm: "ផើងផ្កាក្រុង", kind: "bush", x: -7.95, z: 2.8, radius: 0.62 },
    { id: "hm_planter_4", labelKm: "ផើងផ្កាក្រុង", kind: "bush", x: 7.95, z: 2.8, radius: 0.62 },
  ],
};

STAGE_OBSTACLES.kids_playground_khmer_alphabet = [
  ...(STAGE_OBSTACLES.kids_playground_wildlife ?? []),
  { id: "ka_mast_l", labelKm: "បង្គោលផ្ទាំងអក្សរខ្មែរ ក-អ", kind: "pillar", x: -4.68, z: -3.55, radius: 0.24 },
  { id: "ka_mast_r", labelKm: "បង្គោលផ្ទាំងអក្សរខ្មែរ ក-អ", kind: "pillar", x: 4.68, z: -3.55, radius: 0.24 },
];

STAGE_OBSTACLES.kids_playground_khmer_pond_popup = [
  ...(STAGE_OBSTACLES.kids_playground_wildlife ?? []),
  // Foreground Khmer Lotus Pond corner Naga lantern bollards & duck boat / koi anchors
  { id: "kpp_pond_post_fl", labelKm: "គោមនាគស្រះខ្មែរ", kind: "pillar", x: -1.62, z: 5.38, radius: 0.22 },
  { id: "kpp_pond_post_fr", labelKm: "គោមនាគស្រះខ្មែរ", kind: "pillar", x: 1.62, z: 5.38, radius: 0.22 },
  { id: "kpp_pond_post_bl", labelKm: "គោមនាគស្រះខ្មែរ", kind: "pillar", x: -1.74, z: 3.98, radius: 0.22 },
  { id: "kpp_pond_post_br", labelKm: "គោមនាគស្រះខ្មែរ", kind: "pillar", x: 1.74, z: 3.98, radius: 0.22 },
  { id: "kpp_pond_koi_0", labelKm: "ត្រីខយស្រះខ្មែរ", kind: "wildlife", x: -0.95, z: 4.45, radius: 0.28 },
  { id: "kpp_pond_koi_1", labelKm: "ត្រីខយស្រះខ្មែរ", kind: "wildlife", x: 1.05, z: 4.72, radius: 0.28 },
  { id: "kpp_pond_lotus_l", labelKm: "ផ្កាឈូកស្រះខ្មែរ", kind: "bush", x: -1.25, z: 4.4, radius: 0.26 },
  { id: "kpp_pond_lotus_r", labelKm: "ផ្កាឈូកស្រះខ្មែរ", kind: "bush", x: 1.18, z: 4.97, radius: 0.26 },
  // Background Royal Khmer Sala Pavilion corner columns (deck stays walkable in between!)
  { id: "kpp_sala_col_bl", labelKm: "សាលាស្រះខ្មែរ", kind: "pillar", x: -0.95, z: -10.73, radius: 0.22 },
  { id: "kpp_sala_col_br", labelKm: "សាលាស្រះខ្មែរ", kind: "pillar", x: 0.95, z: -10.73, radius: 0.22 },
  { id: "kpp_sala_col_fl", labelKm: "សាលាស្រះខ្មែរ", kind: "pillar", x: -0.95, z: -9.17, radius: 0.22 },
  { id: "kpp_sala_col_fr", labelKm: "សាលាស្រះខ្មែរ", kind: "pillar", x: 0.95, z: -9.17, radius: 0.22 },
];
STAGE_OBSTACLES.kids_playground_srah_popup = STAGE_OBSTACLES.kids_playground_khmer_pond_popup;
STAGE_OBSTACLES.kids_playground_khmer_numbers_popup = STAGE_OBSTACLES.kids_playground_khmer_pond_popup;
STAGE_OBSTACLES.kids_playground_khmer_literacy_popup = STAGE_OBSTACLES.kids_playground_khmer_pond_popup;
STAGE_OBSTACLES.kids_playground_az_popup = STAGE_OBSTACLES.kids_playground_khmer_pond_popup;
STAGE_OBSTACLES.living_nature_sanctuary = [
  // Giant trees (8 species)
  { id: "lns_tree_banyan_l", labelKm: "ដើមជ្រៃយក្ស", kind: "tree", x: -9.2, z: -2.5, radius: 0.92 },
  { id: "lns_tree_banyan_r", labelKm: "ដើមជ្រៃយក្ស", kind: "tree", x: 9.4, z: -3.1, radius: 0.92 },
  { id: "lns_tree_banyan_back", labelKm: "ដើមជ្រៃយក្ស", kind: "tree", x: 2.2, z: -12.6, radius: 0.96 },
  { id: "lns_tree_palm_l", labelKm: "ដើមត្នោតខ្មែរ", kind: "tree", x: -7.2, z: 2.2, radius: 0.42 },
  { id: "lns_tree_palm_r", labelKm: "ដើមត្នោតខ្មែរ", kind: "tree", x: 8.8, z: 1.6, radius: 0.42 },
  { id: "lns_tree_palm_back", labelKm: "ដើមត្នោតខ្មែរ", kind: "tree", x: -3.4, z: -12.0, radius: 0.42 },
  { id: "lns_tree_coconut_l", labelKm: "ដើមដូងមាត់ទន្លេ", kind: "tree", x: -5.4, z: -4.1, radius: 0.38 },
  { id: "lns_tree_coconut_r", labelKm: "ដើមដូងមាត់ទន្លេ", kind: "tree", x: 6.2, z: -4.0, radius: 0.38 },
  { id: "lns_tree_bamboo_l", labelKm: "គុម្ពឫស្សី", kind: "tree", x: -8.3, z: 0.4, radius: 0.56 },
  { id: "lns_tree_bamboo_r", labelKm: "គុម្ពឫស្សី", kind: "tree", x: 7.6, z: -1.6, radius: 0.56 },
  { id: "lns_tree_banana_l", labelKm: "ដើមចេក", kind: "tree", x: -6.0, z: 0.65, radius: 0.48 },
  { id: "lns_tree_banana_r", labelKm: "ដើមចេក", kind: "tree", x: 7.1, z: 2.8, radius: 0.48 },
  { id: "lns_tree_pine_bl", labelKm: "ដើមស្រល់ភ្នំ", kind: "tree", x: -11.4, z: -9.8, radius: 0.68 },
  { id: "lns_tree_pine_br", labelKm: "ដើមស្រល់ភ្នំ", kind: "tree", x: 10.6, z: -10.8, radius: 0.68 },
  { id: "lns_tree_sakura_r", labelKm: "ដើមផ្កាសាគូរ៉ា", kind: "tree", x: 5.8, z: 0.1, radius: 0.52 },
  { id: "lns_tree_sakura_bl", labelKm: "ដើមផ្កាសាគូរ៉ា", kind: "tree", x: -3.2, z: -10.6, radius: 0.56 },
  { id: "lns_tree_flame_l", labelKm: "ដើមក្ងោកមាស", kind: "tree", x: -6.4, z: -1.9, radius: 0.54 },
  { id: "lns_tree_flame_br", labelKm: "ដើមក្ងោកមាស", kind: "tree", x: 7.8, z: -10.6, radius: 0.58 },
  { id: "lns_tree_mango_l", labelKm: "ដើមស្វាយធំ", kind: "tree", x: -4.6, z: 3.35, radius: 0.54 },
  { id: "lns_tree_raintree_br", labelKm: "ដើមអំពិលទឹកយក្ស", kind: "tree", x: 10.2, z: -1.15, radius: 0.92 },
  // Articulated wildlife actors & meadow birds
  { id: "lns_elephant_fam", labelKm: "គ្រួសារដំរីព្រៃ", kind: "wildlife", x: -6.8, z: -1.0, radius: 1.05 },
  { id: "lns_elephant", labelKm: "ដំរីផឹកទឹកទន្លេ", kind: "wildlife", x: -4.6, z: -4.45, radius: 0.92 },
  { id: "lns_deer", labelKm: "សត្វប្រើសព្រៃ", kind: "wildlife", x: 4.55, z: -3.9, radius: 0.62 },
  { id: "lns_muntjac", labelKm: "សត្វឈ្លូស", kind: "wildlife", x: 5.2, z: -1.9, radius: 0.52 },
  { id: "lns_tiger", labelKm: "ខ្លាធំព្រៃជ្រៅ", kind: "wildlife", x: -9.6, z: -6.2, radius: 0.72 },
  { id: "lns_tiger_cub", labelKm: "កូនខ្លាគួរស្រឡាញ់", kind: "wildlife", x: -5.3, z: 1.9, radius: 0.45 },
  { id: "lns_bear", labelKm: "ខ្លាឃ្មុំព្រៃ", kind: "wildlife", x: 8.4, z: -5.6, radius: 0.74 },
  { id: "lns_wolf", labelKm: "ចចកភ្នំ", kind: "wildlife", x: 9.8, z: -8.5, radius: 0.58 },
  { id: "lns_monkey", labelKm: "ស្វាលេងលើមាត់ទន្លេ", kind: "wildlife", x: -5.9, z: -2.55, radius: 0.46 },
  { id: "lns_rabbit", labelKm: "ទន្សាយស្លូតបូត", kind: "wildlife", x: 2.55, z: 2.25, radius: 0.36 },
  { id: "lns_owl", labelKm: "ទីទុយយាមដើមជ្រៃ", kind: "wildlife", x: -8.1, z: -2.95, radius: 0.38 },
  { id: "lns_snake", labelKm: "ពស់ព្រៃបៃតង", kind: "wildlife", x: 6.2, z: -1.1, radius: 0.38 },
  { id: "lns_peacock", labelKm: "សត្វក្ងោកបក់កន្ទុយ", kind: "wildlife", x: 4.15, z: 0.3, radius: 0.52 },
  { id: "lns_giraffe", labelKm: "សត្វហ្សីរ៉ាហ្វកវែង", kind: "wildlife", x: 7.4, z: -2.55, radius: 0.85 },
  // Playable / grabbable props & waterfall rocks
  { id: "lns_fruit_basket", labelKm: "កន្ត្រកផ្លែឈើព្រៃ", kind: "prop", x: -1.35, z: -2.95, radius: 0.42 },
  { id: "lns_drum_flute", labelKm: "ស្គរឈើ & ខ្លុយឫស្សី", kind: "prop", x: 2.35, z: -2.55, radius: 0.42 },
  { id: "lns_mushrooms", labelKm: "ផ្សិតព្រៃពណ៌ក្រហម", kind: "bush", x: -4.15, z: 2.35, radius: 0.36 },
  { id: "lns_ball_red", labelKm: "បាល់លេងមាត់ទន្លេ", kind: "prop", x: -2.1, z: 2.75, radius: 0.28 },
  { id: "lns_ball_blue", labelKm: "បាល់លេងមាត់ទន្លេ", kind: "prop", x: 1.9, z: 2.85, radius: 0.28 },
  { id: "lns_ball_gold", labelKm: "បាល់លេងមាត់ទន្លេ", kind: "prop", x: 0.35, z: -2.85, radius: 0.28 },
  { id: "lns_fishing_rod", labelKm: "ដងសន្ទូច & ធុងត្រី", kind: "prop", x: 3.2, z: -5.65, radius: 0.32 },
  { id: "lns_waterfall_cliff", labelKm: "ថ្មភ្នំទឹកជ្រោះ", kind: "rock", x: -7.6, z: -12.6, radius: 2.8 },
];
STAGE_OBSTACLES.music_nature_festival = [
  ...STAGE_OBSTACLES.living_nature_sanctuary,
  { id: "mnf_dj_booth", labelKm: "តុចាក់ភ្លេង DJ", kind: "prop", x: 0, z: -1.55, radius: 0.72 },
  { id: "mnf_speaker_left", labelKm: "ធុងបាសយក្ស & រលកសំឡេង", kind: "prop", x: -2.95, z: -1.55, radius: 0.58 },
  { id: "mnf_speaker_right", labelKm: "ធុងបាសយក្ស & រលកសំឡេង", kind: "prop", x: 2.95, z: -1.55, radius: 0.58 },
  { id: "mnf_music_fountain", labelKm: "ទឹកបាញ់តន្ត្រី", kind: "prop", x: -3.75, z: 0.35, radius: 0.92 },
  { id: "mnf_microphone", labelKm: "មីក្រូហ្វូនច្រៀង", kind: "prop", x: -1.35, z: -0.65, radius: 0.25 },
  { id: "mnf_guitar", labelKm: "ហ្គីតាអគ្គិសនី", kind: "prop", x: 1.55, z: -0.75, radius: 0.28 },
  { id: "mnf_roneat_ek", labelKm: "រនាតឯកខ្មែរ", kind: "prop", x: -1.85, z: 0.55, radius: 0.48 },
  { id: "mnf_skor_dai", labelKm: "ស្គរដៃរាំវង់", kind: "prop", x: 1.95, z: 0.55, radius: 0.34 },
  // 8 Traditional Khmer Orchestra Instruments
  { id: "mnf_kong_vong", labelKm: "គងវង់ធំខ្មែរ", kind: "prop", x: -2.35, z: -0.35, radius: 0.58 },
  { id: "mnf_roneat_thung", labelKm: "រនាតធំខ្មែរ", kind: "prop", x: -1.35, z: 1.05, radius: 0.46 },
  { id: "mnf_takhe", labelKm: "តាខេខ្មែរ", kind: "prop", x: 1.25, z: 1.05, radius: 0.46 },
  { id: "mnf_tro", labelKm: "ទ្រអ៊ូ & ទ្រសោ", kind: "prop", x: -3.85, z: -0.55, radius: 0.45 },
  { id: "mnf_khim", labelKm: "ឃឹមខ្មែរ", kind: "prop", x: -0.95, z: 2.25, radius: 0.45 },
  { id: "mnf_chhing", labelKm: "ឈិងមាសខ្មែរ", kind: "prop", x: 0.95, z: 2.25, radius: 0.36 },
  { id: "mnf_skor_thom", labelKm: "ស្គរធំខ្មែរ", kind: "prop", x: 3.95, z: -0.95, radius: 0.58 },
  { id: "mnf_khloy", labelKm: "ខ្លុយឫស្សី & ស្រឡៃ", kind: "prop", x: -2.9, z: 0.25, radius: 0.36 },
  // 8 Modern Concert Instruments
  { id: "mnf_drum_kit", labelKm: "ស្គរឈុតសម័យ", kind: "prop", x: 2.15, z: -0.15, radius: 0.56 },
  { id: "mnf_keyboard", labelKm: "ព្យាណូ / ឃីបត", kind: "prop", x: -2.05, z: -2.55, radius: 0.58 },
  { id: "mnf_trumpet", labelKm: "ត្រាំប៉េតមាស", kind: "prop", x: 3.05, z: -0.15, radius: 0.36 },
  { id: "mnf_saxophone", labelKm: "សាក់សូហ្វូនមាស", kind: "prop", x: 1.05, z: -2.65, radius: 0.36 },
  { id: "mnf_violin", labelKm: "វីយូឡុង", kind: "prop", x: -3.95, z: 1.65, radius: 0.36 },
  { id: "mnf_bass_guitar", labelKm: "ហ្គីតាបាស", kind: "prop", x: 3.95, z: -2.15, radius: 0.42 },
  { id: "mnf_maracas", labelKm: "ម៉ារ៉ាកាស & តាំប៊ូរីន", kind: "prop", x: -2.05, z: 1.95, radius: 0.38 },
  { id: "mnf_conga", labelKm: "ស្គរខងហ្គា", kind: "prop", x: 3.15, z: -2.95, radius: 0.42 },
  // 5 Additional Iconic Traditional Khmer Instruments
  { id: "mnf_chapei", labelKm: "ចាប៉ីដងវែងខ្មែរ", kind: "prop", x: -3.25, z: -2.25, radius: 0.42 },
  { id: "mnf_sampho", labelKm: "សំភោរខ្មែរ", kind: "prop", x: 2.55, z: 1.85, radius: 0.44 },
  { id: "mnf_roneat_dek", labelKm: "រនាតដែកខ្មែរ", kind: "prop", x: -2.85, z: 2.55, radius: 0.48 },
  { id: "mnf_kong_vong_touch", labelKm: "គងវង់តូចខ្មែរ", kind: "prop", x: 2.85, z: -2.05, radius: 0.46 },
  { id: "mnf_pey_pok", labelKm: "ប៉ីពក / ភ្លុយខ្មែរ", kind: "prop", x: -0.95, z: -2.85, radius: 0.34 },
];
STAGE_OBSTACLES.khmer_new_year_sangkran = [
  { id: "sny_gate_left", labelKm: "ខ្លោងទ្វារសង្ក្រាន្តឆ្នាំថ្មី", kind: "prop", x: -2.45, z: -5.65, radius: 0.55 },
  { id: "sny_gate_right", labelKm: "ខ្លោងទ្វារសង្ក្រាន្តឆ្នាំថ្មី", kind: "prop", x: 2.45, z: -5.65, radius: 0.55 },
  { id: "sny_sand_mountain", labelKm: "ភ្នំខ្សាច់សង្ក្រាន្ត", kind: "prop", x: 0, z: -2.55, radius: 1.25 },
  { id: "sny_devata_altar", labelKm: "រានទទួលទេវតាឆ្នាំថ្មី", kind: "prop", x: 0, z: -1.22, radius: 0.65 },
  { id: "sny_three_days_board", labelKm: "ក្ដារបង្ហាញ ៣ ថ្ងៃបុណ្យចូលឆ្នាំ", kind: "prop", x: -3.75, z: -3.55, radius: 0.95 },
  { id: "sny_choul_chhoung", labelKm: "ល្បែងចោលឈូង", kind: "prop", x: -3.15, z: -1.55, radius: 0.48 },
  { id: "sny_water_basin", labelKm: "ពាងទឹកប្រោះព្រំសង្ក្រាន្ត", kind: "prop", x: 3.35, z: -1.65, radius: 0.62 },
  { id: "sny_pinpeat_corner", labelKm: "ក្លស់ខ្មែរ & វង់ភ្លេងរាំវង់", kind: "prop", x: 3.95, z: -3.45, radius: 0.92 },
  { id: "sny_pagoda_left", labelKm: "សាលាឆាន់ & ព្រះវិហារ", kind: "house", x: -6.9, z: -7.8, radius: 2.2 },
  { id: "sny_pagoda_right", labelKm: "សាលាឆាន់ & ព្រះវិហារ", kind: "house", x: 6.9, z: -7.8, radius: 2.2 },
  { id: "sny_palm_fl", labelKm: "ដើមត្នោត", kind: "tree", x: -6.2, z: -3.8, radius: 0.42 },
  { id: "sny_palm_fr", labelKm: "ដើមត្នោត", kind: "tree", x: 6.4, z: -3.6, radius: 0.42 },
  { id: "sny_cassia_l", labelKm: "ដើមរាជព្រឹក្ស", kind: "tree", x: -5.2, z: 1.45, radius: 0.5 },
  { id: "sny_cassia_r", labelKm: "ដើមរាជព្រឹក្ស", kind: "tree", x: 5.35, z: 1.35, radius: 0.5 },
];
STAGE_OBSTACLES.khmer_pchum_ben = [
  { id: "pb_vihear", labelKm: "ព្រះវិហារភ្ជុំបិណ្ឌ", kind: "house", x: 0, z: -6.2, radius: 2.35 },
  { id: "pb_stupa_left", labelKm: "ចេតិយបុព្វការីជន", kind: "prop", x: -5.15, z: -4.25, radius: 0.95 },
  { id: "pb_stupa_right", labelKm: "ចេតិយបុព្វការីជន", kind: "prop", x: 5.15, z: -4.25, radius: 0.95 },
  { id: "pb_bay_ben_0", labelKm: "ថាសបាយបិណ្ឌ", kind: "prop", x: -2.35, z: -2.55, radius: 0.45 },
  { id: "pb_bay_ben_1", labelKm: "ថាសបាយបិណ្ឌ", kind: "prop", x: 2.35, z: -2.55, radius: 0.45 },
  { id: "pb_bay_ben_2", labelKm: "ថាសបាយបិណ្ឌ", kind: "prop", x: -2.85, z: -0.25, radius: 0.45 },
  { id: "pb_bay_ben_3", labelKm: "ថាសបាយបិណ្ឌ", kind: "prop", x: 2.85, z: -0.25, radius: 0.45 },
  { id: "pb_fifteen_days_board", labelKm: "ក្ដារបង្ហាញ ១៥ ថ្ងៃបុណ្យភ្ជុំបិណ្ឌ", kind: "prop", x: -4.15, z: -1.95, radius: 0.95 },
  { id: "pb_alms_table", labelKm: "តុរាប់បាត្រ & នំអន្សមភ្ជុំបិណ្ឌ", kind: "prop", x: 3.25, z: -2.05, radius: 0.95 },
  { id: "pb_temple_bell", labelKm: "ប៉មជួងវត្តភ្ជុំបិណ្ឌ", kind: "prop", x: -3.55, z: 1.55, radius: 0.68 },
  { id: "pb_bodhi_tree", labelKm: "ដើមពោធិ៍សក្ការៈ", kind: "tree", x: -6.6, z: -1.65, radius: 0.72 },
  { id: "pb_sala_chhan", labelKm: "សាលាឆាន់", kind: "house", x: 7.15, z: -1.95, radius: 1.85 },
];
STAGE_OBSTACLES.khmer_bon_om_touk = [
  { id: "bot_ambok_altar", labelKm: "រានសំពះព្រះខែ & តុអកអំបុក", kind: "prop", x: -3.55, z: -1.15, radius: 0.92 },
  { id: "bot_three_days_board", labelKm: "ក្ដារបង្ហាញ ៣ ថ្ងៃបុណ្យអុំទូក", kind: "prop", x: -4.35, z: -2.5, radius: 1.05 },
  { id: "bot_drum_arch", labelKm: "ខ្លោងទ្វារ & ស្គរជ័យបុណ្យអុំទូក", kind: "prop", x: 3.85, z: -2.25, radius: 1.15 },
  { id: "bot_palm_l", labelKm: "ដើមត្នោត", kind: "tree", x: -7.6, z: -2.5, radius: 0.45 },
  { id: "bot_palm_r", labelKm: "ដើមត្នោត", kind: "tree", x: 7.8, z: -2.3, radius: 0.45 },
  { id: "bot_palm_bl", labelKm: "ដើមត្នោត", kind: "tree", x: -9.2, z: 2.2, radius: 0.45 },
  { id: "bot_palm_br", labelKm: "ដើមត្នោត", kind: "tree", x: 9.4, z: 2.5, radius: 0.45 },
  { id: "bot_rail_wall", labelKm: "បង្កាន់ដៃមាត់ទន្លេចតុមុខ", kind: "prop", x: 0, z: -3.55, radius: 0.42 },
];
STAGE_OBSTACLES.khmer_meak_bochea = [
  { id: "mb_vihear", labelKm: "ព្រះវិហារបុណ្យមាឃបូជា", kind: "house", x: 0, z: -9.2, radius: 3.2 },
  { id: "mb_ovada_board", labelKm: "ក្ដារឱវាទបាតិមោក្ខ ១៥ កើត ខែមាឃ", kind: "prop", x: -4.45, z: -1.95, radius: 0.95 },
  { id: "mb_stupa_altar", labelKm: "ព្រះចេតិយ & រានបូជាផ្កាឈូក", kind: "prop", x: 4.15, z: -2.15, radius: 1.05 },
  { id: "mb_bodhi", labelKm: "ដើមពោធិ៍មាឃបូជា", kind: "tree", x: -6.2, z: -3.5, radius: 0.78 },
  { id: "mb_candles", labelKm: "ទៀនធូបប្រទក្សិណ", kind: "prop", x: -3.15, z: -2.55, radius: 0.42 },
  { id: "mb_candles_1", labelKm: "ទៀនធូបប្រទក្សិណ", kind: "prop", x: 3.15, z: -2.55, radius: 0.42 },
  { id: "mb_candles_2", labelKm: "ទៀនធូបប្រទក្សិណ", kind: "prop", x: -3.35, z: 1.55, radius: 0.42 },
  { id: "mb_candles_3", labelKm: "ទៀនធូបប្រទក្សិណ", kind: "prop", x: 2.6, z: 2.3, radius: 0.42 },
];
STAGE_OBSTACLES.khmer_visak_bochea = [
  { id: "vb_vihear", labelKm: "ព្រះវិហារបុណ្យវិសាខបូជា", kind: "house", x: 0, z: -9.2, radius: 3.2 },
  { id: "vb_triple_board", labelKm: "ក្ដារអភិលក្ខិតសម័យទាំង ៣ វិសាខបូជា", kind: "prop", x: -4.35, z: -1.75, radius: 0.95 },
  { id: "vb_offering_altar", labelKm: "ព្រះចេតិយ & រានបូជាទឹកអប់ផ្កាឈូក", kind: "prop", x: 4.1, z: -2.05, radius: 1.05 },
  { id: "vb_bodhi", labelKm: "ដើមពោធិ៍ត្រាស់ដឹង", kind: "tree", x: -5.95, z: -3.25, radius: 0.78 },
  { id: "vb_sala_tree", labelKm: "ដើមសាលព្រឹក្សវិសាខបូជា", kind: "tree", x: 5.85, z: -3.05, radius: 0.78 },
  { id: "vb_candles", labelKm: "ទៀនធូបផ្កាឈូកវិសាខបូជា", kind: "prop", x: -3.15, z: -2.55, radius: 0.42 },
  { id: "vb_candles_1", labelKm: "ទៀនធូបផ្កាឈូកវិសាខបូជា", kind: "prop", x: 3.15, z: -2.55, radius: 0.42 },
  { id: "vb_candles_2", labelKm: "ទៀនធូបផ្កាឈូកវិសាខបូជា", kind: "prop", x: -3.35, z: 1.55, radius: 0.42 },
  { id: "vb_candles_3", labelKm: "ទៀនធូបផ្កាឈូកវិសាខបូជា", kind: "prop", x: 2.6, z: 2.3, radius: 0.42 },
];
STAGE_OBSTACLES.khmer_chol_preah_vossa = [
  { id: "cpv_vihear", labelKm: "ព្រះវិហារគង់ចាំព្រះវស្សា", kind: "house", x: 0, z: -9.2, radius: 3.2 },
  { id: "cpv_vassa_board", labelKm: "ក្ដារបុណ្យចូលព្រះវស្សា ១ រោច ខែអាសាឍ", kind: "prop", x: -4.35, z: -1.75, radius: 0.95 },
  { id: "cpv_offering_altar", labelKm: "រានបូជាសាដកភ្លៀង & ទៀនវស្សា", kind: "prop", x: 4.1, z: -2.05, radius: 1.05 },
  { id: "cpv_bodhi", labelKm: "ដើមពោធិ៍រដូវវស្សា", kind: "tree", x: -5.95, z: -3.25, radius: 0.78 },
  { id: "cpv_sala", labelKm: "សាលាជ្រកភ្លៀងចូលព្រះវស្សា", kind: "house", x: 5.9, z: -3.1, radius: 1.45 },
  { id: "cpv_vassa_candles", labelKm: "ទៀនវស្សា", kind: "prop", x: -3.15, z: -2.55, radius: 0.45 },
  { id: "cpv_vassa_candles_1", labelKm: "ទៀនវស្សា", kind: "prop", x: 3.15, z: -2.55, radius: 0.45 },
  { id: "cpv_vassa_candles_2", labelKm: "ទៀនវស្សា", kind: "prop", x: -3.35, z: 1.55, radius: 0.45 },
  { id: "cpv_vassa_candles_3", labelKm: "ទៀនវស្សា", kind: "prop", x: 2.6, z: 2.3, radius: 0.45 },
];
STAGE_OBSTACLES.khmer_chenh_preah_vossa = [
  { id: "cnp_vihear", labelKm: "ព្រះវិហារបុណ្យចេញព្រះវស្សា", kind: "house", x: 0, z: -9.2, radius: 3.2 },
  { id: "cnp_board", labelKm: "ក្ដារបុណ្យចេញព្រះវស្សា ១៥ កើត ខែអស្សុជ", kind: "prop", x: -4.35, z: -1.75, radius: 0.95 },
  { id: "cnp_alms_table", labelKm: "តុរាប់បាត្រទេវោ & ព្រះចេតិយ", kind: "prop", x: 4.1, z: -2.05, radius: 1.05 },
  { id: "cnp_bodhi", labelKm: "ដើមពោធិ៍ចេញព្រះវស្សា", kind: "tree", x: -5.95, z: -3.25, radius: 0.78 },
  { id: "cnp_bell_tower", labelKm: "ប៉មជួងវត្តចេញព្រះវស្សា", kind: "prop", x: 5.85, z: -3.05, radius: 1.1 },
  { id: "cnp_lanterns", labelKm: "គោមទៀនបុណ្យចេញព្រះវស្សា", kind: "prop", x: -3.15, z: -2.55, radius: 0.42 },
  { id: "cnp_lanterns_1", labelKm: "គោមទៀនបុណ្យចេញព្រះវស្សា", kind: "prop", x: 3.15, z: -2.55, radius: 0.42 },
  { id: "cnp_lanterns_2", labelKm: "គោមទៀនបុណ្យចេញព្រះវស្សា", kind: "prop", x: -3.35, z: 1.55, radius: 0.42 },
  { id: "cnp_lanterns_3", labelKm: "គោមទៀនបុណ្យចេញព្រះវស្សា", kind: "prop", x: 2.6, z: 2.3, radius: 0.42 },
];
STAGE_OBSTACLES.khmer_kathin_tean = [
  { id: "kt_vihear", labelKm: "ព្រះវិហារបុណ្យកឋិនទាន", kind: "house", x: 0, z: -9.2, radius: 3.2 },
  { id: "kt_board", labelKm: "ក្ដារបុណ្យកឋិនទាន", kind: "prop", x: -4.35, z: -1.75, radius: 0.95 },
  { id: "kt_robe_altar", labelKm: "រានវេរត្រៃចីវរកឋិនទាន", kind: "prop", x: 4.1, z: -2.05, radius: 1.05 },
  { id: "kt_bodhi", labelKm: "ដើមពោធិ៍កឋិនទាន", kind: "tree", x: -5.95, z: -3.25, radius: 0.78 },
  { id: "kt_chhaiyam_corner", labelKm: "ស្គរឆៃយ៉ាំដង្ហែកឋិន", kind: "prop", x: 5.85, z: -3.05, radius: 0.95 },
  { id: "kt_money_trees", labelKm: "ដើមផ្កាប្រាក់កឋិនទាន", kind: "prop", x: -3.15, z: -2.55, radius: 0.48 },
  { id: "kt_money_trees_1", labelKm: "ដើមផ្កាប្រាក់កឋិនទាន", kind: "prop", x: 3.15, z: -2.55, radius: 0.48 },
  { id: "kt_money_trees_2", labelKm: "ដើមផ្កាប្រាក់កឋិនទាន", kind: "prop", x: -3.35, z: 1.55, radius: 0.48 },
  { id: "kt_money_trees_3", labelKm: "ដើមផ្កាប្រាក់កឋិនទាន", kind: "prop", x: 2.6, z: 2.3, radius: 0.48 },
];
STAGE_OBSTACLES.khmer_phka_prak_phnom_khsach_abhisek = [
  { id: "ppk_vihear", labelKm: "ព្រះវិហារបុណ្យកុសល", kind: "house", x: 0, z: -9.2, radius: 3.2 },
  { id: "ppk_board", labelKm: "ក្ដារបុណ្យផ្កាប្រាក់ ពូនភ្នំខ្សាច់ & អភិសេកព្រះពុទ្ធរូប", kind: "prop", x: -4.35, z: -1.75, radius: 0.95 },
  { id: "ppk_abhisek_altar", labelKm: "ព្រះពុទ្ធរូបអភិសេក", kind: "prop", x: 4.1, z: -2.05, radius: 1.05 },
  { id: "ppk_bodhi", labelKm: "ដើមពោធិ៍បុណ្យកុសល", kind: "tree", x: -5.95, z: -3.25, radius: 0.78 },
  { id: "ppk_sand_mountain", labelKm: "ភ្នំខ្សាច់វាលុកចេតិយ", kind: "prop", x: 5.85, z: -3.05, radius: 1.25 },
  { id: "ppk_money_trees", labelKm: "ដើមផ្កាប្រាក់", kind: "prop", x: -3.15, z: -2.55, radius: 0.48 },
  { id: "ppk_money_trees_1", labelKm: "ដើមផ្កាប្រាក់", kind: "prop", x: 3.15, z: -2.55, radius: 0.48 },
  { id: "ppk_money_trees_2", labelKm: "ដើមផ្កាប្រាក់", kind: "prop", x: -3.35, z: 1.55, radius: 0.48 },
  { id: "ppk_money_trees_3", labelKm: "ដើមផ្កាប្រាក់", kind: "prop", x: 2.6, z: 2.3, radius: 0.48 },
];
STAGE_OBSTACLES.khmer_chrot_preah_nongkoal = [
  { id: "cpn_pavilion", labelKm: "ព្រះពន្លាជ័យព្រះរាជពិធី", kind: "house", x: 0, z: -9.2, radius: 3.2 },
  { id: "cpn_board", labelKm: "ក្ដារព្រះរាជពិធីច្រត់ព្រះនង្គ័ល", kind: "prop", x: -4.35, z: -1.75, radius: 0.95 },
  { id: "cpn_trays", labelKm: "ពានសោយមង្គល ទាំង ៧", kind: "prop", x: 4.1, z: -2.05, radius: 1.05 },
  { id: "cpn_pinpeat", labelKm: "រោងភ្លេងពិណពាទ្យ", kind: "prop", x: 5.9, z: -3.5, radius: 1.15 },
  { id: "cpn_crowd_left", labelKm: "មហាជនទស្សនាខាងឆ្វេង", kind: "prop", x: -7.1, z: -0.5, radius: 1.35 },
  { id: "cpn_crowd_right", labelKm: "មហាជនទស្សនាខាងស្ដាំ", kind: "prop", x: 7.4, z: -0.5, radius: 1.35 },
];
STAGE_OBSTACLES.khmer_bon_dar_lean = [
  { id: "bdl_sala", labelKm: "រោងបុណ្យដារលាន & រានថ្វាយព្រះមេ", kind: "house", x: 0, z: -9.2, radius: 3.2 },
  { id: "bdl_board", labelKm: "ក្ដារបុណ្យដារលាន", kind: "prop", x: -4.35, z: -1.75, radius: 0.95 },
  { id: "bdl_ox_cart", labelKm: "រទេះគោដឹកស្រូវ", kind: "prop", x: 4.45, z: -2.05, radius: 1.15 },
  { id: "bdl_rice_heap_l", labelKm: "ភ្នំស្រូវបញ្ចប់ការប្រមូលផល", kind: "prop", x: -3.9, z: -4.8, radius: 1.45 },
  { id: "bdl_rice_heap_r", labelKm: "ភ្នំស្រូវបញ្ចប់ការប្រមូលផល", kind: "prop", x: 3.9, z: -4.8, radius: 1.45 },
  { id: "bdl_sacred_tree", labelKm: "ដើមឈើធំបរមបុរាណ", kind: "tree", x: -8.4, z: -5.8, radius: 1.25 },
  { id: "bdl_big_tree_r", labelKm: "ដើមឈើធំ", kind: "tree", x: 8.6, z: -5.9, radius: 1.25 },
];
STAGE_OBSTACLES.khmer_chinese_new_year = [
  { id: "cny_main_house", labelKm: "ផ្ទះចិនកាត់ខ្មែរធំ & រានសែន", kind: "house", x: 0, z: -9.2, radius: 3.2 },
  { id: "cny_house_left", labelKm: "ផ្ទះចិនកាត់ខ្មែរខាងឆ្វេង", kind: "house", x: -9.4, z: -5.8, radius: 2.3 },
  { id: "cny_house_right", labelKm: "ផ្ទះចិនកាត់ខ្មែរខាងស្ដាំ", kind: "house", x: 9.5, z: -5.8, radius: 2.3 },
  { id: "cny_board", labelKm: "ក្ដារបុណ្យចូលឆ្នាំចិន", kind: "prop", x: -4.35, z: -1.75, radius: 0.95 },
  { id: "cny_lion_dance", labelKm: "រាំម៉ុងសាយ & ស្គរសំណាង", kind: "prop", x: 3.95, z: -2.05, radius: 1.25 },
  { id: "cny_tree_l", labelKm: "ដើមឈើធំព្យួរគោមក្រហម", kind: "tree", x: -11.8, z: -1.6, radius: 1.25 },
  { id: "cny_tree_r", labelKm: "ដើមឈើធំព្យួរគោមក្រហម", kind: "tree", x: 11.9, z: -1.4, radius: 1.25 },
];
STAGE_OBSTACLES.khmer_leang_neak_ta = [
  { id: "lnt_shrine", labelKm: "ខ្ទមអ្នកតាធំ & រានសែន", kind: "house", x: 0, z: -9.2, radius: 3.2 },
  { id: "lnt_house_left", labelKm: "ផ្ទះចិនកាត់ខ្មែរខាងឆ្វេង", kind: "house", x: -9.5, z: -5.6, radius: 2.3 },
  { id: "lnt_house_right", labelKm: "ផ្ទះចិនកាត់ខ្មែរខាងស្ដាំ", kind: "house", x: 9.6, z: -5.6, radius: 2.3 },
  { id: "lnt_board", labelKm: "ក្ដារបុណ្យឡើងអ្នកតា / បំបួសនាគ", kind: "prop", x: -4.35, z: -1.75, radius: 0.95 },
  { id: "lnt_naga_altar", labelKm: "រោងបំបួសនាគ & ឆត្ររួត", kind: "prop", x: 3.95, z: -2.1, radius: 1.25 },
  { id: "lnt_tree_l", labelKm: "ដើមឈើធំបរមបុរាណ", kind: "tree", x: -11.4, z: -1.2, radius: 1.25 },
  { id: "lnt_tree_r", labelKm: "ដើមឈើធំបរមបុរាណ", kind: "tree", x: 11.5, z: -1.0, radius: 1.25 },
];
STAGE_OBSTACLES.khmer_sen_donta_housewarming = [
  { id: "sdh_main_house", labelKm: "ផ្ទះខ្មែរធំឡើងផ្ទះ & រានសែនដូនតា", kind: "house", x: 0, z: -9.2, radius: 3.2 },
  { id: "sdh_house_l1", labelKm: "ផ្ទះខ្មែរខាងឆ្វេង", kind: "house", x: -9.6, z: -5.8, radius: 2.2 },
  { id: "sdh_house_l2", labelKm: "ផ្ទះខ្មែរខាងឆ្វេងក្រោយ", kind: "house", x: -8.8, z: -12.6, radius: 2.1 },
  { id: "sdh_house_r1", labelKm: "ផ្ទះខ្មែរខាងស្ដាំ", kind: "house", x: 9.7, z: -5.8, radius: 2.2 },
  { id: "sdh_house_r2", labelKm: "ផ្ទះខ្មែរខាងស្ដាំក្រោយ", kind: "house", x: 8.9, z: -12.6, radius: 2.1 },
  { id: "sdh_board", labelKm: "ក្ដារបុណ្យសែនដូនតា / ឡើងផ្ទះ / កាត់សក់", kind: "prop", x: -4.35, z: -1.75, radius: 0.95 },
  { id: "sdh_blessing_dais", labelKm: "រោងកាត់សក់បង្កក់សិរី & ផ្តិលទឹកមន្ត", kind: "prop", x: 3.95, z: -2.05, radius: 1.25 },
  { id: "sdh_tree_l", labelKm: "ដើមឈើធំបរមបុរាណ", kind: "tree", x: -11.4, z: -1.2, radius: 1.25 },
  { id: "sdh_tree_r", labelKm: "ដើមឈើធំបរមបុរាណ", kind: "tree", x: 11.5, z: -1.0, radius: 1.25 },
];

/** Non-blocking rideable platforms, grasses, fish, water zones, and flying/aquatic wildlife exposed purely for character object recognition (never blocks walking). */
const STAGE_PERCEPTION_EXTRAS: Partial<Record<Story3DBackgroundId, readonly StageObstacleSpec[]>> = {
  living_nature_sanctuary: [
    // Rideable & walkable structures
    { id: "lns_bridge", labelKm: "ស្ពានឈើឆ្លងទន្លេ", kind: "prop", x: 0, z: -6.7, radius: 1.3 },
    { id: "lns_pier", labelKm: "ស្ពានកំពង់ទឹកឈើ", kind: "prop", x: 2.92, z: -5.2, radius: 0.9 },
    { id: "lns_boat", labelKm: "ទូកឈើលើទន្លេ", kind: "prop", x: -2.5, z: -6.65, radius: 0.85 },
    { id: "lns_raft", labelKm: "ក្បូនឫស្សី", kind: "prop", x: 5.55, z: -6.25, radius: 0.8 },
    { id: "lns_duck_boat", labelKm: "ទូកទាស្រះឈូក", kind: "prop", x: 4.85, z: 2.85, radius: 0.72 },
    { id: "lns_log_bench", labelKm: "គល់ឈើអង្គុយលេង", kind: "prop", x: -3.0, z: 1.9, radius: 0.65 },
    { id: "lns_swing", labelKm: "ទោងខ្សែពួរដើមឈើ", kind: "prop", x: -4.5, z: -1.5, radius: 0.6 },
    { id: "lns_stone_1", labelKm: "ថ្មឈានឆ្លងអូរ", kind: "rock", x: -6.42, z: -8.55, radius: 0.5 },
    // Waterside grasses, reeds, ferns, water hyacinth & lotus
    { id: "lns_grass_cattail", labelKm: "ស្មៅកក់ & ត្រែងមាត់ទឹក", kind: "bush", x: -4.3, z: -4.35, radius: 0.6 },
    { id: "lns_grass_pampas", labelKm: "ស្មៅដំរី & កន្ទុយកញ្ជ្រោង", kind: "bush", x: -1.6, z: -4.25, radius: 0.6 },
    { id: "lns_pond_lotus", labelKm: "ផ្កាឈូកស្រះទឹក", kind: "bush", x: 4.85, z: 2.85, radius: 0.9 },
    { id: "lns_hyacinth", labelKm: "កំប្លោកអណ្ដែតទឹក", kind: "bush", x: -3.4, z: -5.3, radius: 0.55 },
    // Flowing water zones
    { id: "lns_river_flow", labelKm: "ទន្លេទឹកថ្លាហូរ", kind: "prop", x: 0, z: -6.7, radius: 1.8 },
    { id: "lns_rapids_flow", labelKm: "អូរជ្រោះទឹកហូរលឿន", kind: "prop", x: -6.8, z: -8.8, radius: 1.2 },
    { id: "lns_pond_spring", labelKm: "ស្រះឈូក & ប្រភពទឹកផុស", kind: "prop", x: 4.85, z: 2.85, radius: 1.2 },
    // Fish & aquatic/canopy wildlife
    { id: "lns_fish_gold_koi", labelKm: "ត្រីខយមាស", kind: "wildlife", x: -1.2, z: -6.8, radius: 0.6 },
    { id: "lns_fish_jade", labelKm: "ត្រីគល់រាំងបៃតង", kind: "wildlife", x: 2.0, z: -6.6, radius: 0.6 },
    { id: "lns_fish_catfish", labelKm: "ត្រីរាជយក្សទន្លេ", kind: "wildlife", x: -4.0, z: -7.1, radius: 0.7 },
    { id: "lns_pond_koi", labelKm: "ត្រីខយស្រះឈូក", kind: "wildlife", x: 4.5, z: 2.85, radius: 0.55 },
    { id: "lns_crocodile", labelKm: "ក្រពើទន្លេ", kind: "wildlife", x: 3.6, z: -6.8, radius: 0.85 },
    { id: "lns_flamingo_0", labelKm: "សត្វហ្លាមីងហ្គោផ្កាឈូក", kind: "wildlife", x: 1.45, z: -5.1, radius: 0.65 },
    { id: "lns_toucan_0", labelKm: "សត្វទូកានចម្រុះពណ៌", kind: "wildlife", x: -8.1, z: -1.75, radius: 0.75 },
    { id: "lns_toucan_1", labelKm: "សត្វទូកានចម្រុះពណ៌", kind: "wildlife", x: 8.4, z: -2.15, radius: 0.75 },
    { id: "lns_frog_0", labelKm: "កង្កែបលើស្លឹកឈូក", kind: "wildlife", x: 4.07, z: 3.27, radius: 0.45 },
    { id: "lns_heron", labelKm: "សត្វក្រសាសមាត់ទន្លេ", kind: "wildlife", x: -5.85, z: -7.2, radius: 0.65 },
    { id: "lns_lantern_pond", labelKm: "ប្រទីបផ្កាឈូកអណ្ដែតទឹក", kind: "prop", x: 5.4, z: 3.2, radius: 0.45 },
  ],
  music_nature_festival: [
    // Inherit every living nature sanctuary interactive object
    { id: "lns_bridge", labelKm: "ស្ពានឈើឆ្លងទន្លេ", kind: "prop", x: 0, z: -6.7, radius: 1.3 },
    { id: "lns_pier", labelKm: "ស្ពានកំពង់ទឹកឈើ", kind: "prop", x: 2.92, z: -5.2, radius: 0.9 },
    { id: "lns_boat", labelKm: "ទូកឈើលើទន្លេ", kind: "prop", x: -2.5, z: -6.65, radius: 0.85 },
    { id: "lns_raft", labelKm: "ក្បូនឫស្សី", kind: "prop", x: 5.55, z: -6.25, radius: 0.8 },
    { id: "lns_duck_boat", labelKm: "ទូកទាស្រះឈូក", kind: "prop", x: 4.85, z: 2.85, radius: 0.72 },
    { id: "lns_log_bench", labelKm: "គល់ឈើអង្គុយលេង", kind: "prop", x: -3.0, z: 1.9, radius: 0.65 },
    { id: "lns_swing", labelKm: "ទោងខ្សែពួរដើមឈើ", kind: "prop", x: -4.5, z: -1.5, radius: 0.6 },
    { id: "lns_stone_1", labelKm: "ថ្មឈានឆ្លងអូរ", kind: "rock", x: -6.42, z: -8.55, radius: 0.5 },
    { id: "lns_grass_cattail", labelKm: "ស្មៅកក់ & ត្រែងមាត់ទឹក", kind: "bush", x: -4.3, z: -4.35, radius: 0.6 },
    { id: "lns_grass_pampas", labelKm: "ស្មៅដំរី & កន្ទុយកញ្ជ្រោង", kind: "bush", x: -1.6, z: -4.25, radius: 0.6 },
    { id: "lns_pond_lotus", labelKm: "ផ្កាឈូកស្រះទឹក", kind: "bush", x: 4.85, z: 2.85, radius: 0.9 },
    { id: "lns_hyacinth", labelKm: "កំប្លោកអណ្ដែតទឹក", kind: "bush", x: -3.4, z: -5.3, radius: 0.55 },
    { id: "lns_river_flow", labelKm: "ទន្លេទឹកថ្លាហូរ", kind: "prop", x: 0, z: -6.7, radius: 1.8 },
    { id: "lns_rapids_flow", labelKm: "អូរជ្រោះទឹកហូរលឿន", kind: "prop", x: -6.8, z: -8.8, radius: 1.2 },
    { id: "lns_pond_spring", labelKm: "ស្រះឈូក & ប្រភពទឹកផុស", kind: "prop", x: 4.85, z: 2.85, radius: 1.2 },
    { id: "lns_fish_gold_koi", labelKm: "ត្រីខយមាស", kind: "wildlife", x: -1.2, z: -6.8, radius: 0.6 },
    { id: "lns_fish_jade", labelKm: "ត្រីគល់រាំងបៃតង", kind: "wildlife", x: 2.0, z: -6.6, radius: 0.6 },
    { id: "lns_fish_catfish", labelKm: "ត្រីរាជយក្សទន្លេ", kind: "wildlife", x: -4.0, z: -7.1, radius: 0.7 },
    { id: "lns_pond_koi", labelKm: "ត្រីខយស្រះឈូក", kind: "wildlife", x: 4.5, z: 2.85, radius: 0.55 },
    { id: "lns_crocodile", labelKm: "ក្រពើទន្លេ", kind: "wildlife", x: 3.6, z: -6.8, radius: 0.85 },
    { id: "lns_flamingo_0", labelKm: "សត្វហ្លាមីងហ្គោផ្កាឈូក", kind: "wildlife", x: 1.45, z: -5.1, radius: 0.65 },
    { id: "lns_toucan_0", labelKm: "សត្វទូកានចម្រុះពណ៌", kind: "wildlife", x: -8.1, z: -1.75, radius: 0.75 },
    { id: "lns_toucan_1", labelKm: "សត្វទូកានចម្រុះពណ៌", kind: "wildlife", x: 8.4, z: -2.15, radius: 0.75 },
    { id: "lns_frog_0", labelKm: "កង្កែបលើស្លឹកឈូក", kind: "wildlife", x: 4.07, z: 3.27, radius: 0.45 },
    { id: "lns_heron", labelKm: "សត្វក្រសាសមាត់ទន្លេ", kind: "wildlife", x: -5.85, z: -7.2, radius: 0.65 },
    { id: "lns_lantern_pond", labelKm: "ប្រទីបផ្កាឈូកអណ្ដែតទឹក", kind: "prop", x: 5.4, z: 3.2, radius: 0.45 },
    // Music & dance festival exclusive interactive anchors
    { id: "mnf_dance_floor", labelKm: "ឆាករាំ LED តន្ត្រី", kind: "prop", x: 0, z: -0.15, radius: 2.35 },
    { id: "mnf_disco_ball", labelKm: "បាល់កញ្ចក់ភ្លឺឆាក", kind: "prop", x: 0, z: -0.55, radius: 0.85 },
    { id: "mnf_music_pony", labelKm: "សេះយោលតន្ត្រី", kind: "prop", x: 3.35, z: 1.15, radius: 0.9 },
    { id: "mnf_parrot_0", labelKm: "សេកចម្រុះពណ៌រាំតន្ត្រី", kind: "wildlife", x: -2.75, z: -2.05, radius: 0.8 },
    { id: "mnf_parrot_1", labelKm: "សេកចម្រុះពណ៌រាំតន្ត្រី", kind: "wildlife", x: 2.75, z: -2.05, radius: 0.8 },
    { id: "mnf_swan_0", labelKm: "សត្វហង្សសលើទឹក", kind: "wildlife", x: -1.5, z: -6.7, radius: 0.75 },
    { id: "mnf_swan_1", labelKm: "សត្វហង្សសលើទឹក", kind: "wildlife", x: 4.85, z: 2.85, radius: 0.7 },
    { id: "mnf_fish_clown", labelKm: "ត្រីត្លុកចម្រុះពណ៌", kind: "wildlife", x: -5.0, z: -7.2, radius: 0.55 },
    { id: "mnf_fish_tang", labelKm: "ត្រីខៀវចម្រុះពណ៌", kind: "wildlife", x: 3.0, z: -6.2, radius: 0.55 },
  ],
  khmer_new_year_sangkran: [
    { id: "sny_lotus_plaza", labelKm: "ទីលានរាំវង់សង្ក្រាន្ត", kind: "prop", x: 0, z: -0.35, radius: 3.8 },
    { id: "sny_welcome_gate", labelKm: "ខ្លោងទ្វារសង្ក្រាន្តឆ្នាំថ្មី", kind: "prop", x: 0, z: -5.65, radius: 1.6 },
    { id: "sny_tug_of_war", labelKm: "ល្បែងទាញព្រ័ត្រ", kind: "prop", x: 2.55, z: 0.35, radius: 1.15 },
    { id: "sny_bos_angkunh", labelKm: "ល្បែងបោះអង្គញ់", kind: "prop", x: -2.55, z: 0.45, radius: 0.95 },
    { id: "sny_star_lantern", labelKm: "ផ្កាយសង្ក្រាន្តយក្ស", kind: "prop", x: 0, z: -4.1, radius: 0.9 },
  ],
  khmer_pchum_ben: [
    { id: "pb_courtyard", labelKm: "ទីធ្លាវត្តភ្ជុំបិណ្ឌ", kind: "prop", x: 0, z: -0.3, radius: 3.8 },
    { id: "pb_merit_pond", labelKm: "ស្រះប្រទីបផ្កាឈូកវត្ត", kind: "prop", x: 4.85, z: 2.35, radius: 1.45 },
  ],
  khmer_bon_om_touk: [
    { id: "bot_promenade", labelKm: "ទីលានមាត់ទន្លេចតុមុខ", kind: "prop", x: 0, z: 0.4, radius: 4.2 },
    { id: "bot_boat_race", labelKm: "ទូកងប្រណាំងទន្លេចតុមុខ", kind: "prop", x: 0, z: -7.8, radius: 2.8 },
    { id: "bot_pratip_barges", labelKm: "ប្រទីបបណ្តែតលើទន្លេ", kind: "prop", x: 0, z: -15.5, radius: 2.8 },
    { id: "bot_palace", labelKm: "ព្រះទីនាំងចន្ទឆាយា", kind: "house", x: 0, z: -23.8, radius: 3.2 },
    { id: "bot_lotus_pool", labelKm: "ស្រះបណ្តែតប្រទីបផ្កាឈូក", kind: "prop", x: 4.15, z: 1.25, radius: 1.25 },
  ],
  khmer_meak_bochea: [
    { id: "mb_courtyard_extra", labelKm: "ទីធ្លាធម្មចក្រមាឃបូជា", kind: "prop", x: 0, z: -0.2, radius: 3.4 },
    { id: "mb_lotus_pond", labelKm: "ស្រះទៀនផ្កាឈូកមាឃបូជា", kind: "prop", x: 4.55, z: 1.85, radius: 1.32 },
  ],
  khmer_visak_bochea: [
    { id: "vb_courtyard_extra", labelKm: "ទីធ្លាផ្កាឈូកវិសាខបូជា", kind: "prop", x: 0, z: -0.2, radius: 3.4 },
    { id: "vb_lotus_pond", labelKm: "ស្រះផ្កាឈូកលុម្ពិនី", kind: "prop", x: 4.55, z: 1.85, radius: 1.32 },
  ],
  khmer_chol_preah_vossa: [
    { id: "cpv_courtyard_extra", labelKm: "ទីធ្លាវត្តចូលព្រះវស្សា", kind: "prop", x: 0, z: -0.2, radius: 3.4 },
    { id: "cpv_lotus_pond", labelKm: "ស្រះផ្កាឈូកទឹកភ្លៀង", kind: "prop", x: 4.55, z: 1.85, radius: 1.32 },
  ],
  khmer_chenh_preah_vossa: [
    { id: "cnp_courtyard_extra", labelKm: "ទីធ្លាវត្តចេញព្រះវស្សា", kind: "prop", x: 0, z: -0.2, radius: 3.4 },
    { id: "cnp_lotus_pond", labelKm: "ស្រះផ្កាឈូកចេញព្រះវស្សា", kind: "prop", x: 4.55, z: 1.85, radius: 1.32 },
  ],
  khmer_kathin_tean: [
    { id: "kt_courtyard_extra", labelKm: "ទីធ្លាវត្តបុណ្យកឋិនទាន", kind: "prop", x: 0, z: -0.2, radius: 3.4 },
    { id: "kt_lotus_pond", labelKm: "ស្រះផ្កាឈូកកឋិនទាន", kind: "prop", x: 4.55, z: 1.85, radius: 1.32 },
  ],
  khmer_phka_prak_phnom_khsach_abhisek: [
    { id: "ppk_courtyard_extra", labelKm: "ទីធ្លាវត្តបុណ្យកុសល", kind: "prop", x: 0, z: -0.2, radius: 3.4 },
    { id: "ppk_lotus_pond", labelKm: "ស្រះផ្កាឈូកអភិសេក", kind: "prop", x: 4.55, z: 1.85, radius: 1.32 },
  ],
  khmer_chrot_preah_nongkoal: [
    { id: "cpn_plaza_extra", labelKm: "ទីលានវាលព្រះមេរុច្រត់ព្រះនង្គ័ល", kind: "prop", x: 0, z: -0.2, radius: 3.4 },
    { id: "cpn_oxen", labelKm: "គោឧសភរាជ & ព្រះនង្គ័លមាស", kind: "prop", x: 0, z: -5.3, radius: 1.6 },
    { id: "cpn_lotus_pond", labelKm: "ស្រះឈូកមង្គល", kind: "prop", x: 4.55, z: 1.85, radius: 1.32 },
  ],
  khmer_bon_dar_lean: [
    { id: "bdl_plaza_extra", labelKm: "លានបុណ្យដារលាន", kind: "prop", x: 0, z: -0.2, radius: 3.4 },
    { id: "bdl_crowd", labelKm: "អ្នកភូមិ & មហាជនកុះករ", kind: "prop", x: -6.8, z: 0.2, radius: 1.8 },
    { id: "bdl_lotus_pond", labelKm: "ស្រះឈូកមង្គល", kind: "prop", x: 4.55, z: 1.85, radius: 1.32 },
  ],
  khmer_chinese_new_year: [
    { id: "cny_plaza_extra", labelKm: "ទីធ្លាបុណ្យចូលឆ្នាំចិន", kind: "prop", x: 0, z: -0.2, radius: 3.4 },
    { id: "cny_crowd", labelKm: "មហាជនអបអរសាទរឆ្នាំថ្មី", kind: "prop", x: -6.8, z: 0.2, radius: 1.8 },
    { id: "cny_lotus_pond", labelKm: "ស្រះឈូកមង្គល", kind: "prop", x: 4.55, z: 1.85, radius: 1.32 },
  ],
  khmer_leang_neak_ta: [
    { id: "lnt_plaza_extra", labelKm: "ទីធ្លាបុណ្យឡើងអ្នកតា / បំបួសនាគ", kind: "prop", x: 0, z: -0.2, radius: 3.4 },
    { id: "lnt_crowd", labelKm: "មហាជនរាំ & បួងសួងយ៉ាងរស់រវើក", kind: "prop", x: -6.8, z: 0.2, radius: 1.8 },
    { id: "lnt_lotus_pond", labelKm: "ស្រះឈូកមង្គល", kind: "prop", x: 4.55, z: 1.85, radius: 1.32 },
  ],
  khmer_sen_donta_housewarming: [
    { id: "sdh_plaza_extra", labelKm: "ទីធ្លាបុណ្យសែនដូនតា / ឡើងផ្ទះ / កាត់សក់បង្កក់សិរី", kind: "prop", x: 0, z: -0.2, radius: 3.4 },
    { id: "sdh_crowd", labelKm: "ញាតិមិត្ត & អ្នកភូមិចូលរួមយ៉ាងរស់រវើក", kind: "prop", x: -6.8, z: 0.2, radius: 1.8 },
    { id: "sdh_lotus_pond", labelKm: "ស្រះឈូកមង្គល", kind: "prop", x: 4.55, z: 1.85, radius: 1.32 },
  ],
};

/** Returns solid background obstacles so walking AI, social life & drag automatically avoid them. */
export function getStageObstacles(backgroundId: Story3DBackgroundId): readonly StageObstacleSpec[] {
  return STAGE_OBSTACLES[backgroundId] ?? [];
}

/** Returns non-blocking rideable, playable, aquatic, and flora anchors so characters recognize every interactive object in the stage. */
export function getStagePerceptionExtras(backgroundId: Story3DBackgroundId): readonly StageObstacleSpec[] {
  return STAGE_PERCEPTION_EXTRAS[backgroundId] ?? [];
}

/**
 * Classifies what surface is beneath world `(x, z)` in the given 3D stage background:
 * - `"platform"`: stand cleanly on top of a pier, boat, wooden bridge, or viewing deck (`groundY = topY`).
 * - `"water"`: walk/submerge smoothly into lake/river/pond/stream/canal water (`groundY = surfaceY - sinkDepth`).
 * - `"ground"`: solid dry terrain (`groundY = 0`).
 */
export function resolveStageTerrain(
  backgroundId: Story3DBackgroundId,
  x: number,
  z: number,
  actorScale = 1,
  isVehicle = false
): StageTerrainResolution {
  const safeScale = clamp(actorScale, 0.4, 2.5);
  const maxSink = isVehicle ? Math.min(0.24, 0.2 * safeScale) : Math.min(0.62, Math.max(0.28, 0.54 * safeScale));

  // 1. Check elevated walkable rectangular platforms (pier, boat, bridges)
  const rectPlats = STAGE_PLATFORMS_RECT[backgroundId];
  if (rectPlats) {
    for (let i = 0; i < rectPlats.length; i += 1) {
      const p = rectPlats[i];
      if (x >= p.minX && x <= p.maxX && z >= p.minZ && z <= p.maxZ) {
        return {
          kind: "platform",
          groundY: p.topY,
          waterSurfaceY: null,
          waterDepth: 0,
          sinkDepth: 0,
          labelKm: p.labelKm,
          rippleStrength: 0,
          wading: false,
        };
      }
    }
  }

  // 2. Check circular platforms / decks / dry islands
  const circPlats = STAGE_PLATFORMS_CIRCLE[backgroundId];
  if (circPlats) {
    for (let i = 0; i < circPlats.length; i += 1) {
      const p = circPlats[i];
      if (Math.hypot(x - p.cx, z - p.cz) <= p.radius) {
        return {
          kind: "platform",
          groundY: p.topY,
          waterSurfaceY: null,
          waterDepth: 0,
          sinkDepth: 0,
          labelKm: p.labelKm,
          rippleStrength: 0,
          wading: false,
        };
      }
    }
  }

  // 2b. Walkable linear staircase slope climbing from estate lawn (z=0.25, y=0) onto veranda (z=-2.35, y=1.65)
  if (
    backgroundId === "khmer_millionaire_mansion" &&
    x >= -1.45 &&
    x <= 1.45 &&
    z >= -2.35 &&
    z <= 0.25
  ) {
    const t = clamp((0.25 - z) / 2.6, 0, 1);
    return {
      kind: "platform",
      groundY: t * 1.65,
      waterSurfaceY: null,
      waterDepth: 0,
      sinkDepth: 0,
      labelKm: "ជណ្តើរផ្ទះមហាសេដ្ឋី",
      rippleStrength: 0,
      wading: false,
    };
  }

  // 3. Check water bodies matching actual 3D stage geometry
  const makeWater = (surfaceY: number, rawDepth: number, labelKm: string): StageTerrainResolution => {
    const waterDepth = clamp(rawDepth, 0, 1.2);
    const sinkDepth = clamp(waterDepth, 0, maxSink);
    return {
      kind: "water",
      groundY: surfaceY - sinkDepth,
      waterSurfaceY: surfaceY,
      waterDepth,
      sinkDepth,
      labelKm,
      rippleStrength: clamp(sinkDepth / 0.22, 0.25, 1),
      wading: sinkDepth > 0.03,
    };
  };

  if (backgroundId === "khmer_lakeside_village") {
    const nearEdge = getKhmerLakesideNearShoreZ(x);
    const farEdge = getKhmerLakesideFarShoreZ(x);
    if (z < nearEdge && z > farEdge && Math.abs(x) < 20) {
      const distFromNear = nearEdge - z;
      const distFromFar = z - farEdge;
      const edgeDist = Math.min(distFromNear, distFromFar);
      const depth = 0.08 + clamp(edgeDist / 1.45, 0, 1) * 0.46;
      return makeWater(-0.05, depth, "ទឹកបឹង");
    }
  } else if (backgroundId === "misty_dawn_lake") {
    const insidePeninsulaX = Math.abs(x) <= 6.8;
    const frontShoreZ = getMistyDawnLakeFrontShoreZ(x);
    const backShoreZ = getMistyDawnLakeBackShoreZ(x);
    const isWater =
      !insidePeninsulaX || z > frontShoreZ || z < backShoreZ;
    if (isWater && Math.abs(x) < 16 && z > -16 && z < 16) {
      let edgeDist = 0.5;
      if (!insidePeninsulaX) {
        edgeDist = Math.abs(x) - 6.8;
      } else if (z > frontShoreZ) {
        edgeDist = z - frontShoreZ;
      } else {
        edgeDist = backShoreZ - z;
      }
      const depth = 0.08 + clamp(edgeDist / 1.15, 0, 1) * 0.44;
      return makeWater(-0.025, depth, "ទឹកបឹងអ័ព្ទ");
    }
  } else if (backgroundId === "lotus_pond") {
    const r = Math.hypot(x, z);
    if (r > 3.45 && r < 14.5) {
      const edgeDist = r - 3.45;
      const depth = 0.1 + clamp(edgeDist / 1.2, 0, 1) * 0.42;
      return makeWater(0.01, depth, "ស្រះផ្កាឈូក");
    }
  } else if (backgroundId === "rice_field") {
    // Flowing irrigation stream centered at z = -3.1, width = 1.35
    const distFromCenter = Math.abs(z - -3.1);
    if (distFromCenter < 0.68 && Math.abs(x) < 9.0) {
      const edgeDist = 0.68 - distFromCenter;
      const depth = 0.08 + clamp(edgeDist / 0.45, 0, 1) * 0.28;
      return makeWater(0.025, depth, "ទឹកអូរវាលស្រែ");
    }
  } else if (backgroundId === "khmer_village") {
    // Village creek centered at z = -3.2, width = 1.25
    const distFromCenter = Math.abs(z - -3.2);
    if (distFromCenter < 0.62 && Math.abs(x) < 8.0) {
      const edgeDist = 0.62 - distFromCenter;
      const depth = 0.08 + clamp(edgeDist / 0.45, 0, 1) * 0.26;
      return makeWater(0.022, depth, "ទឹកអូរភូមិ");
    }
  } else if (backgroundId === "mountain_waterfall") {
    // Turquoise river running under the waterfall (outside viewing deck circle handled above)
    if (z >= -5.6 && z <= -1.4 && Math.abs(x) < 8.0) {
      const edgeDist = Math.min(z - -5.6, -1.4 - z);
      const depth = 0.1 + clamp(edgeDist / 0.9, 0, 1) * 0.42;
      return makeWater(0.02, depth, "ទឹកទន្លេជ្រោះ");
    }
  } else if (backgroundId === "ancient_temple_river") {
    // Crystal-clear flowing river between foreground bank (z > -1.25) and ancient temple shore (z < -5.45)
    if (z >= -5.45 && z <= -1.25 && Math.abs(x) < 16.0) {
      const edgeDist = Math.min(z - -5.45, -1.25 - z);
      const depth = 0.1 + clamp(edgeDist / 0.95, 0, 1) * 0.44;
      return makeWater(-0.14, depth, "ទឹកហូរមុខប្រាសាទបុរាណ");
    }
  } else if (backgroundId === "asian_market_street") {
    // Serene lotus canal at z = -6.55, size (16, 1.15) -> z in [-7.125, -5.975]
    if (z >= -7.125 && z <= -5.975 && Math.abs(x) <= 8.0) {
      const edgeDist = Math.min(z - -7.125, -5.975 - z);
      const depth = 0.08 + clamp(edgeDist / 0.45, 0, 1) * 0.3;
      return makeWater(0.014, depth, "ព្រែកផ្កាឈូក");
    }
  } else if (backgroundId === "rainy_ancient_village") {
    for (let i = 0; i < RAINY_PUDDLES.length; i += 1) {
      const pd = RAINY_PUDDLES[i];
      const nx = (x - pd.x) / pd.rx;
      const nz = (z - pd.z) / pd.rz;
      const d2 = nx * nx + nz * nz;
      if (d2 <= 1.0) {
        const edgeFade = 1 - Math.sqrt(d2);
        return makeWater(0.012, 0.03 + edgeFade * 0.035, "ថ្លុកទឹកភ្លៀង");
      }
    }
  } else if (
    backgroundId === "wildlife_river_courtyard" ||
    backgroundId === "kids_playground_wildlife" ||
    backgroundId === "kids_playground_khmer_alphabet" ||
    backgroundId === "kids_playground_khmer_pond_popup" ||
    backgroundId === "kids_playground_srah_popup" ||
    backgroundId === "kids_playground_khmer_numbers_popup" ||
    backgroundId === "kids_playground_khmer_literacy_popup" ||
    backgroundId === "kids_playground_az_popup"
  ) {
    // Foreground Khmer Lotus Pond water zone (duck boat platform is checked above)
    if (
      backgroundId === "kids_playground_khmer_pond_popup" ||
      backgroundId === "kids_playground_srah_popup" ||
      backgroundId === "kids_playground_khmer_numbers_popup" ||
      backgroundId === "kids_playground_khmer_literacy_popup" ||
      backgroundId === "kids_playground_az_popup"
    ) {
      const pnx = x / 1.98;
      const pnz = (z - 4.65) / 1.02;
      const pd2 = pnx * pnx + pnz * pnz;
      if (pd2 <= 1.0) {
        const edgeFade = 1 - Math.sqrt(pd2);
        return makeWater(0.16, 0.08 + edgeFade * 0.2, "ស្រះខ្មែរ");
      }
    }
    // Flowing meandering river behind the courtyard (bridge/pier/boat platforms checked above)
    const centerZ = getRiverCourtyardCenterZ(x);
    const distFromCenter = Math.abs(z - centerZ);
    if (distFromCenter < RIVER_COURTYARD_HALF_WIDTH && Math.abs(x) < 34) {
      const edgeDist = RIVER_COURTYARD_HALF_WIDTH - distFromCenter;
      const depth = 0.1 + clamp(edgeDist / 1.1, 0, 1) * 0.46;
      return makeWater(-0.012, depth, "ទឹកទន្លេហូរ");
    }
  } else if (
    backgroundId === "living_nature_sanctuary" ||
    backgroundId === "music_nature_festival"
  ) {
    // 1. Foreground bubbling spring lotus pond (duck boat platform checked above)
    const pnx = (x - 4.85) / 1.95;
    const pnz = (z - 2.85) / 1.15;
    const pd2 = pnx * pnx + pnz * pnz;
    if (pd2 <= 1.0) {
      const edgeFade = 1 - Math.sqrt(pd2);
      return makeWater(0.06, 0.08 + edgeFade * 0.22, "ស្រះឈូក & ប្រភពទឹកផុស");
    }
    // 2. Waterfall plunge pool
    if (Math.hypot(x + 7.4, z + 9.75) <= 2.35) {
      return makeWater(0.01, 0.36, "ទឹកជ្រោះធ្លាក់ជាន់ៗ");
    }
    // 3. Diagonal rushing rocky rapids stream
    if (x >= -8.4 && x <= -5.0 && z >= -11.2 && z <= -6.8) {
      const streamCenterX = -7.5 + ((z + 11.0) / 3.65) * 1.25;
      if (Math.abs(x - streamCenterX) <= 1.25) {
        return makeWater(0.01, 0.24, "អូរជ្រោះទឹកហូរលឿន");
      }
    }
    // 4. Wide meandering crystal river (bridge/pier/boat/raft platforms checked above)
    const centerZ = -6.7 + Math.sin(x * 0.14) * 0.78;
    const distFromCenter = Math.abs(z - centerZ);
    if (distFromCenter < 2.15 && Math.abs(x) < 34) {
      const edgeDist = 2.15 - distFromCenter;
      const depth = 0.1 + clamp(edgeDist / 1.1, 0, 1) * 0.46;
      return makeWater(-0.012, depth, "ទន្លេទឹកថ្លាហូរ");
    }
  } else if (backgroundId === "khmer_pchum_ben") {
    const dPond = Math.hypot(x - 4.85, z - 2.35);
    if (dPond <= 1.42) {
      const edgeFade = 1 - dPond / 1.42;
      return makeWater(0.08, 0.08 + edgeFade * 0.2, "ស្រះប្រទីបផ្កាឈូកវត្ត");
    }
  } else if (backgroundId === "khmer_bon_om_touk") {
    const dPool = Math.hypot(x - 4.15, z - 1.25);
    if (dPool <= 1.22) {
      const edgeFade = 1 - dPool / 1.22;
      return makeWater(0.09, 0.08 + edgeFade * 0.18, "ស្រះបណ្តែតប្រទីបផ្កាឈូក");
    }
    if (z <= -3.6 && Math.abs(x) <= 44) {
      return makeWater(-0.32, 0.42, "ទន្លេចតុមុខ");
    }
  } else if (backgroundId === "khmer_meak_bochea") {
    const dLotusPond = Math.hypot(x - 4.55, z - 1.85);
    if (dLotusPond <= 1.32) {
      const edgeFade = 1 - dLotusPond / 1.32;
      return makeWater(0.08, 0.08 + edgeFade * 0.18, "ស្រះទៀនផ្កាឈូកមាឃបូជា");
    }
  } else if (backgroundId === "khmer_visak_bochea") {
    const dLumbiniPond = Math.hypot(x - 4.55, z - 1.85);
    if (dLumbiniPond <= 1.32) {
      const edgeFade = 1 - dLumbiniPond / 1.32;
      return makeWater(0.08, 0.08 + edgeFade * 0.18, "ស្រះផ្កាឈូកលុម្ពិនី");
    }
  } else if (backgroundId === "khmer_chol_preah_vossa") {
    const dRainPond = Math.hypot(x - 4.55, z - 1.85);
    if (dRainPond <= 1.32) {
      const edgeFade = 1 - dRainPond / 1.32;
      return makeWater(0.08, 0.08 + edgeFade * 0.18, "ស្រះផ្កាឈូកទឹកភ្លៀង");
    }
  } else if (backgroundId === "khmer_chenh_preah_vossa") {
    const dClearPond = Math.hypot(x - 4.55, z - 1.85);
    if (dClearPond <= 1.32) {
      const edgeFade = 1 - dClearPond / 1.32;
      return makeWater(0.08, 0.08 + edgeFade * 0.18, "ស្រះផ្កាឈូកចេញព្រះវស្សា");
    }
  } else if (backgroundId === "khmer_kathin_tean") {
    const dKathinPond = Math.hypot(x - 4.55, z - 1.85);
    if (dKathinPond <= 1.32) {
      const edgeFade = 1 - dKathinPond / 1.32;
      return makeWater(0.08, 0.08 + edgeFade * 0.18, "ស្រះផ្កាឈូកកឋិនទាន");
    }
  } else if (backgroundId === "khmer_phka_prak_phnom_khsach_abhisek") {
    const dMeritPond = Math.hypot(x - 4.55, z - 1.85);
    if (dMeritPond <= 1.32) {
      const edgeFade = 1 - dMeritPond / 1.32;
      return makeWater(0.08, 0.08 + edgeFade * 0.18, "ស្រះផ្កាឈូកអភិសេក");
    }
  } else if (backgroundId === "khmer_chrot_preah_nongkoal") {
    const dPloughPond = Math.hypot(x - 4.55, z - 1.85);
    if (dPloughPond <= 1.32) {
      const edgeFade = 1 - dPloughPond / 1.32;
      return makeWater(0.08, 0.08 + edgeFade * 0.18, "ស្រះឈូកមង្គល");
    }
  } else if (backgroundId === "khmer_bon_dar_lean") {
    const dDarLeanPond = Math.hypot(x - 4.55, z - 1.85);
    if (dDarLeanPond <= 1.32) {
      const edgeFade = 1 - dDarLeanPond / 1.32;
      return makeWater(0.08, 0.08 + edgeFade * 0.18, "ស្រះឈូកមង្គល");
    }
  } else if (backgroundId === "khmer_chinese_new_year") {
    const dCnyPond = Math.hypot(x - 4.55, z - 1.85);
    if (dCnyPond <= 1.32) {
      const edgeFade = 1 - dCnyPond / 1.32;
      return makeWater(0.08, 0.08 + edgeFade * 0.18, "ស្រះឈូកមង្គល");
    }
  } else if (backgroundId === "khmer_leang_neak_ta") {
    const dLntPond = Math.hypot(x - 4.55, z - 1.85);
    if (dLntPond <= 1.32) {
      const edgeFade = 1 - dLntPond / 1.32;
      return makeWater(0.08, 0.08 + edgeFade * 0.18, "ស្រះឈូកមង្គល");
    }
  } else if (backgroundId === "khmer_sen_donta_housewarming") {
    const dSdhPond = Math.hypot(x - 4.55, z - 1.85);
    if (dSdhPond <= 1.32) {
      const edgeFade = 1 - dSdhPond / 1.32;
      return makeWater(0.08, 0.08 + edgeFade * 0.18, "ស្រះឈូកមង្គល");
    }
  }

  return {
    kind: "ground",
    groundY: 0,
    waterSurfaceY: null,
    waterDepth: 0,
    sinkDepth: 0,
    labelKm: backgroundId === "studio_night" ? "ឆាកស្ទូឌីយោ" : "ដីគោក",
    rippleStrength: 0,
    wading: false,
  };
}

/**
 * Ensures an actor dragged or dropped onto a solid background object (house, tree, pillar, stall, rock, wall)
 * smoothly slides outside its collision footprint instead of clipping inside it.
 */
export function clampOutOfStageObstacles(
  backgroundId: Story3DBackgroundId,
  x: number,
  z: number,
  actorRadius = 0.38
): StageObstaclePushResult {
  const obsList = getStageObstacles(backgroundId);
  let outX = x;
  let outZ = z;
  let collided = false;
  let obstacleLabelKm: string | null = null;

  for (let pass = 0; pass < 3; pass += 1) {
    for (let i = 0; i < obsList.length; i += 1) {
      const obs = obsList[i];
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

/** Returns a safe (x, z) nudged cleanly out of any solid obstacle list. */
export function pushOutOfObstacleList(
  obstacles: readonly Story3DNavObstacle[],
  x: number,
  z: number,
  actorRadius = 0.38
): { x: number; z: number; collided: boolean } {
  let outX = x;
  let outZ = z;
  let collided = false;
  for (let pass = 0; pass < 2; pass += 1) {
    for (let i = 0; i < obstacles.length; i += 1) {
      const obs = obstacles[i];
      const dx = outX - obs.x;
      const dz = outZ - obs.z;
      const minDist = obs.radius + actorRadius;
      const dist = Math.hypot(dx, dz);
      if (dist < minDist) {
        collided = true;
        if (dist > 0.0001) {
          outX = obs.x + (dx / dist) * minDist;
          outZ = obs.z + (dz / dist) * minDist;
        } else {
          outZ = obs.z + minDist;
        }
      }
    }
  }
  return { x: outX, z: outZ, collided };
}

/** Gentle water buoyancy, arm balance lift, and wading speed reduction when inside water. */
export function computeWadingPoseAdjustments(
  terrain: StageTerrainResolution,
  timeSec: number,
  seed = 0
): WadingPoseAdjustment {
  if (!terrain.wading) {
    return { bobY: 0, armLift: 0, speedMultiplier: 1 };
  }
  const depthNorm = clamp(terrain.sinkDepth / 0.45, 0, 1);
  return {
    bobY: Math.sin(timeSec * 2.4 + seed * 5.2) * (0.018 + depthNorm * 0.022),
    armLift: 0.25 + depthNorm * 0.52,
    speedMultiplier: 1 - depthNorm * 0.32,
  };
}

export interface StageShopTarget {
  id: string;
  propType: string;
  labelKm: string;
  isOpen: boolean;
  doorOutsideX: number;
  doorOutsideZ: number;
  counterX: number;
  counterZ: number;
  counterFaceYaw: number;
}

function makeStageShopTarget(
  id: string,
  propType: string,
  labelKm: string,
  cx: number,
  cz: number,
  rotY: number,
  halfZ: number
): StageShopTarget {
  // Local +Z faces outward toward the plaza street from each shop's center
  const fx = Math.sin(rotY);
  const fz = Math.cos(rotY);
  const counterDist = halfZ + 0.72;
  const outsideDist = halfZ + 1.38;
  return {
    id,
    propType,
    labelKm,
    isOpen: true,
    counterX: cx + fx * counterDist,
    counterZ: cz + fz * counterDist,
    doorOutsideX: cx + fx * outsideDist,
    doorOutsideZ: cz + fz * outsideDist,
    counterFaceYaw: Math.atan2(-fx, -fz),
  };
}

const STAGE_SHOPS: Partial<Record<Story3DBackgroundId, readonly StageShopTarget[]>> = {
  khmer_market_street: [
    makeStageShopTarget("km_cafe", "shop_cafe", "ហាងកាហ្វេខ្មែរ", -4.95, -4.35, 0.58, 1.25),
    makeStageShopTarget("km_rice", "shop_rice", "ហាងបាយខ្មែរ", 4.95, -4.35, -0.58, 1.25),
    makeStageShopTarget("km_stall_l", "shop_khmer_stall", "តូបផ្សារខ្មែរ", -7.35, -0.95, 1.06, 0.8),
    makeStageShopTarget("km_stall_fl", "shop_khmer_stall", "តូបផ្សារខ្មែរ", -5.45, 1.65, 1.24, 0.8),
    makeStageShopTarget("km_stall_r", "shop_khmer_stall", "តូបផ្សារខ្មែរ", 7.35, -0.95, -1.06, 0.8),
    makeStageShopTarget("km_stall_fr", "shop_khmer_stall", "តូបផ្សារខ្មែរ", 5.45, 1.65, -1.24, 0.8),
  ],
  chinese_market_street: [
    makeStageShopTarget("cm_cafe", "shop_cafe", "ហាងកាហ្វេចិន", -5.05, -3.55, 0.58, 1.25),
    makeStageShopTarget("cm_rice", "shop_ramen", "ហាងបាយចិន", 5.05, -3.55, -0.58, 1.25),
    makeStageShopTarget("cm_stall_l", "shop_khmer_stall", "តូបផ្សារចិន", -6.1, 0.45, 1.05, 0.8),
    makeStageShopTarget("cm_stall_bl", "shop_khmer_stall", "តូបផ្សារចិន", -7.25, -4.95, 0.45, 0.8),
    makeStageShopTarget("cm_stall_r", "shop_khmer_stall", "តូបផ្សារចិន", 6.1, 0.45, -1.05, 0.8),
    makeStageShopTarget("cm_stall_br", "shop_khmer_stall", "តូបផ្សារចិន", 7.25, -4.95, -0.45, 0.8),
  ],
  korean_market_street: [
    makeStageShopTarget("krm_cafe", "shop_cafe", "ហាងកាហ្វេកូរ៉េ", -4.95, -4.35, 0.58, 1.25),
    makeStageShopTarget("krm_rice", "shop_ramen", "ហាងបាយកូរ៉េ", 4.95, -4.35, -0.58, 1.25),
    makeStageShopTarget("krm_stall_l", "shop_khmer_stall", "តូបផ្សារកូរ៉េ", -7.35, -0.95, 1.06, 0.8),
    makeStageShopTarget("krm_stall_fl", "shop_khmer_stall", "តូបផ្សារកូរ៉េ", -5.45, 1.65, 1.24, 0.8),
    makeStageShopTarget("krm_stall_r", "shop_khmer_stall", "តូបផ្សារកូរ៉េ", 7.35, -0.95, -1.06, 0.8),
    makeStageShopTarget("krm_stall_fr", "shop_khmer_stall", "តូបផ្សារកូរ៉េ", 5.45, 1.65, -1.24, 0.8),
  ],
  european_market_street: [
    makeStageShopTarget("em_cafe", "shop_cafe", "ហាងកាហ្វេអ៊ឺរ៉ុប", -4.95, -4.35, 0.58, 1.25),
    makeStageShopTarget("em_bistro", "shop_bistro", "ហាងបាយអ៊ឺរ៉ុប", 4.95, -4.35, -0.58, 1.25),
    makeStageShopTarget("em_stall_l", "shop_bakery", "តូបផ្សារអ៊ឺរ៉ុប", -7.35, -0.95, 1.06, 0.8),
    makeStageShopTarget("em_stall_fl", "shop_bakery", "តូបផ្សារអ៊ឺរ៉ុប", -5.45, 1.65, 1.24, 0.8),
    makeStageShopTarget("em_stall_r", "shop_bakery", "តូបផ្សារអ៊ឺរ៉ុប", 7.35, -0.95, -1.06, 0.8),
    makeStageShopTarget("em_stall_fr", "shop_bakery", "តូបផ្សារអ៊ឺរ៉ុប", 5.45, 1.65, -1.24, 0.8),
  ],
  asian_market_street: [
    makeStageShopTarget("am_cafe", "shop_cafe", "ហាងកាហ្វេអាស៊ី", -4.95, -4.35, 0.58, 1.25),
    makeStageShopTarget("am_rice", "shop_ramen", "ហាងបាយអាស៊ី", 4.95, -4.35, -0.58, 1.25),
    makeStageShopTarget("am_stall_l", "shop_khmer_stall", "តូបផ្សារអាស៊ី", -7.35, -0.95, 1.06, 0.8),
    makeStageShopTarget("am_stall_fl", "shop_khmer_stall", "តូបផ្សារអាស៊ី", -5.45, 1.65, 1.24, 0.8),
    makeStageShopTarget("am_stall_r", "shop_khmer_stall", "តូបផ្សារអាស៊ី", 7.35, -0.95, -1.06, 0.8),
    makeStageShopTarget("am_stall_fr", "shop_khmer_stall", "តូបផ្សារអាស៊ី", 5.45, 1.65, -1.24, 0.8),
  ],
  highrise_market_street: [
    makeStageShopTarget("hm_cafe", "shop_cafe", "ហាងកាហ្វេក្រុង", -4.95, -4.35, 0.58, 1.25),
    makeStageShopTarget("hm_rice", "shop_rice", "ហាងបាយក្រុង", 4.95, -4.35, -0.58, 1.25),
    makeStageShopTarget("hm_stall_l", "shop_bakery", "ស្តង់ផ្សារក្រុង", -7.35, -0.95, 1.06, 0.8),
    makeStageShopTarget("hm_stall_fl", "shop_bakery", "ស្តង់ផ្សារក្រុង", -5.45, 1.65, 1.24, 0.8),
    makeStageShopTarget("hm_stall_r", "shop_bakery", "ស្តង់ផ្សារក្រុង", 7.35, -0.95, -1.06, 0.8),
    makeStageShopTarget("hm_stall_fr", "shop_bakery", "ស្តង់ផ្សារក្រុង", 5.45, 1.65, -1.24, 0.8),
  ],
};

/** Returns built-in interactive shops/food stalls for market street stages. */
export function getStageShopTargets(backgroundId: Story3DBackgroundId): readonly StageShopTarget[] {
  return STAGE_SHOPS[backgroundId] ?? [];
}

