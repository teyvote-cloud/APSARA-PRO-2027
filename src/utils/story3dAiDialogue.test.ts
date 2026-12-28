import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createSocialAiDialogueController } from "./story3dAiDialogue.ts";

function makeJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 10));

describe("createSocialAiDialogueController", () => {
  it("deduplicates requests per turnKey and sends rolling recent lines on subsequent turns", async () => {
    let clock = 1_000;
    const payloads: Array<Record<string, unknown>> = [];
    const replies: Array<{ text: string; emotion: string }> = [];

    const ctrl = createSocialAiDialogueController({
      nowMs: () => clock,
      minGapMs: 500,
      fetchImpl: async (_url, init) => {
        payloads.push(JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>);
        const n = payloads.length;
        return makeJsonResponse({
          mode: "reply",
          textKm:
            n === 1
              ? "ខ្ញុំសុខសប្បាយជាទេ ថ្ងៃនេះខ្យល់បក់ត្រជាក់ស្រួលណាស់!"
              : "បាទ តោះយើងដើរលេងមើលទេសភាពម្តុំនេះបន្តិចទៀត!",
          replyEmotion: n === 1 ? "grateful" : "not_a_real_emotion",
        });
      },
    });

    const startedFirst = ctrl.requestReply({
      turnKey: "a|b|1|line1",
      speakerActorId: "b",
      speakerCharacterId: "kh_male_young_22y",
      speakerLabelKm: "យុវជន",
      speakerArchetypeKm: "យុវជនរួសរាយ",
      partnerActorId: "a",
      partnerCharacterId: "kh_female_senior_68y",
      partnerLabelKm: "លោកយាយ",
      partnerArchetypeKm: "លោកយាយស្លូតបូត",
      partnerLineKm: "ចៅសុខសប្បាយជាទេថ្ងៃនេះ?",
      partnerEmotion: "loving_affectionate",
      sceneContextKm: "ទីលានអង្គរ",
      nearbyObjectsKm: ["ដើមត្នោត", "ផ្ទះឈើ"],
      onReply: (text, emotion) => replies.push({ text, emotion }),
    });
    assert.equal(startedFirst, true);

    // Same turnKey repeated across animation frames must not trigger another fetch
    const duplicate = ctrl.requestReply({
      turnKey: "a|b|1|line1",
      speakerActorId: "b",
      speakerCharacterId: "kh_male_young_22y",
      speakerLabelKm: "យុវជន",
      speakerArchetypeKm: "យុវជនរួសរាយ",
      partnerActorId: "a",
      partnerCharacterId: "kh_female_senior_68y",
      partnerLabelKm: "លោកយាយ",
      partnerArchetypeKm: "លោកយាយស្លូតបូត",
      partnerLineKm: "ចៅសុខសប្បាយជាទេថ្ងៃនេះ?",
      partnerEmotion: "loving_affectionate",
      onReply: (text, emotion) => replies.push({ text, emotion }),
    });
    assert.equal(duplicate, false);

    await flush();
    assert.equal(payloads.length, 1);
    assert.equal(replies.length, 1);
    assert.equal(replies[0].emotion, "grateful");
    assert.equal(replies[0].text, "ខ្ញុំសុខសប្បាយជាទេ ថ្ងៃនេះខ្យល់បក់ត្រជាក់ស្រួលណាស់!");

    clock += 1_000;
    const startedSecond = ctrl.requestReply({
      turnKey: "b|a|2|line2",
      speakerActorId: "a",
      speakerCharacterId: "kh_female_senior_68y",
      speakerLabelKm: "លោកយាយ",
      speakerArchetypeKm: "លោកយាយស្លូតបូត",
      partnerActorId: "b",
      partnerCharacterId: "kh_male_young_22y",
      partnerLabelKm: "យុវជន",
      partnerArchetypeKm: "យុវជនរួសរាយ",
      partnerLineKm: "យាយចង់ដើរមើលទេសភាពទៀតទេ?",
      partnerEmotion: "joy_happy",
      onReply: (text, emotion) => replies.push({ text, emotion }),
    });
    assert.equal(startedSecond, true);

    await flush();
    assert.equal(payloads.length, 2);
    const secondRecent = payloads[1].recentLines as string[];
    assert.ok(secondRecent.includes("ខ្ញុំសុខសប្បាយជាទេ ថ្ងៃនេះខ្យល់បក់ត្រជាក់ស្រួលណាស់!"));
    assert.ok(secondRecent.includes("ចៅសុខសប្បាយជាទេថ្ងៃនេះ?"));
    // Invalid emotion normalizes safely
    assert.equal(replies[1].emotion, "joy_happy");

    ctrl.dispose();
  });

  it("backs off cleanly on 503 missing key and 429 quota without throwing", async () => {
    let clock = 5_000;
    let calls = 0;

    const ctrl = createSocialAiDialogueController({
      nowMs: () => clock,
      minGapMs: 100,
      missingKeyCooldownMs: 60_000,
      quotaCooldownMs: 30_000,
      fetchImpl: async () => {
        calls += 1;
        if (calls === 1) {
          return makeJsonResponse({ error: "no key", code: "MISSING_API_KEY" }, 503);
        }
        return makeJsonResponse({ error: "quota" }, 429);
      },
    });

    ctrl.requestReply({
      turnKey: "t1",
      speakerActorId: "b",
      speakerCharacterId: "kh_male_young_22y",
      speakerLabelKm: "យុវជន",
      speakerArchetypeKm: "យុវជន",
      partnerActorId: "a",
      partnerCharacterId: "kh_female_adult_38y",
      partnerLabelKm: "មីង",
      partnerArchetypeKm: "មីង",
      partnerLineKm: "សួស្តីក្មួយ!",
      partnerEmotion: "joy_happy",
      onReply: () => assert.fail("should not invoke onReply on 503"),
    });
    await flush();
    assert.equal(ctrl.isCoolingDown(), true);

    clock += 10_000;
    const blocked = ctrl.requestReply({
      turnKey: "t2",
      speakerActorId: "b",
      speakerCharacterId: "kh_male_young_22y",
      speakerLabelKm: "យុវជន",
      speakerArchetypeKm: "យុវជន",
      partnerActorId: "a",
      partnerCharacterId: "kh_female_adult_38y",
      partnerLabelKm: "មីង",
      partnerArchetypeKm: "មីង",
      partnerLineKm: "សួស្តីម្តងទៀត!",
      partnerEmotion: "joy_happy",
      onReply: () => {},
    });
    assert.equal(blocked, false);
    assert.equal(calls, 1);

    clock += 60_000;
    assert.equal(ctrl.isCoolingDown(), false);
    ctrl.requestReply({
      turnKey: "t3",
      speakerActorId: "b",
      speakerCharacterId: "kh_male_young_22y",
      speakerLabelKm: "យុវជន",
      speakerArchetypeKm: "យុវជន",
      partnerActorId: "a",
      partnerCharacterId: "kh_female_adult_38y",
      partnerLabelKm: "មីង",
      partnerArchetypeKm: "មីង",
      partnerLineKm: "ថ្ងៃនេះមេឃស្រឡះល្អណាស់!",
      partnerEmotion: "calm_peaceful",
      onReply: () => {},
    });
    await flush();
    assert.equal(calls, 2);
    assert.equal(ctrl.isCoolingDown(), true);

    clock += 29_000;
    assert.equal(ctrl.isCoolingDown(), true);
    clock += 2_000;
    assert.equal(ctrl.isCoolingDown(), false);

    ctrl.dispose();
  });

  it("buffers solo_pack Khmer lines, skips non-Khmer garbage, and pops sequentially", async () => {
    const ctrl = createSocialAiDialogueController({
      fetchImpl: async () =>
        makeJsonResponse({
          mode: "solo_pack",
          lines: [
            "English only line",
            "ខ្យល់បក់ល្ហើយៗ ដើរលេងពិតជាស្រួលចិត្តណាស់!",
            "ដើមឈើខៀវខ្ចី ធ្វើឱ្យអារម្មណ៍ស្រស់ថ្លា!",
          ],
        }),
    });

    const added = await ctrl.prefetchSoloLines({
      characterKey: "actor_1",
      characterId: "kh_female_young_22y",
      speakerLabelKm: "យុវនារី",
      speakerArchetypeKm: "យុវនារីរីករាយ",
      sceneContextKm: "ស្រះផ្កាឈូក",
    });

    assert.equal(added.length, 2);
    assert.equal(ctrl.getSoloBufferSize("actor_1"), 2);
    assert.equal(
      ctrl.popSoloLine("actor_1"),
      "ខ្យល់បក់ល្ហើយៗ ដើរលេងពិតជាស្រួលចិត្តណាស់!"
    );
    assert.equal(ctrl.getSoloBufferSize("actor_1"), 1);
    assert.equal(
      ctrl.popSoloLine("actor_1"),
      "ដើមឈើខៀវខ្ចី ធ្វើឱ្យអារម្មណ៍ស្រស់ថ្លា!"
    );
    assert.equal(ctrl.popSoloLine("actor_1"), null);
    assert.ok(
      ctrl.getRecentLines().includes("ខ្យល់បក់ល្ហើយៗ ដើរលេងពិតជាស្រួលចិត្តណាស់!")
    );

    ctrl.dispose();
  });

  it("does not invoke onReply after dispose()", async () => {
    let called = false;
    const ctrl = createSocialAiDialogueController({
      fetchImpl: async () => {
        await new Promise((r) => setTimeout(r, 20));
        return makeJsonResponse({
          mode: "reply",
          textKm: "បាទ សប្បាយចិត្តណាស់!",
          replyEmotion: "joy_happy",
        });
      },
    });

    ctrl.requestReply({
      turnKey: "dispose_test",
      speakerActorId: "b",
      speakerCharacterId: "kh_male_boy_5y",
      speakerLabelKm: "កុមារ",
      speakerArchetypeKm: "កុមារ",
      partnerActorId: "a",
      partnerCharacterId: "kh_male_elder_83y",
      partnerLabelKm: "លោកតា",
      partnerArchetypeKm: "លោកតា",
      partnerLineKm: "ចៅទៅណាហ្នឹង?",
      partnerEmotion: "curious",
      onReply: () => {
        called = true;
      },
    });

    ctrl.dispose();
    await new Promise((r) => setTimeout(r, 35));
    assert.equal(called, false);
  });

  it("scrubs blocked lines on 422 CONTENT_BLOCKED and filters sensitive terms from recentLines payload", async () => {
    let clock = 1_000;
    const payloads: Array<Record<string, unknown>> = [];
    const ctrl = createSocialAiDialogueController({
      nowMs: () => clock,
      minGapMs: 100,
      fetchImpl: async (_url, init) => {
        payloads.push(JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>);
        if (payloads.length === 1) {
          return makeJsonResponse({ error: "blocked", code: "CONTENT_BLOCKED" }, 422);
        }
        return makeJsonResponse({
          mode: "reply",
          textKm: "ថ្ងៃនេះខ្យល់បក់ត្រជាក់ស្រួលណាស់!",
          replyEmotion: "calm_peaceful",
        });
      },
    });

    ctrl.recordLine("ហ៊ឺៗ... ទឹកភ្នែកហូរហើយ...");
    ctrl.recordLine("សួស្ដីមិត្ត! ថ្ងៃនេះមេឃស្រឡះល្អណាស់!");

    ctrl.requestReply({
      turnKey: "blocked_1",
      speakerActorId: "b",
      speakerCharacterId: "kh_male_young_22y",
      speakerLabelKm: "យុវជន",
      speakerArchetypeKm: "យុវជន",
      partnerActorId: "a",
      partnerCharacterId: "kh_male_elder_83y",
      partnerLabelKm: "លោកតា",
      partnerArchetypeKm: "លោកតា",
      partnerLineKm: "ឈប់ភ្លាម! កុំមកជិត!",
      partnerEmotion: "angry",
      onReply: () => assert.fail("should not fire on 422"),
    });
    await flush();

    // Blocked turn applies only a short 2s cooldown
    assert.equal(ctrl.isCoolingDown(), true);
    assert.equal(ctrl.getRecentLines().includes("ឈប់ភ្លាម! កុំមកជិត!"), false);
    const firstSentRecent = payloads[0].recentLines as string[];
    assert.equal(firstSentRecent.includes("ហ៊ឺៗ... ទឹកភ្នែកហូរហើយ..."), false);
    assert.equal(firstSentRecent.includes("សួស្ដីមិត្ត! ថ្ងៃនេះមេឃស្រឡះល្អណាស់!"), true);

    clock += 2_500;
    assert.equal(ctrl.isCoolingDown(), false);
    ctrl.requestReply({
      turnKey: "after_blocked",
      speakerActorId: "b",
      speakerCharacterId: "kh_male_young_22y",
      speakerLabelKm: "យុវជន",
      speakerArchetypeKm: "យុវជន",
      partnerActorId: "a",
      partnerCharacterId: "kh_male_elder_83y",
      partnerLabelKm: "លោកតា",
      partnerArchetypeKm: "លោកតា",
      partnerLineKm: "ថ្ងៃនេះដើរលេងស្រួលខ្លួនណាស់!",
      partnerEmotion: "joy_happy",
      onReply: () => {},
    });
    await flush();
    assert.equal(payloads.length, 2);
    ctrl.dispose();
  });

  it("applies long cooldown on 403 PROJECT_BILLING_REQUIRED to prevent repeated failed calls", async () => {
    let clock = 10_000;
    let calls = 0;

    const ctrl = createSocialAiDialogueController({
      nowMs: () => clock,
      minGapMs: 100,
      billingRequiredCooldownMs: 15 * 60_000,
      fetchImpl: async () => {
        calls += 1;
        return makeJsonResponse(
          { error: "billing required", code: "PROJECT_BILLING_REQUIRED" },
          403
        );
      },
    });

    ctrl.requestReply({
      turnKey: "billing_1",
      speakerActorId: "b",
      speakerCharacterId: "kh_male_young_22y",
      speakerLabelKm: "យុវជន",
      speakerArchetypeKm: "យុវជន",
      partnerActorId: "a",
      partnerCharacterId: "kh_female_adult_38y",
      partnerLabelKm: "មីង",
      partnerArchetypeKm: "មីង",
      partnerLineKm: "សួស្តី!",
      partnerEmotion: "joy_happy",
      onReply: () => assert.fail("should not invoke onReply on 403"),
    });
    await flush();
    assert.equal(calls, 1);
    assert.equal(ctrl.isCoolingDown(), true);

    clock += 2 * 60_000;
    assert.equal(ctrl.isCoolingDown(), true);
    assert.equal(
      ctrl.requestReply({
        turnKey: "billing_2",
        speakerActorId: "b",
        speakerCharacterId: "kh_male_young_22y",
        speakerLabelKm: "យុវជន",
        speakerArchetypeKm: "យុវជន",
        partnerActorId: "a",
        partnerCharacterId: "kh_female_adult_38y",
        partnerLabelKm: "មីង",
        partnerArchetypeKm: "មីង",
        partnerLineKm: "សួស្តីម្តងទៀត!",
        partnerEmotion: "joy_happy",
        onReply: () => {},
      }),
      false
    );
    assert.equal(calls, 1);

    clock += 14 * 60_000;
    assert.equal(ctrl.isCoolingDown(), false);
    ctrl.dispose();
  });

  it("forwards up to 10 turns with turnRole/intent and structured story memory metadata", async () => {
    const captured: Array<Record<string, unknown>> = [];
    const ctrl = createSocialAiDialogueController({
      fetchImpl: async (_url, init) => {
        captured.push(JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>);
        return makeJsonResponse({
          mode: "reply",
          textKm: "ចាស លោកតា ខ្ញុំចាំរឿងផ្សារនោះច្បាស់ណាស់!",
          replyEmotion: "joy_happy",
        });
      },
    });

    const history = Array.from({ length: 12 }, (_, idx) => ({
      role: (idx % 2 === 0 ? "partner" : "me") as "partner" | "me",
      textKm: `ឃ្លាសន្ទនាទី ${idx + 1} នៅផ្សារ`,
      turnRole: idx % 2 === 0 ? "asker" : "responder",
      intent: idx % 2 === 0 ? "ask" : "answer",
    }));

    ctrl.requestReply({
      turnKey: "mem_turn_1",
      speakerActorId: "teen",
      speakerCharacterId: "kh_female_teen_14y",
      speakerLabelKm: "យុវតី",
      speakerArchetypeKm: "យុវតី ១៤ឆ្នាំ",
      partnerActorId: "elder",
      partnerCharacterId: "kh_male_elder_83y",
      partnerLabelKm: "លោកតា",
      partnerArchetypeKm: "ព្រឹទ្ធាចារ្យ ៨៣ឆ្នាំ",
      partnerLineKm: "ចៅនៅចាំរឿងផ្សារមុនទេ?",
      partnerEmotion: "curious",
      conversationHistory: history,
      storyMemoryKm: "ប្រធានបទ: ម្ហូប · ចំណាំ: ផ្សារ, កាហ្វេ",
      activeTopic: "food_drink",
      lastIntent: "ask",
      speakerRole: "responder",
      encounterCount: 3,
      onReply: () => {},
    });
    await flush();

    assert.equal(captured.length, 1);
    const sentBody = captured[0];
    const hist = sentBody.conversationHistory as Array<Record<string, unknown>>;
    assert.equal(hist.length, 10);
    assert.equal(hist[0].turnRole, "asker");
    assert.equal(hist[0].intent, "ask");
    assert.equal(sentBody.storyMemoryKm, "ប្រធានបទ: ម្ហូប · ចំណាំ: ផ្សារ, កាហ្វេ");
    assert.equal(sentBody.activeTopic, "food_drink");
    assert.equal(sentBody.lastIntent, "ask");
    assert.equal(sentBody.speakerRole, "responder");
    assert.equal(sentBody.encounterCount, 3);

    ctrl.dispose();
  });
});
