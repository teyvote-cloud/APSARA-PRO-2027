import type { Story3DActor, Story3DScene } from "./story3dState.ts";

export interface StageDragBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export const STAGE_DRAG_BOUNDS: Readonly<StageDragBounds> = {
  minX: -2.8,
  maxX: 2.8,
  minZ: -1.6,
  maxZ: 1.6,
};

export const STAGE_SNAP_STEP_DEFAULT = 0.25;
export const STAGE_FREE_STEP = 0.05;
export const STAGE_CLICK_THRESHOLD_PX = 6;
export const STAGE_HISTORY_MAX_STEPS = 30;

export interface ActorXZ {
  x: number;
  z: number;
}

export type ScenePositionSnapshot = Record<string, ActorXZ>;

export interface ScenePositionHistory {
  baseline: ScenePositionSnapshot;
  past: ScenePositionSnapshot[];
  future: ScenePositionSnapshot[];
}

export type StagePositionHistoryMap = Record<string, ScenePositionHistory>;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function roundToStep(value: number, step: number): number {
  if (!Number.isFinite(step) || step <= 0) return Number(value.toFixed(2));
  return Number((Math.round(value / step) * step).toFixed(2));
}

/**
 * Clamps and optionally snaps an actor ground-plane coordinate into walkable stage bounds.
 */
export function clampAndSnapStageXZ(
  rawX: number,
  rawZ: number,
  options?: {
    snapEnabled?: boolean;
    snapStep?: number;
    bounds?: StageDragBounds;
  }
): ActorXZ {
  const bounds = options?.bounds ?? STAGE_DRAG_BOUNDS;
  const snapEnabled = options?.snapEnabled ?? true;
  const step = snapEnabled ? (options?.snapStep ?? STAGE_SNAP_STEP_DEFAULT) : STAGE_FREE_STEP;
  const x = clamp(roundToStep(Number.isFinite(rawX) ? rawX : 0, step), bounds.minX, bounds.maxX);
  const z = clamp(roundToStep(Number.isFinite(rawZ) ? rawZ : 0, step), bounds.minZ, bounds.maxZ);
  return {
    x: Number(x.toFixed(2)),
    z: Number(z.toFixed(2)),
  };
}

/**
 * Computes pointer grab offset so dragging tall characters/wildlife never snaps their origin to the cursor.
 */
export function computeGrabOffset(
  actorX: number,
  actorZ: number,
  hitX: number,
  hitZ: number
): ActorXZ {
  return {
    x: actorX - hitX,
    z: actorZ - hitZ,
  };
}

/**
 * Applies grab offset, clamping, and optional snapping to a new ground-plane raycast hit.
 */
export function resolveDraggedActorXZ(params: {
  hitX: number;
  hitZ: number;
  grabOffset: ActorXZ;
  snapEnabled: boolean;
  snapStep?: number;
  bounds?: StageDragBounds;
}): ActorXZ {
  return clampAndSnapStageXZ(
    params.hitX + params.grabOffset.x,
    params.hitZ + params.grabOffset.z,
    {
      snapEnabled: params.snapEnabled,
      snapStep: params.snapStep,
      bounds: params.bounds,
    }
  );
}

/**
 * Distinguishes a quick actor-selection click from an intentional drag gesture.
 */
export function isDragBeyondThreshold(
  startX: number,
  startY: number,
  currentX: number,
  currentY: number,
  thresholdPx: number = STAGE_CLICK_THRESHOLD_PX
): boolean {
  return Math.hypot(currentX - startX, currentY - startY) > thresholdPx;
}

/**
 * Captures a compact actorId -> { x, z } snapshot of a scene.
 */
export function captureScenePositionSnapshot(actors: readonly Story3DActor[]): ScenePositionSnapshot {
  const snap: ScenePositionSnapshot = {};
  for (const actor of actors) {
    snap[actor.id] = {
      x: Number(actor.x.toFixed(2)),
      z: Number(actor.z.toFixed(2)),
    };
  }
  return snap;
}

/**
 * Compares two actor-position snapshots for practical coordinate equality.
 */
export function areSnapshotsEqual(
  a: ScenePositionSnapshot,
  b: ScenePositionSnapshot,
  eps: number = 0.005
): boolean {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const id of keysA) {
    const posA = a[id];
    const posB = b[id];
    if (!posB) return false;
    if (Math.abs(posA.x - posB.x) > eps || Math.abs(posA.z - posB.z) > eps) {
      return false;
    }
  }
  return true;
}

/**
 * Applies a snapshot to a scene's actors, preserving unrelated properties and any newly added actors.
 */
export function applySnapshotToScene(
  scene: Story3DScene,
  snapshot: ScenePositionSnapshot
): Story3DScene {
  return {
    ...scene,
    actors: scene.actors.map((actor) => {
      if (actor.locked) return actor;
      const saved = snapshot[actor.id];
      if (!saved) return actor;
      const clamped = clampAndSnapStageXZ(saved.x, saved.z, { snapEnabled: false });
      return {
        ...actor,
        x: clamped.x,
        z: clamped.z,
      };
    }),
  };
}

export function createInitialSceneHistory(actors: readonly Story3DActor[]): ScenePositionHistory {
  return {
    baseline: captureScenePositionSnapshot(actors),
    past: [],
    future: [],
  };
}

/**
 * Records a previous snapshot onto a scene's Undo stack when a commit actually changes coordinates.
 */
export function pushScenePositionHistory(
  historyMap: StagePositionHistoryMap,
  sceneId: string,
  previousSnapshot: ScenePositionSnapshot,
  nextSnapshot: ScenePositionSnapshot,
  maxSteps: number = STAGE_HISTORY_MAX_STEPS
): StagePositionHistoryMap {
  if (areSnapshotsEqual(previousSnapshot, nextSnapshot)) {
    return historyMap;
  }
  const existing = historyMap[sceneId] ?? {
    baseline: { ...previousSnapshot },
    past: [],
    future: [],
  };
  const nextPast = [...existing.past, previousSnapshot];
  const trimmedPast =
    nextPast.length > maxSteps ? nextPast.slice(nextPast.length - maxSteps) : nextPast;
  return {
    ...historyMap,
    [sceneId]: {
      baseline: existing.baseline,
      past: trimmedPast,
      future: [],
    },
  };
}

export interface HistoryStepResult {
  historyMap: StagePositionHistoryMap;
  targetSnapshot: ScenePositionSnapshot | null;
}

/**
 * Steps backward one position change for the active scene.
 */
export function undoScenePosition(
  historyMap: StagePositionHistoryMap,
  sceneId: string,
  currentSnapshot: ScenePositionSnapshot
): HistoryStepResult {
  const existing = historyMap[sceneId];
  if (!existing || existing.past.length === 0) {
    return { historyMap, targetSnapshot: null };
  }
  const targetSnapshot = existing.past[existing.past.length - 1];
  const nextPast = existing.past.slice(0, -1);
  const nextFuture = [currentSnapshot, ...existing.future].slice(0, STAGE_HISTORY_MAX_STEPS);
  return {
    historyMap: {
      ...historyMap,
      [sceneId]: {
        baseline: existing.baseline,
        past: nextPast,
        future: nextFuture,
      },
    },
    targetSnapshot,
  };
}

/**
 * Steps forward one undone position change for the active scene.
 */
export function redoScenePosition(
  historyMap: StagePositionHistoryMap,
  sceneId: string,
  currentSnapshot: ScenePositionSnapshot
): HistoryStepResult {
  const existing = historyMap[sceneId];
  if (!existing || existing.future.length === 0) {
    return { historyMap, targetSnapshot: null };
  }
  const targetSnapshot = existing.future[0];
  const nextFuture = existing.future.slice(1);
  const nextPast = [...existing.past, currentSnapshot].slice(-STAGE_HISTORY_MAX_STEPS);
  return {
    historyMap: {
      ...historyMap,
      [sceneId]: {
        baseline: existing.baseline,
        past: nextPast,
        future: nextFuture,
      },
    },
    targetSnapshot,
  };
}

/**
 * Resets a scene back to its baseline layout while keeping the reset undoable.
 */
export function resetScenePositionHistory(
  historyMap: StagePositionHistoryMap,
  sceneId: string,
  currentSnapshot: ScenePositionSnapshot
): HistoryStepResult {
  const existing = historyMap[sceneId];
  if (!existing || areSnapshotsEqual(currentSnapshot, existing.baseline)) {
    return { historyMap, targetSnapshot: null };
  }
  return {
    historyMap: pushScenePositionHistory(historyMap, sceneId, currentSnapshot, existing.baseline),
    targetSnapshot: existing.baseline,
  };
}
