import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  FENCE_LINE_BASE_SPANS,
  FENCE_LINE_PROP_TYPES,
  GATE_LINE_BASE_SPANS,
  GATE_LINE_PROP_TYPES,
  appendFenceLinePoint,
  buildFencePropsFromLine,
  computeFenceLineStats,
  computeFenceSegmentRotationDeg,
  isPointClosingLoop,
  makeRectangleFencePoints,
  snapFenceLinePoint,
} from "./story3dFenceLine.ts";
import { DEFAULT_STORY3D_GRID_SETTINGS } from "./story3dGrid.ts";
import { normalizeStory3DSceneProp } from "./story3dSceneProps.ts";

describe("story3dFenceLine", () => {
  it("computes exact Y-rotation angles matching Three.js local +X alignment", () => {
    assert.equal(computeFenceSegmentRotationDeg(0, 0, 4, 0), 0);
    assert.equal(computeFenceSegmentRotationDeg(0, 0, 0, 4), 270);
    assert.equal(computeFenceSegmentRotationDeg(4, 0, 0, 0), 180);
    assert.equal(computeFenceSegmentRotationDeg(0, 4, 0, 0), 90);
  });

  it("ignores accidental duplicate points and detects loop closing near start vertex", () => {
    let pts = appendFenceLinePoint([], { x: 0, z: 0 });
    pts = appendFenceLinePoint(pts, { x: 0.1, z: 0.05 });
    assert.equal(pts.length, 1);

    pts = appendFenceLinePoint(pts, { x: 4, z: 0 });
    pts = appendFenceLinePoint(pts, { x: 4, z: 4 });
    assert.equal(pts.length, 3);
    assert.equal(isPointClosingLoop(pts, { x: 0.2, z: -0.2 }), true);
    assert.equal(isPointClosingLoop(pts, { x: 2, z: 2 }), false);

    const snapped = snapFenceLinePoint(1.12, -2.38, { ...DEFAULT_STORY3D_GRID_SETTINGS, minorStep: 0.5 }, true);
    assert.equal(snapped.x, 1);
    assert.equal(snapped.z, -2.5);
  });

  it("builds seamless edge-aligned fence panels with uniform height and exact span fitting", () => {
    const plan = buildFencePropsFromLine(
      [
        { x: 0, z: 0 },
        { x: 6.36, z: 0 },
        { x: 6.36, z: 5.0 },
      ],
      { fenceType: "fence_khmer_wood", scale: 1 }
    );
    assert.equal(plan.segmentCount, 2);
    assert.equal(plan.gateCount, 0);
    assert.equal(plan.fenceCount, 5); // 3 on 6.36m edge (2.12*3) + 2 on 5.0m edge

    // First edge panels sit at 1.06, 3.18, 5.30 with exact scale=1, rotation=0°
    const edge1 = plan.props.slice(0, 3);
    assert.equal(edge1[0].x, 1.06);
    assert.equal(edge1[1].x, 3.18);
    assert.equal(edge1[2].x, 5.3);
    edge1.forEach((p) => {
      assert.equal(p.rotationDeg, 0);
      assert.equal(p.scale, 1);
      assert.equal(p.scaleX, undefined);
    });

    // Second edge (5.0m along +Z) uses 2 panels with uniform height scale=1 and scaleX stretched evenly
    const edge2 = plan.props.slice(3);
    assert.equal(edge2.length, 2);
    edge2.forEach((p) => {
      assert.equal(p.rotationDeg, 270);
      assert.equal(p.scale, 1);
      assert.ok(typeof p.scaleX === "number" && Math.abs(p.scaleX - 2.5 / 2.12) < 0.02);
    });

    // Ensure normalizeStory3DSceneProp preserves scaleX cleanly
    const normalized = normalizeStory3DSceneProp(edge2[0]);
    assert.ok(normalized);
    assert.equal(normalized.scaleX, edge2[0].scaleX);
  });

  it("closes a rectangular yard and centers an entrance gate cleanly on the longest edge", () => {
    const rect = makeRectangleFencePoints(4.5, 3.0, 0);
    const stats = computeFenceLineStats(rect, true);
    assert.equal(stats.segmentCount, 4);
    assert.equal(stats.isClosed, true);
    assert.equal(stats.totalLengthM, 30);

    const plan = buildFencePropsFromLine(rect, {
      fenceType: "fence_brick_wall",
      gateType: "gate_khmer_arch",
      closed: true,
      scale: 1,
    });
    assert.equal(plan.gateCount, 1);
    const gate = plan.props.find((p) => p.propType === "gate_khmer_arch");
    assert.ok(gate);
    assert.equal(gate.doorOpen, true);
    assert.equal(Math.abs(gate.x), 0);
    assert.equal(Math.abs(gate.z), 3);

    // Every fence and gate catalog entry has a valid positive span
    FENCE_LINE_PROP_TYPES.forEach((ft) => assert.ok(FENCE_LINE_BASE_SPANS[ft] > 1.5));
    GATE_LINE_PROP_TYPES.forEach((gt) => assert.ok(GATE_LINE_BASE_SPANS[gt] > 1.5));
  });
});
