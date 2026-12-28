import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  STORY3D_JSON_FORMAT,
  STORY3D_MAX_IMPORT_BYTES,
  buildStory3DExportFilename,
  exportStory3DProjectEnvelope,
  formatJsonByteSize,
  mergeImportedScenes,
  validateAndParseStory3DImport,
} from "./story3dProjectIO.ts";
import {
  createDefaultStory3DProject,
  createStory3DFromTemplate,
  parseStory3DProject,
  serializeStory3DProject,
} from "./story3dState.ts";

describe("story3dProjectIO", () => {
  it("builds safe export filenames for project and single scene scopes", () => {
    assert.equal(
      buildStory3DExportFilename('រឿងខ្លី: ភូមិ/ខ្មែរ? "2026"'),
      "រឿងខ្លី-ភូមិខ្មែរ-2026.story3d.json"
    );
    assert.equal(
      buildStory3DExportFilename("   ", "project"),
      "story-3d.story3d.json"
    );
    assert.equal(
      buildStory3DExportFilename("Angkor Tale", "scene", 2),
      "Angkor-Tale-scene-3.story3d.json"
    );
  });

  it("formats byte sizes readably", () => {
    assert.equal(formatJsonByteSize(512), "512 B");
    assert.equal(formatJsonByteSize(2048), "2.0 KB");
    assert.equal(formatJsonByteSize(2 * 1024 * 1024), "2.00 MB");
  });

  it("exports a backward-compatible full project envelope and round-trips rich fields", () => {
    const base = createStory3DFromTemplate("wildlife_dawn_drink");
    const enriched = {
      ...base,
      lockConsistency: false,
      scenes: base.scenes.map((sc, idx) =>
        idx === 0
          ? {
              ...sc,
              dialogueVoiceId: "khmer_young_woman",
              dialogueVolume: 0.85,
              autoDuckBgm: false,
              useEmotionLighting: true,
              useEmotionLocationPrompt: true,
            }
          : sc
      ),
    };

    const json = exportStory3DProjectEnvelope(enriched);
    const rawParsed = JSON.parse(json);
    assert.equal(rawParsed.format, STORY3D_JSON_FORMAT);
    assert.equal(rawParsed.scope, "project");
    assert.equal(rawParsed.sceneCount, enriched.scenes.length);

    // Compatible with legacy parser
    const legacy = parseStory3DProject(json);
    assert.ok(legacy);
    assert.equal(legacy.scenes.length, enriched.scenes.length);

    // Rich validated import
    const result = validateAndParseStory3DImport(json);
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.warnings.length, 0);
    assert.equal(result.summary.isNativeEnvelope, true);
    assert.equal(result.summary.hasDof, true);
    assert.equal(result.summary.hasBgm, true);
    assert.equal(result.project.lockConsistency, false);
    assert.equal(result.project.scenes[0].dialogueVoiceId, "khmer_young_woman");
    assert.equal(result.project.scenes[0].dialogueVolume, 0.85);
    assert.equal(result.project.scenes[0].autoDuckBgm, false);
    assert.deepEqual(result.project.scenes[0].dof, enriched.scenes[0].dof);
    assert.deepEqual(
      result.project.scenes[0].orbitSettings,
      enriched.scenes[0].orbitSettings
    );
  });

  it("exports a single active scene envelope accurately", () => {
    const project = createDefaultStory3DProject();
    const json = exportStory3DProjectEnvelope(project, {
      scope: "scene",
      sceneIndex: 1,
    });
    const result = validateAndParseStory3DImport(json);
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.summary.sceneCount, 1);
    assert.equal(result.project.scenes[0].id, project.scenes[1].id);
    assert.ok(result.project.titleKm.includes(project.scenes[1].titleKm));
  });

  it("accepts legacy raw serializeStory3DProject JSON without format field", () => {
    const project = createDefaultStory3DProject();
    const raw = serializeStory3DProject(project);
    const result = validateAndParseStory3DImport(raw);
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.summary.isNativeEnvelope, false);
    assert.equal(result.summary.sceneCount, project.scenes.length);
  });

  it("rejects invalid, unrelated, unsupported version, and oversized JSON inputs", () => {
    assert.equal(validateAndParseStory3DImport("").ok, false);
    assert.equal(validateAndParseStory3DImport("not-json").ok, false);
    assert.equal(validateAndParseStory3DImport("[]").ok, false);
    assert.equal(
      validateAndParseStory3DImport(JSON.stringify({ format: "other-app", scenes: [] })).ok,
      false
    );
    assert.equal(
      validateAndParseStory3DImport(JSON.stringify({ version: 99, scenes: [{ titleKm: "x" }] })).ok,
      false
    );
    assert.equal(
      validateAndParseStory3DImport(JSON.stringify({ scenes: [] })).ok,
      false
    );
    assert.equal(
      validateAndParseStory3DImport(JSON.stringify({ scenes: [{}] })).ok,
      false
    );
    const huge = "x".repeat(STORY3D_MAX_IMPORT_BYTES + 10);
    assert.equal(validateAndParseStory3DImport(huge).ok, false);
  });

  it("collects warnings when skipping unknown characters or falling back fields", () => {
    const raw = JSON.stringify({
      titleKm: "សាកល្បង",
      scenes: [
        {
          id: "s1",
          titleKm: "ឈុត 1",
          backgroundId: "unknown_bg",
          cameraPreset: "unknown_cam",
          actors: [
            { id: "a1", characterId: "apsara", x: 0, z: 0 },
            { id: "a2", characterId: "does_not_exist", x: 1, z: 0 },
          ],
        },
        { bad: true },
      ],
    });
    const result = validateAndParseStory3DImport(raw);
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.project.scenes.length, 1);
    assert.equal(result.project.scenes[0].actors.length, 1);
    assert.equal(result.project.scenes[0].backgroundId, "angkor_courtyard");
    assert.equal(result.project.scenes[0].cameraPreset, "wide");
    assert.equal(result.warnings.length, 4);
  });

  it("merges imported scenes cleanly in replace and collision-free append modes", () => {
    const current = createDefaultStory3DProject();
    const incoming = createDefaultStory3DProject();

    const replaced = mergeImportedScenes(current, incoming, "replace");
    assert.equal(replaced.insertedSceneIndex, 0);
    assert.equal(replaced.project.scenes.length, incoming.scenes.length);

    const appended = mergeImportedScenes(current, incoming, "append");
    assert.equal(appended.insertedSceneIndex, current.scenes.length);
    assert.equal(
      appended.project.scenes.length,
      current.scenes.length + incoming.scenes.length
    );

    const sceneIds = new Set(appended.project.scenes.map((s) => s.id));
    assert.equal(sceneIds.size, appended.project.scenes.length);

    const allActorIds = appended.project.scenes.flatMap((s) =>
      s.actors.map((a) => a.id)
    );
    assert.equal(new Set(allActorIds).size, allActorIds.length);
  });
});
