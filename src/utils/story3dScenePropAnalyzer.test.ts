import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeProjectSceneProps,
  analyzeSceneStoryProps,
  applyAutoPropsToScene,
  buildScenePropAnalysisRequestBody,
  mergeAiScenePropSuggestions,
} from "./story3dScenePropAnalyzer.ts";
import { createDefaultStory3DProject, type Story3DScene } from "./story3dState.ts";

function makeBaseScene(overrides: Partial<Story3DScene> = {}): Story3DScene {
  const project = createDefaultStory3DProject();
  const base = project.scenes[0];
  return {
    ...base,
    id: overrides.id ?? "scene-test-1",
    titleKm: overrides.titleKm ?? "ឈុតសាកល្បង",
    subtitleText: overrides.subtitleText ?? "",
    backgroundId: overrides.backgroundId ?? "studio_night",
    actors: overrides.actors ?? [
      {
        ...base.actors[0],
        id: "actor-1",
        x: 0,
        z: 0,
        action: "talk",
      },
    ],
    props: overrides.props ?? [],
    weather: overrides.weather ?? {
      rainEnabled: false,
      petalsEnabled: false,
      firefliesEnabled: false,
      intensity: 0.8,
      wind: 0.25,
    },
    ...overrides,
  };
}

test("analyzeSceneStoryProps detects missing props across Khmer cooking, dining, coffee, market, and mango scenes", () => {
  const cookingScene = makeBaseScene({
    titleKm: "ចម្អិនសម្លនៅផ្ទះបាយ",
    subtitleText: "ម្តាយកំពុងធ្វើម្ហូប និងដាំបាយក្ដៅៗ ផ្សែងចង្ក្រានហុយឡើង",
    backgroundId: "studio_night",
  });
  const cookRes = analyzeSceneStoryProps(cookingScene, 0);
  const cookTypes = new Set(cookRes.recommendations.map((r) => r.propType));
  assert.ok(cookTypes.has("kitchen_clay_stove"));
  assert.ok(cookTypes.has("kitchen_pot_steam"));
  assert.ok(cookRes.missingCount > 0);
  assert.ok(cookRes.requiredMissingCount >= 2);
  assert.equal(cookRes.sourceMode, "local");

  const diningScene = makeBaseScene({
    titleKm: "ញ៉ាំបាយជុំគ្រួសារ",
    subtitleText: "តោះមកញ៉ាំបាយជុំគ្នានៅតុបាយមានបាយស និងសម្លកកូរ",
  });
  const dineRes = analyzeSceneStoryProps(diningScene, 1);
  const dineTypes = new Set(dineRes.recommendations.map((r) => r.propType));
  assert.ok(dineTypes.has("dining_set_wood_khmer"));
  assert.ok(dineTypes.has("meal_steamed_rice"));
  assert.ok(dineTypes.has("meal_somlor_korkor"));

  const coffeeScene = makeBaseScene({
    titleKm: "ជួបគ្នានៅហាងកាហ្វេ",
    subtitleText: "ពួកយើងណាត់ជួបផឹកកាហ្វេជជែកគ្នាលេង",
  });
  const coffeeRes = analyzeSceneStoryProps(coffeeScene, 2);
  const coffeeTypes = new Set(coffeeRes.recommendations.map((r) => r.propType));
  assert.ok(coffeeTypes.has("shop_cafe"));
  assert.ok(coffeeTypes.has("dining_set_cafe_bistro"));
  assert.ok(coffeeTypes.has("drink_iced_coffee"));

  const marketMangoScene = makeBaseScene({
    titleKm: "ផ្សារភូមិ",
    subtitleText: "ទៅផ្សារទិញផ្លែស្វាយទុំ និងលក់ដូរ",
  });
  const marketRes = analyzeSceneStoryProps(marketMangoScene, 3);
  const marketTypes = new Set(marketRes.recommendations.map((r) => r.propType));
  assert.ok(marketTypes.has("shop_khmer_stall"));
  assert.ok(marketTypes.has("fruit_mango"));
});

test("analyzeSceneStoryProps distinguishes in_background, present_prop, and missing statuses", () => {
  const villageScene = makeBaseScene({
    titleKm: "មុខផ្ទះឈើខ្មែរ",
    subtitleText: "តួអង្គជជែកគ្នានៅផ្ទះឈើខ្មែរ និងក្រោមដើមស្វាយ",
    backgroundId: "khmer_village",
    props: [
      {
        id: "existing-mango",
        propType: "fruit_mango",
        x: -3.5,
        z: -2.0,
        rotationDeg: 0,
        scale: 1,
      },
    ],
  });

  const res = analyzeSceneStoryProps(villageScene, 0);
  const byType = new Map(res.recommendations.map((r) => [r.propType, r]));

  assert.equal(byType.get("house_khmer_stilt")?.status, "in_background");
  assert.equal(byType.get("fruit_mango")?.status, "present_prop");
  assert.equal(byType.get("kitchen_water_jar")?.status, "missing");

  assert.ok(res.inBackgroundCount >= 1);
  assert.ok(res.presentPropCount >= 1);
  assert.equal(
    res.missingCount,
    res.recommendations.filter((r) => r.status === "missing").length
  );
  // Missing items sort ahead of in_background and present_prop
  const statuses = res.recommendations.map((r) => r.status);
  const firstBgIdx = statuses.indexOf("in_background");
  const firstPresentIdx = statuses.indexOf("present_prop");
  const lastMissingIdx = statuses.lastIndexOf("missing");
  if (lastMissingIdx !== -1 && firstBgIdx !== -1) {
    assert.ok(lastMissingIdx < firstBgIdx);
  }
  if (firstBgIdx !== -1 && firstPresentIdx !== -1) {
    assert.ok(firstBgIdx < firstPresentIdx);
  }
});

test("analyzeSceneStoryProps infers atmosphere props from weather flags", () => {
  const weatherScene = makeBaseScene({
    titleKm: "ឈុតរដូវវស្សា",
    subtitleText: "ឈរស្ងៀមៗមើលទេសភាព",
    backgroundId: "studio_night",
    weather: {
      rainEnabled: true,
      petalsEnabled: true,
      firefliesEnabled: true,
      intensity: 0.7,
      wind: 0.3,
    },
  });

  const res = analyzeSceneStoryProps(weatherScene, 0);
  const types = new Set(res.recommendations.map((r) => r.propType));
  assert.ok(types.has("house_khmer_stilt"));
  assert.ok(types.has("tree_sakura"));
  assert.ok(types.has("plant_lantern"));
});

test("mergeAiScenePropSuggestions accepts valid prop types, rejects invented ones, and updates statuses", () => {
  const scene = makeBaseScene({
    titleKm: "ពិធីផឹកតែ",
    subtitleText: "អង្គុយជជែកគ្នានាពេលល្ងាច",
    backgroundId: "studio_night",
    props: [
      {
        id: "placed-tea",
        propType: "drink_hot_tea",
        x: 0.5,
        z: -1.0,
        rotationDeg: 0,
        scale: 1,
      },
    ],
  });

  const localResult = analyzeSceneStoryProps(scene, 0);
  const merged = mergeAiScenePropSuggestions(scene, 0, localResult, {
    summaryKm: "AI រកឃើញថាកំពុងរៀបចំពិធីផឹកតែ",
    detectedThemesKm: ["ពិធីផឹកតែ"],
    suggestions: [
      {
        propType: "kitchen_teapot_set",
        priority: "required",
        reasonKm: "ត្រូវការប៉ាន់តែសម្រាប់ចាក់តែ",
        evidenceText: "ពិធីផឹកតែ",
      },
      {
        propType: "drink_hot_tea",
        priority: "recommended",
        reasonKm: "មានតែក្ដៅរួចហើយ",
      },
      {
        propType: "nonexistent_magic_dragon_statue",
        priority: "required",
        reasonKm: "វត្ថុមិនពិត",
      },
    ],
  });

  assert.equal(merged.sourceMode, "ai_hybrid");
  assert.equal(merged.summaryKm, "AI រកឃើញថាកំពុងរៀបចំពិធីផឹកតែ");
  assert.ok(merged.detectedThemesKm.includes("ពិធីផឹកតែ"));

  const byType = new Map(merged.recommendations.map((r) => [r.propType, r]));
  assert.equal(byType.get("kitchen_teapot_set")?.status, "missing");
  assert.equal(byType.get("kitchen_teapot_set")?.source, "ai");
  assert.equal(byType.get("drink_hot_tea")?.status, "present_prop");
  assert.equal(byType.has("nonexistent_magic_dragon_statue" as never), false);
});

test("analyzeProjectSceneProps aggregates missing counts across scenes", () => {
  const project = createDefaultStory3DProject();
  const s0 = makeBaseScene({
    id: "s0",
    titleKm: "ផ្សារ",
    subtitleText: "ទិញបន្លែនៅផ្សារ",
    backgroundId: "studio_night",
    props: [],
  });
  const s1 = makeBaseScene({
    id: "s1",
    titleKm: "ស្ងាត់",
    subtitleText: "សួស្ដី",
    backgroundId: "studio_night",
    props: [],
  });
  const s2 = makeBaseScene({
    id: "s2",
    titleKm: "កាហ្វេ",
    subtitleText: "ផឹកកាហ្វេជាមួយមិត្ត",
    backgroundId: "studio_night",
    props: [],
  });

  project.scenes = [s0, s1, s2];
  const agg = analyzeProjectSceneProps(project);

  assert.equal(agg.scenes.length, 3);
  assert.equal(
    agg.totalMissingCount,
    agg.scenes.reduce((sum, s) => sum + s.missingCount, 0)
  );
  assert.equal(
    agg.totalRequiredMissingCount,
    agg.scenes.reduce((sum, s) => sum + s.requiredMissingCount, 0)
  );
  assert.equal(
    agg.scenesWithMissingCount,
    agg.scenes.filter((s) => s.missingCount > 0).length
  );
  assert.ok(agg.scenesWithMissingCount >= 2);
});

test("applyAutoPropsToScene adds missing props without duplicating existing types, keeps existing props intact, and avoids actors", () => {
  const existing = {
    id: "keep-me",
    propType: "dining_set_wood_khmer" as const,
    x: 0.2,
    z: -1.6,
    rotationDeg: 15,
    scale: 1.05,
  };
  const scene = makeBaseScene({
    actors: [
      {
        ...createDefaultStory3DProject().scenes[0].actors[0],
        id: "a1",
        x: 0,
        z: 0,
        action: "talk",
      },
      {
        ...createDefaultStory3DProject().scenes[0].actors[0],
        id: "a2",
        x: -1.2,
        z: 0.6,
        action: "idle",
      },
    ],
    props: [existing],
  });

  const { nextScene, addedProps, skippedTypes } = applyAutoPropsToScene(scene, [
    "dining_set_wood_khmer", // already exists -> should skip
    "meal_steamed_rice",
    "drink_pure_water",
    "meal_steamed_rice", // duplicate in input -> should add only once
    "fruit_mango",
    "invalid_prop_xyz" as never, // invalid -> ignored
  ]);

  assert.deepEqual(skippedTypes, ["dining_set_wood_khmer"]);
  assert.equal(addedProps.length, 3);
  assert.deepEqual(
    addedProps.map((p) => p.propType).sort(),
    ["drink_pure_water", "fruit_mango", "meal_steamed_rice"]
  );
  // Existing prop remains untouched at index 0
  assert.deepEqual(nextScene.props?.[0], existing);
  assert.equal(nextScene.props?.length, 4);

  // Small meal/drink items cluster reasonably near the dining table while staying clear of actors
  for (const prop of addedProps) {
    assert.ok(Number.isFinite(prop.x) && Number.isFinite(prop.z));
    for (const actor of scene.actors) {
      assert.ok(
        Math.hypot(prop.x - actor.x, prop.z - actor.z) >= 0.85,
        `Prop ${prop.propType} (${prop.x},${prop.z}) placed too close to actor (${actor.x},${actor.z})`
      );
    }
  }

  const rice = addedProps.find((p) => p.propType === "meal_steamed_rice");
  assert.ok(rice);
  assert.ok(
    Math.hypot(rice.x - existing.x, rice.z - existing.z) < 2.2,
    "Meal item should cluster near existing dining table"
  );

  // When all requested types already exist, returns original scene reference
  const noop = applyAutoPropsToScene(nextScene, ["dining_set_wood_khmer", "fruit_mango"]);
  assert.equal(noop.addedProps.length, 0);
  assert.equal(noop.nextScene, nextScene);
});

test("buildScenePropAnalysisRequestBody produces a bounded valid payload", () => {
  const scene = makeBaseScene({
    titleKm: "ឈុតទី១",
    subtitleText: "សាកល្បងវិភាគ",
    backgroundId: "khmer_village",
    props: [
      { id: "p1", propType: "fruit_mango", x: 1, z: -2, rotationDeg: 0, scale: 1 },
      { id: "p2", propType: "fruit_mango", x: 2, z: -2, rotationDeg: 0, scale: 1 },
    ],
  });

  const body = buildScenePropAnalysisRequestBody(scene, 0, "រឿងព្រេងខ្មែរ");
  assert.equal(body.projectTitleKm, "រឿងព្រេងខ្មែរ");
  assert.equal(body.sceneIndex, 0);
  assert.equal(body.backgroundId, "khmer_village");
  assert.deepEqual(body.existingPropTypes, ["fruit_mango"]);
  assert.ok(body.backgroundIncludedPropTypes.includes("house_khmer_stilt"));
  assert.equal(body.actors.length, scene.actors.length);
});

test("analyzeSceneStoryProps detects newly added roads, bridges, gates, trees, and extended warehouse props", () => {
  const newScene = makeBaseScene({
    titleKm: "ស្ពានឫស្សី និងដើមពោធិ៍",
    subtitleText:
      "ដើរតាមផ្លូវក្ដារឈើ ឆ្លងស្ពានឫស្សីខ្មែរ ទៅដល់ខ្លោងទ្វារទំនើបរំកិល ក្រោមដើមពោធិ៍ និងដើមចំប៉ី",
    backgroundId: "studio_night",
  });
  const res = analyzeSceneStoryProps(newScene, 0);
  const types = new Set(res.recommendations.map((r) => r.propType));
  assert.ok(types.has("road_boardwalk"));
  assert.ok(types.has("bridge_bamboo"));
  assert.ok(types.has("gate_modern_slide"));
  assert.ok(types.has("tree_bodhi"));
  assert.ok(types.has("tree_champa"));

  const extScene = makeBaseScene({
    titleKm: "ទិញទូរស័ព្ទ និងបន្លែ",
    subtitleText: "ចូលហាងទូរស័ព្ទ រួចទិញមង្ឃុត ការ៉ុត និងមឹកស្រស់",
    backgroundId: "studio_night",
  });
  const extRes = analyzeSceneStoryProps(extScene, 1);
  const extTypes = new Set(extRes.recommendations.map((r) => r.propType));
  assert.ok(extTypes.has("shop_electronics"));
  assert.ok(extTypes.has("fruit_mangosteen"));
  assert.ok(extTypes.has("veg_carrot"));
  assert.ok(extTypes.has("meat_squid"));
});

test("auto-capturing & placing all missing props across the default project leaves zero missing props and avoids stacking", () => {
  const project = createDefaultStory3DProject();
  const analysis = analyzeProjectSceneProps(project);
  assert.ok(analysis.totalMissingCount >= 10, "Expected default project to detect missing props");

  let totalAdded = 0;
  for (let i = 0; i < project.scenes.length; i += 1) {
    const sc = project.scenes[i];
    const missingTypes = analysis.scenes[i].recommendations
      .filter((r) => r.status === "missing")
      .map((r) => r.propType);
    const { nextScene, addedProps } = applyAutoPropsToScene(sc, missingTypes);
    assert.equal(addedProps.length, missingTypes.length);
    totalAdded += addedProps.length;

    // Verify no two auto-placed props share the exact same fallback coordinate
    const placed = nextScene.props ?? [];
    for (let a = 0; a < placed.length; a += 1) {
      for (let b = a + 1; b < placed.length; b += 1) {
        const dist = Math.hypot(placed[a].x - placed[b].x, placed[a].z - placed[b].z);
        assert.ok(
          dist >= 0.45,
          `Scene ${sc.id}: props ${placed[a].propType} and ${placed[b].propType} stacked too closely (${dist.toFixed(2)}m)`
        );
      }
    }

    // Re-analyzing the updated scene should report 0 missing props
    const after = analyzeSceneStoryProps(nextScene, i);
    assert.equal(after.missingCount, 0, `Expected 0 missing props after auto-place in ${sc.id}`);
  }
  assert.equal(totalAdded, analysis.totalMissingCount);
});


