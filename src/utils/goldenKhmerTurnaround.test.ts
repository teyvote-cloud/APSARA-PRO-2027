import test from "node:test";
import assert from "node:assert/strict";
import {
  GOLDEN_KHMER_SPRITE_URLS,
  computeTurnaroundSecondaryMotion,
  normalizeRelativeYaw,
  selectTurnaroundPose,
} from "./goldenKhmerTurnaround.ts";

test("selectTurnaroundPose maps 360 degree yaw angles accurately with left/right mirroring", () => {
  assert.deepEqual(selectTurnaroundPose(0), { pose: "front", flipX: false, normalizedYaw: 0 });
  assert.equal(selectTurnaroundPose(0.2).pose, "front");
  assert.equal(selectTurnaroundPose(-0.2).pose, "front");

  assert.deepEqual(selectTurnaroundPose(Math.PI / 4), {
    pose: "threequarter",
    flipX: false,
    normalizedYaw: Math.PI / 4,
  });
  assert.deepEqual(selectTurnaroundPose(-Math.PI / 4), {
    pose: "threequarter",
    flipX: true,
    normalizedYaw: -Math.PI / 4,
  });

  assert.equal(selectTurnaroundPose(Math.PI / 2).pose, "side");
  assert.equal(selectTurnaroundPose(Math.PI / 2).flipX, false);
  assert.equal(selectTurnaroundPose(-Math.PI / 2).pose, "side");
  assert.equal(selectTurnaroundPose(-Math.PI / 2).flipX, true);

  assert.equal(selectTurnaroundPose(Math.PI).pose, "back");
  assert.equal(selectTurnaroundPose(-Math.PI + 0.1).pose, "back");
  assert.equal(selectTurnaroundPose(Math.PI * 3).pose, "back");
});

test("normalizeRelativeYaw wraps angles cleanly into (-PI, PI]", () => {
  assert.ok(Math.abs(normalizeRelativeYaw(Math.PI * 2)) < 1e-9);
  assert.ok(Math.abs(normalizeRelativeYaw(-Math.PI * 2.5) + Math.PI / 2) < 1e-9);
});

test("sprite URLs cover all 4 cutout turnaround PNG assets", () => {
  assert.equal(GOLDEN_KHMER_SPRITE_URLS.front, "/assets/golden_khmer_3d/boy_front.png");
  assert.equal(GOLDEN_KHMER_SPRITE_URLS.threequarter, "/assets/golden_khmer_3d/boy_threequarter.png");
  assert.equal(GOLDEN_KHMER_SPRITE_URLS.side, "/assets/golden_khmer_3d/boy_side.png");
  assert.equal(GOLDEN_KHMER_SPRITE_URLS.back, "/assets/golden_khmer_3d/boy_back.png");
});

test("computeTurnaroundSecondaryMotion amplifies bounce and golden halo during speaking/walking", () => {
  const idle = computeTurnaroundSecondaryMotion({
    timeSec: 0,
    leftLegX: 0,
    bodyOffsetY: 0,
    bodyTiltZ: 0,
    mouthOpen: 0,
    crownGlow: 0,
    wandGlow: 0,
    squashX: 1,
    squashY: 1,
  });
  const active = computeTurnaroundSecondaryMotion({
    timeSec: 0.19,
    leftLegX: 0.65,
    bodyOffsetY: 0.1,
    bodyTiltZ: 0.15,
    mouthOpen: 0.85,
    crownGlow: 0.9,
    wandGlow: 0.7,
    squashX: 0.96,
    squashY: 1.05,
  });
  assert.ok(active.bobY > idle.bobY);
  assert.ok(active.haloOpacity > idle.haloOpacity);
  assert.ok(Math.abs(active.rockZ) > 0.01);
});
