import { STAGE_DRAG_BOUNDS } from "./story3dStageDrag.ts";

export type Story3DNavMode = "off" | "forward" | "backward" | "patrol";

export type Story3DNavAvoidSide = "auto" | "left" | "right";

export type Story3DNavTurnStyle = "turn_around" | "loop_360" | "reverse";

export interface Story3DActorNavigation {
  mode: Story3DNavMode;
  /** How the actor returns or completes a cycle (180°/360° turn, 360° loop, or straight reverse) */
  turnStyle: Story3DNavTurnStyle;
  /** Speed in world units (meters) per second */
  speed: number;
  /** Patrol / travel distance in world units before turning back */
  distance: number;
  /** Automatically steer around actors/cars/props detected ahead */
  avoidObstacles: boolean;
  /** Preferred side when steering around an obstacle */
  avoidSide: Story3DNavAvoidSide;
  /** Forward detection margin in world units */
  avoidDistance: number;
  /** Roam across the full visible 3D stage (23m × 17m) instead of confining to the inner drag box */
  fullStage: boolean;
}

export interface Story3DNavObstacle {
  id: string;
  x: number;
  z: number;
  radius: number;
  labelKm?: string;
}

export interface Story3DNavRuntime {
  x: number;
  z: number;
  yaw: number;
  /** Smooth baseline heading (rotates 180°/360° on turn_around or follows tangent on loop_360) */
  baseYaw: number;
  /** Target baseline heading when executing a smooth 180°/360° turn */
  targetBaseYaw: number;
  /** True while actively rotating around to face the new leg */
  turning: boolean;
  /** Current phase angle (radians) for loop_360 mode */
  loopAngle: number;
  /** Current direction along base heading (+1 outbound, -1 return/backward) */
  moveDir: 1 | -1;
  /** Signed displacement along the lane from origin */
  laneOffset: number;
  /** Smoothed steering offset in radians */
  steerYawOffset: number;
  /** Smoothed lateral detour speed sign (-1 left .. +1 right) */
  avoidBias: number;
  /** Hysteresis lock so actor consistently finishes passing on the same side */
  lockedSide: -1 | 1 | 0;
  /** Whether an obstacle is currently triggering avoidance */
  avoiding: boolean;
  /** Khmer label of the nearest obstacle being steered around (if named) */
  avoidingObstacleLabelKm: string | null;
  /** Nearest obstacle distance inside forward sensor cone */
  nearestObstacleDist: number;
  /** Cumulative distance traveled (drives wheel spin & walk gait) */
  traveledAccum: number;
  /** Signed travel velocity along lane (+outbound, -return/backward) */
  signedSpeed: number;
  /** Velocity projected onto the actor's facing direction (+forward, -reversing) */
  facingSpeed: number;
  /** Last authored origin to detect drag/slider repositioning */
  originX: number;
  originZ: number;
  originYaw: number;
  lastMode: Story3DNavMode;
  lastTurnStyle: Story3DNavTurnStyle;
}

export interface Story3DNavStepResult {
  x: number;
  z: number;
  yaw: number;
  headingDeg: number;
  moveDir: 1 | -1;
  signedSpeed: number;
  facingSpeed: number;
  turning: boolean;
  steerAngle: number;
  avoiding: boolean;
  avoidingObstacleLabelKm: string | null;
  nearestObstacleDist: number;
  traveledAccum: number;
}

export const STORY3D_NAV_MODES: readonly Story3DNavMode[] = [
  "off",
  "forward",
  "backward",
  "patrol",
] as const;

export const STORY3D_NAV_AVOID_SIDES: readonly Story3DNavAvoidSide[] = [
  "auto",
  "left",
  "right",
] as const;

export const STORY3D_NAV_TURN_STYLES: readonly Story3DNavTurnStyle[] = [
  "turn_around",
  "loop_360",
  "reverse",
] as const;

/** Full-screen walkable/drivable stage bounds fitting inside the 15m-radius circular floor */
export const STORY3D_FULL_STAGE_BOUNDS = {
  minX: -11.5,
  maxX: 11.5,
  minZ: -8.5,
  maxZ: 8.5,
} as const;

export const STORY3D_NAV_LIMITS = {
  minSpeed: 0.2,
  maxSpeed: 2.4,
  minDistance: 0.6,
  maxDistance: 18.0,
  minAvoidDistance: 0.4,
  maxAvoidDistance: 2.2,
} as const;

export const DEFAULT_STORY3D_ACTOR_NAVIGATION: Readonly<Story3DActorNavigation> = {
  mode: "off",
  turnStyle: "turn_around",
  speed: 0.85,
  distance: 6.0,
  avoidObstacles: true,
  avoidSide: "auto",
  avoidDistance: 0.95,
  fullStage: true,
};

export function createDefaultNavigationForKind(isVehicle: boolean): Story3DActorNavigation {
  return {
    ...DEFAULT_STORY3D_ACTOR_NAVIGATION,
    speed: isVehicle ? 1.35 : 0.85,
    distance: isVehicle ? 9.0 : 5.6,
    avoidDistance: isVehicle ? 1.15 : 0.9,
    fullStage: true,
  };
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

function wrapAngleRad(a: number): number {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

export function normalizeHeadingDeg(yawRad: number): number {
  const deg = (yawRad * 180) / Math.PI;
  return ((deg % 360) + 360) % 360;
}

function stepAngleTowards(current: number, target: number, maxStep: number): number {
  const diff = wrapAngleRad(target - current);
  if (Math.abs(diff) <= maxStep) return wrapAngleRad(target);
  return wrapAngleRad(current + Math.sign(diff) * maxStep);
}

export function normalizeActorNavigation(
  raw?: Partial<Story3DActorNavigation> | null
): Story3DActorNavigation {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_STORY3D_ACTOR_NAVIGATION };
  }
  const mode: Story3DNavMode =
    raw.mode === "forward" ||
    raw.mode === "backward" ||
    raw.mode === "patrol" ||
    raw.mode === "off"
      ? raw.mode
      : "off";

  const turnStyle: Story3DNavTurnStyle =
    raw.turnStyle === "turn_around" ||
    raw.turnStyle === "loop_360" ||
    raw.turnStyle === "reverse"
      ? raw.turnStyle
      : DEFAULT_STORY3D_ACTOR_NAVIGATION.turnStyle;

  const avoidSide: Story3DNavAvoidSide =
    raw.avoidSide === "left" || raw.avoidSide === "right" || raw.avoidSide === "auto"
      ? raw.avoidSide
      : "auto";

  return {
    mode,
    turnStyle,
    speed: clamp(
      raw.speed ?? DEFAULT_STORY3D_ACTOR_NAVIGATION.speed,
      STORY3D_NAV_LIMITS.minSpeed,
      STORY3D_NAV_LIMITS.maxSpeed
    ),
    distance: clamp(
      raw.distance ?? DEFAULT_STORY3D_ACTOR_NAVIGATION.distance,
      STORY3D_NAV_LIMITS.minDistance,
      STORY3D_NAV_LIMITS.maxDistance
    ),
    avoidObstacles:
      typeof raw.avoidObstacles === "boolean"
        ? raw.avoidObstacles
        : DEFAULT_STORY3D_ACTOR_NAVIGATION.avoidObstacles,
    avoidSide,
    avoidDistance: clamp(
      raw.avoidDistance ?? DEFAULT_STORY3D_ACTOR_NAVIGATION.avoidDistance,
      STORY3D_NAV_LIMITS.minAvoidDistance,
      STORY3D_NAV_LIMITS.maxAvoidDistance
    ),
    fullStage:
      typeof raw.fullStage === "boolean"
        ? raw.fullStage
        : DEFAULT_STORY3D_ACTOR_NAVIGATION.fullStage,
  };
}

export function isActorNavigationActive(nav?: Partial<Story3DActorNavigation> | null): boolean {
  return Boolean(nav && nav.mode && nav.mode !== "off");
}

export function computeActorCollisionRadius(
  kind: "doll" | "wildlife" | "vehicle",
  scale: number
): number {
  const safeScale = clamp(scale, 0.5, 2.0);
  if (kind === "vehicle") return 0.58 * safeScale;
  if (kind === "wildlife") return 0.52 * safeScale;
  return 0.34 * safeScale;
}

export function createActorNavRuntime(
  originX: number,
  originZ: number,
  originYaw: number,
  nav: Story3DActorNavigation
): Story3DNavRuntime {
  const safeYaw = wrapAngleRad(originYaw);
  return {
    x: originX,
    z: originZ,
    yaw: safeYaw,
    baseYaw: safeYaw,
    targetBaseYaw: safeYaw,
    turning: false,
    loopAngle: 0,
    moveDir: nav.mode === "backward" ? -1 : 1,
    laneOffset: 0,
    steerYawOffset: 0,
    avoidBias: 0,
    lockedSide: 0,
    avoiding: false,
    avoidingObstacleLabelKm: null,
    nearestObstacleDist: Number.POSITIVE_INFINITY,
    traveledAccum: 0,
    signedSpeed: 0,
    facingSpeed: 0,
    originX,
    originZ,
    originYaw: safeYaw,
    lastMode: nav.mode,
    lastTurnStyle: nav.turnStyle,
  };
}

export function shouldResetNavRuntime(
  runtime: Story3DNavRuntime,
  originX: number,
  originZ: number,
  originYaw: number,
  nav: Story3DActorNavigation
): boolean {
  if (runtime.lastMode !== nav.mode) return true;
  if (runtime.lastTurnStyle !== nav.turnStyle) return true;
  if (Math.abs(runtime.originX - originX) > 0.04) return true;
  if (Math.abs(runtime.originZ - originZ) > 0.04) return true;
  if (Math.abs(wrapAngleRad(runtime.originYaw - originYaw)) > 0.08) return true;
  return false;
}

function detectAvoidance(params: {
  runtime: Story3DNavRuntime;
  nav: Story3DActorNavigation;
  ownRadius: number;
  obstacles: readonly Story3DNavObstacle[];
  travelFwdX: number;
  travelFwdZ: number;
  travelRightX: number;
  travelRightZ: number;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  isVehicle: boolean;
}): {
  avoiding: boolean;
  nearestDist: number;
  desiredAvoidSide: number;
  avoidStrength: number;
  obstacleLabelKm: string | null;
} {
  const {
    runtime,
    nav,
    ownRadius,
    obstacles,
    travelFwdX,
    travelFwdZ,
    travelRightX,
    travelRightZ,
    bounds,
    isVehicle,
  } = params;

  let avoiding = false;
  let nearestDist = Number.POSITIVE_INFINITY;
  let desiredAvoidSide = 0;
  let avoidStrength = 0;
  let obstacleLabelKm: string | null = null;

  if (!nav.avoidObstacles) {
    return { avoiding, nearestDist, desiredAvoidSide, avoidStrength, obstacleLabelKm };
  }

  for (let i = 0; i < obstacles.length; i += 1) {
    const obs = obstacles[i];
    const dx = obs.x - runtime.x;
    const dz = obs.z - runtime.z;
    const combinedRadius = ownRadius + obs.radius;
    const forwardProj = dx * travelFwdX + dz * travelFwdZ;
    const rightProj = dx * travelRightX + dz * travelRightZ;
    const detectRange = combinedRadius + nav.avoidDistance;
    const lateralCorridor = combinedRadius + (isVehicle ? 0.24 : 0.16);

    if (
      forwardProj > -combinedRadius * 0.15 &&
      forwardProj < detectRange &&
      Math.abs(rightProj) < lateralCorridor
    ) {
      const dist = Math.hypot(dx, dz);
      const closeness = clamp(
        1 - Math.max(0, forwardProj - combinedRadius * 0.4) / Math.max(0.25, nav.avoidDistance),
        0.18,
        1
      );
      if (dist < nearestDist) {
        nearestDist = dist;
        avoiding = true;
        avoidStrength = Math.max(avoidStrength, closeness);
        obstacleLabelKm = obs.labelKm ?? null;

        if (nav.avoidSide === "left") {
          desiredAvoidSide = -1;
        } else if (nav.avoidSide === "right") {
          desiredAvoidSide = 1;
        } else if (runtime.lockedSide !== 0) {
          desiredAvoidSide = runtime.lockedSide;
        } else if (Math.abs(rightProj) > 0.08) {
          desiredAvoidSide = rightProj > 0 ? -1 : 1;
        } else {
          const leftRoomX = runtime.x - travelRightX * 1.2;
          const leftRoomZ = runtime.z - travelRightZ * 1.2;
          const rightRoomX = runtime.x + travelRightX * 1.2;
          const rightRoomZ = runtime.z + travelRightZ * 1.2;
          const leftInside =
            leftRoomX > bounds.minX + ownRadius &&
            leftRoomX < bounds.maxX - ownRadius &&
            leftRoomZ > bounds.minZ + ownRadius &&
            leftRoomZ < bounds.maxZ - ownRadius;
          const rightInside =
            rightRoomX > bounds.minX + ownRadius &&
            rightRoomX < bounds.maxX - ownRadius &&
            rightRoomZ > bounds.minZ + ownRadius &&
            rightRoomZ < bounds.maxZ - ownRadius;
          desiredAvoidSide = leftInside && !rightInside ? -1 : 1;
        }
      }
    }
  }

  return { avoiding, nearestDist, desiredAvoidSide, avoidStrength, obstacleLabelKm };
}

function applySoftSeparation(
  nextX: number,
  nextZ: number,
  ownRadius: number,
  obstacles: readonly Story3DNavObstacle[],
  lockedSide: -1 | 1 | 0,
  travelRightX: number,
  travelRightZ: number
): { x: number; z: number } {
  let x = nextX;
  let z = nextZ;
  for (let i = 0; i < obstacles.length; i += 1) {
    const obs = obstacles[i];
    const dx = x - obs.x;
    const dz = z - obs.z;
    const dist = Math.hypot(dx, dz);
    const minSep = (ownRadius + obs.radius) * 0.94;
    if (dist < minSep) {
      if (dist > 0.0001) {
        const push = minSep - dist;
        x += (dx / dist) * push;
        z += (dz / dist) * push;
      } else {
        const side = lockedSide !== 0 ? lockedSide : 1;
        x += travelRightX * side * minSep;
        z += travelRightZ * side * minSep;
      }
    }
  }
  return { x, z };
}

/**
 * Advances a single actor along its configured forward/backward/patrol/360° path
 * while smoothly detecting and steering around obstacles in front.
 */
export function stepActorNavigation(params: {
  runtime: Story3DNavRuntime;
  nav: Story3DActorNavigation;
  ownRadius: number;
  obstacles: readonly Story3DNavObstacle[];
  dt: number;
  bounds?: { minX: number; maxX: number; minZ: number; maxZ: number };
  isVehicle?: boolean;
  /** Optional environmental speed multiplier (e.g. slower wading inside water) */
  speedMultiplier?: number;
}): Story3DNavStepResult {
  const { runtime, nav, ownRadius, obstacles, isVehicle = false } = params;
  const envSpeedMult = clamp(params.speedMultiplier ?? 1, 0.35, 1.5);
  const bounds =
    params.bounds ?? (nav.fullStage ? STORY3D_FULL_STAGE_BOUNDS : STAGE_DRAG_BOUNDS);
  const dt = Math.min(0.08, Math.max(0.001, params.dt));

  if (nav.mode === "off") {
    runtime.x = runtime.originX;
    runtime.z = runtime.originZ;
    runtime.yaw = runtime.originYaw;
    runtime.baseYaw = runtime.originYaw;
    runtime.targetBaseYaw = runtime.originYaw;
    runtime.turning = false;
    runtime.signedSpeed = 0;
    runtime.facingSpeed = 0;
    runtime.steerYawOffset = 0;
    runtime.avoidBias = 0;
    runtime.lockedSide = 0;
    runtime.avoiding = false;
    runtime.avoidingObstacleLabelKm = null;
    runtime.nearestObstacleDist = Number.POSITIVE_INFINITY;
    return {
      x: runtime.x,
      z: runtime.z,
      yaw: runtime.yaw,
      headingDeg: normalizeHeadingDeg(runtime.yaw),
      moveDir: 1,
      signedSpeed: 0,
      facingSpeed: 0,
      turning: false,
      steerAngle: 0,
      avoiding: false,
      avoidingObstacleLabelKm: null,
      nearestObstacleDist: Number.POSITIVE_INFINITY,
      traveledAccum: runtime.traveledAccum,
    };
  }

  // Forward unit vector matching Three.js Y-rotation convention (+Z at yaw = 0)
  const baseFwdX = Math.sin(runtime.originYaw);
  const baseFwdZ = Math.cos(runtime.originYaw);
  // Right-hand perpendicular vector (+X when facing +Z)
  const baseRightX = Math.cos(runtime.originYaw);
  const baseRightZ = -Math.sin(runtime.originYaw);

  const steerBlend = 1 - Math.exp(-7.5 * dt);
  const pad = Math.min(0.42, ownRadius * 0.7);
  const minX = bounds.minX + pad;
  const maxX = bounds.maxX - pad;
  const minZ = bounds.minZ + pad;
  const maxZ = bounds.maxZ - pad;

  const useLoop360 = nav.turnStyle === "loop_360" && nav.mode !== "backward";
  const useTurnAround =
    nav.turnStyle === "turn_around" && (nav.mode === "forward" || nav.mode === "patrol");

  // ── Continuous 360° elliptical loop mode ──────────────────────────────────
  if (useLoop360) {
    const maxRx = nav.fullStage ? 7.5 : 2.2;
    const maxRz = nav.fullStage ? 5.5 : 2.5;
    const rx = clamp(nav.distance * (nav.fullStage ? 0.45 : 0.55), 0.55, maxRx);
    const rz = clamp(nav.distance * (nav.fullStage ? 0.5 : 0.65), 0.65, maxRz);
    const avgRadius = Math.max(0.55, (rx + rz) * 0.5);
    const loopSign = nav.avoidSide === "left" ? -1 : 1;

    // Anchor loop so theta = 0 starts cleanly at (originX, originZ) heading forward along originYaw
    const centerX = clamp(
      runtime.originX + baseRightX * rx * loopSign,
      minX + rx * 0.4,
      maxX - rx * 0.4
    );
    const centerZ = clamp(
      runtime.originZ + baseRightZ * rx * loopSign,
      minZ + rz * 0.4,
      maxZ - rz * 0.4
    );

    const prevTheta = runtime.loopAngle;
    const tangentXRaw = baseRightX * rx * Math.sin(prevTheta) * loopSign + baseFwdX * rz * Math.cos(prevTheta);
    const tangentZRaw = baseRightZ * rx * Math.sin(prevTheta) * loopSign + baseFwdZ * rz * Math.cos(prevTheta);
    const tangentLen = Math.max(0.001, Math.hypot(tangentXRaw, tangentZRaw));
    const travelFwdX = tangentXRaw / tangentLen;
    const travelFwdZ = tangentZRaw / tangentLen;
    const travelRightX = travelFwdZ;
    const travelRightZ = -travelFwdX;

    const det = detectAvoidance({
      runtime,
      nav,
      ownRadius,
      obstacles,
      travelFwdX,
      travelFwdZ,
      travelRightX,
      travelRightZ,
      bounds,
      isVehicle,
    });

    if (det.avoiding && det.desiredAvoidSide !== 0) {
      runtime.lockedSide = det.desiredAvoidSide > 0 ? 1 : -1;
    } else {
      runtime.lockedSide = 0;
    }
    const targetBias = det.avoiding ? det.desiredAvoidSide * det.avoidStrength : 0;
    runtime.avoidBias += (targetBias - runtime.avoidBias) * steerBlend;

    const speedFactor = (det.avoiding ? Math.max(0.6, 1 - det.avoidStrength * 0.3) : 1) * envSpeedMult;
    const angularVel = ((nav.speed * speedFactor) / avgRadius);
    const nextTheta = runtime.loopAngle + angularVel * dt;
    runtime.loopAngle = nextTheta;

    const idealX = clamp(
      centerX - baseRightX * rx * Math.cos(nextTheta) * loopSign + baseFwdX * rz * Math.sin(nextTheta),
      minX,
      maxX
    );
    const idealZ = clamp(
      centerZ - baseRightZ * rx * Math.cos(nextTheta) * loopSign + baseFwdZ * rz * Math.sin(nextTheta),
      minZ,
      maxZ
    );

    const pullRate = 1 - Math.exp(-5.0 * dt);
    const lateralDetour = runtime.avoidBias * nav.speed * envSpeedMult * (isVehicle ? 1.05 : 1.25) * dt;
    let nextX = runtime.x + (idealX - runtime.x) * pullRate + travelRightX * lateralDetour;
    let nextZ = runtime.z + (idealZ - runtime.z) * pullRate + travelRightZ * lateralDetour;

    if (nav.avoidObstacles) {
      const sep = applySoftSeparation(
        nextX,
        nextZ,
        ownRadius,
        obstacles,
        runtime.lockedSide,
        travelRightX,
        travelRightZ
      );
      nextX = sep.x;
      nextZ = sep.z;
    }

    nextX = clamp(nextX, minX, maxX);
    nextZ = clamp(nextZ, minZ, maxZ);

    const movedX = nextX - runtime.x;
    const movedZ = nextZ - runtime.z;
    const movedLen = Math.hypot(movedX, movedZ);

    const tangentYaw = Math.atan2(tangentXRaw, tangentZRaw);
    const travelYaw = movedLen > 0.001 ? Math.atan2(movedX, movedZ) : tangentYaw;
    runtime.baseYaw = stepAngleTowards(runtime.baseYaw, tangentYaw, (isVehicle ? 5.0 : 6.2) * dt);
    runtime.targetBaseYaw = tangentYaw;
    runtime.turning = true;
    runtime.moveDir = Math.cos(wrapAngleRad(runtime.baseYaw - runtime.originYaw)) >= 0 ? 1 : -1;

    const desiredYaw = det.avoiding ? travelYaw : runtime.baseYaw;
    runtime.yaw = stepAngleTowards(runtime.yaw, desiredYaw, (isVehicle ? 5.2 : 6.8) * dt);
    runtime.steerYawOffset = wrapAngleRad(runtime.yaw - runtime.baseYaw);

    const facingSpeed =
      (movedX * Math.sin(runtime.yaw) + movedZ * Math.cos(runtime.yaw)) / dt;
    const signedSpeed = movedLen / dt;

    runtime.x = nextX;
    runtime.z = nextZ;
    runtime.laneOffset =
      (runtime.x - runtime.originX) * baseFwdX + (runtime.z - runtime.originZ) * baseFwdZ;
    runtime.traveledAccum += Math.max(0, movedLen);
    runtime.signedSpeed = signedSpeed;
    runtime.facingSpeed = facingSpeed;
    runtime.avoiding = det.avoiding;
    runtime.avoidingObstacleLabelKm = det.obstacleLabelKm;
    runtime.nearestObstacleDist = det.nearestDist;

    return {
      x: runtime.x,
      z: runtime.z,
      yaw: runtime.yaw,
      headingDeg: normalizeHeadingDeg(runtime.yaw),
      moveDir: runtime.moveDir,
      signedSpeed,
      facingSpeed,
      turning: true,
      steerAngle: clamp(-runtime.avoidBias * 0.52 + (loopSign * -0.18), -0.55, 0.55),
      avoiding: det.avoiding,
      avoidingObstacleLabelKm: det.obstacleLabelKm,
      nearestObstacleDist: det.nearestDist,
      traveledAccum: runtime.traveledAccum,
    };
  }

  // ── Lane-based modes: forward / backward / patrol (+ optional 180°/360° turn) ──
  const minLaneOffset = nav.mode === "forward" && useTurnAround ? 0 : -Math.max(0.3, nav.distance * 0.5);
  const maxLaneOffset =
    nav.mode === "forward" && useTurnAround
      ? Math.max(0.6, nav.distance)
      : Math.max(0.3, nav.distance * 0.5);

  if (nav.mode === "forward") {
    if (useTurnAround) {
      if (runtime.laneOffset >= maxLaneOffset && runtime.moveDir > 0) {
        runtime.moveDir = -1;
      } else if (runtime.laneOffset <= minLaneOffset && runtime.moveDir < 0) {
        runtime.moveDir = 1;
      }
    } else {
      runtime.moveDir = 1;
    }
  } else if (nav.mode === "backward") {
    runtime.moveDir = -1;
  } else if (nav.mode === "patrol") {
    if (runtime.laneOffset >= maxLaneOffset && runtime.moveDir > 0) {
      runtime.moveDir = -1;
    } else if (runtime.laneOffset <= minLaneOffset && runtime.moveDir < 0) {
      runtime.moveDir = 1;
    }
  }

  // Smoothly turn 180° on return leg (and another 180° back to origin = full 360° cycle)
  runtime.targetBaseYaw = useTurnAround
    ? wrapAngleRad(runtime.originYaw + (runtime.moveDir === 1 ? 0 : Math.PI))
    : runtime.originYaw;
  const yawDiffBefore = wrapAngleRad(runtime.targetBaseYaw - runtime.baseYaw);
  const maxTurnStep = (isVehicle ? 3.6 : 4.8) * dt;
  runtime.baseYaw = useTurnAround
    ? stepAngleTowards(runtime.baseYaw, runtime.targetBaseYaw, maxTurnStep)
    : runtime.originYaw;
  const yawDiffAfter = wrapAngleRad(runtime.targetBaseYaw - runtime.baseYaw);
  runtime.turning = useTurnAround && Math.abs(yawDiffAfter) > 0.06;

  const travelFwdX = baseFwdX * runtime.moveDir;
  const travelFwdZ = baseFwdZ * runtime.moveDir;
  const travelRightX = baseRightX * runtime.moveDir;
  const travelRightZ = baseRightZ * runtime.moveDir;

  const det = detectAvoidance({
    runtime,
    nav,
    ownRadius,
    obstacles,
    travelFwdX,
    travelFwdZ,
    travelRightX,
    travelRightZ,
    bounds,
    isVehicle,
  });

  if (det.avoiding && det.desiredAvoidSide !== 0) {
    runtime.lockedSide = det.desiredAvoidSide > 0 ? 1 : -1;
  } else {
    runtime.lockedSide = 0;
  }

  const targetBias = det.avoiding ? det.desiredAvoidSide * det.avoidStrength : 0;
  runtime.avoidBias += (targetBias - runtime.avoidBias) * steerBlend;

  // Ease forward velocity cleanly while pivoting around 180° so turns look graceful
  const turnSpeedFactor = runtime.turning
    ? 0.2 + 0.8 * Math.max(0, Math.cos(yawDiffBefore))
    : 1;
  const speed = nav.speed * turnSpeedFactor * envSpeedMult;
  const lateralSpeed = runtime.avoidBias * nav.speed * envSpeedMult * (isVehicle ? 0.95 : 1.15);
  const forwardFactor = det.avoiding ? Math.max(0.55, 1 - det.avoidStrength * 0.35) : 1;
  let vx = travelFwdX * speed * forwardFactor + travelRightX * lateralSpeed;
  let vz = travelFwdZ * speed * forwardFactor + travelRightZ * lateralSpeed;

  // Return smoothly to original lane center once obstacle is cleared
  if (!det.avoiding) {
    const lateralOffsetFromLane =
      (runtime.x - runtime.originX) * baseRightX + (runtime.z - runtime.originZ) * baseRightZ;
    const recenterPull = -clamp(lateralOffsetFromLane, -1.2, 1.2) * 0.72;
    vx += baseRightX * recenterPull;
    vz += baseRightZ * recenterPull;
  }

  let nextX = runtime.x + vx * dt;
  let nextZ = runtime.z + vz * dt;

  // Hard soft-separation collision guard so actors never pass through each other
  if (nav.avoidObstacles) {
    const sep = applySoftSeparation(
      nextX,
      nextZ,
      ownRadius,
      obstacles,
      runtime.lockedSide,
      travelRightX,
      travelRightZ
    );
    nextX = sep.x;
    nextZ = sep.z;
  }

  const hitEdge = nextX < minX || nextX > maxX || nextZ < minZ || nextZ > maxZ;
  if (hitEdge) {
    if (nav.mode === "patrol" || useTurnAround) {
      runtime.moveDir = runtime.moveDir === 1 ? -1 : 1;
      if (useTurnAround) {
        runtime.targetBaseYaw = wrapAngleRad(
          runtime.originYaw + (runtime.moveDir === 1 ? 0 : Math.PI)
        );
        runtime.turning = true;
      }
    } else if (nav.mode === "forward" || nav.mode === "backward") {
      nextX = clamp(nextX, minX, maxX);
      nextZ = clamp(nextZ, minZ, maxZ);
      const distFromEdgeWrap =
        (nextX - runtime.originX) * baseFwdX + (nextZ - runtime.originZ) * baseFwdZ;
      const oppositeDist = nav.distance * 0.85;
      if (Math.abs(distFromEdgeWrap) > 0.25) {
        const wrapX = clamp(runtime.x - travelFwdX * Math.max(2.4, oppositeDist * 1.4), minX, maxX);
        const wrapZ = clamp(runtime.z - travelFwdZ * Math.max(2.4, oppositeDist * 1.4), minZ, maxZ);
        if (Math.hypot(wrapX - nextX, wrapZ - nextZ) > 0.8) {
          nextX = wrapX;
          nextZ = wrapZ;
        }
      }
    }
    nextX = clamp(nextX, minX, maxX);
    nextZ = clamp(nextZ, minZ, maxZ);
  }

  const movedX = nextX - runtime.x;
  const movedZ = nextZ - runtime.z;
  const movedLen = Math.hypot(movedX, movedZ);
  const signedSpeed = (movedLen / dt) * runtime.moveDir;

  // Steering visual yaw offset relative to current baseYaw
  const steerDirSign = useTurnAround ? 1 : runtime.moveDir;
  const targetSteerYaw = clamp(
    -runtime.avoidBias * (isVehicle ? 0.42 : 0.56) * steerDirSign,
    -0.65,
    0.65
  );
  runtime.steerYawOffset += (targetSteerYaw - runtime.steerYawOffset) * steerBlend;
  runtime.yaw = wrapAngleRad(runtime.baseYaw + runtime.steerYawOffset);

  const facingSpeed =
    (movedX * Math.sin(runtime.yaw) + movedZ * Math.cos(runtime.yaw)) / dt;

  runtime.x = nextX;
  runtime.z = nextZ;
  runtime.laneOffset =
    (runtime.x - runtime.originX) * baseFwdX + (runtime.z - runtime.originZ) * baseFwdZ;
  runtime.traveledAccum += movedLen * (useTurnAround ? 1 : runtime.moveDir);
  runtime.signedSpeed = signedSpeed;
  runtime.facingSpeed = facingSpeed;
  runtime.avoiding = det.avoiding;
  runtime.avoidingObstacleLabelKm = det.obstacleLabelKm;
  runtime.nearestObstacleDist = det.nearestDist;

  return {
    x: runtime.x,
    z: runtime.z,
    yaw: runtime.yaw,
    headingDeg: normalizeHeadingDeg(runtime.yaw),
    moveDir: runtime.moveDir,
    signedSpeed,
    facingSpeed,
    turning: runtime.turning,
    steerAngle: clamp(-runtime.avoidBias * 0.52, -0.55, 0.55),
    avoiding: det.avoiding,
    avoidingObstacleLabelKm: det.obstacleLabelKm,
    nearestObstacleDist: det.nearestDist,
    traveledAccum: runtime.traveledAccum,
  };
}

export function describeNavigationPromptEn(nav?: Partial<Story3DActorNavigation> | null): string {
  if (!nav || !nav.mode || nav.mode === "off") return "";
  const safe = normalizeActorNavigation(nav);
  const dirPhrase =
    safe.turnStyle === "loop_360" && safe.mode !== "backward"
      ? "walking/driving continuously in a smooth 360-degree loop"
      : safe.mode === "forward" && safe.turnStyle === "turn_around"
        ? "walking/driving forward, smoothly turning around 180 degrees and returning in a full 360-degree cycle"
        : safe.mode === "forward"
          ? "moving steadily forward"
          : safe.mode === "backward"
            ? "moving/reversing backward"
            : safe.turnStyle === "turn_around"
              ? "patrolling forward and smoothly turning around 360 degrees back and forth"
              : "patrolling back and forth";
  const scopePhrase = safe.fullStage ? " across the full stage" : "";
  if (!safe.avoidObstacles) return `${dirPhrase}${scopePhrase}`;
  const sidePhrase =
    safe.avoidSide === "left"
      ? "steering left around obstacles ahead"
      : safe.avoidSide === "right"
        ? "steering right around obstacles ahead"
        : "smoothly dodging around any obstacles in front";
  return `${dirPhrase}${scopePhrase}, ${sidePhrase}`;
}
