import type { Story3DVideoFormat, Story3DWebmExportConfig } from "./story3dWebmExport.ts";

export interface Story3DMp4ConversionResult {
  blob: Blob;
  ext: Story3DVideoFormat;
  mimeType: string;
  usedTranscode: boolean;
  fallbackReason?: string;
}

/**
 * Checks whether the byte slice starts with a plausible ISO Base Media File Format
 * header (bytes 4..7 == "ftyp"), guarding against error JSON/HTML payloads saved as .mp4.
 */
export function isLikelyValidMp4Header(bytes: Uint8Array): boolean {
  if (bytes.byteLength < 12) return false;
  return (
    bytes[4] === 0x66 && // 'f'
    bytes[5] === 0x74 && // 't'
    bytes[6] === 0x79 && // 'y'
    bytes[7] === 0x70    // 'p'
  );
}

/** Maps target pixel dimensions to the server transcode tier label. */
export function resolveStory3DMp4Tier(
  width: number,
  height: number
): "720p" | "1080p" | "2k" | "4k" {
  const maxDim = Math.max(width, height);
  const minDim = Math.min(width, height);
  if (maxDim >= 3840 || minDim >= 2160) return "4k";
  if (maxDim >= 2560 || minDim >= 1440) return "2k";
  if (maxDim >= 1920 || minDim >= 1080) return "1080p";
  return "720p";
}

/** Builds the URL for the server-side FFmpeg H.264 (+faststart) MP4 transcode endpoint. */
export function buildStory3DMp4TranscodeUrl(
  config: Pick<Story3DWebmExportConfig, "width" | "height" | "fps" | "quality">
): string {
  const clampEven = (n: number, min: number, max: number) => {
    const v = Math.max(min, Math.min(max, Math.round(Number.isFinite(n) ? n : min)));
    return v % 2 === 0 ? v : v - 1;
  };
  const w = clampEven(config.width, 360, 2560);
  const h = clampEven(config.height, 360, 2560);
  const fps = Math.max(24, Math.min(60, Math.round(Number.isFinite(config.fps) ? config.fps : 30)));
  const tier = resolveStory3DMp4Tier(w, h);
  const speed = config.quality === "high" || config.quality === "ultra" ? "standard" : "turbo";
  const params = new URLSearchParams({
    w: String(w),
    h: String(h),
    fps: String(fps),
    tier,
    speed,
  });
  return `/api/video/transcode?${params.toString()}`;
}

/**
 * Converts a recorded Story 3D WebM blob into a universally playable H.264 MP4
 * via the server's FFmpeg `/api/video/transcode` route.
 * - If the browser already delivered a native MP4 blob, returns it directly.
 * - If transcoding fails or returns an invalid payload, gracefully falls back to
 *   the original WebM blob with `fallbackReason` populated so users never lose a recording.
 */
export async function convertRecordedVideoToMp4(
  recordedBlob: Blob,
  config: Pick<Story3DWebmExportConfig, "width" | "height" | "fps" | "quality">,
  fetchImpl: typeof fetch = fetch
): Promise<Story3DMp4ConversionResult> {
  const srcMime = (recordedBlob.type || "video/webm").toLowerCase();

  // Pass through if browser natively recorded a valid MP4
  if (srcMime.includes("mp4")) {
    const headBuf = new Uint8Array(await recordedBlob.slice(0, 16).arrayBuffer());
    if (isLikelyValidMp4Header(headBuf)) {
      return {
        blob: recordedBlob,
        ext: "mp4",
        mimeType: "video/mp4",
        usedTranscode: false,
      };
    }
  }

  try {
    const payload = await recordedBlob.arrayBuffer();
    const url = buildStory3DMp4TranscodeUrl(config);
    const response = await fetchImpl(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/octet-stream",
        Accept: "video/mp4",
      },
      body: payload,
    });

    if (!response.ok) {
      let msg = `HTTP ${response.status}`;
      try {
        const text = await response.text();
        if (text) msg = text.slice(0, 160);
      } catch {
        // ignore parse failure
      }
      return {
        blob: recordedBlob,
        ext: "webm",
        mimeType: recordedBlob.type || "video/webm",
        usedTranscode: false,
        fallbackReason: msg,
      };
    }

    const mp4Buffer = await response.arrayBuffer();
    const header = new Uint8Array(mp4Buffer, 0, Math.min(16, mp4Buffer.byteLength));
    if (mp4Buffer.byteLength < 256 || !isLikelyValidMp4Header(header)) {
      return {
        blob: recordedBlob,
        ext: "webm",
        mimeType: recordedBlob.type || "video/webm",
        usedTranscode: false,
        fallbackReason: "Invalid MP4 response from transcode server",
      };
    }

    return {
      blob: new Blob([mp4Buffer], { type: "video/mp4" }),
      ext: "mp4",
      mimeType: "video/mp4",
      usedTranscode: true,
    };
  } catch (err) {
    return {
      blob: recordedBlob,
      ext: "webm",
      mimeType: recordedBlob.type || "video/webm",
      usedTranscode: false,
      fallbackReason: err instanceof Error ? err.message : "Network error during MP4 conversion",
    };
  }
}
