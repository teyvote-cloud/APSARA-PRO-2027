import test from "node:test";
import assert from "node:assert/strict";
import { APSARA_VOICES, VOICE_PRESETS } from "../data/apsaraCatalog.ts";
import {
  APSARA_ARCHIVE_SAMPLES_RAW_BASE,
  APSARA_KIRIVOX_FALLBACK_RAW_BASE,
  APSARA_LEGACY_SAMPLES_RAW_BASE,
  APSARA_PRIMARY_RAW_BASE,
  APSARA_REPO_SLUG,
  APSARA_REPO_URL,
  buildApsaraAssetCandidateUrls,
  enrichRemoteManifestWithCatalogSamples,
  extractSampleUrlsFromUnifiedCatalog,
  mergeSyncedVoicePresets,
  mergeSyncedVoicesWithCatalog,
  normalizePhumiManifestVoices,
  pickGeminiPrebuiltVoice,
  sanitizeApsaraAssetFilename,
  validateLocalVoxBridgeUrl,
} from "./apsaraRepoSync.ts";

test("repository constants point to vensrey80-bit/Khmer-Text-to-Speech.git", () => {
  assert.equal(
    APSARA_REPO_URL,
    "https://github.com/vensrey80-bit/Khmer-Text-to-Speech.git"
  );
  assert.equal(APSARA_REPO_SLUG, "vensrey80-bit/Khmer-Text-to-Speech");
  assert.equal(
    APSARA_PRIMARY_RAW_BASE,
    "https://raw.githubusercontent.com/vensrey80-bit/Khmer-Text-to-Speech/main"
  );
});

test("buildApsaraAssetCandidateUrls prioritizes vensrey80-bit/Khmer-Text-to-Speech and keeps fallbacks", () => {
  const aistudioUrls = buildApsaraAssetCandidateUrls("aistudio", "Sophon_784c3ae1.wav?v=1");
  assert.equal(aistudioUrls.length, 4);
  assert.equal(
    aistudioUrls[0],
    `${APSARA_PRIMARY_RAW_BASE}/public/assets/aistudio/Sophon_784c3ae1.wav`
  );
  assert.equal(
    aistudioUrls[1],
    `${APSARA_KIRIVOX_FALLBACK_RAW_BASE}/public/assets/aistudio/Sophon_784c3ae1.wav`
  );
  assert.equal(
    aistudioUrls[2],
    `${APSARA_LEGACY_SAMPLES_RAW_BASE}/public/assets/aistudio/Sophon_784c3ae1.wav`
  );
  assert.equal(
    aistudioUrls[3],
    `${APSARA_ARCHIVE_SAMPLES_RAW_BASE}/public/assets/aistudio/Sophon_784c3ae1.wav`
  );

  const sampleUrls = buildApsaraAssetCandidateUrls("samples", "Ta Keo.wav");
  assert.equal(
    sampleUrls[0],
    `${APSARA_PRIMARY_RAW_BASE}/public/assets/samples/Ta%20Keo.wav`
  );
  assert.equal(
    sampleUrls[1],
    `${APSARA_KIRIVOX_FALLBACK_RAW_BASE}/public/assets/samples/Ta%20Keo.wav`
  );

  const phumiUrls = buildApsaraAssetCandidateUrls("phumi-voices", "piseth.wav");
  assert.equal(phumiUrls.length, 2);
  assert.equal(
    phumiUrls[0],
    `${APSARA_PRIMARY_RAW_BASE}/public/assets/phumi-voices/piseth.wav`
  );
  assert.equal(
    phumiUrls[1],
    `${APSARA_KIRIVOX_FALLBACK_RAW_BASE}/public/assets/phumi-voices/piseth.wav`
  );
});

test("sanitizeApsaraAssetFilename rejects empty or traversal names", () => {
  assert.equal(sanitizeApsaraAssetFilename("/assets/aistudio/Maly.mp3?t=123"), "Maly.mp3");
  assert.throws(() => sanitizeApsaraAssetFilename(".."));
  assert.throws(() => sanitizeApsaraAssetFilename(""));
});

test("pickGeminiPrebuiltVoice matches KiriVox/ApsaraVox preset mapping", () => {
  assert.equal(pickGeminiPrebuiltVoice("male", "short_reel"), "Puck");
  assert.equal(pickGeminiPrebuiltVoice("male", "news_anchor"), "Fenrir");
  assert.equal(pickGeminiPrebuiltVoice("male", "storyteller"), "Charon");
  assert.equal(pickGeminiPrebuiltVoice("female", "storyteller"), "Zephyr");
  assert.equal(pickGeminiPrebuiltVoice("female", "teacher"), "Kore");
});

test("validateLocalVoxBridgeUrl accepts localhost only and blocks external SSRF hosts", () => {
  assert.equal(validateLocalVoxBridgeUrl("http://127.0.0.1:8765/"), "http://127.0.0.1:8765");
  assert.equal(validateLocalVoxBridgeUrl("http://localhost:8765"), "http://localhost:8765");
  assert.equal(validateLocalVoxBridgeUrl("http://169.254.169.254/latest"), null);
  assert.equal(validateLocalVoxBridgeUrl("https://evil.example.com/tts"), null);
});

test("extractSampleUrlsFromUnifiedCatalog and enrichRemoteManifestWithCatalogSamples map hashed sample URLs", () => {
  const sampleCatalog = `
    {
      id: "89",
      name: "Oudom",
      language: "Khmer",
      sampleUrl: "/assets/aistudio/Oudom_b71f48d6.mp3",
    },
  `;
  const urlMap = extractSampleUrlsFromUnifiedCatalog(sampleCatalog);
  assert.equal(urlMap["oudom"], "/assets/aistudio/Oudom_b71f48d6.mp3");

  const enriched = enrichRemoteManifestWithCatalogSamples(
    [
      { id: "89", name: "Oudom", format: "mp3", filePath: "Oudom.mp3" },
      { id: "16993", name: "Sophon", format: "wav", filePath: "Sophon.wav" },
    ],
    sampleCatalog,
    ["Sophon_784c3ae1.wav"]
  );
  assert.equal(enriched[0].sampleUrl, "/assets/aistudio/Oudom_b71f48d6.mp3");
  assert.equal(enriched[1].sampleUrl, "/assets/aistudio/Sophon_784c3ae1.wav");
});

test("mergeSyncedVoicesWithCatalog preserves all 23 voices and merges updates + new voices", () => {
  assert.equal(APSARA_VOICES.length, 23);

  const res = mergeSyncedVoicesWithCatalog(APSARA_VOICES, [
    {
      id: "91",
      name: "Maly",
      language: "Khmer",
      gender: "female",
      category: "Standard",
      format: "mp3",
      filePath: "Maly.mp3",
      refText: "អត្ថបទគំរូថ្មីពី vensrey80-bit/Khmer-Text-to-Speech",
    },
    {
      id: "999",
      name: "KosalTest",
      language: "Khmer",
      gender: "male",
      category: "Standard",
      format: "mp3",
      filePath: "KosalTest.mp3",
      refText: "សួស្តី កុសល",
      recommendedPreset: "news_anchor",
    },
  ]);

  assert.equal(res.updatedCount, 1);
  assert.equal(res.addedCount, 1);
  assert.equal(res.voices.length, 24);
  assert.equal(
    res.voices.find((v) => v.id === "91")?.refText,
    "អត្ថបទគំរូថ្មីពី vensrey80-bit/Khmer-Text-to-Speech"
  );
  assert.equal(res.voices.find((v) => v.id === "999")?.sampleUrl, "/assets/aistudio/KosalTest.mp3");
});

test("normalizePhumiManifestVoices avoids Rithy collision, maps neutral genders/ages, and merges idempotently", () => {
  const baseNames = new Set(APSARA_VOICES.map((v) => v.name));
  const phumiNormalized = normalizePhumiManifestVoices(
    [
      {
        id: "rithy",
        name: "Rithy",
        nameKm: "រិទ្ធី (Rithy)",
        style: "Khmer voice",
        styleKm: "សំឡេងខ្មែរ",
        category: "Classic",
        gender: "male",
        fileName: "rithy.wav",
        durationSec: 9.28,
      },
      {
        id: "khmer_market_seller",
        name: "Market Seller",
        nameKm: "អ្នកលក់",
        style: "Bright and conversational",
        styleKm: "រស់រវើក",
        category: "Character",
        gender: "neutral",
        fileName: "khmer_market_seller.wav",
        durationSec: 4.82,
      },
      {
        id: "khmer_child_boy",
        name: "Schoolboy",
        nameKm: "ក្មេងប្រុស",
        style: "Lively and curious",
        styleKm: "រីករាយ",
        category: "Character",
        gender: "male",
        fileName: "khmer_child_boy.wav",
        durationSec: 4.99,
      },
    ],
    baseNames
  );

  assert.equal(phumiNormalized.length, 3);
  assert.equal(phumiNormalized[0].id, "phumi_rithy");
  assert.equal(phumiNormalized[0].name, "Rithy (48kHz)");
  assert.equal(phumiNormalized[0].sampleUrl, "/assets/phumi-voices/rithy.wav");
  assert.equal(phumiNormalized[1].gender, "female");
  assert.equal(phumiNormalized[2].ageGroup, "child");

  const firstMerge = mergeSyncedVoicesWithCatalog(APSARA_VOICES, phumiNormalized);
  assert.equal(firstMerge.voices.length, 26);
  assert.equal(firstMerge.addedCount, 3);
  // Base ApsaraVox Rithy (id "87") must stay completely untouched
  assert.equal(firstMerge.voices.find((v) => v.id === "87")?.sampleUrl, "/assets/aistudio/Rithy_f3851cf5.mp3");
  assert.equal(firstMerge.voices.find((v) => v.id === "phumi_rithy")?.sampleUrl, "/assets/phumi-voices/rithy.wav");

  // Re-sync must be idempotent
  const secondMerge = mergeSyncedVoicesWithCatalog(firstMerge.voices, phumiNormalized);
  assert.equal(secondMerge.voices.length, 26);
  assert.equal(secondMerge.addedCount, 0);
  assert.equal(secondMerge.updatedCount, 0);
});

test("mergeSyncedVoicePresets updates preset parameters cleanly", () => {
  const merged = mergeSyncedVoicePresets(VOICE_PRESETS, {
    storyteller: {
      style: "Warm synced storyteller tone",
      cfg_value: 2.2,
      inference_timesteps: 12,
    },
  });
  assert.equal(merged.storyteller.style, "Warm synced storyteller tone");
  assert.equal(merged.storyteller.cfg_value, 2.2);
  assert.equal(merged.storyteller.inference_timesteps, 12);
  assert.equal(merged.news_anchor.style, VOICE_PRESETS.news_anchor.style);
});
