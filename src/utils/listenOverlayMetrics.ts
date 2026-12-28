export interface ListenPercentInput {
  mode: "file" | "live" | "synthesize" | "render";
  completedChunks?: number;
  totalChunks?: number;
  liveLevel?: number;
  progressPct?: number;
}

export interface ListenCircleGeometry {
  cx: number;
  cy: number;
  ringR: number;
  outerHaloR: number;
  innerHairR: number;
  innerDiscR: number;
  dollSizePx: number;
  pctFontPx: number;
  unitFontPx: number;
}

export function computeListenDisplayPercent(input: ListenPercentInput): number {
  if (
    typeof input.progressPct === "number" &&
    Number.isFinite(input.progressPct)
  ) {
    return Math.min(100, Math.max(0, Math.round(input.progressPct)));
  }
  const hasChunks =
    typeof input.totalChunks === "number" &&
    Number.isFinite(input.totalChunks) &&
    input.totalChunks > 0;
  if (hasChunks) {
    const done = Number.isFinite(input.completedChunks)
      ? Math.max(0, input.completedChunks ?? 0)
      : 0;
    return Math.min(100, Math.max(0, Math.round((done / input.totalChunks!) * 100)));
  }
  if (input.mode === "live") {
    const lvl = Number.isFinite(input.liveLevel) ? input.liveLevel ?? 0 : 0;
    return Math.min(100, Math.max(0, Math.round(lvl * 100)));
  }
  return 0;
}

/**
 * Computes the real milestone target percent (1..100) and soft trickle ceiling (<=99)
 * for the Listen & Split Phrases ("file") overlay so the counter always starts at 1%,
 * advances monotonically while waiting on slow chunks, and finishes cleanly at 100%.
 */
export function computeFileListenProgressBounds(input: {
  completedChunks?: number;
  totalChunks?: number;
  progressPct?: number;
  phrasesFound?: number;
}): { floorPct: number; ceilingPct: number; isComplete: boolean } {
  // Explicit 100% completion always wins
  if (
    typeof input.progressPct === "number" &&
    Number.isFinite(input.progressPct) &&
    input.progressPct >= 100
  ) {
    return { floorPct: 100, ceilingPct: 100, isComplete: true };
  }

  const hasChunks =
    typeof input.totalChunks === "number" &&
    Number.isFinite(input.totalChunks) &&
    input.totalChunks > 0;

  if (!hasChunks) {
    // Analyzing waveform or text-only translation (no chunk total yet)
    if (
      typeof input.progressPct === "number" &&
      Number.isFinite(input.progressPct)
    ) {
      const clamped = Math.min(99, Math.max(1, Math.round(input.progressPct)));
      return {
        floorPct: clamped,
        ceilingPct: Math.min(18, Math.max(clamped, 12)),
        isComplete: false,
      };
    }
    return { floorPct: 1, ceilingPct: 12, isComplete: false };
  }

  const total = Math.max(1, input.totalChunks!);
  const done = Math.min(
    total,
    Math.max(0, Number.isFinite(input.completedChunks) ? input.completedChunks! : 0)
  );

  // All chunks finished: either post-chunk story alignment (93..99%) or complete (100%)
  if (done >= total) {
    if (
      typeof input.progressPct === "number" &&
      Number.isFinite(input.progressPct) &&
      input.progressPct < 100
    ) {
      const alignFloor = Math.min(99, Math.max(92, Math.round(input.progressPct)));
      return { floorPct: alignFloor, ceilingPct: 99, isComplete: false };
    }
    return { floorPct: 100, ceilingPct: 100, isComplete: true };
  }

  // Strictly bound trickle within the CURRENT chunk slice (1..92%) so 99% never appears prematurely
  const chunkSpanPct = 92;
  const perChunkPct = chunkSpanPct / total;
  const sliceStart = Math.max(1, Math.round(1 + (done / total) * (chunkSpanPct - 1)));
  const sliceEnd = Math.min(
    92,
    Math.max(sliceStart, Math.round(1 + ((done + 1) / total) * (chunkSpanPct - 1)) - 1)
  );

  const phraseNudge = Math.min(
    Math.max(0, Math.floor(perChunkPct * 0.35)),
    Math.max(0, Math.min(input.phrasesFound ?? 0, 5))
  );
  const explicitFloor =
    typeof input.progressPct === "number" && Number.isFinite(input.progressPct)
      ? Math.round(input.progressPct)
      : sliceStart;
  const floorPct = Math.min(
    sliceEnd,
    Math.max(sliceStart, Math.max(explicitFloor, sliceStart + (done === 0 ? phraseNudge : 0)))
  );
  const ceilingPct = Math.min(92, Math.max(floorPct, sliceEnd));

  return { floorPct, ceilingPct, isComplete: false };
}

/**
 * Advances a monotonic 1..100 integer percentage one step closer to target/ceiling
 * without ever going backwards or prematurely hitting 100% before completion.
 */
export function advanceSmoothListenPercent(
  currentPct: number,
  bounds: { floorPct: number; ceilingPct: number; isComplete: boolean }
): number {
  const safeCurrent = Math.min(100, Math.max(1, Math.round(currentPct || 1)));
  if (bounds.isComplete) {
    if (safeCurrent >= 100) return 100;
    const gap = 100 - safeCurrent;
    const step = Math.max(1, Math.ceil(gap * 0.35));
    return Math.min(100, safeCurrent + step);
  }
  if (safeCurrent < bounds.floorPct) {
    const gap = bounds.floorPct - safeCurrent;
    const step = Math.max(1, Math.ceil(gap * 0.4));
    return Math.min(99, safeCurrent + step);
  }
  if (safeCurrent < bounds.ceilingPct) {
    return Math.min(bounds.ceilingPct, safeCurrent + 1);
  }
  return Math.min(99, safeCurrent);
}

export function computeListenCircleGeometry(
  rawWidth: number,
  rawHeight: number
): ListenCircleGeometry {
  const width = Math.max(240, Number.isFinite(rawWidth) ? rawWidth : 640);
  const height = Math.max(180, Number.isFinite(rawHeight) ? rawHeight : 360);
  const minDim = Math.min(width, height);

  // Reserve top bar (~44px) and bottom headline/status area (~24% of height)
  const usableHeight = Math.max(120, height * 0.62);
  const maxRingByHeight = usableHeight * 0.48;
  const maxRingByWidth = width * 0.34;
  const ringR = Math.round(
    Math.max(66, Math.min(156, minDim * 0.275, maxRingByHeight, maxRingByWidth))
  );

  const cx = width * 0.5;
  // Slightly above center so outer ring ticks clear the 3-line bottom caption block cleanly
  const cy = Math.max(ringR + 46, height * 0.425);
  const innerDiscR = Math.max(58, ringR - 7);
  const outerHaloR = ringR * 1.13;
  const innerHairR = ringR * 0.895;

  // Size doll mascot & large percentage numeral to sit harmoniously inside the inner circle
  const dollSizePx = Math.round(Math.max(58, Math.min(136, innerDiscR * 0.92)));
  const pctFontPx = Math.round(Math.max(30, Math.min(62, innerDiscR * 0.42)));
  const unitFontPx = Math.round(Math.max(16, Math.min(30, pctFontPx * 0.5)));

  return {
    cx,
    cy,
    ringR,
    outerHaloR,
    innerHairR,
    innerDiscR,
    dollSizePx,
    pctFontPx,
    unitFontPx,
  };
}
