import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  STAGE_DRAG_BOUNDS,
  STAGE_HISTORY_MAX_STEPS,
  applySnapshotToScene,
  areSnapshotsEqual,
  captureScenePositionSnapshot,
  clampAndSnapStageXZ,
  computeGrabOffset,
  createInitialSceneHistory,
  isDragBeyondThreshold,
  pushScenePositionHistory,
  redoScenePosition,
  resetScenePositionHistory,
  resolveDraggedActorXZ,
  undoScenePosition,
} from "./story3dStageDrag.ts";
import { createStory3DFromTemplate } from "./story3dState.ts";

describe("story3dStageDrag", () => {
  it("clamps coordinates into walkable bounds and applies optional 0.25m snapping", () => {
    const snapped = clampAndSnapStageXZ(1.13, -0.62, { snapEnabled: true });
    assert.deepEqual(snapped, { x: 1.25, z: -0.5 });

    const free = clampAndSnapStageXZ(1.13, -0.62, { snapEnabled: false });
    assert.deepEqual(free, { x: 1.15, z: -0.6 });

    const clamped = clampAndSnapStageXZ(99, -99, { snapEnabled: true });
    assert.equal(clamped.x, STAGE_DRAG_BOUNDS.maxX);
    assert.equal(clamped.z, STAGE_DRAG_BOUNDS.minZ);

    const nanSafe = clampAndSnapStageXZ(Number.NaN, Number.POSITIVE_INFINITY, { snapEnabled: true });
    assert.deepEqual(nanSafe, { x: 0, z: 0 });
  });

  it("preserves pointer grab offset so tall characters never jump to the cursor", () => {
    const offset = computeGrabOffset(-1.0, 0.25, -0.65, 0.55);
    // Moving cursor by (+0.5, -0.3) moves actor by (+0.5, -0.3)
    const next = resolveDraggedActorXZ({
      hitX: -0.15,
      hitZ: 0.25,
      grabOffset: offset,
      snapEnabled: true,
    });
    assert.deepEqual(next, { x: -0.5, z: 0 });
  });

  it("distinguishes quick selection clicks from drag gestures", () => {
    assert.equal(isDragBeyondThreshold(100, 100, 104, 103), false); // 5px <= 6px
    assert.equal(isDragBeyondThreshold(100, 100, 108, 100), true); // 8px > 6px
  });

  it("tracks per-scene Undo, Redo, and Reset history immutably and caps depth", () => {
    const proj = createStory3DFromTemplate("wildlife_dawn_drink");
    const sc0 = proj.scenes[0];
    const deer = sc0.actors[0];
    const ele = sc0.actors[1];

    const baseSnap = captureScenePositionSnapshot(sc0.actors);
    let history = { [sc0.id]: createInitialSceneHistory(sc0.actors) };

    const moved1 = {
      ...baseSnap,
      [deer.id]: { x: -1.5, z: 0.5 },
    };
    history = pushScenePositionHistory(history, sc0.id, baseSnap, moved1);
    assert.equal(history[sc0.id].past.length, 1);

    // Pushing an identical snapshot is a no-op
    const unchanged = pushScenePositionHistory(history, sc0.id, moved1, moved1);
    assert.equal(unchanged, history);

    const moved2 = {
      ...moved1,
      [ele.id]: { x: 1.75, z: -0.25 },
    };
    history = pushScenePositionHistory(history, sc0.id, moved1, moved2);
    assert.equal(history[sc0.id].past.length, 2);

    // Undo back to moved1
    const u1 = undoScenePosition(history, sc0.id, moved2);
    assert.deepEqual(u1.targetSnapshot, moved1);
    history = u1.historyMap;
    assert.equal(history[sc0.id].future.length, 1);

    // Redo back to moved2
    const r1 = redoScenePosition(history, sc0.id, moved1);
    assert.deepEqual(r1.targetSnapshot, moved2);
    history = r1.historyMap;

    // Apply snapshot to scene preserves unrelated actor fields
    const applied = applySnapshotToScene(sc0, moved2);
    assert.equal(applied.actors[0].x, -1.5);
    assert.equal(applied.actors[0].action, deer.action);
    assert.equal(applied.actors[1].x, 1.75);

    // Reset returns to baseline and is undoable
    const reset = resetScenePositionHistory(history, sc0.id, moved2);
    assert.deepEqual(reset.targetSnapshot, baseSnap);
    assert.equal(areSnapshotsEqual(reset.targetSnapshot!, baseSnap), true);
    const undoReset = undoScenePosition(reset.historyMap, sc0.id, baseSnap);
    assert.deepEqual(undoReset.targetSnapshot, moved2);

    // Verify history cap
    let capHist = { [sc0.id]: createInitialSceneHistory(sc0.actors) };
    let prev = baseSnap;
    for (let i = 1; i <= STAGE_HISTORY_MAX_STEPS + 10; i += 1) {
      const next = { ...prev, [deer.id]: { x: Number((-2 + i * 0.05).toFixed(2)), z: 0 } };
      capHist = pushScenePositionHistory(capHist, sc0.id, prev, next);
      prev = next;
    }
    assert.equal(capHist[sc0.id].past.length, STAGE_HISTORY_MAX_STEPS);

    // Verify scene isolation (undo on other scene does nothing)
    const otherUndo = undoScenePosition(history, "other-scene-id", moved2);
    assert.equal(otherUndo.targetSnapshot, null);

    // Verify locked actors keep their pinned position when restoring snapshots
    const withLocked = {
      ...sc0,
      actors: [
        { ...sc0.actors[0], x: 1.25, z: -0.75, locked: true },
        sc0.actors[1],
      ],
    };
    const afterRestore = applySnapshotToScene(withLocked, baseSnap);
    assert.equal(afterRestore.actors[0].x, 1.25);
    assert.equal(afterRestore.actors[0].z, -0.75);
    assert.equal(afterRestore.actors[0].locked, true);
  });
});
