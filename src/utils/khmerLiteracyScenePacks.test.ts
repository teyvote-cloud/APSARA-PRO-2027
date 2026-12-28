import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { STORY3D_BACKGROUNDS } from "./story3dState.ts";
import {
  KHMER_LITERACY_SCENE_PACKS,
  buildFullKhmerLiteracySeriesProject,
  buildStory3DProjectFromLiteracyPack,
  getPackVoiceSummaryKm,
} from "./khmerLiteracyScenePacks.ts";

describe("khmerLiteracyScenePacks", () => {
  it("defines 6 matched studio packs using valid 3D backgrounds and voice profiles", () => {
    assert.equal(KHMER_LITERACY_SCENE_PACKS.length, 6);
    for (const pack of KHMER_LITERACY_SCENE_PACKS) {
      assert.ok(STORY3D_BACKGROUNDS.includes(pack.backgroundId), `Invalid bg: ${pack.backgroundId}`);
      assert.ok(pack.beats.length >= 2);
      const voices = getPackVoiceSummaryKm(pack);
      assert.ok(voices.leadVoiceKm.length > 0);
      assert.ok(voices.partnerVoiceKm.length > 0);
      for (const beat of pack.beats) {
        assert.ok(beat.narrationKm.length > 10);
      }
    }
  });

  it("builds valid per-section and full 13-scene Story3D projects ready for TTS synthesis", () => {
    const oPack = buildStory3DProjectFromLiteracyPack("consonants_o");
    assert.equal(oPack.scenes.length, 2);
    assert.equal(oPack.scenes[0].backgroundId, "kids_playground_alphabet_popup");
    assert.equal(oPack.scenes[0].actors[0].characterId, "apsara");

    const full = buildFullKhmerLiteracySeriesProject();
    assert.equal(full.scenes.length, 13);
    assert.ok(full.scenes.some((s) => s.backgroundId === "angkor_courtyard"));
    assert.ok(full.scenes.some((s) => s.backgroundId === "khmer_school_campus"));
    assert.ok(full.scenes.some((s) => s.backgroundId === "kids_playground_khmer_numbers_popup"));
  });
});
