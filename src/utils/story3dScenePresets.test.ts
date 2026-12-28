import test from "node:test";
import assert from "node:assert/strict";
import {
  STORY3D_CUSTOM_PRESET_FORMAT,
  STORY3D_CUSTOM_PRESETS_STORAGE_KEY,
  applyCustomScenePresetToScene,
  buildCustomPresetFilename,
  buildCustomScenePreset,
  deleteCustomScenePreset,
  exportCustomScenePresetJson,
  loadCustomScenePresets,
  saveCustomScenePreset,
  type StorageLike,
} from "./story3dScenePresets.ts";
import { createDefaultStory3DProject } from "./story3dState.ts";
import { createStory3DSceneProp } from "./story3dSceneProps.ts";

function createMemoryStorage(): StorageLike & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
  };
}

test("saves, loads, applies, exports, and deletes custom JSON scene presets in localStorage", () => {
  const storage = createMemoryStorage();
  const project = createDefaultStory3DProject();
  const scene = project.scenes[0];
  const house = createStory3DSceneProp("house_khmer_roong_doeung", []);
  house.x = 2.4;
  house.z = -1.2;
  house.rotationDeg = 35;
  scene.props = [house];

  const firstActor = scene.actors[0];
  const liveTransforms = {
    [firstActor.id]: { x: 1.75, z: -0.65, facingYaw: 1.25 },
  };

  const preset = buildCustomScenePreset(scene, "Village Courtyard", liveTransforms, "2026-12-26T03:35:00.000Z");
  assert.equal(preset.format, STORY3D_CUSTOM_PRESET_FORMAT);
  assert.equal(preset.name, "Village Courtyard");
  assert.equal(preset.actors[0].x, 1.75);
  assert.equal(preset.actors[0].z, -0.65);
  assert.equal(preset.actors[0].facingYaw, 1.25);
  assert.equal(preset.props.length, 1);
  assert.equal(preset.props[0].propType, "house_khmer_roong_doeung");

  // Mutating original scene after snapshot does not mutate preset
  scene.props[0].x = 99;
  scene.actors[0].x = -99;
  assert.equal(preset.props[0].x, 2.4);
  assert.equal(preset.actors[0].x, 1.75);

  const saved = saveCustomScenePreset(preset, storage);
  assert.equal(saved.ok, true);
  assert.ok(storage.store.has(STORY3D_CUSTOM_PRESETS_STORAGE_KEY));

  const loaded = loadCustomScenePresets(storage);
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].name, "Village Courtyard");
  assert.equal(loaded[0].actors[0].x, 1.75);
  assert.equal(loaded[0].props[0].rotationDeg, 35);

  const applied = applyCustomScenePresetToScene(scene, loaded[0]);
  assert.equal(applied.actors[0].x, 1.75);
  assert.equal(applied.actors[0].z, -0.65);
  assert.equal(applied.props?.[0].x, 2.4);
  assert.equal(applied.titleKm, scene.titleKm);

  const jsonText = exportCustomScenePresetJson(loaded[0]);
  const parsed = JSON.parse(jsonText);
  assert.equal(parsed.format, STORY3D_CUSTOM_PRESET_FORMAT);
  assert.equal(parsed.actors[0].x, 1.75);

  assert.equal(buildCustomPresetFilename("My: Scene/1"), "My-Scene1.preset.json");

  const afterDelete = deleteCustomScenePreset(preset.id, storage);
  assert.equal(afterDelete.length, 0);
  assert.equal(loadCustomScenePresets(storage).length, 0);
});

test("loadCustomScenePresets safely ignores malformed JSON and replaces duplicate names", () => {
  const storage = createMemoryStorage();
  storage.setItem(STORY3D_CUSTOM_PRESETS_STORAGE_KEY, "{not-valid-json");
  assert.deepEqual(loadCustomScenePresets(storage), []);

  const project = createDefaultStory3DProject();
  const scene = project.scenes[0];
  const p1 = buildCustomScenePreset(scene, "Main Setup", undefined, "2026-12-26T03:00:00.000Z");
  const p2 = buildCustomScenePreset(
    { ...scene, backgroundId: "lotus_pond" },
    "Main Setup",
    undefined,
    "2026-12-26T03:10:00.000Z"
  );
  saveCustomScenePreset(p1, storage);
  const res = saveCustomScenePreset(p2, storage);
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.presets.length, 1);
    assert.equal(res.presets[0].backgroundId, "lotus_pond");
  }
});
