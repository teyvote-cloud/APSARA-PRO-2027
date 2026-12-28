import test from "node:test";
import assert from "node:assert/strict";
import {
  applySubtitleBoxToTextMask,
  computeFallbackSubtitleBox,
  computeStageVideoRect,
  computeSubtitleTransformFromBox,
  detectSubtitleBandFromFrames,
  type MinimalImageFrame,
} from "./smartSubtitleAlign.ts";
import { DEFAULT_TEXT_MASK_CONFIG } from "./textMaskHelpers.ts";

function makeSyntheticSubtitleFrame(params: {
  width: number;
  height: number;
  subTopY: number;
  subBotY: number;
  xStart: number;
  xEnd: number;
  patternShift: number;
  bgLum?: number;
  staticLogo?: boolean;
}): MinimalImageFrame {
  const { width, height, subTopY, subBotY, xStart, xEnd, patternShift, bgLum = 36, staticLogo = false } = params;
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = (y * width + x) * 4;
      data[p] = bgLum;
      data[p + 1] = bgLum;
      data[p + 2] = bgLum + 6;
      data[p + 3] = 255;
    }
  }

  // Draw sharp white/yellow glyph-like strokes inside the subtitle band
  for (let y = subTopY; y <= subBotY; y++) {
    for (let x = xStart; x <= xEnd; x++) {
      const cell = (x + patternShift) % 8;
      const stroke = cell >= 1 && cell <= 3 && (y - subTopY) % 3 !== 2;
      if (!stroke) continue;
      const p = (y * width + x) * 4;
      data[p] = 250;
      data[p + 1] = 248;
      data[p + 2] = 238;
    }
  }

  // Optional static corner logo that shouldn't beat real changing dialogue text
  if (staticLogo) {
    for (let y = Math.floor(height * 0.9); y <= Math.floor(height * 0.94); y++) {
      for (let x = Math.floor(width * 0.08); x <= Math.floor(width * 0.22); x++) {
        if ((x + y) % 4 === 0) {
          const p = (y * width + x) * 4;
          data[p] = 240;
          data[p + 1] = 240;
          data[p + 2] = 240;
        }
      }
    }
  }

  return { width, height, data };
}

test("computeStageVideoRect matches blur-fit (contain) and crop-fill (cover)", () => {
  // 16:9 video inside 9:16 portrait stage (blur-fit)
  const contain = computeStageVideoRect(1080, 1920, 1920, 1080, "blur-fit");
  assert.equal(Math.round(contain.dw), 1080);
  assert.equal(Math.round(contain.dh), 608);
  assert.equal(Math.round(contain.dx), 0);
  assert.ok(contain.dy > 600);

  // 16:9 video inside 9:16 portrait stage (crop-fill)
  const cover = computeStageVideoRect(1080, 1920, 1920, 1080, "crop-fill");
  assert.equal(Math.round(cover.dh), 1920);
  assert.ok(cover.dw > 3000);
  assert.ok(cover.dx < 0);
});

test("detectSubtitleBandFromFrames finds vertical drama subtitle band accurately", () => {
  const W = 180;
  const H = 320;
  // Subtitle centered at y=74% (236px)
  const f1 = makeSyntheticSubtitleFrame({
    width: W,
    height: H,
    subTopY: 228,
    subBotY: 244,
    xStart: 40,
    xEnd: 140,
    patternShift: 0,
    staticLogo: true,
  });
  const f2 = makeSyntheticSubtitleFrame({
    width: W,
    height: H,
    subTopY: 228,
    subBotY: 244,
    xStart: 45,
    xEnd: 135,
    patternShift: 3,
    staticLogo: true,
  });

  const box = detectSubtitleBandFromFrames([f1, f2]);
  assert.equal(box.found, true);
  assert.equal(box.source, "local-cv");
  assert.equal(box.xPct, 50);
  assert.ok(Math.abs(box.yPct - 73.8) < 3.5, `expected yPct near 73.8, got ${box.yPct}`);
  assert.ok(box.widthPct >= 45 && box.widthPct <= 85);
});

test("detectSubtitleBandFromFrames ignores blurred letterbox and finds subs inside real video rect", () => {
  const W = 180;
  const H = 320;
  const stageRect = computeStageVideoRect(W, H, 1920, 1080, "blur-fit");
  // Place subtitles near 87% of the REAL embedded video frame
  const realSubY = Math.round(stageRect.dy + stageRect.dh * 0.87);
  const f1 = makeSyntheticSubtitleFrame({
    width: W,
    height: H,
    subTopY: realSubY - 4,
    subBotY: realSubY + 4,
    xStart: 35,
    xEnd: 145,
    patternShift: 0,
  });
  const f2 = makeSyntheticSubtitleFrame({
    width: W,
    height: H,
    subTopY: realSubY - 4,
    subBotY: realSubY + 4,
    xStart: 38,
    xEnd: 142,
    patternShift: 4,
  });

  const box = detectSubtitleBandFromFrames([f1, f2], stageRect);
  const expectedYPct = (realSubY / H) * 100;
  assert.equal(box.found, true);
  assert.ok(
    Math.abs(box.yPct - expectedYPct) < 4,
    `expected yPct near ${expectedYPct.toFixed(1)}, got ${box.yPct}`
  );
});

test("computeFallbackSubtitleBox adapts cleanly to blur-fit letterboxed frames", () => {
  const rect = computeStageVideoRect(1080, 1920, 1920, 1080, "blur-fit");
  const fallback = computeFallbackSubtitleBox(rect);
  assert.equal(fallback.found, false);
  // Real 16:9 frame ends around y = 65.8%, so fallback should sit around ~61-62%, NOT 84%!
  assert.ok(fallback.yPct >= 55 && fallback.yPct <= 66, `got ${fallback.yPct}`);
});

test("computeSubtitleTransformFromBox and applySubtitleBoxToTextMask stay synchronized", () => {
  const box = {
    found: true,
    xPct: 49.2,
    yPct: 76.5,
    widthPct: 68,
    heightPct: 8.5,
    lineCount: 1,
    confidence: 0.88,
    source: "gemini-vision" as const,
    noteKm: "test",
  };
  const transform = computeSubtitleTransformFromBox(box);
  assert.equal(transform.xPct, 50);
  assert.equal(transform.yPct, 76.5);
  assert.ok(transform.scale >= 0.82 && transform.scale <= 1.32);

  assert.equal(DEFAULT_TEXT_MASK_CONFIG.enabled, true);
  assert.equal(DEFAULT_TEXT_MASK_CONFIG.autoAlign, true);

  const mask = applySubtitleBoxToTextMask(DEFAULT_TEXT_MASK_CONFIG, box);
  assert.equal(mask.enabled, true);
  assert.equal(mask.xPct, 50);
  assert.equal(mask.yPct, 76.5);
  assert.ok(mask.widthPct > box.widthPct && mask.widthPct <= box.widthPct + 7, `unexpected widthPct=${mask.widthPct}`);
  assert.ok(mask.heightPct > box.heightPct && mask.heightPct <= box.heightPct + 3.5, `unexpected heightPct=${mask.heightPct}`);

  // Small/short 1-line subtitle inside 9:16 blur-fit frame stays compact (no bloated 7.5%/28% floor)
  const smallMask = applySubtitleBoxToTextMask(DEFAULT_TEXT_MASK_CONFIG, {
    ...box,
    widthPct: 24,
    heightPct: 3.6,
  });
  assert.ok(smallMask.widthPct >= 26 && smallMask.widthPct <= 30, `got ${smallMask.widthPct}`);
  assert.ok(smallMask.heightPct >= 4.4 && smallMask.heightPct <= 5.5, `got ${smallMask.heightPct}`);
});

test("reprojectTextMaskConfigForStage keeps Text Eraser locked on original text across 16:9, 9:16 Blur-fit, and Crop-fill", async () => {
  const { reprojectTextMaskConfigForStage, stageBoxToSourceNormalizedBox } = await import(
    "./smartSubtitleAlign.ts"
  );

  // Original 16:9 video has hardcoded Chinese subtitles centered at y = 87% inside its frame
  const rect16x9 = computeStageVideoRect(1920, 1080, 1920, 1080, "blur-fit");
  const sourceBox = stageBoxToSourceNormalizedBox(
    { xPct: 50, yPct: 87, widthPct: 70, heightPct: 10, lineCount: 1 },
    rect16x9,
    false
  );
  assert.ok(Math.abs(sourceBox.yNorm - 0.87) < 0.01);

  const mask16x9 = {
    ...DEFAULT_TEXT_MASK_CONFIG,
    enabled: true,
    autoAlign: true,
    sourceTextBox: sourceBox,
    xPct: 50,
    yPct: 87,
    widthPct: 70,
    heightPct: 10,
  };

  // Switch output to 9:16 portrait Blur-fit: embedded 16:9 frame sits in middle ~31.6% height
  const mask9x16Blur = reprojectTextMaskConfigForStage(
    mask16x9,
    1080,
    1920,
    1920,
    1080,
    "blur-fit"
  );
  const rect9x16Blur = computeStageVideoRect(1080, 1920, 1920, 1080, "blur-fit");
  const expectedBlurYPct =
    ((rect9x16Blur.dy + rect9x16Blur.dh * 0.87) / 1920) * 100;
  assert.ok(
    Math.abs(mask9x16Blur.yPct - expectedBlurYPct) < 0.6,
    `expected blur-fit yPct near ${expectedBlurYPct.toFixed(1)}, got ${mask9x16Blur.yPct}`
  );

  // Switch output to 9:16 portrait Crop-fill: full vertical frame height is video pixels
  const mask9x16Crop = reprojectTextMaskConfigForStage(
    mask16x9,
    1080,
    1920,
    1920,
    1080,
    "crop-fill"
  );
  assert.ok(
    Math.abs(mask9x16Crop.yPct - 87) < 0.6,
    `expected crop-fill yPct near 87, got ${mask9x16Crop.yPct}`
  );

  // If autoAlign is explicitly OFF, coordinates remain untouched
  const maskManual = reprojectTextMaskConfigForStage(
    { ...mask16x9, autoAlign: false },
    1080,
    1920,
    1920,
    1080,
    "blur-fit"
  );
  assert.equal(maskManual.yPct, 87);
});
