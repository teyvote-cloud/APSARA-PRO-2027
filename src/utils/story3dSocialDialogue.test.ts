import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildContextualSocialReply,
  buildGreetingReplyLine,
  buildOpeningGreetingLine,
  cleanSpokenCharacterNameKm,
  detectDialogueIntent,
  detectSocialDialogueTopic,
  estimateKhmerSpeechDurationSec,
  extractKhmerMemoryFacts,
  makeSocialPairKey,
  markSocialEncounterStart,
  personalizeLineWithPartnerName,
  recordSocialConversationTurn,
} from "./story3dSocialDialogue.ts";
import {
  adaptKhmerLineForAgePair,
  resolveCharacterAgeInfo,
} from "./story3dAgeDialogue.ts";

describe("story3dSocialDialogue", () => {
  it("understands Khmer questions/topics and replies with contextually connected answers", () => {
    // Well-being question gets a direct well-being answer
    const q1 = buildGreetingReplyLine({
      initiatorGreetingKm: "សួស្ដី! ថ្ងៃនេះអ្នកសុខសប្បាយទេ?",
      partnerEmotion: "joy_happy",
      ownBaseEmotion: "calm_peaceful",
      randValue: 0.1,
    });
    assert.equal(q1.topic, "greeting_wellbeing");
    assert.equal(q1.matchedDirectRule, true);
    assert.ok(q1.textKm.includes("សុខសប្បាយ"), `Expected direct well-being reply, got: ${q1.textKm}`);

    // Weather remark gets a weather/scenery agreement reply
    const weather = buildContextualSocialReply({
      partnerLineKm: "ថ្ងៃនេះអាកាសធាតុល្អណាស់!",
      partnerEmotion: "joy_happy",
      ownBaseEmotion: "calm_peaceful",
      randValue: 0.0,
    });
    assert.equal(weather.topic, "weather_scenery");
    assert.equal(weather.matchedDirectRule, true);
    assert.ok(
      weather.textKm.includes("ខ្យល់") || weather.textKm.includes("មេឃ") || weather.textKm.includes("ទីនេះ"),
      `Expected weather-aware reply, got: ${weather.textKm}`
    );

    // Food remark gets a food-related lively reply
    const food = buildContextualSocialReply({
      partnerLineKm: "ឃ្លានហើយ! ទៅទិញកាហ្វេមួយកែវ!",
      partnerEmotion: "curious",
      ownBaseEmotion: "joy_happy",
      randValue: 0.2,
    });
    assert.equal(food.topic, "food_drink");
    assert.equal(food.matchedDirectRule, true);

    // Sadness triggers empathetic comforting reply & emotion
    const comfort = buildContextualSocialReply({
      partnerLineKm: "ថ្ងៃនេះខ្ញុំពិបាកចិត្តណាស់...",
      partnerEmotion: "sad",
      ownBaseEmotion: "joy_happy",
      randValue: 0.0,
    });
    assert.equal(comfort.topic, "sad_comfort");
    assert.equal(comfort.replyEmotion, "sympathetic_compassionate");
  });

  it("avoids repeating recent lines across multi-turn conversation history", () => {
    const pairKey = makeSocialPairKey("b", "a");
    assert.equal(pairKey, "a::b");

    const opening = buildOpeningGreetingLine({
      partnerEmotion: "joy_happy",
      ownBaseEmotion: "joy_happy",
      randValue: 0.0,
    });
    let ctx = recordSocialConversationTurn(undefined, {
      pairKey,
      speakerId: "a",
      textKm: opening.textKm,
      emotion: opening.emotion,
    });
    assert.equal(ctx.turnCount, 1);

    const first = buildContextualSocialReply({
      partnerLineKm: "សុខសប្បាយទេ?",
      partnerEmotion: "joy_happy",
      ownBaseEmotion: "joy_happy",
      recentLines: ctx.recentLines,
      randValue: 0.0,
    });
    ctx = recordSocialConversationTurn(ctx, {
      pairKey,
      speakerId: "b",
      textKm: first.textKm,
      emotion: first.replyEmotion,
    });

    const second = buildContextualSocialReply({
      partnerLineKm: "សុខសប្បាយទេ?",
      partnerEmotion: "joy_happy",
      ownBaseEmotion: "joy_happy",
      recentLines: ctx.recentLines,
      randValue: 0.0,
    });
    assert.notEqual(second.textKm, first.textKm, "Expected non-repeating fresh reply");
    assert.equal(detectSocialDialogueTopic("លាហើយណា!"), "farewell");
    assert.ok(estimateKhmerSpeechDurationSec("សួស្ដី! ថ្ងៃនេះអាកាសធាតុល្អណាស់!") >= 2.2);
  });

  it("pivots topics and produces zero duplicate lines across 8+ turns and repeated greetings", () => {
    const pairKey = makeSocialPairKey("a", "b");
    const globalRecent: string[] = [];
    let ctx = undefined;
    const spokenLines: string[] = [];
    const topicsSeen = new Set<string>();

    // Open 6 separate encounters and verify every opening greeting is unique
    for (let g = 0; g < 6; g += 1) {
      const opening = buildOpeningGreetingLine({
        partnerEmotion: "joy_happy",
        ownBaseEmotion: "joy_happy",
        recentLines: ctx?.recentLines,
        globalRecentLines: globalRecent,
        usedTopics: ctx?.usedTopics,
        randValue: 0.0,
      });
      assert.equal(
        spokenLines.includes(opening.textKm),
        false,
        `Opening greeting #${g + 1} repeated: ${opening.textKm}`
      );
      spokenLines.push(opening.textKm);
      globalRecent.push(opening.textKm);
      topicsSeen.add(opening.topic);
      ctx = recordSocialConversationTurn(ctx, {
        pairKey,
        speakerId: "a",
        textKm: opening.textKm,
        emotion: opening.emotion,
      });
    }

    // Run 8 consecutive back-and-forth turns and verify zero duplicates and multi-topic flow
    let lastLine = spokenLines[spokenLines.length - 1];
    for (let t = 0; t < 8; t += 1) {
      const reply = buildContextualSocialReply({
        partnerLineKm: lastLine,
        partnerEmotion: "joy_happy",
        ownBaseEmotion: "calm_peaceful",
        recentLines: ctx?.recentLines,
        globalRecentLines: globalRecent,
        usedTopics: ctx?.usedTopics,
        randValue: 0.13 * t,
        turnIndex: ctx?.turnCount ?? t + 1,
      });
      assert.equal(
        spokenLines.includes(reply.textKm),
        false,
        `Turn #${t + 1} repeated a previously spoken line: ${reply.textKm}`
      );
      spokenLines.push(reply.textKm);
      globalRecent.push(reply.textKm);
      topicsSeen.add(reply.topic);
      lastLine = reply.textKm;
      ctx = recordSocialConversationTurn(ctx, {
        pairKey,
        speakerId: t % 2 === 0 ? "b" : "a",
        textKm: reply.textKm,
        emotion: reply.replyEmotion,
      });
    }

    assert.ok(topicsSeen.size >= 4, `Expected natural topic pivoting across >=4 topics, got: ${Array.from(topicsSeen).join(", ")}`);
  });

  it("cleans spoken Khmer character names and addresses partners by name naturally", () => {
    assert.equal(cleanSpokenCharacterNameKm("សុខា"), "សុខា");
    assert.equal(cleanSpokenCharacterNameKm("  សុខា (យុវជន)! "), "សុខា");
    assert.equal(cleanSpokenCharacterNameKm("កុមារីខ្មែរ (5 ឆ្នាំ)"), "កុមារីខ្មែរ");
    assert.equal(cleanSpokenCharacterNameKm("បុរសចិន (Hanfu)"), "បុរសចិន");
    assert.equal(cleanSpokenCharacterNameKm("កុមារមាស 3D"), "កុមារមាស");
    assert.equal(cleanSpokenCharacterNameKm("khmer_boy_5y"), "");
    assert.equal(cleanSpokenCharacterNameKm(""), "");

    // Personalization matches the requested Khmer phrasing style without duplication
    assert.equal(
      personalizeLineWithPartnerName("សួស្តី! តើពេលនេះអ្នកចង់ទៅណាដែរ?", {
        partnerNameKm: "សុខា",
        mode: "opening",
      }),
      "សួស្តី សុខា! តើពេលនេះ សុខា ចង់ទៅណាដែរ?"
    );
    assert.equal(
      personalizeLineWithPartnerName("ខ្ញុំសុខសប្បាយទេ! ចុះអ្នកវិញ ថ្ងៃនេះយ៉ាងម៉េចដែរ?", {
        partnerNameKm: "សុខា",
        mode: "reply",
      }),
      "ខ្ញុំសុខសប្បាយទេ! ចុះ សុខា វិញ ថ្ងៃនេះយ៉ាងម៉េចដែរ?"
    );
    assert.equal(
      personalizeLineWithPartnerName("លាហើយណា!", {
        partnerNameKm: "សុខា",
        mode: "farewell",
      }),
      "លាហើយណា សុខា!"
    );
    assert.equal(
      personalizeLineWithPartnerName("លាហើយមិត្ត!", {
        partnerNameKm: "សុខា",
        mode: "farewell",
      }),
      "លាហើយ សុខា!"
    );
    // Leaves already-named lines untouched and keeps infant speech intact
    const alreadyNamed = "សួស្តី សុខា! សុខសប្បាយទេ?";
    assert.equal(
      personalizeLineWithPartnerName(alreadyNamed, { partnerNameKm: "សុខា" }),
      alreadyNamed
    );
    assert.equal(
      personalizeLineWithPartnerName("អាអ៊ូ... ម៉ាក់ៗ ហិហិ!", {
        partnerNameKm: "សុខា",
        speakerAgeStage: "infant_8m",
      }),
      "អាអ៊ូ... ម៉ាក់ៗ ហិហិ!"
    );

    // By default, opening, greeting reply, contextual reply, and closing turn speak by character age
    // instead of injecting the listener's character name.
    const opening = buildOpeningGreetingLine({
      partnerEmotion: "joy_happy",
      ownBaseEmotion: "joy_happy",
      speakerCharacterId: "kh_male_elder_83y",
      speakerNameKm: "ព្រឹទ្ធាចារ្យខ្មែរ",
      partnerCharacterId: "kh_female_girl_5y",
      partnerNameKm: "សុខា (កុមារី)",
      randValue: 0.0,
    });
    assert.equal(opening.textKm.includes("សុខា"), false, `Expected age-based opening without name, got: ${opening.textKm}`);
    assert.equal(opening.textKm.includes("ព្រឹទ្ធាចារ្យ"), false);

    const greetReply = buildGreetingReplyLine({
      initiatorGreetingKm: opening.textKm,
      partnerEmotion: "joy_happy",
      ownBaseEmotion: "calm_peaceful",
      speakerCharacterId: "kh_female_girl_5y",
      speakerNameKm: "សុខា",
      partnerCharacterId: "kh_male_elder_83y",
      partnerNameKm: "លោកតាខ្មែរ",
      randValue: 0.1,
    });
    assert.equal(
      greetReply.textKm.includes("លោកតាខ្មែរ"),
      false,
      `Expected age-based reply without catalog name, got: ${greetReply.textKm}`
    );

    const closing = buildContextualSocialReply({
      partnerLineKm: "អរគុណណា!",
      partnerEmotion: "joy_happy",
      ownBaseEmotion: "joy_happy",
      isClosingTurn: true,
      speakerCharacterId: "kh_male_elder_83y",
      partnerCharacterId: "kh_female_girl_5y",
      partnerNameKm: "សុខា",
      randValue: 0.0,
    });
    assert.equal(closing.textKm.includes("សុខា"), false, `Expected age-based farewell without name, got: ${closing.textKm}`);

    // Explicit opt-in still supports name addressing when requested
    const optedInOpening = buildOpeningGreetingLine({
      partnerEmotion: "joy_happy",
      ownBaseEmotion: "joy_happy",
      speakerCharacterId: "apsara",
      speakerNameKm: "អប្សរា",
      partnerCharacterId: "hanuman",
      partnerNameKm: "សុខា (យុវជន)",
      addressByName: true,
      randValue: 0.0,
    });
    assert.ok(optedInOpening.textKm.includes("សុខា"), `Expected opt-in opening to address សុខា, got: ${optedInOpening.textKm}`);

    // Infant speakers must stay authentic baby babble even with partnerNameKm
    const infantOpen = buildOpeningGreetingLine({
      partnerEmotion: "joy_happy",
      ownBaseEmotion: "joy_happy",
      speakerCharacterId: "khmer_baby_boy_8m",
      partnerNameKm: "សុខា",
      randValue: 0.2,
    });
    assert.equal(infantOpen.textKm.includes("សុខា"), false);

    // Elder speaker with young partner avoids double-honorifics when partner name starts with លោកតា
    const youngToElder = personalizeLineWithPartnerName("ជម្រាបសួរលោកតា! សុខសប្បាយទេ?", {
      partnerNameKm: "លោកតាខ្មែរ (69 ឆ្នាំ)",
      mode: "opening",
    });
    assert.ok(youngToElder.includes("លោកតាខ្មែរ"), `Got: ${youngToElder}`);
    assert.equal(youngToElder.includes("លោកតា លោកតា"), false, `Unexpected duplicate honorific: ${youngToElder}`);
  });

  it("preserves Khmer compound nouns and adapts pronouns & បាទ/ចាស across all 8 age stages and genders", () => {
    const sampleCast = [
      { id: "khmer_baby_boy_8m", arch: "ទារក ៨ខែ", gender: "male" as const },
      { id: "khmer_baby_girl_8m", arch: "ទារិកា ៨ខែ", gender: "female" as const },
      { id: "kh_male_boy_5y", arch: "កុមារា ៥ឆ្នាំ", gender: "male" as const },
      { id: "kh_female_girl_5y", arch: "កុមារី ៥ឆ្នាំ", gender: "female" as const },
      { id: "kh_male_teen_14y", arch: "យុវជន ១៤ឆ្នាំ", gender: "male" as const },
      { id: "kh_female_teen_14y", arch: "យុវតី ១៤ឆ្នាំ", gender: "female" as const },
      { id: "kh_male_young_22y", arch: "យុវជន ២២ឆ្នាំ", gender: "male" as const },
      { id: "kh_female_young_23y", arch: "យុវតី ២៣ឆ្នាំ", gender: "female" as const },
      { id: "kh_male_adult_38y", arch: "បុរស ៣៨ឆ្នាំ", gender: "male" as const },
      { id: "kh_female_adult_38y", arch: "ស្ត្រី ៣៨ឆ្នាំ", gender: "female" as const },
      { id: "kh_male_mid_54y", arch: "ពូ ៥៤ឆ្នាំ", gender: "male" as const },
      { id: "kh_female_mid_54y", arch: "មីង ៥៤ឆ្នាំ", gender: "female" as const },
      { id: "kh_male_senior_68y", arch: "លោកតា ៦៨ឆ្នាំ", gender: "male" as const },
      { id: "kh_female_senior_69y", arch: "លោកយាយ ៦៩ឆ្នាំ", gender: "female" as const },
      { id: "kh_male_elder_83y", arch: "ព្រឹទ្ធាចារ្យ ៨៣ឆ្នាំ", gender: "male" as const },
      { id: "kh_female_elder_83y", arch: "លោកយាយ ៨៣ឆ្នាំ", gender: "female" as const },
    ];
    const elderMale = resolveCharacterAgeInfo("kh_male_elder_83y", "ព្រឹទ្ធាចារ្យ ៨៣ឆ្នាំ");
    const compoundLine =
      "បាទ ខ្ញុំស្គាល់អ្នកគ្រូ អ្នកជិតខាង អ្នកផ្ទះ អ្នកភូមិ អ្នកលក់ អ្នកដទៃ និងមនុស្សចាស់ដែលអ្នកជួប។";

    for (const member of sampleCast) {
      const profile = resolveCharacterAgeInfo(member.id, member.arch);
      assert.equal(profile.gender, member.gender, `Expected gender ${member.gender} for ${member.id}`);
      const adapted = adaptKhmerLineForAgePair(compoundLine, profile, elderMale);
      if (profile.stageId === "infant_8m") {
        assert.ok(adapted.length <= 40, `Infant should stay concise babble: ${adapted}`);
        continue;
      }
      for (const word of ["អ្នកគ្រូ", "អ្នកជិតខាង", "អ្នកផ្ទះ", "អ្នកភូមិ", "អ្នកលក់", "អ្នកដទៃ", "ចាស់"]) {
        assert.ok(adapted.includes(word), `Expected ${word} preserved for ${member.id}, got: ${adapted}`);
      }
      if (member.gender === "female") {
        assert.ok(adapted.includes("ចាស"), `Expected female particle ចាស for ${member.id}, got: ${adapted}`);
        assert.equal(/(?<![\u1780-\u17FF])បាទ(?![\u1780-\u17FF])/u.test(adapted), false);
      } else {
        assert.ok(adapted.includes("បាទ"), `Expected male particle បាទ for ${member.id}, got: ${adapted}`);
        assert.equal(/(?<![\u1780-\u17FF])ចាស(?!់)(?![\u1780-\u17FF])/u.test(adapted), false);
      }
      assert.equal(adapted.includes("លោកតា លោកតា"), false);
      assert.equal(adapted.includes("លោកយាយ លោកយាយ"), false);
    }
  });

  it("matches direct intents accurately without hijacking by mixed age pools", () => {
    assert.equal(detectDialogueIntent("សួស្តី! ថ្ងៃនេះសុខសប្បាយទេ?"), "ask");
    assert.equal(detectDialogueIntent("ខ្ញុំមិនទៅទេ ព្រោះរវល់"), "not_go");
    assert.equal(detectDialogueIntent("តោះទៅផ្សារជាមួយគ្នា!"), "go");
    assert.equal(detectDialogueIntent("សុំទោសផងណា"), "apology");
    assert.equal(detectDialogueIntent("ខ្ញុំលើកលែងទោសឱ្យហើយ"), "forgive");
    assert.equal(detectDialogueIntent("ខ្ញុំមិនលើកលែងទោសឱ្យងាយៗទេ"), "unforgiving");
    assert.equal(detectDialogueIntent("ខ្ញុំយល់ព្រមតាមគំនិតនេះ"), "agree");
    assert.equal(detectDialogueIntent("ខ្ញុំមិនយល់ព្រមទេ"), "disagree");
    assert.equal(detectDialogueIntent("ខ្ញុំទទួលដោះស្រាយឱ្យ"), "accept_resolve");
    assert.equal(detectDialogueIntent("ខ្ញុំមិនដោះស្រាយទេ"), "refuse_resolve");

    const qReply = buildContextualSocialReply({
      partnerLineKm: "ថ្ងៃនេះអាកាសធាតុល្អណាស់!",
      partnerEmotion: "joy_happy",
      ownBaseEmotion: "calm_peaceful",
      speakerCharacterId: "kh_male_mid_54y",
      partnerCharacterId: "kh_female_girl_5y",
      randValue: 0.0,
    });
    assert.equal(qReply.matchedDirectRule, true);
    assert.equal(qReply.topic, "weather_scenery");
    assert.equal(qReply.textKm.includes("ចាស"), false, `Male 54y should not say ចាស: ${qReply.textKm}`);
    assert.ok(
      qReply.textKm.includes("ខ្យល់") || qReply.textKm.includes("មេឃ") || qReply.textKm.includes("ទីនេះ"),
      `Expected weather-matched reply instead of generic pool: ${qReply.textKm}`
    );

    const girlToElder = buildContextualSocialReply({
      partnerLineKm: "ឃ្លានហើយ! ទៅទិញកាហ្វេមួយកែវ!",
      partnerEmotion: "curious",
      ownBaseEmotion: "joy_happy",
      speakerCharacterId: "kh_female_young_23y",
      partnerCharacterId: "kh_male_elder_83y",
      randValue: 0.0,
    });
    assert.equal(girlToElder.matchedDirectRule, true);
    assert.equal(girlToElder.topic, "food_drink");
    assert.equal(girlToElder.textKm.includes("បាទ"), false, `Female 23y should not say បាទ: ${girlToElder.textKm}`);
  });

  it("tracks asker/responder roles, memory facts, and returning encounter continuity", () => {
    const pairKey = makeSocialPairKey("elder", "teen");
    const facts = extractKhmerMemoryFacts("ខ្ញុំទើបតែទៅផ្សារទិញកាហ្វេ និងដើរលេងសួន");
    assert.ok(facts.length >= 2, `Expected extracted memory facts, got: ${facts.join(", ")}`);

    // Turn 1: elder asks a question about coffee/market
    let ctx = recordSocialConversationTurn(undefined, {
      pairKey,
      speakerId: "elder",
      textKm: "ចៅទើបតែមកពីផ្សារទិញកាហ្វេមែនទេ?",
      emotion: "curious",
    });
    assert.equal(ctx.lastSpeakerRole, "asker");
    assert.equal(ctx.lastIntent, "ask");
    assert.equal(ctx.pendingQuestionFromId, "elder");
    assert.equal(ctx.activeStoryTopic, "food_drink");
    assert.ok((ctx.memoryFacts?.length ?? 0) >= 1);
    assert.ok((ctx.memorySummaryKm ?? "").length > 0);

    // Turn 2: teen responds -> role becomes responder and pending question clears
    const reply = buildContextualSocialReply({
      partnerLineKm: "ចៅទើបតែមកពីផ្សារទិញកាហ្វេមែនទេ?",
      partnerEmotion: "curious",
      ownBaseEmotion: "joy_happy",
      conversationContext: ctx,
      speakerCharacterId: "kh_female_teen_14y",
      partnerCharacterId: "kh_male_elder_83y",
      randValue: 0.0,
    });
    assert.equal(reply.topic, "food_drink");
    ctx = recordSocialConversationTurn(ctx, {
      pairKey,
      speakerId: "teen",
      textKm: reply.textKm,
      emotion: reply.replyEmotion,
    });
    assert.equal(ctx.lastSpeakerRole, "responder");
    assert.equal(ctx.pendingQuestionFromId ?? null, null);
    assert.equal(ctx.storyThreadTurns, 2);

    // Returning encounter keeps memory facts and increments encounterCount
    const returningCtx = markSocialEncounterStart(ctx);
    assert.ok(returningCtx);
    assert.equal(returningCtx.encounterCount, 2);
    assert.equal(returningCtx.storyThreadTurns, 0);
    assert.ok((returningCtx.memoryFacts?.length ?? 0) >= 1);

    const returningGreeting = buildOpeningGreetingLine({
      partnerEmotion: "joy_happy",
      ownBaseEmotion: "calm_peaceful",
      conversationContext: returningCtx,
      speakerCharacterId: "kh_male_elder_83y",
      partnerCharacterId: "kh_female_teen_14y",
      randValue: 0.0,
    });
    assert.ok(returningGreeting.textKm.length > 0);
    assert.ok(/[\u1780-\u17FF]/u.test(returningGreeting.textKm));
  });
});
