import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  STORY3D_CAMERA_TRANSITIONS,
  STORY3D_CLASSIC_TRANSITIONS,
  STORY3D_CONCRETE_TRANSITIONS,
  STORY3D_GRAPHIC_TRANSITIONS,
  STORY3D_TRANSITION_CATALOG,
  STORY3D_TRANSITION_IDS,
  computeCameraTransitionTransform,
  computePlaybackTransitionPhase,
  computeTransitionCover,
  isClassicSmoothTransition,
  isContinuousCameraTransition,
  normalizeTransitionStyle,
  resolveEffectiveTransitionStyle,
  resolveJumpTransitionMs,
  resolvePreviewTransitionMs,
  resolveTransitionDurationSec,
} from "./story3dTransitions.ts";

describe("story3dTransitions", () => {
  it("contains 6 classic smooth styles, 4 continuous camera styles, 8 graphic styles, auto modes, and none", () => {
    assert.equal(STORY3D_CLASSIC_TRANSITIONS.length, 6);
    assert.equal(STORY3D_CAMERA_TRANSITIONS.length, 4);
    assert.equal(STORY3D_GRAPHIC_TRANSITIONS.length, 8);
    assert.equal(STORY3D_CONCRETE_TRANSITIONS.length, 18);
    assert.equal(STORY3D_TRANSITION_IDS.length, 22);
    for (const id of STORY3D_TRANSITION_IDS) {
      assert.ok(STORY3D_TRANSITION_CATALOG[id].labelKm.length > 0);
    }
    assert.equal(normalizeTransitionStyle("invalid_x"), "auto_variety");
    assert.equal(normalizeTransitionStyle("soft_dissolve"), "soft_dissolve");
    assert.equal(normalizeTransitionStyle("auto_classic"), "auto_classic");
    assert.equal(normalizeTransitionStyle("camera_glide"), "camera_glide");
    assert.equal(normalizeTransitionStyle("auto_camera"), "auto_camera");
    assert.equal(isClassicSmoothTransition("soft_dissolve"), true);
    assert.equal(isClassicSmoothTransition("smooth_blur"), true);
    assert.equal(isClassicSmoothTransition("fade_white"), true);
    assert.equal(isClassicSmoothTransition("gentle_slide"), true);
    assert.equal(isClassicSmoothTransition("soft_curtain"), true);
    assert.equal(isClassicSmoothTransition("warm_glow_fade"), true);
    assert.equal(isClassicSmoothTransition("camera_glide"), false);
    assert.equal(isClassicSmoothTransition("fade_black"), false);
    assert.equal(isContinuousCameraTransition("camera_glide"), true);
    assert.equal(isContinuousCameraTransition("camera_whip_pan"), true);
    assert.equal(isContinuousCameraTransition("camera_dolly_through"), true);
    assert.equal(isContinuousCameraTransition("camera_orbit_flow"), true);
    assert.equal(isContinuousCameraTransition("soft_dissolve"), false);
    assert.equal(isContinuousCameraTransition("fade_black"), false);
    assert.equal(isContinuousCameraTransition("none"), false);
  });

  it("cycles distinct styles automatically in auto_classic, auto_camera, and auto_variety modes and respects per-scene overrides", () => {
    const classicPicked = Array.from({ length: 6 }, (_, idx) =>
      resolveEffectiveTransitionStyle("auto_classic", idx)
    );
    assert.equal(new Set(classicPicked).size, 6);
    for (const id of classicPicked) {
      assert.equal(isClassicSmoothTransition(id), true);
    }
    assert.notEqual(
      resolveEffectiveTransitionStyle("auto_classic", 5),
      resolveEffectiveTransitionStyle("auto_classic", 6)
    );

    const camPicked = Array.from({ length: 4 }, (_, idx) =>
      resolveEffectiveTransitionStyle("auto_camera", idx)
    );
    assert.equal(new Set(camPicked).size, 4);
    for (const id of camPicked) {
      assert.equal(isContinuousCameraTransition(id), true);
    }
    assert.notEqual(
      resolveEffectiveTransitionStyle("auto_camera", 3),
      resolveEffectiveTransitionStyle("auto_camera", 4)
    );

    const allPicked = Array.from({ length: 18 }, (_, idx) =>
      resolveEffectiveTransitionStyle("auto_variety", idx)
    );
    assert.equal(new Set(allPicked).size, 18);
    for (let i = 1; i < allPicked.length; i += 1) {
      assert.notEqual(allPicked[i], allPicked[i - 1]);
    }
    assert.equal(resolveEffectiveTransitionStyle("auto_classic", 0, "warm_glow_fade"), "warm_glow_fade");
    assert.equal(resolveEffectiveTransitionStyle("auto_camera", 0, "lotus_split"), "lotus_split");
    assert.equal(resolveEffectiveTransitionStyle("camera_glide", 1, "auto_camera"), "camera_whip_pan");
    assert.equal(resolveEffectiveTransitionStyle("curtain_wipe", 2, "none"), "none");
  });

  it("computes smooth coverage, gentle classic durations, continuous durations, and zero-jerk camera motion offsets", () => {
    assert.equal(computeTransitionCover(0), 0);
    assert.equal(computeTransitionCover(1), 0);
    assert.equal(computeTransitionCover(0.5), 1);
    assert.ok(computeTransitionCover(0.25) > 0.4 && computeTransitionCover(0.25) < 0.6);

    assert.equal(computePlaybackTransitionPhase(3, 6, 0.44), 0);
    const openPhase = computePlaybackTransitionPhase(0.11, 6, 0.44);
    assert.ok(openPhase > 0.5 && openPhase < 1);
    const closePhase = computePlaybackTransitionPhase(5.89, 6, 0.44);
    assert.ok(closePhase > 0 && closePhase < 0.5);

    assert.ok(resolveTransitionDurationSec("soft_dissolve") > resolveTransitionDurationSec("fade_black"));
    assert.ok(resolveJumpTransitionMs("smooth_blur") > resolveJumpTransitionMs("flash_gold"));
    assert.ok(resolvePreviewTransitionMs("warm_glow_fade") > resolvePreviewTransitionMs("slide_left"));
    assert.ok(resolveTransitionDurationSec("camera_glide") > resolveTransitionDurationSec("soft_dissolve"));
    assert.ok(resolveJumpTransitionMs("camera_orbit_flow") > resolveJumpTransitionMs("flash_gold"));
    assert.ok(resolvePreviewTransitionMs("camera_dolly_through") > resolvePreviewTransitionMs("slide_left"));

    const idle = computeCameraTransitionTransform("camera_glide", 0);
    assert.equal(idle.active, false);
    assert.equal(idle.dampingLambdaScale, 1);

    const exitWhip = computeCameraTransitionTransform("camera_whip_pan", 0.45);
    const enterWhip = computeCameraTransitionTransform("camera_whip_pan", 0.55);
    assert.equal(exitWhip.active, true);
    assert.equal(enterWhip.active, true);
    // Momentum flips sign cleanly across the cut so exit motion carries into entry motion.
    assert.ok(exitWhip.posOffset[0] > 0);
    assert.ok(enterWhip.posOffset[0] < 0);
    assert.ok(exitWhip.dampingLambdaScale < 0.8);
    assert.ok(enterWhip.blurPx > 2);

    const graphic = computeCameraTransitionTransform("flash_gold", 0.5);
    assert.equal(graphic.active, false);
    assert.equal(graphic.blurPx, 0);

    const classic = computeCameraTransitionTransform("soft_dissolve", 0.5);
    assert.equal(classic.active, false);
    assert.equal(classic.blurPx, 0);
  });
});
