import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_SOCIAL_ROAM_BOUNDS,
  DEFAULT_STORY3D_GRID_SETTINGS,
  STORY3D_GRID_LIMITS,
  clampAndSnapWorldXZInGrid,
  computeGridWorldEnvelope,
  computeResizedGridFromLocalHit,
  computeRotationDegFromWorldHit,
  gridLocalToWorld,
  isDefaultGridTransform,
  normalizeGridRotationDeg,
  normalizeGridSettings,
  resolveSocialRoamArea,
  snapRotationAngleDeg,
  worldToGridLocal,
} from "./story3dGrid.ts";

describe("story3dGrid", () => {
  it("normalizes grid settings and clamps out-of-range values safely", () => {
    const out = normalizeGridSettings({
      enabled: true,
      halfWidthX: 99,
      halfDepthZ: -5,
      rotationDeg: 360,
      minorStep: 0.01,
      majorStep: 0.2,
      opacity: 5,
    });
    assert.equal(out.enabled, true);
    assert.equal(out.halfWidthX, STORY3D_GRID_LIMITS.maxHalfX);
    assert.equal(out.halfDepthZ, STORY3D_GRID_LIMITS.minHalfZ);
    assert.equal(out.rotationDeg, 360);
    assert.equal(out.minorStep, STORY3D_GRID_LIMITS.minMinorStep);
    assert.equal(out.majorStep, STORY3D_GRID_LIMITS.minMajorStep);
    assert.equal(out.opacity, STORY3D_GRID_LIMITS.maxOpacity);
    assert.equal(isDefaultGridTransform(DEFAULT_STORY3D_GRID_SETTINGS), true);
    assert.equal(isDefaultGridTransform(out), false);
  });

  it("wraps rotations cleanly while supporting explicit 180° and 360°", () => {
    assert.equal(normalizeGridRotationDeg(-90), 270);
    assert.equal(normalizeGridRotationDeg(180), 180);
    assert.equal(normalizeGridRotationDeg(540), 180);
    assert.equal(normalizeGridRotationDeg(360, true), 360);
    assert.equal(normalizeGridRotationDeg(360, false), 0);

    assert.equal(snapRotationAngleDeg(177.2), 180);
    assert.equal(snapRotationAngleDeg(357.5), 0);
    assert.equal(snapRotationAngleDeg(92.4), 90);
    assert.equal(snapRotationAngleDeg(21), 21);
  });

  it("round-trips world and grid-local XZ coordinates accurately across 0/90/180/270/360°", () => {
    for (const deg of [0, 45, 90, 180, 270, 360]) {
      const world = gridLocalToWorld(2.5, -1.25, deg);
      const local = worldToGridLocal(world.x, world.z, deg);
      assert.ok(Math.abs(local.x - 2.5) < 0.02, `x mismatch at ${deg}°: ${local.x}`);
      assert.ok(Math.abs(local.z - -1.25) < 0.02, `z mismatch at ${deg}°: ${local.z}`);
    }
    const r180 = gridLocalToWorld(2, 1, 180);
    assert.deepEqual(r180, { x: -2, z: -1 });
    const r90 = gridLocalToWorld(0, 3, 90);
    assert.deepEqual(r90, { x: 3, z: 0 });
  });

  it("resizes grid dimensions from edge and corner drag handles", () => {
    const base = { halfWidthX: 2.8, halfDepthZ: 1.6, minorStep: 0.25 };
    const edgeX = computeResizedGridFromLocalHit("edge-px", 6.12, 9.9, base, true);
    assert.deepEqual(edgeX, { halfWidthX: 6, halfDepthZ: 1.6 });

    const edgeZ = computeResizedGridFromLocalHit("edge-nz", 9.9, -4.38, base, true);
    assert.deepEqual(edgeZ, { halfWidthX: 2.8, halfDepthZ: 4.5 });

    const corner = computeResizedGridFromLocalHit("corner-px-pz", 5.2, 3.8, base, true);
    assert.deepEqual(corner, { halfWidthX: 5.25, halfDepthZ: 3.75 });
  });

  it("computes rotation angle from world pointer drag toward 180° and 360°", () => {
    // Dragging +Z knob from angle 0 to -Z (angle PI) rotates grid 180°
    const deg180 = computeRotationDegFromWorldHit({
      worldX: 0,
      worldZ: -3,
      startPointerAngleRad: 0,
      startRotationDeg: 0,
      snapToCardinals: true,
    });
    assert.equal(deg180, 180);

    // Dragging 90° clockwise from 90° reaches 180°
    const degAdd = computeRotationDegFromWorldHit({
      worldX: 3,
      worldZ: 0,
      startPointerAngleRad: 0,
      startRotationDeg: 90,
      snapToCardinals: true,
    });
    assert.equal(degAdd, 180);

    // Slight wobble near 180° snaps cleanly
    const degSnap = computeRotationDegFromWorldHit({
      worldX: 0.12,
      worldZ: -3.2,
      startPointerAngleRad: 0,
      startRotationDeg: 0,
      snapToCardinals: true,
    });
    assert.equal(degSnap, 180);
  });

  it("clamps and snaps actor world XZ inside expanded and rotated grids", () => {
    const expanded = {
      halfWidthX: 6,
      halfDepthZ: 4,
      rotationDeg: 0,
      minorStep: 0.5,
    };
    assert.deepEqual(clampAndSnapWorldXZInGrid(4.74, -2.2, expanded, true), { x: 4.5, z: -2 });
    assert.deepEqual(clampAndSnapWorldXZInGrid(9.9, 9.9, expanded, true), { x: 6, z: 4 });

    const rotated90 = {
      halfWidthX: 6,
      halfDepthZ: 2,
      rotationDeg: 90,
      minorStep: 0.5,
    };
    const env = computeGridWorldEnvelope(rotated90);
    assert.deepEqual(env, { minX: -2, maxX: 2, minZ: -6, maxZ: 6 });
    const clampedRot = clampAndSnapWorldXZInGrid(5, 5, rotated90, true);
    assert.deepEqual(clampedRot, { x: 2, z: 5 });
  });

  it("resolves social roam area from configured stage grid size, toggle, and rotation", () => {
    const untouched = resolveSocialRoamArea(DEFAULT_STORY3D_GRID_SETTINGS);
    assert.deepEqual(untouched.bounds, DEFAULT_SOCIAL_ROAM_BOUNDS);
    assert.equal(untouched.gridZone, undefined);

    const enabledDefault = resolveSocialRoamArea({
      ...DEFAULT_STORY3D_GRID_SETTINGS,
      enabled: true,
    });
    assert.deepEqual(enabledDefault.bounds, {
      minX: -DEFAULT_STORY3D_GRID_SETTINGS.halfWidthX,
      maxX: DEFAULT_STORY3D_GRID_SETTINGS.halfWidthX,
      minZ: -DEFAULT_STORY3D_GRID_SETTINGS.halfDepthZ,
      maxZ: DEFAULT_STORY3D_GRID_SETTINGS.halfDepthZ,
    });
    assert.deepEqual(enabledDefault.gridZone, {
      halfWidthX: DEFAULT_STORY3D_GRID_SETTINGS.halfWidthX,
      halfDepthZ: DEFAULT_STORY3D_GRID_SETTINGS.halfDepthZ,
      rotationDeg: 0,
    });

    const fullStageHiddenOverlay = resolveSocialRoamArea({
      ...DEFAULT_STORY3D_GRID_SETTINGS,
      enabled: false,
      halfWidthX: 12,
      halfDepthZ: 12,
      rotationDeg: 45,
    });
    assert.ok(fullStageHiddenOverlay.bounds.maxX > 16);
    assert.deepEqual(fullStageHiddenOverlay.gridZone, {
      halfWidthX: 12,
      halfDepthZ: 12,
      rotationDeg: 45,
    });
  });
});

