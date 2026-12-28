import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { STORY3D_BACKGROUNDS } from "./story3dState.ts";
import {
  STORY3D_BACKGROUND_CATEGORIES,
  STORY3D_BACKGROUND_LOCATION_KM,
  filterAndGroupBackgrounds,
  getAllCategorizedBackgroundIds,
  getBackgroundCategory,
} from "./story3dBackgroundCategories.ts";

describe("story3dBackgroundCategories", () => {
  it("categorizes every single Story 3D background exactly once with Khmer location labels", () => {
    const allIds = getAllCategorizedBackgroundIds();
    assert.equal(STORY3D_BACKGROUND_CATEGORIES.length, 10);
    assert.equal(allIds.length, STORY3D_BACKGROUNDS.length);
    assert.equal(new Set(allIds).size, STORY3D_BACKGROUNDS.length);

    for (const bgId of STORY3D_BACKGROUNDS) {
      assert.ok(allIds.includes(bgId), `Missing category for ${bgId}`);
      assert.ok(
        (STORY3D_BACKGROUND_LOCATION_KM[bgId] ?? "").length > 0,
        `Missing location label for ${bgId}`
      );
    }
  });

  it("filters and groups backgrounds cleanly by section and Khmer location search", () => {
    const allSections = filterAndGroupBackgrounds("all", "");
    assert.equal(allSections.length, 10);

    const asianMarkets = filterAndGroupBackgrounds("khmer_asian_markets", "");
    assert.equal(asianMarkets.length, 1);
    assert.equal(asianMarkets[0].backgroundIds.length, 4);

    const searchAngkor = filterAndGroupBackgrounds("all", "អង្គរ");
    assert.equal(searchAngkor.length, 1);
    assert.ok(searchAngkor[0].backgroundIds.includes("angkor_courtyard"));

    const searchPond = filterAndGroupBackgrounds("all", "ស្រះខ្មែរ");
    assert.equal(searchPond.length, 1);
    assert.ok(searchPond[0].backgroundIds.includes("kids_playground_khmer_literacy_popup"));
    assert.ok(searchPond[0].backgroundIds.includes("kids_playground_khmer_numbers_popup"));

    const searchAZ = filterAndGroupBackgrounds("all", "A-Z");
    assert.equal(searchAZ.length, 1);
    assert.ok(searchAZ[0].backgroundIds.includes("kids_playground_az_popup"));

    assert.equal(getBackgroundCategory("khmer_market_street").id, "khmer_asian_markets");
    assert.equal(getBackgroundCategory("highrise_market_street").id, "world_modern_cities");
    assert.equal(getBackgroundCategory("studio_night").id, "studio_indoor");
  });
});
