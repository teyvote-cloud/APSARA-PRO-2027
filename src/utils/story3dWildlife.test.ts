import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DOLL_CHARACTER_IDS } from "./roamingDollState.ts";
import { STORY3D_VEHICLE_IDS } from "./story3dVehicles.ts";
import {
  STORY3D_CHARACTER_IDS,
  STORY3D_WILDLIFE_IDS,
  applyWalkGaitToWildlifePose,
  computeWildlifePoseAtTime,
  getStory3DCharacterMeta,
  isStory3DWildlifeCharacterId,
  isValidStory3DCharacterId,
} from "./story3dWildlife.ts";

function assertFinitePose(pose: ReturnType<typeof computeWildlifePoseAtTime>): void {
  const nums = [
    pose.cycleProgress,
    pose.forwardOffset,
    pose.sideOffset,
    pose.bodyY,
    pose.bodyPitchX,
    pose.bodyRollZ,
    pose.yawOffset,
    pose.breathScaleY,
    pose.breathScaleXZ,
    pose.neckPitchX,
    pose.neckYawY,
    pose.headPitchX,
    pose.headYawY,
    pose.headRollZ,
    ...pose.trunkSegPitchX,
    pose.trunkSwayZ,
    pose.earFlapL,
    pose.earFlapR,
    pose.tailSwingY,
    pose.tailLiftX,
    pose.blinkScale,
    pose.drinkIntensity,
    ...pose.legs.flatMap((l) => [l.hipPitchX, l.kneePitchX]),
  ];
  for (const v of nums) {
    assert.ok(Number.isFinite(v), `Expected finite pose value, got ${v}`);
  }
}

describe("story3dWildlife", () => {
  it("registers all 20 wildlife actors without mutating desktop DOLL_CHARACTER_IDS", () => {
    assert.deepEqual(STORY3D_WILDLIFE_IDS, [
      "wildlife_deer",
      "wildlife_elephant",
      "wildlife_eagle",
      "wildlife_tiger_cub",
      "wildlife_monkey",
      "wildlife_tiger",
      "wildlife_crocodile",
      "wildlife_muntjac",
      "wildlife_rabbit",
      "wildlife_wolf",
      "wildlife_bear",
      "wildlife_owl",
      "wildlife_snake",
      "wildlife_bird_family",
      "wildlife_elephant_family",
      "wildlife_khmer_kite_boy",
      "wildlife_khmer_girl_sampeah",
      "wildlife_grandma_child",
      "wildlife_youth_rain",
      "wildlife_child_rain",
    ]);
    for (const wId of STORY3D_WILDLIFE_IDS) {
      assert.ok(!DOLL_CHARACTER_IDS.includes(wId as never));
      assert.equal(isStory3DWildlifeCharacterId(wId), true);
      assert.equal(isValidStory3DCharacterId(wId), true);
      assert.equal(getStory3DCharacterMeta(wId).isWildlife, true);
    }
    assert.equal(
      STORY3D_CHARACTER_IDS.length,
      DOLL_CHARACTER_IDS.length + 20 + STORY3D_VEHICLE_IDS.length,
    );
    assert.equal(isStory3DWildlifeCharacterId("khmer_krama_man"), false);
    assert.equal(isValidStory3DCharacterId("khmer_krama_man"), true);
    assert.equal(isValidStory3DCharacterId("unknown_id"), false);

    assert.ok(getStory3DCharacterMeta("wildlife_deer").nameKm.includes("ក្តាន់"));
    assert.ok(getStory3DCharacterMeta("wildlife_elephant").nameKm.includes("ដំរី"));
    assert.ok(getStory3DCharacterMeta("wildlife_eagle").nameKm.includes("ឥន្ទ្រី"));
    assert.ok(getStory3DCharacterMeta("wildlife_tiger_cub").nameKm.includes("កូនខ្លា"));
    assert.ok(getStory3DCharacterMeta("wildlife_monkey").nameKm.includes("កូនស្វា"));
    assert.ok(getStory3DCharacterMeta("wildlife_tiger").nameKm.includes("ខ្លាធំ"));
    assert.ok(getStory3DCharacterMeta("wildlife_crocodile").nameKm.includes("ក្រពើ"));
    assert.ok(getStory3DCharacterMeta("wildlife_muntjac").nameKm.includes("ឈ្លូស"));
    assert.ok(getStory3DCharacterMeta("wildlife_rabbit").nameKm.includes("ទន្សាយ"));
    assert.ok(getStory3DCharacterMeta("wildlife_wolf").nameKm.includes("ឆ្កែចចក"));
    assert.ok(getStory3DCharacterMeta("wildlife_bear").nameKm.includes("ខ្លាឃ្មុំ"));
    assert.ok(getStory3DCharacterMeta("wildlife_owl").nameKm.includes("ទីទុយ"));
    assert.ok(getStory3DCharacterMeta("wildlife_snake").nameKm.includes("ពស់"));
    assert.ok(getStory3DCharacterMeta("wildlife_bird_family").nameKm.includes("មេបក្សី"));
    assert.ok(getStory3DCharacterMeta("wildlife_elephant_family").nameKm.includes("មេដំរី"));
    assert.ok(getStory3DCharacterMeta("wildlife_khmer_kite_boy").nameKm.includes("ក្មេងក្រមា"));
    assert.ok(getStory3DCharacterMeta("wildlife_khmer_girl_sampeah").nameKm.includes("ក្មេងស្រី"));
    assert.ok(getStory3DCharacterMeta("wildlife_grandma_child").nameKm.includes("យាយ & ចៅ"));
    assert.ok(getStory3DCharacterMeta("wildlife_youth_rain").nameKm.includes("យុវជន"));
    assert.ok(getStory3DCharacterMeta("wildlife_child_rain").nameKm.includes("កុមារ"));
  });

  it("drives all 4 smooth walk_drink phases for deer with water contact and breathing", () => {
    const dur = 10;
    const approach = computeWildlifePoseAtTime("wildlife_deer", "walk_drink", 1.2, dur, 0);
    const dip = computeWildlifePoseAtTime("wildlife_deer", "walk_drink", 3.8, dur, 0);
    const drink = computeWildlifePoseAtTime("wildlife_deer", "walk_drink", 5.5, dur, 0);
    const raise = computeWildlifePoseAtTime("wildlife_deer", "walk_drink", 8.8, dur, 0);

    for (const p of [approach, dip, drink, raise]) {
      assertFinitePose(p);
    }

    assert.equal(approach.phase, "approach");
    assert.ok(approach.forwardOffset < 0);
    assert.ok(Math.abs(approach.legs[0].hipPitchX) > 0.01);

    assert.equal(dip.phase, "dip");
    assert.ok(dip.neckPitchX > approach.neckPitchX);

    assert.equal(drink.phase, "drink");
    assert.ok(drink.neckPitchX > 0.8);
    assert.ok(drink.drinkIntensity > 0.6);

    assert.equal(raise.phase, "raise_breathe");
    assert.ok(raise.neckPitchX < drink.neckPitchX);
    assert.ok(raise.drinkIntensity < 0.2);
  });

  it("drives articulated trunk uncurling and drinking phases for elephant", () => {
    const dur = 10.5;
    const approach = computeWildlifePoseAtTime("wildlife_elephant", "walk_drink", 1.5, dur, 0);
    const dip = computeWildlifePoseAtTime("wildlife_elephant", "walk_drink", 4.2, dur, 0);
    const drink = computeWildlifePoseAtTime("wildlife_elephant", "walk_drink", 6.2, dur, 0);
    const raise = computeWildlifePoseAtTime("wildlife_elephant", "walk_drink", 9.2, dur, 0);

    for (const p of [approach, dip, drink, raise]) {
      assertFinitePose(p);
    }

    assert.equal(approach.phase, "approach");
    assert.ok(approach.forwardOffset < 0);
    assert.equal(dip.phase, "dip");
    assert.equal(drink.phase, "drink");
    assert.ok(drink.drinkIntensity > 0.6);
    assert.ok(drink.trunkSegPitchX[0] > raise.trunkSegPitchX[0]);

    assert.equal(raise.phase, "raise_breathe");
    assert.ok(raise.drinkIntensity < 0.2);
  });

  it("drives articulated 3-phase soar_glide flight cycle for eagle with wing symmetry and fanning tail", () => {
    const dur = 9.5;
    const beat = computeWildlifePoseAtTime("wildlife_eagle", "soar_glide", 1.2, dur, 0);
    const glide = computeWildlifePoseAtTime("wildlife_eagle", "soar_glide", 4.6, dur, 0);
    const bank = computeWildlifePoseAtTime("wildlife_eagle", "soar_glide", 7.8, dur, 0);

    for (const p of [beat, glide, bank]) {
      assertFinitePose(p);
      assert.equal(p.drinkIntensity, 0);
      assert.ok(p.bodyY > 1.2);
      assert.ok(Number.isFinite(p.wingFlapL) && Number.isFinite(p.wingFlapR));
      assert.ok(Math.abs((p.wingFlapL ?? 0) + (p.wingFlapR ?? 0)) < 1e-6);
      assert.ok(Math.abs((p.wingFoldL ?? 0) + (p.wingFoldR ?? 0)) < 1e-6);
    }

    assert.equal(beat.phase, "wingbeat");
    assert.equal(glide.phase, "soar_glide");
    assert.ok((glide.tailFanScale ?? 1) > 1.15);
    assert.equal(bank.phase, "bank_turn");
    assert.ok(Math.abs(bank.bodyRollZ) > 0.01);
  });

  it("drives 4-phase playful romp animation for tiger cub and monkey", () => {
    const dur = 8.0; // cycleDur = 6.8
    for (const id of ["wildlife_tiger_cub", "wildlife_monkey"] as const) {
      const crouch = computeWildlifePoseAtTime(id, "play_fight", 0.8, dur, 0);
      const pounce = computeWildlifePoseAtTime(id, "play_fight", 2.6, dur, 0);
      const dodge = computeWildlifePoseAtTime(id, "play_fight", 4.4, dur, 0);
      const tumble = computeWildlifePoseAtTime(id, "play_fight", 6.0, dur, 0);

      for (const p of [crouch, pounce, dodge, tumble]) {
        assertFinitePose(p);
        assert.equal(p.drinkIntensity, 0);
      }

      assert.equal(crouch.phase, "crouch_bow");
      assert.equal(pounce.phase, "pounce_hop");
      assert.ok(pounce.bodyY > 0.15);
      assert.equal(dodge.phase, "dodge_wiggle");
      assert.equal(tumble.phase, "tumble_cheer");
    }
  });

  it("drives 4-phase intense stalk_hunt ambush animation for adult tiger and crocodile", () => {
    const dur = 9.0; // cycleDur = 8.1
    for (const id of ["wildlife_tiger", "wildlife_crocodile"] as const) {
      const gaze = computeWildlifePoseAtTime(id, "stalk_hunt", 1.0, dur, 0);
      const creep = computeWildlifePoseAtTime(id, "stalk_hunt", 3.5, dur, 0);
      const coil = computeWildlifePoseAtTime(id, "stalk_hunt", 5.8, dur, 0);
      const lunge = computeWildlifePoseAtTime(id, "stalk_hunt", 7.1, dur, 0);

      for (const p of [gaze, creep, coil, lunge]) {
        assertFinitePose(p);
        assert.ok(Number.isFinite(p.jawOpen) && (p.jawOpen ?? 0) >= 0);
        assert.ok(Number.isFinite(p.browIntensity) && (p.browIntensity ?? 0) > 0.6);
        assert.ok(Number.isFinite(p.pupilScaleX) && (p.pupilScaleX ?? 1) <= 1.0);
        assert.ok(Math.abs(p.headYawY) < 0.2);
      }

      assert.equal(gaze.phase, "lock_gaze");
      assert.equal(creep.phase, "creep_stalk");
      assert.ok(creep.forwardOffset > gaze.forwardOffset);
      assert.equal(coil.phase, "coil_ready");
      assert.ok((coil.browIntensity ?? 0) >= 0.99);
      assert.ok((coil.jawOpen ?? 0) > gaze.jawOpen!);
      assert.equal(lunge.phase, "lunge_settle");
      if (id === "wildlife_crocodile") {
        assert.ok(creep.drinkIntensity > 0.4);
      } else {
        assert.equal(creep.drinkIntensity, 0);
      }
    }
  });

  it("drives 4-phase alert_flee animation with perking ears and streaming escape sprint for muntjac and wild rabbit", () => {
    const dur = 8.0; // cycleDur = 7.04
    for (const id of ["wildlife_muntjac", "wildlife_rabbit"] as const) {
      const listen = computeWildlifePoseAtTime(id, "alert_flee", 0.9, dur, 0);
      const startle = computeWildlifePoseAtTime(id, "alert_flee", 2.6, dur, 0);
      const sprint = computeWildlifePoseAtTime(id, "alert_flee", 4.6, dur, 0);
      const settle = computeWildlifePoseAtTime(id, "alert_flee", 6.5, dur, 0);

      for (const p of [listen, startle, sprint, settle]) {
        assertFinitePose(p);
        assert.equal(p.drinkIntensity, 0);
        assert.ok(Number.isFinite(p.earPitchL) && Number.isFinite(p.earPitchR));
        assert.ok(Number.isFinite(p.noseTwitch));
      }

      assert.equal(listen.phase, "perk_listen");
      assert.ok((listen.earPitchL ?? 0) > 0.2);
      assert.equal(startle.phase, "startle_turn");
      assert.equal(startle.alarmTailPop, 1);
      assert.equal(sprint.phase, "sprint_flee");
      assert.ok((sprint.earPitchL ?? 0) < -0.5);
      assert.equal(settle.phase, "lookback_settle");
    }
  });

  it("drives 4-phase solo_roam_sit animation for lone wolf and solitary bear", () => {
    const dur = 10.0; // cycleDur = 9.2
    for (const id of ["wildlife_wolf", "wildlife_bear"] as const) {
      const walk = computeWildlifePoseAtTime(id, "solo_roam_sit", 1.6, dur, 0);
      const sitDown = computeWildlifePoseAtTime(id, "solo_roam_sit", 4.0, dur, 0);
      const reflect = computeWildlifePoseAtTime(id, "solo_roam_sit", 6.2, dur, 0);
      const rise = computeWildlifePoseAtTime(id, "solo_roam_sit", 8.6, dur, 0);

      for (const p of [walk, sitDown, reflect, rise]) {
        assertFinitePose(p);
        assert.equal(p.drinkIntensity, 0);
      }

      assert.equal(walk.phase, "solo_walk");
      assert.equal(sitDown.phase, "pause_sit");
      assert.equal(reflect.phase, "seated_reflect");
      assert.ok(reflect.bodyPitchX < -0.3);
      assert.ok(reflect.bodyY < -0.1);
      if (id === "wildlife_wolf") {
        assert.ok((reflect.jawOpen ?? 0) > 0.05);
      }
      assert.equal(rise.phase, "rise_resume");
    }
  });

  it("drives 4-phase slow_turn_glow animation with glowing eyes and slow head swivel for owl and snake", () => {
    const dur = 10.0; // cycleDur = 9.4
    for (const id of ["wildlife_owl", "wildlife_snake"] as const) {
      const watch = computeWildlifePoseAtTime(id, "slow_turn_glow", 1.0, dur, 0);
      const turnL = computeWildlifePoseAtTime(id, "slow_turn_glow", 3.6, dur, 0);
      const turnR = computeWildlifePoseAtTime(id, "slow_turn_glow", 6.4, dur, 0);
      const lock = computeWildlifePoseAtTime(id, "slow_turn_glow", 8.6, dur, 0);

      for (const p of [watch, turnL, turnR, lock]) {
        assertFinitePose(p);
        assert.equal(p.drinkIntensity, 0);
        assert.ok((p.eyeGlow ?? 0) > 0.5);
      }

      assert.equal(watch.phase, "still_watch");
      assert.equal(turnL.phase, "slow_turn_left");
      assert.ok(turnL.headYawY > 0.3);
      assert.equal(turnR.phase, "slow_turn_right");
      assert.ok(turnR.headYawY < 0.3);
      assert.equal(lock.phase, "lock_glow");
      assert.ok((lock.eyeGlow ?? 0) > 1.1);
      if (id === "wildlife_snake") {
        assert.ok(Array.isArray(turnL.spineWaves) && turnL.spineWaves.length === 4);
      }
    }
  });

  it("drives 4-phase nurture_care animation for mother bird feeding chicks and mother elephant caressing calf", () => {
    const dur = 10.0; // cycleDur = 9.2
    for (const id of ["wildlife_bird_family", "wildlife_elephant_family"] as const) {
      const gather = computeWildlifePoseAtTime(id, "nurture_care", 1.0, dur, 0);
      const reach = computeWildlifePoseAtTime(id, "nurture_care", 3.2, dur, 0);
      const feed = computeWildlifePoseAtTime(id, "nurture_care", 5.8, dur, 0);
      const settle = computeWildlifePoseAtTime(id, "nurture_care", 8.4, dur, 0);

      for (const p of [gather, reach, feed, settle]) {
        assertFinitePose(p);
        assert.equal(p.drinkIntensity, 0);
      }

      assert.equal(gather.phase, "gather_look");
      assert.equal(reach.phase, "reach_nurture");
      assert.equal(feed.phase, "feed_caress");
      assert.equal(settle.phase, "cuddle_settle");
      if (id === "wildlife_bird_family") {
        assert.ok((feed.babyMouthOpen ?? 0) > 0.5);
      } else {
        assert.ok((feed.babyBlinkScale ?? 1) < 0.4);
      }
    }
  });

  it("drives 4-phase kite_run animation for Khmer krama boy flying a kite", () => {
    const dur = 10.0; // cycleDur = 9.2
    const launch = computeWildlifePoseAtTime("wildlife_khmer_kite_boy", "kite_run", 1.4, dur, 0);
    const tug = computeWildlifePoseAtTime("wildlife_khmer_kite_boy", "kite_run", 4.0, dur, 0);
    const soar = computeWildlifePoseAtTime("wildlife_khmer_kite_boy", "kite_run", 6.4, dur, 0);
    const laugh = computeWildlifePoseAtTime("wildlife_khmer_kite_boy", "kite_run", 8.4, dur, 0);

    for (const p of [launch, tug, soar, laugh]) {
      assertFinitePose(p);
      assert.equal(p.drinkIntensity, 0);
      assert.ok((p.kiteAlt ?? 0) > 1.5);
      assert.ok(Number.isFinite(p.kramaWave));
      assert.ok(Number.isFinite(p.kiteSwayX));
      assert.ok(Number.isFinite(p.kiteRoll));
    }

    assert.equal(launch.phase, "run_launch");
    assert.equal(tug.phase, "tug_climb");
    assert.equal(soar.phase, "soar_glide_run");
    assert.equal(laugh.phase, "turn_laugh");
  });

  it("drives 4-phase sampeah_rest animation for Khmer girl and grandma-child duo", () => {
    const dur = 10.0; // cycleDur = 9.2
    for (const id of ["wildlife_khmer_girl_sampeah", "wildlife_grandma_child"] as const) {
      const rest = computeWildlifePoseAtTime(id, "sampeah_rest", 1.0, dur, 0);
      const raise = computeWildlifePoseAtTime(id, "sampeah_rest", 3.4, dur, 0);
      const bow = computeWildlifePoseAtTime(id, "sampeah_rest", 5.8, dur, 0);
      const serene = computeWildlifePoseAtTime(id, "sampeah_rest", 8.4, dur, 0);

      for (const p of [rest, raise, bow, serene]) {
        assertFinitePose(p);
        assert.equal(p.drinkIntensity, 0);
        assert.ok(Number.isFinite(p.sampeahMix));
        assert.ok(Number.isFinite(p.bowDepth));
      }

      assert.equal(rest.phase, "rest_breathe");
      assert.equal(raise.phase, "raise_sampeah");
      assert.ok((raise.sampeahMix ?? 0) > (rest.sampeahMix ?? 0));
      assert.equal(bow.phase, "bow_blessing");
      assert.equal(bow.sampeahMix, 1.0);
      assert.ok((bow.bowDepth ?? 0) > 0.5);
      if (id === "wildlife_grandma_child") {
        assert.ok((bow.grandmaBless ?? 0) > 0.7);
      }
      assert.equal(serene.phase, "serene_rest");
    }
  });

  it("drives 4-phase hug_knees_rain animation for youth and child watching falling rain", () => {
    const dur = 10.0; // cycleDur = 9.4
    for (const id of ["wildlife_youth_rain", "wildlife_child_rain"] as const) {
      const still = computeWildlifePoseAtTime(id, "hug_knees_rain", 1.2, dur, 0);
      const lookUp = computeWildlifePoseAtTime(id, "hug_knees_rain", 3.9, dur, 0);
      const sigh = computeWildlifePoseAtTime(id, "hug_knees_rain", 6.3, dur, 0);
      const rest = computeWildlifePoseAtTime(id, "hug_knees_rain", 8.4, dur, 0);

      for (const p of [still, lookUp, sigh, rest]) {
        assertFinitePose(p);
        assert.equal(p.drinkIntensity, 0);
        assert.ok((p.hugMix ?? 0) > 0.7);
        assert.ok(Number.isFinite(p.rainPhase) && (p.rainPhase ?? -1) >= 0 && (p.rainPhase ?? 2) < 1);
      }

      assert.equal(still.phase, "hug_still");
      assert.equal(lookUp.phase, "watch_rain_up");
      assert.ok((lookUp.rainLookUp ?? 0) > 0.5);
      assert.ok(lookUp.headPitchX < 0);
      assert.equal(sigh.phase, "sway_sigh");
      assert.equal(rest.phase, "rest_chin_knees");
    }
  });

  it("produces finite calm poses across fallback Story 3D actions", () => {
    for (const id of STORY3D_WILDLIFE_IDS) {
      for (const action of ["idle", "walk_center", "bow", "sit_rest", "turn_away", "cheer_hop", "wave", "talk", "soar_glide", "play_fight", "stalk_hunt", "alert_flee", "solo_roam_sit", "slow_turn_glow", "nurture_care", "kite_run", "sampeah_rest", "hug_knees_rain"]) {
        const pose = computeWildlifePoseAtTime(id, action, 2.4, 8, 0.5);
        assertFinitePose(pose);
      }
    }
  });

  it("animates lively leg, arm, wing, or spine walking gestures across all 20 wildlife and Khmer actors", () => {
    for (const id of STORY3D_WILDLIFE_IDS) {
      const a = applyWalkGaitToWildlifePose(id, computeWildlifePoseAtTime(id, "idle", 0.5, 8, 0), {
        traveledAccum: 0.25,
        facingSpeed: 1.0,
        steerAngle: 0.12,
        turning: false,
        timeSec: 0.5,
      });
      const b = applyWalkGaitToWildlifePose(id, computeWildlifePoseAtTime(id, "idle", 0.5, 8, 0), {
        traveledAccum: 0.95,
        facingSpeed: 1.0,
        steerAngle: -0.12,
        turning: false,
        timeSec: 1.2,
      });
      assertFinitePose(a);
      assertFinitePose(b);

      const legDelta =
        Math.abs(a.legs[0].hipPitchX - b.legs[0].hipPitchX) +
        Math.abs(a.legs[1].hipPitchX - b.legs[1].hipPitchX) +
        Math.abs(a.legs[0].kneePitchX - b.legs[0].kneePitchX);
      const wingDelta = Math.abs((a.wingFlapL ?? 0) - (b.wingFlapL ?? 0));
      const spineDelta = Math.abs((a.spineWaves?.[0] ?? 0) - (b.spineWaves?.[0] ?? 0));
      const armDelta = Math.abs((a.armSwingL ?? 0) - (b.armSwingL ?? 0));
      const bodyDelta = Math.abs(a.bodyRollZ - b.bodyRollZ) + Math.abs(a.bodyY - b.bodyY);
      assert.ok(
        legDelta + wingDelta + spineDelta + armDelta + bodyDelta > 0.08,
        `Expected lively walk gesture motion for ${id}`
      );
    }
  });
});
