import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  AGE_CULTURE_ORDER,
  AGE_CULTURE_PROFILE_CATALOG,
  BREATHING_ACTION_META,
  BREATHING_ACTION_ORDER,
  DIALOGUE_ACTION_META,
  DIALOGUE_ACTION_ORDER,
  EVERYDAY_ACTION_META,
  EVERYDAY_ACTION_ORDER,
  EYE_LINE_ACTION_ORDER,
  EYE_LINE_META,
  FACIAL_ACTION_META,
  FACIAL_ACTION_ORDER,
  HAND_GESTURE_META,
  HAND_GESTURE_ORDER,
  HEAD_MOTION_META,
  HEAD_MOTION_ORDER,
  POSTURE_ACTION_META,
  POSTURE_ACTION_ORDER,
  SAMPLE_DIALOGUE_ROUND_1,
  AgeCultureProfileEnum,
  DialogueActionEnum,
  EyeLineActionEnum,
  HandGestureEnum,
  PostureActionEnum,
  buildTwoCharacterDialogueRound,
  computeMicroCueAnimationHint,
  describeDialogueRoundPromptEn,
  validateTwoCharacterDialogueRound,
} from "./story3dDialogueMicroCues.ts";
import {
  ALL_CHARACTER_BRAIN_PROFILES,
  getCharacterBrainProfile,
  getCharacterBrainStats,
} from "./story3dCharacterBrains.ts";
import {
  createSocialActorRuntime,
  stepSocialActorBehavior,
} from "./story3dSocialLife.ts";
import {
  createDefaultStory3DProject,
  exportScenePrompt,
  parseStory3DProject,
  serializeStory3DProject,
} from "./story3dState.ts";

const SCHEMA_PATH = path.resolve(
  "public/assets/aistudio/gemini-code-1798291636842_5df83614.json"
);
const SAMPLE_PATH = path.resolve(
  "public/assets/aistudio/gemini-code-1798291641232_0ab8e7eb.json"
);

test("all 9 TypeScript enums match attached TwoCharacterDialogueRoundEnum schema verbatim", () => {
  const schema = JSON.parse(fs.readFileSync(SCHEMA_PATH, "utf8"));
  const defs = schema.$defs;

  assert.deepEqual([...AGE_CULTURE_ORDER], defs.AgeCultureProfileEnum.enum);
  assert.deepEqual([...DIALOGUE_ACTION_ORDER], defs.DialogueActionEnum.enum);
  assert.deepEqual([...EYE_LINE_ACTION_ORDER], defs.EyeLineActionEnum.enum);
  assert.deepEqual([...FACIAL_ACTION_ORDER], defs.FacialActionEnum.enum);
  assert.deepEqual([...BREATHING_ACTION_ORDER], defs.BreathingActionEnum.enum);
  assert.deepEqual([...HEAD_MOTION_ORDER], defs.HeadMotionEnum.enum);
  assert.deepEqual([...HAND_GESTURE_ORDER], defs.HandGestureEnum.enum);
  assert.deepEqual([...POSTURE_ACTION_ORDER], defs.PostureActionEnum.enum);
  assert.deepEqual([...EVERYDAY_ACTION_ORDER], defs.EverydayActionEnum.enum);

  // Every enum value has non-empty Khmer label and English prompt text
  for (const [order, meta] of [
    [DIALOGUE_ACTION_ORDER, DIALOGUE_ACTION_META],
    [EYE_LINE_ACTION_ORDER, EYE_LINE_META],
    [FACIAL_ACTION_ORDER, FACIAL_ACTION_META],
    [BREATHING_ACTION_ORDER, BREATHING_ACTION_META],
    [HEAD_MOTION_ORDER, HEAD_MOTION_META],
    [HAND_GESTURE_ORDER, HAND_GESTURE_META],
    [POSTURE_ACTION_ORDER, POSTURE_ACTION_META],
    [EVERYDAY_ACTION_ORDER, EVERYDAY_ACTION_META],
  ] as const) {
    for (const key of order) {
      const m = (meta as Record<string, { labelKm: string; promptEn: string }>)[key];
      assert.ok(m?.labelKm.trim().length > 0, `Missing Khmer label for ${key}`);
      assert.ok(m?.promptEn.trim().length > 0, `Missing English prompt for ${key}`);
    }
  }
});

test("SAMPLE_DIALOGUE_ROUND_1 matches attached Round 1 JSON and passes validation", () => {
  const sampleJson = JSON.parse(fs.readFileSync(SAMPLE_PATH, "utf8"));
  assert.deepEqual(SAMPLE_DIALOGUE_ROUND_1, sampleJson);
  const res = validateTwoCharacterDialogueRound(SAMPLE_DIALOGUE_ROUND_1);
  assert.equal(res.valid, true, res.errors.join("; "));
});

test("all 252 human doll brains auto-receive dialogueMicroBrain covering all 4 age/culture profiles", () => {
  const stats = getCharacterBrainStats();
  assert.equal(stats.dolls, 252);
  assert.equal(stats.wildlife, 20);
  assert.equal(stats.vehicles, 15);

  const seenProfiles = new Set<AgeCultureProfileEnum>();
  for (const raw of Object.values(ALL_CHARACTER_BRAIN_PROFILES)) {
    const brain = getCharacterBrainProfile(raw.characterId);
    if (brain.kind === "doll") {
      assert.ok(brain.dialogueMicroBrain, `Expected dialogueMicroBrain for doll ${raw.characterId}`);
      seenProfiles.add(brain.dialogueMicroBrain.roleProfile);
      assert.equal(brain.dialogueMicroBrain.allCategories.dialogueActions.length, 12);
      assert.equal(brain.dialogueMicroBrain.allCategories.eyeLines.length, 10);
      assert.equal(brain.dialogueMicroBrain.allCategories.facialActions.length, 8);
      assert.equal(brain.dialogueMicroBrain.allCategories.breathingActions.length, 6);
      assert.equal(brain.dialogueMicroBrain.allCategories.headMotions.length, 10);
      assert.equal(brain.dialogueMicroBrain.allCategories.handGestures.length, 23);
      assert.equal(brain.dialogueMicroBrain.allCategories.postures.length, 18);
      assert.equal(brain.dialogueMicroBrain.allCategories.everydayActions.length, 11);
    } else {
      assert.equal(
        brain.dialogueMicroBrain,
        null,
        `Expected null dialogueMicroBrain for ${brain.kind} ${raw.characterId}`
      );
    }
  }

  for (const profileId of AGE_CULTURE_ORDER) {
    assert.ok(
      seenProfiles.has(profileId),
      `Expected at least one doll brain mapped to ${profileId}`
    );
    assert.ok(AGE_CULTURE_PROFILE_CATALOG[profileId].labelKm.length > 0);
  }
});

test("buildTwoCharacterDialogueRound creates valid 16:9 180-degree locked round and prompt text", () => {
  const youthBrain = getCharacterBrainProfile("boy_5y").dialogueMicroBrain!;
  const elderBrain = getCharacterBrainProfile("grandma").dialogueMicroBrain!;
  assert.ok(youthBrain && elderBrain);

  const round = buildTwoCharacterDialogueRound(youthBrain, elderBrain, {
    roundId: 2,
    speakerAOverride: {
      role_profile: AgeCultureProfileEnum.khmer_cultural,
      dialogue_action: DialogueActionEnum.asking,
      micro_cues: {
        eye_line: EyeLineActionEnum.polite_lowered_gaze_for_elders,
        hand_gesture: HandGestureEnum.sampeah_chin_mouth_bow_elders,
        posture: PostureActionEnum.khmer_seated_legs_tucked,
      },
    },
  });

  const check = validateTwoCharacterDialogueRound(round);
  assert.equal(check.valid, true, check.errors.join("; "));
  assert.equal(round.scene_lock.aspect_ratio, "16:9");
  assert.equal(round.scene_lock.camera_rule, "180_degree_rule");
  assert.equal(round.speaker_a.screen_side, "LEFT");
  assert.equal(round.speaker_b.screen_side, "RIGHT");

  const prompt = describeDialogueRoundPromptEn(round);
  assert.ok(prompt.includes("180_degree_rule"));
  assert.ok(prompt.includes("sampeah at chin/mouth height"));
});

test("social actor runtime loads and updates active dialogue micro-cues without crashing", () => {
  const rtA = createSocialActorRuntime("a1", -0.8, 0, 0, 0, "apsara");
  const rtB = createSocialActorRuntime("b1", 0.8, 0, 0, 1, "hanuman");
  assert.ok(rtA.dialogueMicroBrain);
  assert.ok(rtA.activeDialogueAction);
  assert.ok(rtA.activeMicroCues);

  const allRuntimes = new Map([
    [rtA.id, rtA],
    [rtB.id, rtB],
  ]);

  stepSocialActorBehavior({
    rt: rtA,
    allRuntimes,
    peers: [
      {
        id: rtB.id,
        kind: "doll",
        x: rtB.x,
        z: rtB.z,
        radius: 0.35,
        isAvailable: true,
        emotion: rtB.currentEmotion,
      },
    ],
    ownRadius: 0.35,
    dt: 0.05,
    wallTimeSec: 1.0,
    terrainKind: "ground",
    terrainLabelKm: "ដី",
    promptRulesEnabled: true,
  });

  assert.ok(rtA.activeDialogueAction);
  assert.ok(rtA.activeMicroCues);
  const hint = computeMicroCueAnimationHint(rtA.activeMicroCues!, 1.2);
  assert.ok(Number.isFinite(hint.headPitch));
  assert.ok(Number.isFinite(hint.breathScale));
});

test("dialogueMicroCueOverride round-trips through JSON save/load and appears in exportScenePrompt", () => {
  const project = createDefaultStory3DProject();
  const scene = project.scenes[0];
  assert.ok(scene.actors.length >= 1);
  scene.actors[0].dialogueMicroCueOverride = {
    role_profile: AgeCultureProfileEnum.khmer_cultural,
    dialogue_action: DialogueActionEnum.comforting,
    micro_cues: {
      hand_gesture: HandGestureEnum.sampeah_forehead_monk_royalty,
      posture: PostureActionEnum.walking_slightly_bowed_past_elders,
    },
  };

  const parsed = parseStory3DProject(serializeStory3DProject(project));
  assert.ok(parsed);
  assert.deepEqual(
    parsed.scenes[0].actors[0].dialogueMicroCueOverride,
    scene.actors[0].dialogueMicroCueOverride
  );

  const exported = exportScenePrompt(parsed.scenes[0], { sceneIndex: 0, lockConsistency: true });
  assert.ok(exported.includes("sampeah at forehead height"));
  assert.ok(exported.includes("walking slightly bowed politely past elders"));
});
