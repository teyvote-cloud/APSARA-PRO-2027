import test from "node:test";
import assert from "node:assert/strict";
import type { DramaCue } from "../types/drama.ts";
import {
  buildKineticChunks,
  computeSpeechEnvelopeFromPcm,
  findActiveCueAtTime,
  resolveActiveKineticFrame,
  resolveCueSpeechWindow,
} from "./kineticCaptions.ts";

function makeCue(overrides: Partial<DramaCue> = {}): DramaCue {
  return {
    id: "c1",
    startSec: 1.0,
    endSec: 3.0,
    speakerId: "S1",
    speakerName: "Speaker",
    chineseText: "你好世界朋友我们走",
    khmerText: "សួស្តី បងប្អូន ទាំងអស់គ្នា ថ្ងៃនេះ សប្បាយ ណាស់",
    voiceId: "km-KH-PisethNeural",
    emotion: "natural",
    breathLevel: "natural",
    preset: "storyteller",
    fitToCue: true,
    ...overrides,
  };
}

test("resolveCueSpeechWindow matches live audio and MP4 export playback duration exactly", () => {
  // No dub audio -> exact box window
  const rawCue = makeCue();
  const rawWin = resolveCueSpeechWindow(rawCue);
  assert.equal(rawWin.usesDubAudio, false);
  assert.equal(rawWin.startSec, 1.0);
  assert.equal(rawWin.endSec, 3.0);
  assert.equal(rawWin.durationSec, 2.0);
  assert.equal(rawWin.rate, 1.0);

  // Shorter dub audio with fitToCue=true -> slowed to 0.92x clamp
  const shortCue = makeCue({ dubAudioUrl: "data:audio/mpeg;base64,SUQz", dubDurationSec: 1.0 });
  const shortWin = resolveCueSpeechWindow(shortCue);
  assert.equal(shortWin.usesDubAudio, true);
  assert.equal(shortWin.rate, 0.92);
  assert.ok(Math.abs(shortWin.durationSec - 1.0 / 0.92) < 1e-6);
  assert.ok(Math.abs(shortWin.endSec - (1.0 + 1.0 / 0.92)) < 1e-6);

  // Longer dub audio with fitToCue=true -> sped up to 1.42x clamp, extends past box end!
  const longCue = makeCue({ dubAudioUrl: "data:audio/mpeg;base64,SUQz", dubDurationSec: 3.2 });
  const longWin = resolveCueSpeechWindow(longCue);
  assert.equal(longWin.rate, 1.42);
  assert.ok(Math.abs(longWin.durationSec - 3.2 / 1.42) < 1e-6);
  assert.ok(longWin.endSec > 3.0);

  // preserveSteadyPace locks rate to 1.0 so subtitle matches full un-sped voice duration
  const steadyWin = resolveCueSpeechWindow(longCue, { preserveSteadyPace: true });
  assert.equal(steadyWin.rate, 1.0);
  assert.equal(steadyWin.durationSec, 3.2);
  assert.equal(steadyWin.endSec, 4.2);

  // windowOverride from silence-trimmed AudioBuffer in MP4 export takes priority
  const ovWin = resolveCueSpeechWindow(longCue, {
    windowOverride: { startSec: 1.0, endSec: 2.85 },
  });
  assert.equal(ovWin.startSec, 1.0);
  assert.equal(ovWin.endSec, 2.85);
  assert.ok(Math.abs(ovWin.durationSec - 1.85) < 1e-6);
});

test("findActiveCueAtTime keeps text visible strictly for played dub audio duration", () => {
  const shortCue = makeCue({
    id: "short",
    startSec: 1.0,
    endSec: 4.0,
    dubAudioUrl: "data:audio/mpeg;base64,SUQz",
    dubDurationSec: 1.1, // at 0.92x -> played 1.1956s -> ends ~2.1956s
    fitToCue: true,
  });
  assert.equal(findActiveCueAtTime([shortCue], 2.1)?.id, "short");
  // After audio ends (~2.20s), text hides instead of lingering until box end (4.0s)
  assert.equal(findActiveCueAtTime([shortCue], 2.6), null);

  const longCue = makeCue({
    id: "long",
    startSec: 1.0,
    endSec: 2.0,
    dubAudioUrl: "data:audio/mpeg;base64,SUQz",
    dubDurationSec: 3.0, // steady pace -> ends 4.0s
    fitToCue: true,
  });
  assert.equal(findActiveCueAtTime([longCue], 3.5, { preserveSteadyPace: true })?.id, "long");
  assert.equal(findActiveCueAtTime([longCue], 4.1, { preserveSteadyPace: true }), null);

  // Overlap: later-starting cue immediately takes over when its voice begins
  const nextCue = makeCue({
    id: "next",
    startSec: 3.2,
    endSec: 4.5,
  });
  assert.equal(findActiveCueAtTime([longCue, nextCue], 3.3, { preserveSteadyPace: true })?.id, "next");
});

test("resolveActiveKineticFrame tracks full exact dub audio span without Chinese peak drift", () => {
  const cue = makeCue({
    dubAudioBase64: "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA",
    dubDurationSec: 4.0,
    fitToCue: true,
  });
  const fakeChinesePeaks = Array.from({ length: 200 }, (_, i) => (i < 15 ? 1.0 : 0.01));

  // At preserveSteadyPace=true, window is [1.0, 5.0] (4.0s)
  const mid = resolveActiveKineticFrame(cue, 3.0, fakeChinesePeaks, 35, {
    preserveSteadyPace: true,
  });
  const end = resolveActiveKineticFrame(cue, 5.0, fakeChinesePeaks, 35, {
    preserveSteadyPace: true,
  });
  assert.ok(mid);
  assert.ok(end);

  const evenChunks = buildKineticChunks(cue, null);
  assert.equal(end.chunk.index, evenChunks[evenChunks.length - 1].index);
  assert.equal(end.activeWordIndex, evenChunks[evenChunks.length - 1].words.length - 1);
  // Midpoint (norm=0.5) should be strictly before final chunk/word, not rushed by fake Chinese front-loaded peaks
  assert.ok(
    mid.chunk.index < end.chunk.index || mid.activeWordIndex < end.activeWordIndex
  );
});

test("computeSpeechEnvelopeFromPcm normalizes stereo/mono PCM energy cleanly", () => {
  const ch0 = new Float32Array(960);
  const ch1 = new Float32Array(960);
  for (let i = 0; i < 480; i++) ch0[i] = 0.5;
  for (let i = 480; i < 960; i++) ch1[i] = 1.0;

  const env = computeSpeechEnvelopeFromPcm(ch0, ch1, 16);
  assert.ok(env);
  assert.equal(env.length, 16);
  assert.ok(Math.abs(env[0] - 0.5) < 0.01);
  assert.ok(Math.abs(env[15] - 1.0) < 0.01);
});

test("kinetic subtitle presets provide Classic Cinematic, Neon Cyber, Gold Royal, and Clean Minimal", async () => {
  const {
    DEFAULT_KINETIC_SUBTITLE_PRESET,
    KINETIC_SUBTITLE_PRESETS,
    getKineticSubtitlePreset,
    normalizeKineticSubtitlePreset,
  } = await import("./kineticCaptions");

  assert.deepEqual(
    KINETIC_SUBTITLE_PRESETS.map((p) => p.id),
    ["classic_cinematic", "neon_cyber", "gold_royal", "clean_minimal"]
  );
  assert.deepEqual(
    KINETIC_SUBTITLE_PRESETS.map((p) => p.label),
    ["Classic Cinematic", "Neon Cyber", "Gold Royal", "Clean Minimal"]
  );

  assert.equal(normalizeKineticSubtitlePreset("neon_cyber"), "neon_cyber");
  assert.equal(normalizeKineticSubtitlePreset("gold_royal"), "gold_royal");
  assert.equal(normalizeKineticSubtitlePreset("clean_minimal"), "clean_minimal");
  assert.equal(normalizeKineticSubtitlePreset("classic_cinematic"), "classic_cinematic");
  assert.equal(normalizeKineticSubtitlePreset("unknown_style"), DEFAULT_KINETIC_SUBTITLE_PRESET);
  assert.equal(normalizeKineticSubtitlePreset(undefined), DEFAULT_KINETIC_SUBTITLE_PRESET);

  const activeColors = new Set(
    KINETIC_SUBTITLE_PRESETS.map((p) => getKineticSubtitlePreset(p.id).activeColor)
  );
  assert.equal(activeColors.size, 4);
  assert.equal(getKineticSubtitlePreset("neon_cyber").bounceIntensity > getKineticSubtitlePreset("clean_minimal").bounceIntensity, true);
  assert.equal(Boolean(getKineticSubtitlePreset("gold_royal").activeUnderlineColor), true);
  assert.equal(Boolean(getKineticSubtitlePreset("clean_minimal").activeUnderlineColor), true);
});

