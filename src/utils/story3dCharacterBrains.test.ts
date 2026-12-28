import test from "node:test";
import assert from "node:assert/strict";
import { DOLL_EMOTIONS } from "./emotionCatalog.ts";
import { DOLL_CHARACTER_IDS } from "./roamingDollState.ts";
import { STORY3D_WILDLIFE_IDS } from "./story3dWildlife.ts";
import { STORY3D_VEHICLE_IDS } from "./story3dVehicles.ts";
import {
  ALL_CHARACTER_BRAIN_PROFILES,
  DAILY_LIFE_SOURCE_ASSET,
  HUMAN_DAILY_LIFE_ROUTINE,
  getCharacterBrainProfile,
  getCharacterBrainStats,
} from "./story3dCharacterBrains.ts";
import {
  advanceDailyLifeRoutineStep,
  createSocialActorRuntime,
  findActiveSocialSpeaker,
  stepSocialActorBehavior,
  type SocialPeerSnapshot,
} from "./story3dSocialLife.ts";
import {
  buildPromptSpecFromLiveSocialActor,
  evaluatePromptAssemblerRules,
} from "./promptAssemblerWorkflow.ts";

test("all 304 catalog characters (252 dolls + 20 wildlife + 32 vehicles) have unique brain profiles", () => {
  const stats = getCharacterBrainStats();
  assert.equal(stats.dolls, 252);
  assert.equal(stats.wildlife, 20);
  assert.equal(stats.vehicles, 32);
  assert.equal(stats.total, 304);

  const emotionSet = new Set<string>(DOLL_EMOTIONS);
  const allIds = [...DOLL_CHARACTER_IDS, ...STORY3D_WILDLIFE_IDS, ...STORY3D_VEHICLE_IDS];
  assert.equal(allIds.length, 304);

  for (const id of allIds) {
    const profile = ALL_CHARACTER_BRAIN_PROFILES[id];
    assert.ok(profile, `Missing brain profile for ${id}`);
    assert.equal(profile.characterId, id);
    assert.ok(profile.archetypeKm.trim().length > 0, `Empty archetypeKm for ${id}`);
    assert.ok(
      emotionSet.has(profile.defaultEmotion),
      `Invalid defaultEmotion '${profile.defaultEmotion}' for ${id}`
    );
    assert.equal(profile.signatureEmotions.length, 3, `Expected 3 signatureEmotions for ${id}`);
    for (const sig of profile.signatureEmotions) {
      assert.ok(emotionSet.has(sig), `Invalid signatureEmotion '${sig}' for ${id}`);
    }
    assert.ok(profile.voiceToneLinesKm.length > 0, `Missing voiceToneLinesKm for ${id}`);
  }
});

test("createSocialActorRuntime applies individual brain traits per character", () => {
  const hanuman = createSocialActorRuntime("a1", -2, 0, 0, 0, "hanuman");
  const elder = createSocialActorRuntime("a2", 2, 0, Math.PI, 1, "khmer_elder");
  const tiger = createSocialActorRuntime("a3", 0, 2, 0, 2, "wildlife_tiger");

  assert.equal(hanuman.brainPreferredGreet, "wave");
  assert.equal(hanuman.brainPreferredPace, "banter");
  assert.equal(elder.brainPreferredGreet, "sampeah");
  assert.equal(elder.brainPreferredPace, "reflective");
  assert.ok(hanuman.brainSpeedBias > elder.brainSpeedBias, "Hanuman should move faster than elder");
  assert.ok(
    tiger.brainPersonalSpaceOffset > hanuman.brainPersonalSpaceOffset,
    "Tiger should keep a wider personal space offset than Hanuman"
  );
  assert.equal(hanuman.brainArchetypeKm, getCharacterBrainProfile("hanuman").archetypeKm);
  assert.equal(elder.brainArchetypeKm, getCharacterBrainProfile("khmer_elder").archetypeKm);
  assert.equal(tiger.brainArchetypeKm, getCharacterBrainProfile("wildlife_tiger").archetypeKm);
});

test("social AI loop smoothly steps mixed doll + wildlife actors without NaN", () => {
  const doll = createSocialActorRuntime("d1", -1.2, 0, Math.PI / 2, 0, "khmer_woman");
  const deer = createSocialActorRuntime("w1", 1.2, 0, -Math.PI / 2, 1, "wildlife_deer");
  const all = new Map([
    [doll.id, doll],
    [deer.id, deer],
  ]);

  for (let step = 0; step < 180; step += 1) {
    const t = step * 0.05;
    const peers: SocialPeerSnapshot[] = [
      { id: doll.id, kind: "doll", x: doll.x, z: doll.z, radius: 0.4, isAvailable: true, emotion: doll.currentEmotion },
      { id: deer.id, kind: "wildlife", x: deer.x, z: deer.z, radius: 0.48, isAvailable: true, emotion: deer.currentEmotion },
    ];
    stepSocialActorBehavior({
      rt: doll,
      allRuntimes: all,
      peers,
      ownRadius: 0.4,
      dt: 0.05,
      wallTimeSec: t,
      promptRulesEnabled: true,
    });
    stepSocialActorBehavior({
      rt: deer,
      allRuntimes: all,
      peers,
      ownRadius: 0.48,
      dt: 0.05,
      wallTimeSec: t,
      promptRulesEnabled: true,
    });
  }

  for (const rt of [doll, deer]) {
    assert.ok(Number.isFinite(rt.x) && Number.isFinite(rt.z) && Number.isFinite(rt.yaw));
    assert.ok(Number.isFinite(rt.preContactAmount));
    assert.ok(rt.activeUrgeEn.length > 0);
  }
});

test("vehicle live actor directive passes Prompt Assembler Rules 1-3 cleanly", () => {
  const vBrain = getCharacterBrainProfile("car_ambulance");
  const spec = buildPromptSpecFromLiveSocialActor({
    id: "v1",
    characterId: "car_ambulance",
    nameKm: "ឡានសង្គ្រោះ",
    kind: "vehicle",
    brainArchetypeKm: vBrain.archetypeKm,
    phase: "walk_to_peer",
    currentEmotion: vBrain.defaultEmotion,
    terrainKind: "ground",
    preContactAmount: 0.4,
  });
  const report = evaluatePromptAssemblerRules(spec);
  assert.equal(report.overallStatus, "pass", JSON.stringify(report.checks));
});

test("all 252 dolls automatically receive the 7-step human daily-life routine while wildlife and vehicles stay empty", () => {
  const expectedIds = [
    "morning_wake",
    "breakfast_coffee",
    "deep_work",
    "midday_break",
    "commute_home",
    "evening_cooking",
    "night_wind_down",
  ];
  assert.equal(DAILY_LIFE_SOURCE_ASSET, "/assets/aistudio/gemini-code-1798214149953_c97017af.json");
  assert.equal(HUMAN_DAILY_LIFE_ROUTINE.length, 7);

  for (const id of DOLL_CHARACTER_IDS) {
    const brain = getCharacterBrainProfile(id);
    assert.equal(brain.dailyRoutine.length, 7, `Expected 7 daily routine steps for ${id}`);
    assert.deepEqual(
      brain.dailyRoutine.map((s) => s.id),
      expectedIds,
      `Unexpected daily routine IDs for ${id}`
    );
    for (const step of brain.dailyRoutine) {
      assert.ok(step.timeOfDay.trim().length > 0);
      assert.ok(step.labelKm.trim().length > 0);
      assert.ok(step.shortLabelKm.trim().length > 0);
      assert.ok(step.urgeEn.trim().length > 0);
      assert.ok(step.linesKm.length > 0);
    }
  }

  for (const id of [...STORY3D_WILDLIFE_IDS, ...STORY3D_VEHICLE_IDS]) {
    const brain = getCharacterBrainProfile(id);
    assert.equal(brain.dailyRoutine.length, 0, `Expected empty dailyRoutine for non-doll ${id}`);
  }
});

test("daily-life routine adapts labels by age group (child, teen, elder, adult)", () => {
  const kid = getCharacterBrainProfile("khmer_kid").dailyRoutine;
  const teen = getCharacterBrainProfile("cn_male_teen_14y").dailyRoutine;
  const elder = getCharacterBrainProfile("khmer_grandma").dailyRoutine;
  const adult = getCharacterBrainProfile("chinese_woman").dailyRoutine;

  const findStep = (routine: typeof adult, id: string) => routine.find((s) => s.id === id)!;

  assert.notEqual(
    findStep(kid, "breakfast_coffee").labelKm,
    findStep(adult, "breakfast_coffee").labelKm
  );
  assert.notEqual(findStep(kid, "deep_work").labelKm, findStep(adult, "deep_work").labelKm);
  assert.notEqual(
    findStep(teen, "commute_home").labelKm,
    findStep(adult, "commute_home").labelKm
  );
  assert.notEqual(
    findStep(elder, "breakfast_coffee").labelKm,
    findStep(adult, "breakfast_coffee").labelKm
  );
  assert.notEqual(findStep(elder, "deep_work").labelKm, findStep(adult, "deep_work").labelKm);
});

test("advanceDailyLifeRoutineStep and social loop cycle cleanly through all 7 daily activities with single-speaker safety", () => {
  const a1 = createSocialActorRuntime("a1", -2.2, 0, Math.PI / 2, 0, "khmer_woman");
  const a2 = createSocialActorRuntime("a2", 2.2, 0, -Math.PI / 2, 1, "khmer_kid");
  const all = new Map([
    [a1.id, a1],
    [a2.id, a2],
  ]);

  const visited = new Set<string>();
  const bounds = { minX: -5, maxX: 5, minZ: -5, maxZ: 5 };

  for (let cycleStep = 0; cycleStep < 8; cycleStep += 1) {
    const step = advanceDailyLifeRoutineStep(a1, bounds, [], 0.4);
    assert.ok(step, "Expected a valid daily routine step");
    visited.add(step.id);
    assert.equal(a1.phase, "solo_activity");
    assert.equal(a1.dailyActivityId, step.id);

    for (let tick = 0; tick < 25; tick += 1) {
      const wallTimeSec = (cycleStep * 25 + tick) * 0.05;
      const peers: SocialPeerSnapshot[] = [
        { id: a1.id, kind: "doll", x: a1.x, z: a1.z, radius: 0.4, isAvailable: true, emotion: a1.currentEmotion },
        { id: a2.id, kind: "doll", x: a2.x, z: a2.z, radius: 0.4, isAvailable: true, emotion: a2.currentEmotion },
      ];
      stepSocialActorBehavior({
        rt: a1,
        allRuntimes: all,
        peers,
        ownRadius: 0.4,
        dt: 0.05,
        wallTimeSec,
        bounds,
        promptRulesEnabled: true,
        autoLife: true,
      });
      stepSocialActorBehavior({
        rt: a2,
        allRuntimes: all,
        peers,
        ownRadius: 0.4,
        dt: 0.05,
        wallTimeSec,
        bounds,
        promptRulesEnabled: true,
        autoLife: true,
      });

      const activeSpeakers = [a1, a2].filter((r) => r.bubbleVisible);
      assert.ok(
        activeSpeakers.length <= 1,
        `Expected <= 1 visible speech bubble, got ${activeSpeakers.map((r) => r.id).join(",")}`
      );
      const floorSpeaker = findActiveSocialSpeaker(all);
      if (floorSpeaker) {
        for (const r of [a1, a2]) {
          if (r.id !== floorSpeaker.id) {
            assert.equal(r.isTurnSpeaker, false);
          }
        }
      }
      assert.ok(Number.isFinite(a1.x) && Number.isFinite(a1.z) && Number.isFinite(a1.yaw));
      assert.ok(Number.isFinite(a1.energy));
      assert.ok(Number.isFinite(a2.x) && Number.isFinite(a2.z) && Number.isFinite(a2.yaw));
      assert.ok(Number.isFinite(a2.energy));
    }
  }

  assert.equal(visited.size, 7, `Expected all 7 daily activities visited, got ${[...visited].join(",")}`);
  assert.ok(a1.dailyCyclesCompleted >= 1, `Expected dailyCyclesCompleted >= 1, got ${a1.dailyCyclesCompleted}`);
});

