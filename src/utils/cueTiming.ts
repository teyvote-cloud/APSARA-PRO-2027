import type { DramaCue } from "../types/drama";

export const DEFAULT_CUE_GAP_SEC = 0.08;
export const MIN_CUE_DURATION_SEC = 0.45;
const EPS = 1e-6;

export interface OverlapSummary {
  overlappingIds: Set<string>;
  overlapCount: number;
  firstOverlapCueId: string | null;
}

export interface FindOverlapsOptions {
  /**
   * When true, checks each cue's rendered speech span (`max(endSec, startSec + dubDurationSec)`)
   * whenever dub audio is present so visual/audio voice-lane collisions are caught too.
   */
  includeDubDuration?: boolean;
}

export interface ResolveOverlapsOptions {
  gapSec?: number;
  fitToDubDuration?: boolean;
  waveformPeaks?: readonly number[];
  peaksPerSec?: number;
  /**
   * When true and waveform peaks are provided, splits collisions at the quietest
   * silence valley and gently aligns cue starts/ends to real vocal onsets/offsets
   * strictly inside each cue's non-overlapping corridor.
   */
  alignToWaveform?: boolean;
}

function roundSec(val: number): number {
  return Math.round(val * 100) / 100;
}

function roundUpSec(val: number): number {
  return Math.ceil(val * 100 - 1e-9) / 100;
}

function roundDownSec(val: number): number {
  return Math.floor(val * 100 + 1e-9) / 100;
}

function getEffectiveCueEnd(cue: DramaCue, includeDubDuration: boolean): number {
  const safeStart = Number.isFinite(cue.startSec) ? Math.max(0, cue.startSec) : 0;
  const safeEnd =
    Number.isFinite(cue.endSec) && cue.endSec > safeStart
      ? cue.endSec
      : safeStart + MIN_CUE_DURATION_SEC;
  if (!includeDubDuration) return safeEnd;
  const hasDub = Boolean(cue.dubAudioBase64 || cue.dubAudioUrl);
  if (
    hasDub &&
    typeof cue.dubDurationSec === "number" &&
    Number.isFinite(cue.dubDurationSec) &&
    cue.dubDurationSec > 0.05
  ) {
    return Math.max(safeEnd, safeStart + cue.dubDurationSec);
  }
  return safeEnd;
}

function estimateWaveformStats(peaks: readonly number[]): {
  floor: number;
  speechThreshold: number;
} {
  const stride = Math.max(1, Math.floor(peaks.length / 400));
  const sample: number[] = [];
  for (let i = 0; i < peaks.length; i += stride) {
    const v = peaks[i];
    if (Number.isFinite(v)) sample.push(Math.max(0, v));
  }
  if (sample.length < 4) {
    return { floor: 0.02, speechThreshold: 0.1 };
  }
  sample.sort((a, b) => a - b);
  const floor = sample[Math.floor(sample.length * 0.18)] ?? 0.02;
  const loud = sample[Math.floor(sample.length * 0.92)] ?? floor + 0.12;
  const span = Math.max(0, loud - floor);
  const speechThreshold = floor + Math.max(0.03, Math.min(0.18, span * 0.24));
  return { floor, speechThreshold };
}

function getSmoothedPeak(peaks: readonly number[], idx: number, halfWin = 1): number {
  const lo = Math.max(0, idx - halfWin);
  const hi = Math.min(peaks.length - 1, idx + halfWin);
  let sum = 0;
  let count = 0;
  for (let i = lo; i <= hi; i++) {
    const v = peaks[i];
    if (Number.isFinite(v)) {
      sum += v;
      count++;
    }
  }
  return count > 0 ? sum / count : 0;
}

/**
 * Finds the quietest smoothed acoustic valley inside [fromSec, toSec] so cuts
 * between adjacent actors land in silence instead of chopping spoken syllables.
 */
export function findQuietValleySec(
  peaks: readonly number[],
  peaksPerSec: number,
  fromSec: number,
  toSec: number
): number | null {
  if (!peaks.length || peaksPerSec <= 0 || !Number.isFinite(fromSec) || !Number.isFinite(toSec)) {
    return null;
  }
  if (toSec <= fromSec + 0.02) return null;
  const lo = Math.max(0, Math.floor(fromSec * peaksPerSec));
  const hi = Math.min(peaks.length - 1, Math.ceil(toSec * peaksPerSec));
  if (hi <= lo) return null;

  const midSec = (fromSec + toSec) * 0.5;
  let bestIdx = -1;
  let bestScore = Infinity;

  for (let i = lo; i <= hi; i++) {
    const energy = getSmoothedPeak(peaks, i, 2);
    const t = i / peaksPerSec;
    // Slight preference for centered cuts when multiple bins share the same silence floor
    const centerBias = Math.abs(t - midSec) * 0.015;
    const score = energy + centerBias;
    if (score < bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }
  if (bestIdx < 0) return null;
  return roundSec(Math.max(fromSec, Math.min(toSec, bestIdx / peaksPerSec)));
}

/**
 * Gently aligns a single cue's [startSec, endSec] to nearby vocal onset/offset
 * edges on the character waveform without escaping [minBound, maxBound].
 */
function alignCueToWaveformCorridor(
  startSec: number,
  endSec: number,
  minBound: number,
  maxBound: number,
  peaks: readonly number[],
  peaksPerSec: number,
  speechThreshold: number
): { startSec: number; endSec: number } {
  if (!peaks.length || peaksPerSec <= 0) {
    return { startSec, endSec };
  }
  const safeMin = Math.max(0, minBound);
  const safeMax = Math.max(safeMin + MIN_CUE_DURATION_SEC, maxBound);
  let nextStart = Math.max(safeMin, Math.min(safeMax - MIN_CUE_DURATION_SEC, startSec));
  let nextEnd = Math.max(nextStart + MIN_CUE_DURATION_SEC, Math.min(safeMax, endSec));

  // Align startSec to actual rising speech onset within ±0.26s (with 0.04s consonant pre-roll)
  const searchStartLo = Math.max(safeMin, nextStart - 0.26);
  const searchStartHi = Math.min(nextEnd - MIN_CUE_DURATION_SEC, nextStart + 0.26);
  if (searchStartHi > searchStartLo + 0.02) {
    const loIdx = Math.max(0, Math.floor(searchStartLo * peaksPerSec));
    const hiIdx = Math.min(peaks.length - 1, Math.ceil(searchStartHi * peaksPerSec));
    let onsetIdx = -1;
    // First look for a clean transition rising from quiet to active speech near nextStart
    const curStartEnergy = getSmoothedPeak(peaks, Math.round(nextStart * peaksPerSec), 1);
    if (curStartEnergy < speechThreshold) {
      // Cue starts in leading silence: walk forward up to searchStartHi to meet speech onset
      const startIdx = Math.max(loIdx, Math.floor(nextStart * peaksPerSec));
      for (let i = startIdx; i <= hiIdx; i++) {
        if (getSmoothedPeak(peaks, i, 1) >= speechThreshold) {
          onsetIdx = i;
          break;
        }
      }
    } else {
      // Cue starts inside an active burst: look slightly left for where this burst began
      const startIdx = Math.min(hiIdx, Math.ceil(nextStart * peaksPerSec));
      for (let i = startIdx; i >= loIdx; i--) {
        if (getSmoothedPeak(peaks, i, 1) < speechThreshold) {
          onsetIdx = Math.min(hiIdx, i + 1);
          break;
        }
      }
    }
    if (onsetIdx >= 0) {
      const snappedStart = Math.max(
        safeMin,
        Math.min(nextEnd - MIN_CUE_DURATION_SEC, onsetIdx / peaksPerSec - 0.04)
      );
      nextStart = roundUpSec(snappedStart);
    }
  }

  // Align endSec to where active speech drops into silence within ±0.32s (with 0.06s tail margin)
  const searchEndLo = Math.max(nextStart + MIN_CUE_DURATION_SEC, nextEnd - 0.32);
  const searchEndHi = Math.min(safeMax, nextEnd + 0.32);
  if (searchEndHi > searchEndLo + 0.02) {
    const loIdx = Math.max(0, Math.floor(searchEndLo * peaksPerSec));
    const hiIdx = Math.min(peaks.length - 1, Math.ceil(searchEndHi * peaksPerSec));
    const curEndEnergy = getSmoothedPeak(peaks, Math.round(nextEnd * peaksPerSec), 1);
    let offsetIdx = -1;
    if (curEndEnergy >= speechThreshold) {
      // Cue ends mid-syllable: extend forward slightly until silence valley
      const startIdx = Math.max(loIdx, Math.floor(nextEnd * peaksPerSec));
      for (let i = startIdx; i <= hiIdx; i++) {
        if (getSmoothedPeak(peaks, i, 1) < speechThreshold) {
          offsetIdx = i;
          break;
        }
      }
    } else {
      // Cue ends in long silence: trim back gently toward last spoken energy bin
      const startIdx = Math.min(hiIdx, Math.ceil(nextEnd * peaksPerSec));
      for (let i = startIdx; i >= loIdx; i--) {
        if (getSmoothedPeak(peaks, i, 1) >= speechThreshold) {
          offsetIdx = i + 1;
          break;
        }
      }
    }
    if (offsetIdx >= 0) {
      const snappedEnd = Math.min(
        safeMax,
        Math.max(nextStart + MIN_CUE_DURATION_SEC, offsetIdx / peaksPerSec + 0.06)
      );
      nextEnd = roundDownSec(snappedEnd);
    }
  }

  return {
    startSec: nextStart,
    endSec: Math.max(roundUpSec(nextStart + MIN_CUE_DURATION_SEC), nextEnd),
  };
}

/**
 * Guarantees strictly non-overlapping intervals with exact rounding-safe gapSec
 * between every consecutive pair.
 */
function enforceStrictGapInvariant(arranged: DramaCue[], gapSec: number): void {
  const safeGap = Math.max(0, gapSec);
  for (let i = 0; i < arranged.length; i++) {
    const cur = arranged[i];
    const baseStart = Number.isFinite(cur.startSec) ? Math.max(0, cur.startSec) : 0;
    const baseEnd = Number.isFinite(cur.endSec) ? cur.endSec : baseStart + MIN_CUE_DURATION_SEC;
    const desiredLen = Math.max(MIN_CUE_DURATION_SEC, baseEnd - baseStart);

    if (i === 0) {
      cur.startSec = roundSec(baseStart);
      cur.endSec = roundUpSec(cur.startSec + desiredLen);
    } else {
      const prev = arranged[i - 1];
      const minStart = roundUpSec(prev.endSec + safeGap);
      let nextStart = roundSec(baseStart);
      if (nextStart < minStart - EPS) {
        const trimPrevTo = roundDownSec(nextStart - safeGap);
        const prevMinEnd = roundUpSec(prev.startSec + MIN_CUE_DURATION_SEC);
        if (trimPrevTo >= prevMinEnd - EPS) {
          prev.endSec = trimPrevTo;
        } else {
          prev.endSec = prevMinEnd;
          nextStart = roundUpSec(prev.endSec + safeGap);
        }
      }
      cur.startSec = Math.max(roundUpSec(prev.endSec + safeGap), nextStart);
      cur.endSec = roundUpSec(cur.startSec + desiredLen);
    }
  }
}

/**
 * Detects spoken cues whose timeline intervals collide or leave less than minGapSec.
 */
export function findOverlappingCueIds(
  cues: DramaCue[],
  minGapSec = 0.02,
  options?: FindOverlapsOptions
): OverlapSummary {
  const overlappingIds = new Set<string>();
  if (cues.length < 2) {
    return { overlappingIds, overlapCount: 0, firstOverlapCueId: null };
  }

  const includeDub = Boolean(options?.includeDubDuration);
  const sorted = [...cues]
    .map((cue) => ({
      cue,
      start: Number.isFinite(cue.startSec) ? Math.max(0, cue.startSec) : 0,
      end: getEffectiveCueEnd(cue, includeDub),
    }))
    .sort((a, b) => a.start - b.start || a.end - b.end);

  let overlapPairs = 0;
  let firstOverlapCueId: string | null = null;

  for (let i = 0; i < sorted.length; i++) {
    const a = sorted[i];
    for (let j = i + 1; j < sorted.length; j++) {
      const b = sorted[j];
      if (b.start >= a.end - minGapSec - EPS) break;
      overlappingIds.add(a.cue.id);
      overlappingIds.add(b.cue.id);
      overlapPairs++;
      if (!firstOverlapCueId) firstOverlapCueId = b.cue.id;
    }
  }

  return {
    overlappingIds,
    overlapCount: overlappingIds.size > 0 ? Math.max(overlapPairs, overlappingIds.size) : 0,
    firstOverlapCueId,
  };
}

/**
 * Clamps drag/stretch timing live with rounding-safe bounds so the dragged cue
 * can never overlap any other cue — even when neighbors already overlap each other.
 */
export function smartClampCueDrag(
  cues: DramaCue[],
  cueId: string,
  desiredStart: number,
  desiredEnd: number,
  mode: "move" | "stretch-left" | "stretch-right",
  durationSec: number,
  gapSec = 0.06
): { startSec: number; endSec: number } {
  const safeGap = Math.max(0, gapSec);
  const others = cues
    .filter((c) => c.id !== cueId)
    .map((c) => ({
      startSec: Number.isFinite(c.startSec) ? Math.max(0, c.startSec) : 0,
      endSec: getEffectiveCueEnd(c, false),
    }))
    .sort((a, b) => a.startSec - b.startSec || a.endSec - b.endSec);

  const current = cues.find((c) => c.id === cueId);
  const safeDur = Math.max(
    Number.isFinite(durationSec) ? durationSec : 12,
    MIN_CUE_DURATION_SEC + 1
  );

  if (!current || others.length === 0) {
    const s = Math.max(0, Math.min(safeDur - MIN_CUE_DURATION_SEC, desiredStart));
    const e = Math.max(s + MIN_CUE_DURATION_SEC, Math.min(safeDur, desiredEnd));
    return { startSec: roundSec(s), endSec: roundSec(e) };
  }

  const curStart = Number.isFinite(current.startSec) ? Math.max(0, current.startSec) : 0;
  const curEnd = getEffectiveCueEnd(current, false);

  if (mode === "stretch-left") {
    const maxAllowedStart = roundDownSec(curEnd - MIN_CUE_DURATION_SEC);
    let minStart = 0;
    for (const o of others) {
      // Any cue that starts before our fixed right edge could block stretching left
      if (o.startSec < curEnd - EPS && o.endSec <= curEnd - MIN_CUE_DURATION_SEC + 0.04) {
        minStart = Math.max(minStart, o.endSec + safeGap);
      } else if (o.startSec <= curStart + EPS && o.endSec > curStart - safeGap) {
        minStart = Math.max(minStart, Math.min(maxAllowedStart, o.endSec + safeGap));
      }
    }
    const clampedStart = Math.max(
      roundUpSec(Math.min(maxAllowedStart, minStart)),
      Math.min(maxAllowedStart, desiredStart)
    );
    return {
      startSec: roundUpSec(Math.max(0, Math.min(maxAllowedStart, clampedStart))),
      endSec: roundSec(curEnd),
    };
  }

  if (mode === "stretch-right") {
    const minAllowedEnd = roundUpSec(curStart + MIN_CUE_DURATION_SEC);
    let maxEnd = Math.max(safeDur, curEnd);
    for (const o of others) {
      if (o.startSec >= curStart + MIN_CUE_DURATION_SEC - 0.04) {
        maxEnd = Math.min(maxEnd, o.startSec - safeGap);
      }
    }
    const safeMaxEnd = roundDownSec(Math.max(minAllowedEnd, maxEnd));
    const clampedEnd = Math.min(safeMaxEnd, Math.max(minAllowedEnd, desiredEnd));
    return {
      startSec: roundSec(curStart),
      endSec: roundDownSec(Math.max(minAllowedEnd, clampedEnd)),
    };
  }

  // mode === "move": find all strictly non-overlapping free intervals >= cue length
  const len = Math.max(MIN_CUE_DURATION_SEC, desiredEnd - desiredStart);
  const roundedLen = roundUpSec(len);
  const intervals: Array<{ minStart: number; maxStart: number }> = [];

  let cursor = 0;
  for (const other of others) {
    const gapEnd = other.startSec - safeGap;
    const minStart = roundUpSec(cursor);
    const maxStart = roundDownSec(gapEnd - roundedLen);
    if (maxStart >= minStart - EPS) {
      intervals.push({ minStart, maxStart: Math.max(minStart, maxStart) });
    }
    cursor = Math.max(cursor, other.endSec + safeGap);
  }
  const tailMin = roundUpSec(cursor);
  const tailMax = roundDownSec(Math.max(safeDur, tailMin + roundedLen) - roundedLen);
  intervals.push({ minStart: tailMin, maxStart: Math.max(tailMin, tailMax) });

  let bestStart = intervals[0].minStart;
  let bestDist = Infinity;

  for (const iv of intervals) {
    const candidate = Math.max(iv.minStart, Math.min(iv.maxStart, desiredStart));
    const dist = Math.abs(candidate - desiredStart);
    if (dist < bestDist) {
      bestDist = dist;
      bestStart = candidate;
    }
  }

  const finalStart = roundUpSec(Math.max(0, bestStart));
  const finalEnd = roundDownSec(finalStart + roundedLen);
  return {
    startSec: finalStart,
    endSec: Math.max(roundUpSec(finalStart + MIN_CUE_DURATION_SEC), finalEnd),
  };
}

/**
 * Resolves overlapping cues smoothly with waveform awareness:
 * 1) Splits collisions at the quietest acoustic valley between speakers whenever possible
 *    so dialogue stays synced to actor lip movements without chopping spoken syllables.
 * 2) Optionally aligns cue boundaries softly to rising vocal onsets and falling offsets.
 * 3) When `fitToDubDuration` is enabled, expands cues smoothly into unused silent gaps
 *    (right first, then gently borrowing left silence up to 0.35s) before enforcing a
 *    mathematically guaranteed rounding-safe gap invariant with zero overlaps.
 */
export function resolveAllCueOverlaps(
  cues: DramaCue[],
  durationSec: number,
  options?: ResolveOverlapsOptions
): { cues: DramaCue[]; maxEndSec: number; adjustedCount: number } {
  const safeDuration = Number.isFinite(durationSec) ? Math.max(0, durationSec) : 0;
  if (cues.length === 0) {
    return { cues: [], maxEndSec: safeDuration, adjustedCount: 0 };
  }

  const gapSec = Math.max(0, options?.gapSec ?? DEFAULT_CUE_GAP_SEC);
  const fitToDub = Boolean(options?.fitToDubDuration);
  const peaks = options?.waveformPeaks;
  const peaksPerSec = options?.peaksPerSec ?? 0;
  const useWave = Boolean(
    options?.alignToWaveform && peaks && peaks.length >= 6 && peaksPerSec > 0
  );
  const waveStats = useWave && peaks ? estimateWaveformStats(peaks) : null;

  const indexed = cues.map((cue, idx) => {
    const start = Number.isFinite(cue.startSec) ? Math.max(0, cue.startSec) : 0;
    const end =
      Number.isFinite(cue.endSec) && cue.endSec > start
        ? cue.endSec
        : start + MIN_CUE_DURATION_SEC;
    return { cue, idx, origStart: start, origEnd: end };
  });
  indexed.sort((a, b) => a.origStart - b.origStart || a.origEnd - b.origEnd || a.idx - b.idx);

  const arranged = indexed.map(({ cue, origStart, origEnd }) => ({
    ...cue,
    startSec: origStart,
    endSec: origEnd,
  }));

  // Pass 1: Remove collisions, preferring the quietest silence valley when waveform peaks exist
  for (let i = 0; i < arranged.length; i++) {
    const cur = arranged[i];
    const origEnd = cur.endSec;
    const cueLen = Math.max(MIN_CUE_DURATION_SEC, origEnd - cur.startSec);
    let nextStart = Math.max(0, cur.startSec);
    let resolvedViaValley = false;

    if (i > 0) {
      const prev = arranged[i - 1];
      const minAllowedStart = prev.endSec + gapSec;
      if (nextStart < minAllowedStart - EPS) {
        const prevMinEnd = prev.startSec + MIN_CUE_DURATION_SEC;

        if (useWave && peaks && prev.endSec - nextStart > gapSec) {
          const valleyLow = Math.max(prevMinEnd + gapSec * 0.5, nextStart - 0.12);
          const valleyHigh = Math.min(prev.endSec + 0.08, origEnd - MIN_CUE_DURATION_SEC);
          const valley = findQuietValleySec(peaks, peaksPerSec, valleyLow, valleyHigh);
          if (valley !== null) {
            const pEnd = roundDownSec(Math.max(prevMinEnd, valley - gapSec * 0.5));
            const cStart = roundUpSec(Math.max(pEnd + gapSec, valley + gapSec * 0.5));
            if (pEnd >= prevMinEnd - EPS && cStart >= pEnd + gapSec - EPS) {
              prev.endSec = pEnd;
              nextStart = cStart;
              resolvedViaValley = true;
            }
          }
        }

        if (!resolvedViaValley) {
          const targetPrevEnd = roundDownSec(nextStart - gapSec);
          if (targetPrevEnd >= prevMinEnd - EPS) {
            prev.endSec = targetPrevEnd;
          } else {
            prev.endSec = roundUpSec(prevMinEnd);
            nextStart = roundUpSec(prev.endSec + gapSec);
          }
        }
      }
    }

    cur.startSec = roundSec(nextStart);
    const keepAnchoredEnd = resolvedViaValley && origEnd - cur.startSec >= MIN_CUE_DURATION_SEC;
    cur.endSec = roundUpSec(
      keepAnchoredEnd
        ? origEnd
        : Math.max(cur.startSec + MIN_CUE_DURATION_SEC, cur.startSec + cueLen)
    );
  }

  // Pass 2: Smoothly hug character waveform onsets/offsets inside each safe corridor
  if (useWave && peaks && waveStats) {
    const safeEndCeiling = Math.max(safeDuration, ...arranged.map((c) => c.endSec));
    for (let i = 0; i < arranged.length; i++) {
      const cur = arranged[i];
      const minBound = i > 0 ? arranged[i - 1].endSec + gapSec : 0;
      const maxBound =
        i < arranged.length - 1
          ? arranged[i + 1].startSec - gapSec
          : safeEndCeiling;
      if (maxBound - minBound < MIN_CUE_DURATION_SEC) continue;
      const aligned = alignCueToWaveformCorridor(
        cur.startSec,
        cur.endSec,
        minBound,
        maxBound,
        peaks,
        peaksPerSec,
        waveStats.speechThreshold
      );
      cur.startSec = aligned.startSec;
      cur.endSec = aligned.endSec;
    }
  }

  // Pass 3: Expand cues smoothly to match dubbed audio duration using free silent slack
  // (expand right first, then borrow up to 0.35s on the left so lip-sync stays tight)
  if (fitToDub) {
    const safeTimelineEnd = Math.max(safeDuration, ...arranged.map((c) => c.endSec));
    for (let i = 0; i < arranged.length; i++) {
      const cur = arranged[i];
      if (
        typeof cur.dubDurationSec !== "number" ||
        !Number.isFinite(cur.dubDurationSec) ||
        cur.dubDurationSec <= MIN_CUE_DURATION_SEC
      ) {
        continue;
      }

      const targetDur = Math.max(MIN_CUE_DURATION_SEC, cur.dubDurationSec);
      const minBound = i > 0 ? roundUpSec(arranged[i - 1].endSec + gapSec) : 0;
      const maxBound =
        i < arranged.length - 1
          ? roundDownSec(Math.max(cur.endSec, arranged[i + 1].startSec - gapSec))
          : roundUpSec(Math.max(cur.endSec, safeTimelineEnd, cur.startSec + targetDur));

      // Step A: Grow right into unused silence before next cue
      const rightDesiredEnd = cur.startSec + targetDur;
      cur.endSec = roundDownSec(Math.min(maxBound, Math.max(cur.endSec, rightDesiredEnd)));

      // Step B: If still shorter than dubDurationSec, borrow gently into left silent slack
      const deficit = targetDur - (cur.endSec - cur.startSec);
      if (deficit > 0.02 && cur.startSec > minBound + 0.02) {
        const borrow = Math.min(0.35, deficit, cur.startSec - minBound);
        cur.startSec = roundUpSec(cur.startSec - borrow);
      }

      cur.endSec = Math.max(roundUpSec(cur.startSec + MIN_CUE_DURATION_SEC), cur.endSec);
    }
  }

  // Pass 4: Final mathematical zero-overlap guarantee after all rounding
  enforceStrictGapInvariant(arranged, gapSec);

  let adjustedCount = 0;
  for (let i = 0; i < arranged.length; i++) {
    if (
      Math.abs(arranged[i].startSec - indexed[i].origStart) > 0.01 ||
      Math.abs(arranged[i].endSec - indexed[i].origEnd) > 0.01
    ) {
      adjustedCount++;
    }
  }

  const maxEndSec = Math.max(safeDuration, ...arranged.map((c) => c.endSec));

  return {
    cues: arranged,
    maxEndSec: roundUpSec(maxEndSec),
    adjustedCount,
  };
}

/**
 * Stretches a single cue to match its ApsaraVox dubbed duration smoothly:
 * uses free right silence first, borrows up to 0.4s of free left silence if needed,
 * and ripples only colliding subsequent cues forward so zero overlaps ever occur.
 */
export function stretchCueWithoutOverlap(
  cues: DramaCue[],
  cueId: string,
  durationSec: number,
  antiOverlap: boolean,
  gapSec = DEFAULT_CUE_GAP_SEC
): { cues: DramaCue[]; maxEndSec: number } {
  const safeGap = Math.max(0, gapSec);
  const safeDuration = Number.isFinite(durationSec) ? Math.max(0, durationSec) : 0;

  if (!antiOverlap) {
    const stretched = cues.map((c) => {
      if (c.id !== cueId || !c.dubDurationSec) return c;
      return {
        ...c,
        endSec: roundUpSec(
          Math.max(c.startSec + MIN_CUE_DURATION_SEC, c.startSec + c.dubDurationSec)
        ),
      };
    });
    const maxEndSec = Math.max(safeDuration, ...stretched.map((c) => c.endSec + 0.5));
    return { cues: stretched, maxEndSec: roundUpSec(maxEndSec) };
  }

  const arranged = cues
    .map((c, idx) => ({ cue: { ...c }, idx }))
    .sort((a, b) => a.cue.startSec - b.cue.startSec || a.idx - b.idx)
    .map((x) => x.cue);

  const targetIdx = arranged.findIndex((c) => c.id === cueId);
  if (targetIdx < 0 || !arranged[targetIdx].dubDurationSec) {
    const res = resolveAllCueOverlaps(arranged, safeDuration, {
      gapSec: safeGap,
      fitToDubDuration: false,
    });
    return { cues: res.cues, maxEndSec: res.maxEndSec };
  }

  const target = arranged[targetIdx];
  const desiredDur = Math.max(MIN_CUE_DURATION_SEC, target.dubDurationSec ?? 0);
  const minLeft = targetIdx > 0 ? roundUpSec(arranged[targetIdx - 1].endSec + safeGap) : 0;
  const maxRightFree =
    targetIdx < arranged.length - 1
      ? roundDownSec(arranged[targetIdx + 1].startSec - safeGap)
      : roundUpSec(Math.max(safeDuration, target.startSec + desiredDur));

  // 1) Expand right into any free gap first
  let nextEnd = roundUpSec(Math.max(target.startSec + MIN_CUE_DURATION_SEC, target.startSec + desiredDur));
  if (nextEnd > maxRightFree && target.startSec > minLeft + 0.02) {
    // 2) Borrow up to 0.4s of silent gap on the left before pushing neighbors
    const deficit = nextEnd - maxRightFree;
    const borrow = Math.min(0.4, deficit, target.startSec - minLeft);
    target.startSec = roundUpSec(target.startSec - borrow);
    nextEnd = roundUpSec(target.startSec + desiredDur);
  }
  target.endSec = nextEnd;

  // 3) Ripple only colliding subsequent cues forward by the minimum gap-safe amount
  for (let i = targetIdx + 1; i < arranged.length; i++) {
    const prev = arranged[i - 1];
    const cur = arranged[i];
    const minAllowedStart = roundUpSec(prev.endSec + safeGap);
    if (cur.startSec < minAllowedStart - EPS) {
      const len = Math.max(MIN_CUE_DURATION_SEC, cur.endSec - cur.startSec);
      cur.startSec = minAllowedStart;
      cur.endSec = roundUpSec(cur.startSec + len);
    } else {
      break;
    }
  }

  // 4) Guarantee zero overlaps across the whole timeline
  enforceStrictGapInvariant(arranged, safeGap);
  const maxEndSec = Math.max(safeDuration, ...arranged.map((c) => c.endSec));
  return { cues: arranged, maxEndSec: roundUpSec(maxEndSec) };
}

export interface AutoSplitCuesOptions {
  /** Target duration (seconds) for each smaller drag-friendly segment. Defaults to 2.6s. */
  targetSegmentSec?: number;
  /** Cues longer than this threshold will automatically be split. Defaults to 3.6s. */
  maxSegmentSec?: number;
  /** Minimum allowed duration (seconds) for any resulting segment. Defaults to 0.75s. */
  minSegmentSec?: number;
  /** Gap (seconds) inserted between newly created segments when anti-overlap is active. */
  gapSec?: number;
  /** Optional waveform envelope peaks used to snap split points into silence valleys. */
  waveformPeaks?: readonly number[];
  /** Sample rate (peaks per second) of waveformPeaks. */
  peaksPerSec?: number;
  /** Optional limit to split only a single cue ID instead of the whole timeline. */
  targetCueId?: string | null;
  /** Maximum segments produced from one long cue. Defaults to 12. */
  maxPartsPerCue?: number;
  /** Optional suffix for deterministic IDs in tests. */
  idSuffix?: string;
}

export interface AutoSplitCuesResult {
  cues: DramaCue[];
  splitCueCount: number;
  createdSegmentCount: number;
  firstNewCueId: string | null;
}

const CLAUSE_SPLIT_RE = /(?<=[។៕៖?!？！。…；;，,、—\n]+)/u;
const KHMER_CHAR_RE = /[\u1780-\u17FF]/u;
const CHINESE_CHAR_RE = /[\u4E00-\u9FFF]/u;

function hasIntlSegmenter(): boolean {
  return typeof Intl !== "undefined" && typeof Intl.Segmenter === "function";
}

function segmentSafeWords(text: string, locale: string): string[] {
  const clean = text.trim();
  if (!clean) return [];
  if (hasIntlSegmenter()) {
    try {
      const seg = new Intl.Segmenter(locale, { granularity: "word" });
      const raw: string[] = [];
      for (const part of seg.segment(clean)) {
        const s = part.segment;
        if (!s) continue;
        if (part.isWordLike || raw.length === 0) {
          raw.push(s);
        } else {
          // Glue trailing punctuation/spaces to previous word so boundaries stay natural
          raw[raw.length - 1] += s;
        }
      }
      return raw.map((w) => w.trim()).filter(Boolean);
    } catch {
      // fall through to whitespace/grapheme fallback
    }
  }
  const bySpace = clean.split(/\s+/).filter(Boolean);
  if (bySpace.length >= 2) return bySpace;
  return Array.from(clean);
}

function splitIntoNaturalClauses(text: string): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const raw = clean
    .split(CLAUSE_SPLIT_RE)
    .map((p) => p.trim())
    .filter(Boolean);
  return raw.length > 0 ? raw : [clean];
}

function weightOfText(text: string): number {
  const stripped = text.replace(/[\s។៕៖?!？！。…；;，,、—]+/gu, "");
  return Math.max(1, stripped.length);
}

/**
 * Splits a Khmer, Chinese, or mixed phrase into `targetParts` natural, balanced segments
 * without tearing Khmer combining marks/coeng clusters or losing any text.
 */
function splitTextIntoBalancedParts(
  rawText: string,
  targetParts: number,
  locale: string
): string[] {
  const clean = (rawText || "").replace(/\s+/g, " ").trim();
  const k = Math.max(1, Math.floor(targetParts));
  if (!clean || k === 1) return [clean];

  const clauses = splitIntoNaturalClauses(clean);

  const packTokens = (tokens: string[], sep: string): string[] => {
    if (tokens.length <= k) {
      return tokens;
    }
    const weights = tokens.map(weightOfText);
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    const result: string[] = [];
    let cursor = 0;

    for (let bucket = 0; bucket < k; bucket++) {
      const remainingBuckets = k - bucket;
      if (remainingBuckets === 1) {
        result.push(tokens.slice(cursor).join(sep).replace(/\s+/g, " ").trim());
        break;
      }
      const maxTake = tokens.length - cursor - (remainingBuckets - 1);
      if (maxTake <= 1) {
        result.push(tokens[cursor].trim());
        cursor += 1;
        continue;
      }
      const remainingWeight = weights.slice(cursor).reduce((a, b) => a + b, 0);
      const targetWeight = Math.max(1, remainingWeight / remainingBuckets);
      let taken = 0;
      let accWeight = 0;
      while (taken < maxTake) {
        const w = weights[cursor + taken];
        const nextAcc = accWeight + w;
        if (taken > 0 && nextAcc - targetWeight > targetWeight - accWeight) {
          break;
        }
        accWeight = nextAcc;
        taken += 1;
        if (accWeight >= targetWeight && totalWeight > 0) break;
      }
      taken = Math.max(1, Math.min(maxTake, taken));
      result.push(tokens.slice(cursor, cursor + taken).join(sep).replace(/\s+/g, " ").trim());
      cursor += taken;
    }
    return result.filter(Boolean);
  };

  if (clauses.length >= k) {
    const joinSep = locale.startsWith("zh") ? "" : " ";
    return packTokens(clauses, joinSep);
  }

  // Not enough punctuation clauses -> split safely on Intl.Segmenter word boundaries
  const words = segmentSafeWords(clean, locale);
  if (words.length >= k) {
    const hasSpaces = /\s/.test(clean);
    const joinSep = locale.startsWith("zh") ? "" : hasSpaces ? " " : "";
    return packTokens(words, joinSep);
  }

  // Very short text with fewer words than target parts: keep intact clauses/words
  return clauses.length > 0 ? clauses : [clean];
}

function detectTextLocale(text: string, fallback: "km" | "zh"): string {
  if (KHMER_CHAR_RE.test(text)) return "km";
  if (CHINESE_CHAR_RE.test(text)) return "zh-CN";
  return fallback;
}

function estimateTargetSegmentCount(
  cue: DramaCue,
  options: Required<Pick<AutoSplitCuesOptions, "targetSegmentSec" | "maxSegmentSec" | "minSegmentSec" | "gapSec" | "maxPartsPerCue">>
): number {
  const start = Number.isFinite(cue.startSec) ? Math.max(0, cue.startSec) : 0;
  const end =
    Number.isFinite(cue.endSec) && cue.endSec > start
      ? cue.endSec
      : start + MIN_CUE_DURATION_SEC;
  const dur = end - start;
  const maxByTime = Math.max(
    1,
    Math.floor((dur + options.gapSec) / (options.minSegmentSec + options.gapSec))
  );
  if (maxByTime < 2) return 1;

  const primaryText = (cue.khmerText || cue.chineseText || "").trim();
  const clauses = splitIntoNaturalClauses(primaryText);
  const byDuration = dur > options.maxSegmentSec ? Math.max(2, Math.round(dur / options.targetSegmentSec)) : 1;
  const byClauses =
    clauses.length >= 2 && dur >= Math.max(1.8, Math.min(clauses.length, 4) * 0.85)
      ? Math.min(clauses.length, Math.max(2, Math.ceil(dur / Math.max(0.95, options.minSegmentSec + 0.35))))
      : 1;
  const denseCharLen = primaryText.replace(/\s+/g, "").length;
  const byLength =
    denseCharLen > 48 && dur >= 2.2
      ? Math.max(2, Math.ceil(denseCharLen / 34))
      : 1;

  const desired = Math.max(byDuration, byClauses, byLength);
  return Math.max(1, Math.min(desired, maxByTime, options.maxPartsPerCue));
}

function splitWordPairsProportionally(
  wordPairs: DramaCue["wordPairs"],
  partCount: number,
  ratios: readonly number[]
): Array<DramaCue["wordPairs"]> {
  if (!wordPairs || wordPairs.length === 0 || partCount <= 1) {
    return Array.from({ length: partCount }, (_, i) => (i === 0 ? wordPairs : undefined));
  }
  const out: Array<DramaCue["wordPairs"]> = [];
  let cursor = 0;
  let cumRatio = 0;
  for (let i = 0; i < partCount; i++) {
    cumRatio += ratios[i] ?? 1 / partCount;
    const isLast = i === partCount - 1;
    const nextCursor = isLast
      ? wordPairs.length
      : Math.max(cursor, Math.min(wordPairs.length, Math.round(cumRatio * wordPairs.length)));
    const slice = wordPairs.slice(cursor, nextCursor);
    out.push(slice.length > 0 ? slice : undefined);
    cursor = nextCursor;
  }
  return out;
}

function clearDubAudioForSplitSegment(cue: DramaCue): DramaCue {
  return {
    ...cue,
    dubAudioBase64: undefined,
    dubAudioUrl: undefined,
    dubDurationSec: undefined,
    dubEngineUsed: undefined,
    isSynthesizing: false,
    synthError: undefined,
    lastSynthKey: undefined,
    translations: undefined,
  };
}

/**
 * Splits a single cue into smaller waveform-aligned segments respecting Khmer/Chinese
 * word and clause boundaries. Returns `[cue]` unchanged if it is already short enough.
 */
export function splitCueIntoSegments(
  cue: DramaCue,
  options?: AutoSplitCuesOptions
): DramaCue[] {
  const targetSegmentSec = Math.max(0.9, options?.targetSegmentSec ?? 2.6);
  const maxSegmentSec = Math.max(targetSegmentSec, options?.maxSegmentSec ?? 3.6);
  const minSegmentSec = Math.max(MIN_CUE_DURATION_SEC, options?.minSegmentSec ?? 0.75);
  const gapSec = Math.max(0, options?.gapSec ?? DEFAULT_CUE_GAP_SEC);
  const maxPartsPerCue = Math.max(2, options?.maxPartsPerCue ?? 12);

  const count = estimateTargetSegmentCount(cue, {
    targetSegmentSec,
    maxSegmentSec,
    minSegmentSec,
    gapSec,
    maxPartsPerCue,
  });
  if (count <= 1) return [cue];

  const start = Number.isFinite(cue.startSec) ? Math.max(0, cue.startSec) : 0;
  const end =
    Number.isFinite(cue.endSec) && cue.endSec > start
      ? cue.endSec
      : start + MIN_CUE_DURATION_SEC;

  const khLocale = detectTextLocale(cue.khmerText || "", "km");
  const zhLocale = detectTextLocale(cue.chineseText || "", "zh");
  const khPartsRaw = splitTextIntoBalancedParts(cue.khmerText || "", count, khLocale);
  const zhPartsRaw = splitTextIntoBalancedParts(cue.chineseText || "", count, zhLocale);

  // Use the highest non-empty split count achieved while staying within time capacity
  const actualCount = Math.max(
    cue.khmerText?.trim() ? khPartsRaw.length : 1,
    cue.chineseText?.trim() ? zhPartsRaw.length : 1,
    !cue.khmerText?.trim() && !cue.chineseText?.trim() ? count : 1
  );
  if (actualCount <= 1) return [cue];

  const khParts =
    cue.khmerText?.trim()
      ? splitTextIntoBalancedParts(cue.khmerText, actualCount, khLocale)
      : Array.from({ length: actualCount }, () => "");
  const zhParts =
    cue.chineseText?.trim()
      ? splitTextIntoBalancedParts(cue.chineseText, actualCount, zhLocale)
      : Array.from({ length: actualCount }, () => "");

  const weights = Array.from({ length: actualCount }, (_, i) =>
    weightOfText(khParts[i] || zhParts[i] || "x")
  );
  const totalWeight = weights.reduce((a, b) => a + b, 0) || actualCount;
  const ratios = weights.map((w) => w / totalWeight);

  const peaks = options?.waveformPeaks;
  const peaksPerSec = options?.peaksPerSec ?? 0;
  const useWave = Boolean(peaks && peaks.length >= 6 && peaksPerSec > 0);
  const gapHalf = gapSec * 0.5;
  const totalDur = end - start;

  // Compute cut timestamps inside [start, end], snapping to quiet waveform valleys when available
  const cutTimes: number[] = [];
  let prevBoundary = start;
  let cumulativeRatio = 0;

  for (let i = 0; i < actualCount - 1; i++) {
    cumulativeRatio += ratios[i];
    const ideal = start + totalDur * cumulativeRatio;
    const minCut = prevBoundary + minSegmentSec + gapHalf;
    const remainingAfter = actualCount - (i + 1);
    const maxCut = end - remainingAfter * minSegmentSec - (remainingAfter - 0.5) * gapSec;

    let chosen = Math.max(minCut, Math.min(maxCut, ideal));
    if (useWave && peaks && maxCut > minCut + 0.04) {
      const searchLo = Math.max(minCut, chosen - 0.55);
      const searchHi = Math.min(maxCut, chosen + 0.55);
      const valley = findQuietValleySec(peaks, peaksPerSec, searchLo, searchHi);
      if (valley !== null) {
        chosen = Math.max(minCut, Math.min(maxCut, valley));
      }
    }
    chosen = roundSec(chosen);
    cutTimes.push(chosen);
    prevBoundary = chosen + gapHalf;
  }

  const pairSlices = splitWordPairsProportionally(cue.wordPairs, actualCount, ratios);
  const suffix = options?.idSuffix ? `_${options.idSuffix}` : "";
  const segments: DramaCue[] = [];

  for (let i = 0; i < actualCount; i++) {
    const segStart = i === 0 ? roundSec(start) : roundUpSec(cutTimes[i - 1] + gapHalf);
    const segEnd =
      i === actualCount - 1
        ? roundDownSec(end)
        : roundDownSec(cutTimes[i] - gapHalf);
    const safeSegStart = segStart;
    const safeSegEnd = Math.max(roundUpSec(safeSegStart + MIN_CUE_DURATION_SEC), segEnd);
    const base = clearDubAudioForSplitSegment(cue);
    segments.push({
      ...base,
      id: `${cue.id}_p${i + 1}${suffix}`,
      startSec: safeSegStart,
      endSec: safeSegEnd,
      khmerText: khParts[i] ?? "",
      chineseText: zhParts[i] ?? "",
      wordPairs: pairSlices[i],
    });
  }

  // Clamp outer end inside original cue end when possible and keep strictly gap-safe
  for (let i = 1; i < segments.length; i++) {
    const prev = segments[i - 1];
    const cur = segments[i];
    const minStart = roundUpSec(prev.endSec + gapSec);
    if (cur.startSec < minStart - EPS) {
      cur.startSec = minStart;
      if (cur.endSec < cur.startSec + MIN_CUE_DURATION_SEC) {
        cur.endSec = roundUpSec(cur.startSec + MIN_CUE_DURATION_SEC);
      }
    }
  }
  const last = segments[segments.length - 1];
  if (last && last.endSec > end + 0.02) {
    last.endSec = Math.max(roundUpSec(last.startSec + MIN_CUE_DURATION_SEC), roundDownSec(end));
  }

  return segments;
}

/**
 * Splits a single cue manually at `splitAtSec` (e.g., at the playhead), dividing Khmer/Chinese
 * text and wordPairs proportionally instead of duplicating the entire sentence on both halves.
 */
export function splitCueAtTime(
  cue: DramaCue,
  splitAtSec: number,
  options?: { gapSec?: number; newSecondId?: string }
): [DramaCue, DramaCue] {
  const start = Number.isFinite(cue.startSec) ? Math.max(0, cue.startSec) : 0;
  const end =
    Number.isFinite(cue.endSec) && cue.endSec > start
      ? cue.endSec
      : start + MIN_CUE_DURATION_SEC * 2;
  const gapSec = Math.max(0, options?.gapSec ?? 0.08);
  const gapHalf = gapSec * 0.5;
  const minCut = start + MIN_CUE_DURATION_SEC + gapHalf;
  const maxCut = end - MIN_CUE_DURATION_SEC - gapHalf;
  const clampedCut =
    maxCut >= minCut
      ? Math.max(minCut, Math.min(maxCut, splitAtSec))
      : (start + end) * 0.5;

  const firstEnd = roundDownSec(Math.max(start + MIN_CUE_DURATION_SEC, clampedCut - gapHalf));
  const secondStart = roundUpSec(Math.min(end - MIN_CUE_DURATION_SEC, Math.max(firstEnd + gapSec, clampedCut + gapHalf)));
  const ratioFirst = Math.max(0.15, Math.min(0.85, (clampedCut - start) / Math.max(0.1, end - start)));

  const khLocale = detectTextLocale(cue.khmerText || "", "km");
  const zhLocale = detectTextLocale(cue.chineseText || "", "zh");
  const khParts = cue.khmerText?.trim()
    ? splitTextIntoBalancedParts(cue.khmerText, 2, khLocale)
    : ["", ""];
  const zhParts = cue.chineseText?.trim()
    ? splitTextIntoBalancedParts(cue.chineseText, 2, zhLocale)
    : ["", ""];
  const pairSlices = splitWordPairsProportionally(cue.wordPairs, 2, [ratioFirst, 1 - ratioFirst]);

  const base = clearDubAudioForSplitSegment(cue);
  const first: DramaCue = {
    ...base,
    endSec: firstEnd,
    khmerText: khParts[0] ?? cue.khmerText,
    chineseText: zhParts[0] ?? cue.chineseText,
    wordPairs: pairSlices[0],
  };
  const second: DramaCue = {
    ...base,
    id: options?.newSecondId ?? `cue_${Date.now()}`,
    startSec: secondStart,
    endSec: Math.max(roundUpSec(secondStart + MIN_CUE_DURATION_SEC), roundDownSec(end)),
    khmerText: khParts.length >= 2 ? khParts.slice(1).join(" ").trim() : cue.khmerText,
    chineseText: zhParts.length >= 2 ? zhParts.slice(1).join("").trim() : cue.chineseText,
    wordPairs: pairSlices[1],
  };

  return [first, second];
}

/**
 * Counts how many cues on the Timeline qualify to be automatically split into smaller segments.
 */
export function countSplittableCues(
  cues: readonly DramaCue[],
  options?: Omit<AutoSplitCuesOptions, "targetCueId">
): number {
  const targetSegmentSec = Math.max(0.9, options?.targetSegmentSec ?? 2.6);
  const maxSegmentSec = Math.max(targetSegmentSec, options?.maxSegmentSec ?? 3.6);
  const minSegmentSec = Math.max(MIN_CUE_DURATION_SEC, options?.minSegmentSec ?? 0.75);
  const gapSec = Math.max(0, options?.gapSec ?? DEFAULT_CUE_GAP_SEC);
  const maxPartsPerCue = Math.max(2, options?.maxPartsPerCue ?? 12);

  let count = 0;
  for (const cue of cues) {
    if (
      estimateTargetSegmentCount(cue, {
        targetSegmentSec,
        maxSegmentSec,
        minSegmentSec,
        gapSec,
        maxPartsPerCue,
      }) > 1
    ) {
      count += 1;
    }
  }
  return count;
}

/**
 * Automatically splits all eligible long or multi-clause cues on the Timeline into smaller,
 * waveform-aligned segments so users can easily drag and stretch text along speech bursts.
 */
export function autoSplitCuesForWaveform(
  cues: DramaCue[],
  options?: AutoSplitCuesOptions
): AutoSplitCuesResult {
  if (cues.length === 0) {
    return { cues: [], splitCueCount: 0, createdSegmentCount: 0, firstNewCueId: null };
  }

  const targetCueId = options?.targetCueId ?? null;
  const resultCues: DramaCue[] = [];
  let splitCueCount = 0;
  let createdSegmentCount = 0;
  let firstNewCueId: string | null = null;

  for (const cue of cues) {
    if (targetCueId && cue.id !== targetCueId) {
      resultCues.push(cue);
      continue;
    }
    const parts = splitCueIntoSegments(cue, options);
    if (parts.length > 1) {
      splitCueCount += 1;
      createdSegmentCount += parts.length;
      if (!firstNewCueId) firstNewCueId = parts[0].id;
    }
    resultCues.push(...parts);
  }

  resultCues.sort((a, b) => a.startSec - b.startSec || a.endSec - b.endSec);

  return {
    cues: resultCues,
    splitCueCount,
    createdSegmentCount,
    firstNewCueId,
  };
}

