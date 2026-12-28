import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { CharacterProfile, DramaCue } from "../types/drama";
import {
  DEFAULT_SCRIPT_CUE_SORT,
  countCuesByEmotion,
  filterScriptCuesByEmotion,
  getEmotionIntensityLevel,
  parseScriptCueSortOption,
  sortScriptCues,
  toggleScriptCueSort,
} from "./scriptCueSort.ts";

const CHARS: CharacterProfile[] = [
  {
    id: "c1",
    name: "បូផា",
    roleLabel: "តួស្រី",
    gender: "female",
    ageGroup: "adult",
    defaultVoiceId: "v1",
    defaultEmotion: "natural",
  },
  {
    id: "c2",
    name: "វាសនា",
    roleLabel: "តួប្រុស",
    gender: "male",
    ageGroup: "adult",
    defaultVoiceId: "v2",
    defaultEmotion: "natural",
  },
];

function makeCue(
  id: string,
  startSec: number,
  endSec: number,
  speakerId: string,
  speakerName: string,
  emotion: DramaCue["emotion"] = "natural"
): DramaCue {
  return {
    id,
    startSec,
    endSec,
    speakerId,
    speakerName,
    chineseText: id,
    khmerText: id,
    voiceId: "v1",
    emotion,
    breathLevel: "natural",
    preset: "natural_casual",
    fitToCue: true,
  };
}

describe("scriptCueSort", () => {
  it("sorts cues by time ascending and descending without mutating input", () => {
    const input = [
      makeCue("late", 12, 15, "c1", "បូផា"),
      makeCue("early", 1, 3, "c2", "វាសនា"),
      makeCue("mid", 5, 8, "c1", "បូផា"),
      makeCue("mid-longer", 5, 9, "c2", "វាសនា"),
    ];
    const asc = sortScriptCues(input, { field: "time", direction: "asc" }, CHARS);
    assert.deepEqual(asc.map((c) => c.id), ["early", "mid", "mid-longer", "late"]);

    const desc = sortScriptCues(input, { field: "time", direction: "desc" }, CHARS);
    assert.deepEqual(desc.map((c) => c.id), ["late", "mid-longer", "mid", "early"]);

    // Original order preserved
    assert.deepEqual(input.map((c) => c.id), ["late", "early", "mid", "mid-longer"]);
  });

  it("sorts cues by character name ascending and descending while keeping same-character lines chronological", () => {
    const input = [
      makeCue("b2", 10, 12, "c1", "old-label"),
      makeCue("v1", 2, 4, "c2", "វាសនា"),
      makeCue("b1", 1, 3, "c1", "old-label"),
      makeCue("v2", 8, 9, "c2", "វាសនា"),
    ];
    const asc = sortScriptCues(input, { field: "speaker", direction: "asc" }, CHARS);
    assert.deepEqual(asc.map((c) => c.id), ["b1", "b2", "v1", "v2"]);

    const desc = sortScriptCues(input, { field: "speaker", direction: "desc" }, CHARS);
    assert.deepEqual(desc.map((c) => c.id), ["v1", "v2", "b1", "b2"]);
  });

  it("sorts and filters cues by character emotion intensity with chronological tie-breaking", () => {
    const input = [
      makeCue("nat", 1, 2, "c1", "បូផា", "natural"),
      makeCue("happy", 2, 3, "c2", "វាសនា", "happy_laugh"),
      makeCue("angry2", 9, 10, "c1", "បូផា", "angry_intense"),
      makeCue("cry", 4, 5, "c1", "បូផា", "crying_sobbing"),
      makeCue("angry1", 5, 6, "c2", "វាសនា", "angry_intense"),
    ];

    assert.ok(getEmotionIntensityLevel("crying_sobbing") > getEmotionIntensityLevel("angry_intense"));
    assert.ok(getEmotionIntensityLevel("angry_intense") > getEmotionIntensityLevel("happy_laugh"));
    assert.ok(getEmotionIntensityLevel("happy_laugh") > getEmotionIntensityLevel("natural"));

    const desc = sortScriptCues(input, { field: "emotion", direction: "desc" }, CHARS);
    assert.deepEqual(desc.map((c) => c.id), ["cry", "angry1", "angry2", "happy", "nat"]);

    const asc = sortScriptCues(input, { field: "emotion", direction: "asc" }, CHARS);
    assert.deepEqual(asc.map((c) => c.id), ["nat", "happy", "angry1", "angry2", "cry"]);

    const counts = countCuesByEmotion(input);
    assert.equal(counts.angry_intense, 2);
    assert.equal(counts.crying_sobbing, 1);
    assert.equal(counts.happy_laugh, 1);
    assert.equal(counts.natural, 1);
    assert.equal(counts.whisper_secret, 0);

    assert.deepEqual(
      filterScriptCuesByEmotion(input, "angry_intense").map((c) => c.id),
      ["angry2", "angry1"]
    );
    assert.equal(filterScriptCuesByEmotion(input, "all").length, 5);
  });

  it("toggles sort direction on active field and parses persisted preferences safely", () => {
    assert.deepEqual(toggleScriptCueSort(DEFAULT_SCRIPT_CUE_SORT, "time"), {
      field: "time",
      direction: "desc",
    });
    assert.deepEqual(
      toggleScriptCueSort({ field: "time", direction: "desc" }, "speaker"),
      { field: "speaker", direction: "asc" }
    );
    assert.deepEqual(
      toggleScriptCueSort({ field: "speaker", direction: "asc" }, "speaker"),
      { field: "speaker", direction: "desc" }
    );
    // Switching to emotion defaults to descending so intense scenes appear first
    assert.deepEqual(
      toggleScriptCueSort({ field: "time", direction: "asc" }, "emotion"),
      { field: "emotion", direction: "desc" }
    );
    assert.deepEqual(
      toggleScriptCueSort({ field: "emotion", direction: "desc" }, "emotion"),
      { field: "emotion", direction: "asc" }
    );

    assert.deepEqual(parseScriptCueSortOption(null), DEFAULT_SCRIPT_CUE_SORT);
    assert.deepEqual(parseScriptCueSortOption("invalid-json"), DEFAULT_SCRIPT_CUE_SORT);
    assert.deepEqual(
      parseScriptCueSortOption(JSON.stringify({ field: "speaker", direction: "desc" })),
      { field: "speaker", direction: "desc" }
    );
    assert.deepEqual(
      parseScriptCueSortOption(JSON.stringify({ field: "emotion", direction: "desc" })),
      { field: "emotion", direction: "desc" }
    );
  });
});
