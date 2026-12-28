import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  BUILT_IN_BACKGROUND_TRACK_IDS,
  CUSTOM_BACKGROUND_TRACK_ID,
  DEFAULT_BACKGROUND_AUDIO_SETTINGS,
  cycleBackgroundLoopMode,
  formatTrackTime,
  normalizeBackgroundAudioSettings,
  resolveSteppedTrackId,
  resolveTrackCycleDurationSec,
  resolveTrackEndAction,
} from "./backgroundAudio.ts";

describe("backgroundAudio", () => {
  it("lists all built-in playable tracks excluding none", () => {
    assert.equal(BUILT_IN_BACKGROUND_TRACK_IDS.length, 5);
    assert.ok(!BUILT_IN_BACKGROUND_TRACK_IDS.includes("none" as never));
  });

  it("normalizes and clamps invalid settings safely", () => {
    assert.deepEqual(
      normalizeBackgroundAudioSettings(null),
      DEFAULT_BACKGROUND_AUDIO_SETTINGS
    );
    const clamped = normalizeBackgroundAudioSettings({
      trackId: "bad_track" as never,
      volume: 2.5,
      muted: true,
      loopMode: "forever" as never,
    });
    assert.equal(clamped.trackId, DEFAULT_BACKGROUND_AUDIO_SETTINGS.trackId);
    assert.equal(clamped.volume, 1);
    assert.equal(clamped.muted, true);
    assert.equal(clamped.loopMode, "one");
  });

  it("cycles loop modes in order one -> all -> off -> one", () => {
    assert.equal(cycleBackgroundLoopMode("one"), "all");
    assert.equal(cycleBackgroundLoopMode("all"), "off");
    assert.equal(cycleBackgroundLoopMode("off"), "one");
  });

  it("steps through built-in and custom tracks with wraparound", () => {
    const first = BUILT_IN_BACKGROUND_TRACK_IDS[0];
    const last = BUILT_IN_BACKGROUND_TRACK_IDS[BUILT_IN_BACKGROUND_TRACK_IDS.length - 1];
    assert.equal(resolveSteppedTrackId(last, 1, false), first);
    assert.equal(resolveSteppedTrackId(first, -1, false), last);
    assert.equal(resolveSteppedTrackId(last, 1, true), CUSTOM_BACKGROUND_TRACK_ID);
    assert.equal(resolveSteppedTrackId(CUSTOM_BACKGROUND_TRACK_ID, 1, true), first);
    assert.equal(resolveSteppedTrackId(first, -1, true), CUSTOM_BACKGROUND_TRACK_ID);
  });

  it("resolves track end actions accurately for off, one, and all loop modes", () => {
    assert.deepEqual(resolveTrackEndAction("lotus_calm", "off", false), {
      action: "stop",
    });
    assert.deepEqual(resolveTrackEndAction("lotus_calm", "one", false), {
      action: "restart",
    });
    assert.deepEqual(resolveTrackEndAction("lotus_calm", "all", false), {
      action: "switch",
      trackId: "village_breeze",
    });
    assert.deepEqual(resolveTrackEndAction("hero_drums", "all", true), {
      action: "switch",
      trackId: CUSTOM_BACKGROUND_TRACK_ID,
    });
  });

  it("computes positive cycle durations and formats mm:ss timestamps", () => {
    for (const id of BUILT_IN_BACKGROUND_TRACK_IDS) {
      const dur = resolveTrackCycleDurationSec(id);
      assert.ok(dur >= 8 && dur <= 60);
    }
    assert.equal(formatTrackTime(0), "0:00");
    assert.equal(formatTrackTime(7), "0:07");
    assert.equal(formatTrackTime(75.9), "1:15");
    assert.equal(formatTrackTime(-5), "0:00");
  });
});
