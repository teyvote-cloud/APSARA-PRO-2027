import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  AGE_SPEECH_STAGES,
  AGE_SPEECH_STAGE_ORDER,
  adaptKhmerLineForAgePair,
  formatCharacterAgeBadgeKm,
  getAgeAwareOpeningLines,
  getAgeAwareRepliesForTopic,
  resolveAgeSpeechPair,
  resolveCharacterAgeInfo,
} from "./story3dAgeDialogue.ts";
import {
  type SocialDialogueTopic,
  buildContextualSocialReply,
  buildGreetingReplyLine,
  buildOpeningGreetingLine,
  estimateKhmerSpeechDurationSec,
} from "./story3dSocialDialogue.ts";
import { buildSocialNeuralTtsPayload } from "./story3dSocialNeuralSpeech.ts";
import {
  AGE_QA_DIALOGUE_PAIRS,
  CROSS_AGE_QA_PAIRS,
  getQaPairsForAgeStage,
} from "./story3dAgeQaCatalog.ts";

describe("story3dAgeDialogue (8 months -> 83 years)", () => {
  it("recognizes every life stage accurately from 8m to 83y across genders", () => {
    const cases: Array<[string, string, string, string]> = [
      ["kh_male_baby_8m", "infant_8m", "៨ខែ", "male"],
      ["cn_female_baby_8m", "infant_8m", "៨ខែ", "female"],
      ["kh_male_boy_5y", "child_5y", "៥ឆ្នាំ", "male"],
      ["jp_female_girl_5y", "child_5y", "៥ឆ្នាំ", "female"],
      ["kh_female_teen_14y", "teen_14y", "១៤ឆ្នាំ", "female"],
      ["us_male_teen_14y", "teen_14y", "១៤ឆ្នាំ", "male"],
      ["kh_female_young_22y", "young_22_23y", "២២ឆ្នាំ", "female"],
      ["kh_male_young_23y", "young_22_23y", "២៣ឆ្នាំ", "male"],
      ["kh_male_adult_38y", "adult_38y", "៣៨ឆ្នាំ", "male"],
      ["cn_female_adult_38y", "adult_38y", "៣៨ឆ្នាំ", "female"],
      ["kh_male_mid_54y", "mid_54y", "៥៤ឆ្នាំ", "male"],
      ["kr_female_mid_54y", "mid_54y", "៥៤ឆ្នាំ", "female"],
      ["kh_female_senior_68y", "senior_68_69y", "៦៨ឆ្នាំ", "female"],
      ["kh_male_senior_69y", "senior_68_69y", "៦៩ឆ្នាំ", "male"],
      ["kh_male_elder_83y", "elder_83y", "៨៣ឆ្នាំ", "male"],
      ["cn_female_elder_83y", "elder_83y", "៨៣ឆ្នាំ", "female"],
    ];

    for (const [id, expectedStage, expectedAgeKm, expectedGender] of cases) {
      const info = resolveCharacterAgeInfo(id);
      assert.equal(info.stageId, expectedStage, `stage mismatch for ${id}`);
      assert.equal(info.ageLabelKm, expectedAgeKm, `ageLabelKm mismatch for ${id}`);
      assert.equal(info.gender, expectedGender, `gender mismatch for ${id}`);
      assert.ok(formatCharacterAgeBadgeKm(info).includes(expectedAgeKm));
    }

    // Classic/mythic IDs fallback gracefully
    assert.equal(resolveCharacterAgeInfo("khmer_grandma").stageId, "senior_68_69y");
    assert.equal(resolveCharacterAgeInfo("khmer_elder").stageId, "senior_68_69y");
    assert.equal(resolveCharacterAgeInfo("khmer_kid").stageId, "child_5y");
    assert.equal(resolveCharacterAgeInfo("lotus").stageId, "young_22_23y");
    assert.equal(resolveCharacterAgeInfo("apsara").stageId, "adult_38y");
    assert.equal(AGE_SPEECH_STAGE_ORDER.length, 8);
    for (const stageId of AGE_SPEECH_STAGE_ORDER) {
      assert.ok(AGE_SPEECH_STAGES[stageId].speechStyleKm.length > 0);
    }
  });

  it("adapts Khmer politeness, greetings, and self-pronouns between different age pairs", () => {
    const baby = resolveCharacterAgeInfo("kh_male_baby_8m");
    const child = resolveCharacterAgeInfo("kh_male_boy_5y");
    const teen = resolveCharacterAgeInfo("kh_female_teen_14y");
    const adultF = resolveCharacterAgeInfo("kh_female_adult_38y");
    const grandma = resolveCharacterAgeInfo("kh_female_senior_68y");
    const elderM = resolveCharacterAgeInfo("kh_male_elder_83y");

    // Baby always babbles affectionately
    const babyToMom = resolveAgeSpeechPair(baby, adultF);
    assert.equal(babyToMom.relation, "infant");
    assert.equal(babyToMom.partnerAddressKm, "ម៉ាក់ៗ");
    const adaptedBaby = adaptKhmerLineForAgePair(
      "ថ្ងៃនេះអាកាសធាតុល្អណាស់ សមនឹងដើរលេង!",
      baby,
      adultF
    );
    assert.ok(adaptedBaby.includes("ម៉ាក់ៗ") || adaptedBaby.includes("អាអ៊ូ"));

    // Child speaking to 83y grandfather uses ជម្រាបសួរ & លោកតា & ចៅ
    const childToElder = resolveAgeSpeechPair(child, elderM);
    assert.equal(childToElder.isSpeakingToElder, true);
    assert.equal(childToElder.greetingWordKm, "ជម្រាបសួរ");
    assert.equal(childToElder.partnerAddressKm, "លោកតា");
    assert.equal(childToElder.selfPronounKm, "ចៅ");

    // Teen speaking to 68y grandmother uses លោកយាយ
    const teenToGrandma = resolveAgeSpeechPair(teen, grandma);
    assert.equal(teenToGrandma.partnerAddressKm, "លោកយាយ");
    assert.equal(teenToGrandma.greetingWordKm, "ជម្រាបសួរ");

    // 83y grandfather speaking to child calls them ចៅ and self តា
    const elderToChild = resolveAgeSpeechPair(elderM, child);
    assert.equal(elderToChild.isSpeakingToYounger, true);
    assert.equal(elderToChild.selfPronounKm, "តា");
    assert.equal(elderToChild.partnerAddressKm, "ចៅ");
  });

  it("generates distinct age-appropriate dialogue lines and speech durations from 8m to 83y", () => {
    const babyOpen = buildOpeningGreetingLine({
      partnerEmotion: "joy_happy",
      ownBaseEmotion: "joy_happy",
      speakerCharacterId: "kh_male_baby_8m",
      partnerCharacterId: "kh_female_adult_38y",
      randValue: 0.1,
    });
    assert.ok(
      /(ម៉ាក់|ប៉ា|យាយ|តា|កូនប្រុស|កូនស្រី|អាអ៊ូ|អា!|ហិហិ|អ៊ែ|អ៊ូ|ញ៉ាំ)/u.test(babyOpen.textKm),
      `Expected infant speech, got: ${babyOpen.textKm}`
    );

    const babyReply = buildGreetingReplyLine({
      initiatorGreetingKm: "ចៅអើយ ហូបបាយហើយឬនៅ?",
      partnerEmotion: "joy_happy",
      ownBaseEmotion: "joy_happy",
      speakerCharacterId: "kh_male_baby_8m",
      partnerCharacterId: "kh_female_senior_68y",
      randValue: 0.0,
    });
    assert.ok(
      /(យាយ|ញ៉ាំ|ម៉ាំ|ហិហិ|អ៊ូ)/u.test(babyReply.textKm),
      `Expected infant reply to grandma, got: ${babyReply.textKm}`
    );

    const elderReply = buildContextualSocialReply({
      partnerLineKm: "ជម្រាបសួរលោកតា! ថ្ងៃនេះសុខសប្បាយជាទេ?",
      partnerEmotion: "joy_happy",
      ownBaseEmotion: "calm_peaceful",
      speakerCharacterId: "kh_male_elder_83y",
      partnerCharacterId: "kh_female_teen_14y",
      randValue: 0.0,
    });
    assert.ok(
      /(តា|ចៅ|ជូនពរ|អាយុ)/u.test(elderReply.textKm),
      `Expected 83y elder Khmer reply, got: ${elderReply.textKm}`
    );

    const sampleLine = "ថ្ងៃនេះអាកាសធាតុល្អណាស់ សូមថែរក្សាសុខភាពផង!";
    const childDur = estimateKhmerSpeechDurationSec(
      sampleLine,
      resolveCharacterAgeInfo("kh_male_boy_5y")
    );
    const elderDur = estimateKhmerSpeechDurationSec(
      sampleLine,
      resolveCharacterAgeInfo("kh_male_elder_83y")
    );
    assert.ok(elderDur > childDur, `Expected 83y elder (${elderDur}s) slower than 5y child (${childDur}s)`);

    // Live Neural speech payload passes exact ageYears
    const babyPayload = buildSocialNeuralTtsPayload({
      actorId: "a1",
      characterId: "kh_male_baby_8m",
      text: "ម៉ាក់ៗ ហិហិ!",
    });
    const elderPayload = buildSocialNeuralTtsPayload({
      actorId: "a2",
      characterId: "kh_male_elder_83y",
      text: "សូមជូនពរចៅៗសុខសប្បាយ!",
    });
    assert.equal(babyPayload?.ageYears, 0.67);
    assert.equal(elderPayload?.ageYears, 83);
  });

  it("provides doubled gender-distinct opening and reply pools across all 8 life stages and 15 topics", () => {
    const topics: SocialDialogueTopic[] = [
      "greeting_wellbeing",
      "weather_scenery",
      "food_drink",
      "vehicles_travel",
      "animals_nature",
      "sad_comfort",
      "tired_rest",
      "fear_protect",
      "angry_argue",
      "happy_celebrate",
      "memory_nostalgia",
      "gratitude_compliment",
      "plan_invite",
      "curious_story",
      "farewell",
    ];
    const minOpenByStage: Record<string, number> = {
      infant_8m: 264,
      child_5y: 216,
      teen_14y: 184,
      young_22_23y: 184,
      adult_38y: 200,
      mid_54y: 168,
      senior_68_69y: 200,
      elder_83y: 216,
    };
    const minRepliesByStage: Record<string, number> = {
      infant_8m: 1144,
      child_5y: 830,
      teen_14y: 686,
      young_22_23y: 654,
      adult_38y: 630,
      mid_54y: 654,
      senior_68_69y: 678,
      elder_83y: 572,
    };
    const partner = resolveCharacterAgeInfo("kh_male_adult_38y");
    const genderSamples: Record<string, [string, string]> = {
      infant_8m: ["kh_male_baby_8m", "kh_female_baby_8m"],
      child_5y: ["kh_male_boy_5y", "kh_female_girl_5y"],
      teen_14y: ["kh_male_teen_14y", "kh_female_teen_14y"],
      young_22_23y: ["kh_male_young_23y", "kh_female_young_22y"],
      adult_38y: ["kh_male_adult_38y", "kh_female_adult_38y"],
      mid_54y: ["kh_male_mid_54y", "kh_female_mid_54y"],
      senior_68_69y: ["kh_male_senior_69y", "kh_female_senior_68y"],
      elder_83y: ["kh_male_elder_83y", "kh_female_elder_83y"],
    };

    for (const stageId of AGE_SPEECH_STAGE_ORDER) {
      const [maleId, femaleId] = genderSamples[stageId];
      const male = resolveCharacterAgeInfo(maleId);
      const female = resolveCharacterAgeInfo(femaleId);
      const openM = getAgeAwareOpeningLines(male, partner);
      const openF = getAgeAwareOpeningLines(female, partner);

      assert.ok(openM.length >= minOpenByStage[stageId], `${stageId} male openings too low: ${openM.length}`);
      assert.ok(openF.length >= minOpenByStage[stageId], `${stageId} female openings too low: ${openF.length}`);
      assert.equal(new Set(openM).size, openM.length, `${stageId} male openings contain duplicates`);
      assert.equal(new Set(openF).size, openF.length, `${stageId} female openings contain duplicates`);
      assert.ok(new Set([...openM, ...openF]).size > openM.length + 20, `${stageId} male/female openings must diverge`);

      let totalM = 0;
      let totalF = 0;
      for (const topic of topics) {
        const repM = getAgeAwareRepliesForTopic(topic, male, partner) ?? [];
        const repF = getAgeAwareRepliesForTopic(topic, female, partner) ?? [];
        assert.ok(repM.length >= 8, `${stageId}/${topic} male replies too few: ${repM.length}`);
        assert.ok(repF.length >= 8, `${stageId}/${topic} female replies too few: ${repF.length}`);
        assert.equal(new Set(repM).size, repM.length, `${stageId}/${topic} male replies contain duplicates`);
        assert.equal(new Set(repF).size, repF.length, `${stageId}/${topic} female replies contain duplicates`);
        totalM += repM.length;
        totalF += repF.length;
      }
      assert.ok(totalM >= minRepliesByStage[stageId], `${stageId} male total replies too low: ${totalM}`);
      assert.ok(totalF >= minRepliesByStage[stageId], `${stageId} female total replies too low: ${totalF}`);
    }
  });

  it("includes distinct family-dinner and food phrases across all 8 life stages and genders", () => {
    const partner = resolveCharacterAgeInfo("kh_male_adult_38y");
    const genderSamples: Record<string, [string, string]> = {
      infant_8m: ["kh_male_baby_8m", "kh_female_baby_8m"],
      child_5y: ["kh_male_boy_5y", "kh_female_girl_5y"],
      teen_14y: ["kh_male_teen_14y", "kh_female_teen_14y"],
      young_22_23y: ["kh_male_young_23y", "kh_female_young_22y"],
      adult_38y: ["kh_male_adult_38y", "kh_female_adult_38y"],
      mid_54y: ["kh_male_mid_54y", "kh_female_mid_54y"],
      senior_68_69y: ["kh_male_senior_69y", "kh_female_senior_68y"],
      elder_83y: ["kh_male_elder_83y", "kh_female_elder_83y"],
    };
    const dinnerRe = /បាយល្ងាច|តុបាយ|សម្ល|បបរ|ជុំគ្រួសារ|ដាំបាយ|ស្លម្ហូប|អាហារពេលល្ងាច|ស៊ុប|ម្ហូប|ហូបបាយ/u;

    for (const stageId of AGE_SPEECH_STAGE_ORDER) {
      const [maleId, femaleId] = genderSamples[stageId];
      const male = resolveCharacterAgeInfo(maleId);
      const female = resolveCharacterAgeInfo(femaleId);
      const openM = getAgeAwareOpeningLines(male, partner).filter((s) => dinnerRe.test(s));
      const openF = getAgeAwareOpeningLines(female, partner).filter((s) => dinnerRe.test(s));
      const foodM = (getAgeAwareRepliesForTopic("food_drink", male, partner) ?? []).filter((s) => dinnerRe.test(s));
      const foodF = (getAgeAwareRepliesForTopic("food_drink", female, partner) ?? []).filter((s) => dinnerRe.test(s));

      assert.ok(openM.length >= 6, `${stageId} male dinner openings too few: ${openM.length}`);
      assert.ok(openF.length >= 6, `${stageId} female dinner openings too few: ${openF.length}`);
      assert.ok(foodM.length >= 8, `${stageId} male dinner food_drink replies too few: ${foodM.length}`);
      assert.ok(foodF.length >= 8, `${stageId} female dinner food_drink replies too few: ${foodF.length}`);
    }
  });

  it("includes distinct joyful/happy phrases across all 8 life stages and both genders", () => {
    const partner = resolveCharacterAgeInfo("kh_male_adult_38y");
    const genderSamples: Record<string, [string, string]> = {
      infant_8m: ["kh_male_baby_8m", "kh_female_baby_8m"],
      child_5y: ["kh_male_boy_5y", "kh_female_girl_5y"],
      teen_14y: ["kh_male_teen_14y", "kh_female_teen_14y"],
      young_22_23y: ["kh_male_young_23y", "kh_female_young_22y"],
      adult_38y: ["kh_male_adult_38y", "kh_female_adult_38y"],
      mid_54y: ["kh_male_mid_54y", "kh_female_mid_54y"],
      senior_68_69y: ["kh_male_senior_69y", "kh_female_senior_68y"],
      elder_83y: ["kh_male_elder_83y", "kh_female_elder_83y"],
    };
    const joyRe = /សប្បាយ|រីករាយ|អបអរ|រំភើប|ញញឹម|អរគុណ|ជយោ|សាធុ|ហិហិ|ហាហា|យេ៎/u;

    for (const stageId of AGE_SPEECH_STAGE_ORDER) {
      const [maleId, femaleId] = genderSamples[stageId];
      const male = resolveCharacterAgeInfo(maleId);
      const female = resolveCharacterAgeInfo(femaleId);
      const openM = getAgeAwareOpeningLines(male, partner);
      const openF = getAgeAwareOpeningLines(female, partner);
      const happyM = getAgeAwareRepliesForTopic("happy_celebrate", male, partner) ?? [];
      const happyF = getAgeAwareRepliesForTopic("happy_celebrate", female, partner) ?? [];

      assert.ok(openM.filter((s) => joyRe.test(s)).length >= 10, `${stageId} male joyful openings too few`);
      assert.ok(openF.filter((s) => joyRe.test(s)).length >= 10, `${stageId} female joyful openings too few`);
      assert.ok(happyM.length >= 20, `${stageId} male happy_celebrate replies too few: ${happyM.length}`);
      assert.ok(happyF.length >= 20, `${stageId} female happy_celebrate replies too few: ${happyF.length}`);
      assert.equal(new Set(happyM).size, happyM.length, `${stageId} male happy_celebrate duplicates`);
      assert.equal(new Set(happyF).size, happyF.length, `${stageId} female happy_celebrate duplicates`);
      assert.ok(new Set([...happyM, ...happyF]).size > happyM.length + 10, `${stageId} male/female happy_celebrate must diverge`);
    }
  });

  it("supports new 15-year-old Khmer teenager characters with dedicated fun dialogue lines", () => {
    const partner = resolveCharacterAgeInfo("kh_male_teen_15y");
    const teen15M = resolveCharacterAgeInfo("kh_male_teen_15y");
    const teen15F = resolveCharacterAgeInfo("kh_female_teen_15y");
    assert.equal(teen15M.ageYears, 15);
    assert.equal(teen15M.ageLabelKm, "១៥ឆ្នាំ");
    assert.equal(teen15M.gender, "male");
    assert.equal(teen15M.stageId, "teen_14y");

    assert.equal(teen15F.ageYears, 15);
    assert.equal(teen15F.ageLabelKm, "១៥ឆ្នាំ");
    assert.equal(teen15F.gender, "female");
    assert.equal(teen15F.stageId, "teen_14y");

    const teen14M = resolveCharacterAgeInfo("kh_male_teen_14y");
    const open14M = getAgeAwareOpeningLines(teen14M, partner);
    const open15M = getAgeAwareOpeningLines(teen15M, partner);
    const open15F = getAgeAwareOpeningLines(teen15F, partner);

    assert.ok(open15M.length >= open14M.length + 12, "Expected 15y male to include 12+ dedicated fun openings");
    assert.ok(open15M.some((s) => s.includes("១៥ឆ្នាំ")));
    assert.ok(open15F.some((s) => s.includes("១៥ឆ្នាំ")));
    assert.equal(new Set(open15M).size, open15M.length);
    assert.equal(new Set(open15F).size, open15F.length);

    const happy15M = getAgeAwareRepliesForTopic("happy_celebrate", teen15M, partner) ?? [];
    const happy15F = getAgeAwareRepliesForTopic("happy_celebrate", teen15F, partner) ?? [];
    assert.ok(happy15M.some((s) => s.includes("១៥ឆ្នាំ")));
    assert.ok(happy15F.some((s) => s.includes("១៥ឆ្នាំ")));
    assert.equal(new Set(happy15M).size, happy15M.length);
    assert.equal(new Set(happy15F).size, happy15F.length);
  });

  it("includes distinct unhappy/sad phrases across all 8 life stages and both genders", () => {
    const partner = resolveCharacterAgeInfo("kh_male_adult_38y");
    const genderSamples: Record<string, [string, string]> = {
      infant_8m: ["kh_male_baby_8m", "kh_female_baby_8m"],
      child_5y: ["kh_male_boy_5y", "kh_female_girl_5y"],
      teen_14y: ["kh_male_teen_14y", "kh_female_teen_14y"],
      young_22_23y: ["kh_male_young_23y", "kh_female_young_22y"],
      adult_38y: ["kh_male_adult_38y", "kh_female_adult_38y"],
      mid_54y: ["kh_male_mid_54y", "kh_female_mid_54y"],
      senior_68_69y: ["kh_male_senior_69y", "kh_female_senior_68y"],
      elder_83y: ["kh_male_elder_83y", "kh_female_elder_83y"],
    };
    const sadRe = /មិនសប្បាយ|ពិបាកចិត្ត|ខកចិត្ត|សោកសៅ|តូចចិត្ត|អន់ចិត្ត|កើតទុក្ខ|ឯកោ|ស្រងូត|ទឹកភ្នែក|យំ|ឈឺចិត្ត|អស់សង្ឃឹម|ធ្ងន់ចិត្ត/u;

    for (const stageId of AGE_SPEECH_STAGE_ORDER) {
      const [maleId, femaleId] = genderSamples[stageId];
      const male = resolveCharacterAgeInfo(maleId);
      const female = resolveCharacterAgeInfo(femaleId);
      const openM = getAgeAwareOpeningLines(male, partner);
      const openF = getAgeAwareOpeningLines(female, partner);
      const sadM = getAgeAwareRepliesForTopic("sad_comfort", male, partner) ?? [];
      const sadF = getAgeAwareRepliesForTopic("sad_comfort", female, partner) ?? [];

      assert.ok(openM.filter((s) => sadRe.test(s)).length >= 8, `${stageId} male unhappy openings too few`);
      assert.ok(openF.filter((s) => sadRe.test(s)).length >= 8, `${stageId} female unhappy openings too few`);
      assert.ok(sadM.length >= 20, `${stageId} male sad_comfort replies too few: ${sadM.length}`);
      assert.ok(sadF.length >= 20, `${stageId} female sad_comfort replies too few: ${sadF.length}`);
      assert.equal(new Set(sadM).size, sadM.length, `${stageId} male sad_comfort duplicates`);
      assert.equal(new Set(sadF).size, sadF.length, `${stageId} female sad_comfort duplicates`);
      assert.ok(new Set([...sadM, ...sadF]).size > sadM.length + 10, `${stageId} male/female sad_comfort must diverge`);
    }

    const reply = buildContextualSocialReply({
      partnerLineKm: "ថ្ងៃនេះខ្ញុំមិនសប្បាយចិត្តទេ...",
      partnerEmotion: "sad",
      ownBaseEmotion: "calm_peaceful",
      speakerCharacterId: "kh_female_adult_38y",
      partnerCharacterId: "kh_male_teen_15y",
      randValue: 0.2,
    });
    assert.equal(reply.topic, "sad_comfort");
  });

  it("includes distinct angry/frustrated phrases across all 8 life stages and both genders", () => {
    const partner = resolveCharacterAgeInfo("kh_male_adult_38y");
    const genderSamples: Record<string, [string, string]> = {
      infant_8m: ["kh_male_baby_8m", "kh_female_baby_8m"],
      child_5y: ["kh_male_boy_5y", "kh_female_girl_5y"],
      teen_14y: ["kh_male_teen_14y", "kh_female_teen_14y"],
      young_22_23y: ["kh_male_young_23y", "kh_female_young_22y"],
      adult_38y: ["kh_male_adult_38y", "kh_female_adult_38y"],
      mid_54y: ["kh_male_mid_54y", "kh_female_mid_54y"],
      senior_68_69y: ["kh_male_senior_69y", "kh_female_senior_68y"],
      elder_83y: ["kh_male_elder_83y", "kh_female_elder_83y"],
    };
    const angryRe = /ខឹង|មួម៉ៅ|ក្ដៅក្រហាយ|ក្ដៅចិត្ត|កំហឹង|ហួសហេតុ|អត់ធ្មត់|អត់ព្រម|ឈប់|ធុញ|តវ៉ា|មិនត្រឹមត្រូវ|អាម៉ាស់|ស្ដី|មិនស្ដាប់|សីលធម៌/u;

    for (const stageId of AGE_SPEECH_STAGE_ORDER) {
      const [maleId, femaleId] = genderSamples[stageId];
      const male = resolveCharacterAgeInfo(maleId);
      const female = resolveCharacterAgeInfo(femaleId);
      const openM = getAgeAwareOpeningLines(male, partner);
      const openF = getAgeAwareOpeningLines(female, partner);
      const angryM = getAgeAwareRepliesForTopic("angry_argue", male, partner) ?? [];
      const angryF = getAgeAwareRepliesForTopic("angry_argue", female, partner) ?? [];

      assert.ok(openM.filter((s) => angryRe.test(s)).length >= 8, `${stageId} male angry openings too few`);
      assert.ok(openF.filter((s) => angryRe.test(s)).length >= 8, `${stageId} female angry openings too few`);
      assert.ok(angryM.length >= 20, `${stageId} male angry_argue replies too few: ${angryM.length}`);
      assert.ok(angryF.length >= 20, `${stageId} female angry_argue replies too few: ${angryF.length}`);
      assert.equal(new Set(angryM).size, angryM.length, `${stageId} male angry_argue duplicates`);
      assert.equal(new Set(angryF).size, angryF.length, `${stageId} female angry_argue duplicates`);
      assert.ok(new Set([...angryM, ...angryF]).size > angryM.length + 10, `${stageId} male/female angry_argue must diverge`);
    }

    const reply = buildContextualSocialReply({
      partnerLineKm: "ខ្ញុំមួម៉ៅនិងខឹងណាស់ ហួសហេតុពេកហើយ!",
      partnerEmotion: "angry",
      ownBaseEmotion: "calm_peaceful",
      speakerCharacterId: "kh_female_adult_38y",
      partnerCharacterId: "kh_male_teen_15y",
      randValue: 0.2,
    });
    assert.equal(reply.topic, "angry_argue");
  });

  it("includes distinct outing/walking phrases across all 8 life stages and both genders", () => {
    const partner = resolveCharacterAgeInfo("kh_male_adult_38y");
    const genderSamples: Record<string, [string, string]> = {
      infant_8m: ["kh_male_baby_8m", "kh_female_baby_8m"],
      child_5y: ["kh_male_boy_5y", "kh_female_girl_5y"],
      teen_14y: ["kh_male_teen_14y", "kh_female_teen_14y"],
      young_22_23y: ["kh_male_young_23y", "kh_female_young_22y"],
      adult_38y: ["kh_male_adult_38y", "kh_female_adult_38y"],
      mid_54y: ["kh_male_mid_54y", "kh_female_mid_54y"],
      senior_68_69y: ["kh_male_senior_69y", "kh_female_senior_68y"],
      elder_83y: ["kh_male_elder_83y", "kh_female_elder_83y"],
    };
    const outingRe = /ដើរលេង|ទៅលេង|កម្សាន្ត|សួនច្បារ|សួនសត្វ|សួនផ្កា|ដើរផ្សារ|មាត់ទន្លេ|មាត់បឹង|សមុទ្រ|ភ្នំ|ដើរហាត់ប្រាណ|លំហែកាយ|ម្លប់ឈើ|ម្លប់ពោធិ៍|ដំណើរ/u;

    for (const stageId of AGE_SPEECH_STAGE_ORDER) {
      const [maleId, femaleId] = genderSamples[stageId];
      const male = resolveCharacterAgeInfo(maleId);
      const female = resolveCharacterAgeInfo(femaleId);
      const openM = getAgeAwareOpeningLines(male, partner);
      const openF = getAgeAwareOpeningLines(female, partner);
      const planM = getAgeAwareRepliesForTopic("plan_invite", male, partner) ?? [];
      const planF = getAgeAwareRepliesForTopic("plan_invite", female, partner) ?? [];

      assert.ok(openM.filter((s) => outingRe.test(s)).length >= 8, `${stageId} male outing openings too few`);
      assert.ok(openF.filter((s) => outingRe.test(s)).length >= 8, `${stageId} female outing openings too few`);
      assert.ok(planM.length >= 20, `${stageId} male plan_invite replies too few: ${planM.length}`);
      assert.ok(planF.length >= 20, `${stageId} female plan_invite replies too few: ${planF.length}`);
      assert.equal(new Set(planM).size, planM.length, `${stageId} male plan_invite duplicates`);
      assert.equal(new Set(planF).size, planF.length, `${stageId} female plan_invite duplicates`);
      assert.ok(new Set([...planM, ...planF]).size > planM.length + 10, `${stageId} male/female plan_invite must diverge`);
    }

    const reply = buildContextualSocialReply({
      partnerLineKm: "ល្ងាចនេះតោះទៅដើរលេងនៅសួនច្បារ!",
      partnerEmotion: "joy_happy",
      ownBaseEmotion: "calm_peaceful",
      speakerCharacterId: "kh_female_adult_38y",
      partnerCharacterId: "kh_male_teen_15y",
      randValue: 0.2,
    });
    assert.equal(reply.topic, "plan_invite");
  });

  it("includes distinct scared/fearful phrases across all 8 life stages and both genders", () => {
    const partner = resolveCharacterAgeInfo("kh_male_adult_38y");
    const genderSamples: Record<string, [string, string]> = {
      infant_8m: ["kh_male_baby_8m", "kh_female_baby_8m"],
      child_5y: ["kh_male_boy_5y", "kh_female_girl_5y"],
      teen_14y: ["kh_male_teen_14y", "kh_female_teen_14y"],
      young_22_23y: ["kh_male_young_23y", "kh_female_young_22y"],
      adult_38y: ["kh_male_adult_38y", "kh_female_adult_38y"],
      mid_54y: ["kh_male_mid_54y", "kh_female_mid_54y"],
      senior_68_69y: ["kh_male_senior_69y", "kh_female_senior_68y"],
      elder_83y: ["kh_male_elder_83y", "kh_female_elder_83y"],
    };
    const fearRe = /ខ្លាច|ភ័យ|តក់ស្លុត|បារម្ភ|រន្ធត់|ញ័រ|ភ្ញាក់|ព្រឺសម្បុរ|ផ្គរលាន់|ផ្លេកបន្ទោរ|ងងឹត|ខ្មោច|លាក់មុខ/u;

    for (const stageId of AGE_SPEECH_STAGE_ORDER) {
      const [maleId, femaleId] = genderSamples[stageId];
      const male = resolveCharacterAgeInfo(maleId);
      const female = resolveCharacterAgeInfo(femaleId);
      const openM = getAgeAwareOpeningLines(male, partner);
      const openF = getAgeAwareOpeningLines(female, partner);
      const fearM = getAgeAwareRepliesForTopic("fear_protect", male, partner) ?? [];
      const fearF = getAgeAwareRepliesForTopic("fear_protect", female, partner) ?? [];

      assert.ok(openM.filter((s) => fearRe.test(s)).length >= 8, `${stageId} male fear openings too few`);
      assert.ok(openF.filter((s) => fearRe.test(s)).length >= 8, `${stageId} female fear openings too few`);
      assert.ok(fearM.length >= 20, `${stageId} male fear_protect replies too few: ${fearM.length}`);
      assert.ok(fearF.length >= 20, `${stageId} female fear_protect replies too few: ${fearF.length}`);
      assert.equal(new Set(fearM).size, fearM.length, `${stageId} male fear_protect duplicates`);
      assert.equal(new Set(fearF).size, fearF.length, `${stageId} female fear_protect duplicates`);
      assert.ok(new Set([...fearM, ...fearF]).size > fearM.length + 10, `${stageId} male/female fear_protect must diverge`);
    }

    const reply = buildContextualSocialReply({
      partnerLineKm: "ខ្ញុំខ្លាចងងឹតនិងផ្គរលាន់ណាស់!",
      partnerEmotion: "scared_fearful",
      ownBaseEmotion: "calm_peaceful",
      speakerCharacterId: "kh_female_adult_38y",
      partnerCharacterId: "kh_male_teen_15y",
      randValue: 0.2,
    });
    assert.equal(reply.topic, "fear_protect");
  });

  it("includes distinct inquiring/asking phrases across all 8 life stages and both genders", () => {
    const partner = resolveCharacterAgeInfo("kh_male_adult_38y");
    const genderSamples: Record<string, [string, string]> = {
      infant_8m: ["kh_male_baby_8m", "kh_female_baby_8m"],
      child_5y: ["kh_male_boy_5y", "kh_female_girl_5y"],
      teen_14y: ["kh_male_teen_14y", "kh_female_teen_14y"],
      young_22_23y: ["kh_male_young_23y", "kh_female_young_22y"],
      adult_38y: ["kh_male_adult_38y", "kh_female_adult_38y"],
      mid_54y: ["kh_male_mid_54y", "kh_female_mid_54y"],
      senior_68_69y: ["kh_male_senior_69y", "kh_female_senior_68y"],
      elder_83y: ["kh_male_elder_83y", "kh_female_elder_83y"],
    };

    for (const stageId of AGE_SPEECH_STAGE_ORDER) {
      const [maleId, femaleId] = genderSamples[stageId];
      const male = resolveCharacterAgeInfo(maleId);
      const female = resolveCharacterAgeInfo(femaleId);
      const openM = getAgeAwareOpeningLines(male, partner);
      const openF = getAgeAwareOpeningLines(female, partner);
      const qM = getAgeAwareRepliesForTopic("curious_story", male, partner) ?? [];
      const qF = getAgeAwareRepliesForTopic("curious_story", female, partner) ?? [];

      assert.ok(openM.filter((s) => s.includes("?")).length >= 8, `${stageId} male question openings too few`);
      assert.ok(openF.filter((s) => s.includes("?")).length >= 8, `${stageId} female question openings too few`);
      assert.ok(qM.length >= 20, `${stageId} male curious_story replies too few: ${qM.length}`);
      assert.ok(qF.length >= 20, `${stageId} female curious_story replies too few: ${qF.length}`);
      assert.equal(new Set(qM).size, qM.length, `${stageId} male curious_story duplicates`);
      assert.equal(new Set(qF).size, qF.length, `${stageId} female curious_story duplicates`);
      assert.ok(new Set([...qM, ...qF]).size > qM.length + 10, `${stageId} male/female curious_story must diverge`);
    }

    const reply = buildContextualSocialReply({
      partnerLineKm: "ខ្ញុំសុំសួរនាំមួយ ហេតុអីមេឃមានពណ៌ខៀវ?",
      partnerEmotion: "calm_peaceful",
      ownBaseEmotion: "calm_peaceful",
      speakerCharacterId: "kh_female_adult_38y",
      partnerCharacterId: "kh_male_teen_15y",
      randValue: 0.2,
    });
    assert.equal(reply.topic, "curious_story");
  });

  it("includes distinct answer/reply phrases across all 8 life stages and both genders", () => {
    const partner = resolveCharacterAgeInfo("kh_male_adult_38y");
    const genderSamples: Record<string, [string, string]> = {
      infant_8m: ["kh_male_baby_8m", "kh_female_baby_8m"],
      child_5y: ["kh_male_boy_5y", "kh_female_girl_5y"],
      teen_14y: ["kh_male_teen_14y", "kh_female_teen_14y"],
      young_22_23y: ["kh_male_young_23y", "kh_female_young_22y"],
      adult_38y: ["kh_male_adult_38y", "kh_female_adult_38y"],
      mid_54y: ["kh_male_mid_54y", "kh_female_mid_54y"],
      senior_68_69y: ["kh_male_senior_69y", "kh_female_senior_68y"],
      elder_83y: ["kh_male_elder_83y", "kh_female_elder_83y"],
    };

    const topics = [
      "greeting_wellbeing",
      "curious_story",
      "plan_invite",
      "gratitude_compliment",
      "farewell",
    ] as const;

    for (const stageId of AGE_SPEECH_STAGE_ORDER) {
      const [maleId, femaleId] = genderSamples[stageId];
      const male = resolveCharacterAgeInfo(maleId);
      const female = resolveCharacterAgeInfo(femaleId);

      for (const topic of topics) {
        const ansM = getAgeAwareRepliesForTopic(topic, male, partner) ?? [];
        const ansF = getAgeAwareRepliesForTopic(topic, female, partner) ?? [];
        assert.ok(ansM.length >= 16, `${stageId} male ${topic} replies too few: ${ansM.length}`);
        assert.ok(ansF.length >= 16, `${stageId} female ${topic} replies too few: ${ansF.length}`);
        assert.equal(new Set(ansM).size, ansM.length, `${stageId} male ${topic} duplicates`);
        assert.equal(new Set(ansF).size, ansF.length, `${stageId} female ${topic} duplicates`);
        assert.ok(new Set([...ansM, ...ansF]).size > ansM.length + 6, `${stageId} male/female ${topic} must diverge`);
      }
    }
  });

  it("includes distinct apology/forgiveness phrases across all 8 life stages and both genders", () => {
    const partner = resolveCharacterAgeInfo("kh_male_adult_38y");
    const genderSamples: Record<string, [string, string]> = {
      infant_8m: ["kh_male_baby_8m", "kh_female_baby_8m"],
      child_5y: ["kh_male_boy_5y", "kh_female_girl_5y"],
      teen_14y: ["kh_male_teen_14y", "kh_female_teen_14y"],
      young_22_23y: ["kh_male_young_23y", "kh_female_young_22y"],
      adult_38y: ["kh_male_adult_38y", "kh_female_adult_38y"],
      mid_54y: ["kh_male_mid_54y", "kh_female_mid_54y"],
      senior_68_69y: ["kh_male_senior_69y", "kh_female_senior_68y"],
      elder_83y: ["kh_male_elder_83y", "kh_female_elder_83y"],
    };
    const apologyRe = /សុំទោស|សូមទោស|អភ័យទោស|អត់ទោស|លើកលែងទោស|អធ្យាស្រ័យ|អហោសិកម្ម|កុំប្រកាន់|កុំខឹង|កុំអន់ចិត្ត|កុំតូចចិត្ត|ទទួលស្គាល់|ដឹងខុស|ខុសហើយ|មិនធ្វើទៀត|សំពះ/u;

    for (const stageId of AGE_SPEECH_STAGE_ORDER) {
      const [maleId, femaleId] = genderSamples[stageId];
      const male = resolveCharacterAgeInfo(maleId);
      const female = resolveCharacterAgeInfo(femaleId);
      const openM = getAgeAwareOpeningLines(male, partner);
      const openF = getAgeAwareOpeningLines(female, partner);
      const forgM = getAgeAwareRepliesForTopic("gratitude_compliment", male, partner) ?? [];
      const forgF = getAgeAwareRepliesForTopic("gratitude_compliment", female, partner) ?? [];

      assert.ok(openM.filter((s) => apologyRe.test(s)).length >= 8, `${stageId} male apology openings too few`);
      assert.ok(openF.filter((s) => apologyRe.test(s)).length >= 8, `${stageId} female apology openings too few`);
      assert.ok(forgM.length >= 24, `${stageId} male gratitude/forgiveness replies too few: ${forgM.length}`);
      assert.ok(forgF.length >= 24, `${stageId} female gratitude/forgiveness replies too few: ${forgF.length}`);
      assert.equal(new Set(forgM).size, forgM.length, `${stageId} male gratitude/forgiveness duplicates`);
      assert.equal(new Set(forgF).size, forgF.length, `${stageId} female gratitude/forgiveness duplicates`);
      assert.ok(new Set([...forgM, ...forgF]).size > forgM.length + 10, `${stageId} male/female forgiveness must diverge`);
    }

    const reply = buildContextualSocialReply({
      partnerLineKm: "ខ្ញុំសុំទោសណា កុំខឹងអី!",
      partnerEmotion: "grateful",
      ownBaseEmotion: "calm_peaceful",
      speakerCharacterId: "kh_female_adult_38y",
      partnerCharacterId: "kh_male_teen_15y",
      randValue: 0.2,
    });
    assert.equal(reply.topic, "gratitude_compliment");
  });

  it("includes distinct forgiveness/reconciliation phrases across all 8 life stages and both genders", () => {
    const partner = resolveCharacterAgeInfo("kh_male_adult_38y");
    const genderSamples: Record<string, [string, string]> = {
      infant_8m: ["kh_male_baby_8m", "kh_female_baby_8m"],
      child_5y: ["kh_male_boy_5y", "kh_female_girl_5y"],
      teen_14y: ["kh_male_teen_14y", "kh_female_teen_14y"],
      young_22_23y: ["kh_male_young_23y", "kh_female_young_22y"],
      adult_38y: ["kh_male_adult_38y", "kh_female_adult_38y"],
      mid_54y: ["kh_male_mid_54y", "kh_female_mid_54y"],
      senior_68_69y: ["kh_male_senior_69y", "kh_female_senior_68y"],
      elder_83y: ["kh_male_elder_83y", "kh_female_elder_83y"],
    };
    const forgiveRe = /លើកលែង|អភ័យ|អត់ឱន|អត់ប្រកាន់|អធ្យាស្រ័យ|អហោសិកម្ម|លែងខឹង|ឈប់ខឹង|ត្រូវគ្នាវិញ|បំភ្លេច|បិទទំព័រ|អត់ចងគំនុំ|មិនចងគំនុំ|លែងប្រកាន់|មិនប្រកាន់|អត់ខឹង|ចិត្តត្រជាក់|មេត្តា|អត់ទោស|ទូលាយ|ឱប/u;

    for (const stageId of AGE_SPEECH_STAGE_ORDER) {
      const [maleId, femaleId] = genderSamples[stageId];
      const male = resolveCharacterAgeInfo(maleId);
      const female = resolveCharacterAgeInfo(femaleId);
      const openM = getAgeAwareOpeningLines(male, partner);
      const openF = getAgeAwareOpeningLines(female, partner);
      const forgM = getAgeAwareRepliesForTopic("gratitude_compliment", male, partner) ?? [];
      const forgF = getAgeAwareRepliesForTopic("gratitude_compliment", female, partner) ?? [];

      assert.ok(openM.filter((s) => forgiveRe.test(s)).length >= 8, `${stageId} male forgiveness openings too few`);
      assert.ok(openF.filter((s) => forgiveRe.test(s)).length >= 8, `${stageId} female forgiveness openings too few`);
      assert.ok(forgM.length >= 34, `${stageId} male forgiveness replies too few: ${forgM.length}`);
      assert.ok(forgF.length >= 34, `${stageId} female forgiveness replies too few: ${forgF.length}`);
      assert.equal(new Set(forgM).size, forgM.length, `${stageId} male forgiveness duplicates`);
      assert.equal(new Set(forgF).size, forgF.length, `${stageId} female forgiveness duplicates`);
      assert.ok(new Set([...forgM, ...forgF]).size > forgM.length + 14, `${stageId} male/female forgiveness must diverge`);
    }

    const reply = buildContextualSocialReply({
      partnerLineKm: "ខ្ញុំលើកលែងទោសឱ្យអ្នកហើយ លែងខឹងទេ!",
      partnerEmotion: "grateful",
      ownBaseEmotion: "calm_peaceful",
      speakerCharacterId: "kh_female_adult_38y",
      partnerCharacterId: "kh_male_teen_15y",
      randValue: 0.2,
    });
    assert.equal(reply.topic, "gratitude_compliment");
  });

  it("includes distinct unforgiving/refusing-forgiveness phrases across all 8 life stages and both genders", () => {
    const partner = resolveCharacterAgeInfo("kh_male_adult_38y");
    const genderSamples: Record<string, [string, string]> = {
      infant_8m: ["kh_male_baby_8m", "kh_female_baby_8m"],
      child_5y: ["kh_male_boy_5y", "kh_female_girl_5y"],
      teen_14y: ["kh_male_teen_14y", "kh_female_teen_14y"],
      young_22_23y: ["kh_male_young_23y", "kh_female_young_22y"],
      adult_38y: ["kh_male_adult_38y", "kh_female_adult_38y"],
      mid_54y: ["kh_male_mid_54y", "kh_female_mid_54y"],
      senior_68_69y: ["kh_male_senior_69y", "kh_female_senior_68y"],
      elder_83y: ["kh_male_elder_83y", "kh_female_elder_83y"],
    };
    const unforgiveRe = /មិនលើកលែង|អត់លើកលែង|ពុំលើកលែង|មិនអភ័យ|អត់អភ័យ|ពុំអភ័យ|មិនអត់ទោស|អត់អត់ទោស|ពុំអត់ទោស|មិនអធ្យាស្រ័យ|អត់អធ្យាស្រ័យ|មិនត្រូវគ្នា|អត់ត្រូវគ្នា|ឈប់រាប់អាន|លែងរាប់អាន|អត់អាចអត់ទោស|ពុំអាចអត់ទោស|មិនអាចអត់ទោស|អត់អាចត្រូវគ្នា|អាចអភ័យ|មិនព្រមឱប|មិនព្រមថើប|មិនព្រមដែរ|អស់ចិត្ត|ឆ្អែតចិត្ត|ចាំទុក|ឈប់ជឿ/u;

    for (const stageId of AGE_SPEECH_STAGE_ORDER) {
      const [maleId, femaleId] = genderSamples[stageId];
      const male = resolveCharacterAgeInfo(maleId);
      const female = resolveCharacterAgeInfo(femaleId);
      const openM = getAgeAwareOpeningLines(male, partner);
      const openF = getAgeAwareOpeningLines(female, partner);
      const unfM = getAgeAwareRepliesForTopic("angry_argue", male, partner) ?? [];
      const unfF = getAgeAwareRepliesForTopic("angry_argue", female, partner) ?? [];

      assert.ok(openM.filter((s) => unforgiveRe.test(s)).length >= 8, `${stageId} male unforgiving openings too few`);
      assert.ok(openF.filter((s) => unforgiveRe.test(s)).length >= 8, `${stageId} female unforgiving openings too few`);
      assert.ok(unfM.length >= 24, `${stageId} male unforgiving replies too few: ${unfM.length}`);
      assert.ok(unfF.length >= 24, `${stageId} female unforgiving replies too few: ${unfF.length}`);
      assert.equal(new Set(unfM).size, unfM.length, `${stageId} male unforgiving duplicates`);
      assert.equal(new Set(unfF).size, unfF.length, `${stageId} female unforgiving duplicates`);
      assert.ok(new Set([...unfM, ...unfF]).size > unfM.length + 14, `${stageId} male/female unforgiving must diverge`);
    }

    const reply = buildContextualSocialReply({
      partnerLineKm: "ខ្ញុំមិនលើកលែងទោសឱ្យអ្នកទេ!",
      partnerEmotion: "angry",
      ownBaseEmotion: "calm_peaceful",
      speakerCharacterId: "kh_female_adult_38y",
      partnerCharacterId: "kh_male_teen_15y",
      randValue: 0.2,
    });
    assert.equal(reply.topic, "angry_argue");
  });

  it("includes distinct agree and disagree phrases across all 8 life stages and both genders", () => {
    const partner = resolveCharacterAgeInfo("kh_male_adult_38y");
    const genderSamples: Record<string, [string, string]> = {
      infant_8m: ["kh_male_baby_8m", "kh_female_baby_8m"],
      child_5y: ["kh_male_boy_5y", "kh_female_girl_5y"],
      teen_14y: ["kh_male_teen_14y", "kh_female_teen_14y"],
      young_22_23y: ["kh_male_young_23y", "kh_female_young_22y"],
      adult_38y: ["kh_male_adult_38y", "kh_female_adult_38y"],
      mid_54y: ["kh_male_mid_54y", "kh_female_mid_54y"],
      senior_68_69y: ["kh_male_senior_69y", "kh_female_senior_68y"],
      elder_83y: ["kh_male_elder_83y", "kh_female_elder_83y"],
    };
    const agreeRe = /(?<!មិន|អត់|ពុំ)(?:យល់ព្រម|យល់ស្រប|ឯកភាព|គាំទ្រ)|អូខេ|ព្រមណា|ព្រមហើយ/u;
    const disagreeRe = /មិនយល់ព្រម|អត់យល់ព្រម|ពុំយល់ព្រម|មិនយល់ស្រប|អត់យល់ស្រប|ពុំយល់ស្រប|មិនឯកភាព|អត់ឯកភាព|ពុំឯកភាព|មិនគាំទ្រ|អត់គាំទ្រ|បដិសេធ|មិនទទួលយក/u;

    for (const stageId of AGE_SPEECH_STAGE_ORDER) {
      const [maleId, femaleId] = genderSamples[stageId];
      const male = resolveCharacterAgeInfo(maleId);
      const female = resolveCharacterAgeInfo(femaleId);
      const openM = getAgeAwareOpeningLines(male, partner);
      const openF = getAgeAwareOpeningLines(female, partner);
      const curM = getAgeAwareRepliesForTopic("curious_story", male, partner) ?? [];
      const curF = getAgeAwareRepliesForTopic("curious_story", female, partner) ?? [];
      const argM = getAgeAwareRepliesForTopic("angry_argue", male, partner) ?? [];
      const argF = getAgeAwareRepliesForTopic("angry_argue", female, partner) ?? [];

      assert.ok(openM.filter((s) => agreeRe.test(s)).length >= 5, `${stageId} male agree openings too few`);
      assert.ok(openF.filter((s) => agreeRe.test(s)).length >= 5, `${stageId} female agree openings too few`);
      assert.ok(openM.filter((s) => disagreeRe.test(s)).length >= 5, `${stageId} male disagree openings too few`);
      assert.ok(openF.filter((s) => disagreeRe.test(s)).length >= 5, `${stageId} female disagree openings too few`);
      assert.equal(new Set(curM).size, curM.length, `${stageId} male curious_story duplicates`);
      assert.equal(new Set(curF).size, curF.length, `${stageId} female curious_story duplicates`);
      assert.equal(new Set(argM).size, argM.length, `${stageId} male angry_argue duplicates`);
      assert.equal(new Set(argF).size, argF.length, `${stageId} female angry_argue duplicates`);
      assert.ok(new Set([...curM, ...curF]).size > curM.length + 12, `${stageId} male/female agree replies must diverge`);
    }

    const disagreeReply = buildContextualSocialReply({
      partnerLineKm: "ខ្ញុំមិនយល់ព្រមនឹងគំនិតនេះទេ!",
      partnerEmotion: "debating_pushback",
      ownBaseEmotion: "calm_peaceful",
      speakerCharacterId: "kh_female_adult_38y",
      partnerCharacterId: "kh_male_teen_15y",
      randValue: 0.2,
    });
    assert.equal(disagreeReply.topic, "angry_argue");

    const agreeReply = buildContextualSocialReply({
      partnerLineKm: "ខ្ញុំយល់ព្រមនិងគាំទ្រគំនិតអ្នក!",
      partnerEmotion: "affirming_agreeing",
      ownBaseEmotion: "calm_peaceful",
      speakerCharacterId: "kh_female_adult_38y",
      partnerCharacterId: "kh_male_teen_15y",
      randValue: 0.2,
    });
    assert.equal(agreeReply.topic, "curious_story");
  });

  it("includes distinct accept-to-resolve and refuse-to-resolve phrases across all 8 life stages and both genders", () => {
    const partner = resolveCharacterAgeInfo("kh_male_adult_38y");
    const genderSamples: Record<string, [string, string]> = {
      infant_8m: ["kh_male_baby_8m", "kh_female_baby_8m"],
      child_5y: ["kh_male_boy_5y", "kh_female_girl_5y"],
      teen_14y: ["kh_male_teen_14y", "kh_female_teen_14y"],
      young_22_23y: ["kh_male_young_23y", "kh_female_young_22y"],
      adult_38y: ["kh_male_adult_38y", "kh_female_adult_38y"],
      mid_54y: ["kh_male_mid_54y", "kh_female_mid_54y"],
      senior_68_69y: ["kh_male_senior_69y", "kh_female_senior_68y"],
      elder_83y: ["kh_male_elder_83y", "kh_female_elder_83y"],
    };
    const resolveRe = /ទទួលដោះស្រាយ|ជួយដោះស្រាយ|ព្រមដោះស្រាយ|សុខចិត្តដោះស្រាយ|ដោះស្រាយឱ្យ|ដោះស្រាយជូន|ដោះស្រាយបាន|រកដំណោះស្រាយ/u;
    const refuseRe = /មិនដោះស្រាយ|អត់ដោះស្រាយ|ពុំដោះស្រាយ|មិនជួយដោះស្រាយ|អត់ជួយដោះស្រាយ|មិនទទួលដោះស្រាយ|អត់ទទួលដោះស្រាយ|មិនអាចដោះស្រាយ|អត់រ៉ាប់រងដោះស្រាយ|មិនទទួលខុសត្រូវ/u;

    for (const stageId of AGE_SPEECH_STAGE_ORDER) {
      const [maleId, femaleId] = genderSamples[stageId];
      const male = resolveCharacterAgeInfo(maleId);
      const female = resolveCharacterAgeInfo(femaleId);
      const openM = getAgeAwareOpeningLines(male, partner);
      const openF = getAgeAwareOpeningLines(female, partner);
      const curM = getAgeAwareRepliesForTopic("curious_story", male, partner) ?? [];
      const curF = getAgeAwareRepliesForTopic("curious_story", female, partner) ?? [];
      const sadM = getAgeAwareRepliesForTopic("sad_comfort", male, partner) ?? [];
      const sadF = getAgeAwareRepliesForTopic("sad_comfort", female, partner) ?? [];
      const argM = getAgeAwareRepliesForTopic("angry_argue", male, partner) ?? [];
      const argF = getAgeAwareRepliesForTopic("angry_argue", female, partner) ?? [];

      assert.ok(openM.filter((s) => resolveRe.test(s) && !refuseRe.test(s)).length >= 5, `${stageId} male resolve openings too few`);
      assert.ok(openF.filter((s) => resolveRe.test(s) && !refuseRe.test(s)).length >= 5, `${stageId} female resolve openings too few`);
      assert.ok(openM.filter((s) => refuseRe.test(s)).length >= 5, `${stageId} male refuse-resolve openings too few`);
      assert.ok(openF.filter((s) => refuseRe.test(s)).length >= 5, `${stageId} female refuse-resolve openings too few`);
      assert.equal(new Set(curM).size, curM.length, `${stageId} male curious_story duplicates`);
      assert.equal(new Set(curF).size, curF.length, `${stageId} female curious_story duplicates`);
      assert.equal(new Set(sadM).size, sadM.length, `${stageId} male sad_comfort duplicates`);
      assert.equal(new Set(sadF).size, sadF.length, `${stageId} female sad_comfort duplicates`);
      assert.equal(new Set(argM).size, argM.length, `${stageId} male angry_argue duplicates`);
      assert.equal(new Set(argF).size, argF.length, `${stageId} female angry_argue duplicates`);
      assert.ok(new Set([...curM, ...curF]).size > curM.length + 12, `${stageId} male/female resolve replies must diverge`);
    }

    const refuseReply = buildContextualSocialReply({
      partnerLineKm: "ខ្ញុំមិនដោះស្រាយរឿងហ្នឹងឱ្យទេ!",
      partnerEmotion: "debating_pushback",
      ownBaseEmotion: "calm_peaceful",
      speakerCharacterId: "kh_female_adult_38y",
      partnerCharacterId: "kh_male_teen_15y",
      randValue: 0.2,
    });
    assert.equal(refuseReply.topic, "angry_argue");

    const acceptReply = buildContextualSocialReply({
      partnerLineKm: "ខ្ញុំទទួលដោះស្រាយរឿងនេះជូន!",
      partnerEmotion: "reassuring_soothing",
      ownBaseEmotion: "calm_peaceful",
      speakerCharacterId: "kh_female_adult_38y",
      partnerCharacterId: "kh_male_teen_15y",
      randValue: 0.2,
    });
    assert.equal(acceptReply.topic, "curious_story");
  });

  it("includes distinct go and not-go phrases across all 8 life stages and both genders", () => {
    const partner = resolveCharacterAgeInfo("kh_male_adult_38y");
    const genderSamples: Record<string, [string, string]> = {
      infant_8m: ["kh_male_baby_8m", "kh_female_baby_8m"],
      child_5y: ["kh_male_boy_5y", "kh_female_girl_5y"],
      teen_14y: ["kh_male_teen_14y", "kh_female_teen_14y"],
      young_22_23y: ["kh_male_young_23y", "kh_female_young_22y"],
      adult_38y: ["kh_male_adult_38y", "kh_female_adult_38y"],
      mid_54y: ["kh_male_mid_54y", "kh_female_mid_54y"],
      senior_68_69y: ["kh_male_senior_69y", "kh_female_senior_68y"],
      elder_83y: ["kh_male_elder_83y", "kh_female_elder_83y"],
    };
    const notGoRe = /មិនទៅ|អត់ទៅ|ពុំទៅ|មិនចង់ទៅ|អត់ចង់ទៅ|មិនព្រមទៅ|អត់ព្រមទៅ|មិនអាចទៅ|អត់ហ៊ានទៅ/u;
    const goRe = /ទៅជាមួយ|ព្រមទៅ|ចង់ទៅ|ទៅដែរ|ត្រៀមទៅ|ត្រៀមខ្លួនទៅ|តោះទៅ|ទៅណាចៅ|ទៅលេង/u;

    for (const stageId of AGE_SPEECH_STAGE_ORDER) {
      const [maleId, femaleId] = genderSamples[stageId];
      const male = resolveCharacterAgeInfo(maleId);
      const female = resolveCharacterAgeInfo(femaleId);
      const openM = getAgeAwareOpeningLines(male, partner);
      const openF = getAgeAwareOpeningLines(female, partner);
      const planM = getAgeAwareRepliesForTopic("plan_invite", male, partner) ?? [];
      const planF = getAgeAwareRepliesForTopic("plan_invite", female, partner) ?? [];
      const vehM = getAgeAwareRepliesForTopic("vehicles_travel", male, partner) ?? [];
      const vehF = getAgeAwareRepliesForTopic("vehicles_travel", female, partner) ?? [];
      const argM = getAgeAwareRepliesForTopic("angry_argue", male, partner) ?? [];
      const argF = getAgeAwareRepliesForTopic("angry_argue", female, partner) ?? [];

      assert.ok(openM.filter((s) => goRe.test(s) && !notGoRe.test(s)).length >= 5, `${stageId} male go openings too few`);
      assert.ok(openF.filter((s) => goRe.test(s) && !notGoRe.test(s)).length >= 5, `${stageId} female go openings too few`);
      assert.ok(openM.filter((s) => notGoRe.test(s)).length >= 5, `${stageId} male not-go openings too few`);
      assert.ok(openF.filter((s) => notGoRe.test(s)).length >= 5, `${stageId} female not-go openings too few`);
      assert.equal(new Set(planM).size, planM.length, `${stageId} male plan_invite duplicates`);
      assert.equal(new Set(planF).size, planF.length, `${stageId} female plan_invite duplicates`);
      assert.equal(new Set(vehM).size, vehM.length, `${stageId} male vehicles_travel duplicates`);
      assert.equal(new Set(vehF).size, vehF.length, `${stageId} female vehicles_travel duplicates`);
      assert.equal(new Set(argM).size, argM.length, `${stageId} male angry_argue duplicates`);
      assert.equal(new Set(argF).size, argF.length, `${stageId} female angry_argue duplicates`);
      assert.ok(new Set([...planM, ...planF]).size > planM.length + 14, `${stageId} male/female go/not-go replies must diverge`);
    }

    const notGoReply = buildContextualSocialReply({
      partnerLineKm: "ថ្ងៃនេះខ្ញុំមិនទៅលេងទេ ហត់ណាស់!",
      partnerEmotion: "calm_peaceful",
      ownBaseEmotion: "calm_peaceful",
      speakerCharacterId: "kh_female_adult_38y",
      partnerCharacterId: "kh_male_teen_15y",
      randValue: 0.2,
    });
    assert.equal(notGoReply.topic, "plan_invite");

    const goReply = buildContextualSocialReply({
      partnerLineKm: "អូខេ ខ្ញុំព្រមទៅជាមួយអ្នក!",
      partnerEmotion: "joy_happy",
      ownBaseEmotion: "calm_peaceful",
      speakerCharacterId: "kh_female_adult_38y",
      partnerCharacterId: "kh_male_teen_15y",
      randValue: 0.2,
    });
    assert.equal(goReply.topic, "plan_invite");
  });

  it("provides authentic cultural Q&A pairs across all 8 age stages (male & female) and cross-age dialogue", () => {
    for (const stageId of AGE_SPEECH_STAGE_ORDER) {
      const stagePairs = getQaPairsForAgeStage(stageId);
      assert.ok(stagePairs.length >= 1, `Expected Q&A pair for ${stageId}`);
      for (const pair of stagePairs) {
        assert.ok(pair.questionKm.length >= 4);
        assert.ok(pair.answerKm.length >= 4);
        assert.ok(pair.pronounsKm.length > 0);
      }
    }

    // Infant male & female both present with babbling + meaning hints
    const infantPairs = getQaPairsForAgeStage("infant_8m");
    assert.ok(infantPairs.length >= 6, `Expected >=6 infant Q&A pairs, got ${infantPairs.length}`);
    assert.ok(infantPairs.some((p) => p.askerGender === "male" && p.questionKm.includes("អ៊ែ")));
    assert.ok(infantPairs.some((p) => p.askerGender === "female" && p.answerKm.includes("ហ៊ឹ")));

    // Check semantic Q&A answers match the exact authentic Khmer questions directly
    const checks: Array<{
      speakerId: string;
      partnerId: string;
      question: string;
      expectRe: RegExp;
    }> = [
      {
        speakerId: "kh_female_adult_38y",
        partnerId: "kh_male_boy_5y",
        question: "ម៉ាក់! ហេតុអ្វីបានជាពពកមិនធ្លាក់មកលើក្បាលយើង?",
        expectRe: /ស្រាលជាងខ្យល់|ស្ករសំឡី/u,
      },
      {
        speakerId: "kh_male_teen_14y",
        partnerId: "kh_female_teen_14y",
        question: "ថ្ងៃនេះ គ្រូដាក់កិច្ចការផ្ទះច្រើនណាស់ ឯងធ្វើរួចនៅ?",
        expectRe: /គណិតវិទ្យា|តែងសេចក្តី/u,
      },
      {
        speakerId: "kh_female_teen_15y",
        partnerId: "kh_male_teen_15y",
        question: "ម៉ោង ៥ ល្ងាចនេះ ទៅញ៉ាំតែគុជ ឬក៏ទៅហាត់ប្រាណមុន?",
        expectRe: /ហាត់ប្រាណ.*តែគុជ/u,
      },
      {
        speakerId: "kh_male_young_23y",
        partnerId: "kh_female_young_22y",
        question: "បង បានផ្ញើរបាយការណ៍ក្រុមទៅអាចារ្យនៅ? ជិតដល់ម៉ោងហើយ។",
        expectRe: /ផ្ញើ|សារបញ្ជាក់/u,
      },
      {
        speakerId: "kh_female_adult_38y",
        partnerId: "kh_male_adult_38y",
        question: "ខែនេះ យើងគួរទុកលុយសម្រាប់ជួសជុលផ្ទះ ឬក៏បង់រំលស់ដីមុន?",
        expectRe: /បង់ដី|បង់រំលស់ដី|ដំបូល/u,
      },
      {
        speakerId: "kh_male_senior_69y",
        partnerId: "kh_female_senior_68y",
        question: "បង ព្រឹកនេះទៅវត្តជាមួយគ្នាទេ? ខ្ញុំរៀបចំចង្ហាន់រួចហើយ។",
        expectRe: /ទៅតើ|ចង្ហាន់|វត្ត/u,
      },
      {
        speakerId: "kh_female_elder_83y",
        partnerId: "kh_male_elder_83y",
        question: "យាយវា! ចៅៗមកលេងថ្ងៃសៅរ៍នេះ យើងដាំបាយបន្ថែមប៉ុន្មានកំប៉ុង?",
        expectRe: /តាវា|ពីរកំប៉ុង|ដាំបាយ/u,
      },
      {
        speakerId: "kh_female_elder_83y",
        partnerId: "kh_male_boy_8y",
        question: "លោកយាយ! កាលលោកយាយនៅក្មេង មានទូរស័ព្ទលេងដូចខ្ញុំទេ?",
        expectRe: /អត់មាន|គ្មានទូរស័ព្ទ|លោតអន្ទាក់|បោះអង្គញ់/u,
      },
      {
        speakerId: "kh_female_adult_38y",
        partnerId: "kh_male_boy_5y",
        question: "ម៉ាក់! ហេតុអ្វីក្រោយភ្លៀងរាំង មានឥន្ទធនូស្អាតម៉្លេះ?",
        expectRe: /ពន្លឺថ្ងៃ.*ទឹកភ្លៀង|ឥន្ទធនូ/u,
      },
      {
        speakerId: "kh_male_senior_69y",
        partnerId: "kh_female_senior_68y",
        question: "រសៀលនេះខ្យល់បក់ត្រជាក់ស្រួលណាស់ បងចង់អង្គុយស្ដាប់វិទ្យុ និងពិសាទឹកតែខ្ញីអត់?",
        expectRe: /តែខ្ញី|ដើមស្វាយ|ចង់តើ/u,
      },
      {
        speakerId: "kh_male_elder_83y",
        partnerId: "kh_female_elder_83y",
        question: "តាវា! នៅចាំកាលយើងទើបរៀបការ ដាំដើមត្នោតពីរដើមនៅមុខផ្ទះអត់?",
        expectRe: /យាយវា|ម្លប់|ខ្ពស់ដល់មេឃ/u,
      },
      {
        speakerId: "kh_male_elder_83y",
        partnerId: "kh_female_teen_14y",
        question: "លោកតា! តើធ្វើដូចម្ដេចទើបជីវិតរស់នៅបានសុខស្ងប់ និងមានសុភមង្គល?",
        expectRe: /អត់ឱន|ដឹងគុណ|សុភមង្គល/u,
      },
      {
        speakerId: "kh_female_mid_54y",
        partnerId: "kh_female_young_22y",
        question: "មីង! ហេតុអ្វីសម្លកកូរមីងស្លទៅឈ្ងុយឆ្ងាញ់ជាងគេម៉្លេះ?",
        expectRe: /លីងអង្ករ|ប្រហុក|សម្លកកូរ/u,
      },
    ];

    for (const c of checks) {
      const reply = buildContextualSocialReply({
        partnerLineKm: c.question,
        partnerEmotion: "curious",
        ownBaseEmotion: "calm_peaceful",
        speakerCharacterId: c.speakerId,
        partnerCharacterId: c.partnerId,
        randValue: 0.0,
      });
      assert.ok(
        c.expectRe.test(reply.textKm),
        `Expected ${c.expectRe} for "${c.question}", got "${reply.textKm}"`
      );
    }

    assert.ok(AGE_QA_DIALOGUE_PAIRS.length >= 34, `Expected >=34 stage Q&A pairs, got ${AGE_QA_DIALOGUE_PAIRS.length}`);
    assert.ok(CROSS_AGE_QA_PAIRS.length >= 5, `Expected >=5 cross-age Q&A pairs, got ${CROSS_AGE_QA_PAIRS.length}`);
    assert.equal(new Set(AGE_QA_DIALOGUE_PAIRS.map((p) => p.id)).size, AGE_QA_DIALOGUE_PAIRS.length);
    assert.equal(new Set(AGE_QA_DIALOGUE_PAIRS.map((p) => p.questionKm)).size, AGE_QA_DIALOGUE_PAIRS.length);
    assert.equal(new Set(CROSS_AGE_QA_PAIRS.map((p) => p.id)).size, CROSS_AGE_QA_PAIRS.length);
    // Ensure no stray Thai script slipped into Khmer dialogue text
    const thaiRe = /[\u0E00-\u0E7F]/u;
    for (const p of [...AGE_QA_DIALOGUE_PAIRS, ...CROSS_AGE_QA_PAIRS]) {
      assert.ok(!thaiRe.test(`${p.questionKm}${p.answerKm}${p.toneNoteKm}${p.pronounsKm}`), `Non-Khmer Thai char in ${p.id}`);
    }
  });
});
