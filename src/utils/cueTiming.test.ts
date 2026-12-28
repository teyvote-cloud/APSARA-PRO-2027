import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_CUE_GAP_SEC,
  autoSplitCuesForWaveform,
  countSplittableCues,
  findOverlappingCueIds,
  findQuietValleySec,
  resolveAllCueOverlaps,
  smartClampCueDrag,
  splitCueAtTime,
  splitCueIntoSegments,
  stretchCueWithoutOverlap,
} from "./cueTiming.ts";
import { findNearestWaveformSnap } from "./audioMedia.ts";
import type { DramaCue } from "../types/drama.ts";

function makeCue(
  id: string,
  startSec: number,
  endSec: number,
  dubDurationSec?: number,
  extra?: Partial<DramaCue>
): DramaCue {
  return {
    id,
    startSec,
    endSec,
    speakerId: "S1",
    speakerName: "Speaker",
    chineseText: "你好",
    khmerText: "សួស្តី",
    voiceId: "km-KH-PisethNeural",
    emotion: "natural",
    breathLevel: "natural",
    preset: "storyteller",
    fitToCue: true,
    ...(dubDurationSec !== undefined ? { dubDurationSec } : {}),
    ...extra,
  };
}

function buildTwoBurstWaveform(durationSec: number, peaksPerSec: number): number[] {
  const count = Math.ceil(durationSec * peaksPerSec);
  const peaks = new Array<number>(count).fill(0.03);
  for (let i = 0; i < count; i++) {
    const t = i / peaksPerSec;
    // Burst 1: [0.5, 2.1], silence valley: [2.1, 2.4], Burst 2: [2.4, 4.0]
    if (t >= 0.5 && t <= 2.1) peaks[i] = 0.72;
    else if (t >= 2.4 && t <= 4.0) peaks[i] = 0.68;
  }
  return peaks;
}

test("findOverlappingCueIds detects colliding cues and dub-duration voice-lane overlaps", () => {
  const clean = findOverlappingCueIds([makeCue("a", 0, 2), makeCue("b", 2.5, 4)]);
  assert.equal(clean.overlapCount, 0);

  const overlap = findOverlappingCueIds([makeCue("a", 0, 3), makeCue("b", 2.2, 4)]);
  assert.ok(overlap.overlappingIds.has("a"));
  assert.ok(overlap.overlappingIds.has("b"));
  assert.equal(overlap.firstOverlapCueId, "b");

  // Box edges do not touch, but dubbed audio extends into the next cue
  const dubOverlap = findOverlappingCueIds(
    [
      makeCue("a", 0, 1.5, 3.0, { dubAudioUrl: "data:audio/wav;base64,a" }),
      makeCue("b", 2.0, 3.5),
    ],
    0.02,
    { includeDubDuration: true }
  );
  assert.ok(dubOverlap.overlappingIds.has("a"));
  assert.ok(dubOverlap.overlappingIds.has("b"));
});

test("resolveAllCueOverlaps guarantees strict rounding-safe gaps with zero overlap even when piled up", () => {
  const piled = [
    makeCue("a", 0, 1.113),
    makeCue("b", 0.004, 1.2),
    makeCue("c", 0.005, 0.9),
    makeCue("d", 0.4, 1.6),
    makeCue("e", 1.55, 2.4),
  ];
  const res = resolveAllCueOverlaps(piled, 8, { gapSec: DEFAULT_CUE_GAP_SEC });
  assert.equal(findOverlappingCueIds(res.cues, 0.02).overlapCount, 0);
  assert.ok(res.adjustedCount > 0);
  for (let i = 1; i < res.cues.length; i++) {
    const gap = res.cues[i].startSec - res.cues[i - 1].endSec;
    assert.ok(
      gap >= DEFAULT_CUE_GAP_SEC - 1e-6,
      `Expected gap >= ${DEFAULT_CUE_GAP_SEC}, got ${gap.toFixed(4)} between ${res.cues[i - 1].id} and ${res.cues[i].id}`
    );
  }
});

test("resolveAllCueOverlaps splits overlapping cues at the quietest waveform silence valley and aligns edges", () => {
  const pps = 40;
  const peaks = buildTwoBurstWaveform(6, pps);
  const valley = findQuietValleySec(peaks, pps, 1.8, 2.8);
  assert.ok(valley !== null && valley >= 2.1 && valley <= 2.4, `Unexpected valley: ${valley}`);

  const res = resolveAllCueOverlaps(
    [makeCue("a", 0.3, 2.55), makeCue("b", 2.0, 4.25)],
    6,
    { gapSec: 0.08, waveformPeaks: peaks, peaksPerSec: pps, alignToWaveform: true }
  );
  assert.equal(findOverlappingCueIds(res.cues, 0.02).overlapCount, 0);
  // Cue A should start close to burst 1 onset (0.5s with pre-roll ~0.46s) and stop inside the valley
  assert.ok(res.cues[0].startSec >= 0.4 && res.cues[0].startSec <= 0.56, `Got A.start=${res.cues[0].startSec}`);
  assert.ok(res.cues[0].endSec >= 2.05 && res.cues[0].endSec <= 2.38, `Got A.end=${res.cues[0].endSec}`);
  // Cue B should start inside/after valley near 2.4s and end near burst 2 offset (4.0s + tail)
  assert.ok(res.cues[1].startSec >= 2.15 && res.cues[1].startSec <= 2.45, `Got B.start=${res.cues[1].startSec}`);
  assert.ok(res.cues[1].endSec >= 3.95 && res.cues[1].endSec <= 4.15, `Got B.end=${res.cues[1].endSec}`);
  assert.ok(res.cues[1].startSec - res.cues[0].endSec >= 0.08 - 1e-6);
});

test("smartClampCueDrag prevents overlapping neighbors including when neighbors overlap each other", () => {
  const cues = [makeCue("a", 0, 2), makeCue("b", 3, 5), makeCue("c", 6, 8)];
  const right = smartClampCueDrag(cues, "b", 3, 9, "stretch-right", 12, 0.08);
  assert.ok(right.endSec <= 5.92 + 1e-6);

  const left = smartClampCueDrag(cues, "b", 0.5, 5, "stretch-left", 12, 0.08);
  assert.ok(left.startSec >= 2.08 - 1e-6);

  // Overlapping left neighbors: earlier-starting cue "long" extends past shorter cue "short"
  const messy = [
    makeCue("long", 0, 2.8),
    makeCue("short", 1.0, 2.0),
    makeCue("target", 3.5, 5.0),
  ];
  const clampedLeft = smartClampCueDrag(messy, "target", 1.5, 5.0, "stretch-left", 10, 0.08);
  assert.ok(
    clampedLeft.startSec >= 2.88 - 1e-6,
    `Expected startSec >= 2.88, got ${clampedLeft.startSec}`
  );
});

test("stretchCueWithoutOverlap gives target its full dubDurationSec and ripples neighbors cleanly", () => {
  const cues = [makeCue("a", 0.8, 1.5, 3.2), makeCue("b", 2.5, 4.0), makeCue("c", 4.2, 5.5)];
  const res = stretchCueWithoutOverlap(cues, "a", 10, true, 0.08);
  assert.equal(findOverlappingCueIds(res.cues, 0.02).overlapCount, 0);
  const a = res.cues[0];
  const b = res.cues[1];
  const c = res.cues[2];
  assert.ok(a.endSec - a.startSec >= 3.2 - 0.01, `Expected full dub duration >= 3.2, got ${(a.endSec - a.startSec).toFixed(2)}`);
  assert.ok(a.startSec < 0.8, `Expected gentle left borrow into silent gap, got ${a.startSec}`);
  assert.ok(b.startSec - a.endSec >= 0.08 - 1e-6);
  assert.ok(c.startSec - b.endSec >= 0.08 - 1e-6);
});

test("findNearestWaveformSnap handles quiet voices adaptively and distinguishes onset vs offset edges", () => {
  const pps = 40;
  // Quiet dialogue waveform peaking at ~0.13 (below the old fixed 0.14 threshold)
  const quiet = new Array<number>(200).fill(0.02);
  for (let i = 40; i < 100; i++) quiet[i] = 0.13; // onset at 1.0s, offset at 2.5s

  const onset = findNearestWaveformSnap(1.06, quiet, pps, 0.18, { edge: "onset" });
  const offset = findNearestWaveformSnap(2.44, quiet, pps, 0.18, { edge: "offset" });
  assert.ok(onset !== null && Math.abs(onset - 1.0) <= 0.08, `Expected onset near 1.0s, got ${onset}`);
  assert.ok(offset !== null && Math.abs(offset - 2.5) <= 0.08, `Expected offset near 2.5s, got ${offset}`);
  // Asking for offset near an onset-only edge should NOT falsely lock on
  assert.equal(findNearestWaveformSnap(1.06, quiet, pps, 0.18, { edge: "offset" }), null);
});

test("autoSplitCuesForWaveform splits long multi-clause Khmer cues into non-overlapping waveform-aligned segments", () => {
  const pps = 40;
  // Two clear speech bursts separated by a quiet silence valley at [2.6, 3.0]
  const peaks = new Array<number>(Math.ceil(6 * pps)).fill(0.02);
  for (let i = 0; i < peaks.length; i++) {
    const t = i / pps;
    if (t >= 0.4 && t <= 2.6) peaks[i] = 0.78;
    else if (t >= 3.0 && t <= 5.4) peaks[i] = 0.74;
  }

  const longCue = makeCue("c1", 0.4, 5.4, 5.0, {
    khmerText: "សួស្តីអ្នកទាំងអស់គ្នា! ថ្ងៃនេះយើងនឹងនិយាយអំពីរឿងល្អ។",
    chineseText: "大家好！今天我们要讲一个好故事。",
    dubAudioUrl: "data:audio/wav;base64,old",
    wordPairs: [
      { src: "大家好", km: "សួស្តីអ្នកទាំងអស់គ្នា" },
      { src: "今天", km: "ថ្ងៃនេះ" },
      { src: "我们要讲", km: "យើងនឹងនិយាយ" },
      { src: "好故事", km: "រឿងល្អ" },
    ],
  });
  const shortCue = makeCue("c2", 6.0, 7.2, undefined, {
    khmerText: "បាទ!",
    chineseText: "好！",
  });

  assert.equal(countSplittableCues([longCue, shortCue]), 1);

  const res = autoSplitCuesForWaveform([longCue, shortCue], {
    targetSegmentSec: 2.5,
    maxSegmentSec: 3.6,
    minSegmentSec: 0.75,
    gapSec: 0.08,
    waveformPeaks: peaks,
    peaksPerSec: pps,
    idSuffix: "t1",
  });

  assert.equal(res.splitCueCount, 1);
  assert.equal(res.createdSegmentCount, 2);
  assert.equal(res.cues.length, 3);
  assert.equal(findOverlappingCueIds(res.cues, 0.02).overlapCount, 0);

  const [p1, p2, untouched] = res.cues;
  assert.equal(untouched.id, "c2");
  assert.equal(p1.startSec, 0.4);
  assert.equal(p2.endSec, 5.4);
  // Cut between p1 and p2 should snap inside the quiet silence valley [2.6, 3.0]
  assert.ok(p1.endSec >= 2.5 && p1.endSec <= 3.05, `Expected p1.endSec in valley, got ${p1.endSec}`);
  assert.ok(p2.startSec >= p1.endSec + 0.08 - 1e-6);
  // Stale dub audio should be cleared on split segments
  assert.equal(p1.dubAudioUrl, undefined);
  assert.equal(p2.dubAudioUrl, undefined);
  // Text and wordPairs should be cleanly split without losing content
  assert.ok(p1.khmerText.includes("សួស្តី"));
  assert.ok(p2.khmerText.includes("រឿងល្អ"));
  assert.ok(p1.chineseText.includes("大家好"));
  assert.ok(p2.chineseText.includes("好故事"));
  assert.equal((p1.wordPairs?.length ?? 0) + (p2.wordPairs?.length ?? 0), 4);
});

test("splitCueIntoSegments splits unpunctuated long Khmer text safely without losing characters", () => {
  const original =
    "ថ្ងៃនេះខ្ញុំទៅផ្សារទិញផ្លែឈើស្រស់ៗនិងម្ហូបឆ្ងាញ់ៗសម្រាប់គ្រួសារទាំងអស់គ្នាញ៉ាំពេលល្ងាច";
  const cue = makeCue("long_km", 0, 8.4, undefined, {
    khmerText: original,
    chineseText: "",
  });
  const parts = splitCueIntoSegments(cue, {
    targetSegmentSec: 2.6,
    maxSegmentSec: 3.6,
    gapSec: 0.08,
  });
  assert.ok(parts.length >= 3, `Expected >=3 parts, got ${parts.length}`);
  assert.equal(findOverlappingCueIds(parts, 0.02).overlapCount, 0);
  // Joining non-whitespace characters preserves the exact full Khmer phrase
  assert.equal(
    parts.map((p) => p.khmerText.replace(/\s+/g, "")).join(""),
    original.replace(/\s+/g, "")
  );
  // No segment starts with a stray Khmer dependent vowel/coeng sign
  for (const p of parts) {
    assert.ok(
      !/^[\u17B4-\u17D3]/u.test(p.khmerText),
      `Segment tore Khmer combining mark: "${p.khmerText}"`
    );
  }
});

test("splitCueAtTime divides Khmer/Chinese text proportionally instead of duplicating it", () => {
  const cue = makeCue("m1", 1.0, 5.0, undefined, {
    khmerText: "ខ្ញុំទៅផ្សារទិញបន្លែ។ អ្នកវិញចង់ទៅជាមួយអត់?",
    chineseText: "我去市场买菜。你要不要一起去？",
  });
  const [first, second] = splitCueAtTime(cue, 3.0, {
    gapSec: 0.08,
    newSecondId: "m2",
  });
  assert.equal(first.endSec + 0.08 <= second.startSec + 1e-6, true);
  assert.equal(second.id, "m2");
  assert.notEqual(first.khmerText, second.khmerText);
  assert.ok(first.khmerText.includes("ខ្ញុំទៅផ្សារ"));
  assert.ok(second.khmerText.includes("ចង់ទៅជាមួយអត់"));
  assert.ok(first.chineseText.includes("我去市场"));
  assert.ok(second.chineseText.includes("一起去"));
});

