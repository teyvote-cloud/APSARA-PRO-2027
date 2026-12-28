import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_STORY3D_ACTOR_NAVIGATION,
  computeActorCollisionRadius,
  createActorNavRuntime,
  describeNavigationPromptEn,
  isActorNavigationActive,
  normalizeActorNavigation,
  stepActorNavigation,
} from "./story3dNavigation.ts";

describe("story3dNavigation", () => {
  it("normalizes navigation settings safely with defaults and bounds", () => {
    const def = normalizeActorNavigation(undefined);
    assert.deepEqual(def, DEFAULT_STORY3D_ACTOR_NAVIGATION);
    assert.equal(isActorNavigationActive(def), false);

    const clamped = normalizeActorNavigation({
      mode: "patrol",
      speed: 99,
      distance: 0.1,
      avoidObstacles: true,
      avoidSide: "left",
      avoidDistance: 10,
    });
    assert.equal(clamped.mode, "patrol");
    assert.equal(clamped.speed, 2.4);
    assert.equal(clamped.distance, 0.6);
    assert.equal(clamped.avoidSide, "left");
    assert.equal(clamped.avoidDistance, 2.2);
    assert.equal(isActorNavigationActive(clamped), true);
  });

  it("moves actors smoothly forward and backward along their facing vector", () => {
    const fwdNav = normalizeActorNavigation({ mode: "forward", speed: 1.0 });
    const fwdRt = createActorNavRuntime(0, -1, 0, fwdNav); // yaw=0 faces +Z
    for (let i = 0; i < 20; i += 1) {
      stepActorNavigation({
        runtime: fwdRt,
        nav: fwdNav,
        ownRadius: 0.4,
        obstacles: [],
        dt: 0.05,
      });
    }
    assert.ok(fwdRt.z > -0.2, `Expected forward +Z progress, got ${fwdRt.z}`);
    assert.ok(fwdRt.signedSpeed > 0.5);

    const backNav = normalizeActorNavigation({ mode: "backward", speed: 1.0 });
    const backRt = createActorNavRuntime(0, 0.8, 0, backNav);
    for (let i = 0; i < 20; i += 1) {
      stepActorNavigation({
        runtime: backRt,
        nav: backNav,
        ownRadius: 0.4,
        obstacles: [],
        dt: 0.05,
      });
    }
    assert.ok(backRt.z < 0.0, `Expected backward -Z progress, got ${backRt.z}`);
    assert.ok(backRt.signedSpeed < -0.5);
  });

  it("detects an obstacle directly in front and smoothly steers around it without clipping", () => {
    const nav = normalizeActorNavigation({
      mode: "forward",
      speed: 1.1,
      avoidObstacles: true,
      avoidSide: "auto",
      avoidDistance: 1.1,
    });
    const rt = createActorNavRuntime(0, -1.2, 0, nav);
    const obstacle = { id: "blocker", x: 0, z: 0, radius: 0.5 };
    const ownRadius = computeActorCollisionRadius("vehicle", 1);

    let sawAvoidance = false;
    let maxLateral = 0;
    let minCenterDist = Number.POSITIVE_INFINITY;

    for (let i = 0; i < 65; i += 1) {
      const step = stepActorNavigation({
        runtime: rt,
        nav,
        ownRadius,
        obstacles: [obstacle],
        dt: 0.04,
        isVehicle: true,
      });
      if (step.avoiding) sawAvoidance = true;
      maxLateral = Math.max(maxLateral, Math.abs(step.x));
      minCenterDist = Math.min(minCenterDist, Math.hypot(step.x - obstacle.x, step.z - obstacle.z));
    }

    assert.equal(sawAvoidance, true, "Expected obstacle ahead to trigger avoidance");
    assert.ok(maxLateral > 0.35, `Expected clear lateral detour, got maxLateral=${maxLateral}`);
    assert.ok(
      minCenterDist >= (ownRadius + obstacle.radius) * 0.9,
      `Expected no clipping through obstacle, got minDist=${minCenterDist}`
    );
  });

  it("honors explicit left and right detour side preferences", () => {
    const leftNav = normalizeActorNavigation({
      mode: "forward",
      speed: 1.0,
      avoidObstacles: true,
      avoidSide: "left",
      avoidDistance: 1.1,
    });
    const rightNav = normalizeActorNavigation({
      mode: "forward",
      speed: 1.0,
      avoidObstacles: true,
      avoidSide: "right",
      avoidDistance: 1.1,
    });
    const obs = [{ id: "blocker", x: 0, z: 0, radius: 0.45 }];

    const leftRt = createActorNavRuntime(0, -1.1, 0, leftNav);
    const rightRt = createActorNavRuntime(0, -1.1, 0, rightNav);
    for (let i = 0; i < 30; i += 1) {
      stepActorNavigation({ runtime: leftRt, nav: leftNav, ownRadius: 0.4, obstacles: obs, dt: 0.04 });
      stepActorNavigation({ runtime: rightRt, nav: rightNav, ownRadius: 0.4, obstacles: obs, dt: 0.04 });
    }
    // Facing +Z, left is -X and right is +X
    assert.ok(leftRt.x < -0.2, `Expected left detour (-X), got x=${leftRt.x}`);
    assert.ok(rightRt.x > 0.2, `Expected right detour (+X), got x=${rightRt.x}`);
  });

  it("reverses cleanly in patrol mode and emits English prompt phrasing", () => {
    const nav = normalizeActorNavigation({
      mode: "patrol",
      speed: 1.2,
      distance: 1.4,
      avoidObstacles: true,
    });
    const rt = createActorNavRuntime(0, 0, 0, nav);
    let sawReverse = false;
    for (let i = 0; i < 60; i += 1) {
      const res = stepActorNavigation({
        runtime: rt,
        nav,
        ownRadius: 0.35,
        obstacles: [],
        dt: 0.05,
      });
      if (res.moveDir === -1) sawReverse = true;
    }
    assert.equal(sawReverse, true, "Expected patrol mode to reverse after reaching half distance");
    assert.ok(describeNavigationPromptEn(nav).includes("patrolling"));
    assert.ok(describeNavigationPromptEn(nav).includes("dodging"));
    assert.equal(describeNavigationPromptEn({ mode: "off" }), "");
  });

  it("smoothly turns around 180° and completes a full 360° cycle in turn_around mode", () => {
    const nav = normalizeActorNavigation({
      mode: "forward",
      turnStyle: "turn_around",
      speed: 1.4,
      distance: 1.2,
      avoidObstacles: true,
    });
    const rt = createActorNavRuntime(0, -0.5, 0, nav);
    let sawTurning = false;
    let sawFlippedHeading = false;
    let sawForwardReturn = false;

    for (let i = 0; i < 180; i += 1) {
      const res = stepActorNavigation({
        runtime: rt,
        nav,
        ownRadius: 0.35,
        obstacles: [],
        dt: 0.04,
      });
      if (res.turning) sawTurning = true;
      if (res.headingDeg > 140 && res.headingDeg < 220) sawFlippedHeading = true;
      if (res.moveDir === -1 && res.facingSpeed > 0.3) sawForwardReturn = true;
    }

    assert.equal(sawTurning, true, "Expected smooth 180° turn phase");
    assert.equal(sawFlippedHeading, true, "Expected actor heading to rotate ~180° on return leg");
    assert.equal(sawForwardReturn, true, "Expected actor to walk forward along return heading");
    assert.ok(describeNavigationPromptEn(nav).includes("360-degree"));
  });

  it("walks/drives continuously through a full 360° loop while avoiding obstacles", () => {
    const nav = normalizeActorNavigation({
      mode: "forward",
      turnStyle: "loop_360",
      speed: 1.3,
      distance: 1.8,
      avoidObstacles: true,
    });
    const rt = createActorNavRuntime(0, 0, 0, nav);
    const seenQuadrants = new Set<number>();
    const obs = [{ id: "pillar", x: 0.9, z: 0.0, radius: 0.35 }];

    for (let i = 0; i < 220; i += 1) {
      const res = stepActorNavigation({
        runtime: rt,
        nav,
        ownRadius: 0.35,
        obstacles: obs,
        dt: 0.04,
      });
      const q = Math.floor(res.headingDeg / 90) % 4;
      seenQuadrants.add(q);
      const dist = Math.hypot(res.x - obs[0].x, res.z - obs[0].z);
      assert.ok(dist >= 0.6, `Should never clip obstacle during 360° loop, got dist=${dist}`);
    }

    assert.equal(seenQuadrants.size, 4, `Expected full 360° heading sweep across 4 quadrants, got ${[...seenQuadrants]}`);
    assert.ok(describeNavigationPromptEn(nav).includes("360-degree loop"));
  });

  it("roams across the full stage when fullStage is true and stays inside the drag box when false", () => {
    const fullNav = normalizeActorNavigation({
      mode: "forward",
      turnStyle: "reverse",
      speed: 2.0,
      distance: 12.0,
      fullStage: true,
    });
    const fullRt = createActorNavRuntime(0, 0, Math.PI / 2, fullNav); // facing +X
    for (let i = 0; i < 60; i += 1) {
      stepActorNavigation({
        runtime: fullRt,
        nav: fullNav,
        ownRadius: 0.35,
        obstacles: [],
        dt: 0.05,
      });
    }
    assert.ok(fullRt.x > 4.5, `Expected fullStage actor to walk past 4.5m, got x=${fullRt.x}`);
    assert.ok(describeNavigationPromptEn(fullNav).includes("full stage"));

    const confinedNav = normalizeActorNavigation({
      mode: "forward",
      turnStyle: "reverse",
      speed: 2.0,
      distance: 12.0,
      fullStage: false,
    });
    const confinedRt = createActorNavRuntime(0, 0, Math.PI / 2, confinedNav);
    for (let i = 0; i < 60; i += 1) {
      stepActorNavigation({
        runtime: confinedRt,
        nav: confinedNav,
        ownRadius: 0.35,
        obstacles: [],
        dt: 0.05,
      });
    }
    assert.ok(
      confinedRt.x <= 2.8,
      `Expected confined actor to stay inside STAGE_DRAG_BOUNDS (<=2.8), got x=${confinedRt.x}`
    );
  });

  it("applies environmental speedMultiplier and reports avoidingObstacleLabelKm when dodging named objects", () => {
    const nav = normalizeActorNavigation({
      mode: "forward",
      turnStyle: "reverse",
      speed: 1.2,
      distance: 6.0,
      avoidObstacles: true,
    });
    const dryRt = createActorNavRuntime(0, 0, 0, nav);
    const wetRt = createActorNavRuntime(0, 0, 0, nav);
    for (let i = 0; i < 20; i += 1) {
      stepActorNavigation({ runtime: dryRt, nav, ownRadius: 0.35, obstacles: [], dt: 0.04, speedMultiplier: 1.0 });
      stepActorNavigation({ runtime: wetRt, nav, ownRadius: 0.35, obstacles: [], dt: 0.04, speedMultiplier: 0.65 });
    }
    assert.ok(wetRt.z < dryRt.z * 0.78, `Expected wading actor to move slower (${wetRt.z} vs ${dryRt.z})`);

    const dodgeRt = createActorNavRuntime(0, 0, 0, nav);
    const res = stepActorNavigation({
      runtime: dodgeRt,
      nav,
      ownRadius: 0.35,
      obstacles: [{ id: "house_1", x: 0.0, z: 1.0, radius: 0.45, labelKm: "ផ្ទះអ្នកភូមិខ្មែរ" }],
      dt: 0.04,
    });
    assert.equal(res.avoiding, true);
    assert.equal(res.avoidingObstacleLabelKm, "ផ្ទះអ្នកភូមិខ្មែរ");
  });
});
