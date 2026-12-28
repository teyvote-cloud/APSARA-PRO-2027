export type Story3DWebmScope = "scene" | "project" | "manual";

export type Story3DWebmResolutionPresetId =
  | "480p"
  | "720p"
  | "1080p"
  | "vertical_1080"
  | "square_1080"
  | "portrait_1080"
  | "custom";

export type Story3DStageFormatId = "youtube" | "tiktok" | "facebook" | "ig";

export type Story3DWebmQualityId = "economy" | "standard" | "high" | "ultra";

export type Story3DWebmCodecChoice = "auto" | "vp9" | "vp8";

export type Story3DVideoFormat = "mp4" | "webm";

export interface Story3DWebmResolutionPreset {
  id: Exclude<Story3DWebmResolutionPresetId, "custom">;
  labelKm: string;
  shortLabel: string;
  aspectLabel: string;
  platformHint?: string;
  width: number;
  height: number;
}

export interface Story3DStageFormatPreset {
  id: Story3DStageFormatId;
  label: string;
  ratioLabel: string;
  width: number;
  height: number;
  webmPresetId: Exclude<Story3DWebmResolutionPresetId, "custom">;
  tooltipKm: string;
}

export interface Story3DWebmQualityPreset {
  id: Story3DWebmQualityId;
  labelKm: string;
  /** Target bits per pixel per second before codec adjustment */
  bitsPerPixelPerSec: number;
}

export interface Story3DWebmExportConfig {
  scope: Story3DWebmScope;
  resolutionPreset: Story3DWebmResolutionPresetId;
  width: number;
  height: number;
  fps: number;
  quality: Story3DWebmQualityId;
  codec: Story3DWebmCodecChoice;
  format?: Story3DVideoFormat;
  includeSubtitles: boolean;
  includeSceneFade: boolean;
}

export interface Story3DWebmExportStats {
  elapsedSec: number;
  targetDurationSec: number | null;
  progress: number;
  framesCaptured: number;
  estimatedBytes: number;
}

export const STORY3D_WEBM_MIN_WIDTH = 320;
export const STORY3D_WEBM_MAX_WIDTH = 2560;
export const STORY3D_WEBM_MIN_HEIGHT = 240;
export const STORY3D_WEBM_MAX_HEIGHT = 2560;
export const STORY3D_WEBM_MIN_FPS = 12;
export const STORY3D_WEBM_MAX_FPS = 60;

export const STORY3D_WEBM_FPS_PRESETS = [24, 30, 60] as const;

export const STORY3D_WEBM_RESOLUTION_PRESETS: readonly Story3DWebmResolutionPreset[] = [
  {
    id: "480p",
    labelKm: "SD 480p (ទំហំតូច)",
    shortLabel: "480p",
    aspectLabel: "16:9",
    platformHint: "SD",
    width: 854,
    height: 480,
  },
  {
    id: "720p",
    labelKm: "HD 720p (ណែនាំ)",
    shortLabel: "720p",
    aspectLabel: "16:9",
    platformHint: "YouTube HD",
    width: 1280,
    height: 720,
  },
  {
    id: "1080p",
    labelKm: "YouTube Full HD 1080p",
    shortLabel: "YouTube 1080p",
    aspectLabel: "16:9",
    platformHint: "YouTube",
    width: 1920,
    height: 1080,
  },
  {
    id: "vertical_1080",
    labelKm: "បញ្ឈរ TikTok / Reels / Shorts",
    shortLabel: "TikTok / Reels",
    aspectLabel: "9:16",
    platformHint: "TikTok · Shorts",
    width: 1080,
    height: 1920,
  },
  {
    id: "square_1080",
    labelKm: "ការ៉េ Facebook / IG 1:1",
    shortLabel: "Facebook 1:1",
    aspectLabel: "1:1",
    platformHint: "Facebook · IG",
    width: 1080,
    height: 1080,
  },
  {
    id: "portrait_1080",
    labelKm: "បញ្ឈរខ្លី IG / Facebook 4:5",
    shortLabel: "IG Feed 4:5",
    aspectLabel: "4:5",
    platformHint: "IG · Facebook",
    width: 1080,
    height: 1350,
  },
];

export const STORY3D_STAGE_FORMAT_PRESETS: readonly Story3DStageFormatPreset[] = [
  {
    id: "youtube",
    label: "YouTube",
    ratioLabel: "16:9",
    width: 1920,
    height: 1080,
    webmPresetId: "1080p",
    tooltipKm: "YouTube ផ្ដេក · 16:9 (1920×1080)",
  },
  {
    id: "tiktok",
    label: "TikTok",
    ratioLabel: "9:16",
    width: 1080,
    height: 1920,
    webmPresetId: "vertical_1080",
    tooltipKm: "TikTok / Shorts / Reels · 9:16 (1080×1920)",
  },
  {
    id: "facebook",
    label: "Facebook",
    ratioLabel: "1:1",
    width: 1080,
    height: 1080,
    webmPresetId: "square_1080",
    tooltipKm: "Facebook / IG ការ៉េ · 1:1 (1080×1080)",
  },
  {
    id: "ig",
    label: "IG",
    ratioLabel: "4:5",
    width: 1080,
    height: 1350,
    webmPresetId: "portrait_1080",
    tooltipKm: "Instagram / Facebook Feed · 4:5 (1080×1350)",
  },
];

export function resolveStageFormatFromWebmPreset(
  presetId: Story3DWebmResolutionPresetId
): Story3DStageFormatId | null {
  if (presetId === "vertical_1080") return "tiktok";
  if (presetId === "square_1080") return "facebook";
  if (presetId === "portrait_1080") return "ig";
  if (presetId === "480p" || presetId === "720p" || presetId === "1080p") return "youtube";
  return null;
}

export function isStory3DStageFormatId(value: unknown): value is Story3DStageFormatId {
  return value === "youtube" || value === "tiktok" || value === "facebook" || value === "ig";
}

export const STORY3D_WEBM_QUALITY_PRESETS: readonly Story3DWebmQualityPreset[] = [
  { id: "economy", labelKm: "សន្សំទំហំ", bitsPerPixelPerSec: 0.085 },
  { id: "standard", labelKm: "ស្តង់ដារ", bitsPerPixelPerSec: 0.145 },
  { id: "high", labelKm: "ច្បាស់ខ្ពស់", bitsPerPixelPerSec: 0.22 },
  { id: "ultra", labelKm: "Studio Master", bitsPerPixelPerSec: 0.32 },
];

export const DEFAULT_STORY3D_WEBM_CONFIG: Story3DWebmExportConfig = {
  scope: "project",
  resolutionPreset: "720p",
  width: 1280,
  height: 720,
  fps: 30,
  quality: "standard",
  codec: "auto",
  format: "mp4",
  includeSubtitles: true,
  includeSceneFade: true,
};

function clampEvenDimension(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  const clamped = Math.max(min, Math.min(max, Math.round(value)));
  // Video encoders (VP8/VP9) perform best and avoid alignment artifacts on even dimensions.
  const even = clamped % 2 === 0 ? clamped : clamped - 1;
  return Math.max(min, even);
}

export function clampWebmFps(fps: number, fallback = 30): number {
  if (!Number.isFinite(fps)) return fallback;
  return Math.max(STORY3D_WEBM_MIN_FPS, Math.min(STORY3D_WEBM_MAX_FPS, Math.round(fps)));
}

export function normalizeWebmExportConfig(
  raw?: Partial<Story3DWebmExportConfig> | null
): Story3DWebmExportConfig {
  const scope: Story3DWebmScope =
    raw?.scope === "scene" || raw?.scope === "manual" || raw?.scope === "project"
      ? raw.scope
      : DEFAULT_STORY3D_WEBM_CONFIG.scope;

  const presetId = raw?.resolutionPreset;
  const matchedPreset = STORY3D_WEBM_RESOLUTION_PRESETS.find((p) => p.id === presetId);
  const resolutionPreset: Story3DWebmResolutionPresetId = matchedPreset
    ? matchedPreset.id
    : presetId === "custom"
      ? "custom"
      : DEFAULT_STORY3D_WEBM_CONFIG.resolutionPreset;

  const width = matchedPreset
    ? matchedPreset.width
    : clampEvenDimension(
        raw?.width ?? DEFAULT_STORY3D_WEBM_CONFIG.width,
        STORY3D_WEBM_MIN_WIDTH,
        STORY3D_WEBM_MAX_WIDTH,
        DEFAULT_STORY3D_WEBM_CONFIG.width
      );

  const height = matchedPreset
    ? matchedPreset.height
    : clampEvenDimension(
        raw?.height ?? DEFAULT_STORY3D_WEBM_CONFIG.height,
        STORY3D_WEBM_MIN_HEIGHT,
        STORY3D_WEBM_MAX_HEIGHT,
        DEFAULT_STORY3D_WEBM_CONFIG.height
      );

  const fps = clampWebmFps(raw?.fps ?? DEFAULT_STORY3D_WEBM_CONFIG.fps);

  const quality: Story3DWebmQualityId = STORY3D_WEBM_QUALITY_PRESETS.some(
    (q) => q.id === raw?.quality
  )
    ? (raw!.quality as Story3DWebmQualityId)
    : DEFAULT_STORY3D_WEBM_CONFIG.quality;

  const codec: Story3DWebmCodecChoice =
    raw?.codec === "vp9" || raw?.codec === "vp8" || raw?.codec === "auto"
      ? raw.codec
      : DEFAULT_STORY3D_WEBM_CONFIG.codec;

  const format: Story3DVideoFormat =
    raw?.format === "webm" || raw?.format === "mp4"
      ? raw.format
      : DEFAULT_STORY3D_WEBM_CONFIG.format ?? "mp4";

  return {
    scope,
    resolutionPreset,
    width,
    height,
    fps,
    quality,
    codec,
    format,
    includeSubtitles:
      typeof raw?.includeSubtitles === "boolean"
        ? raw.includeSubtitles
        : DEFAULT_STORY3D_WEBM_CONFIG.includeSubtitles,
    includeSceneFade:
      typeof raw?.includeSceneFade === "boolean"
        ? raw.includeSceneFade
        : DEFAULT_STORY3D_WEBM_CONFIG.includeSceneFade,
  };
}

export function resolveWebmBitrateBps(
  width: number,
  height: number,
  fps: number,
  quality: Story3DWebmQualityId,
  codec: Story3DWebmCodecChoice = "auto"
): number {
  const safeW = clampEvenDimension(width, STORY3D_WEBM_MIN_WIDTH, STORY3D_WEBM_MAX_WIDTH, 1280);
  const safeH = clampEvenDimension(height, STORY3D_WEBM_MIN_HEIGHT, STORY3D_WEBM_MAX_HEIGHT, 720);
  const safeFps = clampWebmFps(fps, 30);
  const preset =
    STORY3D_WEBM_QUALITY_PRESETS.find((q) => q.id === quality) ??
    STORY3D_WEBM_QUALITY_PRESETS[1];
  // Scale modestly with framerate (sublinear) so 60fps looks sharp without doubling bitrate unnecessarily.
  const fpsFactor = Math.pow(safeFps / 30, 0.72);
  // VP9 delivers equivalent visual sharpness at ~78% of VP8 bitrate.
  const codecFactor = codec === "vp8" ? 1.15 : codec === "vp9" ? 0.85 : 0.95;
  const bps = safeW * safeH * preset.bitsPerPixelPerSec * 30 * fpsFactor * codecFactor * 0.85;
  return Math.round(Math.max(600_000, Math.min(28_000_000, bps)));
}

export function resolveWebmBitrateLabel(bps: number): string {
  if (!Number.isFinite(bps) || bps <= 0) return "0 Mbps";
  if (bps < 1_000_000) return `${Math.round(bps / 1000)} Kbps`;
  return `${(bps / 1_000_000).toFixed(1)} Mbps`;
}

export function estimateWebmFileBytes(durationSec: number, bitrateBps: number): number {
  if (!Number.isFinite(durationSec) || durationSec <= 0 || !Number.isFinite(bitrateBps) || bitrateBps <= 0) {
    return 0;
  }
  // Include ~4% container overhead for WebM/Matroska framing.
  return Math.round((durationSec * bitrateBps) / 8 * 1.04);
}

export function formatWebmByteSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getWebmMimeCandidates(codec: Story3DWebmCodecChoice): string[] {
  if (codec === "vp9") {
    return ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
  }
  if (codec === "vp8") {
    return ["video/webm;codecs=vp8", "video/webm;codecs=vp9", "video/webm"];
  }
  return ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
}

export function pickSupportedWebmMimeType(
  codec: Story3DWebmCodecChoice,
  isTypeSupported?: (mime: string) => boolean
): string {
  const candidates = getWebmMimeCandidates(codec);
  if (!isTypeSupported) {
    return candidates[0];
  }
  for (const mime of candidates) {
    try {
      if (isTypeSupported(mime)) return mime;
    } catch {
      // continue checking fallbacks
    }
  }
  return "";
}

export function detectWebmCodecLabel(mimeType: string): string {
  const lower = mimeType.toLowerCase();
  if (lower.includes("vp9")) return "VP9";
  if (lower.includes("vp8")) return "VP8";
  if (lower.includes("av1") || lower.includes("av01")) return "AV1";
  return "WebM";
}

export function computeAspectRatioLabel(width: number, height: number): string {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return "16:9";
  }
  const ratio = width / height;
  if (Math.abs(ratio - 16 / 9) < 0.03) return "16:9";
  if (Math.abs(ratio - 9 / 16) < 0.03) return "9:16";
  if (Math.abs(ratio - 1) < 0.03) return "1:1";
  if (Math.abs(ratio - 4 / 3) < 0.03) return "4:3";
  if (Math.abs(ratio - 4 / 5) < 0.03) return "4:5";
  if (Math.abs(ratio - 21 / 9) < 0.05) return "21:9";
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const rw = Math.round(width);
  const rh = Math.round(height);
  const d = gcd(rw, rh);
  const simpW = rw / d;
  const simpH = rh / d;
  if (simpW <= 32 && simpH <= 32) return `${simpW}:${simpH}`;
  return `${ratio.toFixed(2)}:1`;
}

export function sanitizeWebmFilenameSegment(input: string): string {
  const cleaned = input
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned || "story-3d";
}

export function buildStory3DWebmFilename(
  titleKm: string,
  config: Pick<Story3DWebmExportConfig, "scope" | "width" | "height" | "fps">,
  sceneIndex = 0
): string {
  const base = sanitizeWebmFilenameSegment(titleKm);
  const scopePart = config.scope === "scene" ? `-scene-${Math.max(1, sceneIndex + 1)}` : "";
  return `${base}${scopePart}-${config.width}x${config.height}-${config.fps}fps.webm`;
}

export function buildStory3DVideoFilename(
  titleKm: string,
  config: Pick<Story3DWebmExportConfig, "scope" | "width" | "height" | "fps" | "format">,
  sceneIndex = 0,
  overrideExt?: Story3DVideoFormat
): string {
  const base = sanitizeWebmFilenameSegment(titleKm);
  const scopePart = config.scope === "scene" ? `-scene-${Math.max(1, sceneIndex + 1)}` : "";
  const ext: Story3DVideoFormat = overrideExt ?? (config.format === "webm" ? "webm" : "mp4");
  return `${base}${scopePart}-${config.width}x${config.height}-${config.fps}fps.${ext}`;
}

export function computeWebmTargetDurationSec(
  scope: Story3DWebmScope,
  activeSceneDurationSec: number,
  totalProjectDurationSec: number
): number | null {
  if (scope === "manual") return null;
  if (scope === "scene") {
    return Math.max(1, Number.isFinite(activeSceneDurationSec) ? activeSceneDurationSec : 1);
  }
  return Math.max(1, Number.isFinite(totalProjectDurationSec) ? totalProjectDurationSec : 1);
}
