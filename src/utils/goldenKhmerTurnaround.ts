export type TurnaroundPoseKey = "front" | "threequarter" | "side" | "back";

export interface TurnaroundSelection {
  pose: TurnaroundPoseKey;
  flipX: boolean;
  normalizedYaw: number;
}

export const GOLDEN_KHMER_SPRITE_URLS: Record<TurnaroundPoseKey, string> = {
  front: "/assets/golden_khmer_3d/boy_front.png",
  threequarter: "/assets/golden_khmer_3d/boy_threequarter.png",
  side: "/assets/golden_khmer_3d/boy_side.png",
  back: "/assets/golden_khmer_3d/boy_back.png",
};

/** Wrap any angle in radians into (-PI, PI]. */
export function normalizeRelativeYaw(yawRad: number): number {
  let a = yawRad % (Math.PI * 2);
  if (a > Math.PI) a -= Math.PI * 2;
  if (a <= -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Selects the matching Golden Khmer 3D turnaround pose and horizontal mirror
 * from a camera-relative yaw angle (0 = facing camera, +PI/2 = facing right,
 * -PI/2 = facing left, +-PI = facing away).
 */
export function selectTurnaroundPose(relativeYawRad: number): TurnaroundSelection {
  const a = normalizeRelativeYaw(relativeYawRad);
  const abs = Math.abs(a);

  if (abs < 0.42) {
    return { pose: "front", flipX: false, normalizedYaw: a };
  }
  if (abs < 1.18) {
    return { pose: "threequarter", flipX: a < 0, normalizedYaw: a };
  }
  if (abs < 2.22) {
    return { pose: "side", flipX: a < 0, normalizedYaw: a };
  }
  return { pose: "back", flipX: false, normalizedYaw: a };
}

export interface SpriteSecondaryMotion {
  bobY: number;
  rockZ: number;
  scaleX: number;
  scaleY: number;
  haloOpacity: number;
}

/**
 * Computes lively Pixar-like secondary squash/stretch, stride bounce, sway,
 * and golden aura intensity for the 2.5D turnaround sprite.
 */
export function computeTurnaroundSecondaryMotion(params: {
  timeSec: number;
  leftLegX: number;
  bodyOffsetY: number;
  bodyTiltZ: number;
  mouthOpen: number;
  crownGlow: number;
  wandGlow: number;
  squashX: number;
  squashY: number;
}): SpriteSecondaryMotion {
  const {
    timeSec,
    leftLegX,
    bodyOffsetY,
    bodyTiltZ,
    mouthOpen,
    crownGlow,
    wandGlow,
    squashX,
    squashY,
  } = params;

  // Stride amplitude derived from animated leg swing
  const strideAmp = Math.min(1, Math.abs(leftLegX) * 1.8);
  const breathe = Math.sin(timeSec * 3.1) * 0.018;
  const talkBounce = Math.max(0, mouthOpen) * (0.045 + Math.sin(timeSec * 14) * 0.018);
  const walkHop = Math.abs(Math.sin(timeSec * 8.2)) * strideAmp * 0.075;
  const bobY = bodyOffsetY * 0.85 + walkHop + talkBounce + breathe * 0.4;

  // Gentle swaying tilt synced to stride + emotion body tilt
  const walkTilt = Math.sin(timeSec * 8.2) * strideAmp * 0.055;
  const rockZ = Math.max(-0.22, Math.min(0.22, bodyTiltZ * 0.68 + walkTilt));

  // Subtle alive squash-and-stretch preserving visual volume
  const stretch = Math.abs(walkHop) * 0.55 + talkBounce * 0.45 + breathe;
  const scaleY = Math.max(0.86, Math.min(1.16, squashY * (1 + stretch)));
  const scaleX = Math.max(0.86, Math.min(1.16, squashX * (1 - stretch * 0.45)));

  // Soft golden aura intensifies softly when celebrating/speaking
  const energy = Math.max(crownGlow, wandGlow, mouthOpen * 0.7);
  const haloOpacity = Math.max(0, Math.min(0.55, 0.08 + energy * 0.36));

  return { bobY, rockZ, scaleX, scaleY, haloOpacity };
}
