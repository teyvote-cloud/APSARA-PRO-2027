import test, { describe } from "node:test";
import assert from "node:assert/strict";
import type { ApsaraVoice } from "../data/apsaraCatalog";
import { DOLL_CHARACTER_IDS, DOLL_EMOTIONS } from "./roamingDollState.ts";
import { createDefaultStory3DProject, parseStory3DProject, serializeStory3DProject } from "./story3dState.ts";
import {
  DOLL_VOICE_HINTS,
  buildDramaCuesFromStory3D,
  clampDialogueVolume,
  cleanSpokenDialogueText,
  computeBgmDuckingFactor,
  computeFittedSceneDuration,
  hasNonDialogueSymbols,
  mapDollEmotionToApsara,
  pickVoiceIdForDollCharacter,
  resolveSceneVoiceId,
  stripDialogueSymbolsLive,
} from "./story3dDialogueAudio.ts";

const MOCK_VOICES: ApsaraVoice[] = [
  {
    id: "km-female-adult",
    name: "Sokha Female",
    language: "Khmer",
    gender: "female",
    ageGroup: "adult",
    category: "story",
    format: "wav",
    filePath: "",
    sampleUrl: "",
    refText: "",
    recommendedPreset: "storyteller",
    khmerRole: "",
    conversationalPersona: "",
    conversationalSample: "",
    prebuiltVoice: "Kore",
  },
  {
    id: "km-female-senior",
    name: "Yeay Grandma",
    language: "Khmer",
    gender: "female",
    ageGroup: "senior",
    category: "story",
    format: "wav",
    filePath: "",
    sampleUrl: "",
    refText: "",
    recommendedPreset: "storyteller",
    khmerRole: "",
    conversationalPersona: "",
    conversationalSample: "",
    prebuiltVoice: "Kore",
  },
  {
    id: "km-male-adult",
    name: "Dara Male",
    language: "Khmer",
    gender: "male",
    ageGroup: "adult",
    category: "story",
    format: "wav",
    filePath: "",
    sampleUrl: "",
    refText: "",
    recommendedPreset: "natural_casual",
    khmerRole: "",
    conversationalPersona: "",
    conversationalSample: "",
    prebuiltVoice: "Fenrir",
  },
  {
    id: "km-male-senior",
    name: "Ta Elder",
    language: "Khmer",
    gender: "male",
    ageGroup: "senior",
    category: "story",
    format: "wav",
    filePath: "",
    sampleUrl: "",
    refText: "",
    recommendedPreset: "storyteller",
    khmerRole: "",
    conversationalPersona: "",
    conversationalSample: "",
    prebuiltVoice: "Charon",
  },
  {
    id: "km-male-child",
    name: "Pich Boy",
    language: "Khmer",
    gender: "male",
    ageGroup: "child",
    category: "story",
    format: "wav",
    filePath: "",
    sampleUrl: "",
    refText: "",
    recommendedPreset: "short_reel",
    khmerRole: "",
    conversationalPersona: "",
    conversationalSample: "",
    prebuiltVoice: "Puck",
  },
];

describe("story3dDialogueAudio", () => {
  test("defines voice hints for all 11 Khmer 3D characters and casts matching gender/age", () => {
    for (const id of DOLL_CHARACTER_IDS) {
      assert.ok(DOLL_VOICE_HINTS[id], `missing hint for ${id}`);
    }
    assert.equal(pickVoiceIdForDollCharacter("apsara", MOCK_VOICES), "km-female-adult");
    assert.equal(pickVoiceIdForDollCharacter("khmer_grandma", MOCK_VOICES), "km-female-senior");
    assert.equal(pickVoiceIdForDollCharacter("hanuman", MOCK_VOICES), "km-male-adult");
    assert.equal(pickVoiceIdForDollCharacter("khmer_elder", MOCK_VOICES), "km-male-senior");
    assert.equal(pickVoiceIdForDollCharacter("khmer_krama_boy", MOCK_VOICES), "km-male-child");
  });

  test("maps all 47 doll emotions to valid ApsaraVox emotion and breath keys", () => {
    for (const emo of DOLL_EMOTIONS) {
      const mapped = mapDollEmotionToApsara(emo);
      assert.ok(mapped.emotion.length > 0);
      assert.ok(["subtle", "natural", "expressive"].includes(mapped.breathLevel));
    }
    assert.equal(mapDollEmotionToApsara("angry").emotion, "angry_intense");
    assert.equal(mapDollEmotionToApsara("joy_happy").emotion, "happy_laugh");
  });

  test("builds contiguous DramaCue list from 3D Story scenes with custom voice overrides", () => {
    const project = createDefaultStory3DProject();
    project.scenes[0].dialogueVoiceId = "km-male-senior";
    assert.equal(resolveSceneVoiceId(project.scenes[0], MOCK_VOICES), "km-male-senior");

    const cues = buildDramaCuesFromStory3D(project.scenes, MOCK_VOICES, {
      [project.scenes[0].id]: {
        sceneId: project.scenes[0].id,
        audioDataUrl: "data:audio/wav;base64,AAAA",
        audioBase64: "AAAA",
        durationSec: 3.4,
        engineUsed: "edge",
        voiceId: "km-male-senior",
        voiceName: "Ta Elder",
        text: project.scenes[0].subtitleText.trim(),
      },
    });
    assert.equal(cues.length, project.scenes.length);
    assert.equal(cues[0].startSec, 0);
    assert.equal(cues[0].voiceId, "km-male-senior");
    assert.equal(cues[0].dubAudioUrl, "data:audio/wav;base64,AAAA");
    assert.equal(cues[1].startSec, project.scenes[0].durationSec);
  });

  test("computes BGM auto-ducking, volume clamping, and scene duration auto-fit", () => {
    assert.equal(computeBgmDuckingFactor(false, true), 1);
    assert.equal(computeBgmDuckingFactor(true, false), 1);
    assert.ok(computeBgmDuckingFactor(true, true) < 0.5);

    assert.equal(clampDialogueVolume(1.6), 1);
    assert.equal(clampDialogueVolume(-0.2), 0);
    assert.equal(clampDialogueVolume(0.75), 0.75);

    assert.equal(computeFittedSceneDuration(5, 3.2), 5);
    assert.equal(computeFittedSceneDuration(5, 6.1), 7);
    assert.equal(computeFittedSceneDuration(5, 22), 15);
  });

  test("persists scene dialogue voice settings across JSON round-trip", () => {
    const project = createDefaultStory3DProject();
    project.scenes[0].dialogueVoiceId = "km-female-senior";
    project.scenes[0].dialogueVolume = 0.82;
    project.scenes[0].autoDuckBgm = false;

    const parsed = parseStory3DProject(serializeStory3DProject(project));
    assert.ok(parsed);
    assert.equal(parsed.scenes[0].dialogueVoiceId, "km-female-senior");
    assert.equal(parsed.scenes[0].dialogueVolume, 0.82);
    assert.equal(parsed.scenes[0].autoDuckBgm, false);
  });

  test("strips stage directions, scene headers, speaker prefixes, and non-spoken symbols from dialogue text", () => {
    assert.equal(
      cleanSpokenDialogueText("Scene 1 - វាសនា & មីងសុខា (មុខផ្ទះឈើខ្មែរ)"),
      "វាសនា មីងសុខា"
    );
    assert.equal(
      cleanSpokenDialogueText("តាសុខ: សួស្ដីកូនៗ! [ញញឹម] ដើរយឺតៗ... កុំប្រញាប់ពេក!"),
      "សួស្ដីកូនៗ! ដើរយឺតៗ កុំប្រញាប់ពេក!"
    );
    assert.equal(
      cleanSpokenDialogueText("«អរគុណណាស់» — *សប្បាយចិត្ត* #1 / 2"),
      "អរគុណណាស់ សប្បាយចិត្ត 1 2"
    );
    assert.equal(
      cleanSpokenDialogueText("**ក្លិនផ្សែងចង្ក្រាន និងសំឡេងចាប៉ីពេលល្ងាច** ##"),
      "ក្លិនផ្សែងចង្ក្រាន និងសំឡេងចាប៉ីពេលល្ងាច"
    );
    assert.equal(
      stripDialogueSymbolsLive("**ក្លិនផ្សែងចង្ក្រាន និងសំឡេងចាប៉ីពេលល្ងាច** ## "),
      "ក្លិនផ្សែងចង្ក្រាន និងសំឡេងចាប៉ីពេលល្ងាច  "
    );
    assert.equal(hasNonDialogueSymbols("សួស្ដីកូន!"), false);
    assert.equal(hasNonDialogueSymbols("សួស្ដីកូន! (ញញឹម)"), true);
  });

  test("calibrates soft family-dinner humorous laughter ApsaraVox profiles across all 8 age stages", async () => {
    const {
      FAMILY_DINNER_LAUGH_PROFILES,
      isFamilyDinnerDialogueText,
      isHumorousOrLaughDialogueText,
      resolveFamilyDinnerApsaraVoiceProfile,
    } = await import("./story3dDialogueAudio.ts");
    const { AGE_SPEECH_STAGE_ORDER } = await import("./story3dAgeDialogue.ts");

    assert.equal(isFamilyDinnerDialogueText("តោះជុំគ្រួសារញ៉ាំបាយល្ងាច!"), true);
    assert.equal(isFamilyDinnerDialogueText("ថ្ងៃនេះទៅសាលារៀន"), false);
    assert.equal(isHumorousOrLaughDialogueText("ហិហិ កំប្លែងណាស់!"), true);

    const volumes: number[] = [];
    for (const stageId of AGE_SPEECH_STAGE_ORDER) {
      const p = FAMILY_DINNER_LAUGH_PROFILES[stageId];
      assert.ok(p, `missing profile for ${stageId}`);
      assert.ok(p.speechVolume >= 0.65 && p.speechVolume <= 0.9, `out-of-range volume for ${stageId}: ${p.speechVolume}`);
      assert.ok(p.laughGainScale >= 0.35 && p.laughGainScale <= 0.8);
      assert.ok(["happy_laugh", "comedic_funny"].includes(p.emotion));
      assert.equal(p.breathLevel, "natural");
      assert.ok(p.directionEn.length > 10);
      volumes.push(p.speechVolume);
    }
    assert.equal(new Set(volumes).size, AGE_SPEECH_STAGE_ORDER.length, "each age stage should have a distinct gentle volume");

    const baby = resolveFamilyDinnerApsaraVoiceProfile({
      characterId: "mn_male_baby_8m",
      text: "ម៉ាក់ៗ បាយល្ងាចឆ្ងាញ់ ហិហិ!",
      baseVolume: 1,
    });
    const elder = resolveFamilyDinnerApsaraVoiceProfile({
      characterId: "mn_female_elder_83y",
      text: "ចៅៗជុំតុបាយល្ងាច ហាហា សប្បាយចិត្តណាស់!",
      baseVolume: 1,
    });
    assert.equal(baby.isFamilyDinnerLaugh, true);
    assert.equal(elder.isFamilyDinnerLaugh, true);
    assert.ok(baby.laughPitchMult > elder.laughPitchMult);
    assert.ok(baby.laughPulses > elder.laughPulses);
    assert.ok(baby.effectiveVolume > elder.effectiveVolume);

    const serious = resolveFamilyDinnerApsaraVoiceProfile({
      characterId: "khmer_man",
      text: "បាយល្ងាចនេះ",
      emotion: "angry_intense",
      isFamilyDinner: true,
      baseVolume: 1,
    });
    assert.equal(serious.isFamilyDinnerLaugh, false);
    assert.equal(serious.effectiveVolume, 1);

    // Non-dinner lines preserve normal volume
    const normal = resolveFamilyDinnerApsaraVoiceProfile({
      characterId: "khmer_woman",
      text: "សួស្តី! ថ្ងៃនេះអាកាសធាតុល្អណាស់។",
      baseVolume: 0.9,
    });
    assert.equal(normal.isFamilyDinnerLaugh, false);
    assert.equal(normal.effectiveVolume, 0.9);
  });

  test("calibrates gentle laughter across ALL non-dinner family comedy scenes for every age stage", async () => {
    const {
      isFamilyComedyDialogueText,
      resolveFamilyComedyApsaraVoiceProfile,
    } = await import("./story3dDialogueAudio.ts");

    assert.equal(isFamilyComedyDialogueText("តាៗ! ដោះវ៉ែនតាឱ្យកូនលេង ហិហិ!"), true);
    assert.equal(isFamilyComedyDialogueText("បងប្រុសនិយាយកំប្លែងចុកពោះ!"), true);
    assert.equal(isFamilyComedyDialogueText("ថ្ងៃនេះទៅសាលារៀន"), false);

    const babyComedy = resolveFamilyComedyApsaraVoiceProfile({
      characterId: "mn_female_baby_8m",
      text: "យាយៗ! កូនស្រីយំក្លែងក្លាយ... ឱ្យតែបីភ្លាមស្ងាត់!",
      baseVolume: 1,
    });
    const teenComedy = resolveFamilyComedyApsaraVoiceProfile({
      characterId: "mn_male_teen_14y",
      text: "បងស្រីកុំញ៉ោះខ្ញុំទៀត កំប្លែងណាស់!",
      baseVolume: 1,
    });
    const midComedy = resolveFamilyComedyApsaraVoiceProfile({
      characterId: "mn_male_mid_54y",
      text: "ប្រពន្ធស្លប្រៃបន្តិច ប៉ុន្តែនៅតែឆ្ងាញ់!",
      baseVolume: 1,
    });
    const seniorComedy = resolveFamilyComedyApsaraVoiceProfile({
      characterId: "mn_female_senior_68y",
      text: "ចៅៗសើចកក់ក្តៅពេញផ្ទះ!",
      baseVolume: 1,
    });
    const emotionOnlyComedy = resolveFamilyComedyApsaraVoiceProfile({
      characterId: "mn_female_young_22y",
      text: "ម៉ាក់មើលប៉ាចុះ!",
      emotion: "playful_teasing",
      baseVolume: 1,
    });

    assert.equal(babyComedy.isFamilyComedyLaugh, true);
    assert.equal(teenComedy.isFamilyComedyLaugh, true);
    assert.equal(teenComedy.emotion, "comedic_funny");
    assert.equal(midComedy.isFamilyComedyLaugh, true);
    assert.equal(seniorComedy.isFamilyComedyLaugh, true);
    assert.equal(emotionOnlyComedy.isFamilyComedyLaugh, true);
    assert.equal(emotionOnlyComedy.emotion, "comedic_funny");
    assert.ok(teenComedy.effectiveVolume > midComedy.effectiveVolume);
    assert.ok(midComedy.effectiveVolume > seniorComedy.effectiveVolume);
    assert.ok(seniorComedy.effectiveVolume > babyComedy.effectiveVolume);
  });
});
