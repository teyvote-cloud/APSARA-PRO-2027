import {
  normalizeTextMaskConfig,
  updateTextMaskRegion,
  type SourceNormalizedTextBox,
  type TextMaskConfig,
} from "./textMaskHelpers.ts";
import type { SubtitleTransform, VideoFitMode } from "../types/drama";

export type SmartSubtitleSource =
  | "gemini-vision"
  | "local-cv"
  | "text-mask"
  | "fallback";

export interface DetectedSubtitleBox {
  found: boolean;
  xPct: number;
  yPct: number;
  widthPct: number;
  heightPct: number;
  lineCount: number;
  confidence: number;
  source: SmartSubtitleSource;
  noteKm: string;
}

export interface StageVideoRect {
  dx: number;
  dy: number;
  dw: number;
  dh: number;
  canvasW: number;
  canvasH: number;
}

export interface SmartSubtitleAlignResult {
  box: DetectedSubtitleBox;
  transform: SubtitleTransform;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function round1(value: number): number {
  return Number(value.toFixed(1));
}

/**
 * Computes the exact destination rectangle of source video pixels inside the rendered stage,
 * matching CSS object-contain ("blur-fit") and object-cover ("crop-fill").
 */
export function computeStageVideoRect(
  stageW: number,
  stageH: number,
  videoW: number,
  videoH: number,
  videoFitMode: VideoFitMode
): StageVideoRect {
  const safeStageW = Math.max(1, stageW);
  const safeStageH = Math.max(1, stageH);
  const safeVideoW = Math.max(1, videoW);
  const safeVideoH = Math.max(1, videoH);

  const scale =
    videoFitMode === "crop-fill"
      ? Math.max(safeStageW / safeVideoW, safeStageH / safeVideoH)
      : Math.min(safeStageW / safeVideoW, safeStageH / safeVideoH);

  const dw = safeVideoW * scale;
  const dh = safeVideoH * scale;
  const dx = (safeStageW - dw) / 2;
  const dy = (safeStageH - dh) / 2;

  return {
    dx,
    dy,
    dw,
    dh,
    canvasW: safeStageW,
    canvasH: safeStageH,
  };
}

/**
 * Sanitizes and clamps any detected subtitle bounding box into safe stage percentages.
 */
export function normalizeDetectedSubtitleBox(
  raw: Partial<DetectedSubtitleBox> & { found?: boolean }
): DetectedSubtitleBox {
  const found = Boolean(raw.found);
  const widthPct = round1(clamp(Number(raw.widthPct) || 72, 10, 96));
  const heightPct = round1(clamp(Number(raw.heightPct) || 8.5, 2.8, 34));
  let xPct = round1(clamp(Number(raw.xPct) || 50, 8, 92));
  if (Math.abs(xPct - 50) <= 6) {
    xPct = 50;
  }
  const yPct = round1(clamp(Number(raw.yPct) || 84, 8, 94));
  const lineCount = Math.max(1, Math.min(3, Math.round(Number(raw.lineCount) || 1)));
  const confidence = Number(clamp(Number(raw.confidence) || 0, 0, 1).toFixed(2));
  const source: SmartSubtitleSource =
    raw.source === "gemini-vision" ||
    raw.source === "local-cv" ||
    raw.source === "text-mask"
      ? raw.source
      : "fallback";
  const noteKm =
    typeof raw.noteKm === "string" && raw.noteKm.trim()
      ? raw.noteKm.trim()
      : found
      ? `បានរកឃើញអក្សរវីដេអូដើមនៅ Y ${Math.round(yPct)}%`
      : "មិនទាន់ឃើញអក្សរដើមច្បាស់ — ប្រើទីតាំងស្តង់ដា";

  return {
    found,
    xPct,
    yPct,
    widthPct,
    heightPct,
    lineCount,
    confidence,
    source,
    noteKm,
  };
}

/**
 * Converts a detected original subtitle box into an optimal SubtitleTransform
 * so Khmer subtitles sit cleanly directly on top of the original video text.
 */
export function computeSubtitleTransformFromBox(
  box: DetectedSubtitleBox,
  options?: {
    currentScale?: number;
    preserveScale?: boolean;
  }
): SubtitleTransform {
  const xPct = round1(
    Math.abs(box.xPct - 50) <= 5 ? 50 : clamp(box.xPct, 10, 90)
  );
  const yPct = round1(clamp(box.yPct, 10, 93));

  if (options?.preserveScale && Number.isFinite(options.currentScale)) {
    return {
      xPct,
      yPct,
      scale: Number(clamp(options.currentScale!, 0.6, 2.2).toFixed(2)),
    };
  }

  // Size Khmer subtitle proportionally to the original hardcoded text height
  const targetScaleFromHeight =
    box.lineCount >= 2 ? 0.94 + Math.min(0.32, (box.heightPct - 9) * 0.035) : 0.88 + Math.min(0.34, (box.heightPct - 4.5) * 0.045);
  const scale = Number(clamp(targetScaleFromHeight, 0.82, 1.32).toFixed(2));

  return { xPct, yPct, scale };
}

/**
 * Converts a stage-percentage box into normalized coordinates (0..1) relative to the
 * actual SOURCE video pixels, so changing frame aspect/fit re-projects accurately.
 */
export function stageBoxToSourceNormalizedBox(
  box: { xPct: number; yPct: number; widthPct: number; heightPct: number; lineCount?: number },
  stageRect: StageVideoRect,
  videoFlipH = false
): SourceNormalizedTextBox {
  const safeW = Math.max(1, stageRect.dw);
  const safeH = Math.max(1, stageRect.dh);
  const stageCenterX = (box.xPct / 100) * stageRect.canvasW;
  const stageCenterY = (box.yPct / 100) * stageRect.canvasH;
  const stageBoxW = (box.widthPct / 100) * stageRect.canvasW;
  const stageBoxH = (box.heightPct / 100) * stageRect.canvasH;

  let xNorm = clamp((stageCenterX - stageRect.dx) / safeW, 0.04, 0.96);
  if (videoFlipH) {
    xNorm = 1 - xNorm;
  }
  const yNorm = clamp((stageCenterY - stageRect.dy) / safeH, 0.04, 0.96);
  const wNorm = clamp(stageBoxW / safeW, 0.08, 0.98);
  const hNorm = clamp(stageBoxH / safeH, 0.03, 0.42);

  return {
    xNorm: Number(xNorm.toFixed(4)),
    yNorm: Number(yNorm.toFixed(4)),
    wNorm: Number(wNorm.toFixed(4)),
    hNorm: Number(hNorm.toFixed(4)),
    lineCount: box.lineCount,
  };
}

/**
 * Projects a source-video normalized text box into exact stage-percentage coordinates
 * for any target aspect ratio (9:16, 16:9, 4:5, 1:1) and fit mode (blur-fit / crop-fill).
 */
export function sourceNormalizedBoxToStageBox(
  sourceBox: SourceNormalizedTextBox,
  stageRect: StageVideoRect,
  videoFlipH = false
): DetectedSubtitleBox {
  const xN = videoFlipH ? 1 - sourceBox.xNorm : sourceBox.xNorm;
  const cxPx = stageRect.dx + xN * stageRect.dw;
  const cyPx = stageRect.dy + sourceBox.yNorm * stageRect.dh;
  const wPx = sourceBox.wNorm * stageRect.dw;
  const hPx = sourceBox.hNorm * stageRect.dh;

  // Clip width/height cleanly to visible stage frame in crop-fill mode
  const rawLeft = clamp(cxPx - wPx / 2, 0, stageRect.canvasW);
  const rawRight = clamp(cxPx + wPx / 2, 0, stageRect.canvasW);
  const rawTop = clamp(cyPx - hPx / 2, 0, stageRect.canvasH);
  const rawBottom = clamp(cyPx + hPx / 2, 0, stageRect.canvasH);

  const visW = Math.max(8, rawRight - rawLeft);
  const visH = Math.max(6, rawBottom - rawTop);
  const xPctRaw = ((rawLeft + visW / 2) / stageRect.canvasW) * 100;
  const yPct = ((rawTop + visH / 2) / stageRect.canvasH) * 100;
  const widthPct = (visW / stageRect.canvasW) * 100;
  const heightPct = (visH / stageRect.canvasH) * 100;

  return normalizeDetectedSubtitleBox({
    found: true,
    xPct: Math.abs(xPctRaw - 50) <= 5 ? 50 : xPctRaw,
    yPct,
    widthPct,
    heightPct,
    lineCount: sourceBox.lineCount ?? (sourceBox.hNorm >= 0.11 ? 2 : 1),
    confidence: 0.9,
    source: "text-mask",
    noteKm: `បានតម្រង់ផ្ទាំងលុបអក្សរដើមស្វ័យប្រវត្តិ (Y ${Math.round(yPct)}%)`,
  });
}

export function computeAutoMaskSizeFromBox(box: {
  widthPct: number;
  heightPct: number;
}): { widthPct: number; heightPct: number } {
  // Single proportional feather-aware margin around the detected original text bounds
  const padW = Math.max(3, Math.min(7, box.widthPct * 0.06));
  const padH = Math.max(1.2, Math.min(3.5, box.heightPct * 0.24));
  return {
    widthPct: round1(clamp(box.widthPct + padW, 14, 98)),
    heightPct: round1(clamp(box.heightPct + padH, 3.6, 30)),
  };
}

/**
 * Computes a TextMaskConfig update that positions the primary feathered eraser patch
 * directly behind the detected original subtitle box while preserving extra panels.
 * Automatically sizes widthPct & heightPct to tightly match the original text size.
 */
export function applySubtitleBoxToTextMask(
  currentMask: TextMaskConfig,
  box: DetectedSubtitleBox,
  options?: {
    stageRect?: StageVideoRect | null;
    videoFlipH?: boolean;
    preserveAutoAlign?: boolean;
    enable?: boolean;
  }
): TextMaskConfig {
  const norm = normalizeTextMaskConfig(currentMask);
  const primaryId = norm.regions[0]?.id ?? "mask-1";
  const fittedSize = computeAutoMaskSizeFromBox(box);
  const nextW = fittedSize.widthPct;
  const nextH = fittedSize.heightPct;
  const nextX = round1(Math.abs(box.xPct - 50) <= 5 ? 50 : clamp(box.xPct, 8, 92));
  const nextY = round1(clamp(box.yPct, 8, 94));
  const shouldEnable = options?.enable !== false;

  const updated = updateTextMaskRegion(
    { ...norm, enabled: shouldEnable },
    primaryId,
    {
      enabled: shouldEnable,
      positionPreset: "custom",
      xPct: nextX,
      yPct: nextY,
      widthPct: nextW,
      heightPct: nextH,
      blurStrength: Math.max(18, norm.regions[0]?.blurStrength ?? 22),
      featherPct: Math.min(30, Math.max(18, norm.regions[0]?.featherPct ?? 24)),
      opacity: Math.max(0.92, norm.regions[0]?.opacity ?? 0.96),
    }
  );

  const nextSourceTextBox = options?.stageRect
    ? stageBoxToSourceNormalizedBox(
        {
          xPct: nextX,
          yPct: nextY,
          widthPct: nextW,
          heightPct: nextH,
          lineCount: box.lineCount,
        },
        options.stageRect,
        options.videoFlipH
      )
    : currentMask.sourceTextBox ?? null;

  return {
    ...updated,
    enabled: shouldEnable,
    autoAlign: options?.preserveAutoAlign ? currentMask.autoAlign !== false : true,
    sourceTextBox: nextSourceTextBox,
  };
}

/**
 * Re-projects a smart TextMaskConfig onto the exact stage coordinates for a given
 * output resolution and fit mode (used in both live Stage preview and MP4 export).
 */
export function reprojectTextMaskConfigForStage(
  config: TextMaskConfig | null | undefined,
  stageW: number,
  stageH: number,
  videoW: number | undefined,
  videoH: number | undefined,
  videoFitMode: VideoFitMode,
  videoFlipH = false
): TextMaskConfig {
  const norm = normalizeTextMaskConfig(config);
  if (!norm.enabled || norm.autoAlign === false) {
    return norm;
  }
  if (!videoW || !videoH || videoW <= 0 || videoH <= 0 || stageW <= 0 || stageH <= 0) {
    return norm;
  }

  const stageRect = computeStageVideoRect(stageW, stageH, videoW, videoH, videoFitMode);
  const targetBox = norm.sourceTextBox
    ? sourceNormalizedBoxToStageBox(norm.sourceTextBox, stageRect, videoFlipH)
    : computeFallbackSubtitleBox(stageRect);

  const primary = norm.regions[0];
  if (!primary) return norm;

  const updated = updateTextMaskRegion(norm, primary.id, {
    positionPreset: "custom",
    xPct: round1(Math.abs(targetBox.xPct - 50) <= 5 ? 50 : clamp(targetBox.xPct, 8, 92)),
    yPct: round1(clamp(targetBox.yPct, 8, 94)),
    widthPct: round1(clamp(targetBox.widthPct, 14, 98)),
    heightPct: round1(clamp(targetBox.heightPct, 3.6, 30)),
  });
  return {
    ...updated,
    autoAlign: true,
    sourceTextBox: norm.sourceTextBox ?? null,
  };
}

/**
 * Computes a smart fallback subtitle position based on the visible video frame rect
 * (crucial when a 16:9 video sits inside a 9:16 TikTok blur-fit frame, or vice versa).
 */
export function computeFallbackSubtitleBox(
  stageRect?: StageVideoRect | null
): DetectedSubtitleBox {
  if (!stageRect || stageRect.canvasH <= 0 || stageRect.canvasW <= 0) {
    return normalizeDetectedSubtitleBox({
      found: false,
      xPct: 50,
      yPct: 84,
      widthPct: 76,
      heightPct: 10,
      lineCount: 1,
      confidence: 0.25,
      source: "fallback",
      noteKm: "ប្រើទីតាំងអក្សររត់ស្តង់ដា (Y 84%)",
    });
  }

  const visTop = clamp(stageRect.dy, 0, stageRect.canvasH);
  const visBottom = clamp(stageRect.dy + stageRect.dh, 0, stageRect.canvasH);
  const visLeft = clamp(stageRect.dx, 0, stageRect.canvasW);
  const visRight = clamp(stageRect.dx + stageRect.dw, 0, stageRect.canvasW);
  const visW = Math.max(1, visRight - visLeft);
  const visH = Math.max(1, visBottom - visTop);
  const videoAspect = stageRect.dw / Math.max(1, stageRect.dh);

  // Typical Chinese drama subtitle vertical placement within the actual video image:
  // Portrait 9:16 dramas place subs higher (~78% of video height) to clear app UI;
  // Widescreen 16:9 dramas place subs lower (~87% of video height).
  const relY = videoAspect < 0.8 ? 0.78 : videoAspect > 1.3 ? 0.87 : 0.83;
  const xPct = ((visLeft + visW / 2) / stageRect.canvasW) * 100;
  const yPct = ((visTop + visH * relY) / stageRect.canvasH) * 100;
  const widthPct = clamp((visW * 0.72) / stageRect.canvasW * 100, 24, 92);
  const heightPct = clamp((visH * (videoAspect < 0.8 ? 0.075 : 0.1)) / stageRect.canvasH * 100, 3.6, 15);

  return normalizeDetectedSubtitleBox({
    found: false,
    xPct,
    yPct,
    widthPct,
    heightPct,
    lineCount: 1,
    confidence: 0.3,
    source: "fallback",
    noteKm: `តម្រង់តាមសមាមាត្រវីដេអូ (Y ${Math.round(yPct)}%)`,
  });
}

export interface MinimalImageFrame {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

/**
 * Fast, deterministic multi-frame computer vision detector for hardcoded video subtitles.
 * Scans only inside `stageRect` (ignoring blurred letterbox/pillarbox backgrounds),
 * scoring bright high-contrast stroke transitions with temporal change weighting so
 * moving subtitles stand out cleanly from static logos or watermarks.
 */
export function detectSubtitleBandFromFrames(
  frames: MinimalImageFrame[],
  stageRect?: StageVideoRect | null
): DetectedSubtitleBox {
  if (!frames || frames.length === 0) {
    return computeFallbackSubtitleBox(stageRect);
  }

  const ref = frames[0];
  const W = ref.width;
  const H = ref.height;
  if (W < 32 || H < 32) {
    return computeFallbackSubtitleBox(stageRect);
  }

  // Visible video content bounds inside frame buffer coordinates
  const rx0 = stageRect
    ? Math.floor(clamp(stageRect.dx / stageRect.canvasW, 0, 0.9) * W)
    : 0;
  const rx1 = stageRect
    ? Math.ceil(clamp((stageRect.dx + stageRect.dw) / stageRect.canvasW, 0.1, 1) * W)
    : W;
  const ry0 = stageRect
    ? Math.floor(clamp(stageRect.dy / stageRect.canvasH, 0, 0.9) * H)
    : 0;
  const ry1 = stageRect
    ? Math.ceil(clamp((stageRect.dy + stageRect.dh) / stageRect.canvasH, 0.1, 1) * H)
    : H;

  const visW = Math.max(16, rx1 - rx0);
  const visH = Math.max(16, ry1 - ry0);

  // Scan lower 52%..96% of actual video frame for hardcoded dialogue subtitles
  const scanX0 = Math.max(rx0, Math.floor(rx0 + visW * 0.05));
  const scanX1 = Math.min(rx1 - 2, Math.ceil(rx0 + visW * 0.95));
  const scanY0 = Math.max(ry0 + 1, Math.floor(ry0 + visH * 0.52));
  const scanY1 = Math.min(ry1 - 2, Math.ceil(ry0 + visH * 0.96));
  const scanW = Math.max(8, scanX1 - scanX0);
  const scanH = Math.max(8, scanY1 - scanY0);

  const rowScore = new Float32Array(H);
  const rowCenterXSum = new Float32Array(H);
  const rowWeightSum = new Float32Array(H);
  const colScore = new Float32Array(W);
  const perRowColHit = new Float32Array(H * W);

  const validFrames = frames.filter((f) => f.width === W && f.height === H);
  const numFrames = validFrames.length;
  if (numFrames === 0) return computeFallbackSubtitleBox(stageRect);

  // Precompute luminance arrays for temporal contrast scoring
  const lums = validFrames.map((f) => {
    const arr = new Float32Array(W * H);
    const d = f.data;
    for (let y = scanY0 - 1; y <= scanY1 + 1; y++) {
      if (y < 0 || y >= H) continue;
      let idx = y * W + scanX0;
      for (let x = scanX0; x <= scanX1; x++, idx++) {
        const p = idx * 4;
        arr[idx] = d[p] * 0.299 + d[p + 1] * 0.587 + d[p + 2] * 0.114;
      }
    }
    return arr;
  });

  for (let y = scanY0; y <= scanY1; y++) {
    let totalRowEvidence = 0;
    const rowOff = y * W;
    const rowCenterBonus = (() => {
      // Gently prefer typical subtitle band (~70%..92% of actual video)
      const rel = (y - ry0) / visH;
      if (rel >= 0.72 && rel <= 0.92) return 1.18;
      if (rel >= 0.62 && rel < 0.72) return 1.0;
      return 0.85;
    })();

    for (let x = scanX0; x <= scanX1; x++) {
      const idx = rowOff + x;
      let maxStroke = 0;
      let strokeFrames = 0;
      let minLum = 255;
      let maxLum = 0;

      for (let fi = 0; fi < numFrames; fi++) {
        const lumArr = lums[fi];
        const lum = lumArr[idx];
        if (lum < minLum) minLum = lum;
        if (lum > maxLum) maxLum = lum;

        const d = validFrames[fi].data;
        const p = idx * 4;
        const r = d[p];
        const g = d[p + 1];
        const b = d[p + 2];

        // Typical subtitle colors: crisp white/cream, bright yellow, or light cyan
        const isWhiteText = lum >= 188 && Math.abs(r - b) <= 55;
        const isYellowText = r >= 185 && g >= 158 && b <= 135;
        const isCyanText = b >= 180 && g >= 170 && r <= 145;
        const isBrightGlyph = isWhiteText || isYellowText || isCyanText;

        if (!isBrightGlyph) continue;

        // Require sharp contrast against adjacent pixel (outline/shadow/background edge)
        const gx = Math.max(
          Math.abs(lum - lumArr[idx - 1]),
          Math.abs(lum - lumArr[idx + 1])
        );
        const gy = Math.max(
          Math.abs(lum - lumArr[idx - W]),
          Math.abs(lum - lumArr[idx + W])
        );
        const edge = Math.max(gx, gy);

        if (edge >= 48) {
          const score = Math.min(2.2, edge / 95) * (isYellowText ? 1.15 : 1.0);
          strokeFrames += 1;
          if (score > maxStroke) maxStroke = score;
        }
      }

      if (maxStroke <= 0) continue;

      // Temporal boost: changing dialogue text varies across frames, static logos stay flat
      const temporalBoost =
        numFrames >= 2
          ? maxLum - minLum >= 55
            ? 1.45
            : strokeFrames === numFrames
            ? 0.62
            : 1.0
          : 1.0;

      const contribution = maxStroke * temporalBoost;
      totalRowEvidence += contribution;
      rowCenterXSum[y] += x * contribution;
      rowWeightSum[y] += contribution;
      perRowColHit[idx] = contribution;
    }

    // Measure horizontal compactness/transition density: subtitles sit near center
    const rowDensity = totalRowEvidence / scanW;
    // Slight preference for centered horizontal text mass
    const meanX = rowWeightSum[y] > 0 ? rowCenterXSum[y] / rowWeightSum[y] : rx0 + visW / 2;
    const centerNormDist = Math.abs(meanX - (rx0 + visW / 2)) / (visW * 0.5);
    const centerFactor = centerNormDist <= 0.25 ? 1.2 : centerNormDist <= 0.45 ? 0.92 : 0.45;

    rowScore[y] = rowDensity * centerFactor * rowCenterBonus;
  }

  // Vertical smoothing to group glyph strokes & dual-line subtitles into clean horizontal bands
  const smoothR = Math.max(1, Math.round(visH * 0.012));
  const smoothed = new Float32Array(H);
  let peakY = -1;
  let peakScore = 0;

  for (let y = scanY0; y <= scanY1; y++) {
    let sum = 0;
    let cnt = 0;
    for (let dy = -smoothR; dy <= smoothR; dy++) {
      const yy = y + dy;
      if (yy >= scanY0 && yy <= scanY1) {
        sum += rowScore[yy];
        cnt++;
      }
    }
    const val = cnt > 0 ? sum / cnt : 0;
    smoothed[y] = val;
    if (val > peakScore) {
      peakScore = val;
      peakY = y;
    }
  }

  // Require minimum evidence threshold so blank/plain scenes don't produce random jumps
  if (peakY < 0 || peakScore < 0.055) {
    return computeFallbackSubtitleBox(stageRect);
  }

  // Expand band up/down around peak while row strength stays strong
  const bandThresh = peakScore * 0.42;
  let topY = peakY;
  let botY = peakY;
  while (topY > scanY0 && smoothed[topY - 1] >= bandThresh) topY--;
  while (botY < scanY1 && smoothed[botY + 1] >= bandThresh) botY++;

  // Allow jumping a tiny vertical gap to merge a second subtitle line (1..4% of height)
  const maxGap = Math.max(2, Math.round(visH * 0.045));
  for (let g = 1; g <= maxGap; g++) {
    if (topY - g >= scanY0 && smoothed[topY - g] >= peakScore * 0.5) {
      topY = topY - g;
      while (topY > scanY0 && smoothed[topY - 1] >= bandThresh) topY--;
      break;
    }
  }
  for (let g = 1; g <= maxGap; g++) {
    if (botY + g <= scanY1 && smoothed[botY + g] >= peakScore * 0.5) {
      botY = botY + g;
      while (botY < scanY1 && smoothed[botY + 1] >= bandThresh) botY++;
      break;
    }
  }

  // Compute horizontal bounds within the detected vertical band
  let bandWeight = 0;
  let bandWeightedX = 0;
  for (let y = topY; y <= botY; y++) {
    const off = y * W;
    for (let x = scanX0; x <= scanX1; x++) {
      const w = perRowColHit[off + x];
      if (w > 0) {
        colScore[x] += w;
        bandWeight += w;
        bandWeightedX += x * w;
      }
    }
  }

  let leftX = scanX0;
  let rightX = scanX1;
  if (bandWeight > 0) {
    // Reject sparse stray edge hits so width tracks real glyph extent closely
    let peakCol = 0;
    for (let x = scanX0; x <= scanX1; x++) {
      if (colScore[x] > peakCol) peakCol = colScore[x];
    }
    const minColThresh = Math.max(0.15, peakCol * 0.12);
    let filteredWeight = 0;
    for (let x = scanX0; x <= scanX1; x++) {
      if (colScore[x] >= minColThresh) {
        filteredWeight += colScore[x];
      }
    }
    const targetWeight = filteredWeight > 0 ? filteredWeight : bandWeight;
    const useFiltered = filteredWeight > 0;
    let acc = 0;
    const lowTarget = targetWeight * 0.02;
    const highTarget = targetWeight * 0.98;
    for (let x = scanX0; x <= scanX1; x++) {
      const c = useFiltered && colScore[x] < minColThresh ? 0 : colScore[x];
      acc += c;
      if (acc >= lowTarget) {
        leftX = x;
        break;
      }
    }
    acc = 0;
    for (let x = scanX0; x <= scanX1; x++) {
      const c = useFiltered && colScore[x] < minColThresh ? 0 : colScore[x];
      acc += c;
      if (acc >= highTarget) {
        rightX = x;
        break;
      }
    }
  }

  const bandHeightPx = Math.max(4, botY - topY + 1);
  const bandHeightRel = bandHeightPx / visH;
  const lineCount = bandHeightRel >= 0.095 ? 2 : 1;

  // Reject absurdly tall bands (>28% of video height) as bright scene backgrounds rather than subs
  if (bandHeightRel > 0.28) {
    return computeFallbackSubtitleBox(stageRect);
  }

  const centerXRaw =
    bandWeight > 0 ? bandWeightedX / bandWeight : (leftX + rightX) / 2;
  const centerYRaw = (topY + botY) / 2;

  const xPctRaw = (centerXRaw / W) * 100;
  const yPct = (centerYRaw / H) * 100;
  // Tight actual text bounds (no double-padding; applySubtitleBoxToTextMask adds the single feather margin)
  const widthPct = clamp(((rightX - leftX + 1) / W) * 100 + 1.6, 12, 92);
  const heightPct = clamp((bandHeightPx / H) * 100 + 0.7, 3.0, 24);

  // Measure signal-to-median sharpness to estimate confidence
  const sortedScores = Array.from(smoothed.subarray(scanY0, scanY1 + 1)).sort(
    (a, b) => a - b
  );
  const median = sortedScores[Math.floor(sortedScores.length / 2)] || 0.01;
  const snr = peakScore / Math.max(0.01, median);
  const confidence = clamp(
    0.34 + Math.min(0.42, (snr - 1.5) * 0.09) + Math.min(0.2, peakScore * 0.8),
    0.32,
    0.92
  );

  const xPct = Math.abs(xPctRaw - 50) <= 6 ? 50 : xPctRaw;

  return normalizeDetectedSubtitleBox({
    found: true,
    xPct,
    yPct,
    widthPct,
    heightPct,
    lineCount,
    confidence,
    source: "local-cv",
    noteKm: `រកឃើញអក្សរដើម (${Math.round(widthPct)}%×${Math.round(heightPct)}% · ${lineCount} បន្ទាត់)`,
  });
}

export interface CapturedStageFrameSet {
  stageRect: StageVideoRect;
  imageFrames: MinimalImageFrame[];
  jpegFrames: Array<{ timeSec: number; imageBase64: string; mimeType: string }>;
}

/**
 * Captures compact frames from the currently loaded <video> projected into the exact
 * rendered stage geometry (renderW x renderH, videoFitMode, videoFlipH), restoring
 * the player's current playback timestamp seamlessly after sampling.
 */
export async function captureRenderedStageFrames(params: {
  videoEl: HTMLVideoElement;
  renderW: number;
  renderH: number;
  videoFitMode: VideoFitMode;
  videoFlipH?: boolean;
  sampleTimesSec?: number[];
  maxFrames?: number;
  includeJpegs?: boolean;
}): Promise<CapturedStageFrameSet | null> {
  const {
    videoEl,
    renderW,
    renderH,
    videoFitMode,
    videoFlipH = false,
    sampleTimesSec = [],
    maxFrames = 4,
    includeJpegs = true,
  } = params;

  if (!videoEl || videoEl.readyState < 2 || videoEl.videoWidth <= 0 || videoEl.videoHeight <= 0) {
    return null;
  }

  const stageAspect = Math.max(0.3, Math.min(3.5, renderW / Math.max(1, renderH)));
  const cvW = stageAspect >= 1 ? 320 : Math.round(320 * stageAspect);
  const cvH = stageAspect >= 1 ? Math.round(320 / stageAspect) : 320;
  const jpgMaxEdge = 640;
  const jpgW = stageAspect >= 1 ? jpgMaxEdge : Math.round(jpgMaxEdge * stageAspect);
  const jpgH = stageAspect >= 1 ? Math.round(jpgMaxEdge / stageAspect) : jpgMaxEdge;

  const cvCanvas = document.createElement("canvas");
  cvCanvas.width = Math.max(64, cvW);
  cvCanvas.height = Math.max(64, cvH);
  const cvCtx = cvCanvas.getContext("2d", { willReadFrequently: true });
  if (!cvCtx) return null;

  const jpgCanvas = includeJpegs ? document.createElement("canvas") : null;
  if (jpgCanvas) {
    jpgCanvas.width = Math.max(128, jpgW);
    jpgCanvas.height = Math.max(128, jpgH);
  }
  const jpgCtx = jpgCanvas ? jpgCanvas.getContext("2d") : null;

  const stageRect = computeStageVideoRect(
    cvCanvas.width,
    cvCanvas.height,
    videoEl.videoWidth,
    videoEl.videoHeight,
    videoFitMode
  );
  const jpgRect = jpgCanvas
    ? computeStageVideoRect(
        jpgCanvas.width,
        jpgCanvas.height,
        videoEl.videoWidth,
        videoEl.videoHeight,
        videoFitMode
      )
    : null;

  const drawCurrent = (timeSec: number) => {
    try {
      cvCtx.fillStyle = "#000000";
      cvCtx.fillRect(0, 0, cvCanvas.width, cvCanvas.height);
      cvCtx.save();
      if (videoFlipH) {
        cvCtx.translate(cvCanvas.width, 0);
        cvCtx.scale(-1, 1);
      }
      cvCtx.drawImage(videoEl, stageRect.dx, stageRect.dy, stageRect.dw, stageRect.dh);
      cvCtx.restore();
      const imageData = cvCtx.getImageData(0, 0, cvCanvas.width, cvCanvas.height);
      imageFrames.push({
        width: cvCanvas.width,
        height: cvCanvas.height,
        data: imageData.data,
      });

      if (includeJpegs && jpgCanvas && jpgCtx && jpgRect) {
        jpgCtx.fillStyle = "#000000";
        jpgCtx.fillRect(0, 0, jpgCanvas.width, jpgCanvas.height);
        jpgCtx.save();
        if (videoFlipH) {
          jpgCtx.translate(jpgCanvas.width, 0);
          jpgCtx.scale(-1, 1);
        }
        jpgCtx.drawImage(videoEl, jpgRect.dx, jpgRect.dy, jpgRect.dw, jpgRect.dh);
        jpgCtx.restore();
        const dataUrl = jpgCanvas.toDataURL("image/jpeg", 0.72);
        const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, "");
        if (base64.length > 64) {
          jpegFrames.push({
            timeSec,
            imageBase64: base64,
            mimeType: "image/jpeg",
          });
        }
      }
    } catch {
      // Cross-origin tainted video canvas — skip gracefully
    }
  };

  const imageFrames: MinimalImageFrame[] = [];
  const jpegFrames: Array<{ timeSec: number; imageBase64: string; mimeType: string }> = [];

  const origTime = videoEl.currentTime;
  const wasPaused = videoEl.paused;
  const dur = Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : 0;

  // Always capture the current visible frame first (zero seek cost!)
  drawCurrent(origTime);

  // Build deduplicated target timestamps if video is paused & seekable
  const candidateTargets: number[] = [];
  if (wasPaused && dur > 1.2 && maxFrames > 1) {
    const rawTargets =
      sampleTimesSec.length > 0
        ? sampleTimesSec
        : [dur * 0.22, dur * 0.48, dur * 0.72];
    for (const t of rawTargets) {
      const clamped = clamp(t, 0.2, Math.max(0.3, dur - 0.2));
      if (Math.abs(clamped - origTime) < 0.65) continue;
      if (candidateTargets.some((existing) => Math.abs(existing - clamped) < 0.75)) {
        continue;
      }
      candidateTargets.push(clamped);
      if (candidateTargets.length >= maxFrames - 1) break;
    }
  }

  const seekTo = (target: number): Promise<void> =>
    new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        videoEl.removeEventListener("seeked", done);
        resolve();
      };
      const timer = window.setTimeout(done, 1200);
      videoEl.addEventListener("seeked", done, { once: true });
      try {
        videoEl.currentTime = target;
      } catch {
        done();
      }
    });

  if (candidateTargets.length > 0) {
    for (const t of candidateTargets) {
      await seekTo(t);
      drawCurrent(t);
    }
    await seekTo(origTime);
  }

  // Cleanup canvas backing buffers
  cvCanvas.width = 0;
  cvCanvas.height = 0;
  if (jpgCanvas) {
    jpgCanvas.width = 0;
    jpgCanvas.height = 0;
  }

  if (imageFrames.length === 0) return null;
  return { stageRect, imageFrames, jpegFrames };
}
