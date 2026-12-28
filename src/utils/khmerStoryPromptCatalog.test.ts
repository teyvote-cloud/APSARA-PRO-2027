import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  KHMER_STORY_PROMPT_CATALOG,
  KHMER_STORY_PROMPT_IDS,
  formatAllKhmerStoryPromptsText,
} from "./khmerStoryPromptCatalog.ts";
import { STORY3D_BACKGROUNDS } from "./story3dState.ts";
import { DOLL_EMOTIONS } from "./roamingDollState.ts";

describe("khmerStoryPromptCatalog", () => {
  it("defines all 8 unique Khmer 3D story presets with valid backgrounds, emotions, and prompts", () => {
    assert.equal(KHMER_STORY_PROMPT_IDS.length, 8);

    const moods = new Set<string>();
    const chars = new Set<string>();
    const locs = new Set<string>();
    const prompts = new Set<string>();

    for (const id of KHMER_STORY_PROMPT_IDS) {
      const item = KHMER_STORY_PROMPT_CATALOG[id];
      assert.equal(item.id, id);
      assert.ok(item.moodKm.trim().length > 0);
      assert.ok(item.characterMotionKm.trim().length > 0);
      assert.ok(item.locationKm.trim().length > 0);
      assert.ok(item.promptEn.trim().length > 100);
      assert.ok(item.accentColor.startsWith("#"));
      assert.ok(STORY3D_BACKGROUNDS.includes(item.suggestedBackgroundId));
      assert.ok(DOLL_EMOTIONS.includes(item.suggestedEmotion));
      moods.add(item.moodKm);
      chars.add(item.characterMotionKm);
      locs.add(item.locationKm);
      prompts.add(item.promptEn);
    }

    assert.equal(moods.size, 8);
    assert.equal(chars.size, 8);
    assert.equal(locs.size, 8);
    assert.equal(prompts.size, 8);
  });

  it("matches exact prompt text for first and last Khmer 3D story rows and formats Copy All output", () => {
    assert.equal(
      KHMER_STORY_PROMPT_CATALOG.joyful_kite.promptEn,
      "Cinematic 3D animation style, Pixar quality. A cheerful 10-year-old Cambodian boy with a traditional blue checkered krama scarf around his neck, running joyfully through a lush golden rice paddy field during harvest season, holding the string of a colorful traditional Khmer kite (Kleng Ek) flying high. Wide authentic smile, sparkling eyes, wind blowing his hair, authentic rural Khmer everyday clothing. Setting: Golden-hour sunlit Cambodian countryside, towering sugar palm trees (thnout), wooden stilt houses in background, flock of birds taking flight, warm natural sunlight, rich vibrant colors, smooth dynamic camera tracking shot, 3D animated movie style."
    );
    assert.equal(
      KHMER_STORY_PROMPT_CATALOG.confident_music.promptEn,
      "Cinematic 3D animation still, Pixar-style. A young Cambodian man sitting cross-legged under a giant shady banyan tree, serenely playing a traditional Khmer Roneat (xylophone) or Chapei Dong Veng. Calm focused expression, gentle confident smile, eyes closed slightly in musical concentration, wearing a rustic traditional shirt with a krama wrapped around his waist. Setting: Rural Cambodian countryside in the late afternoon, golden light dappling through leaves, grazing water buffaloes in the background, sugar palm trees against a soft pastel sunset sky, peaceful poetic atmosphere."
    );

    const allText = formatAllKhmerStoryPromptsText();
    for (const id of KHMER_STORY_PROMPT_IDS) {
      assert.ok(allText.includes(KHMER_STORY_PROMPT_CATALOG[id].moodKm));
      assert.ok(allText.includes(KHMER_STORY_PROMPT_CATALOG[id].promptEn));
    }
  });
});
