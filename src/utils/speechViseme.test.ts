import test from "node:test";
import assert from "node:assert/strict";
import {
  REST_MOUTH_SHAPE,
  classifySpeechViseme,
  computeEnvelopeTrackFromPcm,
  computeSyntheticSpeechEnvelopeSample,
  deriveMouthShapeFromScalarOpen,
  extractSpeechEnvelopeFromTimeAndFreq,
  mapEnvelopeToMouthShape,
} from "./speechViseme";

test("extractSpeechEnvelopeFromTimeAndFreq gates silence to inactive rest", () => {
  const time = new Uint8Array(256).fill(128);
  const freq = new Uint8Array(128).fill(0);
  const sample = extractSpeechEnvelopeFromTimeAndFreq(time, freq, 48000, 256);
  assert.equal(sample.active, false);
  assert.equal(sample.energy, 0);
  assert.equal(classifySpeechViseme(sample), "rest");
});

test("extractSpeechEnvelopeFromTimeAndFreq separates low vs high formant dominance", () => {
  const time = new Uint8Array(256);
  for (let i = 0; i < time.length; i += 1) {
    time[i] = Math.round(128 + Math.sin(i * 0.45) * 42);
  }

  const lowFreq = new Uint8Array(128).fill(0);
  lowFreq[1] = 230;
  lowFreq[2] = 220;
  const lowDom = extractSpeechEnvelopeFromTimeAndFreq(time, lowFreq, 48000, 256);

  const highFreq = new Uint8Array(128).fill(0);
  highFreq[12] = 220;
  highFreq[14] = 235;
  highFreq[16] = 210;
  const highDom = extractSpeechEnvelopeFromTimeAndFreq(time, highFreq, 48000, 256);

  assert.equal(lowDom.active, true);
  assert.equal(highDom.active, true);
  assert.ok(lowDom.lowBand > highDom.lowBand);
  assert.ok(highDom.highBand > lowDom.highBand);
  assert.ok(lowDom.centroid < 0.35);
  assert.ok(highDom.centroid > 0.6);
});

test("classifySpeechViseme differentiates closed, rounded, spread, wide, and fricative shapes", () => {
  assert.equal(
    classifySpeechViseme({
      energy: 0.09,
      lowBand: 0.14,
      midBand: 0.08,
      highBand: 0.04,
      centroid: 0.3,
      active: true,
    }),
    "closed_mbp"
  );
  assert.equal(
    classifySpeechViseme({
      energy: 0.32,
      lowBand: 0.08,
      midBand: 0.14,
      highBand: 0.56,
      centroid: 0.72,
      active: true,
    }),
    "fv"
  );
  assert.equal(
    classifySpeechViseme({
      energy: 0.58,
      lowBand: 0.66,
      midBand: 0.22,
      highBand: 0.06,
      centroid: 0.16,
      active: true,
    }),
    "narrow_o"
  );
  assert.equal(
    classifySpeechViseme({
      energy: 0.32,
      lowBand: 0.52,
      midBand: 0.16,
      highBand: 0.04,
      centroid: 0.14,
      active: true,
    }),
    "rounded_u"
  );
  assert.equal(
    classifySpeechViseme({
      energy: 0.86,
      lowBand: 0.44,
      midBand: 0.68,
      highBand: 0.26,
      centroid: 0.42,
      active: true,
    }),
    "wide_a"
  );
  assert.equal(
    classifySpeechViseme({
      energy: 0.52,
      lowBand: 0.16,
      midBand: 0.36,
      highBand: 0.48,
      centroid: 0.68,
      active: true,
    }),
    "spread_e"
  );
});

test("mapEnvelopeToMouthShape attacks faster than it releases for natural coarticulation", () => {
  const openSample = {
    energy: 0.9,
    lowBand: 0.45,
    midBand: 0.72,
    highBand: 0.24,
    centroid: 0.42,
    active: true,
  };
  const restSample = {
    energy: 0,
    lowBand: 0,
    midBand: 0,
    highBand: 0,
    centroid: 0,
    active: false,
  };

  const afterAttack = mapEnvelopeToMouthShape(openSample, REST_MOUTH_SHAPE, 0.032);
  const attackGain = afterAttack.open - REST_MOUTH_SHAPE.open;

  const afterRelease = mapEnvelopeToMouthShape(restSample, afterAttack, 0.032);
  const releaseDrop = afterAttack.open - afterRelease.open;

  assert.equal(afterAttack.viseme, "wide_a");
  assert.ok(afterAttack.teethShow > 0.35);
  assert.ok(afterAttack.tongueShow > 0.35);
  assert.ok(attackGain > releaseDrop);
});

test("computeSyntheticSpeechEnvelopeSample produces deterministic diverse visemes across a phrase", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 80; i += 1) {
    const sample = computeSyntheticSpeechEnvelopeSample(i * 0.08, 1.2);
    seen.add(classifySpeechViseme(sample));
  }
  assert.ok(seen.size >= 4, `expected >=4 distinct visemes, got ${seen.size}: ${[...seen].join(",")}`);

  const a = computeSyntheticSpeechEnvelopeSample(1.23, 0.5);
  const b = computeSyntheticSpeechEnvelopeSample(1.23, 0.5);
  assert.deepEqual(a, b);
});

test("deriveMouthShapeFromScalarOpen and computeEnvelopeTrackFromPcm handle edge cases", () => {
  const closed = deriveMouthShapeFromScalarOpen(0);
  assert.equal(closed.viseme, "rest");
  assert.equal(closed.open, 0);

  const rounded = deriveMouthShapeFromScalarOpen(0.55, 0.7);
  assert.equal(rounded.viseme, "narrow_o");
  assert.ok(rounded.round > 0.5);

  const spread = deriveMouthShapeFromScalarOpen(0.52, 1.3);
  assert.equal(spread.viseme, "spread_e");
  assert.ok(spread.width > 1.1);

  const pcm = new Float32Array(2400);
  for (let i = 0; i < 1200; i += 1) {
    pcm[i] = 0.001;
  }
  for (let i = 1200; i < 2400; i += 1) {
    pcm[i] = Math.sin(i * 0.15) * 0.28;
  }
  const track = computeEnvelopeTrackFromPcm(pcm, 24000, 25);
  assert.equal(track.length, 4);
  assert.equal(track[0], 0);
  assert.ok(track[2] > 0.5);
});
