import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  WILDLIFE_CAMBODIA_LOCATIONS,
  WILDLIFE_LENS_MODIFIERS,
  WILDLIFE_MOOD_CATALOG,
  WILDLIFE_MOOD_IDS,
  WILDLIFE_MOTION_MODIFIERS,
  buildEnhancedWildlifePrompt,
  formatAllWildlifePromptsText,
} from "./wildlifePromptCatalog.ts";
import { STORY3D_BACKGROUNDS } from "./story3dState.ts";

describe("wildlifePromptCatalog", () => {
  it("defines all 8 unique wildlife emotion/atmosphere presets with sound cues, valid prompts, and stage backgrounds", () => {
    assert.equal(WILDLIFE_MOOD_IDS.length, 8);

    const moods = new Set<string>();
    const animals = new Set<string>();
    const settings = new Set<string>();
    const prompts = new Set<string>();
    const soundsKm = new Set<string>();
    const soundsEn = new Set<string>();

    for (const id of WILDLIFE_MOOD_IDS) {
      const item = WILDLIFE_MOOD_CATALOG[id];
      assert.equal(item.id, id);
      assert.ok(item.moodKm.trim().length > 0);
      assert.ok(item.animalMotionKm.trim().length > 0);
      assert.ok(item.settingLightingKm.trim().length > 0);
      assert.ok(item.promptEn.trim().length > 40);
      assert.ok(item.ambientSoundKm.trim().length > 0);
      assert.ok(item.ambientSoundEn.trim().length > 10);
      assert.ok(item.accentColor.startsWith("#"));
      assert.ok(STORY3D_BACKGROUNDS.includes(item.suggestedBackgroundId));
      moods.add(item.moodKm);
      animals.add(item.animalMotionKm);
      settings.add(item.settingLightingKm);
      prompts.add(item.promptEn);
      soundsKm.add(item.ambientSoundKm);
      soundsEn.add(item.ambientSoundEn);
    }

    assert.equal(moods.size, 8);
    assert.equal(animals.size, 8);
    assert.equal(settings.size, 8);
    assert.equal(prompts.size, 8);
    assert.equal(soundsKm.size, 8);
    assert.equal(soundsEn.size, 8);
  });

  it("includes exact documentary lens, ambient motion, and Cambodia location modifiers", () => {
    assert.deepEqual(
      WILDLIFE_LENS_MODIFIERS.map((m) => m.tokenEn),
      ["telephoto lens", "shallow depth of field", "natural handheld drift"]
    );
    assert.deepEqual(
      WILDLIFE_MOTION_MODIFIERS.map((m) => m.tokenEn),
      ["swaying grass", "drifting dust motes", "rippling water", "soft falling rain"]
    );
    assert.deepEqual(
      WILDLIFE_CAMBODIA_LOCATIONS.map((m) => m.tokenEn),
      [
        "Cambodian Cardamom Mountains rainforest",
        "Tonle Sap flooded forest",
        "Koh Rong coastal mangroves",
      ]
    );
  });

  it("builds enhanced prompts without duplicating phrases and includes ambient sound cues when toggled", () => {
    const base = buildEnhancedWildlifePrompt("peaceful");
    assert.equal(base, WILDLIFE_MOOD_CATALOG.peaceful.promptEn);

    const enhanced = buildEnhancedWildlifePrompt("peaceful", {
      cambodiaLocationId: "tonle_sap",
      lensIds: ["telephoto", "handheld_drift"],
      motionIds: ["rippling_water", "drifting_dust"],
      includeAmbientSound: true,
    });
    assert.ok(enhanced.includes("set in Tonle Sap flooded forest"));
    assert.ok(enhanced.includes("telephoto lens"));
    assert.ok(enhanced.includes("natural handheld drift"));
    assert.ok(enhanced.includes("rippling water"));
    assert.ok(enhanced.includes("drifting dust motes"));
    assert.ok(enhanced.includes(`ambient sound: ${WILDLIFE_MOOD_CATALOG.peaceful.ambientSoundEn}`));

    // Playful already contains "shallow depth of field"; verify zero duplicate
    const playfulDeduped = buildEnhancedWildlifePrompt("playful", {
      lensIds: ["shallow_dof"],
    });
    const occurrences = playfulDeduped.split("shallow depth of field").length - 1;
    assert.equal(occurrences, 1);
  });

  it("matches exact prompt text for first and last wildlife rows and formats Copy All output with enhancements", () => {
    assert.equal(
      WILDLIFE_MOOD_CATALOG.peaceful.promptEn,
      "A majestic elephant drinking calmly by a misty river at dawn, slow gentle ripples, soft golden morning sunlight filtering through tropical forest, peaceful serene atmosphere, 4K wildlife documentary style, smooth slow tracking shot"
    );
    assert.equal(
      WILDLIFE_MOOD_CATALOG.tender.promptEn,
      "A mother bird gently feeding her chirping chicks inside a cozy twig nest, soft warm morning glow, gentle swaying leaves, tender loving atmosphere, intimate close-up, natural bokeh background"
    );

    const allText = formatAllWildlifePromptsText({
      cambodiaLocationId: "cardamom",
      includeAmbientSound: true,
    });
    for (const id of WILDLIFE_MOOD_IDS) {
      assert.ok(allText.includes(WILDLIFE_MOOD_CATALOG[id].moodKm));
      assert.ok(allText.includes(WILDLIFE_MOOD_CATALOG[id].promptEn));
      assert.ok(allText.includes("set in Cambodian Cardamom Mountains rainforest"));
      assert.ok(allText.includes(WILDLIFE_MOOD_CATALOG[id].ambientSoundEn));
      assert.ok(allText.includes(`Sound: ${WILDLIFE_MOOD_CATALOG[id].ambientSoundKm}`));
    }
  });
});
