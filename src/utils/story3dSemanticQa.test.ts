import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  composeFreshKhmerLine,
  isKhmerQuestionLine,
} from "./story3dSemanticQa.ts";
import {
  buildContextualSocialReply,
  makeSocialPairKey,
  recordSocialConversationTurn,
} from "./story3dSocialDialogue.ts";
import { resolveCharacterAgeInfo } from "./story3dAgeDialogue.ts";
import { createSocialAiDialogueController } from "./story3dAiDialogue.ts";

describe("story3dSemanticQa", () => {
  it("detects Khmer questions accurately including yes/no, choice, and wh-questions", () => {
    assert.equal(isKhmerQuestionLine("តើអ្នកចូលចិត្តពេលព្រឹក ឬពេលល្ងាចជាង?"), true);
    assert.equal(isKhmerQuestionLine("សុខសប្បាយទេ"), true);
    assert.equal(isKhmerQuestionLine("ល្ងាចនេះនៅផ្ទះស្លម្ហូបអ្វី"), true);
    assert.equal(isKhmerQuestionLine("ហេតុអីផ្កាយនៅលើមេឃភ្លឺម៉្លេះ"), true);
    assert.equal(isKhmerQuestionLine("ឃ្លានអត់"), true);
    assert.equal(isKhmerQuestionLine("ថ្ងៃនេះខ្យល់បក់ត្រជាក់ស្រួលណាស់!"), false);
  });

  it("answers specific Khmer questions directly even on late turns without dodging", () => {
    const cases: Array<{ q: string; expectRe: RegExp }> = [
      {
        q: "ជម្រាបសួរ! អ្នកចូលចិត្តពេលព្រឹក ឬពេលល្ងាចជាង?",
        expectRe: /ពេលព្រឹក|ពេលល្ងាច/u,
      },
      {
        q: "បើមានឱកាសចង់ទៅលេងឆ្នេរសមុទ្រ ឬភ្នំជាង?",
        expectRe: /សមុទ្រ|ភ្នំ/u,
      },
      {
        q: "បើមានពេលទំនេរ អ្នកចូលចិត្តអានសៀវភៅ ឬដើរលេងជាង?",
        expectRe: /អានសៀវភៅ|ដើរលេង/u,
      },
      {
        q: "កាលនៅក្មេងអ្នកចូលចិត្តលេងល្បែងប្រជាប្រិយអីជាងគេ?",
        expectRe: /លាក់កន្សែង|បោះអង្គញ់|ទាញព្រ័ត្រ|ចោលឈូង|ស្ដេចចង់|ឡូតឡាក់|ចាប់កូនខ្លែង/u,
      },
      {
        q: "ល្ងាចនេះនៅផ្ទះអ្នកស្លម្ហូបអ្វីសម្រាប់បាយល្ងាច?",
        expectRe: /សម្ល|ម្ជូរ|បបរ|ត្រីអាំង/u,
      },
      {
        q: "តើអ្នកចូលចិត្តកាហ្វេ ឬតែជាង?",
        expectRe: /កាហ្វេ|តែ/u,
      },
      {
        // Unseen dynamic X ឬ Y? question
        q: "អ្នកចង់ញ៉ាំគុយទាវ ឬបាយឆាជាង?",
        expectRe: /គុយទាវ|បាយឆា/u,
      },
    ];

    for (const tc of cases) {
      const reply = buildContextualSocialReply({
        partnerLineKm: tc.q,
        partnerEmotion: "curious",
        ownBaseEmotion: "joy_happy",
        usedTopics: ["weather_scenery", "food_drink", "vehicles_travel", "curious_story", "memory_nostalgia"],
        turnIndex: 6, // simulate late turn where old code used to pivot away!
        speakerCharacterId: "kh_female_young_22y",
        partnerCharacterId: "kh_male_young_23y",
        randValue: 0.25,
      });
      assert.equal(reply.matchedDirectRule, true, `Expected direct answer for: ${tc.q}`);
      assert.match(reply.textKm, tc.expectRe, `Question "${tc.q}" got off-topic reply: ${reply.textKm}`);
    }
  });

  it("keeps infant speakers in authentic babble and respects elder pronouns", () => {
    const babyReply = buildContextualSocialReply({
      partnerLineKm: "តើអ្នកចូលចិត្តឆ្នេរសមុទ្រ ឬភ្នំជាង?",
      partnerEmotion: "joy_happy",
      ownBaseEmotion: "joy_happy",
      speakerCharacterId: "khmer_baby_boy_8m",
      partnerCharacterId: "kh_female_adult_38y",
      randValue: 0.2,
    });
    assert.match(babyReply.textKm, /អាអ៊ូ|អ៊ូ|អ៊ែ|ហិហិ|ម៉ាក់|ប៉ា/u);

    const grandpaReply = buildContextualSocialReply({
      partnerLineKm: "តើលោកតាចូលចិត្តកាហ្វេ ឬតែជាង?",
      partnerEmotion: "curious",
      ownBaseEmotion: "calm_peaceful",
      speakerCharacterId: "kh_male_elder_83y",
      partnerCharacterId: "kh_female_girl_5y",
      randValue: 0.5,
    });
    assert.match(grandpaReply.textKm, /តា|ចៅ/u);
    assert.match(grandpaReply.textKm, /តែ|កាហ្វេ/u);
  });

  it("sustains 40 consecutive back-and-forth turns with zero duplicate Khmer lines", () => {
    const pairKey = makeSocialPairKey("a", "b");
    let ctx = undefined;
    const seen = new Set<string>();
    const globalRecent: string[] = [];
    let lastLine = "សួស្ដី! តើអ្នកចូលចិត្តពេលព្រឹក ឬពេលល្ងាចជាង?";

    for (let i = 0; i < 40; i += 1) {
      const isA = i % 2 === 0;
      const reply = buildContextualSocialReply({
        partnerLineKm: lastLine,
        partnerEmotion: "joy_happy",
        ownBaseEmotion: "calm_peaceful",
        recentLines: ctx?.recentLines,
        globalRecentLines: globalRecent,
        usedTopics: ctx?.usedTopics,
        turnIndex: i + 1,
        speakerCharacterId: isA ? "kh_female_young_22y" : "kh_male_young_23y",
        partnerCharacterId: isA ? "kh_male_young_23y" : "kh_female_young_22y",
        randValue: ((i * 37 + 13) % 97) / 97,
      });
      assert.equal(
        seen.has(reply.textKm),
        false,
        `Turn ${i + 1} repeated line: ${reply.textKm}`
      );
      seen.add(reply.textKm);
      globalRecent.push(reply.textKm);
      lastLine = reply.textKm;
      ctx = recordSocialConversationTurn(ctx, {
        pairKey,
        speakerId: isA ? "a" : "b",
        textKm: reply.textKm,
        emotion: reply.replyEmotion,
      });
    }
    assert.equal(seen.size, 40);
  });

  it("synthesizes abundant unique fresh Khmer lines when static pools are exhausted", () => {
    const speakerAge = resolveCharacterAgeInfo("kh_female_young_22y", "យុវតី");
    const partnerAge = resolveCharacterAgeInfo("kh_male_young_23y", "យុវជន");
    const blocked = new Set<string>();
    const norm = (s: string) => s.replace(/[!?។….,\s]+/gu, "").trim();

    for (let i = 0; i < 30; i += 1) {
      const line = composeFreshKhmerLine({
        topic: "weather_scenery",
        speakerAge,
        partnerAge,
        blockedAll: blocked,
        normalizeKey: norm,
        rand: ((i * 19 + 7) % 101) / 101,
        turnIndex: i,
      });
      const k = norm(line);
      assert.equal(blocked.has(k), false, `Synthesized line repeated at #${i}: ${line}`);
      blocked.add(k);
    }
    assert.equal(blocked.size, 30);
  });

  it("forwards multi-turn conversationHistory and isQuestion flag to live AI backend", async () => {
    const captured: Array<Record<string, unknown>> = [];
    const ctrl = createSocialAiDialogueController({
      minGapMs: 0,
      fetchImpl: async (_url, init) => {
        captured.push(JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>);
        return new Response(
          JSON.stringify({
            mode: "reply",
            textKm: "ចាស ខ្ញុំចូលចិត្តពេលព្រឹកជាង ព្រោះខ្យល់ត្រជាក់ស្រួល!",
            replyEmotion: "joy_happy",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      },
    });

    ctrl.requestReply({
      turnKey: "qa|1",
      speakerActorId: "b",
      speakerCharacterId: "kh_female_young_22y",
      speakerLabelKm: "យុវតី",
      speakerArchetypeKm: "យុវតីរួសរាយ",
      partnerActorId: "a",
      partnerCharacterId: "kh_male_young_23y",
      partnerLabelKm: "យុវជន",
      partnerArchetypeKm: "យុវជនរួសរាយ",
      partnerLineKm: "តើអ្នកចូលចិត្តពេលព្រឹក ឬពេលល្ងាចជាង?",
      partnerEmotion: "curious",
      conversationHistory: [
        { role: "partner", textKm: "សួស្ដី! ថ្ងៃនេះខ្យល់ត្រជាក់ស្រួលណាស់!" },
        { role: "me", textKm: "ចាស ពិតមែនហើយ! ដើរលេងមិនក្ដៅសោះ!" },
      ],
      onReply: () => {},
    });

    await new Promise((r) => setTimeout(r, 15));
    assert.equal(captured.length, 1);
    assert.equal(captured[0].isQuestion, true);
    const hist = captured[0].conversationHistory as Array<{ role: string; textKm: string }>;
    assert.equal(hist.length, 2);
    assert.equal(hist[0].role, "partner");
    assert.equal(hist[1].role, "me");
    ctrl.dispose();
  });
});
