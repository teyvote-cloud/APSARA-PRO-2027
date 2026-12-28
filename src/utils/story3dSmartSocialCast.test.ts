import assert from "node:assert/strict";
import test from "node:test";
import { STORY3D_BACKGROUNDS } from "./story3dState.ts";
import { STORY3D_CHARACTER_IDS } from "./story3dWildlife.ts";
import { getStageObstacles } from "./story3dStageTerrain.ts";
import {
  SMART_BACKGROUND_SOCIAL_CAST,
  buildSmartActorsForBackground,
  formatSmartCastSummaryKm,
  getSmartSocialCastSpec,
  pickSmartBackgroundDialogueLine,
} from "./story3dSmartSocialCast.ts";
import {
  createSocialActorRuntime,
  stepSocialActorBehavior,
  type SocialActorRuntime,
} from "./story3dSocialLife.ts";

const VALID_CHARACTER_SET = new Set<string>(STORY3D_CHARACTER_IDS);

test("every single 3D stage background has a valid smart social cast & dialogue pack", () => {
  assert.equal(STORY3D_BACKGROUNDS.length, 52);
  for (const bgId of STORY3D_BACKGROUNDS) {
    const spec = SMART_BACKGROUND_SOCIAL_CAST[bgId];
    assert.ok(spec, `Missing SMART_BACKGROUND_SOCIAL_CAST entry for ${bgId}`);
    assert.equal(spec.backgroundId, bgId);
    assert.ok(spec.placeLabelKm.trim().length > 0, `Empty placeLabelKm for ${bgId}`);
    assert.ok(
      spec.characterIds.length >= 2 && spec.characterIds.length <= 4,
      `Expected 2-4 characters for ${bgId}, got ${spec.characterIds.length}`
    );
    const unique = new Set(spec.characterIds);
    assert.equal(unique.size, spec.characterIds.length, `Duplicate character IDs in ${bgId}`);
    for (const cid of spec.characterIds) {
      assert.ok(
        VALID_CHARACTER_SET.has(cid),
        `Invalid characterId "${cid}" in ${bgId}`
      );
    }
    assert.ok(spec.dialoguePack.openingsKm.length >= 3, `Need >=3 openings for ${bgId}`);
    assert.ok(spec.dialoguePack.repliesKm.length >= 6, `Need >=6 replies for ${bgId}`);
    assert.ok(spec.dialoguePack.farewellsKm.length >= 2, `Need >=2 farewells for ${bgId}`);
    for (const line of [
      ...spec.dialoguePack.openingsKm,
      ...spec.dialoguePack.repliesKm,
      ...spec.dialoguePack.farewellsKm,
    ]) {
      assert.ok(
        line.includes("{partner}"),
        `Dialogue line for ${bgId} should address {partner}: ${line}`
      );
    }
    assert.ok(formatSmartCastSummaryKm(bgId).length > 0);
  }
});

test("buildSmartActorsForBackground places well-spaced actors outside stage obstacles for all 52 backgrounds", () => {
  for (const bgId of STORY3D_BACKGROUNDS) {
    const actors = buildSmartActorsForBackground(bgId);
    assert.equal(actors.length, getSmartSocialCastSpec(bgId).characterIds.length);
    const obstacles = getStageObstacles(bgId);
    for (let i = 0; i < actors.length; i += 1) {
      const a = actors[i];
      assert.ok(Number.isFinite(a.x) && Number.isFinite(a.z) && Number.isFinite(a.facingYaw));
      for (const obs of obstacles) {
        const dist = Math.hypot(a.x - obs.x, a.z - obs.z);
        assert.ok(
          dist >= obs.radius + 0.35,
          `Actor ${a.characterId} in ${bgId} overlaps obstacle "${obs.labelKm}" (dist=${dist.toFixed(2)}, r=${obs.radius})`
        );
      }
      for (let j = i + 1; j < actors.length; j += 1) {
        const b = actors[j];
        const pairDist = Math.hypot(a.x - b.x, a.z - b.z);
        assert.ok(
          pairDist >= 0.45,
          `Actors overlap in ${bgId} (dist=${pairDist.toFixed(2)})`
        );
      }
    }
  }
});

test("key locations auto-select fitting characters matching the setting theme", () => {
  const pondCast = getSmartSocialCastSpec("kids_playground_khmer_pond_popup").characterIds;
  assert.ok(pondCast.includes("kh_female_girl_5y"));
  assert.ok(pondCast.includes("kh_male_boy_5y"));
  assert.ok(pondCast.includes("khmer_kid"));

  const cnyCast = getSmartSocialCastSpec("khmer_chinese_new_year").characterIds;
  assert.ok(cnyCast.every((id) => id.startsWith("chinese") || id.startsWith("cn_")));

  const jungleCast = getSmartSocialCastSpec("deep_jungle_wildlife").characterIds;
  assert.ok(jungleCast.every((id) => id.startsWith("wildlife_")));

  const krCast = getSmartSocialCastSpec("korean_market_street").characterIds;
  assert.ok(krCast.every((id) => id.startsWith("kr_")));

  const euCast = getSmartSocialCastSpec("european_market_street").characterIds;
  assert.ok(euCast.every((id) => id.startsWith("fr_") || id.startsWith("en_")));
});

test("pickSmartBackgroundDialogueLine addresses the peer by name and avoids recent duplicates", () => {
  const opening = pickSmartBackgroundDialogueLine({
    backgroundId: "kids_playground_khmer_pond_popup",
    mode: "opening",
    partnerNameKm: "កុមារីខ្មែរ (5 ឆ្នាំ)",
    randValue: 0,
  });
  assert.ok(opening);
  assert.ok(opening.textKm.includes("កុមារីខ្មែរ"));
  assert.ok(opening.textKm.includes("ស្រះខ្មែរ"));
  assert.ok(!opening.textKm.includes("{partner}"));

  const blocked = new Set([
    opening.textKm
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
      .replace(/[!?។….,\s]+/gu, "")
      .trim()
      .toLowerCase(),
  ]);
  const second = pickSmartBackgroundDialogueLine({
    backgroundId: "kids_playground_khmer_pond_popup",
    mode: "opening",
    partnerNameKm: "កុមារីខ្មែរ (5 ឆ្នាំ)",
    blockedAll: blocked,
    randValue: 0,
  });
  assert.ok(second);
  assert.notEqual(second.textKm, opening.textKm);
});

test("stepSocialActorBehavior uses location-aware peer dialogue when backgroundId is passed", () => {
  const rtA = createSocialActorRuntime("a", -0.6, 0.2, Math.PI / 2, 0, "kh_male_boy_5y", "កុមារប្រុសខ្មែរ (5 ឆ្នាំ)");
  const rtB = createSocialActorRuntime("b", 0.6, 0.2, -Math.PI / 2, 1, "kh_female_girl_5y", "កុមារីខ្មែរ (5 ឆ្នាំ)");
  const runtimes = new Map<string, SocialActorRuntime>([
    ["a", rtA],
    ["b", rtB],
  ]);
  const peers = [
    {
      id: "a",
      x: rtA.x,
      z: rtA.z,
      radius: 0.36,
      characterId: "kh_male_boy_5y",
      nameKm: "កុមារប្រុសខ្មែរ (5 ឆ្នាំ)",
      emotion: "joy_happy" as const,
      kind: "doll" as const,
      isAvailable: true,
    },
    {
      id: "b",
      x: rtB.x,
      z: rtB.z,
      radius: 0.36,
      characterId: "kh_female_girl_5y",
      nameKm: "កុមារីខ្មែរ (5 ឆ្នាំ)",
      emotion: "joy_happy" as const,
      kind: "doll" as const,
      isAvailable: true,
    },
  ];

  // Force rtA to walk straight into greeting rtB at the Khmer pond playground
  rtA.phase = "walk_to_peer";
  rtA.partnerId = "b";
  rtA.targetX = rtB.x - 0.8;
  rtA.targetZ = rtB.z;
  rtA.phaseDuration = 5;
  rtB.phase = "idle_look";
  rtB.partnerId = "a";

  stepSocialActorBehavior({
    rt: rtA,
    allRuntimes: runtimes,
    peers,
    ownRadius: 0.36,
    dt: 0.05,
    wallTimeSec: 1.0,
    backgroundId: "kids_playground_khmer_pond_popup",
  });

  assert.equal(rtA.phase, "greet");
  assert.ok(
    rtA.chatLineKm.includes("កុមារីខ្មែរ"),
    `Expected greeting to address peer កុមារីខ្មែរ, got: ${rtA.chatLineKm}`
  );
  assert.ok(
    rtA.chatLineKm.includes("ស្រះខ្មែរ") || rtA.chatLineKm.includes("សួនកុមារ"),
    `Expected greeting to reference the Khmer pond playground, got: ${rtA.chatLineKm}`
  );
});

test("pickSmartBackgroundDialogueLine omits character names cleanly when addressByName is false", () => {
  const opening = pickSmartBackgroundDialogueLine({
    backgroundId: "kids_playground_khmer_pond_popup",
    mode: "opening",
    partnerNameKm: "កុមារីខ្មែរ (5 ឆ្នាំ)",
    addressByName: false,
    randValue: 0,
  });
  assert.ok(opening);
  assert.ok(!opening.textKm.includes("កុមារីខ្មែរ"), `Did not expect character name in: ${opening.textKm}`);
  assert.ok(!opening.textKm.includes("{partner}"), `Did not expect placeholder in: ${opening.textKm}`);
  assert.ok(opening.textKm.includes("ស្រះខ្មែរ"));
  assert.ok(!/\s[!！?？។,]/.test(opening.textKm), `Unexpected space before punctuation in: ${opening.textKm}`);

  const farewell = pickSmartBackgroundDialogueLine({
    backgroundId: "kids_playground_khmer_pond_popup",
    mode: "farewell",
    partnerNameKm: "កុមារីខ្មែរ (5 ឆ្នាំ)",
    addressByName: false,
    randValue: 0,
  });
  assert.ok(farewell);
  assert.ok(!farewell.textKm.includes("កុមារីខ្មែរ"));
  assert.ok(!farewell.textKm.includes("{partner}"));
});

test("stepSocialActorBehavior suppresses speaking character names when addressByName is false", () => {
  const rtA = createSocialActorRuntime("a", -0.6, 0.2, Math.PI / 2, 0, "kh_male_boy_5y", "កុមារប្រុសខ្មែរ (5 ឆ្នាំ)");
  const rtB = createSocialActorRuntime("b", 0.6, 0.2, -Math.PI / 2, 1, "kh_female_girl_5y", "កុមារីខ្មែរ (5 ឆ្នាំ)");
  const runtimes = new Map<string, SocialActorRuntime>([
    ["a", rtA],
    ["b", rtB],
  ]);
  const peers = [
    {
      id: "a",
      x: rtA.x,
      z: rtA.z,
      radius: 0.36,
      characterId: "kh_male_boy_5y",
      nameKm: "កុមារប្រុសខ្មែរ (5 ឆ្នាំ)",
      emotion: "joy_happy" as const,
      kind: "doll" as const,
      isAvailable: true,
    },
    {
      id: "b",
      x: rtB.x,
      z: rtB.z,
      radius: 0.36,
      characterId: "kh_female_girl_5y",
      nameKm: "កុមារីខ្មែរ (5 ឆ្នាំ)",
      emotion: "joy_happy" as const,
      kind: "doll" as const,
      isAvailable: true,
    },
  ];

  rtA.phase = "walk_to_peer";
  rtA.partnerId = "b";
  rtA.targetX = rtB.x - 0.8;
  rtA.targetZ = rtB.z;
  rtA.phaseDuration = 5;
  rtB.phase = "idle_look";
  rtB.partnerId = "a";

  stepSocialActorBehavior({
    rt: rtA,
    allRuntimes: runtimes,
    peers,
    ownRadius: 0.36,
    dt: 0.05,
    wallTimeSec: 1.0,
    backgroundId: "kids_playground_khmer_pond_popup",
    addressByName: false,
  });

  assert.equal(rtA.phase, "greet");
  assert.ok(
    !rtA.chatLineKm.includes("កុមារីខ្មែរ"),
    `Expected greeting NOT to speak peer name when addressByName=false, got: ${rtA.chatLineKm}`
  );
  assert.ok(
    !rtA.chatLineKm.includes("{partner}"),
    `Expected greeting NOT to contain {partner}, got: ${rtA.chatLineKm}`
  );
});

