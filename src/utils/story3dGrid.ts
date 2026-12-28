import { STAGE_DRAG_BOUNDS, STAGE_FREE_STEP, STAGE_SNAP_STEP_DEFAULT } from "./story3dStageDrag.ts";

export interface Story3DGridSettings {
  /** Keep the 3D stage grid visible even when not dragging an actor. */
  enabled: boolean;
  /** Show interactive 3D drag/resize/rotate handles on the stage grid while paused. */
  editHandlesEnabled: boolean;
  /** Half-width along grid local X axis in meters (total width = 2 * halfWidthX). */
  halfWidthX: number;
  /** Half-depth along grid local Z axis in meters (total depth = 2 * halfDepthZ). */
  halfDepthZ: number;
  /** Y-axis rotation in degrees (0..360). */
  rotationDeg: number;
  /** Minor cell spacing in meters (0.1..1.0). */
  minorStep: number;
  /** Major line spacing in meters (0.5..4.0). */
  majorStep: number;
  /** Overall opacity multiplier (0.2..1.0). */
  opacity: number;
  /** Extend grid lines across the full ground horizon beyond the highlighted border. */
  fullExtend: boolean;
}

export const STORY3D_GRID_STORAGE_KEY = "apsara_story3d_grid_v1";

export const STORY3D_GRID_LIMITS = {
  minHalfX: 1.0,
  maxHalfX: 24.0,
  minHalfZ: 1.0,
  maxHalfZ: 24.0,
  minMinorStep: 0.1,
  maxMinorStep: 1.0,
  minMajorStep: 0.5,
  maxMajorStep: 4.0,
  minOpacity: 0.2,
  maxOpacity: 1.0,
} as const;

export const DEFAULT_STORY3D_GRID_SETTINGS: Readonly<Story3DGridSettings> = {
  enabled: false,
  editHandlesEnabled: true,
  halfWidthX: STAGE_DRAG_BOUNDS.maxX,
  halfDepthZ: STAGE_DRAG_BOUNDS.maxZ,
  rotationDeg: 0,
  minorStep: STAGE_SNAP_STEP_DEFAULT,
  majorStep: 1.0,
  opacity: 0.9,
  fullExtend: true,
};

export interface GridPresetItem {
  id: string;
  labelKm: string;
  halfWidthX: number;
  halfDepthZ: number;
  fullExtend?: boolean;
}

export const STORY3D_GRID_SIZE_PRESETS: readonly GridPresetItem[] = [
  { id: "default", labelKm: "ធម្មតា", halfWidthX: 2.8, halfDepthZ: 1.6 },
  { id: "medium", labelKm: "មធ្យម", halfWidthX: 5.0, halfDepthZ: 3.5 },
  { id: "wide", labelKm: "ធំ", halfWidthX: 8.0, halfDepthZ: 6.0 },
  { id: "estate", labelKm: "ដីធំ (របង)", halfWidthX: 14.0, halfDepthZ: 10.0, fullExtend: true },
  { id: "max", labelKm: "លាតពេញ", halfWidthX: 24.0, halfDepthZ: 24.0, fullExtend: true },
];

export const STORY3D_GRID_STEP_OPTIONS: readonly number[] = [0.1, 0.25, 0.5, 1.0];

export const STORY3D_GRID_ANGLE_PRESETS: readonly number[] = [0, 90, 180, 270, 360];

export type GridHandleKind =
  | "edge-px"
  | "edge-nx"
  | "edge-pz"
  | "edge-nz"
  | "corner-px-pz"
  | "corner-nx-pz"
  | "corner-px-nz"
  | "corner-nx-nz"
  | "rotate-pz"
  | "rotate-nz";

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function round2(v: number): number {
  return Number(v.toFixed(2));
}

/**
 * Normalizes a rotation angle in degrees into [0, 360], preserving explicit 360° when requested.
 */
export function normalizeGridRotationDeg(rawDeg: number, preserve360 = false): number {
  if (!Number.isFinite(rawDeg)) return 0;
  if (preserve360 && Math.abs(rawDeg - 360) < 0.01) return 360;
  const wrapped = ((rawDeg % 360) + 360) % 360;
  const rounded = Number(wrapped.toFixed(1));
  return rounded === 360 && !preserve360 ? 0 : rounded;
}

/**
 * Clamps and fills missing fields in any partial/persisted Story3DGridSettings payload.
 */
export function normalizeGridSettings(raw?: Partial<Story3DGridSettings> | null): Story3DGridSettings {
  const src = raw ?? {};
  const halfWidthX = round2(
    clamp(
      typeof src.halfWidthX === "number" && Number.isFinite(src.halfWidthX)
        ? src.halfWidthX
        : DEFAULT_STORY3D_GRID_SETTINGS.halfWidthX,
      STORY3D_GRID_LIMITS.minHalfX,
      STORY3D_GRID_LIMITS.maxHalfX
    )
  );
  const halfDepthZ = round2(
    clamp(
      typeof src.halfDepthZ === "number" && Number.isFinite(src.halfDepthZ)
        ? src.halfDepthZ
        : DEFAULT_STORY3D_GRID_SETTINGS.halfDepthZ,
      STORY3D_GRID_LIMITS.minHalfZ,
      STORY3D_GRID_LIMITS.maxHalfZ
    )
  );
  const rawRot =
    typeof src.rotationDeg === "number" && Number.isFinite(src.rotationDeg)
      ? src.rotationDeg
      : DEFAULT_STORY3D_GRID_SETTINGS.rotationDeg;
  const rotationDeg = normalizeGridRotationDeg(rawRot, Math.abs(rawRot - 360) < 0.01);

  const minorStep = round2(
    clamp(
      typeof src.minorStep === "number" && Number.isFinite(src.minorStep)
        ? src.minorStep
        : DEFAULT_STORY3D_GRID_SETTINGS.minorStep,
      STORY3D_GRID_LIMITS.minMinorStep,
      STORY3D_GRID_LIMITS.maxMinorStep
    )
  );
  const majorStep = round2(
    clamp(
      typeof src.majorStep === "number" && Number.isFinite(src.majorStep)
        ? src.majorStep
        : DEFAULT_STORY3D_GRID_SETTINGS.majorStep,
      STORY3D_GRID_LIMITS.minMajorStep,
      STORY3D_GRID_LIMITS.maxMajorStep
    )
  );
  const opacity = round2(
    clamp(
      typeof src.opacity === "number" && Number.isFinite(src.opacity)
        ? src.opacity
        : DEFAULT_STORY3D_GRID_SETTINGS.opacity,
      STORY3D_GRID_LIMITS.minOpacity,
      STORY3D_GRID_LIMITS.maxOpacity
    )
  );

  return {
    enabled: typeof src.enabled === "boolean" ? src.enabled : DEFAULT_STORY3D_GRID_SETTINGS.enabled,
    editHandlesEnabled:
      typeof src.editHandlesEnabled === "boolean"
        ? src.editHandlesEnabled
        : DEFAULT_STORY3D_GRID_SETTINGS.editHandlesEnabled,
    halfWidthX,
    halfDepthZ,
    rotationDeg,
    minorStep,
    majorStep: Math.max(majorStep, minorStep),
    opacity,
    fullExtend:
      typeof src.fullExtend === "boolean"
        ? src.fullExtend
        : DEFAULT_STORY3D_GRID_SETTINGS.fullExtend,
  };
}

export function loadSavedGridSettings(): Story3DGridSettings {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return { ...DEFAULT_STORY3D_GRID_SETTINGS };
    }
    const raw = window.localStorage.getItem(STORY3D_GRID_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STORY3D_GRID_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<Story3DGridSettings>;
    return normalizeGridSettings(parsed);
  } catch {
    return { ...DEFAULT_STORY3D_GRID_SETTINGS };
  }
}

export function saveGridSettings(settings: Story3DGridSettings): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    window.localStorage.setItem(
      STORY3D_GRID_STORAGE_KEY,
      JSON.stringify(normalizeGridSettings(settings))
    );
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Checks whether grid settings match default dimensions, rotation, and spacing.
 */
export function isDefaultGridTransform(grid: Story3DGridSettings): boolean {
  return (
    Math.abs(grid.halfWidthX - DEFAULT_STORY3D_GRID_SETTINGS.halfWidthX) < 0.01 &&
    Math.abs(grid.halfDepthZ - DEFAULT_STORY3D_GRID_SETTINGS.halfDepthZ) < 0.01 &&
    Math.abs((grid.rotationDeg % 360) - 0) < 0.1 &&
    Math.abs(grid.minorStep - DEFAULT_STORY3D_GRID_SETTINGS.minorStep) < 0.01 &&
    Math.abs(grid.majorStep - DEFAULT_STORY3D_GRID_SETTINGS.majorStep) < 0.01 &&
    Math.abs(grid.opacity - DEFAULT_STORY3D_GRID_SETTINGS.opacity) < 0.01 &&
    grid.fullExtend === DEFAULT_STORY3D_GRID_SETTINGS.fullExtend
  );
}

/**
 * Converts a local XZ point on the grid (rotated by +rotationDeg around Three.js +Y) into world XZ.
 * Matches Three.js right-handed rotation.y:
 *   worldX = localX * cos(theta) + localZ * sin(theta)
 *   worldZ = -localX * sin(theta) + localZ * cos(theta)
 */
export function gridLocalToWorld(
  localX: number,
  localZ: number,
  rotationDeg: number
): { x: number; z: number } {
  const rad = (rotationDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return {
    x: round2(localX * c + localZ * s),
    z: round2(-localX * s + localZ * c),
  };
}

/**
 * Converts a world XZ point into the grid's local XZ frame (inverse of Three.js rotation.y).
 */
export function worldToGridLocal(
  worldX: number,
  worldZ: number,
  rotationDeg: number
): { x: number; z: number } {
  const rad = (rotationDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return {
    x: worldX * c - worldZ * s,
    z: worldX * s + worldZ * c,
  };
}

/**
 * Magnetically snaps an angle toward cardinal angles (0/45/90/135/180/225/270/315/360).
 */
export function snapRotationAngleDeg(rawDeg: number, magnetDeg = 5): number {
  const norm = normalizeGridRotationDeg(rawDeg, false);
  const cardinals = [0, 45, 90, 135, 180, 225, 270, 315, 360];
  for (const target of cardinals) {
    if (Math.abs(norm - target) <= magnetDeg) {
      return target === 360 ? 0 : target;
    }
  }
  return Math.round(norm);
}

/**
 * Computes updated halfWidthX / halfDepthZ when dragging a 3D edge or corner resize handle.
 */
export function computeResizedGridFromLocalHit(
  handle: GridHandleKind,
  localX: number,
  localZ: number,
  current: Pick<Story3DGridSettings, "halfWidthX" | "halfDepthZ" | "minorStep">,
  snapEnabled: boolean
): { halfWidthX: number; halfDepthZ: number } {
  const step = snapEnabled ? Math.max(0.1, current.minorStep) : 0.05;
  const snapDim = (val: number, min: number, max: number) =>
    round2(clamp(Math.round(val / step) * step, min, max));

  let nextHalfX = current.halfWidthX;
  let nextHalfZ = current.halfDepthZ;

  const touchesX =
    handle === "edge-px" ||
    handle === "edge-nx" ||
    handle.startsWith("corner-");
  const touchesZ =
    handle === "edge-pz" ||
    handle === "edge-nz" ||
    handle.startsWith("corner-");

  if (touchesX) {
    nextHalfX = snapDim(
      Math.abs(localX),
      STORY3D_GRID_LIMITS.minHalfX,
      STORY3D_GRID_LIMITS.maxHalfX
    );
  }
  if (touchesZ) {
    nextHalfZ = snapDim(
      Math.abs(localZ),
      STORY3D_GRID_LIMITS.minHalfZ,
      STORY3D_GRID_LIMITS.maxHalfZ
    );
  }

  return { halfWidthX: nextHalfX, halfDepthZ: nextHalfZ };
}

/**
 * Computes the new grid Y-rotation in degrees when dragging a rotation handle around the origin.
 * In Three.js +Y rotation, increasing rotationDeg moves local +Z toward +X (atan2(x, z)).
 */
export function computeRotationDegFromWorldHit(params: {
  worldX: number;
  worldZ: number;
  startPointerAngleRad: number;
  startRotationDeg: number;
  snapToCardinals?: boolean;
}): number {
  const currentAngleRad = Math.atan2(params.worldX, params.worldZ);
  let deltaRad = currentAngleRad - params.startPointerAngleRad;
  while (deltaRad > Math.PI) deltaRad -= Math.PI * 2;
  while (deltaRad < -Math.PI) deltaRad += Math.PI * 2;
  const rawDeg = params.startRotationDeg + (deltaRad * 180) / Math.PI;
  if (params.snapToCardinals) {
    return snapRotationAngleDeg(rawDeg, 5);
  }
  return Math.round(normalizeGridRotationDeg(rawDeg, false));
}

/**
 * Clamps and snaps a world XZ position using the grid's current rotated bounds and minorStep.
 * When the grid is default (0°), this stays aligned with STAGE_DRAG_BOUNDS.
 */
export function clampAndSnapWorldXZInGrid(
  worldX: number,
  worldZ: number,
  grid: Pick<Story3DGridSettings, "halfWidthX" | "halfDepthZ" | "rotationDeg" | "minorStep">,
  snapEnabled: boolean
): { x: number; z: number } {
  const safeX = Number.isFinite(worldX) ? worldX : 0;
  const safeZ = Number.isFinite(worldZ) ? worldZ : 0;
  const local = worldToGridLocal(safeX, safeZ, grid.rotationDeg);
  const step = snapEnabled ? Math.max(0.05, grid.minorStep) : STAGE_FREE_STEP;
  const clampedLocalX = clamp(
    Math.round(local.x / step) * step,
    -grid.halfWidthX,
    grid.halfWidthX
  );
  const clampedLocalZ = clamp(
    Math.round(local.z / step) * step,
    -grid.halfDepthZ,
    grid.halfDepthZ
  );
  return gridLocalToWorld(clampedLocalX, clampedLocalZ, grid.rotationDeg);
}

/**
 * Computes world-space axis-aligned envelope for inspector sliders given current grid size & rotation.
 */
export function computeGridWorldEnvelope(
  grid: Pick<Story3DGridSettings, "halfWidthX" | "halfDepthZ" | "rotationDeg">
): { minX: number; maxX: number; minZ: number; maxZ: number } {
  const rad = (grid.rotationDeg * Math.PI) / 180;
  const absC = Math.abs(Math.cos(rad));
  const absS = Math.abs(Math.sin(rad));
  const maxX = round2(grid.halfWidthX * absC + grid.halfDepthZ * absS);
  const maxZ = round2(grid.halfWidthX * absS + grid.halfDepthZ * absC);
  return { minX: -maxX, maxX, minZ: -maxZ, maxZ };
}

/**
 * Returns the visual handle placement distance for the rotation knobs outside the +/- Z edges.
 */
export function getRotateHandleOffsetZ(halfDepthZ: number): number {
  return round2(halfDepthZ + 0.68);
}

/**
 * Returns the shortest signed angle delta (in radians) from `fromRad` to `toRad` in [-PI, PI].
 */
export function shortestAngleDeltaRad(fromRad: number, toRad: number): number {
  let diff = (toRad - fromRad) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export interface RotatedGridZone {
  halfWidthX: number;
  halfDepthZ: number;
  rotationDeg: number;
}

export const DEFAULT_SOCIAL_ROAM_BOUNDS = {
  minX: -7.5,
  maxX: 7.5,
  minZ: -4.8,
  maxZ: 4.5,
} as const;

/**
 * Resolves the walkable/roamable XZ area for autonomous characters, wildlife, and vehicles.
 * When the user enables the stage grid or customizes its size/rotation, roaming follows the
 * exact configured grid rectangle (including rotation); otherwise it uses the generous default courtyard.
 */
export function resolveSocialRoamArea(
  grid?: Partial<Story3DGridSettings> | null,
  fallbackBounds: { minX: number; maxX: number; minZ: number; maxZ: number } = DEFAULT_SOCIAL_ROAM_BOUNDS
): {
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  gridZone?: RotatedGridZone;
} {
  if (!grid) {
    return { bounds: { ...fallbackBounds } };
  }
  const norm = normalizeGridSettings(grid);
  const hasCustomSizeOrRotation =
    Math.abs(norm.halfWidthX - DEFAULT_STORY3D_GRID_SETTINGS.halfWidthX) > 0.01 ||
    Math.abs(norm.halfDepthZ - DEFAULT_STORY3D_GRID_SETTINGS.halfDepthZ) > 0.01 ||
    Math.abs(norm.rotationDeg % 360) > 0.1;

  if (norm.enabled || hasCustomSizeOrRotation) {
    return {
      bounds: computeGridWorldEnvelope(norm),
      gridZone: {
        halfWidthX: norm.halfWidthX,
        halfDepthZ: norm.halfDepthZ,
        rotationDeg: norm.rotationDeg,
      },
    };
  }

  return { bounds: { ...fallbackBounds } };
}

