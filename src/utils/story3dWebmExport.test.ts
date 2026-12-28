import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_STORY3D_WEBM_CONFIG,
  STORY3D_STAGE_FORMAT_PRESETS,
  STORY3D_WEBM_FPS_PRESETS,
  STORY3D_WEBM_MAX_FPS,
  STORY3D_WEBM_MAX_HEIGHT,
  STORY3D_WEBM_MAX_WIDTH,
  STORY3D_WEBM_MIN_FPS,
  STORY3D_WEBM_MIN_HEIGHT,
  STORY3D_WEBM_MIN_WIDTH,
  STORY3D_WEBM_RESOLUTION_PRESETS,
  buildStory3DWebmFilename,
  clampWebmFps,
  computeAspectRatioLabel,
  computeWebmTargetDurationSec,
  detectWebmCodecLabel,
  estimateWebmFileBytes,
  formatWebmByteSize,
  isStory3DStageFormatId,
  normalizeWebmExportConfig,
  pickSupportedWebmMimeType,
  resolveStageFormatFromWebmPreset,
  resolveWebmBitrateBps,
  resolveWebmBitrateLabel,
} from "./story3dWebmExport.ts";

describe("story3dWebmExport", () => {
  it("provides sensible resolution, social platform format, and framerate presets", () => {
    assert.ok(STORY3D_WEBM_RESOLUTION_PRESETS.length >= 6);
    for (const preset of STORY3D_WEBM_RESOLUTION_PRESETS) {
      assert.equal(preset.width % 2, 0);
      assert.equal(preset.height % 2, 0);
      assert.ok(preset.width >= STORY3D_WEBM_MIN_WIDTH && preset.width <= STORY3D_WEBM_MAX_WIDTH);
      assert.ok(preset.height >= STORY3D_WEBM_MIN_HEIGHT && preset.height <= STORY3D_WEBM_MAX_HEIGHT);
      assert.ok(preset.labelKm.trim().length > 0);
    }
    const portrait = STORY3D_WEBM_RESOLUTION_PRESETS.find((p) => p.id === "portrait_1080");
    assert.ok(portrait);
    assert.equal(portrait.width, 1080);
    assert.equal(portrait.height, 1350);
    assert.equal(portrait.aspectLabel, "4:5");

    assert.deepEqual(
      STORY3D_STAGE_FORMAT_PRESETS.map((f) => f.id),
      ["youtube", "tiktok", "facebook", "ig"]
    );
    assert.equal(resolveStageFormatFromWebmPreset("1080p"), "youtube");
    assert.equal(resolveStageFormatFromWebmPreset("vertical_1080"), "tiktok");
    assert.equal(resolveStageFormatFromWebmPreset("square_1080"), "facebook");
    assert.equal(resolveStageFormatFromWebmPreset("portrait_1080"), "ig");
    assert.equal(resolveStageFormatFromWebmPreset("custom"), null);
    assert.equal(isStory3DStageFormatId("tiktok"), true);
    assert.equal(isStory3DStageFormatId("unknown"), false);
    assert.deepEqual([...STORY3D_WEBM_FPS_PRESETS], [24, 30, 60]);
  });

  it("normalizes custom dimensions to even encoder-safe values and clamps FPS", () => {
    const normalized = normalizeWebmExportConfig({
      scope: "scene",
      resolutionPreset: "custom",
      width: 1279,
      height: 721,
      fps: 120,
      quality: "high",
      codec: "vp9",
      includeSubtitles: false,
      includeSceneFade: true,
    });
    assert.equal(normalized.scope, "scene");
    assert.equal(normalized.resolutionPreset, "custom");
    assert.equal(normalized.width, 1278);
    assert.equal(normalized.height, 720);
    assert.equal(normalized.fps, STORY3D_WEBM_MAX_FPS);
    assert.equal(normalized.quality, "high");
    assert.equal(normalized.codec, "vp9");
    assert.equal(normalized.includeSubtitles, false);

    assert.equal(clampWebmFps(2), STORY3D_WEBM_MIN_FPS);
    assert.equal(clampWebmFps(Number.NaN), 30);

    const presetOverrides = normalizeWebmExportConfig({
      resolutionPreset: "1080p",
      width: 500,
      height: 300,
    });
    assert.equal(presetOverrides.width, 1920);
    assert.equal(presetOverrides.height, 1080);

    const fallback = normalizeWebmExportConfig(null);
    assert.deepEqual(fallback, DEFAULT_STORY3D_WEBM_CONFIG);
  });

  it("scales bitrate monotonically with resolution, framerate, and quality", () => {
    const sd24 = resolveWebmBitrateBps(854, 480, 24, "economy", "vp9");
    const hd30 = resolveWebmBitrateBps(1280, 720, 30, "standard", "vp9");
    const fhd60 = resolveWebmBitrateBps(1920, 1080, 60, "high", "vp9");
    const ultra = resolveWebmBitrateBps(1920, 1080, 60, "ultra", "vp8");

    assert.ok(sd24 < hd30);
    assert.ok(hd30 < fhd60);
    assert.ok(fhd60 < ultra);
    assert.ok(resolveWebmBitrateLabel(hd30).includes("Mbps"));
    assert.ok(resolveWebmBitrateLabel(750_000).includes("Kbps"));

    const bytes = estimateWebmFileBytes(10, 4_000_000);
    assert.ok(bytes > 5_000_000);
    assert.equal(estimateWebmFileBytes(0, 4_000_000), 0);
    assert.equal(formatWebmByteSize(512_000), "500 KB");
    assert.equal(formatWebmByteSize(5 * 1024 * 1024), "5.0 MB");
  });

  it("selects supported WebM MIME types and labels codecs cleanly", () => {
    const vp8Only = pickSupportedWebmMimeType("auto", (m) => m === "video/webm;codecs=vp8");
    assert.equal(vp8Only, "video/webm;codecs=vp8");
    assert.equal(detectWebmCodecLabel(vp8Only), "VP8");

    const preferVp8 = pickSupportedWebmMimeType("vp8", (m) => m.includes("vp9") || m.includes("vp8"));
    assert.equal(preferVp8, "video/webm;codecs=vp8");

    const preferVp9 = pickSupportedWebmMimeType("vp9", (m) => m.includes("vp9") || m.includes("vp8"));
    assert.equal(preferVp9, "video/webm;codecs=vp9");
    assert.equal(detectWebmCodecLabel(preferVp9), "VP9");

    const unsupported = pickSupportedWebmMimeType("auto", () => false);
    assert.equal(unsupported, "");
  });

  it("formats aspect ratios, target durations, and descriptive filenames", () => {
    assert.equal(computeAspectRatioLabel(1920, 1080), "16:9");
    assert.equal(computeAspectRatioLabel(1080, 1920), "9:16");
    assert.equal(computeAspectRatioLabel(1080, 1080), "1:1");
    assert.equal(computeAspectRatioLabel(1080, 1350), "4:5");

    assert.equal(computeWebmTargetDurationSec("manual", 8, 24), null);
    assert.equal(computeWebmTargetDurationSec("scene", 8, 24), 8);
    assert.equal(computeWebmTargetDurationSec("project", 8, 24), 24);

    assert.equal(
      buildStory3DWebmFilename("រឿងព្រេងខ្មែរ", {
        scope: "project",
        width: 1920,
        height: 1080,
        fps: 60,
      }),
      "រឿងព្រេងខ្មែរ-1920x1080-60fps.webm"
    );
    assert.equal(
      buildStory3DWebmFilename(
        "My Story / Test",
        {
          scope: "scene",
          width: 1280,
          height: 720,
          fps: 30,
        },
        2
      ),
      "My-Story-Test-scene-3-1280x720-30fps.webm"
    );
  });
});
