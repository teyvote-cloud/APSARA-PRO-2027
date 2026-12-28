import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_STORY3D_DOF,
  DEFAULT_STORY3D_ORBIT,
  computeActorLiveFocusWorld,
  computeCinematicOrbitPose,
  computeCinematicStagePanPose,
  computeDofOpticalParams,
  dampAngle,
  dampScalar,
  describeFocusDofPromptEn,
  findDeerAndElephantActors,
  normalizeCameraFocusTarget,
  normalizeDofSettings,
  normalizeOrbitSettings,
  resolveWildlifeFocusTarget,
} from "./story3dCamera.ts";
import { createStory3DFromTemplate } from "./story3dState.ts";

describe("story3dCamera", () => {
  it("normalizes focus target, DoF, and orbit settings safely", () => {
    assert.equal(normalizeCameraFocusTarget("deer"), "deer");
    assert.equal(normalizeCameraFocusTarget("elephant"), "elephant");
    assert.equal(normalizeCameraFocusTarget("pair"), "pair");
    assert.equal(normalizeCameraFocusTarget("invalid"), "auto");

    const dof = normalizeDofSettings({ enabled: true, strength: 4, autoFocus: false, manualFocusDist: 0.1 });
    assert.equal(dof.enabled, true);
    assert.equal(dof.strength, 1);
    assert.equal(dof.autoFocus, false);
    assert.equal(dof.manualFocusDist, 1.2);

    const orbit = normalizeOrbitSettings({ autoOrbit: false, speed: 99, elevationDeg: 2, distanceScale: 5 });
    assert.equal(orbit.autoOrbit, false);
    assert.equal(orbit.speed, 0.6);
    assert.equal(orbit.elevationDeg, 8);
    assert.equal(orbit.distanceScale, 1.6);
  });

  it("damps scalars and wrapped angles smoothly regardless of step size", () => {
    const start = 0;
    const afterOne = dampScalar(start, 10, 6, 0.1);
    assert.ok(afterOne > 0 && afterOne < 10);
    // Two half-steps equal one full step for exact exponential damping
    const half = dampScalar(start, 10, 6, 0.05);
    const twoHalves = dampScalar(half, 10, 6, 0.05);
    assert.ok(Math.abs(afterOne - twoHalves) < 1e-9);

    // Shortest-arc angle wrap across +PI/-PI boundary
    const wrapped = dampAngle(Math.PI - 0.1, -Math.PI + 0.1, 10, 0.1);
    assert.ok(Math.abs(Math.atan2(Math.sin(wrapped - Math.PI), Math.cos(wrapped - Math.PI))) < 0.12);
  });

  it("finds and dynamically tracks walking deer and drinking elephant focus anchors", () => {
    const proj = createStory3DFromTemplate("wildlife_dawn_drink");
    const sc = proj.scenes[0];
    const pair = findDeerAndElephantActors(sc);
    assert.ok(pair.deer);
    assert.ok(pair.elephant);

    const earlyDeer = computeActorLiveFocusWorld(pair.deer!, pair.deerIndex, 0.2, sc.durationSec);
    const drinkDeer = computeActorLiveFocusWorld(pair.deer!, pair.deerIndex, sc.durationSec * 0.58, sc.durationSec);
    assert.ok(drinkDeer.drinkIntensity > earlyDeer.drinkIntensity);
    // Focus Y lowers smoothly toward water as deer dips head to drink
    assert.ok(drinkDeer.point[1] < earlyDeer.point[1]);

    const deerFocus = resolveWildlifeFocusTarget(sc, "deer", sc.durationSec * 0.58, sc.durationSec);
    const eleFocus = resolveWildlifeFocusTarget(sc, "elephant", sc.durationSec * 0.58, sc.durationSec);
    const pairFocus = resolveWildlifeFocusTarget(sc, "pair", sc.durationSec * 0.58, sc.durationSec);

    assert.equal(deerFocus.resolvedKind, "deer");
    assert.equal(eleFocus.resolvedKind, "elephant");
    assert.equal(pairFocus.resolvedKind, "pair");
    assert.ok(pairFocus.suggestedDistance > deerFocus.suggestedDistance);
    assert.ok(deerFocus.focusPoint[0] < eleFocus.focusPoint[0]);
    assert.ok(pairFocus.focusPoint[0] > deerFocus.focusPoint[0]);
    assert.ok(pairFocus.focusPoint[0] < eleFocus.focusPoint[0]);
  });

  it("computes spherical cinematic orbit poses clamped safely above water", () => {
    const poseFront = computeCinematicOrbitPose({
      focusPoint: [0, 0.7, 0],
      azimuthRad: 0,
      elevationDeg: 18,
      distance: 4.0,
    });
    const poseSide = computeCinematicOrbitPose({
      focusPoint: [0, 0.7, 0],
      azimuthRad: Math.PI / 2,
      elevationDeg: 18,
      distance: 4.0,
    });
    assert.ok(poseFront.pos[2] > 3.5);
    assert.ok(poseSide.pos[0] > 3.5);
    assert.ok(Math.abs(poseSide.pos[2]) < 1e-6);

    const lowClamp = computeCinematicOrbitPose({
      focusPoint: [0, 0.1, 0],
      azimuthRad: 0,
      elevationDeg: 6,
      distance: 2.0,
      minY: 0.48,
    });
    assert.ok(lowClamp.pos[1] >= 0.48);
  });

  it("computes optical DoF parameters and shallow-lens prompt phrasing", () => {
    const off = computeDofOpticalParams({
      dof: { ...DEFAULT_STORY3D_DOF, enabled: false },
      liveFocusDistance: 3.4,
      isWildlifeFocus: true,
      focusRange: 0.72,
      drinkIntensity: 0.8,
    });
    assert.equal(off.active, false);
    assert.equal(off.maxBlur, 0);

    const on = computeDofOpticalParams({
      dof: { ...DEFAULT_STORY3D_DOF, enabled: true, strength: 0.85 },
      liveFocusDistance: 2.9,
      isWildlifeFocus: true,
      focusRange: 0.72,
      drinkIntensity: 0.9,
    });
    assert.equal(on.active, true);
    assert.ok(Math.abs(on.focusDistance - 2.9) < 1e-3);
    assert.ok(on.aperture > 0.005);
    assert.ok(on.maxBlur > 0.01);
    assert.match(on.fStopLabel, /^f\/\d/);

    const manual = computeDofOpticalParams({
      dof: { ...DEFAULT_STORY3D_DOF, enabled: true, autoFocus: false, manualFocusDist: 6.2 },
      liveFocusDistance: 2.9,
      isWildlifeFocus: true,
      focusRange: 0.72,
      drinkIntensity: 0.5,
    });
    assert.equal(manual.focusDistance, 6.2);

    const proj = createStory3DFromTemplate("wildlife_dawn_drink");
    const sc = {
      ...proj.scenes[0],
      cameraFocus: "deer" as const,
      dof: { ...DEFAULT_STORY3D_DOF, enabled: true, strength: 0.8 },
      orbitSettings: { ...DEFAULT_STORY3D_ORBIT, autoOrbit: true },
    };
    const promptPart = describeFocusDofPromptEn(sc);
    assert.match(promptPart, /walking spotted deer/i);
    assert.match(promptPart, /shallow depth-of-field/i);
    assert.match(promptPart, /bokeh/i);
  });

  it("computes smooth bounded cinematic stage panning poses safely above ground", () => {
    const p0 = computeCinematicStagePanPose(0);
    const p1 = computeCinematicStagePanPose(0.5);
    const pPeak = computeCinematicStagePanPose((Math.PI / 2) / 0.24);
    const pOther = computeCinematicStagePanPose((3 * Math.PI / 2) / 0.24);

    assert.ok(Number.isFinite(p0.pos[0]) && Number.isFinite(p0.pos[1]) && Number.isFinite(p0.pos[2]));
    assert.ok(Number.isFinite(p0.fov) && p0.fov > 40 && p0.fov < 48);
    // Smooth continuity on small step
    assert.ok(Math.abs(p1.pos[0] - p0.pos[0]) < 0.6);
    // Wide symmetric horizontal sweep left and right
    assert.ok(pPeak.pos[0] > 1.5);
    assert.ok(pOther.pos[0] < -1.5);
    // Clamped safely above ground/water
    const low = computeCinematicStagePanPose(12, { baseY: 1.1, minY: 0.9 });
    assert.ok(low.pos[1] >= 0.9);
  });
});
