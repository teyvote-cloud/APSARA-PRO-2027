export type PetRoamMode = "wander" | "idle" | "greet" | "follow" | "return_home";

export interface PetRoamSpec {
  /** Max world-space radius (meters) from home pad that the animal roams around the house yard. 0 = bowl habitat only. */
  roamRadius: number;
  /** Calm yard walking speed (m/s). */
  walkSpeed: number;
  /** Excited trot/follow speed when greeting or following its owner (m/s). */
  followSpeed: number;
  /** Distance (m) at which the pet recognizes a human / owner and reacts. */
  recognizeDist: number;
  /** Comfortable greeting distance (m) from the human so pets don't overlap inside feet. */
  greetDist: number;
  /** Max distance (m) a recognized owner can walk away before the pet happily follows. */
  followMaxDist: number;
  /** Collision radius (m) of the pet body for obstacle push-out. */
  bodyRadius: number;
  /** Whether this animal stays inside its glass bowl/habitat (goldfish). */
  stationary?: boolean;
  /** Whether this animal takes flight above the yard (macaw parrot). */
  canFly?: boolean;
  /** Cruise height offset (m) above perch when flying. */
  flyHeight?: number;
  /** Cute authentic Khmer greeting lines shown when the pet recognizes a person/owner. */
  greetLinesKm: readonly string[];
  /** Optional Khmer label while roaming freely around the yard. */
  roamLabelKm: string;
}

export interface PetRoamHumanSnapshot {
  id: string;
  x: number;
  z: number;
  radius: number;
}

export interface PetRoamObstacle {
  x: number;
  z: number;
  radius: number;
  halfWidthX?: number;
  halfDepthZ?: number;
  rotationRad?: number;
}

export interface PetRoamRuntime {
  propId: string;
  propType: string;
  homeX: number;
  homeZ: number;
  x: number;
  z: number;
  yaw: number;
  /** Vertical flight offset (m) for flying pets like the macaw parrot. 0 = on ground / perch. */
  flyY: number;
  targetX: number;
  targetZ: number;
  mode: PetRoamMode;
  modeTimerSec: number;
  modeDurationSec: number;
  ownerActorId: string | null;
  greetedOwnerId: string | null;
  /** Last owner position when greeting began (lets pet resume roaming if owner stands still). */
  greetOwnerX: number;
  greetOwnerZ: number;
  /** Wall-time (seconds) after which the pet will happily greet a nearby human again. */
  greetCooldownUntilSec: number;
  /** Normalized movement speed (0 = resting, ~1 = walking, ~1.5-2.0 = trotting/excited). */
  speedRatio: number;
  /** Actual horizontal speed (m/s) moved this frame. */
  moveSpeed: number;
  /** True while actively greeting or reacting happily to a recognized human/owner. */
  isGreeting: boolean;
  /** Target world-space yaw (radians) to face nearby human for stationary pets (goldfish). */
  lookAtWorldYaw: number | null;
  /** Active Khmer greeting line (non-null while greeting banner window is active). */
  greetLineKm: string | null;
  /** Wall-time (seconds) until which the greeting badge stays visible. */
  greetBannerUntilSec: number;
  /** Last wall-time (seconds) when a greeting line was triggered (prevents spam). */
  lastGreetAtSec: number;
  /** Lightweight deterministic PRNG state. */
  rngState: number;
}

export interface PetLocalOffset {
  localX: number;
  localZ: number;
  localYaw: number;
}

export interface StepPetRoamParams {
  dt: number;
  wallTimeSec: number;
  homeX: number;
  homeZ: number;
  autoActive: boolean;
  isDragging?: boolean;
  humans: readonly PetRoamHumanSnapshot[];
  obstacles?: readonly PetRoamObstacle[];
  /** Optional full yard bounds clamped relative to stage world space. */
  yardBounds?: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  };
}

export interface StepPetRoamResult {
  justGreetedOwner: boolean;
  greetLineKm: string | null;
}

export const PET_ROAM_SPECS: Record<string, PetRoamSpec> = {
  pet_dog_golden: {
    roamRadius: 14.0,
    walkSpeed: 1.72,
    followSpeed: 2.55,
    recognizeDist: 7.5,
    greetDist: 1.35,
    followMaxDist: 9.5,
    bodyRadius: 0.42,
    roamLabelKm: "ឆ្កែមាសដើរលេង",
    greetLinesKm: ["វូស! ស្គាល់ម្ចាស់ហើយ!", "រត់មកស្វាគមន៍ម្ចាស់!", "សប្បាយចិត្តណាស់!"],
  },
  pet_dog_puppy: {
    roamRadius: 13.0,
    walkSpeed: 1.62,
    followSpeed: 2.45,
    recognizeDist: 6.8,
    greetDist: 1.15,
    followMaxDist: 8.6,
    bodyRadius: 0.3,
    roamLabelKm: "កូនឆ្កែរត់លេង",
    greetLinesKm: ["អ៊ូហ្វ! ម្ចាស់មកហើយ!", "ចង់លេងជាមួយម្ចាស់!", "រត់មករកមនុស្ស!"],
  },
  pet_cat_orange: {
    roamRadius: 12.8,
    walkSpeed: 1.38,
    followSpeed: 2.02,
    recognizeDist: 5.8,
    greetDist: 1.18,
    followMaxDist: 7.4,
    bodyRadius: 0.28,
    roamLabelKm: "ឆ្មាទឹកក្រូចដើរលេង",
    greetLinesKm: ["ម៉ែវ! ស្គាល់ម្ចាស់ហើយ!", "មករកអង្អែលក្បាល!", "ម៉ែវៗ សួស្តីម្ចាស់!"],
  },
  pet_cat_white_kitten: {
    roamRadius: 12.2,
    walkSpeed: 1.32,
    followSpeed: 1.94,
    recognizeDist: 5.4,
    greetDist: 1.08,
    followMaxDist: 7.0,
    bodyRadius: 0.24,
    roamLabelKm: "កូនឆ្មាសដើរលេង",
    greetLinesKm: ["ម៉ែវ! ស្គាល់មនុស្សហើយ!", "ចង់ឱ្យម្ចាស់បី!", "រត់មកជិតម្ចាស់!"],
  },
  pet_rabbit_floppy: {
    roamRadius: 12.4,
    walkSpeed: 1.48,
    followSpeed: 2.15,
    recognizeDist: 5.2,
    greetDist: 1.12,
    followMaxDist: 6.8,
    bodyRadius: 0.24,
    roamLabelKm: "ទន្សាយលោតលេង",
    greetLinesKm: ["លោតមកស្វាគមន៍ម្ចាស់!", "ស្គាល់អ្នកចិញ្ចឹមហើយ!", "ចង់ស៊ីការ៉ុត!"],
  },
  pet_chicken_rooster: {
    roamRadius: 13.2,
    walkSpeed: 1.34,
    followSpeed: 1.92,
    recognizeDist: 5.6,
    greetDist: 1.25,
    followMaxDist: 7.0,
    bodyRadius: 0.28,
    roamLabelKm: "មាន់ឈ្មោលដើររកស៊ី",
    greetLinesKm: ["កូកូរីក! ស្គាល់ម្ចាស់ហើយ!", "សួស្តីម្ចាស់ផ្ទះ!", "រត់មករកស្រូវ!"],
  },
  pet_hen_chicks: {
    roamRadius: 12.8,
    walkSpeed: 1.22,
    followSpeed: 1.76,
    recognizeDist: 5.4,
    greetDist: 1.32,
    followMaxDist: 6.8,
    bodyRadius: 0.34,
    roamLabelKm: "មេមាន់នាំកូនដើរ",
    greetLinesKm: ["កុកៗ ស្គាល់ម្ចាស់ហើយ!", "នាំកូនមករកមនុស្ស!", "រកចំណីជាមួយកូន!"],
  },
  pet_duck_family: {
    roamRadius: 12.6,
    walkSpeed: 1.16,
    followSpeed: 1.68,
    recognizeDist: 5.4,
    greetDist: 1.3,
    followMaxDist: 6.6,
    bodyRadius: 0.34,
    roamLabelKm: "ទានិងកូនដើរលេង",
    greetLinesKm: ["ក្វាកៗ ស្គាល់ម្ចាស់ហើយ!", "ហែលមកស្វាគមន៍ម្ចាស់!", "ដើរតាមម្ចាស់!"],
  },
  pet_pig_pink: {
    roamRadius: 12.6,
    walkSpeed: 1.26,
    followSpeed: 1.82,
    recognizeDist: 5.8,
    greetDist: 1.32,
    followMaxDist: 7.2,
    bodyRadius: 0.4,
    roamLabelKm: "ជ្រូកផ្កាឈូកដើរលេង",
    greetLinesKm: ["អ៊ូតៗ ស្គាល់ម្ចាស់ហើយ!", "មករកបបរពីម្ចាស់!", "សប្បាយចិត្តណាស់!"],
  },
  pet_cow_khmer: {
    roamRadius: 14.5,
    walkSpeed: 1.12,
    followSpeed: 1.58,
    recognizeDist: 6.8,
    greetDist: 1.75,
    followMaxDist: 8.6,
    bodyRadius: 0.62,
    roamLabelKm: "គោខ្មែរដើរស៊ីស្មៅ",
    greetLinesKm: ["ម៉ូ! ស្គាល់ម្ចាស់ហើយ!", "ដើរមករកម្ចាស់!", "ស្ងប់ស្ងាត់សប្បាយចិត្ត!"],
  },
  pet_buffalo_water: {
    roamRadius: 14.8,
    walkSpeed: 1.04,
    followSpeed: 1.48,
    recognizeDist: 6.8,
    greetDist: 1.85,
    followMaxDist: 8.6,
    bodyRadius: 0.68,
    roamLabelKm: "ក្របីដើរលេងទីធ្លា",
    greetLinesKm: ["អ៊ឺ! ស្គាល់ម្ចាស់ហើយ!", "ងាកមកស្វាគមន៍ម្ចាស់!", "សត្វស្មោះត្រង់នឹងម្ចាស់!"],
  },
  pet_goat_white: {
    roamRadius: 13.8,
    walkSpeed: 1.44,
    followSpeed: 2.1,
    recognizeDist: 6.2,
    greetDist: 1.32,
    followMaxDist: 8.0,
    bodyRadius: 0.36,
    roamLabelKm: "ពពែសដើរលេង",
    greetLinesKm: ["បែ! ស្គាល់ម្ចាស់ហើយ!", "រត់មករកមនុស្ស!", "ចង់ស៊ីស្លឹកឈើ!"],
  },
  pet_sheep_fluffy: {
    roamRadius: 13.6,
    walkSpeed: 1.3,
    followSpeed: 1.9,
    recognizeDist: 6.0,
    greetDist: 1.35,
    followMaxDist: 7.8,
    bodyRadius: 0.4,
    roamLabelKm: "ចៀមដើរលេងទីធ្លា",
    greetLinesKm: ["ម៉ែ! ស្គាល់ម្ចាស់ហើយ!", "ដើរតាមម្ចាស់!", "កក់ក្តៅសប្បាយចិត្ត!"],
  },
  pet_horse_pony: {
    roamRadius: 15.5,
    walkSpeed: 1.78,
    followSpeed: 2.68,
    recognizeDist: 7.6,
    greetDist: 1.65,
    followMaxDist: 10.2,
    bodyRadius: 0.56,
    roamLabelKm: "សេះតូចរត់លេងទីធ្លា",
    greetLinesKm: ["ហ៊ី! ស្គាល់ម្ចាស់ហើយ!", "រត់មកស្វាគមន៍ម្ចាស់!", "រួចរាល់លេងជាមួយម្ចាស់!"],
  },
  pet_parrot_macaw: {
    roamRadius: 14.0,
    walkSpeed: 2.25,
    followSpeed: 3.1,
    recognizeDist: 6.4,
    greetDist: 1.65,
    followMaxDist: 8.8,
    bodyRadius: 0.28,
    canFly: true,
    flyHeight: 1.55,
    roamLabelKm: "សេកហោះលេងពេញទីធ្លា",
    greetLinesKm: ["សួស្តីម្ចាស់!", "ស្គាល់ម្ចាស់ហើយ!", "ល្អណាស់! សួស្តី!"],
  },
  pet_goldfish_bowl: {
    roamRadius: 0,
    walkSpeed: 0,
    followSpeed: 0,
    recognizeDist: 4.6,
    greetDist: 1.0,
    followMaxDist: 0,
    bodyRadius: 0.28,
    stationary: true,
    roamLabelKm: "ត្រីមាសហែលក្នុងកែវ",
    greetLinesKm: ["ហែលមកមើលម្ចាស់!", "ស្គាល់អ្នកចិញ្ចឹម!", "រីករាយឃើញម្ចាស់!"],
  },
};

const DEFAULT_PET_ROAM_SPEC: PetRoamSpec = {
  roamRadius: 13.5,
  walkSpeed: 1.38,
  followSpeed: 2.05,
  recognizeDist: 6.2,
  greetDist: 1.3,
  followMaxDist: 8.0,
  bodyRadius: 0.42,
  roamLabelKm: "សត្វដើរលេងទីធ្លា",
  greetLinesKm: ["ស្គាល់ម្ចាស់ហើយ!", "រត់មកស្វាគមន៍ម្ចាស់!"],
};

export function getPetRoamSpec(propType: string): PetRoamSpec {
  return PET_ROAM_SPECS[propType] ?? DEFAULT_PET_ROAM_SPEC;
}

export function isStationaryPetPropType(propType: string): boolean {
  return Boolean(getPetRoamSpec(propType).stationary);
}

function hashSeed(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 123456789;
}

function nextRand(rt: PetRoamRuntime): number {
  let x = rt.rngState >>> 0;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  rt.rngState = x >>> 0;
  return (rt.rngState & 0x0fffffff) / 0x10000000;
}

function wrapAngleRad(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function turnToward(current: number, target: number, maxStep: number): number {
  const diff = wrapAngleRad(target - current);
  if (Math.abs(diff) <= maxStep) return target;
  return current + Math.sign(diff) * maxStep;
}

function pickLine(rt: PetRoamRuntime, lines: readonly string[]): string {
  if (lines.length === 0) return "ស្គាល់ម្ចាស់ហើយ!";
  return lines[Math.floor(nextRand(rt) * lines.length) % lines.length];
}

function pushOutOfObstacles(
  x: number,
  z: number,
  bodyRadius: number,
  obstacles: readonly PetRoamObstacle[]
): { x: number; z: number } {
  let outX = x;
  let outZ = z;
  for (let i = 0; i < obstacles.length; i += 1) {
    const obs = obstacles[i];
    if (obs.halfWidthX !== undefined && obs.halfDepthZ !== undefined) {
      const rot = obs.rotationRad ?? 0;
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);
      const dx = outX - obs.x;
      const dz = outZ - obs.z;
      const lx = dx * cosR - dz * sinR;
      const lz = dx * sinR + dz * cosR;
      const padX = obs.halfWidthX + bodyRadius + 0.12;
      const padZ = obs.halfDepthZ + bodyRadius + 0.12;
      if (Math.abs(lx) < padX && Math.abs(lz) < padZ) {
        const pushX = padX - Math.abs(lx);
        const pushZ = padZ - Math.abs(lz);
        let nlx = lx;
        let nlz = lz;
        if (pushX < pushZ) {
          nlx = lx >= 0 ? padX : -padX;
        } else {
          nlz = lz >= 0 ? padZ : -padZ;
        }
        outX = obs.x + nlx * cosR + nlz * sinR;
        outZ = obs.z - nlx * sinR + nlz * cosR;
      }
      continue;
    }

    const dx = outX - obs.x;
    const dz = outZ - obs.z;
    const minDist = obs.radius + bodyRadius + 0.12;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDist * minDist) {
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        const scale = minDist / dist;
        outX = obs.x + dx * scale;
        outZ = obs.z + dz * scale;
      } else {
        outX = obs.x + minDist;
      }
    }
  }
  return { x: outX, z: outZ };
}

function clampToYard(
  x: number,
  z: number,
  homeX: number,
  homeZ: number,
  roamRadius: number,
  yardBounds?: StepPetRoamParams["yardBounds"]
): { x: number; z: number } {
  let outX = x;
  let outZ = z;
  if (yardBounds) {
    // Allow animals to roam across the ENTIRE yard bounds freely!
    if (outX < yardBounds.minX) outX = yardBounds.minX;
    if (outX > yardBounds.maxX) outX = yardBounds.maxX;
    if (outZ < yardBounds.minZ) outZ = yardBounds.minZ;
    if (outZ > yardBounds.maxZ) outZ = yardBounds.maxZ;
  } else {
    const dx = outX - homeX;
    const dz = outZ - homeZ;
    const d = Math.hypot(dx, dz);
    if (d > roamRadius && d > 0.0001) {
      outX = homeX + (dx / d) * roamRadius;
      outZ = homeZ + (dz / d) * roamRadius;
    }
  }
  return { x: outX, z: outZ };
}

function pickWanderTarget(
  rt: PetRoamRuntime,
  spec: PetRoamSpec,
  obstacles: readonly PetRoamObstacle[],
  yardBounds?: StepPetRoamParams["yardBounds"]
): void {
  // Choose waypoints across the entire yard, strongly favoring far/opposite areas so animals walk back & forth everywhere!
  for (let attempt = 0; attempt < 10; attempt += 1) {
    let rawX: number;
    let rawZ: number;
    if (yardBounds) {
      const spanX = Math.max(4, yardBounds.maxX - yardBounds.minX);
      const spanZ = Math.max(4, yardBounds.maxZ - yardBounds.minZ);
      const padX = Math.min(1.2, spanX * 0.08);
      const padZ = Math.min(1.2, spanZ * 0.08);
      if (attempt < 5 && nextRand(rt) < 0.72) {
        // Flip to the opposite half/side of the yard for lively back-and-forth crisscrossing
        const midX = (yardBounds.minX + yardBounds.maxX) * 0.5;
        const midZ = (yardBounds.minZ + yardBounds.maxZ) * 0.5;
        const sideX = rt.x >= midX ? -1 : 1;
        const sideZ = nextRand(rt) < 0.5 ? -1 : 1;
        rawX = midX + sideX * (0.15 + nextRand(rt) * 0.85) * (spanX * 0.5 - padX);
        rawZ = midZ + sideZ * (0.1 + nextRand(rt) * 0.9) * (spanZ * 0.5 - padZ);
      } else {
        rawX = yardBounds.minX + padX + nextRand(rt) * (spanX - padX * 2);
        rawZ = yardBounds.minZ + padZ + nextRand(rt) * (spanZ - padZ * 2);
      }
    } else {
      const ang = nextRand(rt) * Math.PI * 2;
      const rad = (0.42 + nextRand(rt) * 0.56) * spec.roamRadius;
      rawX = rt.homeX + Math.cos(ang) * rad;
      rawZ = rt.homeZ + Math.sin(ang) * rad;
    }

    const clamped = clampToYard(rawX, rawZ, rt.homeX, rt.homeZ, spec.roamRadius, yardBounds);
    const clear = spec.canFly
      ? clamped
      : pushOutOfObstacles(clamped.x, clamped.z, spec.bodyRadius, obstacles);
    const distFromCurr = Math.hypot(clear.x - rt.x, clear.z - rt.z);
    if (distFromCurr >= 3.2 || attempt === 9) {
      rt.targetX = clear.x;
      rt.targetZ = clear.z;
      return;
    }
  }
}

export function createPetRoamRuntime(
  propId: string,
  propType: string,
  homeX: number,
  homeZ: number,
  initialYawRad = 0
): PetRoamRuntime {
  const rt: PetRoamRuntime = {
    propId,
    propType,
    homeX,
    homeZ,
    x: homeX,
    z: homeZ,
    yaw: initialYawRad,
    flyY: 0,
    targetX: homeX,
    targetZ: homeZ,
    mode: isStationaryPetPropType(propType) ? "idle" : "wander",
    modeTimerSec: 0,
    modeDurationSec: 5.5,
    ownerActorId: null,
    greetedOwnerId: null,
    greetOwnerX: homeX,
    greetOwnerZ: homeZ,
    greetCooldownUntilSec: 0,
    speedRatio: 0,
    moveSpeed: 0,
    isGreeting: false,
    lookAtWorldYaw: null,
    greetLineKm: null,
    greetBannerUntilSec: 0,
    lastGreetAtSec: -999,
    rngState: hashSeed(`${propId}:${propType}`),
  };
  const spec = getPetRoamSpec(propType);
  if (!spec.stationary) {
    pickWanderTarget(rt, spec, []);
    rt.modeDurationSec = 6.0 + nextRand(rt) * 4.5;
  }
  return rt;
}

export function stepPetRoamRuntime(
  rt: PetRoamRuntime,
  params: StepPetRoamParams
): StepPetRoamResult {
  const spec = getPetRoamSpec(rt.propType);
  const dt = Math.max(0, Math.min(0.1, params.dt));
  const obstacles = params.obstacles ?? [];
  const yardBounds = params.yardBounds;

  // Keep home anchor synced if the user dragged/repositioned the pet prop
  const homeShift = Math.hypot(params.homeX - rt.homeX, params.homeZ - rt.homeZ);
  if (homeShift > 0.001) {
    rt.homeX = params.homeX;
    rt.homeZ = params.homeZ;
    if (params.isDragging || homeShift > 2.2) {
      rt.x = params.homeX;
      rt.z = params.homeZ;
      rt.flyY = 0;
      rt.targetX = params.homeX;
      rt.targetZ = params.homeZ;
    }
  }

  // Expire greeting banner smoothly
  if (rt.greetLineKm && params.wallTimeSec >= rt.greetBannerUntilSec) {
    rt.greetLineKm = null;
  }

  if (params.isDragging) {
    rt.speedRatio = 0;
    rt.moveSpeed = 0;
    rt.isGreeting = false;
    rt.lookAtWorldYaw = null;
    rt.flyY = 0;
    return { justGreetedOwner: false, greetLineKm: null };
  }

  if (!params.autoActive) {
    rt.isGreeting = false;
    rt.lookAtWorldYaw = null;
    if (spec.stationary) {
      rt.x = rt.homeX;
      rt.z = rt.homeZ;
      rt.speedRatio = 0;
      rt.moveSpeed = 0;
      rt.flyY = 0;
      return { justGreetedOwner: false, greetLineKm: null };
    }
    const dxH = rt.homeX - rt.x;
    const dzH = rt.homeZ - rt.z;
    const distH = Math.hypot(dxH, dzH);
    if (distH > 0.08) {
      rt.mode = "return_home";
      const spd = spec.walkSpeed * 1.15;
      const step = Math.min(distH, spd * dt);
      rt.x += (dxH / distH) * step;
      rt.z += (dzH / distH) * step;
      rt.yaw = turnToward(rt.yaw, Math.atan2(dxH, dzH), 4.5 * dt);
      rt.speedRatio = 1.0;
      rt.moveSpeed = spd;
      if (spec.canFly) {
        const targetFly = Math.min(spec.flyHeight ?? 1.4, distH * 0.55);
        rt.flyY += (targetFly - rt.flyY) * Math.min(1, dt * 4.0);
      }
    } else {
      rt.x = rt.homeX;
      rt.z = rt.homeZ;
      rt.flyY = 0;
      rt.mode = "idle";
      rt.speedRatio = 0;
      rt.moveSpeed = 0;
    }
    return { justGreetedOwner: false, greetLineKm: null };
  }

  // Find nearest recognized human / owner (prefer remembered owner if still nearby)
  let recognizedHuman: PetRoamHumanSnapshot | null = null;
  let recognizedDist = Infinity;
  let rememberedOwner: PetRoamHumanSnapshot | null = null;
  let rememberedOwnerDist = Infinity;

  for (let i = 0; i < params.humans.length; i += 1) {
    const h = params.humans[i];
    const dist = Math.hypot(h.x - rt.x, h.z - rt.z);
    if (rt.ownerActorId && h.id === rt.ownerActorId) {
      rememberedOwner = h;
      rememberedOwnerDist = dist;
    }
    if (dist < recognizedDist) {
      recognizedDist = dist;
      recognizedHuman = h;
    }
  }

  const activeOwner =
    rememberedOwner && rememberedOwnerDist <= spec.followMaxDist
      ? rememberedOwner
      : recognizedHuman && recognizedDist <= spec.recognizeDist
        ? recognizedHuman
        : null;
  const activeOwnerDist = activeOwner
    ? activeOwner === rememberedOwner
      ? rememberedOwnerDist
      : recognizedDist
    : Infinity;

  let justGreetedOwner = false;

  // Stationary bowl habitat (goldfish): stay anchored in glass bowl, react excitedly to owner!
  if (spec.stationary) {
    rt.x = rt.homeX;
    rt.z = rt.homeZ;
    rt.flyY = 0;
    rt.speedRatio = 0;
    rt.moveSpeed = 0;
    if (activeOwner && activeOwnerDist <= spec.recognizeDist) {
      const targetYaw = Math.atan2(activeOwner.x - rt.x, activeOwner.z - rt.z);
      rt.lookAtWorldYaw = targetYaw;
      rt.yaw = turnToward(rt.yaw, targetYaw, 4.5 * dt);
      rt.isGreeting = true;
      rt.mode = "greet";
      if (rt.ownerActorId !== activeOwner.id) {
        rt.ownerActorId = activeOwner.id;
      }
      const canTriggerBanner =
        rt.greetedOwnerId !== activeOwner.id || params.wallTimeSec - rt.lastGreetAtSec > 9.5;
      if (canTriggerBanner) {
        rt.greetedOwnerId = activeOwner.id;
        rt.lastGreetAtSec = params.wallTimeSec;
        rt.greetLineKm = pickLine(rt, spec.greetLinesKm);
        rt.greetBannerUntilSec = params.wallTimeSec + 3.0;
        justGreetedOwner = true;
      }
    } else {
      rt.isGreeting = false;
      rt.lookAtWorldYaw = null;
      rt.mode = "idle";
      rt.greetedOwnerId = null;
    }
    return {
      justGreetedOwner,
      greetLineKm: justGreetedOwner ? rt.greetLineKm : null,
    };
  }

  // Free-roaming yard animals (and flying macaw parrot):
  // Walk/fly back & forth across the ENTIRE yard, greet humans warmly, then keep exploring!
  rt.modeTimerSec += dt;

  const canGreetOwnerNow =
    Boolean(activeOwner) &&
    (rt.mode === "greet" ||
      rt.mode === "follow" ||
      params.wallTimeSec >= rt.greetCooldownUntilSec);

  if (activeOwner && canGreetOwnerNow) {
    const ownerChanged = rt.ownerActorId !== activeOwner.id;
    rt.ownerActorId = activeOwner.id;

    const comfortableDist = spec.greetDist + activeOwner.radius * 0.45;
    const ownerMovedSinceGreet = Math.hypot(
      activeOwner.x - rt.greetOwnerX,
      activeOwner.z - rt.greetOwnerZ
    );

    const startNewGreet =
      ownerChanged ||
      (rt.mode !== "greet" && rt.mode !== "follow");

    if (startNewGreet && activeOwnerDist <= spec.recognizeDist) {
      rt.greetedOwnerId = activeOwner.id;
      rt.lastGreetAtSec = params.wallTimeSec;
      rt.greetOwnerX = activeOwner.x;
      rt.greetOwnerZ = activeOwner.z;
      rt.greetLineKm = pickLine(rt, spec.greetLinesKm);
      rt.greetBannerUntilSec = params.wallTimeSec + 2.8;
      rt.mode = "greet";
      rt.modeTimerSec = 0;
      rt.modeDurationSec = 2.9 + nextRand(rt) * 1.1;
      justGreetedOwner = true;
    }

    // After greeting a standing owner for ~3s, run off to explore another side of the yard
    // (prevents animals from freezing forever next to a stationary person!)
    if (rt.mode === "greet" && rt.modeTimerSec >= rt.modeDurationSec && ownerMovedSinceGreet < 0.85) {
      rt.mode = "wander";
      rt.modeTimerSec = 0;
      rt.modeDurationSec = 6.2 + nextRand(rt) * 4.5;
      rt.greetCooldownUntilSec = params.wallTimeSec + 10.0 + nextRand(rt) * 5.0;
      rt.isGreeting = false;
      rt.lookAtWorldYaw = null;
      pickWanderTarget(rt, spec, obstacles, yardBounds);
    } else if (activeOwnerDist > comfortableDist + 0.35) {
      // Trot/fly eagerly toward owner
      rt.mode = ownerMovedSinceGreet >= 0.85 ? "follow" : "greet";
      const angFromOwner = Math.atan2(rt.z - activeOwner.z, rt.x - activeOwner.x);
      const goalRawX = activeOwner.x + Math.cos(angFromOwner) * comfortableDist;
      const goalRawZ = activeOwner.z + Math.sin(angFromOwner) * comfortableDist;
      const goalClamped = clampToYard(
        goalRawX,
        goalRawZ,
        rt.homeX,
        rt.homeZ,
        spec.roamRadius,
        yardBounds
      );
      rt.targetX = goalClamped.x;
      rt.targetZ = goalClamped.z;
      rt.isGreeting = true;
      rt.lookAtWorldYaw = Math.atan2(activeOwner.x - rt.x, activeOwner.z - rt.z);

      const dx = rt.targetX - rt.x;
      const dz = rt.targetZ - rt.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.08) {
        const moveSpd = rt.mode === "greet" ? spec.followSpeed : spec.followSpeed * 0.92;
        const step = Math.min(dist, moveSpd * dt);
        rt.x += (dx / dist) * step;
        rt.z += (dz / dist) * step;
        rt.yaw = turnToward(rt.yaw, Math.atan2(dx, dz), 6.5 * dt);
        rt.speedRatio = moveSpd / Math.max(0.25, spec.walkSpeed);
        rt.moveSpeed = moveSpd;
      } else {
        rt.speedRatio = 0;
        rt.moveSpeed = 0;
      }
      if (spec.canFly) {
        const targetFly = dist > 0.6 ? (spec.flyHeight ?? 1.55) : 0.45;
        rt.flyY += (targetFly - rt.flyY) * Math.min(1, dt * 3.8);
      }
    } else {
      // Close to owner: pause briefly, face them happily with joy hearts, then roam again!
      rt.isGreeting = true;
      rt.speedRatio = 0;
      rt.moveSpeed = 0;
      const faceYaw = Math.atan2(activeOwner.x - rt.x, activeOwner.z - rt.z);
      rt.lookAtWorldYaw = faceYaw;
      rt.yaw = turnToward(rt.yaw, faceYaw, 5.8 * dt);
      if (spec.canFly) {
        const hoverY = 0.55 + Math.sin(params.wallTimeSec * 3.4) * 0.16;
        rt.flyY += (hoverY - rt.flyY) * Math.min(1, dt * 4.2);
      }
    }
  } else {
    // Roam back and forth everywhere across the entire house yard!
    rt.isGreeting = false;
    rt.lookAtWorldYaw = null;
    if (!activeOwner) {
      rt.greetedOwnerId = null;
    }

    if (rt.mode === "greet" || rt.mode === "follow" || rt.mode === "return_home") {
      rt.mode = "wander";
      rt.modeTimerSec = 0;
      rt.modeDurationSec = 6.2 + nextRand(rt) * 4.2;
      pickWanderTarget(rt, spec, obstacles, yardBounds);
    }

    if (rt.mode === "idle") {
      rt.speedRatio = 0;
      rt.moveSpeed = 0;
      if (spec.canFly) {
        const homeDist = Math.hypot(rt.x - rt.homeX, rt.z - rt.homeZ);
        const restY = homeDist < 0.8 ? 0 : (spec.flyHeight ?? 1.55) * 0.85;
        rt.flyY += (restY - rt.flyY) * Math.min(1, dt * 3.2);
      }
      if (rt.modeTimerSec >= rt.modeDurationSec) {
        rt.mode = "wander";
        rt.modeTimerSec = 0;
        rt.modeDurationSec = 6.0 + nextRand(rt) * 4.8;
        pickWanderTarget(rt, spec, obstacles, yardBounds);
      }
    } else {
      const dx = rt.targetX - rt.x;
      const dz = rt.targetZ - rt.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.28 || rt.modeTimerSec >= rt.modeDurationSec) {
        // Keep walking back & forth almost continuously; only occasional brief 0.5-1.0s sniff/peck pause!
        if (nextRand(rt) < 0.1) {
          rt.mode = "idle";
          rt.modeTimerSec = 0;
          rt.modeDurationSec = 0.5 + nextRand(rt) * 0.55;
          rt.speedRatio = 0;
          rt.moveSpeed = 0;
        } else {
          rt.mode = "wander";
          rt.modeTimerSec = 0;
          rt.modeDurationSec = 6.2 + nextRand(rt) * 4.6;
          pickWanderTarget(rt, spec, obstacles, yardBounds);
        }
      } else {
        const step = Math.min(dist, spec.walkSpeed * dt);
        rt.x += (dx / dist) * step;
        rt.z += (dz / dist) * step;
        rt.yaw = turnToward(rt.yaw, Math.atan2(dx, dz), 4.6 * dt);
        rt.speedRatio = 1.0;
        rt.moveSpeed = spec.walkSpeed;
        if (spec.canFly) {
          const cruiseY = (spec.flyHeight ?? 1.55) + Math.sin(params.wallTimeSec * 2.1 + rt.homeX) * 0.26;
          rt.flyY += (cruiseY - rt.flyY) * Math.min(1, dt * 3.0);
        }
      }
    }
  }

  // Final safety pass: keep living animal clear of solid houses/obstacles & within full yard bounds
  const clamped = clampToYard(rt.x, rt.z, rt.homeX, rt.homeZ, spec.roamRadius, yardBounds);
  const clear = spec.canFly
    ? clamped
    : pushOutOfObstacles(clamped.x, clamped.z, spec.bodyRadius, obstacles);
  rt.x = clear.x;
  rt.z = clear.z;

  return {
    justGreetedOwner,
    greetLineKm: justGreetedOwner ? rt.greetLineKm : null,
  };
}

/**
 * Converts a world-space pet position and yaw into root-local coordinates so that
 * base pads, cushions, food bowls, puddles, perches, and troughs stay anchored at (homeX, homeZ)
 * while only the living animal rig (`petBody`, `petBabies`, `petJoyHearts`) roams/flies.
 */
export function worldToPropLocalOffset(
  worldX: number,
  worldZ: number,
  worldYawRad: number,
  homeX: number,
  homeZ: number,
  propRotRad: number,
  propScale: number,
  propScaleX = 1
): PetLocalOffset {
  const safeScale = Math.max(0.05, propScale);
  const safeScaleX = Math.max(0.05, propScaleX);
  const dx = worldX - homeX;
  const dz = worldZ - homeZ;
  const cosR = Math.cos(-propRotRad);
  const sinR = Math.sin(-propRotRad);
  const localX = (dx * cosR + dz * sinR) / (safeScale * safeScaleX);
  const localZ = (-dx * sinR + dz * cosR) / safeScale;
  const localYaw = wrapAngleRad(worldYawRad - propRotRad);
  return { localX, localZ, localYaw };
}
