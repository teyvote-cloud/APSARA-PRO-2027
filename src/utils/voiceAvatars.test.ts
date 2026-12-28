import test from "node:test";
import assert from "node:assert/strict";
import { APSARA_VOICES } from "../data/apsaraCatalog.ts";
import { getVoiceAvatarMeta } from "./voiceAvatars.ts";

test("maps special fantasy and sci-fi Phumi voices to dedicated emblem artwork", () => {
  const robot = getVoiceAvatarMeta({
    id: "phumi_khmer_robot",
    name: "Robot · មនុស្សយន្ត",
    gender: "male",
    language: "Khmer",
  });
  assert.equal(robot.useEmblemArt, true);
  assert.equal(robot.iconKey, "bot");

  const giant = getVoiceAvatarMeta({
    id: "phumi_khmer_giant",
    name: "Giant · យក្ស",
    gender: "male",
    language: "Khmer",
  });
  assert.equal(giant.useEmblemArt, true);
  assert.equal(giant.iconKey, "flame");

  const witch = getVoiceAvatarMeta({
    id: "phumi_khmer_witch",
    name: "Witch · មេធ្មប់",
    gender: "female",
    language: "Khmer",
  });
  assert.equal(witch.useEmblemArt, true);
  assert.equal(witch.iconKey, "wand");
});

test("classifies child, elder, mature, young, and English voices accurately", () => {
  assert.equal(
    getVoiceAvatarMeta({
      id: "phumi_khmer_child_boy",
      name: "Schoolboy · ក្មេងប្រុស",
      gender: "male",
      language: "Khmer",
    }).archetype,
    "child"
  );
  assert.equal(
    getVoiceAvatarMeta({
      id: "phumi_khmer_grandfather",
      name: "Grandfather · លោកតា",
      gender: "male",
      language: "Khmer",
    }).archetype,
    "elder"
  );
  assert.equal(
    getVoiceAvatarMeta({
      id: "phumi_khmer_teacher",
      name: "Teacher · អ្នកគ្រូ",
      gender: "female",
      language: "Khmer",
    }).iconKey,
    "graduation"
  );
  assert.equal(
    getVoiceAvatarMeta({
      id: "phumi_khmer_detective",
      name: "Detective · អ្នកស៊ើបអង្កេត",
      gender: "male",
      language: "Khmer",
    }).iconKey,
    "search"
  );
  assert.equal(
    getVoiceAvatarMeta({
      id: "18355",
      name: "Emma",
      gender: "female",
      language: "English",
    }).iconKey,
    "globe"
  );
});

test("produces complete non-empty metadata deterministically for every catalog voice", () => {
  const seenRings = new Set<string>();
  for (const voice of APSARA_VOICES) {
    const a = getVoiceAvatarMeta(voice);
    const b = getVoiceAvatarMeta(voice);
    assert.deepEqual(a, b);
    assert.ok(a.initials.length >= 1);
    assert.ok(a.ringClass.length > 0);
    seenRings.add(a.ringClass);
  }
  assert.ok(seenRings.size >= 4, "Expected varied accent rings across catalog voices");
});
