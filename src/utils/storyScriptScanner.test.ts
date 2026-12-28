import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  buildStory3DProjectFromScan,
  scanStoryContent,
} from "./storyScriptScanner.ts";

const CHAPEY_SAMPLE_PATH = path.resolve(
  "public/assets/aistudio/gemini-code-1798215373981_cadbbbe1.json"
);

test("scans attached kh_village_chapey_01 storyboard JSON into characters, emotions, gestures, and locations", () => {
  const raw = fs.readFileSync(CHAPEY_SAMPLE_PATH, "utf8");
  const result = scanStoryContent(raw, "kh_village_chapey_01.json");

  assert.equal(result.format, "storyboard_json");
  assert.equal(result.storyboardId, "kh_village_chapey_01");
  assert.equal(result.scenes.length, 5);
  assert.equal(result.totalDurationSec, 32);
  assert.equal(result.characters.length, 3);

  const taSok = result.characters.find((c) => c.key === "ta_sok");
  const mingSokha = result.characters.find((c) => c.key === "ming_sokha");
  const veasna = result.characters.find((c) => c.key === "veasna");

  assert.ok(taSok, "Expected ta_sok");
  assert.ok(mingSokha, "Expected ming_sokha");
  assert.ok(veasna, "Expected veasna");

  assert.equal(taSok.displayName, "តាសុខ");
  assert.equal(taSok.matchedCharacterId, "kh_male_senior_69y");
  assert.equal(mingSokha.displayName, "មីងសុខា");
  assert.equal(mingSokha.matchedCharacterId, "kh_female_mid_54y");
  assert.equal(veasna.displayName, "វាសនា");
  assert.equal(veasna.matchedCharacterId, "kh_male_young_23y");

  // All 5 shots are rural Cambodian wooden stilt house / porch / mango tree / yard / fence
  for (const sc of result.scenes) {
    assert.equal(sc.location.backgroundId, "khmer_village");
    const speakers = sc.participants.filter((p) => p.isSpeaking);
    assert.equal(speakers.length, 1, `Shot ${sc.shotId} must have exactly 1 speaker`);
    // Storyboard shots have no spoken dialogue field, so subtitleText must stay empty (no headers/symbols/prompts)
    assert.equal(sc.subtitleText, "");
  }

  // Shot 5 twilight closing detects dusk/night lighting and grateful emotion
  const shot5 = result.scenes[4];
  assert.equal(shot5.location.lightingPresetId, "moonlit_mist");
  assert.ok(
    shot5.participants.some((p) => p.emotion === "grateful"),
    "Expected grateful emotion in twilight_closing"
  );

  // Shot 3 mango tree detects ta_sok sitting & wiping chapey
  const shot3 = result.scenes[2];
  assert.ok(shot3.participants.some((p) => p.characterKey === "ta_sok"));
  assert.ok(shot3.location.locationPhrase.includes("ដើមស្វាយ"));

  // Built Story3DProject preserves single-speaker invariant and enables socialLife
  const project = buildStory3DProjectFromScan(result);
  assert.equal(project.scenes.length, 5);
  for (const sc of project.scenes) {
    assert.equal(sc.socialLife, true);
    assert.equal(sc.subtitleText, "");
    assert.ok(sc.actors.filter((a) => a.isSpeaking).length <= 1);
  }
});

test("scans Khmer dialogue text with scene headers, speakers, emotions, gestures, and locations", () => {
  const script = `
ឈុតទី 1 - ប្រាសាទអង្គរ
តាសុខ: សួស្ដីកូន! ដើរចូលមកទីនេះណា (ញញឹម)
វាសនា: បាទតា ខ្ញុំអរគុណតាខ្លាំងណាស់!
ឈុតទី 2 - មាត់បឹង
មីងសុខា: កូនកុំកើតទុក្ខអី មកអង្គុយស្ដាប់មីងនិយាយ។
`.trim();

  const result = scanStoryContent(script, "dialogue.txt");
  assert.equal(result.format, "dialogue_text");
  assert.equal(result.scenes.length, 3);
  assert.equal(result.characters.length, 3);
  assert.equal(result.scenes[0].location.backgroundId, "angkor_courtyard");
  assert.equal(result.scenes[0].primaryEmotion, "joy_happy");
  assert.equal(result.scenes[0].subtitleText, "សួស្ដីកូន! ដើរចូលមកទីនេះណា");
  assert.equal(result.scenes[1].primaryEmotion, "grateful");
  assert.equal(result.scenes[2].location.backgroundId, "khmer_lakeside_village");
  assert.equal(result.scenes[2].primaryEmotion, "sad");

  // Strict single speaker per dialogue scene
  for (const sc of result.scenes) {
    assert.equal(sc.participants.filter((p) => p.isSpeaking).length, 1);
  }
});

test("scans SRT subtitle files cleanly and honors character/location overrides", () => {
  const srt = `
1
00:00:00,000 --> 00:00:04,000
Veasna: Hello grandfather, I am grateful to visit the temple!

2
00:00:04,500 --> 00:00:08,500
Ta Sok: Welcome home, let us sit and rest calmly under the mango tree.
`.trim();

  const result = scanStoryContent(srt, "story.srt");
  assert.equal(result.format, "srt");
  assert.equal(result.scenes.length, 2);
  assert.equal(result.scenes[0].location.backgroundId, "angkor_courtyard");
  assert.equal(result.scenes[1].location.backgroundId, "khmer_village");

  const firstSceneId = result.scenes[0].id;
  const firstCharKey = result.characters[0].key;
  const project = buildStory3DProjectFromScan(result, {
    characterMap: { [firstCharKey]: "hanuman" },
    sceneBackgroundMap: { [firstSceneId]: "lotus_pond" },
    sceneEmotionMap: { [firstSceneId]: "excited" },
  });

  assert.equal(project.scenes[0].backgroundId, "lotus_pond");
  assert.equal(project.scenes[0].actors[0].characterId, "hanuman");
  assert.equal(project.scenes[0].actors[0].emotion, "excited");
});

test("treats markdown bold/hash heading lines as scene titles rather than spoken subtitleText", () => {
  const md = `
**ក្លិនផ្សែងចង្ក្រាន និងសំឡេងចាប៉ីពេលល្ងាច** ##
តាសុខ: សួស្ដីកូន **មកអង្គុយជិតតា** ##
`.trim();

  const result = scanStoryContent(md, "story.md");
  assert.equal(result.scenes.length, 1);
  assert.equal(result.scenes[0].titleKm, "ក្លិនផ្សែងចង្ក្រាន និងសំឡេងចាប៉ីពេលល្ងាច");
  assert.equal(result.scenes[0].subtitleText, "សួស្ដីកូន មកអង្គុយជិតតា");
  assert.ok(!result.scenes[0].subtitleText.includes("*"));
  assert.ok(!result.scenes[0].subtitleText.includes("#"));
});

test("places all 3 or 4 dialogue characters in every scene so they converse vividly together", () => {
  const script4 = `
តាសុខ: សួស្ដីកូនចៅទាំងអស់គ្នា!
មីងសុខា: មកញ៉ាំបង្អែមក្ដៅៗទាំងអស់គ្នា!
វាសនា: បាទមីង ឆ្ងាញ់ណាស់!
ដារ៉ា: ខ្ញុំសុំស្ដាប់តាដេញចាប៉ីផង!
`.trim();

  const scan4 = scanStoryContent(script4, "group4.txt");
  assert.equal(scan4.characters.length, 4);
  assert.equal(scan4.scenes.length, 4);

  // Every scene holds all 4 characters with strictly 1 speaker
  for (const sc of scan4.scenes) {
    assert.equal(sc.participants.length, 4);
    assert.equal(sc.participants.filter((p) => p.isSpeaking).length, 1);
  }

  const proj4 = buildStory3DProjectFromScan(scan4);
  for (const sc of proj4.scenes) {
    assert.equal(sc.actors.length, 4);
    assert.equal(sc.actors.filter((a) => a.isSpeaking).length, 1);
    assert.equal(sc.cameraPreset, "wide");
    // Ensure distinct non-overlapping positions on the stage arc
    for (let i = 0; i < sc.actors.length; i += 1) {
      for (let j = i + 1; j < sc.actors.length; j += 1) {
        const dist = Math.hypot(
          sc.actors[i].x - sc.actors[j].x,
          sc.actors[i].z - sc.actors[j].z
        );
        assert.ok(dist > 0.7, `Actors ${i} and ${j} too close: ${dist}`);
      }
    }
  }

  // Storyboard JSON with 3 characters puts all 3 on stage by default, or respects opt-out
  const rawChapey = fs.readFileSync(CHAPEY_SAMPLE_PATH, "utf8");
  const chapeyScan = scanStoryContent(rawChapey, "kh_village_chapey_01.json");
  const fullCastProj = buildStory3DProjectFromScan(chapeyScan);
  for (const sc of fullCastProj.scenes) {
    assert.equal(sc.actors.length, 3);
    assert.equal(sc.actors.filter((a) => a.isSpeaking).length, 1);
  }
  const perShotOnly = buildStory3DProjectFromScan(chapeyScan, {
    includeAllCastInScenes: false,
  });
  assert.ok(perShotOnly.scenes.some((sc) => sc.actors.length < 3));
});

test("accurately parses structured Khmer Markdown script with roster (Khmer digits), 3 scenes, exact per-scene character counts, and clean dialogue", () => {
  const khmerMd = `
## ចំណងជើង៖ **ក្លិនផ្សែងចង្ក្រាន និងសំឡេងចាប៉ីពេលល្ងាច**

### តួអង្គ

* **តាសុខ (អាយុ ៦៨ ឆ្នាំ):** អ្នកភូមិចាស់វស្សា ចេះលេងចាប៉ីដងវែង និងដឹងរឿងប្រវត្តិភូមិ។
* **មីងសុខា (អាយុ ៥២ ឆ្នាំ):** អ្នកលក់បង្អែម និងនំខ្មែរនៅមុខផ្ទះ មានចិត្តទូលាយ។
* **វាសនា (អាយុ ២៤ ឆ្នាំ):** យុវជនត្រឡប់ពីទីក្រុងមកលេងស្រុកកំណើត ជាមួយកាមេរ៉ា និងសៀវភៅកត់ត្រា។

---

### ឈុតទី ១៖ មុខផ្ទះមីងសុខា (ម៉ោង ៤:៣០ ល្ងាច)

*(ខ្យល់បក់តិចៗ មានក្លិនស្ករត្នោត និងស្លឹកតយ។ មីងសុខាកំពុងដួសបង្អែមចេកខ្ទិះ ឯវាសនាដើរចូលមកជាមួយស្ពាយកាមេរ៉ា។)*

**វាសនា：** អ៊ំស្រី! នំចេកខ្ទិះថ្ងៃនេះក្រអូបដល់មុខផ្លូវ។ ខ្ញុំទើបតែថតរូបស្រះទឹកចាស់នៅខាងជើងភូមិ។

**មីងសុខា：** មកហើយហ្អីចៅវាសនា? អង្គុយចុះសិនមក។ នៅភ្នំពេញមានអីញ៉ាំបែបនេះទេ? ទឹកដោះគោឆៅខាប់ល្អណាស់ថ្ងៃនេះ។

**វាសនា：** មានដែរអ៊ំ តែរសជាតិមិនដូចទេ។ នៅទីក្រុងមនុស្សប្រញាប់ពេក មិនសូវមានពេលអង្គុយមើលផ្ទៃមេឃដូចនៅភូមិយើងទេ។ ថ្ងៃនេះខ្ញុំឃើញផ្ទះឈើចាស់ៗនៅជិតវត្តចាប់ផ្តើមបាក់បែកខ្លះហើយ។

**មីងសុខា：** ហ៊ឺ... ពេលវេលាវាដើរលឿនណាស់ចៅ។ ក្មេងៗជំនាន់ក្រោយចេញទៅធ្វើការឆ្ងាយអស់ ផ្ទះខ្លះទុកចោល មានតែតាៗយាយៗទេដែលនៅថែរក្សា។

---

### ឈុតទី ២៖ ក្រោមដើមស្វាយចាស់ (ម៉ោង ៥:១៥ ល្ងាច)

*(តាសុខអង្គុយលើគ្រែឫស្សី កំពុងជូតចាប៉ីដងវែង។ សំឡេងគោក្របីដើរចូលក្រោមម្លប់ឈើ។)*

**តាសុខ：** ចៅវាសនា! ថតបានរូបអីខ្លះហើយថ្ងៃនេះ? មើលទៅដើរតាំងពីថ្ងៃរសៀល។

**វាសនា：** ខ្ញុំថតបានរូបកុមារាហែលទឹក ស្ត្រីត្បាញហូល និងស្នាមជើងគោលើដីភក់តា។ តែខ្ញុំកំពុងគិតថា តើខ្ញុំគួរសរសេររឿងនេះយ៉ាងម៉េច ដើម្បីឱ្យមនុស្សនៅទីក្រុងយល់ពីជីវិតភូមិយើងពិតៗ?

**តាសុខ：** *(ញញឹមតិចៗ ហើយដេញខ្សែចាប៉ីមួយបទខ្លី)* កុំសរសេរឱ្យវា «សោកសៅ» ពេក។ ភូមិយើងមិនមែនជាកន្លែងដែលគ្មានក្តីសង្ឃឹមទេ។ មើលមីងសុខាហ្នឹង ទោះបីហត់ពីព្រឹកដល់ល្ងាច ក៏គាត់នៅតែចែកបង្អែមឱ្យក្មេងវត្តរាល់ថ្ងៃ។

**មីងសុខា：** *(ដើរយកពែងតែក្តៅមកដាក់)* ត្រូវហើយ! បើចៅចង់សរសេរពីភូមិ សូមកុំភ្លេចសំឡេងសើចរបស់ក្មេងៗពេលលេងទឹកភ្លៀង និងក្លិនផ្សែងចង្ក្រានពេលព្រលប់។ ហ្នឹងហើយជា «បេះដូង» របស់ភូមិ។

---

### ឈុតទី ៣៖ ពេលព្រលប់ (ម៉ោង ៦:០០ ល្ងាច)

*(ភ្លើងអំពូលពណ៌លឿងចាប់ផ្តើមភ្លឺតាមរបងផ្ទះ។ វាសនាបិទសៀវភៅកត់ត្រា ដោយមានទឹកមុខជ្រះថ្លា។)*

**វាសនា：** ខ្ញុំយល់ហើយតា។ ការអភិរក្សភូមិមិនមែនគ្រាន់តែរក្សាផ្ទះចាស់ទេ តែគឺរក្សាទំនាក់ទំនង និងទឹកចិត្តមនុស្សដែលរស់នៅក្នុងនោះ។

**តាសុខ：** ល្អណាស់ចៅ។ ចាំទុកថា ទោះចៅទៅឆ្ងាយប៉ុណ្ណាក៏ដោយ ទឹកដីកំណើតនៅតែរង់ចាំស្តាប់សំឡេងរបស់ចៅជានិច្ច។

**មីងសុខា：** តោះ! ល្មមចូលផ្ទះលាងដៃញ៉ាំបាយល្ងាចហើយ។ ស្អែកព្រឹកចាំចេញទៅថតបន្តទៀត!

---
`.trim();

  const res = scanStoryContent(khmerMd, "chapey.md");
  assert.equal(res.titleKm, "ក្លិនផ្សែងចង្ក្រាន និងសំឡេងចាប៉ីពេលល្ងាច");
  assert.equal(res.characters.length, 3, "Must detect exactly 3 characters (no phantom narrator)");

  const taSok = res.characters.find((c) => c.displayName === "តាសុខ");
  const mingSokha = res.characters.find((c) => c.displayName === "មីងសុខា");
  const veasna = res.characters.find((c) => c.displayName === "វាសនា");
  assert.ok(taSok && mingSokha && veasna);
  assert.equal(taSok.age, 68);
  assert.equal(taSok.matchedCharacterId, "kh_male_senior_69y");
  assert.equal(mingSokha.age, 52);
  assert.equal(mingSokha.matchedCharacterId, "kh_female_mid_54y");
  assert.equal(veasna.age, 24);
  assert.equal(veasna.matchedCharacterId, "kh_male_young_23y");

  assert.equal(res.hasExplicitSceneCasts, true);
  assert.equal(res.sceneGroups?.length, 3);
  assert.equal(res.sceneGroups?.[0].characterCount, 2, "Scene 1 has 2 characters (វាសនា, មីងសុខា)");
  assert.equal(res.sceneGroups?.[0].dialogueTurnCount, 4);
  assert.equal(res.sceneGroups?.[1].characterCount, 3, "Scene 2 has 3 characters");
  assert.equal(res.sceneGroups?.[1].dialogueTurnCount, 4);
  assert.equal(res.sceneGroups?.[2].characterCount, 3, "Scene 3 has 3 characters");
  assert.equal(res.sceneGroups?.[2].dialogueTurnCount, 3);

  assert.equal(res.scenes.length, 11);
  for (const sc of res.scenes) {
    assert.equal(sc.participants.filter((p) => p.isSpeaking).length, 1);
    assert.ok(!/[*#()«»៖：:]/.test(sc.subtitleText), `Unexpected symbol in: ${sc.subtitleText}`);
    assert.ok(!sc.subtitleText.includes("..."), `Unexpected ellipsis in: ${sc.subtitleText}`);
  }

  // Built project respects exact per-scene cast counts by default
  const proj = buildStory3DProjectFromScan(res);
  assert.equal(proj.scenes.length, 11);
  // First 4 turns (Scene 1) => 2 actors
  for (let i = 0; i < 4; i += 1) {
    assert.equal(proj.scenes[i].actors.length, 2, `Turn ${i + 1} should have 2 actors`);
  }
  // Turns 5..8 (Scene 2) => 3 actors
  for (let i = 4; i < 8; i += 1) {
    assert.equal(proj.scenes[i].actors.length, 3, `Turn ${i + 1} should have 3 actors`);
  }
  // Turns 9..11 (Scene 3) => 3 actors with twilight lighting
  for (let i = 8; i < 11; i += 1) {
    assert.equal(proj.scenes[i].actors.length, 3, `Turn ${i + 1} should have 3 actors`);
    assert.equal(res.scenes[i].location.lightingPresetId, "moonlit_mist");
  }
});

test("keeps standing characters at exact same (x, z) across turns and scenes unless they walk", () => {
  const script = `
### ឈុតទី ១៖ មុខផ្ទះមីងសុខា
វាសនា: សួស្ដីអ៊ំស្រី ថ្ងៃនេះមេឃស្រឡះល្អណាស់។
មីងសុខា: សួស្ដីចៅ អង្គុយលេងសិនមក។
វាសនា: បាទអ៊ំ ខ្ញុំសូមសួរពីរឿងភូមិបន្តិច។
មីងសុខា: ចាំអ៊ំប្រាប់ចៅ។

### ឈុតទី ២៖ មុខផ្ទះមីងសុខា
តាសុខ: សួស្ដីចៅវាសនា និងមីងសុខា!
វាសនា: បាទតា មកដល់ហើយ។
មីងសុខា: (ដើរចូលមកកណ្ដាល) មកញ៉ាំបង្អែមទាំងអស់គ្នា!
តាសុខ: ល្អណាស់ តោះយើងនិយាយគ្នាលេង។
`.trim();

  const res = scanStoryContent(script, "persistent_pos.md");
  const proj = buildStory3DProjectFromScan(res);

  const keyByName = new Map(res.characters.map((c) => [c.displayName, c.key]));
  const byName = (sceneIdx: number, name: string) => {
    const key = keyByName.get(name);
    assert.ok(key, `Missing character key for ${name}`);
    return proj.scenes[sceneIdx].actors.find((a) => a.id.endsWith(`-${key}`));
  };

  // Scene 1 turns 0..3: both វាសនា and មីងសុខា stay at exact same (x, z) while alternating speech
  const v0 = byName(0, "វាសនា");
  const m0 = byName(0, "មីងសុខា");
  assert.ok(v0 && m0);

  for (let i = 1; i < 4; i += 1) {
    const vi = byName(i, "វាសនា");
    const mi = byName(i, "មីងសុខា");
    assert.ok(vi && mi);
    assert.equal(vi.x, v0.x, `វាសនា x shifted at turn ${i}`);
    assert.equal(vi.z, v0.z, `វាសនា z shifted at turn ${i}`);
    assert.equal(mi.x, m0.x, `មីងសុខា x shifted at turn ${i}`);
    assert.equal(mi.z, m0.z, `មីងសុខា z shifted at turn ${i}`);
  }

  // Scene 2 turns 4..5: តាសុខ joins, while វាសនា and មីងសុខា keep exact Scene 1 (x, z)
  const v4 = byName(4, "វាសនា");
  const m4 = byName(4, "មីងសុខា");
  const t4 = byName(4, "តាសុខ");
  assert.ok(v4 && m4 && t4);
  assert.equal(v4.x, v0.x);
  assert.equal(v4.z, v0.z);
  assert.equal(m4.x, m0.x);
  assert.equal(m4.z, m0.z);

  const v5 = byName(5, "វាសនា");
  const m5 = byName(5, "មីងសុខា");
  const t5 = byName(5, "តាសុខ");
  assert.ok(v5 && m5 && t5);
  assert.equal(v5.x, v0.x);
  assert.equal(v5.z, v0.z);
  assert.equal(m5.x, m0.x);
  assert.equal(m5.z, m0.z);
  assert.equal(t5.x, t4.x);
  assert.equal(t5.z, t4.z);

  // Turn 6: មីងសុខា explicitly walks (walk_center) -> may update position, then keeps new spot on turn 7
  const m6 = byName(6, "មីងសុខា");
  const m7 = byName(7, "មីងសុខា");
  assert.ok(m6 && m7);
  assert.equal(m6.action, "walk_center");
  const walkedDist = Math.hypot(m6.x - m0.x, m6.z - m0.z);
  assert.ok(walkedDist > 0.05, `Expected walk_center to change position, got dist=${walkedDist}`);
  assert.equal(m7.x, m6.x, "Walked position should persist into next turn");
  assert.equal(m7.z, m6.z, "Walked position should persist into next turn");

  // Non-walking peers still remain at their original positions on turns 6 and 7
  assert.equal(byName(6, "វាសនា")?.x, v0.x);
  assert.equal(byName(6, "វាសនា")?.z, v0.z);
  assert.equal(byName(7, "តាសុខ")?.x, t4.x);
  assert.equal(byName(7, "តាសុខ")?.z, t4.z);
});

