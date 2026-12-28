import {
  STORY3D_WILDLIFE_CATALOG,
  computeWildlifePoseAtTime,
  type Story3DWildlifeCharacterId,
} from "./story3dWildlife.ts";
import type { Story3DActor, Story3DScene } from "./story3dState.ts";

export type Story3DCameraFocusTarget = "auto" | "deer" | "elephant" | "pair";

export interface Story3DDofSettings {
  /** Enable cinematic shallow depth-of-field bokeh blur */
  enabled: boolean;
  /** Blur / shallow-aperture strength (0..1, higher = creamier background blur) */
  strength: number;
  /** Dynamically rack-focus onto the live moving animal's head/muzzle/trunk */
  autoFocus: boolean;
  /** Manual focus plane distance when autoFocus is false (world units) */
  manualFocusDist: number;
}

export interface Story3DOrbitSettings {
  /** Smoothly orbit around the focused subject automatically */
  autoOrbit: boolean;
  /** Auto-orbit angular speed in rad/s (signed: positive = counter-clockwise) */
  speed: number;
  /** Preferred camera elevation angle in degrees (8..58) */
  elevationDeg: number;
  /** Relative distance multiplier from ideal subject framing (0.65..1.6) */
  distanceScale: number;
}

export interface Story3DCameraFocusMeta {
  id: Story3DCameraFocusTarget;
  labelKm: string;
  descKm: string;
  accentColor: string;
}

export const STORY3D_FOCUS_TARGETS: readonly Story3DCameraFocusTarget[] = [
  "auto",
  "deer",
  "elephant",
  "pair",
] as const;

export const STORY3D_FOCUS_CATALOG: Record<Story3DCameraFocusTarget, Story3DCameraFocusMeta> = {
  auto: {
    id: "auto",
    labelKm: "ស្វ័យប្រវត្តិ",
    descKm: "តាមប្លង់កាមេរ៉ាឈុត",
    accentColor: "#94a3b8",
  },
  deer: {
    id: "deer",
    labelKm: "ក្តាន់ 3D",
    descKm: "តាមដានក្តាន់ដើរ & ឱនផឹក",
    accentColor: "#d99b52",
  },
  elephant: {
    id: "elephant",
    labelKm: "ដំរី 3D",
    descKm: "ផ្ដោតដំរីលូកប្រមោយផឹកទឹក",
    accentColor: "#38bdf8",
  },
  pair: {
    id: "pair",
    labelKm: "ក្តាន់ & ដំរី",
    descKm: "ប្លង់គូវិលជុំបែបភាពយន្ត",
    accentColor: "#f59e0b",
  },
};

export const DEFAULT_STORY3D_DOF: Readonly<Story3DDofSettings> = {
  enabled: false,
  strength: 0.72,
  autoFocus: true,
  manualFocusDist: 3.6,
};

export const DEFAULT_STORY3D_ORBIT: Readonly<Story3DOrbitSettings> = {
  autoOrbit: true,
  speed: 0.22,
  elevationDeg: 18,
  distanceScale: 1.0,
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function finiteOr(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

/** Frame-rate independent exponential damping toward target. */
export function dampScalar(current: number, target: number, lambda: number, dt: number): number {
  const safeDt = clamp(finiteOr(dt, 0.016), 0, 0.25);
  const safeLambda = Math.max(0, finiteOr(lambda, 6));
  const t = 1 - Math.exp(-safeLambda * safeDt);
  return current + (target - current) * t;
}

/** Shortest-arc angular exponential damping (radians). */
export function dampAngle(current: number, target: number, lambda: number, dt: number): number {
  const delta = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + delta * (1 - Math.exp(-Math.max(0, finiteOr(lambda, 6)) * clamp(finiteOr(dt, 0.016), 0, 0.25)));
}

export function normalizeCameraFocusTarget(value: unknown): Story3DCameraFocusTarget {
  if (value === "deer" || value === "elephant" || value === "pair" || value === "auto") {
    return value;
  }
  return "auto";
}

export function normalizeDofSettings(input?: Partial<Story3DDofSettings> | null): Story3DDofSettings {
  return {
    enabled: Boolean(input?.enabled),
    strength: Number(clamp(finiteOr(input?.strength, DEFAULT_STORY3D_DOF.strength), 0, 1).toFixed(2)),
    autoFocus: input?.autoFocus !== undefined ? Boolean(input.autoFocus) : DEFAULT_STORY3D_DOF.autoFocus,
    manualFocusDist: Number(
      clamp(finiteOr(input?.manualFocusDist, DEFAULT_STORY3D_DOF.manualFocusDist), 1.2, 12.0).toFixed(2)
    ),
  };
}

export function normalizeOrbitSettings(input?: Partial<Story3DOrbitSettings> | null): Story3DOrbitSettings {
  return {
    autoOrbit: input?.autoOrbit !== undefined ? Boolean(input.autoOrbit) : DEFAULT_STORY3D_ORBIT.autoOrbit,
    speed: Number(clamp(finiteOr(input?.speed, DEFAULT_STORY3D_ORBIT.speed), -0.6, 0.6).toFixed(2)),
    elevationDeg: Math.round(
      clamp(finiteOr(input?.elevationDeg, DEFAULT_STORY3D_ORBIT.elevationDeg), 8, 58)
    ),
    distanceScale: Number(
      clamp(finiteOr(input?.distanceScale, DEFAULT_STORY3D_ORBIT.distanceScale), 0.65, 1.6).toFixed(2)
    ),
  };
}

export interface WildlifeActorPair {
  deer: Story3DActor | null;
  deerIndex: number;
  elephant: Story3DActor | null;
  elephantIndex: number;
}

export function findDeerAndElephantActors(scene: Story3DScene | null): WildlifeActorPair {
  if (!scene) {
    return { deer: null, deerIndex: -1, elephant: null, elephantIndex: -1 };
  }
  let deer: Story3DActor | null = null;
  let deerIndex = -1;
  let elephant: Story3DActor | null = null;
  let elephantIndex = -1;
  for (let i = 0; i < scene.actors.length; i += 1) {
    const a = scene.actors[i];
    if (!deer && a.characterId === "wildlife_deer") {
      deer = a;
      deerIndex = i;
    } else if (!elephant && a.characterId === "wildlife_elephant") {
      elephant = a;
      elephantIndex = i;
    }
  }
  return { deer, deerIndex, elephant, elephantIndex };
}

export interface LiveActorFocusInfo {
  point: [number, number, number];
  drinkIntensity: number;
  phase: string;
}

/**
 * Computes the exact live world-space focal anchor point on the walking deer or drinking elephant,
 * tracking forward gait translation and head/trunk dipping toward the water surface.
 */
export function computeActorLiveFocusWorld(
  actor: Story3DActor,
  actorIndex: number,
  localTimeSec: number,
  sceneDurationSec: number
): LiveActorFocusInfo {
  if (actor.characterId === "wildlife_deer" || actor.characterId === "wildlife_elephant") {
    const wid: Story3DWildlifeCharacterId = actor.characterId;
    const wMeta = STORY3D_WILDLIFE_CATALOG[wid];
    const worldScale = wMeta.baseWorldScale * actor.scale;
    const wPose = computeWildlifePoseAtTime(
      wid,
      actor.action,
      localTimeSec,
      sceneDurationSec,
      actorIndex * 0.65
    );
    const cosY = Math.cos(actor.facingYaw);
    const sinY = Math.sin(actor.facingYaw);

    // Track slightly toward the head/muzzle (deer) or shoulders/trunk (elephant) as they drink
    const headLead =
      wid === "wildlife_deer"
        ? 0.28 + wPose.drinkIntensity * 0.22
        : 0.34 + wPose.drinkIntensity * 0.26;
    const localZ = (wPose.forwardOffset + headLead) * worldScale;
    const localX = wPose.sideOffset * worldScale;

    const baseHeight = wid === "wildlife_deer" ? 0.88 : 1.06;
    const drinkHeight = wid === "wildlife_deer" ? 0.48 : 0.72;
    const focusY = (baseHeight + (drinkHeight - baseHeight) * wPose.drinkIntensity + wPose.bodyY) * Math.max(0.75, actor.scale * 0.92);

    return {
      point: [
        actor.x + sinY * localZ + cosY * localX,
        Math.max(0.32, focusY),
        actor.z + cosY * localZ - sinY * localX,
      ],
      drinkIntensity: clamp(wPose.drinkIntensity, 0, 1),
      phase: wPose.phase,
    };
  }

  return {
    point: [actor.x, 0.92 * Math.max(0.75, actor.scale), actor.z],
    drinkIntensity: 0,
    phase: actor.action,
  };
}

export interface ResolvedWildlifeFocus {
  resolvedKind: "deer" | "elephant" | "pair" | "none";
  focusPoint: [number, number, number];
  suggestedDistance: number;
  suggestedFov: number;
  focusRange: number;
  drinkIntensity: number;
  labelKm: string;
  phaseLabelKm: string;
}

function phaseToKhmerLabel(phase: string, kind: "deer" | "elephant" | "pair"): string {
  if (kind === "pair") {
    if (phase === "drink" || phase === "dip") return "កំពុងផឹកទឹក";
    if (phase === "approach") return "កំពុងដើរមកមាត់បឹង";
    return "ដកដង្ហើមស្ងប់ស្ងាត់";
  }
  if (phase === "approach") return "កំពុងដើរ";
  if (phase === "dip") return kind === "deer" ? "ឱនកចុះ" : "ទម្លាក់ប្រមោយ";
  if (phase === "drink") return "កំពុងផឹកទឹក";
  return "ងើបក្បាលដកដង្ហើម";
}

export function resolveWildlifeFocusTarget(
  scene: Story3DScene | null,
  focusTarget: Story3DCameraFocusTarget,
  localTimeSec: number,
  sceneDurationSec: number
): ResolvedWildlifeFocus {
  if (!scene || focusTarget === "auto") {
    return {
      resolvedKind: "none",
      focusPoint: [0, 0.92, -0.15],
      suggestedDistance: 5.45,
      suggestedFov: 45,
      focusRange: 1.6,
      drinkIntensity: 0,
      labelKm: STORY3D_FOCUS_CATALOG.auto.labelKm,
      phaseLabelKm: "",
    };
  }

  const { deer, deerIndex, elephant, elephantIndex } = findDeerAndElephantActors(scene);

  if (focusTarget === "deer" && deer) {
    const info = computeActorLiveFocusWorld(deer, deerIndex, localTimeSec, sceneDurationSec);
    // Intimate cinema portrait keeping antlers and water reflection comfortably framed
    const dist = 3.35 - info.drinkIntensity * 0.25;
    return {
      resolvedKind: "deer",
      focusPoint: info.point,
      suggestedDistance: dist,
      suggestedFov: 37,
      focusRange: 0.78,
      drinkIntensity: info.drinkIntensity,
      labelKm: "ក្តាន់ 3D",
      phaseLabelKm: phaseToKhmerLabel(info.phase, "deer"),
    };
  }

  if (focusTarget === "elephant" && elephant) {
    const info = computeActorLiveFocusWorld(elephant, elephantIndex, localTimeSec, sceneDurationSec);
    // Generous portrait framing so full ears, tusks, and dipping trunk fit comfortably
    const dist = 4.55 - info.drinkIntensity * 0.3;
    return {
      resolvedKind: "elephant",
      focusPoint: info.point,
      suggestedDistance: dist,
      suggestedFov: 40,
      focusRange: 1.0,
      drinkIntensity: info.drinkIntensity,
      labelKm: "ដំរី 3D",
      phaseLabelKm: phaseToKhmerLabel(info.phase, "elephant"),
    };
  }

  if (deer && elephant) {
    const dInfo = computeActorLiveFocusWorld(deer, deerIndex, localTimeSec, sceneDurationSec);
    const eInfo = computeActorLiveFocusWorld(elephant, elephantIndex, localTimeSec, sceneDurationSec);
    // Gently bias framing & focal plane toward whichever animal is actively drinking
    const bias = clamp((eInfo.drinkIntensity - dInfo.drinkIntensity) * 0.25, -0.25, 0.25);
    const wEle = 0.5 + bias;
    const wDeer = 1 - wEle;
    const span = Math.hypot(
      eInfo.point[0] - dInfo.point[0],
      eInfo.point[2] - dInfo.point[2]
    );
    const dist = clamp(3.15 + span * 0.62, 3.85, 5.4);
    const peakDrink = Math.max(dInfo.drinkIntensity, eInfo.drinkIntensity);
    const activePhase = eInfo.drinkIntensity >= dInfo.drinkIntensity ? eInfo.phase : dInfo.phase;
    return {
      resolvedKind: "pair",
      focusPoint: [
        dInfo.point[0] * wDeer + eInfo.point[0] * wEle,
        dInfo.point[1] * wDeer + eInfo.point[1] * wEle,
        dInfo.point[2] * wDeer + eInfo.point[2] * wEle,
      ],
      suggestedDistance: dist,
      suggestedFov: 40,
      focusRange: 1.05,
      drinkIntensity: peakDrink,
      labelKm: "ក្តាន់ & ដំរី",
      phaseLabelKm: phaseToKhmerLabel(activePhase, "pair"),
    };
  }

  // Graceful fallback if only one of the pair is in the current scene
  if (deer) {
    const info = computeActorLiveFocusWorld(deer, deerIndex, localTimeSec, sceneDurationSec);
    return {
      resolvedKind: "deer",
      focusPoint: info.point,
      suggestedDistance: 3.1,
      suggestedFov: 36,
      focusRange: 0.72,
      drinkIntensity: info.drinkIntensity,
      labelKm: "ក្តាន់ 3D",
      phaseLabelKm: phaseToKhmerLabel(info.phase, "deer"),
    };
  }
  if (elephant) {
    const info = computeActorLiveFocusWorld(elephant, elephantIndex, localTimeSec, sceneDurationSec);
    return {
      resolvedKind: "elephant",
      focusPoint: info.point,
      suggestedDistance: 3.6,
      suggestedFov: 38,
      focusRange: 0.92,
      drinkIntensity: info.drinkIntensity,
      labelKm: "ដំរី 3D",
      phaseLabelKm: phaseToKhmerLabel(info.phase, "elephant"),
    };
  }

  return {
    resolvedKind: "none",
    focusPoint: [0, 0.92, -0.15],
    suggestedDistance: 5.45,
    suggestedFov: 45,
    focusRange: 1.6,
    drinkIntensity: 0,
    labelKm: STORY3D_FOCUS_CATALOG.auto.labelKm,
    phaseLabelKm: "",
  };
}

export interface OrbitCameraPose {
  pos: [number, number, number];
  lookAt: [number, number, number];
  distance: number;
}

/**
 * Computes a spherical camera orbit around `focusPoint`, safely clamped above the lake water plane.
 */
export function computeCinematicOrbitPose(params: {
  focusPoint: readonly [number, number, number];
  azimuthRad: number;
  elevationDeg: number;
  distance: number;
  minY?: number;
}): OrbitCameraPose {
  const safeDist = clamp(finiteOr(params.distance, 4.2), 1.6, 11.5);
  const elRad = (clamp(finiteOr(params.elevationDeg, 18), 6, 68) * Math.PI) / 180;
  const az = finiteOr(params.azimuthRad, 0);
  const minY = finiteOr(params.minY, 0.48);

  const horiz = safeDist * Math.cos(elRad);
  const x = params.focusPoint[0] + Math.sin(az) * horiz;
  const rawY = params.focusPoint[1] + Math.sin(elRad) * safeDist;
  const z = params.focusPoint[2] + Math.cos(az) * horiz;

  return {
    pos: [x, Math.max(minY, rawY), z],
    lookAt: [params.focusPoint[0], params.focusPoint[1], params.focusPoint[2]],
    distance: safeDist,
  };
}

export interface CinematicPanPose {
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}

/**
 * Computes a smooth, continuous cinema jib/slider panning trajectory across the 3D stage.
 * Designed to sweep gently left-to-right with subtle crane height and push-pull depth breathing.
 */
export function computeCinematicStagePanPose(
  elapsedSec: number,
  options?: { baseZ?: number; baseY?: number; sweepX?: number; minY?: number }
): CinematicPanPose {
  const t = Number.isFinite(elapsedSec) ? elapsedSec : 0;
  const baseZ = clamp(finiteOr(options?.baseZ, 5.55), 3.4, 9.5);
  const baseY = clamp(finiteOr(options?.baseY, 1.98), 1.1, 4.5);
  const sweepX = clamp(finiteOr(options?.sweepX, 2.2), 0.6, 4.2);
  const minY = finiteOr(options?.minY, 0.9);

  // Layered non-repeating harmonics for an organic, filmic slider + crane glide
  const posX = Math.sin(t * 0.24) * sweepX + Math.sin(t * 0.11) * (sweepX * 0.18);
  const posY = Math.max(minY, baseY + Math.sin(t * 0.19) * 0.28 + Math.cos(t * 0.09) * 0.12);
  const posZ = baseZ + Math.cos(t * 0.17) * 0.68;

  // Counter-leading lookAt creates gentle parallax reveal across foreground & backdrop
  const lookX = Math.sin(t * 0.24 - 0.36) * (sweepX * 0.42);
  const lookY = 0.98 + Math.sin(t * 0.16) * 0.08;
  const lookZ = -0.35 + Math.cos(t * 0.17) * 0.26;
  const fov = 44 + Math.cos(t * 0.17) * 1.4;

  return {
    pos: [posX, posY, posZ],
    lookAt: [lookX, lookY, lookZ],
    fov,
  };
}

export interface DofOpticalParams {
  active: boolean;
  focusDistance: number;
  focusRange: number;
  /** CoC blur slope factor scaled for world-unit view-Z deltas */
  aperture: number;
  /** Max bokeh radius in UV space (0..0.018) */
  maxBlur: number;
  /** Subtle warm highlight bloom factor for blurred specular orbs (0..0.6) */
  bokehBoost: number;
  /** Human-readable simulated lens f-stop */
  fStopLabel: string;
}

export function computeDofOpticalParams(params: {
  dof: Story3DDofSettings;
  liveFocusDistance: number;
  isWildlifeFocus: boolean;
  focusRange: number;
  drinkIntensity: number;
}): DofOpticalParams {
  const norm = normalizeDofSettings(params.dof);
  const safeDist = clamp(finiteOr(params.liveFocusDistance, 3.6), 0.8, 18.0);
  const strength = norm.strength;

  // Simulated aperture f-stop display: strength 1.0 -> f/1.2, 0.0 -> f/11
  const fStop = 1.2 + Math.pow(1 - strength, 1.55) * 9.8;
  const fStopLabel = fStop < 4 ? `f/${fStop.toFixed(1)}` : `f/${Math.round(fStop)}`;

  if (!norm.enabled || strength <= 0.01) {
    return {
      active: false,
      focusDistance: norm.autoFocus ? safeDist : norm.manualFocusDist,
      focusRange: Math.max(0.4, params.focusRange),
      aperture: 0,
      maxBlur: 0,
      bokehBoost: 0,
      fStopLabel: "f/11",
    };
  }

  // Subtle shallower lens when locked onto a drinking animal close-up
  const focusBoost = params.isWildlifeFocus ? 1.18 + params.drinkIntensity * 0.16 : 0.92;
  const effectiveStrength = clamp(strength * focusBoost, 0.05, 1.25);

  const focusDistance = norm.autoFocus ? safeDist : norm.manualFocusDist;
  // Ramp CoC cleanly so misty lake trees and shoreline melt into creamy 85mm bokeh
  const aperture = Number((0.0028 + effectiveStrength * 0.0064).toFixed(5));
  const maxBlur = Number(clamp(0.0055 + effectiveStrength * 0.0125, 0.003, 0.0185).toFixed(5));
  const bokehBoost = Number(clamp(0.16 + effectiveStrength * 0.3, 0.1, 0.5).toFixed(3));

  return {
    active: true,
    focusDistance: Number(focusDistance.toFixed(3)),
    focusRange: Number(clamp(params.focusRange * (1.25 - strength * 0.48), 0.42, 1.65).toFixed(3)),
    aperture,
    maxBlur,
    bokehBoost,
    fStopLabel,
  };
}

/**
 * Emits crisp camera-orbit and shallow depth-of-field phrasing for Story 3D exported prompts.
 */
export function describeFocusDofPromptEn(scene: Story3DScene): string {
  const focus = normalizeCameraFocusTarget(scene.cameraFocus);
  const dof = normalizeDofSettings(scene.dof);
  const orbit = normalizeOrbitSettings(scene.orbitSettings);
  const parts: string[] = [];

  if (focus === "deer") {
    parts.push("smooth cinematic orbit tracking the walking spotted deer");
  } else if (focus === "elephant") {
    parts.push("smooth cinematic orbit tracking the gentle elephant drinking with its trunk");
  } else if (focus === "pair") {
    parts.push("smooth sweeping cinematic orbit framing both the walking deer and drinking elephant");
  }

  if (focus !== "auto" && !orbit.autoOrbit) {
    parts.push("steady intimate lens lock");
  }

  if (dof.enabled && dof.strength > 0.05) {
    const opt = computeDofOpticalParams({
      dof,
      liveFocusDistance: 3.4,
      isWildlifeFocus: focus !== "auto",
      focusRange: 0.8,
      drinkIntensity: 0.5,
    });
    parts.push(
      `85mm shallow depth-of-field (${opt.fStopLabel}) with creamy background bokeh blur and sharp foreground focus`
    );
  }

  return parts.join(", ");
}
