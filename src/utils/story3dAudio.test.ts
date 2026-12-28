import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_SCENE_AUDIO,
  STORY3D_BGM_LIBRARY,
  STORY3D_BGM_TRACK_IDS,
  computeBgmGainEnvelope,
  normalizeSceneAudio,
} from "./story3dAudio.ts";
import {
  createDefaultStory3DProject,
  parseStory3DProject,
  serializeStory3DProject,
} from "./story3dState.ts";

describe("story3dAudio", () => {
  it("defines 9 built-in library tracks (including traditional Khmer Romvong, Saravan, Mahaori) with valid frequencies and metadata", () => {
    assert.equal(STORY3D_BGM_TRACK_IDS.length, 9);
    for (const id of STORY3D_BGM_TRACK_IDS) {
      const meta = STORY3D_BGM_LIBRARY[id];
      assert.equal(meta.id, id);
      assert.ok(meta.titleKm.length > 0);
      if (id !== "none") {
        assert.ok(meta.bpm > 0);
        assert.ok(meta.scaleHz.length >= 5);
        assert.ok(meta.bassHz.length >= 2);
      }
    }
  });

  it("normalizes and clamps out-of-range mix values safely", () => {
    const def = normalizeSceneAudio(null);
    assert.equal(def.trackId, DEFAULT_SCENE_AUDIO.trackId);

    const clamped = normalizeSceneAudio({
      trackId: "unknown_id" as never,
      volume: 4.5,
      ambienceVolume: -1,
      fadeInSec: 99,
      fadeOutSec: -2,
      muted: true,
    });
    assert.equal(clamped.trackId, "none");
    assert.equal(clamped.volume, 1);
    assert.equal(clamped.ambienceVolume, 0);
    assert.equal(clamped.fadeInSec, 2.5);
    assert.equal(clamped.fadeOutSec, 0);
    assert.equal(clamped.muted, true);
  });

  it("computes smooth fade-in, sustain, fade-out, and mute BGM gain envelopes", () => {
    const audio = {
      trackId: "lotus_calm" as const,
      volume: 0.8,
      ambienceVolume: 0.3,
      fadeInSec: 1,
      fadeOutSec: 1,
      muted: false,
    };
    assert.equal(computeBgmGainEnvelope(0, 6, audio), 0);
    assert.ok(Math.abs(computeBgmGainEnvelope(0.5, 6, audio) - 0.4) < 1e-6);
    assert.ok(Math.abs(computeBgmGainEnvelope(3.0, 6, audio) - 0.8) < 1e-6);
    assert.ok(Math.abs(computeBgmGainEnvelope(5.5, 6, audio) - 0.4) < 1e-6);
    assert.equal(computeBgmGainEnvelope(6.0, 6, audio), 0);

    assert.equal(computeBgmGainEnvelope(3, 6, { ...audio, muted: true }), 0);
    assert.equal(computeBgmGainEnvelope(3, 6, { ...audio, trackId: "none" }), 0);
  });

  it("persists per-scene BGM mix settings across project JSON round-trip", () => {
    const proj = createDefaultStory3DProject();
    proj.scenes[1].bgm = {
      trackId: "lotus_calm",
      volume: 0.72,
      ambienceVolume: 0.45,
      fadeInSec: 0.8,
      fadeOutSec: 1.2,
      muted: false,
    };
    const parsed = parseStory3DProject(serializeStory3DProject(proj));
    assert.ok(parsed);
    assert.deepEqual(parsed.scenes[1].bgm, proj.scenes[1].bgm);
  });
});
