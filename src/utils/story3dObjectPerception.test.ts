import test from "node:test";
import assert from "node:assert/strict";
import {
  buildVerifiedObjectAnswerKm,
  buildVerifiedObjectLineKm,
  isObjectQuestionKm,
  perceiveNearbySceneObjects,
  sanitizeObjectMentionsInLineKm,
} from "./story3dObjectPerception.ts";
import { buildContextualSocialReply } from "./story3dSocialDialogue.ts";
import {
  createSocialActorRuntime,
  stepSocialActorBehavior,
} from "./story3dSocialLife.ts";
import { STORY3D_SCENE_PROP_CATALOG, type Story3DSceneProp } from "./story3dSceneProps.ts";

test("recognizes exact placed prop catalog names and custom user labels without duplication", () => {
  const mangoProp: Story3DSceneProp = {
    id: "prop_mango_1",
    propType: "fruit_mango",
    x: 0,
    z: 2.2,
    rotationDeg: 0,
    scale: 1,
  };
  const customProp: Story3DSceneProp = {
    id: "prop_custom_1",
    propType: "fruit_coconut",
    labelKm: "ដើមដូងតា",
    x: 2.0,
    z: 0,
    rotationDeg: 0,
    scale: 1,
  };

  const snap = perceiveNearbySceneObjects({
    actorId: "actor_a",
    x: 0,
    z: 0,
    yaw: 0, // facing +Z
    sceneProps: [mangoProp, customProp],
    stageObstacles: [
      // Duplicate obstacle entry matching mangoProp should be deduplicated
      {
        id: "prop_mango_1:trunk",
        x: 0,
        z: 2.2,
        radius: 0.4,
        labelKm: STORY3D_SCENE_PROP_CATALOG.fruit_mango.nameKm,
      },
    ],
  });

  assert.equal(snap.nearby.length, 2, "Duplicate obstacle for same scene prop must be deduplicated");
  assert.equal(snap.focused?.nameKm, STORY3D_SCENE_PROP_CATALOG.fruit_mango.nameKm);
  assert.equal(snap.focused?.directionKm, "នៅខាងមុខ");

  const renamed = snap.nearby.find((o) => o.id === "prop_custom_1");
  assert.ok(renamed);
  assert.equal(renamed.nameKm, "ដើមដូងតា");
  assert.equal(renamed.isCustomLabel, true);
  assert.equal(renamed.directionKm, "នៅខាងឆ្វេង");
});

test("computes accurate relative Khmer directions (front/back/left/right) from actor yaw", () => {
  const makeProp = (id: string, x: number, z: number): Story3DSceneProp => ({
    id,
    propType: "fruit_banana",
    labelKm: id,
    x,
    z,
    rotationDeg: 0,
    scale: 1,
  });

  const snap = perceiveNearbySceneObjects({
    actorId: "actor_dir",
    x: 0,
    z: 0,
    yaw: 0, // facing +Z
    sceneProps: [
      makeProp("front", 0, 2.5),
      makeProp("back", 0, -2.5),
      makeProp("left", 2.5, 0),
      makeProp("right", -2.5, 0),
    ],
  });

  const dirByName = new Map(snap.nearby.map((o) => [o.nameKm, o.directionKm]));
  assert.equal(dirByName.get("front"), "នៅខាងមុខ");
  assert.equal(dirByName.get("back"), "នៅខាងក្រោយ");
  assert.equal(dirByName.get("left"), "នៅខាងឆ្វេង");
  assert.equal(dirByName.get("right"), "នៅខាងស្តាំ");
});

test("prevents vehicle mismatch: bicycle/motorcycle/boat are never misnamed as car", () => {
  const bikeSnap = perceiveNearbySceneObjects({
    actorId: "actor_b",
    x: 0,
    z: 0,
    yaw: 0,
    peers: [
      {
        id: "veh_bike_1",
        kind: "vehicle",
        characterId: "bike_city_amber",
        x: 0,
        z: 2.0,
        radius: 0.65,
        vehicleCategory: "bike",
      },
    ],
  });

  assert.equal(bikeSnap.focused?.spokenNameKm, "កង់ទីក្រុង");
  const fixedLine = sanitizeObjectMentionsInLineKm("ឡាននេះស្អាតណាស់!", bikeSnap);
  assert.ok(!fixedLine.includes("ឡាន"), `Expected car mention to be corrected, got: ${fixedLine}`);
  assert.ok(fixedLine.includes("កង់ទីក្រុង"), `Expected exact bicycle name, got: ${fixedLine}`);

  const boatSnap = perceiveNearbySceneObjects({
    actorId: "actor_c",
    x: 0,
    z: 0,
    yaw: 0,
    peers: [
      {
        id: "veh_boat_1",
        kind: "vehicle",
        characterId: "boat_khmer_wooden",
        x: 0,
        z: 2.1,
        radius: 0.85,
        vehicleCategory: "boat",
      },
    ],
  });
  const fixedBoat = sanitizeObjectMentionsInLineKm("ម៉ូតូនេះលឿនណាស់!", boatSnap);
  assert.ok(fixedBoat.includes("ទូកឈើខ្មែរ"));
  assert.ok(!fixedBoat.includes("ម៉ូតូ"));
});

test("prevents wildlife and fruit tree misnaming", () => {
  const wildlifeSnap = perceiveNearbySceneObjects({
    actorId: "actor_w",
    x: 0,
    z: 0,
    yaw: 0,
    peers: [
      {
        id: "wild_1",
        kind: "wildlife",
        characterId: "wildlife_elephant",
        x: 0,
        z: 2.3,
        radius: 0.7,
      },
    ],
  });
  const exactWildlifeLine = sanitizeObjectMentionsInLineKm("សត្វនេះគួរឱ្យស្រឡាញ់ណាស់!", wildlifeSnap);
  assert.ok(exactWildlifeLine.includes("ដំរី"), `Expected elephant species name, got: ${exactWildlifeLine}`);

  const bananaSnap = perceiveNearbySceneObjects({
    actorId: "actor_f",
    x: 0,
    z: 0,
    yaw: 0,
    sceneProps: [
      {
        id: "banana_1",
        propType: "fruit_banana",
        x: 0,
        z: 1.8,
        rotationDeg: 0,
        scale: 1,
      },
    ],
  });
  const correctedTree = sanitizeObjectMentionsInLineKm("តោះទៅបេះផ្លែនៅដើមស្វាយនោះ!", bananaSnap);
  assert.ok(correctedTree.includes("ដើមចេក"), `Expected mango tree replaced with real banana tree, got: ${correctedTree}`);
  assert.ok(!correctedTree.includes("ដើមស្វាយ"));
});

test("zero hallucination: answers honestly when no objects are nearby and accurately when objects exist", () => {
  const emptySnap = perceiveNearbySceneObjects({
    actorId: "actor_empty",
    x: 0,
    z: 0,
    yaw: 0,
    sceneProps: [],
    stageObstacles: [],
    peers: [],
  });
  assert.equal(emptySnap.focused, null);
  assert.equal(emptySnap.nearby.length, 0);
  const emptyAns = buildVerifiedObjectAnswerKm(emptySnap);
  assert.ok(emptyAns.includes("មិនទាន់ឃើញ"));

  const propSnap = perceiveNearbySceneObjects({
    actorId: "actor_near",
    x: 0,
    z: 0,
    yaw: 0,
    sceneProps: [
      {
        id: "mango_near",
        propType: "fruit_mango",
        x: 0,
        z: 1.7,
        rotationDeg: 0,
        scale: 1,
      },
    ],
  });
  assert.equal(isObjectQuestionKm("តើរបស់នេះឈ្មោះអ្វី?"), true);
  assert.equal(isObjectQuestionKm("មានអ្វីនៅជិតនេះ?"), true);
  const reply = buildContextualSocialReply({
    partnerLineKm: "តើរបស់នេះឈ្មោះអ្វី?",
    partnerEmotion: "joy_happy",
    ownBaseEmotion: "joy_happy",
    nearbyObjects: propSnap,
  });
  assert.ok(
    reply.textKm.includes(STORY3D_SCENE_PROP_CATALOG.fruit_mango.nameKm),
    `Expected exact mango tree name in dialogue reply, got: ${reply.textKm}`
  );
});

test("stepSocialActorBehavior tracks live nearby objects and names them factually", () => {
  const rt = createSocialActorRuntime("a1", 0, 0, 0, 0, "khmer_boy_10y");
  const all = new Map([[rt.id, rt]]);
  const prop: Story3DSceneProp = {
    id: "prop_durian",
    propType: "fruit_durian",
    x: 0,
    z: 2.0,
    rotationDeg: 0,
    scale: 1,
  };

  stepSocialActorBehavior({
    rt,
    allRuntimes: all,
    peers: [],
    sceneProps: [prop],
    ownRadius: 0.34,
    dt: 0.05,
    wallTimeSec: 0.05,
  });

  assert.ok(rt.nearbyObjects);
  assert.equal(rt.focusedObjectNameKm, STORY3D_SCENE_PROP_CATALOG.fruit_durian.nameKm);
  const obsLine = buildVerifiedObjectLineKm(rt.nearbyObjects.focused!);
  assert.ok(obsLine.includes(STORY3D_SCENE_PROP_CATALOG.fruit_durian.nameKm));
});

test("classifies stage wildlife and living fish as wildlife while keeping grilled fish as meat", () => {
  const snap = perceiveNearbySceneObjects({
    actorId: "actor_rc",
    x: 0,
    z: -4.2,
    yaw: Math.PI, // facing -Z toward river and wildlife
    stageObstacles: [
      { id: "rc_wl_elephant", labelKm: "ដំរីព្រៃ", x: -1.2, z: -5.4, radius: 0.9 },
      { id: "rc_fish_school", labelKm: "ត្រីទន្លេ & ត្រីខយ", x: 0.2, z: -6.2, radius: 0.55 },
      { id: "prop_grilled_fish", labelKm: "ត្រីអាំង", x: 1.1, z: -4.8, radius: 0.35 },
    ],
  });
  const byId = new Map(snap.nearby.map((o) => [o.id, o.category]));
  assert.equal(byId.get("rc_wl_elephant"), "wildlife");
  assert.equal(byId.get("rc_fish_school"), "wildlife");
  assert.equal(byId.get("prop_grilled_fish"), "meat");
});

test("100% object knowledge coverage: every prop, vehicle, and wildlife has what, how, and when in Khmer", async () => {
  const {
    SCENE_PROP_OBJECT_KNOWLEDGE,
    VEHICLE_OBJECT_KNOWLEDGE,
    WILDLIFE_OBJECT_KNOWLEDGE,
    resolveObjectKnowledge,
  } = await import("./story3dObjectKnowledge.ts");
  const { STORY3D_SCENE_PROP_TYPES } = await import("./story3dSceneProps.ts");
  const { STORY3D_VEHICLE_IDS } = await import("./story3dVehicles.ts");
  const { STORY3D_WILDLIFE_IDS } = await import("./story3dWildlife.ts");

  const khmerRe = /[\u1780-\u17FF]/u;

  for (const propType of STORY3D_SCENE_PROP_TYPES) {
    const entry = SCENE_PROP_OBJECT_KNOWLEDGE[propType];
    assert.ok(entry, `Missing knowledge for scene prop: ${propType}`);
    assert.ok(khmerRe.test(entry.whatIsKm), `Missing whatIsKm for ${propType}`);
    assert.ok(khmerRe.test(entry.howToUseKm), `Missing howToUseKm for ${propType}`);
    assert.ok(khmerRe.test(entry.whenToUseKm), `Missing whenToUseKm for ${propType}`);
  }

  for (const vehicleId of STORY3D_VEHICLE_IDS) {
    const entry = VEHICLE_OBJECT_KNOWLEDGE[vehicleId];
    assert.ok(entry, `Missing knowledge for vehicle: ${vehicleId}`);
    assert.ok(khmerRe.test(entry.whatIsKm), `Missing whatIsKm for ${vehicleId}`);
    assert.ok(khmerRe.test(entry.howToUseKm), `Missing howToUseKm for ${vehicleId}`);
    assert.ok(khmerRe.test(entry.whenToUseKm), `Missing whenToUseKm for ${vehicleId}`);
  }

  for (const wildlifeId of STORY3D_WILDLIFE_IDS) {
    const entry = WILDLIFE_OBJECT_KNOWLEDGE[wildlifeId];
    assert.ok(entry, `Missing knowledge for wildlife: ${wildlifeId}`);
    assert.ok(khmerRe.test(entry.whatIsKm), `Missing whatIsKm for ${wildlifeId}`);
    assert.ok(khmerRe.test(entry.howToUseKm), `Missing howToUseKm for ${wildlifeId}`);
    assert.ok(khmerRe.test(entry.whenToUseKm), `Missing whenToUseKm for ${wildlifeId}`);
  }

  // Electronics fallback for custom stage obstacle
  const tvFallback = resolveObjectKnowledge({
    category: "electronics",
    typeKey: "custom_tv",
    nameKm: "ទូរទស្សន៍បន្ទប់ទទួលភ្ញៀវ",
  });
  assert.ok(tvFallback.whatIsKm.includes("ទូរទស្សន៍"));
});

test("characters accurately answer what an object is, how to use it, and when to use it", async () => {
  const { detectObjectQuestionIntentKm } = await import("./story3dObjectPerception.ts");

  assert.equal(detectObjectQuestionIntentKm("វាជារបស់អ្វី?"), "what");
  assert.equal(detectObjectQuestionIntentKm("តើប្រើប្រាស់ដោយរបៀបណា?"), "how");
  assert.equal(detectObjectQuestionIntentKm("គួរប្រើនៅពេលណា?"), "when");
  assert.equal(
    detectObjectQuestionIntentKm("វាជារបស់អ្វី ហើយប្រើដោយរបៀបណា នៅពេលណា?"),
    "all"
  );

  const phoneSnap = perceiveNearbySceneObjects({
    actorId: "actor_tech",
    x: 0,
    z: 0,
    yaw: 0,
    sceneProps: [
      {
        id: "phone_1",
        propType: "phone_flagship_pro",
        x: 0,
        z: 1.5,
        rotationDeg: 0,
        scale: 1,
      },
    ],
  });

  assert.ok(phoneSnap.focused?.whatIsKm.includes("ទូរស័ព្ទ"));
  assert.ok(phoneSnap.focused?.howToUseKm.includes("អេក្រង់"));
  assert.ok(phoneSnap.focused?.whenToUseKm.includes("ទំនាក់ទំនង"));

  const replyAll = buildContextualSocialReply({
    partnerLineKm: "វាជារបស់អ្វី ហើយប្រើប្រាស់ដោយរបៀបណា នៅពេលណា?",
    partnerEmotion: "curious",
    ownBaseEmotion: "joy_happy",
    nearbyObjects: phoneSnap,
  });
  assert.ok(replyAll.textKm.includes("ទូរស័ព្ទ"));
  assert.ok(replyAll.textKm.includes("របៀបប្រើ"));
  assert.ok(replyAll.textKm.includes("គួរប្រើ"));

  const riceCookerSnap = perceiveNearbySceneObjects({
    actorId: "actor_cook",
    x: 0,
    z: 0,
    yaw: 0,
    sceneProps: [
      {
        id: "cooker_1",
        propType: "kitchen_rice_cooker",
        x: 0,
        z: 1.5,
        rotationDeg: 0,
        scale: 1,
      },
    ],
  });
  const usageLine = buildVerifiedObjectLineKm(riceCookerSnap.focused!, null, "usage");
  const whenLine = buildVerifiedObjectLineKm(riceCookerSnap.focused!, null, "when");
  assert.ok(usageLine.includes("លាងអង្ករ"));
  assert.ok(whenLine.includes("ម៉ោងបាយ"));
});
