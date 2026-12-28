import {
  DOLL_EMOTION_CATALOG,
  normalizeDollEmotion,
  type DollEmotion,
  type DollPose,
} from "./roamingDollState.ts";
import type { TurnaroundPoseKey } from "./goldenKhmerTurnaround.ts";

export interface GoldenKhmerDeformConfig {
  spriteW: number;
  spriteH: number;
  /** Vertical offset applied to geometry (0 at sandals baseline, ~0.468 * spriteH) */
  originOffsetY: number;
}

export interface GoldenKhmerTintProfile {
  colorHex: number;
  haloHex: number;
  haloBoost: number;
  shakeAmp: number;
}

/** Smooth cubic hermite interpolation between edge0 and edge1. */
export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0 || 1e-6)));
  return t * t * (3 - 2 * t);
}

/**
 * Returns subtle tasteful lighting tint and aura color per human emotion so
 * all 37 human emotions read unmistakably on Golden Khmer 3D without altering
 * his authentic Pixar face.
 */
export function resolveGoldenKhmerEmotionTint(emotion: DollEmotion): GoldenKhmerTintProfile {
  const meta = DOLL_EMOTION_CATALOG[normalizeDollEmotion(emotion)];
  return { ...meta.goldenTint };
}

export interface VertexDeformInput {
  pose: DollPose;
  poseKey: TurnaroundPoseKey;
  flipX: boolean;
  emotion: DollEmotion;
  timeSec: number;
}

/**
 * Deforms a subdivided plane mesh (`basePositions` -> `targetPositions`) using
 * anatomical 2.5D puppet weights tuned to the aligned 384x512 Golden Khmer 3D
 * turnaround PNGs (front / 3-4 / side / back).
 *
 * All joints animate smoothly in-place with zero tearing:
 * - Head nods, tilts, and looks left/right around the neck pivot
 * - Left & right arms wave, lift, swing, cheer, and bow from the shoulders
 * - Left & right legs step, kick, and swing from the hips
 * - Krama scarf ripples gently with secondary lag
 * - Upper torso breathes, sways, and bows forward cleanly from the waist
 */
export function deformGoldenKhmerVertices(
  basePositions: Float32Array,
  baseUVs: Float32Array,
  targetPositions: Float32Array,
  cfg: GoldenKhmerDeformConfig,
  input: VertexDeformInput
): void {
  const { pose, poseKey, flipX, emotion, timeSec } = input;
  const W = cfg.spriteW;
  const H = cfg.spriteH;
  const tint = resolveGoldenKhmerEmotionTint(emotion);

  // Flip sign when sprite mesh is mirrored horizontally so gestures match world left/right
  const dirSign = flipX ? -1 : 1;
  const isSide = poseKey === "side";

  // Joint angles scaled cleanly for tasteful, crease-free 2.5D puppet motion
  const headTiltZ = Math.max(-0.26, Math.min(0.26, pose.headTiltZ * 0.78)) * dirSign;
  const headTiltX = Math.max(-0.28, Math.min(0.32, pose.headTiltX * 0.72));
  const headRotY = Math.max(-0.36, Math.min(0.36, pose.headRotY * 0.65)) * dirSign;

  const bodyTiltX = Math.max(-0.22, Math.min(0.38, pose.bodyTiltX * 0.65));
  const bodyTiltZ = Math.max(-0.18, Math.min(0.18, pose.bodyTiltZ * 0.48)) * dirSign;

  // Compute raw outward arm lift from Three.js 3D pose:
  // In roamingDollState.ts, leftArmZ > 0 raises left arm outward, rightArmZ < 0 raises right arm outward,
  // and negative leftArmX / rightArmX swings arms upward/forward (wave, cheer, talk, dance).
  const rawLeftLift =
    Math.max(0, pose.leftArmZ) * 0.4 + Math.max(0, -pose.leftArmX) * 0.14;
  const rawRightLift =
    Math.max(0, -pose.rightArmZ) * 0.4 + Math.max(0, -pose.rightArmX) * 0.14;
  const rawLeftRelax = Math.max(0, -pose.leftArmZ) * 0.08;
  const rawRightRelax = Math.max(0, pose.rightArmZ) * 0.08;

  // When sprite is horizontally mirrored (flipX), match world-left/right arms to local viewer-left/right slots
  const viewerLeftLift = flipX ? rawRightLift - rawRightRelax : rawLeftLift - rawLeftRelax;
  const viewerRightLift = flipX ? rawLeftLift - rawLeftRelax : rawRightLift - rawRightRelax;

  // CRITICAL 2D XY rotation sign (arms hang DOWN along dy < 0):
  //   rx = dx * cos(ang) - dy * sin(ang)
  //   When dy < 0, (-dy) > 0:
  //   - Left arm (viewer left, -X): outward swing (-X) REQUIRES ang < 0!
  //   - Right arm (viewer right, +X): outward swing (+X) REQUIRES ang > 0!
  // Capped at 0.46 rad (~26 deg) so upper rolled sleeves bend naturally with zero pinching
  const lArmAngle = -Math.max(-0.04, Math.min(0.46, viewerLeftLift * 0.85));
  const rArmAngle = Math.max(-0.04, Math.min(0.46, viewerRightLift * 0.85));

  const lArmWave = flipX ? pose.rightArmX : pose.leftArmX;
  const rArmWave = flipX ? pose.leftArmX : pose.rightArmX;

  // Leg swing angles for walking/skipping/dancing/sitting
  const lLegSwing = Math.max(-0.9, Math.min(0.9, (flipX ? pose.rightLegX : pose.leftLegX) * 0.8));
  const rLegSwing = Math.max(-0.9, Math.min(0.9, (flipX ? pose.leftLegX : pose.rightLegX) * 0.8));

  // Secondary krama scarf wind/lag wave
  const scarfLag =
    (pose.leftRibbonZ - pose.rightRibbonZ) * 0.065 +
    Math.sin(timeSec * 4.4) * 0.015 +
    Math.sin(timeSec * 7.8) * 0.006;

  // Subtle breathing chest expansion + speaking bounce
  const breath = Math.sin(timeSec * 3.0) * 0.014;
  const talkPulse = Math.max(0, pose.mouthOpen) * (0.018 + Math.sin(timeSec * 15) * 0.01);
  const microShakeX =
    tint.shakeAmp > 0 ? Math.sin(timeSec * 36) * tint.shakeAmp * W : 0;

  // Exact anatomical pivots measured from aligned 384x512 boy_*.png silhouettes:
  // Ramps sit STRICTLY inside the transparent air gaps so every arm skin pixel gets weight=1
  // (rigid sculpted forearm, ZERO horizontal stretching!) and every shirt pixel gets weight=0.
  const neckY = 0.72 * H;
  const waistY = 0.36 * H;
  const shoulderY = 0.565 * H;
  const lShoulderX = -0.16 * W; // u = 0.340 (center of rolled left sleeve)
  const rShoulderX = 0.165 * W; // u = 0.665 (center of rolled right sleeve)
  const lHipX = -0.06 * W;
  const rHipX = 0.06 * W;

  const isThreeQuarter = poseKey === "threequarter";
  const leftGapStart = isThreeQuarter ? 0.355 : 0.352;
  const leftGapEnd = isThreeQuarter ? 0.386 : 0.376;
  const rightGapStart = isThreeQuarter ? 0.614 : 0.624;
  const rightGapEnd = isThreeQuarter ? 0.658 : 0.646;

  const cosHTZ = Math.cos(headTiltZ);
  const sinHTZ = Math.sin(headTiltZ);
  const cosBTZ = Math.cos(bodyTiltZ);
  const sinBTZ = Math.sin(bodyTiltZ);

  // Subtle shoulder lift amplitude when speaking or laughing
  const shoulderLift = Math.max(0, pose.mouthOpen) * 0.015 * H + Math.max(0, breath) * 0.22 * H;

  const count = basePositions.length / 3;
  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    const i2 = i * 2;
    const bx = basePositions[i3];
    const by = basePositions[i3 + 1];
    const bz = basePositions[i3 + 2];

    const u = baseUVs[i2];
    const v = baseUVs[i2 + 1]; // 0 = bottom feet, 1 = top of hair

    let x = bx;
    let y = by;
    let z = bz;

    // 1. Torso breathing & chest swell (v in 0.38..0.68)
    const chestW = smoothstep(0.36, 0.52, v) * (1 - smoothstep(0.64, 0.74, v));
    x *= 1 + (breath + talkPulse * 0.45) * chestW * 0.85;
    y += breath * 0.14 * H * chestW;

    // 2. Left & Right Arm outward shoulder-pivot articulation (zero torso overlap!)
    if (!isSide) {
      // Taper cleanly across the rolled sleeve (v = 0.54..0.64) so shoulders never tear
      const armBandY = smoothstep(0.28, 0.38, v) * (1 - smoothstep(0.55, 0.645, v));
      const leftArmW = (1 - smoothstep(leftGapStart, leftGapEnd, u)) * armBandY;
      const rightArmW = smoothstep(rightGapStart, rightGapEnd, u) * armBandY;

      if (leftArmW > 0.001) {
        const dx = bx - lShoulderX;
        const dy = by - shoulderY;
        const ang = lArmAngle * leftArmW;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const rx = dx * ca - dy * sa + lShoulderX;
        const ry = dx * sa + dy * ca + shoulderY;
        const swingLift = Math.max(0, -lArmWave) * 0.042 * H * (1 - v) * leftArmW;
        x = rx;
        y = ry + swingLift + shoulderLift * 0.3 * leftArmW;
      }

      if (rightArmW > 0.001) {
        const dx = bx - rShoulderX;
        const dy = by - shoulderY;
        const ang = rArmAngle * rightArmW;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const rx = dx * ca - dy * sa + rShoulderX;
        const ry = dx * sa + dy * ca + shoulderY;
        const swingLift = Math.max(0, -rArmWave) * 0.042 * H * (1 - v) * rightArmW;
        x = rx;
        y = ry + swingLift + shoulderLift * 0.3 * rightArmW;
      }
    } else {
      // Side profile: gentle far-hand / lower-arm stride swing without pinching the shirt hem
      const farHandW =
        smoothstep(0.34, 0.42, v) *
        (1 - smoothstep(0.5, 0.57, v)) *
        smoothstep(0.585, 0.635, u);
      if (farHandW > 0.001) {
        const pivotX = 0.08 * W;
        const dx = bx - pivotX;
        const dy = by - shoulderY;
        const ang = Math.max(-0.24, Math.min(0.28, -lArmWave * 0.22 + viewerRightLift * 0.35)) * farHandW;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        x = dx * ca - dy * sa + pivotX;
        y = dx * sa + dy * ca + shoulderY;
      }
    }

    // 3. Krama scarf secondary fluttering wave (restricted to center neck/chest scarf zone)
    const scarfW =
      smoothstep(0.47, 0.53, v) *
      (1 - smoothstep(0.65, 0.72, v)) *
      smoothstep(0.38, 0.43, u) *
      (1 - smoothstep(0.56, 0.62, u));
    if (scarfW > 0.001) {
      const tipFactor = 1 - smoothstep(0.51, 0.65, v);
      const flutter =
        (scarfLag * (0.35 + tipFactor * 0.85) + Math.sin(timeSec * 5.2 + v * 12) * 0.01 * tipFactor) * W;
      x += flutter * scarfW;
      y += Math.abs(flutter) * 0.06 * scarfW;
    }

    // 4. Leg stride / kick / seated swing (v < 0.34)
    const legW = 1 - smoothstep(0.27, 0.35, v);
    if (legW > 0.001) {
      const verticalReach = 1 - smoothstep(0.05, 0.33, v);
      if (isSide) {
        // Smooth monotonic hip-width blend across u in [0.32..0.68] prevents any crease at u=0.5
        const tU = smoothstep(0.32, 0.68, u);
        const lFactor = 1 - tU;
        const rFactor = tU;
        const strideX =
          (Math.sin(lLegSwing) * lFactor + Math.sin(rLegSwing) * rFactor) *
          0.048 *
          W *
          verticalReach;
        const lift =
          (Math.abs(lLegSwing) * lFactor + Math.abs(rLegSwing) * rFactor) *
          0.048 *
          H *
          verticalReach;
        const dy = y - waistY;
        const bend =
          (Math.abs(lLegSwing) * lFactor + Math.abs(rLegSwing) * rFactor) * 0.09 * legW;
        x += strideX * legW;
        y = waistY + dy * (1 - bend) + lift * legW;
      } else {
        const leftLegW = (1 - smoothstep(0.46, 0.54, u)) * legW;
        const rightLegW = smoothstep(0.46, 0.54, u) * legW;

        if (leftLegW > 0.001) {
          const dy = y - waistY;
          // On front/back poses lift alternates vertically with gentle outward sway so pants never cross
          const lift = Math.max(0, Math.abs(lLegSwing)) * 0.05 * H * verticalReach;
          const swayX = -Math.abs(Math.sin(lLegSwing)) * 0.018 * W * verticalReach;
          x += swayX * leftLegW;
          y = waistY + dy * (1 - Math.abs(lLegSwing) * 0.1 * leftLegW) + lift * leftLegW;
        }
        if (rightLegW > 0.001) {
          const dy = y - waistY;
          const lift = Math.max(0, Math.abs(rLegSwing)) * 0.05 * H * verticalReach;
          const swayX = Math.abs(Math.sin(rLegSwing)) * 0.018 * W * verticalReach;
          x += swayX * rightLegW;
          y = waistY + dy * (1 - Math.abs(rLegSwing) * 0.1 * rightLegW) + lift * rightLegW;
        }
      }
    }

    // 5. Head neck-pivot articulation (nodding, tilting, turning left/right, talking pop!)
    const headW = smoothstep(0.67, 0.745, v);
    if (headW > 0.001) {
      const dx = x;
      const dy = y - neckY;
      const rx = dx * cosHTZ - dy * sinHTZ;
      const ry = dx * sinHTZ + dy * cosHTZ + neckY;
      const nodShiftY = -headTiltX * 0.042 * H * smoothstep(0.7, 0.96, v);
      const turnShiftX = headRotY * 0.052 * W * smoothstep(0.72, 0.96, v);
      const talkHeadScale = 1 + talkPulse * 0.35;
      x = x + (rx * talkHeadScale + turnShiftX - x) * headW;
      y = y + (ry + nodShiftY - y) * headW + talkPulse * 0.018 * H * headW;
    }

    // 6. Upper torso bow / hip sway around waist (v > 0.34)
    const upperW = smoothstep(0.32, 0.44, v);
    if (upperW > 0.001) {
      const dx = x;
      const dy = y - waistY;
      const rx = dx * cosBTZ - dy * sinBTZ;
      const ry = dx * sinBTZ + dy * cosBTZ + waistY;
      const bowDrop = Math.max(0, Math.min(0.065, bodyTiltX * 0.08)) * H * upperW;
      const bowWiden = 1 + Math.max(0, bodyTiltX) * 0.05 * upperW;
      x = x + (rx * bowWiden - x) * upperW;
      y = y + (ry - bowDrop - y) * upperW;
    }

    // Subtle angry/fear/surprise jitter for vivid expression
    if (microShakeX !== 0) {
      x += microShakeX * smoothstep(0.35, 0.78, v);
    }

    targetPositions[i3] = x;
    targetPositions[i3 + 1] = y;
    targetPositions[i3 + 2] = z;
  }
}
