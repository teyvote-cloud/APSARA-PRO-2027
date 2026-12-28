import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  KHMER_ORTHOGRAPHY_EPISODES,
  KHMER_ORTHOGRAPHY_PIPELINE_DATA,
  buildModuleSubtitleKm,
  buildStory3DProjectFromEpisode,
  buildStory3DProjectFromPipeline,
  computeQuizCountdownState,
  computeSyllableHighlightTimings,
  getActiveSyllableHighlightIndex,
  getQuizEditorialNoteKm,
  serializePipelineJson,
} from "./khmerOrthographyPipeline.ts";

describe("khmerOrthographyPipeline", () => {
  it("contains all 4 modules and 3 quiz questions matching the attached JSON", () => {
    assert.equal(KHMER_ORTHOGRAPHY_PIPELINE_DATA.modules.length, 4);
    assert.equal(KHMER_ORTHOGRAPHY_PIPELINE_DATA.quiz_questions.length, 3);
    assert.equal(KHMER_ORTHOGRAPHY_PIPELINE_DATA.language, "km");
    assert.deepEqual(KHMER_ORTHOGRAPHY_PIPELINE_DATA.aspect_ratios, ["16:9", "9:16"]);
    assert.ok(serializePipelineJson().includes("អភិវឌ្ឍន៍"));
    assert.ok(getQuizEditorialNoteKm(KHMER_ORTHOGRAPHY_PIPELINE_DATA.quiz_questions[2].q));
    assert.equal(getQuizEditorialNoteKm(KHMER_ORTHOGRAPHY_PIPELINE_DATA.quiz_questions[0].q), null);
  });

  it("builds a valid 7-scene Story3DProject with TTS-ready Khmer subtitles", () => {
    const project = buildStory3DProjectFromPipeline();
    assert.equal(project.version, 1);
    assert.equal(project.scenes.length, 7);
    assert.ok(project.scenes[0].subtitleText.includes("៣ ផ្នែកធំៗ"));
    assert.ok(project.scenes[2].subtitleText.includes("ស្ពាន"));
    assert.ok(project.scenes[3].subtitleText.includes("ប្រវត្តិសាស្ត្រ"));
    assert.ok(project.scenes[4].subtitleText.includes("អភិវឌ្ឍន៍"));
    assert.ok(buildModuleSubtitleKm(KHMER_ORTHOGRAPHY_PIPELINE_DATA.modules[2]).includes("ព្រះអាទិត្យ"));
  });

  it("splits episodes cleanly and computes syllable timing highlights and 5s quiz countdown", () => {
    assert.equal(KHMER_ORTHOGRAPHY_EPISODES.length, 2);
    const ep1 = buildStory3DProjectFromEpisode("ep1_kids");
    const ep2 = buildStory3DProjectFromEpisode("ep2_drills");
    assert.equal(ep1.scenes.length, 3); // m1 + m2 + quiz 2
    assert.equal(ep2.scenes.length, 4); // m3 + m4 + quiz 1 + quiz 3

    const slots = computeSyllableHighlightTimings(["ព្រះ", "អា", "ទិត្យ"], 3);
    assert.equal(slots.length, 3);
    assert.equal(getActiveSyllableHighlightIndex(slots, 0.2), 0);
    assert.equal(getActiveSyllableHighlightIndex(slots, 1.5), 1);
    assert.equal(getActiveSyllableHighlightIndex(slots, 2.8), 2);

    const startState = computeQuizCountdownState(0.1, 5);
    assert.equal(startState.remainingSec, 5);
    assert.equal(startState.revealed, false);
    const doneState = computeQuizCountdownState(5.0, 5);
    assert.equal(doneState.remainingSec, 0);
    assert.equal(doneState.revealed, true);
  });
});
