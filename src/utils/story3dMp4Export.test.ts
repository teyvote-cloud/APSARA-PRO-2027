import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildStory3DVideoFilename } from "./story3dWebmExport.ts";
import {
  buildStory3DMp4TranscodeUrl,
  convertRecordedVideoToMp4,
  isLikelyValidMp4Header,
  resolveStory3DMp4Tier,
} from "./story3dMp4Export.ts";

function makeFakeMp4Buffer(size = 512): Uint8Array<ArrayBuffer> {
  const buf = new Uint8Array(new ArrayBuffer(size));
  // Box size (24 bytes) + "ftyp" + "isom"
  buf[3] = 0x18;
  buf[4] = 0x66; // f
  buf[5] = 0x74; // t
  buf[6] = 0x79; // y
  buf[7] = 0x70; // p
  buf[8] = 0x69; // i
  buf[9] = 0x73; // s
  buf[10] = 0x6f; // o
  buf[11] = 0x6d; // m
  return buf;
}

describe("story3dMp4Export", () => {
  it("validates ISO BMFF ftyp header bytes safely", () => {
    assert.equal(isLikelyValidMp4Header(makeFakeMp4Buffer(64)), true);
    assert.equal(isLikelyValidMp4Header(new Uint8Array([0x7b, 0x22, 0x65, 0x72, 0x72, 0x6f, 0x72, 0x22, 0x3a, 0x31, 0x7d, 0x0a])), false);
    assert.equal(isLikelyValidMp4Header(new Uint8Array(4)), false);
  });

  it("maps dimensions to transcode tiers and builds safe query URLs", () => {
    assert.equal(resolveStory3DMp4Tier(1280, 720), "720p");
    assert.equal(resolveStory3DMp4Tier(1920, 1080), "1080p");
    assert.equal(resolveStory3DMp4Tier(1080, 1920), "1080p");
    assert.equal(resolveStory3DMp4Tier(2560, 1440), "2k");

    const url = buildStory3DMp4TranscodeUrl({
      width: 1279,
      height: 721,
      fps: 60,
      quality: "high",
    });
    assert.equal(url, "/api/video/transcode?w=1278&h=720&fps=60&tier=720p&speed=standard");

    const turboUrl = buildStory3DMp4TranscodeUrl({
      width: 1920,
      height: 1080,
      fps: 12,
      quality: "standard",
    });
    assert.equal(turboUrl, "/api/video/transcode?w=1920&h=1080&fps=24&tier=1080p&speed=turbo");
  });

  it("builds .mp4 and .webm filenames with Khmer titles and scene index", () => {
    assert.equal(
      buildStory3DVideoFilename("រឿងព្រេងខ្មែរ", {
        scope: "project",
        width: 1920,
        height: 1080,
        fps: 30,
        format: "mp4",
      }),
      "រឿងព្រេងខ្មែរ-1920x1080-30fps.mp4"
    );
    assert.equal(
      buildStory3DVideoFilename(
        "Construction Demo",
        {
          scope: "scene",
          width: 1080,
          height: 1920,
          fps: 60,
          format: "mp4",
        },
        1,
        "webm"
      ),
      "Construction-Demo-scene-2-1080x1920-60fps.webm"
    );
  });

  it("passes through native valid MP4 recordings without calling fetch", async () => {
    let called = false;
    const mp4Blob = new Blob([makeFakeMp4Buffer(512)], { type: "video/mp4" });
    const result = await convertRecordedVideoToMp4(
      mp4Blob,
      { width: 1280, height: 720, fps: 30, quality: "standard" },
      (async () => {
        called = true;
        throw new Error("should not call fetch");
      }) as typeof fetch
    );
    assert.equal(called, false);
    assert.equal(result.ext, "mp4");
    assert.equal(result.usedTranscode, false);
    assert.equal(result.blob, mp4Blob);
  });

  it("transcodes WebM via /api/video/transcode into valid MP4", async () => {
    const webmBlob = new Blob([new Uint8Array(600)], { type: "video/webm;codecs=vp9" });
    const fakeMp4 = makeFakeMp4Buffer(1024);
    let capturedUrl = "";
    const result = await convertRecordedVideoToMp4(
      webmBlob,
      { width: 1280, height: 720, fps: 30, quality: "standard" },
      (async (input: RequestInfo | URL) => {
        capturedUrl = String(input);
        return new Response(fakeMp4, {
          status: 200,
          headers: { "Content-Type": "video/mp4" },
        });
      }) as typeof fetch
    );
    assert.ok(capturedUrl.startsWith("/api/video/transcode?"));
    assert.equal(result.ext, "mp4");
    assert.equal(result.mimeType, "video/mp4");
    assert.equal(result.usedTranscode, true);
    assert.equal(result.blob.size, 1024);
  });

  it("falls back safely to original WebM if transcode server fails or returns invalid data", async () => {
    const webmBlob = new Blob([new Uint8Array(600)], { type: "video/webm" });
    const errResult = await convertRecordedVideoToMp4(
      webmBlob,
      { width: 1280, height: 720, fps: 30, quality: "standard" },
      (async () => new Response("server busy", { status: 503 })) as typeof fetch
    );
    assert.equal(errResult.ext, "webm");
    assert.equal(errResult.blob, webmBlob);
    assert.ok(errResult.fallbackReason?.includes("server busy"));

    const corruptResult = await convertRecordedVideoToMp4(
      webmBlob,
      { width: 1280, height: 720, fps: 30, quality: "standard" },
      (async () =>
        new Response("<html>not an mp4</html>", {
          status: 200,
          headers: { "Content-Type": "text/html" },
        })) as typeof fetch
    );
    assert.equal(corruptResult.ext, "webm");
    assert.equal(corruptResult.blob, webmBlob);
    assert.ok(corruptResult.fallbackReason);
  });
});
