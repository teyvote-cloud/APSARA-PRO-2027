import assert from "node:assert/strict";
import test from "node:test";
import {
  extractPartialAiStory,
  formatGeneratedStoryAsMarkdown,
  normalizeAiGeneratedStory,
  resolveAiStorySpeedOption,
  toKhmerDigits,
} from "./aiStoryGenerator";
import { buildStory3DProjectFromScan, scanStoryContent } from "./storyScriptScanner";

test("toKhmerDigits converts numbers into Khmer numerals accurately", () => {
  assert.equal(toKhmerDigits(1), "១");
  assert.equal(toKhmerDigits(24), "២៤");
  assert.equal(toKhmerDigits(68), "៦៨");
  assert.equal(toKhmerDigits(52), "៥២");
});

test("normalizeAiGeneratedStory cleans dialogue symbols and formats Markdown compatible with storyScriptScanner", () => {
  const raw = {
    titleKm: "**ក្លិនកាហ្វេពេលព្រឹកនៅភូមិចាស់** ##",
    summaryKm: "រឿងកក់ក្ដៅអំពីការជួបជុំនៅភូមិ",
    characters: [
      { nameKm: "**តាសុខ**", age: 68, roleKm: "អ្នកភូមិចាស់វស្សា ចូលចិត្តនិទានរឿង" },
      { nameKm: "មីងសុខា", age: 52, roleKm: "អ្នកលក់បង្អែមនៅមុខផ្ទះ" },
      { nameKm: "វាសនា", age: 24, roleKm: "យុវជនត្រឡប់ពីទីក្រុង" },
    ],
    scenes: [
      {
        sceneTitleKm: "មុខផ្ទះមីងសុខា",
        timeOfDayKm: "ម៉ោង ៧:០០ ព្រឹក",
        stageDirectionKm: "មីងសុខាកំពុងដាក់បង្អែម ឯវាសនាដើរចូលមក។",
        dialogues: [
          {
            speakerKm: "វាសនា",
            lineKm: "**អ៊ំស្រី!** (ញញឹម) នំចេកខ្ទិះថ្ងៃនេះក្រអូបណាស់៖ «ពិតមែន!» ##",
          },
          {
            speakerKm: "មីងសុខា",
            lineKm: "មកហើយហ្អីចៅវាសនា អង្គុយចុះសិនមក",
          },
        ],
      },
      {
        sceneTitleKm: "ក្រោមដើមស្វាយចាស់",
        timeOfDayKm: "ម៉ោង ៥:១៥ ល្ងាច",
        stageDirectionKm: "តាសុខអង្គុយលើគ្រែឫស្សី វាសនានិងមីងសុខាចូលមកជជែក។",
        dialogues: [
          { speakerKm: "តាសុខ", lineKm: "ចៅវាសនា ថតបានរូបអីខ្លះហើយថ្ងៃនេះ" },
          { speakerKm: "វាសនា", lineKm: "ខ្ញុំថតបានរូបវាលស្រែនិងផ្ទះឈើចាស់ៗតា" },
          { speakerKm: "មីងសុខា", lineKm: "ញ៉ាំតែក្ដៅសិនទៅ ទាំងអស់គ្នា" },
        ],
      },
    ],
  };

  const story = normalizeAiGeneratedStory(raw, 3);
  assert.ok(story);
  assert.equal(story.titleKm, "ក្លិនកាហ្វេពេលព្រឹកនៅភូមិចាស់");
  assert.equal(story.characters.length, 3);
  assert.equal(story.scenes.length, 2);

  // Spoken dialogue lines must contain zero markdown/bracket/colon symbols
  for (const sc of story.scenes) {
    for (const d of sc.dialogues) {
      assert.equal(/[*#()[\]«»៖：:]/.test(d.lineKm), false, `Dirty dialogue: ${d.lineKm}`);
    }
  }

  const md = formatGeneratedStoryAsMarkdown(story);
  const scanned = scanStoryContent(md, "ai_story.md");

  assert.equal(scanned.titleKm, "ក្លិនកាហ្វេពេលព្រឹកនៅភូមិចាស់");
  assert.equal(scanned.characters.length, 3);
  assert.equal(scanned.hasExplicitSceneCasts, true);
  assert.equal(scanned.sceneGroups?.length, 2);
  assert.equal(scanned.sceneGroups?.[0].characterCount, 2);
  assert.equal(scanned.sceneGroups?.[1].characterCount, 3);
  assert.equal(scanned.scenes.length, 5);

  for (const shot of scanned.scenes) {
    assert.equal(shot.participants.filter((p) => p.isSpeaking).length, 1);
    assert.equal(/[*#()[\]«»៖：:]/.test(shot.subtitleText), false);
  }

  const project = buildStory3DProjectFromScan(scanned);
  assert.equal(project.titleKm, "ក្លិនកាហ្វេពេលព្រឹកនៅភូមិចាស់");
  assert.equal(project.scenes.length, 5);
  assert.equal(project.scenes[0].actors.length, 2);
  assert.equal(project.scenes[2].actors.length, 3);
});

test("resolveAiStorySpeedOption defaults to lightning gemini-3.5-flash-lite and supports balanced gemini-helium minimal", () => {
  const defaultOpt = resolveAiStorySpeedOption(undefined);
  assert.equal(defaultOpt.id, "lightning");
  assert.equal(defaultOpt.model, "gemini-3.5-flash-lite");

  const lightningOpt = resolveAiStorySpeedOption("lightning");
  assert.equal(lightningOpt.id, "lightning");
  assert.equal(lightningOpt.model, "gemini-3.5-flash-lite");

  const balancedOpt = resolveAiStorySpeedOption("balanced");
  assert.equal(balancedOpt.id, "balanced");
  assert.equal(balancedOpt.model, "gemini-helium");
  assert.equal(balancedOpt.thinkingLevel, "minimal");
});

test("extractPartialAiStory incrementally parses mid-stream JSON cleanly without throwing", () => {
  // Stage 1: only partial title arrived
  const p1 = extractPartialAiStory('{"titleKm": "ភ្លៀងធ្លាក់នៅ');
  assert.equal(p1.titleKm, "ភ្លៀងធ្លាក់នៅ");
  assert.equal(p1.characters.length, 0);
  assert.equal(p1.scenes.length, 0);

  // Stage 2: title, summary, 1 complete char + 1 partial char
  const p2 = extractPartialAiStory(
    '{"titleKm":"ភ្លៀងធ្លាក់នៅភូមិ","summaryKm":"រឿងស្នេហាកក់ក្ដៅ","characters":[{"nameKm":"សុខា","age":24,"roleKm":"គ្រូបង្រៀន"},{"nameKm":"ដារ៉ា","age":27'
  );
  assert.equal(p2.titleKm, "ភ្លៀងធ្លាក់នៅភូមិ");
  assert.equal(p2.summaryKm, "រឿងស្នេហាកក់ក្ដៅ");
  assert.equal(p2.characters.length, 2);
  assert.equal(p2.characters[0].nameKm, "សុខា");
  assert.equal(p2.characters[0].age, 24);
  assert.equal(p2.characters[1].nameKm, "ដារ៉ា");
  assert.equal(p2.characters[1].age, 27);

  // Stage 3: streaming dialogue mid-sentence inside scene 1
  const p3 = extractPartialAiStory(
    '{"titleKm":"ភ្លៀងធ្លាក់នៅភូមិ","summaryKm":"រឿងស្នេហាកក់ក្ដៅ","characters":[{"nameKm":"សុខា","age":24,"roleKm":"គ្រូបង្រៀន"}],"scenes":[{"sceneTitleKm":"មុខសាលារៀន","timeOfDayKm":"ល្ងាច","stageDirectionKm":"សុខាឈរជ្រកភ្លៀង។","dialogues":[{"speakerKm":"សុខា","lineKm":"ថ្ងៃនេះភ្លៀងធំ"},{"speakerKm":"ដារ៉ា","lineKm":"ចាំបងជូនទៅ'
  );
  assert.equal(p3.scenes.length, 1);
  assert.equal(p3.scenes[0].sceneTitleKm, "មុខសាលារៀន");
  assert.equal(p3.scenes[0].dialogues.length, 2);
  assert.equal(p3.scenes[0].dialogues[0].lineKm, "ថ្ងៃនេះភ្លៀងធំ");
  assert.equal(p3.scenes[0].dialogues[1].speakerKm, "ដារ៉ា");
  assert.equal(p3.scenes[0].dialogues[1].lineKm, "ចាំបងជូនទៅ");
});
