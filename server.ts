import dotenv from "dotenv";
dotenv.config({ quiet: true });
import express from "express";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import {
  GoogleGenAI,
  InteractionStatus,
  Modality,
  ThinkingLevel,
  Type,
  type LiveServerMessage,
} from "@google/genai";
import { WebSocket, WebSocketServer } from "ws";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import {
  connectKeylessWhisper,
  decodeMediaBufferTo16kPcm,
  getKeylessWhisperStatus,
  segmentAndTranslateWordByWordKeyless,
  transcribeAudioKeyless,
  translateDialogueLinesKeyless,
  translateLinesKeylessBatch,
  translateSingleKeyless,
  translateWordPairsKeyless,
  type SttLanguage,
  type SttWordPair,
  type WhisperCustomBatchTranslator,
  type WhisperModelTier,
} from "./src/server/keylessStt.ts";
import {
  executeWithModelAndKeylessFallback,
  GEMINI_FLASH_LITE_MODEL,
  GEMINI_HYDROGEN_MODEL,
  GEMINI_TRANSCRIBE_MODEL,
  isAbortOrTimeoutError,
  isAuthKeyError,
  extractQuotaModelName,
  isDailyQuotaError,
  isMissingGeminiKeyError,
  isProjectTierUnavailableError,
  isQuotaOrUnavailableError,
  ModelQuotaTracker,
  resolveGeminiTtsModelOrder,
  resolveStudioFileModelRoute,
  shouldFallbackFromGeminiTtsError,
  type GeminiStudioModel,
} from "./src/server/geminiFallback.ts";
import { resolveEdgeAndGttsLanguage } from "./src/utils/ttsLanguageRouting.ts";
import {
  PROMPT_ASSEMBLER_SYSTEM_RULE,
  assembleCompiledPrompt,
  evaluatePromptAssemblerRules,
  normalizePromptAssemblerSpec,
} from "./src/utils/promptAssemblerWorkflow.ts";
import {
  AI_STORY_GENRES,
  AI_STORY_TONES,
  cleanHeaderText,
  formatGeneratedStoryAsMarkdown,
  normalizeAiGeneratedStory,
  resolveAiStorySpeedOption,
  type AiStoryGenre,
  type AiStoryTone,
} from "./src/utils/aiStoryGenerator.ts";
import {
  STORY3D_SCENE_PROP_CATALOG,
  STORY3D_SCENE_PROP_TYPES,
  isValidStory3DScenePropType,
} from "./src/utils/story3dSceneProps.ts";
import {
  normalizeNeuralSteadyStyle,
  normalizeNeuralVoiceGenderMode,
  resolveServerNeuralVoiceOverride,
} from "./src/utils/neuralVoiceGender.ts";
import {
  isLocalOnnxDubEngine,
  MMS_V3_COMBO_ENGINE_ID,
  MMS_V3_COMBO_LABEL,
  resolveMmsV3TargetEngine,
} from "./src/utils/mmsV3Combo.ts";
import {
  buildStoryContextSummaryBlock,
  buildTranslationSystemInstruction,
  condenseTranslationPreserveMeaning,
  polishKhmerDramaPhrasing,
  type StoryContextInput,
} from "./src/utils/conciseTranslation.ts";
import {
  isWavWindowSilent,
  measureWavPcmWindowRms,
  sanitizeTranscriptText,
  stripPreviousContextEcho,
  stripStrayThaiFromKhmer,
} from "./src/utils/nonVideoTextFilter.ts";
import {
  detectDetailedLanguage,
  getLanguageInfoMeta,
  normalizeKhmerOrthography,
  segmentSourceWords,
} from "./src/utils/khmerOrthography.ts";
import {
  applySpeedAndPitchToWav,
  createCustomClonedVoice,
  deleteCustomVoice,
  getCustomVoiceById,
  getCustomVoicesDir,
  isValidCustomVoiceFilename,
  listCustomVoices,
  prepareCleanCloneSampleWav,
  resolveCustomVoicePath,
  sanitizeAudioExtHint,
  transcodeWavToMp3,
  updateCustomVoiceMetadata,
} from "./src/server/keylessVoiceClone.ts";
import {
  APSARA_MANIFEST_PATHS,
  APSARA_PRIMARY_RAW_BASE,
  APSARA_REPO_SLUG,
  APSARA_REPO_URL,
  buildApsaraAssetCandidateUrls,
  buildManifestCandidateUrls,
  enrichRemoteManifestWithCatalogSamples,
  normalizePhumiManifestVoices,
  pickGeminiPrebuiltVoice,
  sanitizeApsaraAssetFilename,
  validateLocalVoxBridgeUrl,
  type ApsaraAssetSubfolder,
  type RemoteManifestVoice,
  type RemotePhumiManifestVoice,
  type SyncedManifestResponse,
} from "./src/utils/apsaraRepoSync.ts";
import {
  APSARA_23_ACOUSTIC_PROFILES,
  analyzePcm16kAcoustics,
  buildAcousticClonePlan,
  concatenateHumanizedSpeechChunks,
  hasAudibleWavSignal,
  lookupBuiltinApsara23Profile,
  normalizeWavVoiceClarity,
  resolveTargetVoiceAcousticProfile,
  splitHumanizedSpeechSegments,
  type PcmAcousticStats,
  type VoiceAcousticProfile,
} from "./src/server/apsaraAcousticProfile.ts";
import {
  MMS_TTS_KHM_BASE_REPO,
  MMS_TTS_KHM_Q8_REPO,
  getMmsTtsKhmerStatus,
  synthesizeWithMmsTtsKhmer,
  warmMmsTtsKhmer,
} from "./src/server/mmsTtsKhmer.ts";
import {
  KHMER_TTS_V3_ATTRIBUTION,
  KHMER_TTS_V3_LICENSE,
  KHMER_TTS_V3_REPO,
  getKhmerTtsV3Status,
  synthesizeWithKhmerTtsV3,
  warmKhmerTtsV3,
} from "./src/server/khmerTtsV3.ts";

import {
  DEFAULT_VOXCPM2_KHMER_PRESETS,
  TONLE_TTS_MODEL_ID,
  TONLE_TTS_SPACE_URL_DEFAULT,
  VOXCPM2_KHMER_DEFAULT_MODEL,
  VOXCPM2_KHMER_HF_API_TREE_URL,
  VOXCPM2_KHMER_HF_REPO_ID,
  VOXCPM2_KHMER_HF_TREE_URL,
  VOXCPM2_KHMER_RAW_BASE,
  VOXCPM2_KHMER_REPO_FILES,
  VOXCPM2_KHMER_REPO_SLUG,
  VOXCPM2_KHMER_REPO_URL,
  buildTonleTtsGradioPayload,
  buildVoxCpm2HfResolveUrl,
  buildVoxCpm2RawFileUrl,
  concatenateWavBuffersWithPause,
  isSupportedVoxCpm2Model,
  isVoxCpm2KhmerModelComplete,
  parseVoxCpm2KhmerScriptMeta,
  resolveTonleTtsVoicePreset,
  resolveVoxCpm2StyleParams,
  sanitizeHfModelFilePath,
  sanitizeVoxCpm2RepoFilePath,
  splitKhmerSentences,
  type VoxCpm2KhmerModelFileStatus,
  type VoxCpm2KhmerModelStatus,
  type VoxCpm2KhmerPresetEntry,
  type VoxCpm2KhmerSyncStatus,
  type VoxCpm2ModelId,
} from "./src/utils/voxcpm2KhmerRepo.ts";
import { handleApiRequest as handleSocialDownloaderApiRequest } from "./src/server/socialDownloader/downloader.ts";
import { handleAiThumbnail } from "./src/server/socialDownloader/aiThumbnail.ts";
import { handleTranslateRequest as handleSocialTranslateRequest } from "./src/server/socialDownloader/translation.ts";
import {
  assertSafeExternalUrl,
  resolveContainedFilePath,
  sanitizeExportTier,
  stripAudioBase64DataUriPrefix,
} from "./src/server/socialDownloader/urlSecurity.ts";

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === "production";

const APSARA_GITHUB_RAW_BASE = APSARA_PRIMARY_RAW_BASE;
const APSARAVOX_LOCAL_URL = validateLocalVoxBridgeUrl(process.env.APSARAVOX_LOCAL_URL);
const VOXCPM_PRIMARY_URL =
  process.env.VOXCPM_BASE_URL?.replace(/\/+$/, "") ||
  "https://openbmb-voxcpm-demo.hf.space";
const VOXCPM_KHMER_SPACE_URL =
  process.env.VOXCPM_KHMER_SPACE_URL?.replace(/\/+$/, "") ||
  "https://ravuthz-voxcpm-km.hf.space";
const TONLE_TTS_SPACE_URL =
  process.env.TONLE_TTS_SPACE_URL?.replace(/\/+$/, "") ||
  TONLE_TTS_SPACE_URL_DEFAULT;
const getTonleTtsApiKey = () => (process.env.TONLE_TTS_API_KEY || "").trim();
const VOXCPM2_VENDOR_DIR = path.join(__dirname, "vendor", "voxcpm2-khmer-tts");
const APSARA_KIRIVOX_VENDOR_DIR = path.join(__dirname, "vendor", "kirivox-apsara23");
const VOXCPM2_KHMER_LOCAL_MODEL_DIR = path.join(
  __dirname,
  "vendor",
  "models",
  "ravuthz-VoxCPM2-khmer"
);
const VOXCPM2_KHMER_MANIFEST_FILE = path.join(
  VOXCPM2_KHMER_LOCAL_MODEL_DIR,
  ".hf-tree-manifest.json"
);
let voxCpmZeroGpuCooldownUntil = 0;
let voxCpmBusyCooldownUntil = 0;

const KNOWN_VOXCPM2_KHMER_HF_FILES: Array<{ path: string; size: number }> = [
  { path: ".gitattributes", size: 1519 },
  { path: "README.md", size: 1493 },
  { path: "special_tokens_map.json", size: 1632 },
  { path: "tokenization_voxcpm2.py", size: 2895 },
  { path: "config.json", size: 4336 },
  { path: "tokenizer_config.json", size: 5059 },
  { path: "tokenizer.json", size: 3676772 },
  { path: "audiovae.pth", size: 376951122 },
  { path: "model.safetensors", size: 4580080592 },
];

let voxCpm2ModelState: VoxCpm2KhmerModelStatus = {
  modelId: VOXCPM2_KHMER_HF_REPO_ID,
  repoUrl: VOXCPM2_KHMER_HF_TREE_URL,
  localDir: VOXCPM2_KHMER_LOCAL_MODEL_DIR,
  status: "idle",
  ready: false,
  totalFiles: KNOWN_VOXCPM2_KHMER_HF_FILES.length,
  completedFiles: 0,
  totalBytes: KNOWN_VOXCPM2_KHMER_HF_FILES.reduce((sum, f) => sum + f.size, 0),
  downloadedBytes: 0,
  progressPct: 0,
  currentFile: null,
  speedMbps: null,
  autoActivated: false,
  startedAt: null,
  completedAt: null,
  error: null,
  files: KNOWN_VOXCPM2_KHMER_HF_FILES.map((f) => ({
    path: f.path,
    sizeBytes: f.size,
    downloadedBytes: 0,
    done: false,
  })),
};
let voxCpm2ModelDownloadAbort: AbortController | null = null;
let voxCpm2ModelDownloadPromise: Promise<VoxCpm2KhmerModelStatus> | null = null;

function readSavedHfModelManifest(): Array<{ path: string; size: number }> {
  try {
    if (fs.existsSync(VOXCPM2_KHMER_MANIFEST_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(VOXCPM2_KHMER_MANIFEST_FILE, "utf-8"));
      if (Array.isArray(parsed) && parsed.length > 0) {
        const cleaned = parsed
          .map((item) => {
            const p = sanitizeHfModelFilePath(item?.path);
            const size = Number(item?.size) || 0;
            return p && size > 0 ? { path: p, size } : null;
          })
          .filter((x): x is { path: string; size: number } => Boolean(x));
        if (cleaned.length > 0) return cleaned;
      }
    }
  } catch {
    // ignore corrupt manifest
  }
  return KNOWN_VOXCPM2_KHMER_HF_FILES;
}

function inspectLocalVoxCpm2KhmerModel(
  treeEntries?: Array<{ path: string; size: number }>
): VoxCpm2KhmerModelStatus {
  const entries = (treeEntries && treeEntries.length > 0
    ? treeEntries
    : readSavedHfModelManifest()
  )
    .slice()
    .sort((a, b) => a.size - b.size);

  let totalBytes = 0;
  let downloadedBytes = 0;
  let completedFiles = 0;
  const files: VoxCpm2KhmerModelFileStatus[] = entries.map((entry) => {
    const finalPath = path.join(VOXCPM2_KHMER_LOCAL_MODEL_DIR, entry.path);
    const partPath = `${finalPath}.part`;
    let fileDone = false;
    let fileDownloaded = 0;
    try {
      if (fs.existsSync(finalPath)) {
        const st = fs.statSync(finalPath);
        if (st.isFile() && st.size >= entry.size) {
          fileDone = true;
          fileDownloaded = st.size;
        } else if (st.isFile()) {
          fileDownloaded = st.size;
        }
      } else if (fs.existsSync(partPath)) {
        const pst = fs.statSync(partPath);
        if (pst.isFile()) {
          fileDownloaded = Math.min(entry.size, pst.size);
        }
      }
    } catch {
      // ignore stat failure
    }
    totalBytes += entry.size;
    downloadedBytes += Math.min(entry.size, fileDownloaded);
    if (fileDone) completedFiles++;
    return {
      path: entry.path,
      sizeBytes: entry.size,
      downloadedBytes: fileDownloaded,
      done: fileDone,
    };
  });

  const ready = isVoxCpm2KhmerModelComplete(files);
  const progressPct =
    totalBytes > 0
      ? Number(Math.min(100, (downloadedBytes / totalBytes) * 100).toFixed(1))
      : 0;

  const activeDownloading = Boolean(voxCpm2ModelDownloadPromise);
  const status: VoxCpm2KhmerModelStatus["status"] = activeDownloading
    ? "downloading"
    : ready
    ? "ready"
    : voxCpm2ModelState.status === "error"
    ? "error"
    : "idle";

  voxCpm2ModelState = {
    ...voxCpm2ModelState,
    status,
    ready,
    totalFiles: files.length,
    completedFiles,
    totalBytes,
    downloadedBytes,
    progressPct: ready ? 100 : progressPct,
    autoActivated: ready || voxCpm2ModelState.autoActivated,
    completedAt: ready ? voxCpm2ModelState.completedAt || new Date().toISOString() : null,
    files,
  };
  voxCpm2SyncState = {
    ...voxCpm2SyncState,
    khmerModel: voxCpm2ModelState,
  };
  return voxCpm2ModelState;
}

async function fetchHfVoxCpm2KhmerTree(): Promise<Array<{ path: string; size: number }>> {
  try {
    const res = await fetch(VOXCPM2_KHMER_HF_API_TREE_URL, {
      headers: getHfHeaders({ Accept: "application/json" }),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) {
      return readSavedHfModelManifest();
    }
    const raw = (await res.json()) as Array<{ type?: string; path?: string; size?: number }>;
    if (!Array.isArray(raw)) return readSavedHfModelManifest();
    const parsed = raw
      .filter((item) => item?.type === "file")
      .map((item) => {
        const cleanPath = sanitizeHfModelFilePath(item.path);
        const size = Number(item.size) || 0;
        return cleanPath && size > 0 ? { path: cleanPath, size } : null;
      })
      .filter((x): x is { path: string; size: number } => Boolean(x))
      .sort((a, b) => a.size - b.size);
    if (parsed.length > 0) {
      fs.mkdirSync(VOXCPM2_KHMER_LOCAL_MODEL_DIR, { recursive: true });
      fs.writeFileSync(
        VOXCPM2_KHMER_MANIFEST_FILE,
        JSON.stringify(parsed, null, 2),
        "utf-8"
      );
      return parsed;
    }
  } catch {
    // fallback to known manifest
  }
  return readSavedHfModelManifest();
}

async function downloadSingleHfModelFile(
  relPath: string,
  expectedSize: number,
  alreadyBaseBytes: number,
  totalModelBytes: number,
  signal: AbortSignal
): Promise<number> {
  const destPath = path.join(VOXCPM2_KHMER_LOCAL_MODEL_DIR, relPath);
  const partPath = `${destPath}.part`;
  fs.mkdirSync(path.dirname(destPath), { recursive: true });

  if (fs.existsSync(destPath)) {
    const st = fs.statSync(destPath);
    if (st.isFile() && st.size >= expectedSize) {
      return st.size;
    }
  }

  let resumeOffset = 0;
  if (fs.existsSync(partPath)) {
    const pst = fs.statSync(partPath);
    if (pst.isFile() && pst.size > 0 && pst.size < expectedSize) {
      resumeOffset = pst.size;
    } else if (pst.isFile() && pst.size >= expectedSize) {
      fs.renameSync(partPath, destPath);
      return pst.size;
    }
  }

  const url = buildVoxCpm2HfResolveUrl(relPath);
  const headers = getHfHeaders(
    resumeOffset > 0 ? { Range: `bytes=${resumeOffset}-` } : {}
  );
  const res = await fetch(url, { headers, signal });
  if (!res.ok && res.status !== 206) {
    throw new Error(`HTTP ${res.status} downloading ${relPath}`);
  }
  if (!res.body) {
    throw new Error(`Empty response stream downloading ${relPath}`);
  }

  const appendMode = resumeOffset > 0 && res.status === 206;
  let writtenBytes = appendMode ? resumeOffset : 0;
  const writer = fs.createWriteStream(partPath, {
    flags: appendMode ? "a" : "w",
  });

  const startedWindowAt = Date.now();
  let windowBytes = 0;
  let lastReportAt = 0;

  try {
    const reader = res.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;

      if (!writer.write(value)) {
        await new Promise<void>((resolve, reject) => {
          const onDrain = () => {
            cleanup();
            resolve();
          };
          const onErr = (e: Error) => {
            cleanup();
            reject(e);
          };
          const cleanup = () => {
            writer.off("drain", onDrain);
            writer.off("error", onErr);
          };
          writer.once("drain", onDrain);
          writer.once("error", onErr);
        });
      }

      writtenBytes += value.byteLength;
      windowBytes += value.byteLength;
      const now = Date.now();
      if (now - lastReportAt >= 250) {
        const elapsedSec = Math.max(0.1, (now - startedWindowAt) / 1000);
        const speedMbps = Number(((windowBytes / (1024 * 1024)) / elapsedSec).toFixed(2));
        const totalDownloadedNow = Math.min(
          totalModelBytes,
          alreadyBaseBytes + writtenBytes
        );
        const pct =
          totalModelBytes > 0
            ? Number(Math.min(99.9, (totalDownloadedNow / totalModelBytes) * 100).toFixed(1))
            : 0;
        voxCpm2ModelState = {
          ...voxCpm2ModelState,
          status: "downloading",
          currentFile: relPath,
          downloadedBytes: totalDownloadedNow,
          progressPct: pct,
          speedMbps,
          files: voxCpm2ModelState.files.map((f) =>
            f.path === relPath ? { ...f, downloadedBytes: writtenBytes } : f
          ),
        };
        voxCpm2SyncState = { ...voxCpm2SyncState, khmerModel: voxCpm2ModelState };
        lastReportAt = now;
      }
    }

    await new Promise<void>((resolve, reject) => {
      writer.end(() => resolve());
      writer.once("error", reject);
    });
  } catch (err) {
    writer.destroy();
    throw err;
  }

  const finalStat = fs.statSync(partPath);
  if (expectedSize > 0 && finalStat.size < expectedSize) {
    throw new Error(
      `Incomplete download for ${relPath}: got ${finalStat.size} of ${expectedSize} bytes`
    );
  }
  fs.renameSync(partPath, destPath);
  return finalStat.size;
}

function startVoxCpm2KhmerModelDownload(): VoxCpm2KhmerModelStatus {
  // Always ensure standalone voxcpm2-khmer-tts repo is synced alongside model
  void syncVoxCpm2KhmerRepo(false).catch(() => undefined);

  const preCheck = inspectLocalVoxCpm2KhmerModel();
  if (preCheck.ready) {
    voxCpm2ModelState = {
      ...preCheck,
      status: "ready",
      ready: true,
      autoActivated: true,
      progressPct: 100,
      currentFile: null,
      speedMbps: null,
      error: null,
      completedAt: preCheck.completedAt || new Date().toISOString(),
    };
    voxCpm2SyncState = { ...voxCpm2SyncState, khmerModel: voxCpm2ModelState };
    return voxCpm2ModelState;
  }

  if (voxCpm2ModelDownloadPromise) {
    return voxCpm2ModelState;
  }

  const abortCtrl = new AbortController();
  voxCpm2ModelDownloadAbort = abortCtrl;
  voxCpm2ModelState = {
    ...preCheck,
    status: "downloading",
    autoActivated: true,
    error: null,
    startedAt: voxCpm2ModelState.startedAt || new Date().toISOString(),
  };
  voxCpm2SyncState = { ...voxCpm2SyncState, khmerModel: voxCpm2ModelState };

  voxCpm2ModelDownloadPromise = (async () => {
    try {
      const entries = await fetchHfVoxCpm2KhmerTree();
      let snapshot = inspectLocalVoxCpm2KhmerModel(entries);
      const totalModelBytes = snapshot.totalBytes;

      for (const fileEntry of entries) {
        if (abortCtrl.signal.aborted) {
          throw new Error("Download cancelled");
        }
        const existingItem = snapshot.files.find((f) => f.path === fileEntry.path);
        if (existingItem?.done) continue;

        const baseCompletedBytes = snapshot.files
          .filter((f) => f.done)
          .reduce((acc, f) => acc + f.sizeBytes, 0);

        voxCpm2ModelState = {
          ...snapshot,
          status: "downloading",
          currentFile: fileEntry.path,
          autoActivated: true,
          error: null,
        };
        voxCpm2SyncState = { ...voxCpm2SyncState, khmerModel: voxCpm2ModelState };

        await downloadSingleHfModelFile(
          fileEntry.path,
          fileEntry.size,
          baseCompletedBytes,
          totalModelBytes,
          abortCtrl.signal
        );
        snapshot = inspectLocalVoxCpm2KhmerModel(entries);
      }

      const finalStatus = inspectLocalVoxCpm2KhmerModel(entries);
      voxCpm2ModelState = {
        ...finalStatus,
        status: finalStatus.ready ? "ready" : "error",
        currentFile: null,
        speedMbps: null,
        autoActivated: true,
        completedAt: finalStatus.ready ? new Date().toISOString() : null,
        error: finalStatus.ready ? null : "Verification incomplete for VoxCPM2-khmer files.",
      };
      voxCpm2SyncState = { ...voxCpm2SyncState, khmerModel: voxCpm2ModelState };
      return voxCpm2ModelState;
    } catch (err) {
      const aborted = abortCtrl.signal.aborted;
      const snapshot = inspectLocalVoxCpm2KhmerModel();
      voxCpm2ModelState = {
        ...snapshot,
        status: aborted ? "idle" : "error",
        currentFile: null,
        speedMbps: null,
        error: aborted ? null : err instanceof Error ? err.message : String(err),
      };
      voxCpm2SyncState = { ...voxCpm2SyncState, khmerModel: voxCpm2ModelState };
      return voxCpm2ModelState;
    } finally {
      voxCpm2ModelDownloadPromise = null;
      if (voxCpm2ModelDownloadAbort === abortCtrl) {
        voxCpm2ModelDownloadAbort = null;
      }
    }
  })();

  return voxCpm2ModelState;
}

function cancelVoxCpm2KhmerModelDownload(): VoxCpm2KhmerModelStatus {
  if (voxCpm2ModelDownloadAbort) {
    voxCpm2ModelDownloadAbort.abort();
    voxCpm2ModelDownloadAbort = null;
  }
  voxCpm2ModelDownloadPromise = null;
  const snapshot = inspectLocalVoxCpm2KhmerModel();
  voxCpm2ModelState = {
    ...snapshot,
    status: snapshot.ready ? "ready" : "idle",
    currentFile: null,
    speedMbps: null,
    error: null,
  };
  voxCpm2SyncState = { ...voxCpm2SyncState, khmerModel: voxCpm2ModelState };
  return voxCpm2ModelState;
}

let voxCpm2SyncState: VoxCpm2KhmerSyncStatus = {
  connected: false,
  standalone: true,
  repoUrl: VOXCPM2_KHMER_REPO_URL,
  repoSlug: VOXCPM2_KHMER_REPO_SLUG,
  rawBaseUrl: VOXCPM2_KHMER_RAW_BASE,
  syncMethod: "bundled-fallback",
  commitSha: null,
  syncedAt: "",
  localDir: VOXCPM2_VENDOR_DIR,
  syncedFiles: [],
  presets: { ...DEFAULT_VOXCPM2_KHMER_PRESETS },
  scriptMeta: parseVoxCpm2KhmerScriptMeta(""),
  localPythonReady: false,
  localPythonPath: null,
  localBridgeReady: Boolean(APSARAVOX_LOCAL_URL),
  remoteSpaceUrl: VOXCPM_PRIMARY_URL,
  khmerSpaceUrl: VOXCPM_KHMER_SPACE_URL,
  tonleTtsSpaceUrl: TONLE_TTS_SPACE_URL,
  tonleTtsConfigured: Boolean(getTonleTtsApiKey()),
  khmerModel: voxCpm2ModelState,
};
let voxCpm2SyncInFlight: Promise<VoxCpm2KhmerSyncStatus> | null = null;

async function detectLocalVoxCpm2Python(): Promise<{
  ready: boolean;
  pythonPath: string | null;
}> {
  const candidates = Array.from(
    new Set(
      [
        process.env.VOXCPM2_PYTHON?.trim(),
        path.join(os.homedir(), "voxcpm2-khmer", ".venv", "bin", "python"),
        path.join(os.homedir(), "voxcpm2-khmer", ".venv", "Scripts", "python.exe"),
        "python3",
        "python",
      ].filter((p): p is string => Boolean(p))
    )
  );
  for (const bin of candidates) {
    try {
      const { stdout } = await execFileAsync(
        bin,
        ["-c", "import importlib.util; print('OK' if importlib.util.find_spec('voxcpm') else 'NO')"],
        { timeout: 3500 }
      );
      if (stdout.trim() === "OK") {
        return { ready: true, pythonPath: bin };
      }
    } catch {
      // candidate unavailable
    }
  }
  return { ready: false, pythonPath: null };
}

async function checkLocalBridgeReachable(urlStr: string | null): Promise<boolean> {
  if (!urlStr) return false;
  try {
    const res = await fetch(`${urlStr}/health`, {
      signal: AbortSignal.timeout(1500),
    });
    if (res.ok) return true;
  } catch {
    // ignore
  }
  try {
    const res = await fetch(urlStr, { signal: AbortSignal.timeout(1500) });
    return res.status < 500;
  } catch {
    return false;
  }
}

async function syncVoxCpm2KhmerRepo(
  forceSync = false,
  overrideLocalBridgeUrl?: string | null
): Promise<VoxCpm2KhmerSyncStatus> {
  if (!forceSync && voxCpm2SyncState.connected && voxCpm2SyncState.syncedFiles.length > 0) {
    if (overrideLocalBridgeUrl !== undefined) {
      const validBridge = validateLocalVoxBridgeUrl(overrideLocalBridgeUrl) || APSARAVOX_LOCAL_URL;
      const bridgeReady = await checkLocalBridgeReachable(validBridge);
      voxCpm2SyncState = {
        ...voxCpm2SyncState,
        localBridgeReady: bridgeReady,
      };
    }
    return voxCpm2SyncState;
  }
  if (voxCpm2SyncInFlight) return voxCpm2SyncInFlight;

  voxCpm2SyncInFlight = (async () => {
    fs.mkdirSync(path.dirname(VOXCPM2_VENDOR_DIR), { recursive: true });
    let syncMethod: VoxCpm2KhmerSyncStatus["syncMethod"] = "bundled-fallback";
    let commitSha: string | null = null;
    let syncError: string | undefined;

    try {
      const gitDir = path.join(VOXCPM2_VENDOR_DIR, ".git");
      if (fs.existsSync(gitDir)) {
        await execFileAsync(
          "git",
          ["-C", VOXCPM2_VENDOR_DIR, "pull", "--ff-only", "origin", "main"],
          { timeout: 15000 }
        );
        syncMethod = "git-pull";
      } else {
        if (fs.existsSync(VOXCPM2_VENDOR_DIR)) {
          fs.rmSync(VOXCPM2_VENDOR_DIR, { recursive: true, force: true });
        }
        await execFileAsync(
          "git",
          ["clone", "--depth", "1", VOXCPM2_KHMER_REPO_URL, VOXCPM2_VENDOR_DIR],
          { timeout: 20000 }
        );
        syncMethod = "git-clone";
      }
      const { stdout: shaOut } = await execFileAsync(
        "git",
        ["-C", VOXCPM2_VENDOR_DIR, "rev-parse", "--short", "HEAD"],
        { timeout: 4000 }
      );
      commitSha = shaOut.trim() || null;
    } catch (gitErr) {
      // Fallback: pull all repo files over HTTPS raw GitHub directly
      try {
        fs.mkdirSync(VOXCPM2_VENDOR_DIR, { recursive: true });
        let fetchedCount = 0;
        await Promise.all(
          VOXCPM2_KHMER_REPO_FILES.map(async (relPath) => {
            const rawUrl = buildVoxCpm2RawFileUrl(relPath);
            const resp = await fetch(rawUrl, { signal: AbortSignal.timeout(10000) });
            if (!resp.ok) return;
            const text = await resp.text();
            const destPath = path.join(VOXCPM2_VENDOR_DIR, relPath);
            fs.mkdirSync(path.dirname(destPath), { recursive: true });
            fs.writeFileSync(destPath, text, "utf-8");
            fetchedCount++;
          })
        );
        if (fetchedCount > 0) {
          syncMethod = "raw-github";
        } else {
          syncError = gitErr instanceof Error ? gitErr.message : "Failed syncing voxcpm2-khmer-tts";
        }
      } catch (rawErr) {
        syncError = rawErr instanceof Error ? rawErr.message : String(rawErr);
      }
    }

    const syncedFiles: string[] = [];
    for (const relPath of VOXCPM2_KHMER_REPO_FILES) {
      if (fs.existsSync(path.join(VOXCPM2_VENDOR_DIR, relPath))) {
        syncedFiles.push(relPath);
      }
    }

    let presets: Record<string, VoxCpm2KhmerPresetEntry> = {
      ...DEFAULT_VOXCPM2_KHMER_PRESETS,
    };
    const presetsFile = path.join(VOXCPM2_VENDOR_DIR, "resources", "voice_presets.json");
    if (fs.existsSync(presetsFile)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(presetsFile, "utf-8"));
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          presets = { ...DEFAULT_VOXCPM2_KHMER_PRESETS, ...parsed };
        }
      } catch {
        // keep default presets
      }
    }

    const khmerTtsFile = path.join(VOXCPM2_VENDOR_DIR, "scripts", "khmer_tts.py");
    const pySource = fs.existsSync(khmerTtsFile)
      ? fs.readFileSync(khmerTtsFile, "utf-8")
      : "";
    const scriptMeta = parseVoxCpm2KhmerScriptMeta(pySource);

    const validBridge =
      validateLocalVoxBridgeUrl(overrideLocalBridgeUrl) || APSARAVOX_LOCAL_URL;
    const [pyCheck, bridgeReady] = await Promise.all([
      detectLocalVoxCpm2Python(),
      checkLocalBridgeReachable(validBridge),
    ]);

    voxCpm2SyncState = {
      connected: syncedFiles.length > 0 && !syncError,
      standalone: true,
      repoUrl: VOXCPM2_KHMER_REPO_URL,
      repoSlug: VOXCPM2_KHMER_REPO_SLUG,
      rawBaseUrl: VOXCPM2_KHMER_RAW_BASE,
      syncMethod,
      commitSha,
      syncedAt: new Date().toISOString(),
      localDir: VOXCPM2_VENDOR_DIR,
      syncedFiles,
      presets,
      scriptMeta,
      localPythonReady: pyCheck.ready,
      localPythonPath: pyCheck.pythonPath,
      localBridgeReady: bridgeReady,
      remoteSpaceUrl: VOXCPM_PRIMARY_URL,
      khmerSpaceUrl: VOXCPM_KHMER_SPACE_URL,
      tonleTtsSpaceUrl: TONLE_TTS_SPACE_URL,
      tonleTtsConfigured: Boolean(getTonleTtsApiKey()),
      khmerModel: inspectLocalVoxCpm2KhmerModel(),
      ...(syncError ? { error: syncError } : {}),
    };
    return voxCpm2SyncState;
  })().finally(() => {
    voxCpm2SyncInFlight = null;
  });

  return voxCpm2SyncInFlight;
}

function isZeroGpuQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /ZeroGPU|quota exceeded|runs limit/i.test(msg);
}

function isBackendBusyError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /backend is busy|wait for your turn|in the queue|SessionBusy|BackendBusy|concurrent generation/i.test(
    msg
  );
}

function getHfHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const token = process.env.HF_TOKEN?.trim();
  return token ? { ...extra, Authorization: `Bearer ${token}` } : extra;
}

function getGeminiApiKey(): string {
  const direct = (process.env.GEMINI_API_KEY || "").trim();
  if (direct) return direct;
  try {
    dotenv.config({ override: false, quiet: true });
  } catch {
    // ignore missing .env
  }
  return (process.env.GEMINI_API_KEY || "").trim();
}

const MISSING_GEMINI_KEY_ERROR =
  "មិនទាន់បានកំណត់ GEMINI_API_KEY នៅក្នុង AI Studio ទេ។ សូមចូលទៅ AI Studio Settings (⚙️ ខាងលើស្តាំ) > Secrets > បន្ថែម GEMINI_API_KEY។ (GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.)";

let cachedKey = "";
let cachedAi: GoogleGenAI | null = null;
let cachedTtsAi: GoogleGenAI | null = null;
let cachedLiveAi: GoogleGenAI | null = null;

function ensureClients(): { ai: GoogleGenAI; ttsAi: GoogleGenAI; liveAi: GoogleGenAI } {
  const key = getGeminiApiKey();
  if (!cachedAi || !cachedTtsAi || !cachedLiveAi || key !== cachedKey) {
    cachedKey = key;
    cachedAi = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    cachedTtsAi = new GoogleGenAI({
      apiKey: key,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    cachedLiveAi = new GoogleGenAI({
      apiKey: key,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return { ai: cachedAi, ttsAi: cachedTtsAi, liveAi: cachedLiveAi };
}

function getAi(): GoogleGenAI {
  return ensureClients().ai;
}
function getTtsAi(): GoogleGenAI {
  return ensureClients().ttsAi;
}
function getLiveAi(): GoogleGenAI {
  return ensureClients().liveAi;
}

interface GradioFileData {
  path: string;
  meta: { _type: "gradio.FileData" };
}

const uploadedRefCache = new Map<string, GradioFileData>();
const inFlightUploadCache = new Map<string, Promise<GradioFileData>>();
const inFlightAssetCache = new Map<string, Promise<string>>();

class AdaptiveVoxCpmSemaphore {
  private maxConcurrent = 1;
  private active = 0;
  private waiters: Array<() => void> = [];
  private throttledUntil = 0;
  private nextAllowedStartAt = 0;
  private consecutiveSuccesses = 0;

  async run<T>(task: () => Promise<T>): Promise<T> {
    await this.acquire();
    try {
      const waitMs = this.nextAllowedStartAt - Date.now();
      if (waitMs > 0) {
        await new Promise((r) => setTimeout(r, Math.min(waitMs, 4000)));
      }
      return await task();
    } finally {
      this.release();
    }
  }

  reportBusy(extraDelayMs = 2200) {
    const now = Date.now();
    this.throttledUntil = now + 30000;
    this.nextAllowedStartAt = Math.max(this.nextAllowedStartAt, now + extraDelayMs);
    this.consecutiveSuccesses = 0;
    this.maxConcurrent = 1;
  }

  reportSuccess() {
    this.consecutiveSuccesses++;
    if (
      Date.now() > this.throttledUntil &&
      this.consecutiveSuccesses >= 6 &&
      this.maxConcurrent < 2
    ) {
      this.maxConcurrent = 2;
    }
  }

  private acquire(): Promise<void> {
    if (this.active < this.maxConcurrent) {
      this.active++;
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => {
      this.waiters.push(() => {
        this.active++;
        resolve();
      });
    });
  }

  private release() {
    this.active = Math.max(0, this.active - 1);
    while (this.active < this.maxConcurrent && this.waiters.length > 0) {
      const next = this.waiters.shift();
      if (next) next();
    }
  }
}

const voxCpmSemaphore = new AdaptiveVoxCpmSemaphore();

class SequentialEdgeTtsGate {
  private chain: Promise<void> = Promise.resolve();
  private nextAllowedAt = 0;

  async run<T>(task: () => Promise<T>): Promise<T> {
    let release!: () => void;
    const prev = this.chain;
    this.chain = new Promise<void>((resolve) => {
      release = resolve;
    });
    await prev;
    try {
      const waitMs = this.nextAllowedAt - Date.now();
      if (waitMs > 0) {
        await new Promise((r) => setTimeout(r, waitMs));
      }
      return await task();
    } finally {
      this.nextAllowedAt = Date.now() + 60;
      release();
    }
  }
}

const edgeTtsGate = new SequentialEdgeTtsGate();
const persistentEdgeClients = new Map<string, { tts: MsEdgeTTS; lastUsedAt: number }>();
const EDGE_CLIENT_IDLE_TTL_MS = 3 * 60 * 1000;
let edgeWsCooldownUntil = 0;
let edgeLiveCooldownUntil = 0;
let edgeLiveConsecutiveConnErrors = 0;
let edgeConsecutiveConnErrors = 0;
let edgeConsecutiveStreamDrops = 0;
let geminiTtsCooldownUntil = 0;

function resetEdgeClientForVoice(voiceId: string): void {
  const existing = persistentEdgeClients.get(voiceId);
  if (!existing) return;
  persistentEdgeClients.delete(voiceId);
  try {
    existing.tts.close();
  } catch {
    // ignore close errors
  }
}

function evictStaleEdgeClients(): void {
  const now = Date.now();
  for (const [voiceId, entry] of persistentEdgeClients.entries()) {
    if (now - entry.lastUsedAt > EDGE_CLIENT_IDLE_TTL_MS) {
      resetEdgeClientForVoice(voiceId);
    }
  }
}

interface LiveListenCacheEntry {
  wav: Buffer;
  engineUsed: string;
  voiceId: string;
}

const liveListenWavCache = new Map<string, LiveListenCacheEntry>();
const liveListenInflight = new Map<string, Promise<LiveListenCacheEntry | null>>();
const MAX_LIVE_LISTEN_CACHE_ITEMS = 128;

function getLiveListenCache(key: string): LiveListenCacheEntry | null {
  const hit = liveListenWavCache.get(key);
  if (!hit) return null;
  liveListenWavCache.delete(key);
  liveListenWavCache.set(key, hit);
  return hit;
}

function setLiveListenCache(key: string, entry: LiveListenCacheEntry): void {
  const { wav } = entry;
  if (!wav || wav.length <= 44 || wav.length > 4 * 1024 * 1024) return;
  if (liveListenWavCache.has(key)) {
    liveListenWavCache.delete(key);
  }
  liveListenWavCache.set(key, entry);
  while (liveListenWavCache.size > MAX_LIVE_LISTEN_CACHE_ITEMS) {
    const oldest = liveListenWavCache.keys().next().value;
    if (oldest === undefined) break;
    liveListenWavCache.delete(oldest);
  }
}

const dubSynthCache = new Map<
  string,
  { audioBase64: string; durationSec: number; engineUsed: string }
>();
const MAX_DUB_CACHE_ITEMS = 250;
const activeTempDirs = new Set<string>();

function createManagedTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  activeTempDirs.add(dir);
  return dir;
}

function cleanupManagedTempDir(dir: string) {
  activeTempDirs.delete(dir);
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch {
    // ignore cleanup race
  }
}

function sweepStaleTempDirs(): number {
  let removed = 0;
  try {
    const tmpRoot = os.tmpdir();
    for (const entry of fs.readdirSync(tmpRoot)) {
      if (!entry.startsWith("apsaradub-")) continue;
      const fullPath = path.join(tmpRoot, entry);
      if (activeTempDirs.has(fullPath)) continue;
      try {
        fs.rmSync(fullPath, { recursive: true, force: true });
        removed++;
      } catch {
        // ignore locked files
      }
    }
  } catch {
    // ignore os.tmpdir read failure
  }
  return removed;
}

function setDubCache(
  key: string,
  val: { audioBase64: string; durationSec: number; engineUsed: string }
) {
  if (dubSynthCache.has(key)) dubSynthCache.delete(key);
  dubSynthCache.set(key, val);
  if (dubSynthCache.size > MAX_DUB_CACHE_ITEMS) {
    const oldestKey = dubSynthCache.keys().next().value;
    if (oldestKey) dubSynthCache.delete(oldestKey);
  }
}

const EMOTION_DIRECTIONS: Record<string, string> = {
  natural:
    "Speak in a relaxed, genuine everyday conversational Cambodian tone with warm human presence and soft audible breaths between phrases",
  happy_laugh:
    "Speak with genuine joy, bright audible smile, cheerful upbeat warmth, and natural light laughter",
  comedic_funny:
    "Speak with witty, lively comedic timing, playful pitch lifts, cheeky humor, and lighthearted chuckles",
  stern_firm:
    "Speak with firm, composed, authoritative sternness, measured commanding gravity, and crisp decisive pauses",
  sad_tearful:
    "Speak with deep sadness and heartache, low tender trembling tone, heavy audible sighs, and slow fragile pauses",
  crying_sobbing:
    "Speak with a breaking, tear-filled voice as if actively crying with quivering pitch, choked breath catches, and heartfelt grief",
  angry_intense:
    "Speak with sharp, intense genuine anger and frustration, forceful delivery, sharp audible exhales, and urgent emphasis",
  surprised_gasp:
    "Speak with sudden genuine astonishment, quick audible gasp, lifted expressive pitch, and spontaneous breathless reaction",
  whisper_secret:
    "Speak in a close-mic, airy, breathy whisper with delicate consonants, gentle audible breathiness, and hushed intimacy",
  empathetic_comfort:
    "Speak with deep tenderness, gentle compassion, and soothing reassurance with soft warm breaths",
  singing_sweet:
    "Sing softly and melodiously in a sweet, gentle, lyrical singing voice with smooth flowing pitch melody and delicate sustained vowel vibrato",
};

const BREATH_DIRECTIONS: Record<string, string> = {
  subtle: "Include light subtle natural breathing between clauses",
  natural:
    "Include realistic audible human breathing, soft inhales before phrases, and lifelike conversational micro-pauses",
  expressive:
    "Make human breath sounds vivid and emotionally expressive with audible inhales, sighs, and airy vocal texture",
};

function sanitizeTextForSpeech(input: string): string {
  const stripped = input
    .replace(/<(?:breath|sigh|cry|sob)>/gi, " ... ")
    .replace(/<(?:laugh|gasp)>/gi, ", ")
    .replace(/\|[^|]+\|/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
  if (/[\p{L}\p{N}]/u.test(stripped)) {
    return stripped;
  }
  return input
    .replace(/<(?:breath|sigh|cry|sob|laugh|gasp)>/gi, " ")
    .replace(/\|+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function preserveVocalTagsForGemini(input: string): string {
  return input
    .replace(/<sigh>/gi, " <breath> ")
    .replace(/<(?:cry|sob)>/gi, " <gasp> ")
    .replace(/\|[^|]+\|/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function buildAgeVoiceDirection(
  ageGroup?: string,
  ageYears?: number,
  gender?: string
): string | null {
  const isFemale = gender === "female";
  if (
    typeof ageYears === "number" &&
    Number.isFinite(ageYears) &&
    ageYears > 0 &&
    ageYears < 5
  ) {
    if (ageYears < 1.5) {
      const months = Math.max(6, Math.round(ageYears * 12));
      return `Cute ${months}-month-old Cambodian baby voice, tiny soft innocent giggling tone`;
    }
    return `Sweet ${Math.round(ageYears)}-year-old Cambodian toddler voice, soft playful giggly pitch`;
  }
  if (
    typeof ageYears === "number" &&
    Number.isFinite(ageYears) &&
    ageYears >= 5 &&
    ageYears <= 18
  ) {
    if (ageYears <= 11) {
      return isFemale
        ? `Young ${ageYears}-year-old Cambodian girl voice, bright light youthful pitch`
        : `Young ${ageYears}-year-old Cambodian boy voice, clear youthful schoolboy timbre`;
    }
    return `${ageYears}-year-old Cambodian ${isFemale ? "teenage girl" : "teenage boy"} voice, vibrant adolescent cadence`;
  }
  if (
    typeof ageYears === "number" &&
    Number.isFinite(ageYears) &&
    ageYears >= 48 &&
    ageYears < 60
  ) {
    return isFemale
      ? `Warm ${ageYears}-year-old Cambodian middle-aged woman voice, calm gentle reassuring tone`
      : `Warm ${ageYears}-year-old Cambodian middle-aged man voice, calm good-humored friendly tone`;
  }
  if (
    typeof ageYears === "number" &&
    Number.isFinite(ageYears) &&
    ageYears >= 60 &&
    ageYears <= 100
  ) {
    if (ageYears >= 78) {
      return isFemale
        ? `Tender ${ageYears}-year-old Cambodian elder grandmother voice, delicate warm aged tone with gentle soft smile`
        : `Tender ${ageYears}-year-old Cambodian elder grandfather voice, gentle warm aged vocal grain and unhurried smile`;
    }
    return isFemale
      ? `Authentic ${ageYears}-year-old Cambodian elder grandmother voice, gentle warm aged vocal texture`
      : `Authentic ${ageYears}-year-old Cambodian elder grandfather voice, dignified seasoned aged vocal grain`;
  }
  if (ageGroup === "child") {
    return "High bright Cambodian child voice ages 5-12, innocent playful tone";
  }
  if (ageGroup === "teen") {
    return "Fresh vibrant Cambodian teenager voice ages 13-18, natural youth timbre";
  }
  if (ageGroup === "senior") {
    return "Authentic elderly Cambodian elder voice ages 60-100, dignified aged grain and unhurried drama cadence";
  }
  if (ageGroup === "singer") {
    return "Melodious, gentle, sweet Cambodian singing voice with smooth flowing musical pitch contour";
  }
  return null;
}

function buildControlInstruction(params: {
  style?: string;
  persona?: string;
  emotion?: string;
  breathLevel?: string;
  ageGroup?: string;
  ageYears?: number;
  gender?: string;
}): string {
  const parts: string[] = [];
  const ageDir = buildAgeVoiceDirection(params.ageGroup, params.ageYears, params.gender);
  if (ageDir) parts.push(ageDir);
  if (params.emotion && EMOTION_DIRECTIONS[params.emotion]) {
    parts.push(EMOTION_DIRECTIONS[params.emotion]);
  }
  if (params.breathLevel && BREATH_DIRECTIONS[params.breathLevel]) {
    parts.push(BREATH_DIRECTIONS[params.breathLevel]);
  } else {
    parts.push(BREATH_DIRECTIONS.natural);
  }
  if (params.persona?.trim()) parts.push(params.persona.trim());
  if (params.style?.trim()) parts.push(params.style.trim());
  parts.push(
    "Authentic spoken Cambodian Khmer drama dubbing with expressive character acting and clear pronunciation"
  );
  return parts.join(". ");
}

function computeCfgValue(preset?: string, emotion?: string): number {
  const baseByPreset: Record<string, number> = {
    natural_casual: 1.8,
    comedic: 1.95,
    stern_serious: 2.05,
    news_anchor: 2.0,
    storyteller: 1.85,
    short_reel: 1.95,
    teacher: 1.9,
    singing: 2.0,
  };
  const deltaByEmotion: Record<string, number> = {
    natural: 0,
    happy_laugh: 0.1,
    comedic_funny: 0.15,
    stern_firm: 0.18,
    sad_tearful: -0.1,
    crying_sobbing: -0.15,
    angry_intense: 0.2,
    surprised_gasp: 0.15,
    whisper_secret: -0.2,
    empathetic_comfort: -0.05,
    singing_sweet: 0.15,
  };
  const base = baseByPreset[preset ?? ""] ?? 1.9;
  const delta = deltaByEmotion[emotion ?? ""] ?? 0;
  return Math.min(3.5, Math.max(1.2, Number((base + delta).toFixed(2))));
}

function getWavDurationSec(wavBuffer: Buffer): number {
  try {
    if (wavBuffer.length > 44 && wavBuffer.toString("ascii", 0, 4) === "RIFF") {
      const byteRate = wavBuffer.readUInt32LE(28);
      if (byteRate > 0) {
        let offset = 12;
        while (offset + 8 <= wavBuffer.length) {
          const chunkId = wavBuffer.toString("ascii", offset, offset + 4);
          const chunkSize = wavBuffer.readUInt32LE(offset + 4);
          if (chunkId === "data") {
            return Number((chunkSize / byteRate).toFixed(3));
          }
          offset += 8 + chunkSize;
        }
        return Number(((wavBuffer.length - 44) / byteRate).toFixed(3));
      }
    }
  } catch {
    // fallback below
  }
  return 2.5;
}

function trimWavLeadingTrailingSilence(wavBuffer: Buffer): Buffer {
  try {
    if (wavBuffer.length <= 44 || wavBuffer.toString("ascii", 0, 4) !== "RIFF") {
      return wavBuffer;
    }
    let audioFormat = 1;
    let numChannels = 1;
    let sampleRate = 48000;
    let bitsPerSample = 16;
    let dataOffset = -1;
    let dataSize = 0;

    let offset = 12;
    while (offset + 8 <= wavBuffer.length) {
      const chunkId = wavBuffer.toString("ascii", offset, offset + 4);
      const chunkSize = wavBuffer.readUInt32LE(offset + 4);
      const payloadStart = offset + 8;
      if (chunkId === "fmt " && payloadStart + 16 <= wavBuffer.length) {
        audioFormat = wavBuffer.readUInt16LE(payloadStart);
        numChannels = wavBuffer.readUInt16LE(payloadStart + 2);
        sampleRate = wavBuffer.readUInt32LE(payloadStart + 4);
        bitsPerSample = wavBuffer.readUInt16LE(payloadStart + 14);
      } else if (chunkId === "data") {
        dataOffset = payloadStart;
        dataSize = Math.min(chunkSize, wavBuffer.length - payloadStart);
        break;
      }
      offset = payloadStart + chunkSize + (chunkSize % 2);
    }

    if (audioFormat !== 1 || bitsPerSample !== 16 || dataOffset < 0 || numChannels < 1) {
      return wavBuffer;
    }

    const frameBytes = numChannels * 2;
    const totalFrames = Math.floor(dataSize / frameBytes);
    const minFrames = Math.ceil(sampleRate * 0.25);
    if (totalFrames <= minFrames) return wavBuffer;

    const threshold = 140; // ~ -47 dBFS (gentle so soft Khmer initial consonants are preserved)
    let firstFrame = -1;
    for (let f = 0; f < totalFrames; f++) {
      const base = dataOffset + f * frameBytes;
      let peak = 0;
      for (let ch = 0; ch < numChannels; ch++) {
        const v = Math.abs(wavBuffer.readInt16LE(base + ch * 2));
        if (v > peak) peak = v;
      }
      if (peak >= threshold) {
        firstFrame = f;
        break;
      }
    }
    if (firstFrame === -1) return wavBuffer;

    let lastFrame = firstFrame;
    for (let f = totalFrames - 1; f >= firstFrame; f--) {
      const base = dataOffset + f * frameBytes;
      let peak = 0;
      for (let ch = 0; ch < numChannels; ch++) {
        const v = Math.abs(wavBuffer.readInt16LE(base + ch * 2));
        if (v > peak) peak = v;
      }
      if (peak >= threshold) {
        lastFrame = f;
        break;
      }
    }

    const startPad = Math.round(sampleRate * 0.045);
    const endPad = Math.round(sampleRate * 0.075);
    const trimStart = Math.max(0, firstFrame - startPad);
    const trimEnd = Math.min(totalFrames, lastFrame + 1 + endPad);
    const keptFrames = trimEnd - trimStart;
    if (keptFrames < minFrames || (trimStart === 0 && trimEnd === totalFrames)) {
      return wavBuffer;
    }

    const pcmBytes = keptFrames * frameBytes;
    const out = Buffer.allocUnsafe(44 + pcmBytes);
    out.write("RIFF", 0, "ascii");
    out.writeUInt32LE(36 + pcmBytes, 4);
    out.write("WAVE", 8, "ascii");
    out.write("fmt ", 12, "ascii");
    out.writeUInt32LE(16, 16);
    out.writeUInt16LE(1, 20);
    out.writeUInt16LE(numChannels, 22);
    out.writeUInt32LE(sampleRate, 24);
    out.writeUInt32LE(sampleRate * frameBytes, 28);
    out.writeUInt16LE(frameBytes, 32);
    out.writeUInt16LE(16, 34);
    out.write("data", 36, "ascii");
    out.writeUInt32LE(pcmBytes, 40);
    wavBuffer.copy(out, 44, dataOffset + trimStart * frameBytes, dataOffset + trimEnd * frameBytes);
    return out;
  } catch {
    return wavBuffer;
  }
}

let apsaraManifestCache: SyncedManifestResponse | null = null;
let apsaraSyncInFlight: Promise<SyncedManifestResponse> | null = null;

function copyDirAudioAssetsToCache(srcDir: string, destDir: string): number {
  if (!fs.existsSync(srcDir)) return 0;
  fs.mkdirSync(destDir, { recursive: true });
  let audioCount = 0;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const lower = entry.name.toLowerCase();
    if (!/\.(mp3|wav|json|csv|srt)$/i.test(lower)) continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    try {
      const srcStat = fs.statSync(srcPath);
      const destExists = fs.existsSync(destPath);
      const destStat = destExists ? fs.statSync(destPath) : null;
      if (!destStat || destStat.size !== srcStat.size) {
        fs.copyFileSync(srcPath, destPath);
      }
      if (/\.(mp3|wav)$/i.test(lower)) {
        audioCount++;
      }
    } catch {
      // ignore single-file copy race
    }
  }
  return audioCount;
}

function findMatchingAssetInDir(dirPath: string, safeName: string): string | null {
  const directPath = path.join(dirPath, safeName);
  if (fs.existsSync(directPath) && fs.statSync(directPath).size > 44) {
    return directPath;
  }
  const ext = path.extname(safeName);
  const stem = path.basename(safeName, ext).toLowerCase();
  if (!stem || stem.includes("_") || !fs.existsSync(dirPath)) {
    return null;
  }
  const prefix = `${stem}_`;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const lower = entry.name.toLowerCase();
    if (lower.startsWith(prefix) && (!ext || lower.endsWith(ext.toLowerCase()))) {
      const candidatePath = path.join(dirPath, entry.name);
      if (fs.statSync(candidatePath).size > 44) {
        return candidatePath;
      }
    }
  }
  return null;
}

async function syncApsaraKiriVoxRepo(
  cacheDir: string,
  forceSync = false
): Promise<SyncedManifestResponse> {
  if (!forceSync && apsaraManifestCache?.synced) {
    return apsaraManifestCache;
  }
  if (apsaraSyncInFlight) return apsaraSyncInFlight;

  apsaraSyncInFlight = (async () => {
    fs.mkdirSync(path.dirname(APSARA_KIRIVOX_VENDOR_DIR), { recursive: true });
    let syncMethod: SyncedManifestResponse["syncMethod"] = "local-cache";
    let commitSha: string | null = null;

    try {
      const gitDir = path.join(APSARA_KIRIVOX_VENDOR_DIR, ".git");
      let needsFreshClone = !fs.existsSync(gitDir);
      if (!needsFreshClone) {
        try {
          const { stdout: remoteOut } = await execFileAsync(
            "git",
            ["-C", APSARA_KIRIVOX_VENDOR_DIR, "remote", "get-url", "origin"],
            { timeout: 5000 }
          );
          const currentOrigin = remoteOut.trim().replace(/\.git$/i, "").toLowerCase();
          const expectedOrigin = APSARA_REPO_URL.trim().replace(/\.git$/i, "").toLowerCase();
          if (currentOrigin !== expectedOrigin) {
            needsFreshClone = true;
          }
        } catch {
          needsFreshClone = true;
        }
      }

      if (!needsFreshClone) {
        await execFileAsync(
          "git",
          ["-C", APSARA_KIRIVOX_VENDOR_DIR, "pull", "--ff-only", "origin", "main"],
          { timeout: 25000 }
        );
        syncMethod = "git-pull";
      } else {
        if (fs.existsSync(APSARA_KIRIVOX_VENDOR_DIR)) {
          fs.rmSync(APSARA_KIRIVOX_VENDOR_DIR, { recursive: true, force: true });
        }
        await execFileAsync(
          "git",
          ["clone", "--depth", "1", APSARA_REPO_URL, APSARA_KIRIVOX_VENDOR_DIR],
          { timeout: 60000 }
        );
        syncMethod = "git-clone";
      }
      const { stdout: shaOut } = await execFileAsync(
        "git",
        ["-C", APSARA_KIRIVOX_VENDOR_DIR, "rev-parse", "--short", "HEAD"],
        { timeout: 4000 }
      );
      commitSha = shaOut.trim() || null;
    } catch (gitErr) {
      console.warn(
        "[ApsaraVox 23] git sync unavailable, falling back to HTTPS raw GitHub:",
        gitErr instanceof Error ? gitErr.message : String(gitErr)
      );
    }

    const vendorAistudioDir = path.join(APSARA_KIRIVOX_VENDOR_DIR, "public", "assets", "aistudio");
    const vendorSamplesDir = path.join(APSARA_KIRIVOX_VENDOR_DIR, "public", "assets", "samples");
    const vendorPhumiDir = path.join(APSARA_KIRIVOX_VENDOR_DIR, "public", "assets", "phumi-voices");
    const cacheAistudioDir = path.join(cacheDir, "aistudio");
    const cacheSamplesDir = path.join(cacheDir, "samples");
    const cachePhumiDir = path.join(cacheDir, "phumi-voices");

    let cachedAistudioFiles = copyDirAudioAssetsToCache(vendorAistudioDir, cacheAistudioDir);
    copyDirAudioAssetsToCache(vendorSamplesDir, cacheSamplesDir);
    let cachedPhumiFiles = copyDirAudioAssetsToCache(vendorPhumiDir, cachePhumiDir);

    const readJsonOrFetch = async <T>(relPath: string, label: string): Promise<T> => {
      const localVendorPath = path.join(APSARA_KIRIVOX_VENDOR_DIR, relPath);
      if (fs.existsSync(localVendorPath)) {
        return JSON.parse(fs.readFileSync(localVendorPath, "utf-8")) as T;
      }
      const urls = buildManifestCandidateUrls(relPath);
      for (const u of urls) {
        try {
          const resp = await fetch(u, { signal: AbortSignal.timeout(12000) });
          if (resp.ok) {
            if (syncMethod === "local-cache") syncMethod = "raw-github";
            return await readUpstreamJsonSafe<T>(resp, label);
          }
        } catch {
          // try next candidate
        }
      }
      throw new Error(`Unable to reach ${APSARA_REPO_SLUG} (${label}).`);
    };

    const readJsonOrFetchOptional = async <T>(relPath: string, label: string): Promise<T | null> => {
      try {
        return await readJsonOrFetch<T>(relPath, label);
      } catch {
        return null;
      }
    };

    const readTextOrFetchOptional = async (relPath: string): Promise<string> => {
      const localVendorPath = path.join(APSARA_KIRIVOX_VENDOR_DIR, relPath);
      if (fs.existsSync(localVendorPath)) {
        return fs.readFileSync(localVendorPath, "utf-8");
      }
      const urls = buildManifestCandidateUrls(relPath);
      for (const u of urls) {
        try {
          const resp = await fetch(u, { signal: AbortSignal.timeout(10000) });
          if (resp.ok) return await resp.text();
        } catch {
          // try next candidate
        }
      }
      return "";
    };

    const [voicesManifestRaw, voicePresets, catalogSource, phumiManifestRaw] = await Promise.all([
      readJsonOrFetch<{ voices?: RemoteManifestVoice[] }>(
        APSARA_MANIFEST_PATHS.voicesManifest,
        "ApsaraVox base manifest"
      ),
      readJsonOrFetch<Record<string, { style?: string; cfg_value?: number; inference_timesteps?: number; sentence_pause_ms?: number }>>(
        APSARA_MANIFEST_PATHS.voicePresets,
        "ApsaraVox presets"
      ),
      readTextOrFetchOptional(APSARA_MANIFEST_PATHS.unifiedCatalog),
      readJsonOrFetchOptional<{ voices?: RemotePhumiManifestVoice[] }>(
        APSARA_MANIFEST_PATHS.phumiManifest,
        "Phumi 48kHz Khmer voices manifest"
      ),
    ]);

    const cacheFiles = fs.existsSync(cacheAistudioDir)
      ? fs.readdirSync(cacheAistudioDir)
      : [];
    if (cachedAistudioFiles === 0) {
      cachedAistudioFiles = cacheFiles.filter((f) => /\.(mp3|wav)$/i.test(f)).length;
    }

    const enrichedBaseVoices = enrichRemoteManifestWithCatalogSamples(
      Array.isArray(voicesManifestRaw?.voices) ? voicesManifestRaw.voices : [],
      catalogSource,
      cacheFiles
    );

    const baseNames = new Set(
      enrichedBaseVoices
        .map((v) => (typeof v.name === "string" ? v.name.trim() : ""))
        .filter(Boolean)
    );
    const normalizedPhumiVoices = normalizePhumiManifestVoices(
      Array.isArray(phumiManifestRaw?.voices) ? phumiManifestRaw.voices : [],
      baseNames
    );

    // Ensure every base voice's audio asset is pre-cached locally on disk
    const missingAssets = enrichedBaseVoices
      .map((v) => {
        const sUrl = typeof v.sampleUrl === "string" ? v.sampleUrl.split("?")[0] : "";
        if (sUrl.includes("/assets/aistudio/")) {
          return path.basename(sUrl);
        }
        return typeof v.filePath === "string" ? path.basename(v.filePath) : "";
      })
      .filter((fname) => fname && !findMatchingAssetInDir(cacheAistudioDir, fname));

    if (missingAssets.length > 0) {
      await Promise.allSettled(
        missingAssets.map((fname) => ensureApsaraAssetCached(cacheDir, "aistudio", fname))
      );
      cachedAistudioFiles = fs.existsSync(cacheAistudioDir)
        ? fs.readdirSync(cacheAistudioDir).filter((f) => /\.(mp3|wav)$/i.test(f)).length
        : cachedAistudioFiles;
    }

    // Ensure every Phumi 48kHz Khmer voice asset is pre-cached locally on disk
    const missingPhumiAssets = normalizedPhumiVoices
      .map((v) => (typeof v.filePath === "string" ? path.basename(v.filePath) : ""))
      .filter((fname) => fname && !findMatchingAssetInDir(cachePhumiDir, fname));

    if (missingPhumiAssets.length > 0) {
      await Promise.allSettled(
        missingPhumiAssets.map((fname) => ensureApsaraAssetCached(cacheDir, "phumi-voices", fname))
      );
    }
    if (cachedPhumiFiles === 0 && fs.existsSync(cachePhumiDir)) {
      cachedPhumiFiles = fs.readdirSync(cachePhumiDir).filter((f) => /\.(mp3|wav)$/i.test(f)).length;
    } else if (missingPhumiAssets.length > 0 && fs.existsSync(cachePhumiDir)) {
      cachedPhumiFiles = fs.readdirSync(cachePhumiDir).filter((f) => /\.(mp3|wav)$/i.test(f)).length;
    }

    const combinedVoices = [...enrichedBaseVoices, ...normalizedPhumiVoices];
    const cachedAudioFiles = cachedAistudioFiles + cachedPhumiFiles;

    const result: SyncedManifestResponse = {
      synced: true,
      repo: APSARA_REPO_URL,
      repoSlug: APSARA_REPO_SLUG,
      rawBaseUrl: APSARA_GITHUB_RAW_BASE,
      syncMethod,
      commitSha,
      cachedAudioFiles,
      localDir: APSARA_KIRIVOX_VENDOR_DIR,
      voiceCount: enrichedBaseVoices.length,
      baseVoiceCount: enrichedBaseVoices.length,
      phumiVoiceCount: normalizedPhumiVoices.length,
      totalCatalogVoices: combinedVoices.length || 23,
      syncedAt: new Date().toISOString(),
      voicesManifest: { voices: combinedVoices },
      voicePresets,
    };

    apsaraManifestCache = result;
    return result;
  })().finally(() => {
    apsaraSyncInFlight = null;
  });

  return apsaraSyncInFlight;
}

async function ensureApsaraAssetCached(
  cacheDir: string,
  subFolder: ApsaraAssetSubfolder,
  filename: string
): Promise<string> {
  const safeName = sanitizeApsaraAssetFilename(filename);
  const targetDir = path.join(cacheDir, subFolder);
  fs.mkdirSync(targetDir, { recursive: true });
  const localPath = path.join(targetDir, safeName);

  const existingMatch = findMatchingAssetInDir(targetDir, safeName);
  if (existingMatch) {
    return existingMatch;
  }

  const vendorDir = path.join(APSARA_KIRIVOX_VENDOR_DIR, "public", "assets", subFolder);
  const vendorMatch = findMatchingAssetInDir(vendorDir, safeName);
  if (vendorMatch) {
    const destVendorCopy = path.join(targetDir, path.basename(vendorMatch));
    fs.copyFileSync(vendorMatch, destVendorCopy);
    return destVendorCopy;
  }

  const inflightKey = `${subFolder}::${safeName}`;
  const existing = inFlightAssetCache.get(inflightKey);
  if (existing) return existing;

  const job = (async () => {
    const candidateUrls = buildApsaraAssetCandidateUrls(subFolder, safeName);
    let lastStatus = 404;
    for (const remoteUrl of candidateUrls) {
      try {
        const res = await fetch(remoteUrl, { signal: AbortSignal.timeout(20000) });
        if (res.ok) {
          const buf = Buffer.from(await res.arrayBuffer());
          if (buf.length > 44) {
            fs.writeFileSync(localPath, buf);
            return localPath;
          }
        }
        lastStatus = res.status;
      } catch {
        // try fallback URL
      }
    }
    throw new Error(`Failed fetching ApsaraVox asset (${lastStatus}): ${safeName}`);
  })().finally(() => {
    inFlightAssetCache.delete(inflightKey);
  });

  inFlightAssetCache.set(inflightKey, job);
  return job;
}

async function readUpstreamJsonSafe<T = unknown>(
  res: Response,
  label: string
): Promise<T> {
  const ct = (res.headers.get("content-type") || "").toLowerCase();
  const text = await res.text();
  const trimmed = text.trimStart();
  if (trimmed.startsWith("<") || ct.includes("text/html")) {
    throw new Error(`${label} returned HTML instead of JSON (${res.status})`);
  }
  try {
    return (trimmed ? JSON.parse(text) : {}) as T;
  } catch {
    throw new Error(`${label} returned invalid JSON (${res.status})`);
  }
}

async function sendValidatedFileStream(
  res: express.Response,
  filePath: string,
  contentType: string,
  minBytes: number,
  disposition?: string
): Promise<void> {
  if (!fs.existsSync(filePath)) {
    throw new Error("Generated media output file is missing.");
  }
  const stat = fs.statSync(filePath);
  if (stat.size < minBytes) {
    throw new Error(`Generated media output is too small (${stat.size} bytes).`);
  }
  res.setHeader("Content-Type", contentType);
  res.setHeader("Content-Length", String(stat.size));
  res.setHeader("Cache-Control", "no-store");
  if (disposition) {
    res.setHeader("Content-Disposition", disposition);
  }
  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const stream = fs.createReadStream(filePath);
    const detach = () => {
      res.removeListener("close", onResClose);
      res.removeListener("error", onResError);
      stream.removeListener("error", onStreamError);
      stream.removeListener("end", onStreamEnd);
    };
    const finishOk = () => {
      if (settled) return;
      settled = true;
      detach();
      resolve();
    };
    const finishErr = (err: Error) => {
      if (settled) return;
      settled = true;
      detach();
      stream.destroy();
      reject(err);
    };
    const onResClose = () => {
      stream.destroy();
      finishOk();
    };
    const onResError = (err: Error) => finishErr(err);
    const onStreamError = (err: Error) => finishErr(err);
    const onStreamEnd = () => finishOk();

    res.once("close", onResClose);
    res.once("error", onResError);
    stream.once("error", onStreamError);
    stream.once("end", onStreamEnd);
    stream.pipe(res);
  });
}

async function uploadAudioToGradioSpace(
  spaceUrl: string,
  absFilePath: string
): Promise<GradioFileData> {
  const cacheKey = `${spaceUrl}::${absFilePath}`;
  const cached = uploadedRefCache.get(cacheKey);
  if (cached) return cached;

  const inflight = inFlightUploadCache.get(cacheKey);
  if (inflight) return inflight;

  const job = (async () => {
    const bytes = fs.readFileSync(absFilePath);
    const ext = path.extname(absFilePath).toLowerCase();
    const mime = ext === ".mp3" ? "audio/mpeg" : "audio/wav";
    const form = new FormData();
    form.append("files", new Blob([bytes], { type: mime }), path.basename(absFilePath));

    const upRes = await fetch(`${spaceUrl}/gradio_api/upload`, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(15000),
    });
    if (!upRes.ok) {
      throw new Error(`VoxCPM2 upload failed (${upRes.status})`);
    }
    const uploaded = await readUpstreamJsonSafe<string[]>(upRes, "VoxCPM2 upload");
    if (!Array.isArray(uploaded) || !uploaded[0]) {
      throw new Error("VoxCPM2 upload returned empty file reference.");
    }
    const fileData: GradioFileData = {
      path: uploaded[0],
      meta: { _type: "gradio.FileData" },
    };
    uploadedRefCache.set(cacheKey, fileData);
    return fileData;
  })().finally(() => {
    inFlightUploadCache.delete(cacheKey);
  });

  inFlightUploadCache.set(cacheKey, job);
  return job;
}

function parseGradioSseResult(sseText: string): { url?: string; path?: string } {
  const lines = sseText.split(/\r?\n/);
  let currentEvent = "";
  for (const line of lines) {
    if (line.startsWith("event:")) {
      currentEvent = line.slice(6).trim();
    } else if (line.startsWith("data:")) {
      const payload = line.slice(5).trim();
      if (currentEvent === "error") {
        throw new Error(`VoxCPM2 synthesis error: ${payload}`);
      }
      if (currentEvent === "complete") {
        let parsed: unknown;
        try {
          parsed = JSON.parse(payload);
        } catch {
          throw new Error("VoxCPM2 stream returned malformed JSON payload.");
        }
        const first = Array.isArray(parsed) ? parsed[0] : parsed;
        if (first && (first.url || first.path)) {
          return { url: first.url, path: first.path };
        }
      }
    }
  }
  throw new Error("VoxCPM2 stream ended without audio output.");
}

async function readGradioSseResultFast(
  sseRes: Response
): Promise<{ url?: string; path?: string }> {
  if (!sseRes.body || typeof sseRes.body.getReader !== "function") {
    return parseGradioSseResult(await sseRes.text());
  }
  const reader = sseRes.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: false });
  let buffer = "";
  let currentEvent = "";

  const processLine = (rawLine: string): { url?: string; path?: string } | null => {
    const line = rawLine.trimEnd();
    if (line.startsWith("event:")) {
      currentEvent = line.slice(6).trim();
    } else if (line.startsWith("data:")) {
      const payload = line.slice(5).trim();
      if (currentEvent === "error") {
        throw new Error(`VoxCPM2 synthesis error: ${payload}`);
      }
      if (currentEvent === "complete") {
        let parsed: unknown;
        try {
          parsed = JSON.parse(payload);
        } catch {
          throw new Error("VoxCPM2 stream returned malformed JSON payload.");
        }
        const first = Array.isArray(parsed) ? parsed[0] : parsed;
        if (first && (first.url || first.path)) {
          return { url: first.url, path: first.path };
        }
      }
    }
    return null;
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value && value.byteLength > 0) {
        buffer += decoder.decode(value, { stream: true });
        let nl = buffer.indexOf("\n");
        while (nl !== -1) {
          const line = buffer.slice(0, nl);
          buffer = buffer.slice(nl + 1);
          const found = processLine(line);
          if (found) {
            void reader.cancel().catch(() => {});
            return found;
          }
          nl = buffer.indexOf("\n");
        }
      }
    }
    buffer += decoder.decode();
    if (buffer.trim()) {
      for (const line of buffer.split(/\r?\n/)) {
        const found = processLine(line);
        if (found) return found;
      }
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // ignore
    }
  }
  throw new Error("VoxCPM2 stream ended without audio output.");
}

function is16BitMonoPcmWav(buf: Buffer): boolean {
  try {
    if (buf.length <= 44) return false;
    if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") {
      return false;
    }
    let offset = 12;
    while (offset + 8 <= buf.length) {
      const chunkId = buf.toString("ascii", offset, offset + 4);
      const chunkSize = buf.readUInt32LE(offset + 4);
      const payloadStart = offset + 8;
      if (chunkId === "fmt " && payloadStart + 16 <= buf.length) {
        const audioFormat = buf.readUInt16LE(payloadStart);
        const numChannels = buf.readUInt16LE(payloadStart + 2);
        const bitsPerSample = buf.readUInt16LE(payloadStart + 14);
        return audioFormat === 1 && numChannels === 1 && bitsPerSample === 16;
      }
      offset = payloadStart + chunkSize + (chunkSize % 2);
    }
  } catch {
    return false;
  }
  return false;
}

async function convertAudioBufferTo48kWav(
  inputBuffer: Buffer,
  extHint: string
): Promise<Buffer> {
  const safeExt = sanitizeAudioExtHint(extHint, ".wav");
  if (safeExt === ".wav" && is16BitMonoPcmWav(inputBuffer)) {
    return inputBuffer;
  }
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "apsaradub-"));
  const inPath = path.join(tmpDir, `in${safeExt}`);
  const outPath = path.join(tmpDir, "out.wav");
  try {
    fs.writeFileSync(inPath, inputBuffer);
    await execFileAsync(
      "ffmpeg",
      ["-y", "-i", inPath, "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", outPath],
      { timeout: 25000 }
    );
    return fs.readFileSync(outPath);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function isPromptTooLongError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /PromptTooLongError|Prompt too long|token budget|too long|exceeds.*budget|MAX_TARGET_TEXT_CHARS/i.test(
    msg
  );
}

function isVoxCpmRetryableError(err: unknown): boolean {
  if (isZeroGpuQuotaError(err)) return false;
  if (isBackendBusyError(err)) return true;
  const msg = err instanceof Error ? err.message : String(err);
  return /busy|queue|try again|502|503|504|timeout|ECONNRESET|404|not found|does not exist/i.test(
    msg
  );
}

function estimateTextTokensConservative(text: string): number {
  let total = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code < 128) total += 0.35;
    else if (code >= 0x1780 && code <= 0x17ff) total += 3.2; // Khmer ~2.98 + safety
    else total += 2.2;
  }
  return Math.ceil(total) + 2;
}

async function callVoxCpm2Primary(params: {
  text: string;
  controlInstruction: string;
  refAbsPath?: string;
  refText?: string;
  cfgValue: number;
}): Promise<Buffer> {
  return voxCpmSemaphore.run(async () => {
    let fileData: GradioFileData | null = params.refAbsPath
      ? await uploadAudioToGradioSpace(VOXCPM_PRIMARY_URL, params.refAbsPath)
      : null;
    const promptText = params.refText?.trim() || "";
    const estimatedUltimateTokens =
      estimateTextTokensConservative(promptText + params.text) + 240;
    let usePromptText =
      Boolean(fileData && promptText) && estimatedUltimateTokens <= 1850;
    const fixedCfg = Math.min(3.0, Math.max(1.2, Number(params.cfgValue) || 2.0));
    const cleanControl = params.controlInstruction?.trim() || "";

    const runPredict = async (
      refObj: GradioFileData | null,
      withPromptText: boolean
    ) => {
      const effectivePrompt = refObj && withPromptText ? promptText : "";
      const effectiveControl =
        refObj && withPromptText ? "" : cleanControl;
      const callRes = await fetch(`${VOXCPM_PRIMARY_URL}/gradio_api/call/generate`, {
        method: "POST",
        headers: getHfHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          data: [
            params.text,
            effectiveControl,
            refObj,
            Boolean(refObj && withPromptText && effectivePrompt),
            effectivePrompt,
            fixedCfg,
            false,
            false,
          ],
        }),
        signal: AbortSignal.timeout(25000),
      });
      if (!callRes.ok) {
        throw new Error(`VoxCPM2 primary request failed (${callRes.status})`);
      }
      const { event_id } = await readUpstreamJsonSafe<{ event_id?: string }>(
        callRes,
        "VoxCPM2 primary"
      );
      if (!event_id) {
        throw new Error("VoxCPM2 primary missing event_id.");
      }
      const sseRes = await fetch(
        `${VOXCPM_PRIMARY_URL}/gradio_api/call/generate/${event_id}`,
        { headers: getHfHeaders(), signal: AbortSignal.timeout(65000) }
      );
      if (!sseRes.ok) {
        throw new Error(`VoxCPM2 stream failed (${sseRes.status})`);
      }
      return readGradioSseResultFast(sseRes);
    };

    let result: { url?: string; path?: string } | null = null;
    let lastErr: unknown;

    for (let attempt = 1; attempt <= 5; attempt++) {
      try {
        result = await runPredict(fileData, usePromptText);
        voxCpmSemaphore.reportSuccess();
        break;
      } catch (err) {
        lastErr = err;
        if (isZeroGpuQuotaError(err)) {
          voxCpmZeroGpuCooldownUntil = Date.now() + 10 * 60 * 1000;
          throw err;
        }
        if (usePromptText && isPromptTooLongError(err)) {
          usePromptText = false;
          continue;
        }
        if (attempt === 5 || !isVoxCpmRetryableError(err)) {
          throw err;
        }
        const errMsg = err instanceof Error ? err.message : String(err);
        const isBusy = isBackendBusyError(err);
        if (isBusy) {
          voxCpmSemaphore.reportBusy(2400);
        }
        if (params.refAbsPath && /404|not found|does not exist|upload/i.test(errMsg)) {
          uploadedRefCache.delete(`${VOXCPM_PRIMARY_URL}::${params.refAbsPath}`);
          fileData = await uploadAudioToGradioSpace(VOXCPM_PRIMARY_URL, params.refAbsPath);
        }
        const backoffMs = isBusy
          ? Math.min(9000, 2600 * attempt + Math.floor(Math.random() * 600))
          : Math.min(5000, 900 * attempt + Math.floor(Math.random() * 450));
        await new Promise((r) => setTimeout(r, backoffMs));
      }
    }

    if (!result) {
      throw lastErr || new Error("VoxCPM2 primary failed.");
    }

    const audioUrl =
      result.url ||
      (result.path ? `${VOXCPM_PRIMARY_URL}/gradio_api/file=${result.path}` : "");
    if (!audioUrl) {
      throw new Error("VoxCPM2 returned no audio URL.");
    }
    const safeAudioUrl = (await assertSafeExternalUrl(audioUrl)).toString();
    const audioRes = await fetch(safeAudioUrl, { signal: AbortSignal.timeout(25000) });
    if (!audioRes.ok) {
      throw new Error(`Failed downloading VoxCPM2 audio (${audioRes.status})`);
    }
    const rawBuf = Buffer.from(await audioRes.arrayBuffer());
    if (rawBuf.length <= 44) {
      throw new Error("VoxCPM2 returned empty audio.");
    }
    const extHint = audioUrl.toLowerCase().includes(".mp3") ? ".mp3" : ".wav";
    return convertAudioBufferTo48kWav(rawBuf, extHint);
  });
}

async function callVoxCpm2KhmerSpace(params: {
  text: string;
  refAbsPath?: string;
  refText?: string;
  cfgValue: number;
  inferenceTimesteps: number;
}): Promise<Buffer> {
  return voxCpmSemaphore.run(async () => {
    const fileData: GradioFileData | null = params.refAbsPath
      ? await uploadAudioToGradioSpace(VOXCPM_KHMER_SPACE_URL, params.refAbsPath)
      : null;
    const callRes = await fetch(`${VOXCPM_KHMER_SPACE_URL}/gradio_api/call/generate`, {
      method: "POST",
      headers: getHfHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        data: [
          params.text,
          fileData,
          fileData ? params.refText?.trim() || "" : "",
          Math.min(3.0, Math.max(1.0, Number(params.cfgValue) || 2.0)),
          Math.min(30, Math.max(4, Math.round(params.inferenceTimesteps || 10))),
          false,
          false,
        ],
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!callRes.ok) {
      throw new Error(`VoxCPM-KM space request failed (${callRes.status})`);
    }
    const { event_id } = await readUpstreamJsonSafe<{ event_id?: string }>(
      callRes,
      "VoxCPM-KM space"
    );
    if (!event_id) {
      throw new Error("VoxCPM-KM space missing event_id.");
    }
    const sseRes = await fetch(
      `${VOXCPM_KHMER_SPACE_URL}/gradio_api/call/generate/${event_id}`,
      { headers: getHfHeaders(), signal: AbortSignal.timeout(45000) }
    );
    if (!sseRes.ok) {
      throw new Error(`VoxCPM-KM stream failed (${sseRes.status})`);
    }
    const result = await readGradioSseResultFast(sseRes);
    const audioUrl =
      result.url ||
      (result.path ? `${VOXCPM_KHMER_SPACE_URL}/gradio_api/file=${result.path}` : "");
    if (!audioUrl) {
      throw new Error("VoxCPM-KM returned no audio URL.");
    }
    const safeAudioUrl = (await assertSafeExternalUrl(audioUrl)).toString();
    const audioRes = await fetch(safeAudioUrl, { signal: AbortSignal.timeout(20000) });
    if (!audioRes.ok) {
      throw new Error(`Failed downloading VoxCPM-KM audio (${audioRes.status})`);
    }
    const rawBuf = Buffer.from(await audioRes.arrayBuffer());
    if (rawBuf.length <= 44) {
      throw new Error("VoxCPM-KM returned empty audio.");
    }
    const extHint = audioUrl.toLowerCase().includes(".mp3") ? ".mp3" : ".wav";
    return convertAudioBufferTo48kWav(rawBuf, extHint);
  });
}

async function callTonleTtsSpace(params: {
  text: string;
  preset?: string;
  style?: string | null;
  gender?: string;
  voiceName?: string;
  refAbsPath?: string;
  cfgValue: number;
  inferenceTimesteps: number;
}): Promise<Buffer> {
  const apiKey = getTonleTtsApiKey();
  if (!apiKey) {
    throw new Error(
      "មិនទាន់កំណត់ TONLE_TTS_API_KEY លើ Server សម្រាប់ sokli0102/tonle-tts"
    );
  }
  return voxCpmSemaphore.run(async () => {
    const fileData: GradioFileData | null = params.refAbsPath
      ? await uploadAudioToGradioSpace(TONLE_TTS_SPACE_URL, params.refAbsPath)
      : null;
    const normalizedGender =
      params.gender === "male" || params.gender === "female"
        ? params.gender
        : null;
    const selectedVoice = resolveTonleTtsVoicePreset({
      preset: params.preset,
      voiceHint: params.voiceName,
      gender: normalizedGender,
    });
    const payload = buildTonleTtsGradioPayload({
      apiKey,
      text: params.text,
      voice: selectedVoice,
      customVoice: fileData ? "" : params.style,
      cfgValue: params.cfgValue,
      steps: params.inferenceTimesteps,
      referenceAudio: fileData,
    });
    const callRes = await fetch(`${TONLE_TTS_SPACE_URL}/gradio_api/call/tts`, {
      method: "POST",
      headers: getHfHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(20000),
    });
    if (!callRes.ok) {
      throw new Error(`Tonle TTS space request failed (${callRes.status})`);
    }
    const { event_id } = await readUpstreamJsonSafe<{ event_id?: string }>(
      callRes,
      "Tonle TTS space"
    );
    if (!event_id) {
      throw new Error("Tonle TTS space missing event_id.");
    }
    const sseRes = await fetch(
      `${TONLE_TTS_SPACE_URL}/gradio_api/call/tts/${event_id}`,
      { headers: getHfHeaders(), signal: AbortSignal.timeout(65000) }
    );
    if (!sseRes.ok) {
      throw new Error(`Tonle TTS stream failed (${sseRes.status})`);
    }
    const result = await readGradioSseResultFast(sseRes);
    const audioUrl =
      result.url ||
      (result.path ? `${TONLE_TTS_SPACE_URL}/gradio_api/file=${result.path}` : "");
    if (!audioUrl) {
      throw new Error("Tonle TTS returned no audio URL.");
    }
    const safeAudioUrl = (await assertSafeExternalUrl(audioUrl)).toString();
    const audioRes = await fetch(safeAudioUrl, { signal: AbortSignal.timeout(20000) });
    if (!audioRes.ok) {
      throw new Error(`Failed downloading Tonle TTS audio (${audioRes.status})`);
    }
    const rawBuf = Buffer.from(await audioRes.arrayBuffer());
    if (rawBuf.length <= 44) {
      throw new Error("Tonle TTS returned empty audio.");
    }
    const extHint = audioUrl.toLowerCase().includes(".mp3") ? ".mp3" : ".wav";
    return convertAudioBufferTo48kWav(rawBuf, extHint);
  });
}

async function callLocalKhmerTtsPython(params: {
  pythonPath: string;
  text: string;
  modelId: string;
  preset?: string;
  style?: string | null;
  refAbsPath?: string;
  refText?: string;
  cfgValue: number;
  inferenceTimesteps: number;
  sentencePauseMs: number;
}): Promise<Buffer> {
  const scriptPath = path.join(VOXCPM2_VENDOR_DIR, "scripts", "khmer_tts.py");
  if (!fs.existsSync(scriptPath)) {
    throw new Error("Local scripts/khmer_tts.py not found.");
  }
  const tmpDir = createManagedTempDir("apsaradub-voxcpm2-py-");
  try {
    const outPath = path.join(tmpDir, "out.wav");
    const args: string[] = [
      scriptPath,
      "--text",
      params.text,
      "--model",
      params.modelId,
      "--output",
      outPath,
      "--cfg-value",
      String(params.cfgValue),
      "--inference-timesteps",
      String(params.inferenceTimesteps),
      "--sentence-pause-ms",
      String(params.sentencePauseMs),
    ];
    if (params.preset) {
      args.push("--preset", params.preset);
    }
    if (params.style) {
      args.push("--style", params.style);
    }
    if (params.refAbsPath && fs.existsSync(params.refAbsPath)) {
      const refWavPath = path.join(tmpDir, "ref_48k.wav");
      const rawRef = fs.readFileSync(params.refAbsPath);
      const extHint = path.extname(params.refAbsPath).toLowerCase() || ".wav";
      const wav48 = await convertAudioBufferTo48kWav(rawRef, extHint);
      fs.writeFileSync(refWavPath, wav48);
      if (params.refText?.trim()) {
        args.push("--prompt-wav", refWavPath, "--prompt-text", params.refText.trim());
      } else {
        args.push("--reference-wav", refWavPath);
      }
    }
    await execFileAsync(params.pythonPath, args, { timeout: 120000 });
    const wavBuf = fs.readFileSync(outPath);
    if (wavBuf.length <= 44) {
      throw new Error("khmer_tts.py returned empty WAV output.");
    }
    return convertAudioBufferTo48kWav(wavBuf, ".wav");
  } finally {
    cleanupManagedTempDir(tmpDir);
  }
}

const geminiQuotaTracker = new ModelQuotaTracker();

function isTimeoutOrDeadlineError(err: unknown): boolean {
  return isAbortOrTimeoutError(err);
}

function markAllGeminiModelsUnavailable() {
  geminiQuotaTracker.markAllModelsCoolingDown([
    "gemini-helium",
    GEMINI_FLASH_LITE_MODEL,
    GEMINI_HYDROGEN_MODEL,
    GEMINI_TRANSCRIBE_MODEL,
  ]);
}

function areAllGeminiStudioModelsCoolingDown(): boolean {
  return (
    geminiQuotaTracker.isCoolingDown(GEMINI_FLASH_LITE_MODEL) &&
    geminiQuotaTracker.isCoolingDown(GEMINI_HYDROGEN_MODEL)
  );
}

function isTransientError(err: unknown): boolean {
  if (isDailyQuotaError(err) || isAuthKeyError(err) || isProjectTierUnavailableError(err)) {
    return false;
  }
  const msg = err instanceof Error ? err.message : String(err);
  return /500|INTERNAL|503|UNAVAILABLE|high demand|429|RESOURCE_EXHAUSTED|rate\s*exceeded|rate\s*limit|too many requests|502|504|DEADLINE_EXCEEDED|timeout|timed out|ETIMEDOUT|ECONNRESET|EPIPE|fetch failed|network|socket|UND_ERR|SyntaxError|JSON/i.test(
    msg
  );
}

function parseJsonArrayResilient<T = Record<string, unknown>>(rawText: string): T[] {
  let cleaned = (rawText || "[]").trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
  }
  if (!cleaned) return [];
  try {
    const parsed = JSON.parse(cleaned);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    const startIdx = cleaned.indexOf("[");
    if (startIdx >= 0) {
      const slice = cleaned.slice(startIdx);
      const lastCompleteObj = slice.lastIndexOf("}");
      if (lastCompleteObj > 0) {
        try {
          const recovered = JSON.parse(`${slice.slice(0, lastCompleteObj + 1)}]`);
          if (Array.isArray(recovered)) return recovered;
        } catch {
          // fall through to throw below
        }
      }
    }
    throw new SyntaxError("Invalid JSON array returned by AI model.");
  }
}

function parseJsonObjectResilient<T = Record<string, unknown>>(rawText: string): T {
  let cleaned = (rawText || "{}").trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
  }
  if (!cleaned) return {} as T;
  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as T;
    }
  } catch {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      try {
        const recovered = JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
        if (recovered && typeof recovered === "object" && !Array.isArray(recovered)) {
          return recovered as T;
        }
      } catch {
        // fall through to throw
      }
    }
  }
  throw new SyntaxError("Invalid JSON object returned by AI model.");
}

function resolveSafeThinkingLevel(
  modelName: string,
  preferredLevel?: ThinkingLevel
): ThinkingLevel {
  if (
    modelName === "gemini-3.5-flash-lite" ||
    modelName === "gemini-3.1-flash-lite" ||
    modelName === "gemini-4-live"
  ) {
    if (!preferredLevel) return ThinkingLevel.MINIMAL;
    if (preferredLevel === ThinkingLevel.XHIGH) return ThinkingLevel.HIGH;
    return preferredLevel;
  }
  // gemini-4-hydrogen, gemini-4-neon, gemini-4-argon, gemini-4-carbon do NOT support ThinkingLevel.MINIMAL
  if (!preferredLevel || preferredLevel === ThinkingLevel.MINIMAL) {
    return ThinkingLevel.LOW;
  }
  if (
    preferredLevel === ThinkingLevel.XHIGH &&
    modelName !== "gemini-4-hydrogen" &&
    modelName !== "gemini-4-neon"
  ) {
    return ThinkingLevel.HIGH;
  }
  return preferredLevel;
}

function parseFriendlyApiError(err: unknown): {
  statusCode: number;
  message: string;
} {
  const raw = err instanceof Error ? err.message : String(err);
  let code = 500;
  let innerMsg = raw;

  for (let depth = 0; depth < 3; depth++) {
    try {
      const jsonMatch = innerMsg.match(/\{[\s\S]*\}/);
      if (!jsonMatch) break;
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed?.error?.code) code = Number(parsed.error.code) || code;
      if (typeof parsed?.error?.message === "string" && parsed.error.message.trim()) {
        innerMsg = parsed.error.message.trim();
        continue;
      }
      if (typeof parsed?.error === "string" && parsed.error.trim()) {
        innerMsg = parsed.error.trim();
        continue;
      }
      if (typeof parsed?.message === "string" && parsed.message.trim()) {
        innerMsg = parsed.message.trim();
        continue;
      }
      break;
    } catch {
      break;
    }
  }

  if (isZeroGpuQuotaError(err)) {
    return {
      statusCode: 429,
      message:
        "កូតាឥតគិតថ្លៃរបស់ VoxCPM2 ZeroGPU អស់បណ្តោះអាសន្ន — សូមជ្រើសម៉ាស៊ីន ApsaraVox 23 (Auto) ឬ Neural ខ្មែរ។",
    };
  }
  if (isBackendBusyError(err)) {
    return {
      statusCode: 503,
      message:
        "ម៉ាស៊ីន VoxCPM2 កំពុងជាប់រវល់ (Queue Busy) បណ្តោះអាសន្ន — សូមរង់ចាំបន្តិច ហើយព្យាយាមម្តងទៀត ឬជ្រើស ApsaraVox 23 (Auto)។",
    };
  }
  if (code === 503 || /503|UNAVAILABLE|high demand/i.test(raw)) {
    return {
      statusCode: 503,
      message:
        "ម៉ាស៊ីន AI កំពុងមានអ្នកប្រើប្រាស់ច្រើនបណ្តោះអាសន្ន (503 High Demand) — សូមរង់ចាំបន្តិច ហើយចុចព្យាយាមម្តងទៀត។",
    };
  }
  if (code === 504 || isTimeoutOrDeadlineError(err)) {
    return {
      statusCode: 504,
      message:
        "ម៉ាស៊ីន AI ចំណាយពេលលើសកំណត់ (504 Deadline Exceeded) — សូមព្យាយាមម្តងទៀត ឬបន្ថយទំហំវីដេអូ។",
    };
  }
  if (isDailyQuotaError(err)) {
    const modelName = extractQuotaModelName(err);
    const modelSuffix = modelName ? ` (${modelName})` : "";
    return {
      statusCode: 429,
      message: `កូតាប្រចាំថ្ងៃរបស់ Gemini Free Tier បានអស់ហើយ${modelSuffix}។ សូមរង់ចាំកូតាដំណើរការឡើងវិញ ដំឡើងគម្រោង Billing ឬប្តូរទៅ Smart Auto / Whisper បើចង់បន្តភ្លាមៗ។`,
    };
  }
  if (code === 429 || /429|RESOURCE_EXHAUSTED|rate\s*exceeded|rate\s*limit|too many requests/i.test(raw)) {
    return {
      statusCode: 429,
      message:
        "សំណើទៅកាន់ម៉ាស៊ីន AI លើសកម្រិតកំណត់បណ្តោះអាសន្ន (429) — សូមរង់ចាំបន្តិច ហើយព្យាយាមម្តងទៀត។",
    };
  }
  if (isProjectTierUnavailableError(err)) {
    return {
      statusCode: 403,
      message:
        "គម្រោង Google AI នេះមិនទាន់បើកដំណើរការ Gemini API ឥតគិតថ្លៃទេ — សូមបើក Billing ក្នុង Google AI Studio ឬប្រើមុខងារ Keyless ជំនួស។",
    };
  }
  if (isMissingGeminiKeyError(err)) {
    return {
      statusCode: 400,
      message: MISSING_GEMINI_KEY_ERROR,
    };
  }
  if (code === 403 || (code === 400 && /API_KEY_INVALID|PERMISSION_DENIED/i.test(raw))) {
    return {
      statusCode: code,
      message:
        "សូមពិនិត្យ GEMINI_API_KEY របស់អ្នកក្នុងផ្ទាំង Settings > Secrets។",
    };
  }
  return { statusCode: code >= 400 && code < 600 ? code : 500, message: innerMsg };
}

async function callWithRetry<T>(
  fn: () => Promise<T>,
  maxAttempts = 3,
  baseDelayMs = 900,
  skipRetryOnTimeout = false
): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (
        isDailyQuotaError(err) ||
        isAuthKeyError(err) ||
        isProjectTierUnavailableError(err) ||
        (skipRetryOnTimeout && isTimeoutOrDeadlineError(err)) ||
        !isTransientError(err) ||
        attempt === maxAttempts
      ) {
        throw err;
      }
      const jitter = Math.floor(Math.random() * 450);
      const waitMs = baseDelayMs * Math.pow(2, attempt - 1) + jitter;
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  throw lastErr;
}


function createSilent48kWav(durationSec = 0.45): Buffer {
  const sampleRate = 48000;
  const numSamples = Math.max(4800, Math.round(sampleRate * durationSec));
  const pcmBytes = numSamples * 2;
  const out = Buffer.alloc(44 + pcmBytes);
  out.write("RIFF", 0, "ascii");
  out.writeUInt32LE(36 + pcmBytes, 4);
  out.write("WAVE", 8, "ascii");
  out.write("fmt ", 12, "ascii");
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(1, 22);
  out.writeUInt32LE(sampleRate, 24);
  out.writeUInt32LE(sampleRate * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write("data", 36, "ascii");
  out.writeUInt32LE(pcmBytes, 40);
  return out;
}

function escapeXmlForSsml(input: string): string {
  return input
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, " ")
    .replace(/&/g, " និង ")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
    .replace(/\s+/g, " ")
    .trim();
}

async function quickTranslateChineseCueToKhmer(chineseText: string): Promise<string> {
  if (!getGeminiApiKey() || areAllGeminiStudioModelsCoolingDown()) {
    return translateSingleKeyless(chineseText, "zh", "km");
  }
  for (const model of [GEMINI_FLASH_LITE_MODEL, GEMINI_HYDROGEN_MODEL] as const) {
    if (geminiQuotaTracker.isCoolingDown(model)) continue;
    try {
      const res = await getAi().models.generateContent({
        model,
        contents: chineseText,
        config: {
          httpOptions: { timeout: 15000 },
          systemInstruction:
            "Translate this single Chinese drama dialogue line into concise natural spoken Cambodian Khmer only. Return only the Khmer translation.",
          thinkingConfig: {
            thinkingLevel: resolveSafeThinkingLevel(model, ThinkingLevel.MINIMAL),
          },
        },
      });
      const out = (res.text || "").trim();
      if (out) return out;
    } catch (err) {
      if (isProjectTierUnavailableError(err)) {
        markAllGeminiModelsUnavailable();
        break;
      }
      if (isDailyQuotaError(err)) {
        geminiQuotaTracker.markDailyQuotaExhausted(model, err);
      }
      if (isAuthKeyError(err)) {
        break;
      }
    }
  }
  return translateSingleKeyless(chineseText, "zh", "km");
}

async function decodeFileTo16kPcmAcoustics(
  absPath: string
): Promise<PcmAcousticStats> {
  const { stdout } = await execFileAsync(
    "ffmpeg",
    [
      "-loglevel",
      "error",
      "-nostdin",
      "-i",
      absPath,
      "-t",
      "12",
      "-ar",
      "16000",
      "-ac",
      "1",
      "-f",
      "s16le",
      "pipe:1",
    ],
    { encoding: "buffer", maxBuffer: 12 * 1024 * 1024, timeout: 10000 }
  );
  const count = Math.floor(stdout.length / 2);
  const pcm = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pcm[i] = stdout.readInt16LE(i * 2) / 32768;
  }
  return analyzePcm16kAcoustics(pcm, "auto", "TtsSource");
}

async function applyAcousticVoiceMatchingFilters(params: {
  inputBuffer: Buffer;
  extHint: string;
  targetProfile: VoiceAcousticProfile;
  targetPitchHz?: number;
  ageGroup?: string;
  ageYears?: number;
  emotion?: string;
  volAdjust?: number;
  preserveNaturalDelivery?: boolean;
  clausePitchScale?: number;
  clauseTempoScale?: number;
  clauseGainScale?: number;
  skipNormalize?: boolean;
}): Promise<Buffer> {
  const tmpDir = createManagedTempDir("apsaradub-clone-");
  const safeExt = sanitizeAudioExtHint(params.extHint, ".wav");
  const inPath = path.join(tmpDir, `in${safeExt}`);
  const outPath = path.join(tmpDir, "out.wav");
  try {
    fs.writeFileSync(inPath, params.inputBuffer);
    const sourceStats = await decodeFileTo16kPcmAcoustics(inPath);
    const plan = buildAcousticClonePlan({
      source: sourceStats,
      target: params.targetProfile,
      targetPitchHz: params.targetPitchHz,
      ageGroup: params.ageGroup,
      ageYears: params.ageYears,
      emotion: params.emotion,
      volAdjust: params.volAdjust,
      preserveNaturalDelivery: params.preserveNaturalDelivery,
      clausePitchScale: params.clausePitchScale,
      clauseTempoScale: params.clauseTempoScale,
      clauseGainScale: params.clauseGainScale,
    });

    await execFileAsync(
      "ffmpeg",
      [
        "-loglevel",
        "error",
        "-nostdin",
        "-y",
        "-i",
        inPath,
        "-af",
        plan.ffmpegFilterGraph,
        "-ar",
        "48000",
        "-ac",
        "1",
        "-c:a",
        "pcm_s16le",
        outPath,
      ],
      { timeout: 22000 }
    );
    const filteredWav = fs.readFileSync(outPath);
    return params.skipNormalize ? filteredWav : normalizeWavVoiceClarity(filteredWav);
  } finally {
    cleanupManagedTempDir(tmpDir);
  }
}

async function callLocalVoxCpmServer(params: {
  localUrl: string;
  text: string;
  voiceName: string;
  preset?: string;
  style?: string;
  cfgValue?: number;
  inferenceTimesteps?: number;
  modelId?: string;
  localModelPath?: string;
  refAbsPath?: string;
  refText?: string;
}): Promise<Buffer> {
  const referenceWavBase64 =
    params.refAbsPath && fs.existsSync(params.refAbsPath)
      ? fs.readFileSync(params.refAbsPath).toString("base64")
      : undefined;
  const res = await fetch(`${params.localUrl}/tts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: params.text,
      voice: params.voiceName,
      preset: params.preset || "storyteller",
      clone_mode: params.refText ? "continuation" : "zeroshot",
      style: params.style || "",
      cfg_value: params.cfgValue ?? 2.0,
      inference_timesteps: params.inferenceTimesteps ?? 10,
      model: params.localModelPath || params.modelId || VOXCPM2_KHMER_DEFAULT_MODEL,
      ...(params.localModelPath ? { local_model_path: params.localModelPath } : {}),
      prompt_text: params.refText || "",
      ...(referenceWavBase64 ? { reference_wav_base64: referenceWavBase64 } : {}),
    }),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) {
    throw new Error(`Local VoxCPM2 server failed (${res.status})`);
  }
  const rawBuf = Buffer.from(await res.arrayBuffer());
  if (rawBuf.length <= 44) {
    throw new Error("Local VoxCPM2 server returned empty audio.");
  }
  const ct = (res.headers.get("content-type") || "").toLowerCase();
  const extHint = ct.includes("mpeg") || ct.includes("mp3") ? ".mp3" : ".wav";
  return convertAudioBufferTo48kWav(rawBuf, extHint);
}

async function synthesizeWithGeminiTtsDetailed(params: {
  text: string;
  gender: string;
  ageGroup?: string;
  ageYears?: number;
  emotion?: string;
  breathLevel?: string;
  preset?: string;
  style?: string;
  persona?: string;
  targetProfile: VoiceAcousticProfile;
  targetPitchHz?: number;
  geminiTtsModel?: string;
  listenModelProfile?: string;
  strictGemini?: boolean;
}): Promise<{
  wavBuffer: Buffer;
  modelUsed: string;
  linkedLiveProfile: string;
  linkedLiveLabel: string;
}> {
  if (!getGeminiApiKey()) {
    throw new Error(MISSING_GEMINI_KEY_ERROR);
  }
  if (!params.strictGemini && Date.now() < geminiTtsCooldownUntil) {
    throw new Error("Gemini TTS quota cooldown active.");
  }

  const ttsRoute = resolveGeminiTtsModelOrder({
    geminiTtsModelRaw: params.geminiTtsModel,
    listenModelProfileRaw: params.listenModelProfile,
  });

  const geminiVoice = pickGeminiPrebuiltVoice(params.gender, params.preset);
  const combinedStyle = [params.style, ttsRoute.liveStyleHint]
    .filter(Boolean)
    .join(". ");
  const cleanStyle = buildControlInstruction({
    style: combinedStyle,
    persona: params.persona,
    emotion: params.emotion,
    breathLevel: params.breathLevel,
    ageGroup: params.ageGroup,
    ageYears: params.ageYears,
    gender: params.gender,
  });
  const trimmedText = preserveVocalTagsForGemini(params.text).slice(0, 1500);
  const attempts: Array<{ model: string; delayMs: number }> = [
    { model: ttsRoute.primaryTtsModel, delayMs: 0 },
    { model: ttsRoute.backupTtsModel, delayMs: 250 },
  ];

  let lastErr: unknown = null;
  let wavBuf: Buffer | null = null;
  let modelUsed: string = ttsRoute.primaryTtsModel;
  let quotaFailures = 0;

  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, attempt.delayMs));
    }
    try {
      const res = await getTtsAi().models.generateContent({
        model: attempt.model,
        contents: [
          {
            role: "user",
            parts: [
              {
                text: trimmedText,
                speechMetadata: { style: cleanStyle },
              },
            ],
          },
        ],
        config: {
          httpOptions: { timeout: 25000 },
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: geminiVoice },
            },
          },
        },
      });
      const parts = res.candidates?.[0]?.content?.parts ?? [];
      const audioPart = parts.find((p) => p.inlineData?.data);
      const base64Audio = audioPart?.inlineData?.data;
      if (!base64Audio) {
        lastErr = new Error(`Gemini TTS (${attempt.model}) returned empty audio.`);
        continue;
      }
      const candidateBuf = Buffer.from(base64Audio, "base64");
      if (candidateBuf.length <= 44) {
        lastErr = new Error(`Gemini TTS (${attempt.model}) returned empty buffer.`);
        continue;
      }
      wavBuf = candidateBuf;
      modelUsed = attempt.model;
      break;
    } catch (err) {
      lastErr = err;
      if (isAuthKeyError(err) || isProjectTierUnavailableError(err)) {
        if (!params.strictGemini) {
          geminiTtsCooldownUntil = Date.now() + 15 * 60 * 1000;
        }
        break;
      }
      if (isDailyQuotaError(err)) {
        quotaFailures++;
      }
    }
  }
  if (!wavBuf) {
    if (quotaFailures >= attempts.length) {
      geminiTtsCooldownUntil = Date.now() + 15 * 60 * 1000;
    }
    throw lastErr instanceof Error
      ? lastErr
      : new Error("Gemini TTS returned empty audio.");
  }
  const processedWav = await applyAcousticVoiceMatchingFilters({
    inputBuffer: wavBuf,
    extHint: ".wav",
    targetProfile: params.targetProfile,
    targetPitchHz: params.targetPitchHz,
    ageGroup: params.ageGroup,
    ageYears: params.ageYears,
    emotion: params.emotion,
    preserveNaturalDelivery: true,
  });
  return {
    wavBuffer: processedWav,
    modelUsed,
    linkedLiveProfile: ttsRoute.linkedLiveProfile,
    linkedLiveLabel: ttsRoute.linkedLiveLabel,
  };
}

async function synthesizeWithGeminiTtsFallback(params: {
  text: string;
  gender: string;
  ageGroup?: string;
  ageYears?: number;
  emotion?: string;
  breathLevel?: string;
  preset?: string;
  style?: string;
  persona?: string;
  targetProfile: VoiceAcousticProfile;
  targetPitchHz?: number;
  geminiTtsModel?: string;
  listenModelProfile?: string;
}): Promise<Buffer> {
  const res = await synthesizeWithGeminiTtsDetailed({
    ...params,
    strictGemini: false,
  });
  return res.wavBuffer;
}

function splitTextForGoogleTts(text: string, maxLen = 160): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const clauses = clean
    .replace(/([។៕。！？.!?]+)/g, "$1\n")
    .split("\n")
    .map((c) => c.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const clause of clauses) {
    if (clause.length <= maxLen) {
      chunks.push(clause);
      continue;
    }
    const words = clause.split(/\s+/);
    let curr = "";
    for (const w of words) {
      if (w.length > maxLen) {
        if (curr) {
          chunks.push(curr);
          curr = "";
        }
        for (let i = 0; i < w.length; i += maxLen) {
          chunks.push(w.slice(i, i + maxLen));
        }
      } else if (!curr) {
        curr = w;
      } else if (curr.length + 1 + w.length <= maxLen) {
        curr += ` ${w}`;
      } else {
        chunks.push(curr);
        curr = w;
      }
    }
    if (curr) chunks.push(curr);
  }
  return chunks.filter((c) => /[\p{L}\p{N}]/u.test(c));
}

async function fetchGoogleTranslateMp3Buffer(
  text: string,
  lang: string
): Promise<Buffer> {
  const chunks = splitTextForGoogleTts(text, 160);
  if (chunks.length === 0) {
    return Buffer.alloc(0);
  }
  const fetchChunk = async (chunk: string): Promise<Buffer> => {
    const clients = ["tw-ob", "gtx"] as const;
    let lastErr: unknown;
    for (let attempt = 0; attempt < 2; attempt++) {
      for (const client of clients) {
        try {
          const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${encodeURIComponent(
            lang
          )}&client=${client}&q=${encodeURIComponent(chunk)}`;
          const res = await fetch(url, {
            headers: {
              "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
            },
            signal: AbortSignal.timeout(9000),
          });
          if (!res.ok) {
            lastErr = new Error(`Google Translate TTS failed with status ${res.status}`);
            continue;
          }
          const buf = Buffer.from(await res.arrayBuffer());
          if (buf.length >= 128) {
            return buf;
          }
          lastErr = new Error("Google Translate TTS returned empty audio.");
        } catch (err) {
          lastErr = err;
        }
      }
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 180 + Math.floor(Math.random() * 140)));
      }
    }
    throw lastErr instanceof Error
      ? lastErr
      : new Error("Google Translate TTS failed.");
  };

  const mp3Parts = await Promise.all(chunks.map((chunk) => fetchChunk(chunk)));
  const combinedMp3 = Buffer.concat(mp3Parts);
  if (combinedMp3.length < 128) {
    throw new Error("Google Translate TTS returned empty audio.");
  }
  return combinedMp3;
}

async function synthesizeWithGoogleTranslateTtsFallback(params: {
  text: string;
  lang: string;
  targetProfile: VoiceAcousticProfile;
  targetPitchHz?: number;
  ageGroup?: string;
  ageYears?: number;
  emotion?: string;
}): Promise<Buffer> {
  const combinedMp3 = await fetchGoogleTranslateMp3Buffer(params.text, params.lang);
  if (combinedMp3.length < 128) {
    throw new Error("Google Translate TTS returned empty audio.");
  }

  return applyAcousticVoiceMatchingFilters({
    inputBuffer: combinedMp3,
    extHint: ".mp3",
    targetProfile: params.targetProfile,
    targetPitchHz: params.targetPitchHz,
    ageGroup: params.ageGroup,
    ageYears: params.ageYears,
    emotion: params.emotion,
  });
}

function cleanTextForEdgeNeural(input: string): string {
  return input
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/[「」『』【】《》〈〉♪♫★☆•·]/g, " ")
    .replace(/\p{Extended_Pictographic}/gu, " ")
    .replace(/[。]/g, "។ ")
    .replace(/[！]/g, "! ")
    .replace(/[？]/g, "? ")
    .replace(/[，、]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function runSingleEdgeTtsRequest(params: {
  voiceId: string;
  ssmlSafeText: string;
  fastLive?: boolean;
}): Promise<{ mp3Buf: Buffer | null; err?: unknown; isHandshakeError: boolean }> {
  return edgeTtsGate.run(async () => {
    evictStaleEdgeClients();
    // Pass plain text without <prosody> tags because Edge km-KH frequently drops streams containing <prosody>.
    let entry = persistentEdgeClients.get(params.voiceId);
    let createdFresh = false;
    if (!entry) {
      const tts = new MsEdgeTTS(
        params.fastLive
          ? { connectionTimeoutMs: 4500, synthesisTimeoutMs: 6500 }
          : { connectionTimeoutMs: 7500, synthesisTimeoutMs: 11500 }
      );
      entry = { tts, lastUsedAt: Date.now() };
      persistentEdgeClients.set(params.voiceId, entry);
      createdFresh = true;
    }
    const tts = entry.tts;
    let handshakeCompleted = false;
    try {
      await tts.setMetadata(params.voiceId, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      handshakeCompleted = true;
      const { audioStream } = tts.toStream(params.ssmlSafeText);

      const chunks: Buffer[] = [];
      for await (const chunk of audioStream) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      const combined = Buffer.concat(chunks);
      if (combined.length >= 128) {
        entry.lastUsedAt = Date.now();
        return { mp3Buf: combined, isHandshakeError: false };
      }
      resetEdgeClientForVoice(params.voiceId);
      return {
        mp3Buf: null,
        err: new Error("Edge Neural Khmer TTS returned empty audio."),
        isHandshakeError: false,
      };
    } catch (err) {
      // Discard the broken WebSocket immediately so the next retry opens a clean connection
      resetEdgeClientForVoice(params.voiceId);
      return {
        mp3Buf: null,
        err,
        isHandshakeError: !handshakeCompleted && createdFresh,
      };
    }
  });
}

async function synthesizeWithEdgeKhmerTts(params: {
  text: string;
  gender: string;
  ageGroup?: string;
  ageYears?: number;
  voiceName: string;
  emotion?: string;
  breathLevel?: string;
  preset?: string;
  style?: string;
  persona?: string;
  targetPitchHz?: number;
  targetProfile?: VoiceAcousticProfile;
  preserveOriginalLanguage?: boolean;
  lang?: string;
  steadyStyle?: boolean;
  volAdjust?: number;
  isFamilyDinnerLaugh?: boolean;
  fastLive?: boolean;
  onMeta?: (meta: { engineUsed: string; voiceId: string }) => void;
}): Promise<Buffer> {
  const rawInput = params.text.trim();

  // Detect untranslated CJK BEFORE converting CJK punctuation ("。") into Khmer ("។")
  const hasKhmerLettersInit = /[\u1780-\u17D2\u17E0-\u17E9]/.test(rawInput);
  const hasLatinInit = /[A-Za-z]/.test(rawInput);
  const hasCjkInit = /[\u4E00-\u9FFF]/.test(rawInput);

  let rawText = rawInput;
  if (!params.preserveOriginalLanguage) {
    if (hasCjkInit && !hasKhmerLettersInit && !hasLatinInit) {
      try {
        const translated = await quickTranslateChineseCueToKhmer(sanitizeTextForSpeech(rawInput));
        rawText = /[\p{L}\p{N}]/u.test(translated) ? translated : rawInput;
      } catch {
        rawText = rawInput;
      }
    } else if (hasCjkInit && hasKhmerLettersInit) {
      const khmerOnly = rawInput.replace(/[\u4E00-\u9FFF]+/g, " ");
      rawText = /[\p{L}\p{N}]/u.test(khmerOnly) ? khmerOnly : rawInput;
    }
  }

  // Keep vocal markup tags (<breath>, <sigh>, <gasp>, <laugh>, <cry>, <sob>) intact for prosody splitting
  const rawTextWithTags = cleanTextForEdgeNeural(rawText);
  const plainText = sanitizeTextForSpeech(rawTextWithTags);

  // If line contains only punctuation / pauses (e.g. "..." or "។"), return clean silence instead of failing batch
  if (!plainText || !/[\p{L}\p{N}]/u.test(plainText)) {
    return createSilent48kWav(0.45);
  }

  const ssmlSafeText = escapeXmlForSsml(plainText);
  if (!ssmlSafeText || !/[\p{L}\p{N}]/u.test(ssmlSafeText)) {
    return createSilent48kWav(0.45);
  }

  const ttsRoute = resolveEdgeAndGttsLanguage(
    plainText,
    params.preserveOriginalLanguage ? params.lang : undefined,
    params.gender
  );
  const voiceId = ttsRoute.edgeVoiceId;
  const gttsLang = ttsRoute.gttsLang;

  let targetProfile =
    params.targetProfile ||
    lookupBuiltinApsara23Profile(params.voiceName) ||
    (await resolveTargetVoiceAcousticProfile({
      voiceName: params.voiceName,
      gender: params.gender,
    }));
  if (params.gender === "male" && targetProfile.gender !== "male") {
    targetProfile = APSARA_23_ACOUSTIC_PROFILES.Arun;
  } else if (params.gender === "female" && targetProfile.gender !== "female") {
    targetProfile = APSARA_23_ACOUSTIC_PROFILES.Maly;
  }

  // For English lines when Gemini TTS is active (and steadyStyle is disabled), prefer Gemini TTS
  if (
    !params.steadyStyle &&
    gttsLang === "en" &&
    getGeminiApiKey() &&
    Date.now() >= geminiTtsCooldownUntil
  ) {
    try {
      const geminiEnWav = await synthesizeWithGeminiTtsFallback({
        text: rawTextWithTags,
        gender: params.gender,
        ageGroup: params.ageGroup,
        ageYears: params.ageYears,
        emotion: params.emotion,
        breathLevel: params.breathLevel,
        preset: params.preset,
        style: params.style,
        persona: params.persona,
        targetProfile,
        targetPitchHz: params.targetPitchHz,
      });
      if (hasAudibleWavSignal(geminiEnWav)) {
        return geminiEnWav;
      }
    } catch {
      // fall through to Edge/GTTS pipeline
    }
  }

  const isPureNeuralVoiceName = /^(piseth|sreymom)$/i.test(String(params.voiceName || "").trim());

  // Edge request helper with multi-attempt retry so km-KH-PisethNeural / SreymomNeural stay reliable
  const tryEdgeOnce = async (
    clauseRaw: string
  ): Promise<{ mp3Buf: Buffer | null; err?: unknown }> => {
    const clauseSsml = escapeXmlForSsml(clauseRaw);
    if (!clauseSsml || !/[\p{L}\p{N}]/u.test(clauseSsml)) {
      return { mp3Buf: null };
    }
    if (params.fastLive) {
      if (Date.now() < edgeLiveCooldownUntil) {
        return { mp3Buf: null };
      }
    } else if (!params.steadyStyle && Date.now() < edgeWsCooldownUntil) {
      return { mp3Buf: null };
    }
    const maxAttempts = params.fastLive ? 3 : params.steadyStyle ? 5 : 4;
    const maxBudgetMs = params.fastLive ? 10500 : 28000;
    const startedAt = Date.now();
    let lastAttemptErr: unknown;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      if (attempt > 0) {
        if (Date.now() - startedAt >= maxBudgetMs) break;
        const delayMs = params.fastLive
          ? 80 * attempt + Math.floor(Math.random() * 60)
          : 200 * attempt + Math.floor(Math.random() * 140);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
      // On later retry attempts, replace erratic exclamation/ellipsis bursts that occasionally trigger Edge early closes
      const attemptText =
        attempt >= 1
          ? clauseRaw.replace(/[.…]+/g, " ").replace(/[!?]+/g, " ").replace(/\s+/g, " ").trim() || clauseRaw
          : clauseRaw;
      const attemptSsml = escapeXmlForSsml(attemptText);
      const res = await runSingleEdgeTtsRequest({
        voiceId,
        ssmlSafeText: attemptSsml || clauseSsml,
        fastLive: params.fastLive,
      });
      if (res.mp3Buf) {
        edgeConsecutiveConnErrors = 0;
        edgeConsecutiveStreamDrops = 0;
        if (params.fastLive) {
          edgeLiveConsecutiveConnErrors = 0;
        }
        return { mp3Buf: res.mp3Buf };
      }
      lastAttemptErr = res.err;
      if (params.fastLive) {
        // Only cool down on repeated hard handshake failures — never on transient stream drops
        if (res.isHandshakeError) {
          edgeLiveConsecutiveConnErrors++;
          if (edgeLiveConsecutiveConnErrors >= 8) {
            edgeLiveCooldownUntil = Date.now() + 6 * 1000;
          }
        }
      } else if (!params.steadyStyle) {
        if (res.isHandshakeError) {
          edgeConsecutiveConnErrors++;
          if (edgeConsecutiveConnErrors >= 10) {
            edgeWsCooldownUntil = Date.now() + 10 * 1000;
          }
        } else {
          edgeConsecutiveStreamDrops++;
          if (edgeConsecutiveStreamDrops >= 12) {
            edgeWsCooldownUntil = Date.now() + 8 * 1000;
          }
        }
      }
    }
    return { mp3Buf: null, err: lastAttemptErr };
  };

  let lastEdgeErr: unknown;

  // Steady-style pure Neural Khmer mode:
  // Serialize Edge WebSocket requests with up to 7 attempts so Edge delivers pure km-KH-PisethNeural/SreymomNeural.
  // If Edge still drops a clause in emergency fallback, match pitch cleanly to Piseth (~134Hz) or Sreymom (~195Hz).
  if (params.steadyStyle) {
    const steadyClauses =
      plainText.length > 180 ? splitTextForGoogleTts(plainText, 180) : [plainText];
    const steadyFallbackProfile: VoiceAcousticProfile =
      targetProfile.gender === "male"
        ? { ...APSARA_23_ACOUSTIC_PROFILES.Arun, f0Hz: 134, sylRate: 7.94 }
        : { ...APSARA_23_ACOUSTIC_PROFILES.Maly, f0Hz: 195 };
    const steadyChunkWavs: Buffer[] = [];
    let steadyAllFromEdge = true;
    for (const clause of steadyClauses) {
      const edgeRes = await tryEdgeOnce(clause);
      let chunkMp3 = edgeRes.mp3Buf;
      let fromEdge = Boolean(chunkMp3 && chunkMp3.length >= 128);
      if (!fromEdge) {
        steadyAllFromEdge = false;
      }
      if (!fromEdge && edgeRes.err) {
        lastEdgeErr = edgeRes.err;
      }
      if (!fromEdge) {
        try {
          const gtChunk = await fetchGoogleTranslateMp3Buffer(clause, gttsLang);
          if (gtChunk.length >= 128) {
            chunkMp3 = gtChunk;
          }
        } catch (gtErr) {
          lastEdgeErr = gtErr;
        }
      }
      if (chunkMp3 && chunkMp3.length >= 128) {
        const wavChunk = fromEdge
          ? await convertAudioBufferTo48kWav(chunkMp3, ".mp3")
          : await applyAcousticVoiceMatchingFilters({
              inputBuffer: chunkMp3,
              extHint: ".mp3",
              targetProfile: steadyFallbackProfile,
              emotion: "natural",
              skipNormalize: true,
            });
        steadyChunkWavs.push(trimWavLeadingTrailingSilence(wavChunk));
      }
    }
    if (steadyChunkWavs.length === steadyClauses.length && steadyChunkWavs.length > 0) {
      const combinedWav =
        steadyChunkWavs.length === 1
          ? steadyChunkWavs[0]
          : concatenateWavBuffersWithPause(steadyChunkWavs, 90);
      const finalSteadyWav = normalizeWavVoiceClarity(combinedWav);
      if (hasAudibleWavSignal(finalSteadyWav)) {
        params.onMeta?.({
          engineUsed: steadyAllFromEdge ? "edge-neural-km" : "gtts-fallback",
          voiceId: steadyAllFromEdge ? voiceId : gttsLang,
        });
        return finalSteadyWav;
      }
    }
  }

  // Humanized Multi-Clause Prosody & Organic Breath Engine (active when steadyStyle is off or gentle family-dinner laughter is active)
  const useGentleDinnerLaugh = Boolean(params.isFamilyDinnerLaugh);
  const clampedVolAdjust =
    typeof params.volAdjust === "number" && Number.isFinite(params.volAdjust)
      ? Math.max(0.65, Math.min(1.05, params.volAdjust))
      : undefined;
  const segments =
    (params.fastLive && plainText.length <= 180) ||
    (params.steadyStyle && !useGentleDinnerLaugh)
      ? []
      : splitHumanizedSpeechSegments(rawTextWithTags, {
          emotion: params.emotion,
          breathLevel: params.breathLevel,
          preset: params.preset,
          maxSegments: 4,
          gentleLaugh: useGentleDinnerLaugh,
        });

  if (segments.length >= 1) {
    try {
      const rawAudioClauses = await Promise.all(
        segments.map(async (seg) => {
          const segSpeakable = sanitizeTextForSpeech(seg.text);
          if (!segSpeakable || !/[\p{L}\p{N}]/u.test(segSpeakable)) {
            return { seg, mp3Buf: null as Buffer | null };
          }
          const edgeRes = await tryEdgeOnce(segSpeakable);
          if (edgeRes.mp3Buf && edgeRes.mp3Buf.length >= 128) {
            return { seg, mp3Buf: edgeRes.mp3Buf };
          }
          if (edgeRes.err) lastEdgeErr = edgeRes.err;
          const gtChunk = await fetchGoogleTranslateMp3Buffer(segSpeakable, gttsLang);
          return { seg, mp3Buf: gtChunk };
        })
      );

      const validClauses = rawAudioClauses.filter(
        (item): item is { seg: (typeof segments)[number]; mp3Buf: Buffer } =>
          Boolean(item.mp3Buf && item.mp3Buf.length >= 128)
      );

      if (validClauses.length === rawAudioClauses.length && validClauses.length > 0) {
        const processedChunks: Array<{
          wav: Buffer;
          pauseAfterMs: number;
          breathBefore?: "breath" | "sigh" | "gasp" | "laugh" | null;
          breathAfter?: "breath" | "sigh" | "gasp" | "laugh" | null;
        }> = [];
        for (const item of validClauses) {
          const filteredClause = await applyAcousticVoiceMatchingFilters({
            inputBuffer: item.mp3Buf,
            extHint: ".mp3",
            targetProfile,
            targetPitchHz: params.targetPitchHz,
            ageGroup: params.ageGroup,
            ageYears: params.ageYears,
            emotion: params.emotion,
            volAdjust: clampedVolAdjust,
            clausePitchScale: item.seg.pitchScale,
            clauseTempoScale: item.seg.tempoScale,
            clauseGainScale: item.seg.gainScale,
            skipNormalize: true,
          });
          const trimmedClause = trimWavLeadingTrailingSilence(filteredClause);
          processedChunks.push({
            wav: trimmedClause,
            pauseAfterMs: item.seg.pauseAfterMs,
            breathBefore: item.seg.breathBefore,
            breathAfter: item.seg.breathAfter,
          });
        }

        const stitched = concatenateHumanizedSpeechChunks(processedChunks, {
          gender: targetProfile.gender,
          breathLevel: params.breathLevel,
          f0Hz: targetProfile.f0Hz,
          ageYears: params.ageYears,
          gentleLaugh: useGentleDinnerLaugh,
        });
        const finalHumanWav = normalizeWavVoiceClarity(stitched);
        if (hasAudibleWavSignal(finalHumanWav)) {
          return finalHumanWav;
        }
      }
    } catch (humanErr) {
      lastEdgeErr = humanErr;
    }
  }

  // Whole-line fallback path if steady or multi-clause path fails for any edge case
  const edgeClauses =
    plainText.length > 160 ? splitTextForGoogleTts(plainText, 160) : [plainText];

  const fallbackClauseWavs: Buffer[] = [];
  let fallbackAllFromEdge = true;
  for (const clause of edgeClauses) {
    const res = await tryEdgeOnce(clause);
    let mp3Chunk = res.mp3Buf;
    const fromEdge = Boolean(mp3Chunk && mp3Chunk.length >= 128);
    if (!fromEdge) {
      fallbackAllFromEdge = false;
      if (res.err) lastEdgeErr = res.err;
      try {
        const gtChunk = await fetchGoogleTranslateMp3Buffer(clause, gttsLang);
        if (gtChunk.length >= 128) {
          mp3Chunk = gtChunk;
        }
      } catch (gtErr) {
        lastEdgeErr = gtErr;
      }
    }
    if (!mp3Chunk || mp3Chunk.length < 128) continue;
    try {
      const keepPureEdgeTimbre =
        fromEdge && (isPureNeuralVoiceName || (params.steadyStyle && !useGentleDinnerLaugh));
      const wavChunk = keepPureEdgeTimbre
        ? trimWavLeadingTrailingSilence(await convertAudioBufferTo48kWav(mp3Chunk, ".mp3"))
        : trimWavLeadingTrailingSilence(
            await applyAcousticVoiceMatchingFilters({
              inputBuffer: mp3Chunk,
              extHint: ".mp3",
              targetProfile,
              targetPitchHz: params.steadyStyle ? undefined : params.targetPitchHz,
              ageGroup: params.steadyStyle ? undefined : params.ageGroup,
              ageYears: params.steadyStyle ? undefined : params.ageYears,
              emotion: params.steadyStyle ? "natural" : params.emotion,
              volAdjust: clampedVolAdjust,
              skipNormalize: true,
            })
          );
      fallbackClauseWavs.push(wavChunk);
    } catch (filterErr) {
      lastEdgeErr = filterErr;
    }
  }

  if (fallbackClauseWavs.length === edgeClauses.length && fallbackClauseWavs.length > 0) {
    const stitchedFallback =
      fallbackClauseWavs.length === 1
        ? fallbackClauseWavs[0]
        : concatenateWavBuffersWithPause(fallbackClauseWavs, 90);
    const edgeWav = normalizeWavVoiceClarity(stitchedFallback);
    if (hasAudibleWavSignal(edgeWav)) {
      params.onMeta?.({
        engineUsed: fallbackAllFromEdge ? "edge-neural-km" : "gtts-fallback",
        voiceId: fallbackAllFromEdge ? voiceId : gttsLang,
      });
      return edgeWav;
    }
    lastEdgeErr = new Error("Edge Neural TTS produced silent output.");
  }

  let gttsErr: unknown;
  try {
    const gttsWav = await synthesizeWithGoogleTranslateTtsFallback({
      text: plainText,
      lang: gttsLang,
      targetProfile,
      targetPitchHz: params.steadyStyle ? undefined : params.targetPitchHz,
      ageGroup: params.steadyStyle ? undefined : params.ageGroup,
      ageYears: params.steadyStyle ? undefined : params.ageYears,
      emotion: params.steadyStyle ? "natural" : params.emotion,
    });
    if (hasAudibleWavSignal(gttsWav)) {
      params.onMeta?.({ engineUsed: "gtts-fallback", voiceId: gttsLang });
      return gttsWav;
    }
    gttsErr = new Error("Google Translate TTS produced silent output.");
  } catch (err) {
    gttsErr = err;
  }

  if (getGeminiApiKey() && Date.now() >= geminiTtsCooldownUntil) {
    try {
      const geminiWav = await synthesizeWithGeminiTtsFallback({
        text: rawTextWithTags,
        gender: params.gender,
        ageGroup: params.ageGroup,
        ageYears: params.ageYears,
        emotion: params.emotion,
        breathLevel: params.breathLevel,
        preset: params.preset,
        style: params.style,
        persona: params.persona,
        targetProfile,
        targetPitchHz: params.targetPitchHz,
      });
      if (hasAudibleWavSignal(geminiWav)) {
        params.onMeta?.({ engineUsed: "gemini-tts-fallback", voiceId: "gemini-tts" });
        return geminiWav;
      }
    } catch (geminiErr) {
      throw lastEdgeErr || gttsErr || geminiErr;
    }
  }

  throw lastEdgeErr || gttsErr || new Error("All Khmer TTS engines failed.");
}

function getDramaGenrePrompt(genre: string): string {
  switch (genre) {
    case "palace":
      return "Chinese historical palace/royal drama (រឿងភាគបុរាណចិន/រាជវាំង). Use authentic, natural Khmer court drama diction & consistent rank honorifics (e.g., ព្រះអង្គ/ទូលបង្គំ, ម្ចាស់ក្សត្រី/ខ្ញុំម្ចាស់, ព្រះមហេសី, ព្រះនាង, មេទ័ព, លោកម្ចាស់, អ្នកនាង, ឯង) — never stiff modern office words or literal word-for-word translation.";
    case "wuxia":
      return "Chinese martial arts wuxia/xianxia drama (រឿងគុននិយម/ទេពអប្សរ). Use poetic yet punchy Khmer martial drama phrasing & consistent sect honorifics (e.g., លោកគ្រូ/សិស្សប្អូន, សិស្សច្បង, ម្ចាស់បក្ស, ពិភពគុន, ក្បាច់គុន, នាង, លោក) matching the emotional stakes.";
    case "modern":
      return "Modern Chinese urban/romance/family drama (រឿងភាគសម័យទំនើប). Use natural, relatable contemporary Cambodian spoken Khmer & consistent relationship pronouns (e.g., បង/អូន, លោកប្រធាន/ខ្ញុំ, អ្នកនាង/លោក, ឯង/គាត់, ម៉ាក់/ប៉ា, ហេតុអ្វី/ម៉េចក៏អ៊ីចឹង) — never robotic literal phrasing.";
    default:
      return "Expressive Cambodian Khmer drama dubbing style matching storyline context, speaker relationship, emotion, and lip-sync length.";
  }
}

async function createApp() {
  sweepStaleTempDirs();
  const app = express();
  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    next();
  });
  app.use(express.json({ limit: "35mb" }));

  const cacheDir = path.resolve(__dirname, "public", "assets", "cache");
  fs.mkdirSync(cacheDir, { recursive: true });
  const downloadsRootDir = path.resolve(__dirname, "downloads");
  fs.mkdirSync(downloadsRootDir, { recursive: true });
  const DEFAULT_DOWNLOAD_FOLDER = "ApsaraDub-Exports";
  fs.mkdirSync(path.join(downloadsRootDir, DEFAULT_DOWNLOAD_FOLDER), { recursive: true });

  const getSingleQueryString = (raw: unknown): string => {
    if (Array.isArray(raw)) {
      return typeof raw[0] === "string" ? raw[0] : "";
    }
    return typeof raw === "string" ? raw : "";
  };

  const sanitizeFolderSegment = (raw: unknown): string => {
    const normalized = getSingleQueryString(raw);
    const cleaned = normalized
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-")
      .replace(/\.{2,}/g, "")
      .replace(/^\.+|\.+$/g, "")
      .trim()
      .slice(0, 80);
    return cleaned || DEFAULT_DOWNLOAD_FOLDER;
  };

  const sanitizeDownloadFilename = (raw: unknown): string => {
    const normalized = getSingleQueryString(raw);
    const base = path.basename((normalized || "download.bin").replace(/\0/g, ""));
    const cleaned = base
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_")
      .replace(/^\.+/, "")
      .trim()
      .slice(0, 140);
    return cleaned || `apsaradub-${Date.now()}.bin`;
  };

  const resolveSafeFolderPath = (folderName: string): string => {
    const safe = sanitizeFolderSegment(folderName);
    const resolved = path.resolve(downloadsRootDir, safe);
    if (!resolved.startsWith(downloadsRootDir + path.sep)) {
      throw new Error("Invalid folder path.");
    }
    return resolved;
  };

  // Clean temporary dub synthesis buffers and any stale FFmpeg temp folders after video download
  app.post("/api/system/cleanup-temp", (_req, res) => {
    const clearedCacheEntries = dubSynthCache.size;
    dubSynthCache.clear();
    const removedTempDirs = sweepStaleTempDirs();
    res.json({
      cleared: true,
      clearedCacheEntries,
      removedTempDirs,
    });
  });

  // List download folders and files inside the active folder
  app.get("/api/downloads/folders", (req, res) => {
    try {
      fs.mkdirSync(downloadsRootDir, { recursive: true });
      fs.mkdirSync(path.join(downloadsRootDir, DEFAULT_DOWNLOAD_FOLDER), { recursive: true });
      const rawFolder = getSingleQueryString(req.query.folder);
      const requested = rawFolder.trim()
        ? sanitizeFolderSegment(rawFolder)
        : DEFAULT_DOWNLOAD_FOLDER;

      const folderEntries = fs.readdirSync(downloadsRootDir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => {
          const dirPath = path.join(downloadsRootDir, d.name);
          const stat = fs.statSync(dirPath);
          let fileCount = 0;
          let totalBytes = 0;
          try {
            for (const f of fs.readdirSync(dirPath, { withFileTypes: true })) {
              if (!f.isFile()) continue;
              fileCount++;
              totalBytes += fs.statSync(path.join(dirPath, f.name)).size;
            }
          } catch {
            // ignore unreadable entries
          }
          return {
            name: d.name,
            fileCount,
            totalBytes,
            updatedAt: stat.mtime.toISOString(),
          };
        })
        .sort((a, b) => a.name.localeCompare(b.name));

      const activeFolder = folderEntries.some((f) => f.name === requested)
        ? requested
        : folderEntries[0]?.name || DEFAULT_DOWNLOAD_FOLDER;
      const activeDir = resolveSafeFolderPath(activeFolder);
      fs.mkdirSync(activeDir, { recursive: true });

      const files = fs.readdirSync(activeDir, { withFileTypes: true })
        .filter((f) => f.isFile())
        .map((f) => {
          const stat = fs.statSync(path.join(activeDir, f.name));
          return {
            name: f.name,
            sizeBytes: stat.size,
            updatedAt: stat.mtime.toISOString(),
            downloadUrl: `/api/downloads/file?folder=${encodeURIComponent(
              activeFolder
            )}&filename=${encodeURIComponent(f.name)}`,
          };
        })
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

      res.json({
        rootPath: "workspace-downloads",
        activeFolder,
        folders: folderEntries,
        files,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Failed listing download folders.",
      });
    }
  });

  // Create or ensure a download folder
  app.post("/api/downloads/folders", (req, res) => {
    try {
      const safeName = sanitizeFolderSegment(req.body?.name);
      const targetDir = resolveSafeFolderPath(safeName);
      fs.mkdirSync(targetDir, { recursive: true });
      res.json({
        ok: true,
        name: safeName,
        path: `workspace-downloads/${safeName}`,
      });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : "Failed creating folder.",
      });
    }
  });

  // Delete an empty or custom download folder (cannot delete default folder)
  app.delete("/api/downloads/folders/:name", (req, res) => {
    try {
      const safeName = sanitizeFolderSegment(req.params.name);
      if (safeName === DEFAULT_DOWNLOAD_FOLDER) {
        return res.status(400).json({ error: "មិនអាចលុប Folder លំនាំដើមបានទេ។" });
      }
      const targetDir = resolveSafeFolderPath(safeName);
      if (fs.existsSync(targetDir)) {
        fs.rmSync(targetDir, { recursive: true, force: true });
      }
      res.json({ ok: true, deleted: safeName });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : "Failed deleting folder.",
      });
    }
  });

  // Save a downloaded file directly into a chosen server/workspace folder
  app.post(
    "/api/downloads/save",
    express.raw({ type: "application/octet-stream", limit: "400mb" }),
    async (req, res) => {
      try {
        const rawBuf = req.body;
        if (!Buffer.isBuffer(rawBuf) || rawBuf.length === 0) {
          return res.status(400).json({ error: "Empty file payload." });
        }
        const safeFolder = sanitizeFolderSegment(req.query.folder);
        const safeFilename = sanitizeDownloadFilename(req.query.filename);
        const targetDir = resolveSafeFolderPath(safeFolder);
        fs.mkdirSync(targetDir, { recursive: true });
        const targetFile = path.resolve(targetDir, safeFilename);
        if (!targetFile.startsWith(targetDir + path.sep)) {
          return res.status(400).json({ error: "Invalid file path." });
        }
        await fs.promises.writeFile(targetFile, rawBuf);
        req.body = undefined;
        res.json({
          ok: true,
          folder: safeFolder,
          filename: safeFilename,
          sizeBytes: rawBuf.length,
          savedPath: `workspace-downloads/${safeFolder}/${safeFilename}`,
          downloadUrl: `/api/downloads/file?folder=${encodeURIComponent(
            safeFolder
          )}&filename=${encodeURIComponent(safeFilename)}`,
        });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : "Failed saving file to folder.",
        });
      }
    }
  );

  // Download a file from a workspace folder
  app.get("/api/downloads/file", (req, res) => {
    try {
      const safeFolder = sanitizeFolderSegment(req.query.folder);
      const safeFilename = sanitizeDownloadFilename(req.query.filename);
      const targetDir = resolveSafeFolderPath(safeFolder);
      const targetFile = path.resolve(targetDir, safeFilename);
      if (!targetFile.startsWith(targetDir + path.sep) || !fs.existsSync(targetFile)) {
        return res.status(404).json({ error: "File not found in folder." });
      }
      res.download(targetFile, safeFilename);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : "Failed reading file.",
      });
    }
  });

  // Delete a file from a workspace folder
  app.delete("/api/downloads/file", (req, res) => {
    try {
      const safeFolder = sanitizeFolderSegment(req.query.folder);
      const safeFilename = sanitizeDownloadFilename(req.query.filename);
      const targetDir = resolveSafeFolderPath(safeFolder);
      const targetFile = path.resolve(targetDir, safeFilename);
      if (targetFile.startsWith(targetDir + path.sep) && fs.existsSync(targetFile)) {
        fs.unlinkSync(targetFile);
      }
      res.json({ ok: true, deleted: safeFilename });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : "Failed deleting file.",
      });
    }
  });

  // Serve & proxy Khmer-Text-to-Speech / ApsaraVox GitHub audio assets with local disk cache
  app.get("/assets/aistudio/:filename", async (req, res) => {
    try {
      const localPath = await ensureApsaraAssetCached(
        cacheDir,
        "aistudio",
        req.params.filename
      );
      res.sendFile(localPath);
    } catch (err) {
      res.status(404).json({
        error: err instanceof Error ? err.message : "Asset not found",
      });
    }
  });

  app.get("/assets/samples/:filename", async (req, res) => {
    try {
      const localPath = await ensureApsaraAssetCached(
        cacheDir,
        "samples",
        req.params.filename
      );
      res.sendFile(localPath);
    } catch (err) {
      res.status(404).json({
        error: err instanceof Error ? err.message : "Sample not found",
      });
    }
  });

  app.get("/assets/phumi-voices/:filename", async (req, res) => {
    try {
      const localPath = await ensureApsaraAssetCached(
        cacheDir,
        "phumi-voices",
        req.params.filename
      );
      res.sendFile(localPath);
    } catch (err) {
      res.status(404).json({
        error: err instanceof Error ? err.message : "Phumi voice sample not found",
      });
    }
  });

  const buildApsaraDiscoveryPayload = (req: express.Request) => {
    const rawProto = getSingleQueryString(req.headers["x-forwarded-proto"])
      .split(",")[0]
      ?.trim()
      .toLowerCase();
    const proto = rawProto === "https" || rawProto === "http" ? rawProto : (req.protocol === "https" ? "https" : "http");
    const rawForwardedHost = getSingleQueryString(req.headers["x-forwarded-host"]).split(",")[0]?.trim();
    const rawHostHeader = rawForwardedHost || req.get("host") || "";
    const host = /^[a-z0-9.-]+(?::\d{1,5})?$/i.test(rawHostHeader)
      ? rawHostHeader
      : `localhost:${PORT}`;
    const origin = `${proto}://${host}`;
    const geminiReady = Boolean(getGeminiApiKey());
    return {
      service: "ApsaraVox 23 Studio Engine",
      protocolVersion: "1.1.0",
      repository: APSARA_REPO_URL,
      repoSlug: APSARA_REPO_SLUG,
      rawBaseUrl: APSARA_GITHUB_RAW_BASE,
      baseUrl: origin,
      localDefaultUrl: APSARAVOX_LOCAL_URL || "http://127.0.0.1:8765",
      endpoints: {
        discover: `${origin}/.well-known/apsaravox.json`,
        manifest: `${origin}/api/apsara/manifest`,
        ttsPreview: `${origin}/api/tts/listen`,
        dubSynthesize: `${origin}/api/dub/synthesize`,
        dubBatchStream: `${origin}/api/dub/synthesize-batch-stream`,
        voxcpm2Status: `${origin}/api/voxcpm2/status`,
        voxcpm2Sync: `${origin}/api/voxcpm2/sync`,
        voxcpm2File: `${origin}/api/voxcpm2/file`,
        voxcpm2ModelStatus: `${origin}/api/voxcpm2/model/status`,
        voxcpm2ModelDownload: `${origin}/api/voxcpm2/model/download`,
        voxcpm2ModelCancel: `${origin}/api/voxcpm2/model/cancel`,
        mmsTtsStatus: `${origin}/api/mms-tts/status`,
        mmsTtsWarmup: `${origin}/api/mms-tts/warmup`,
        khmerTtsV3Status: `${origin}/api/khmer-tts-v3/status`,
        khmerTtsV3Warmup: `${origin}/api/khmer-tts-v3/warmup`,
      },
      engines: {
        tts: [
          {
            id: "auto",
            name: "ApsaraVox 23 (VoxCPM2 + Neural ខ្មែរ + Gemini TTS)",
            available: true,
            local: Boolean(APSARAVOX_LOCAL_URL),
          },
          {
            id: "voxcpm2",
            name: "VoxCPM2 · voxcpm2-khmer-tts (Standalone)",
            repository: VOXCPM2_KHMER_REPO_URL,
            repoSlug: VOXCPM2_KHMER_REPO_SLUG,
            standalone: true,
            available:
              voxCpm2SyncState.localPythonReady ||
              voxCpm2SyncState.localBridgeReady ||
              Date.now() >= voxCpmZeroGpuCooldownUntil,
            local: voxCpm2SyncState.localPythonReady || voxCpm2SyncState.localBridgeReady,
          },
          {
            id: "mms-tts-khm",
            name: "MMS-TTS ខ្មែរ",
            repository: `https://huggingface.co/${MMS_TTS_KHM_BASE_REPO}`,
            onnxRepo: MMS_TTS_KHM_Q8_REPO,
            available: true,
            local: true,
          },
          {
            id: "khmer-tts-v3",
            name: "Khmer TTS v3",
            repository: `https://huggingface.co/${KHMER_TTS_V3_REPO}`,
            license: KHMER_TTS_V3_LICENSE,
            attribution: KHMER_TTS_V3_ATTRIBUTION,
            available: true,
            local: true,
          },
          {
            id: MMS_V3_COMBO_ENGINE_ID,
            name: MMS_V3_COMBO_LABEL,
            maleEngine: "mms-tts-khm",
            femaleEngine: "khmer-tts-v3",
            available: true,
            local: true,
          },
          {
            id: "edge",
            name: "ApsaraVox Neural Khmer",
            available: true,
            local: false,
          },
          {
            id: "gemini-tts",
            name: "Gemini TTS (gemini-3.8-flash-tts / flash-lite-tts · ភ្ជាប់ Gemini Live)",
            available: geminiReady,
            local: false,
          },
        ],
      },
    };
  };

  app.get("/.well-known/apsaravox.json", (req, res) => {
    res.json(buildApsaraDiscoveryPayload(req));
  });

  app.get("/api/discover", (req, res) => {
    res.json(buildApsaraDiscoveryPayload(req));
  });

  // Quick Khmer & Multilingual TTS preview endpoint (compatible with teyvote-cloud/Khmer-Text-to-Speech & ApsaraVox)
  app.post("/api/tts/listen", async (req, res) => {
    const {
      text,
      gender = "female",
      preset = "storyteller",
      style = "",
      voiceName = "Sota",
      breathLevel = "natural",
      emotion = "natural",
      ageGroup,
      ageYears,
      persona = "",
      targetPitchHz,
      lang,
      preserveOriginalLanguage = false,
      engine = "edge",
      neuralGenderMode = "mixed",
      neuralSteadyStyle = true,
      listenModelProfile = "smart_auto",
      geminiTtsModel = "auto",
      volAdjust,
      isFamilyDinnerLaugh = false,
      isFamilyComedyLaugh = false,
      fastLive = false,
    } = req.body ?? {};
    const rawListenText = String(text || "").trim();
    const cleanText = sanitizeTextForSpeech(rawListenText);
    if (!cleanText) {
      return res.status(400).json({ error: "Text is required for audio synthesis." });
    }
    try {
      const safeFastLive = Boolean(fastLive);
      const safeIsFamilyDinnerLaugh = Boolean(
        isFamilyDinnerLaugh || isFamilyComedyLaugh
      );
      const safeVolAdjust =
        typeof volAdjust === "number" && Number.isFinite(volAdjust)
          ? Math.max(0.65, Math.min(1.05, volAdjust))
          : undefined;
      const neuralListenOverride = resolveServerNeuralVoiceOverride({
        engine: String(engine),
        neuralGenderMode,
        neuralSteadyStyle: safeIsFamilyDinnerLaugh ? false : neuralSteadyStyle,
        voiceName: String(voiceName),
        gender: String(gender),
        targetPitchHz: typeof targetPitchHz === "number" ? targetPitchHz : undefined,
        emotion: String(emotion || "natural"),
        breathLevel: String(breathLevel || "natural"),
        preset: String(preset),
        ageGroup: ageGroup ? String(ageGroup) : undefined,
        ageYears: typeof ageYears === "number" ? ageYears : undefined,
      });
      const listenCacheKey = [
        String(engine),
        String(listenModelProfile || ""),
        String(geminiTtsModel || ""),
        neuralListenOverride.gender,
        neuralListenOverride.voiceName,
        neuralListenOverride.ageGroup ?? "",
        neuralListenOverride.ageYears ?? "",
        neuralListenOverride.emotion,
        neuralListenOverride.steadyStyle ? "s1" : "s0",
        safeIsFamilyDinnerLaugh ? "l1" : "l0",
        safeVolAdjust ?? "",
        String(lang || ""),
        preserveOriginalLanguage ? "p1" : "p0",
        cleanText,
      ].join("|");

      const cachedEntry = getLiveListenCache(listenCacheKey);
      if (cachedEntry) {
        res.setHeader("Content-Type", "audio/wav");
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("X-TTS-Cache", "HIT");
        res.setHeader("X-TTS-Engine", cachedEntry.engineUsed);
        res.setHeader("X-TTS-Voice", cachedEntry.voiceId);
        return res.send(cachedEntry.wav);
      }

      const synthesizeListenWav = async (): Promise<LiveListenCacheEntry | null> => {
        let wavBuf: Buffer | null = null;
        let engineUsed = String(engine) === "gemini-tts" ? "gemini-tts" : "edge-neural-km";
        let voiceId =
          neuralListenOverride.gender === "male"
            ? "km-KH-PisethNeural"
            : "km-KH-SreymomNeural";
        if (String(engine) === "gemini-tts") {
          if (!getGeminiApiKey()) {
            throw new Error(MISSING_GEMINI_KEY_ERROR);
          }
          const targetProfile =
            lookupBuiltinApsara23Profile(String(voiceName)) ||
            (await resolveTargetVoiceAcousticProfile({
              voiceName: String(voiceName),
              gender: String(gender),
            }));
          const ttsRes = await synthesizeWithGeminiTtsDetailed({
            text: rawListenText,
            gender: String(gender),
            voiceName: String(voiceName),
            preset: String(preset),
            style: String(style),
            breathLevel: String(breathLevel || "natural"),
            emotion: String(emotion || "natural"),
            ageGroup: ageGroup ? String(ageGroup) : undefined,
            ageYears: typeof ageYears === "number" ? ageYears : undefined,
            persona: String(persona || ""),
            targetProfile,
            targetPitchHz: typeof targetPitchHz === "number" ? targetPitchHz : undefined,
            geminiTtsModel: geminiTtsModel ? String(geminiTtsModel) : undefined,
            listenModelProfile: listenModelProfile ? String(listenModelProfile) : undefined,
            strictGemini: true,
          } as Parameters<typeof synthesizeWithGeminiTtsDetailed>[0]);
          wavBuf = ttsRes.wavBuffer;
          engineUsed = ttsRes.modelUsed || "gemini-tts";
          voiceId = String(voiceName || "gemini-tts");
        }
        if (!wavBuf && String(engine) !== "gemini-tts") {
          let listenTargetProfile =
            lookupBuiltinApsara23Profile(neuralListenOverride.voiceName) ||
            (await resolveTargetVoiceAcousticProfile({
              voiceName: neuralListenOverride.voiceName,
              gender: neuralListenOverride.gender,
            }));
          if (
            neuralListenOverride.forcedGender &&
            listenTargetProfile.gender !== neuralListenOverride.forcedGender
          ) {
            listenTargetProfile =
              neuralListenOverride.forcedGender === "male"
                ? APSARA_23_ACOUSTIC_PROFILES.Arun
                : APSARA_23_ACOUSTIC_PROFILES.Maly;
          }
          wavBuf = await synthesizeWithEdgeKhmerTts({
            text: rawListenText,
            gender: neuralListenOverride.gender,
            voiceName: neuralListenOverride.voiceName,
            preset: neuralListenOverride.preset,
            style: String(style),
            breathLevel: neuralListenOverride.breathLevel,
            emotion: neuralListenOverride.emotion,
            ageGroup: neuralListenOverride.ageGroup,
            ageYears: neuralListenOverride.ageYears,
            persona: String(persona || ""),
            targetPitchHz: neuralListenOverride.targetPitchHz,
            targetProfile: listenTargetProfile,
            lang: lang ? String(lang) : undefined,
            preserveOriginalLanguage: Boolean(preserveOriginalLanguage),
            steadyStyle: neuralListenOverride.steadyStyle,
            volAdjust: safeVolAdjust,
            isFamilyDinnerLaugh: safeIsFamilyDinnerLaugh,
            fastLive: safeFastLive,
            onMeta: (meta) => {
              engineUsed = meta.engineUsed;
              voiceId = meta.voiceId;
            },
          });
        }
        if (!wavBuf) return null;
        const entry: LiveListenCacheEntry = { wav: wavBuf, engineUsed, voiceId };
        // Cache real Edge / Gemini hits long-term; avoid pinning transient gTTS fallback forever
        if (hasAudibleWavSignal(wavBuf) && engineUsed !== "gtts-fallback") {
          setLiveListenCache(listenCacheKey, entry);
        }
        return entry;
      };

      let pending = liveListenInflight.get(listenCacheKey);
      if (!pending) {
        pending = synthesizeListenWav().finally(() => {
          liveListenInflight.delete(listenCacheKey);
        });
        liveListenInflight.set(listenCacheKey, pending);
      }
      const entry = await pending;
      if (!entry) {
        return res.status(502).json({ error: "No audio generated." });
      }
      res.setHeader("Content-Type", "audio/wav");
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("X-TTS-Cache", "MISS");
      res.setHeader("X-TTS-Engine", entry.engineUsed);
      res.setHeader("X-TTS-Voice", entry.voiceId);
      res.send(entry.wav);
    } catch (err) {
      const formatted = parseFriendlyApiError(err);
      res.status(formatted.statusCode).json({ error: formatted.message });
    }
  });

  // Sync live manifest, 23 base voices & 34 Phumi 48kHz Khmer voices from https://github.com/vensrey80-bit/Khmer-Text-to-Speech.git
  app.get("/api/apsara/manifest", async (req, res) => {
    try {
      const forceParam = getSingleQueryString(req.query.force);
      const syncParam = getSingleQueryString(req.query.sync);
      const forceSync =
        forceParam === "1" ||
        forceParam === "true" ||
        syncParam === "1";
      const result = await syncApsaraKiriVoxRepo(cacheDir, forceSync);
      res.json(result);
    } catch (err) {
      res.status(502).json({
        synced: false,
        repo: APSARA_REPO_URL,
        repoSlug: APSARA_REPO_SLUG,
        error: err instanceof Error ? err.message : "GitHub sync failed",
      });
    }
  });

  app.post("/api/apsara/sync", async (_req, res) => {
    try {
      const result = await syncApsaraKiriVoxRepo(cacheDir, true);
      res.json(result);
    } catch (err) {
      res.status(502).json({
        synced: false,
        repo: APSARA_REPO_URL,
        repoSlug: APSARA_REPO_SLUG,
        error: err instanceof Error ? err.message : "GitHub sync failed",
      });
    }
  });

  // Standalone VoxCPM2 + voxcpm2-khmer-tts endpoints (auto-pulls https://github.com/chomroeun123/voxcpm2-khmer-tts-.git)
  app.get("/api/voxcpm2/status", async (req, res) => {
    try {
      const localUrlRaw = getSingleQueryString(req.query.localUrl).trim();
      const localUrlParam = localUrlRaw || undefined;
      const status = await syncVoxCpm2KhmerRepo(false, localUrlParam);
      res.json(status);
    } catch (err) {
      res.status(500).json({
        connected: false,
        standalone: true,
        repoUrl: VOXCPM2_KHMER_REPO_URL,
        repoSlug: VOXCPM2_KHMER_REPO_SLUG,
        error: err instanceof Error ? err.message : "Failed checking voxcpm2-khmer-tts status",
      });
    }
  });

  app.post("/api/voxcpm2/sync", async (req, res) => {
    try {
      const localUrlBody =
        typeof req.body?.localServerUrl === "string"
          ? req.body.localServerUrl
          : undefined;
      const status = await syncVoxCpm2KhmerRepo(true, localUrlBody);
      res.json(status);
    } catch (err) {
      res.status(502).json({
        connected: false,
        standalone: true,
        repoUrl: VOXCPM2_KHMER_REPO_URL,
        repoSlug: VOXCPM2_KHMER_REPO_SLUG,
        error:
          err instanceof Error
            ? err.message
            : "មិនអាចទាញយកកូដពី chomroeun123/voxcpm2-khmer-tts-.git បានទេ",
      });
    }
  });

  app.get("/api/voxcpm2/file", async (req, res) => {
    try {
      const relPath = sanitizeVoxCpm2RepoFilePath(getSingleQueryString(req.query.path));
      if (!relPath) {
        return res.status(400).json({ error: "Invalid voxcpm2-khmer-tts file path." });
      }
      await syncVoxCpm2KhmerRepo(false);
      const absPath = resolveContainedFilePath(VOXCPM2_VENDOR_DIR, relPath);
      if (!absPath || !fs.existsSync(absPath)) {
        return res.status(404).json({ error: `File not found in synced repo: ${relPath}` });
      }
      const content = fs.readFileSync(absPath, "utf-8");
      res.json({
        path: relPath,
        repoUrl: VOXCPM2_KHMER_REPO_URL,
        repoSlug: VOXCPM2_KHMER_REPO_SLUG,
        commitSha: voxCpm2SyncState.commitSha,
        content,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Failed reading synced file.",
      });
    }
  });

  app.get("/api/voxcpm2/model/status", (_req, res) => {
    try {
      res.json(inspectLocalVoxCpm2KhmerModel());
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Failed checking VoxCPM2-khmer model status",
      });
    }
  });

  app.post("/api/voxcpm2/model/download", (_req, res) => {
    try {
      const status = startVoxCpm2KhmerModelDownload();
      res.status(status.ready ? 200 : 202).json(status);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Failed starting VoxCPM2-khmer download",
      });
    }
  });

  app.post("/api/voxcpm2/model/cancel", (_req, res) => {
    try {
      const status = cancelVoxCpm2KhmerModelDownload();
      res.json(status);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Failed cancelling VoxCPM2-khmer download",
      });
    }
  });

  // Local ONNX facebook/mms-tts-khm status & one-click warmup
  app.get("/api/mms-tts/status", (_req, res) => {
    res.json(getMmsTtsKhmerStatus());
  });

  app.post("/api/mms-tts/warmup", async (_req, res) => {
    try {
      const status = await warmMmsTtsKhmer();
      res.status(status.ready ? 200 : 500).json(status);
    } catch (err) {
      res.status(500).json({
        ...getMmsTtsKhmerStatus(),
        status: "error",
        ready: false,
        error:
          err instanceof Error
            ? err.message
            : "Failed loading MMS-TTS ខ្មែរ model",
      });
    }
  });

  // Local ONNX khmer_tts_v3.onnx (CC-BY-SA-4.0 · DDD-Cambodia / sengtha/khmer-tts-female-v2)
  app.get("/api/khmer-tts-v3/status", (_req, res) => {
    res.json(getKhmerTtsV3Status());
  });

  app.post("/api/khmer-tts-v3/warmup", async (_req, res) => {
    try {
      const status = await warmKhmerTtsV3();
      res.status(status.ready ? 200 : 500).json(status);
    } catch (err) {
      res.status(500).json({
        ...getKhmerTtsV3Status(),
        status: "error",
        ready: false,
        error:
          err instanceof Error
            ? err.message
            : "Failed loading Khmer TTS v3 model",
      });
    }
  });

  // Incremental O(N) JSON object extractor for streaming Gemini Type.ARRAY responses
  class JsonArrayStreamExtractor {
    private buffer = "";
    private scanIdx = 0;
    private inString = false;
    private escaped = false;
    private depth = 0;
    private objStart = -1;

    push(chunkText: string): Record<string, unknown>[] {
      if (!chunkText) return [];
      this.buffer += chunkText;
      const out: Record<string, unknown>[] = [];
      const len = this.buffer.length;
      while (this.scanIdx < len) {
        const ch = this.buffer[this.scanIdx];
        if (this.inString) {
          if (this.escaped) {
            this.escaped = false;
          } else if (ch === "\\") {
            this.escaped = true;
          } else if (ch === '"') {
            this.inString = false;
          }
        } else if (ch === '"') {
          this.inString = true;
        } else if (ch === "{") {
          if (this.depth === 0) this.objStart = this.scanIdx;
          this.depth++;
        } else if (ch === "}") {
          if (this.depth > 0) {
            this.depth--;
            if (this.depth === 0 && this.objStart >= 0) {
              const rawObj = this.buffer.slice(this.objStart, this.scanIdx + 1);
              this.objStart = -1;
              try {
                const parsed = JSON.parse(rawObj);
                if (parsed && typeof parsed === "object") {
                  out.push(parsed as Record<string, unknown>);
                }
              } catch {
                // ignore malformed partial object; final pass can recover if needed
              }
            }
          }
        }
        this.scanIdx++;
      }
      return out;
    }

    get fullText(): string {
      return this.buffer;
    }
  }

  const validAgeGroups = new Set(["child", "teen", "adult", "senior"]);

  const extractWavBufferForSilenceCheck = (
    audioBase64: unknown,
    mimeType: unknown
  ): Buffer | null => {
    const m = String(mimeType || "").toLowerCase();
    if (!m.includes("wav") || typeof audioBase64 !== "string" || !audioBase64) {
      return null;
    }
    try {
      const clean = audioBase64.includes(",")
        ? audioBase64.split(",").pop() || ""
        : audioBase64;
      if (!clean) return null;
      return Buffer.from(clean, "base64");
    } catch {
      return null;
    }
  };

  const normalizeExtractedCue = (
    item: Record<string, unknown>,
    idx: number,
    clipDur: number,
    offsetSec: number,
    allowTranslation = true,
    wavBuf: Buffer | null = null
  ) => {
    const rawOriginal = String(
      item.zh ??
        item.chineseText ??
        item.text ??
        item.originalText ??
        item.transcript ??
        ""
    ).trim();
    const chineseText = sanitizeTranscriptText(rawOriginal);
    // If original text was non-empty but stripped completely as a non-speech/outro hallucination, drop the cue
    if (rawOriginal && !chineseText) return null;

    const rawKhmer = allowTranslation
      ? String(item.km ?? item.khmerText ?? "").trim()
      : "";
    const khmerText = allowTranslation ? sanitizeTranscriptText(rawKhmer) : "";
    if (!chineseText && !khmerText) return null;

    const rawStart = Number(item.s ?? item.startSec);
    const rawEnd = Number(item.e ?? item.endSec);
    const start = Math.max(
      0,
      Math.min(clipDur - 0.4, Number.isFinite(rawStart) ? rawStart : idx * 2.5)
    );
    const end = Math.max(
      start + 0.45,
      Math.min(clipDur, Number.isFinite(rawEnd) ? rawEnd : start + 2.5)
    );

    if (wavBuf && isWavWindowSilent(measureWavPcmWindowRms(wavBuf, start, end))) {
      return null;
    }

    const rawGender = String(item.g ?? item.speakerGender ?? "").trim().toLowerCase();
    const speakerGender =
      rawGender === "m" || rawGender === "male" ? "male" : "female";

    const rawAge = String(item.a ?? item.speakerAgeGroup ?? "").trim().toLowerCase();
    const speakerAgeGroup = (
      validAgeGroups.has(rawAge) ? rawAge : "adult"
    ) as "child" | "teen" | "adult" | "senior";

    const rawEmotion = String(item.m ?? item.emotion ?? "natural").trim();
    const emotion = EMOTION_DIRECTIONS[rawEmotion] ? rawEmotion : "natural";
    const speakerName = String(item.n ?? item.speakerName ?? "តួអង្គ ១").trim();

    return {
      startSec: Number((start + offsetSec).toFixed(2)),
      endSec: Number((end + offsetSec).toFixed(2)),
      speakerName: speakerName || "តួអង្គ ១",
      speakerGender,
      speakerAgeGroup,
      emotion,
      chineseText,
      khmerText,
    };
  };

  const compactSinglePassSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        s: { type: Type.NUMBER, description: "startSec" },
        e: { type: Type.NUMBER, description: "endSec" },
        n: { type: Type.STRING, description: "Khmer speaker name" },
        g: { type: Type.STRING, description: "f or m" },
        a: { type: Type.STRING, description: "child|teen|adult|senior" },
        m: { type: Type.STRING, description: "emotion key" },
        zh: { type: Type.STRING, description: "original speech text" },
        km: { type: Type.STRING, description: "concise natural Khmer translation" },
      },
      required: ["s", "e", "n", "g", "a", "m", "zh", "km"],
    },
  };

  const transcribeOnlySchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        s: { type: Type.NUMBER, description: "startSec" },
        e: { type: Type.NUMBER, description: "endSec" },
        n: { type: Type.STRING, description: "Khmer speaker name" },
        g: { type: Type.STRING, description: "f or m" },
        a: { type: Type.STRING, description: "child|teen|adult|senior" },
        m: { type: Type.STRING, description: "emotion key" },
        zh: { type: Type.STRING, description: "verbatim original speech text" },
      },
      required: ["s", "e", "n", "g", "a", "m", "zh"],
    },
  };

  const resolveFileModelsForProfile = (
    modelProfileRaw: unknown,
    speedModeRaw: unknown
  ) => {
    const route = resolveStudioFileModelRoute({
      modelProfileRaw,
      speedModeRaw,
      tracker: geminiQuotaTracker,
    });
    const thinkingLevel =
      route.preferredThinkingLevel === "MEDIUM"
        ? ThinkingLevel.MEDIUM
        : route.preferredThinkingLevel === "LOW"
        ? ThinkingLevel.LOW
        : ThinkingLevel.MINIMAL;

    return {
      profile: route.profile,
      primaryModel: route.primaryModel,
      backupModel: route.backupModel,
      useTranscribePrepass: route.useTranscribePrepass,
      thinkingLevel,
      allGeminiModelsCoolingDown: route.allGeminiModelsCoolingDown,
    };
  };

  const buildTranscribePayload = async (body: Record<string, unknown>) => {
    const {
      audioBase64,
      mimeType = "audio/wav",
      durationSec = 45,
      offsetSec = 0,
      dramaGenre = "palace",
      existingSpeakers = [],
      mediaTitle = "",
      storyNotes = "",
      speedMode = "lightning",
      modelProfile = "smart_auto",
      allowTranslation = true,
    } = body ?? {};

    const allowKhmerTranslation = allowTranslation !== false;
    const clipDur = Math.max(0.5, Number(durationSec) || 45);
    const numOffset = Number(offsetSec) || 0;
    const genreGuide = getDramaGenrePrompt(String(dramaGenre || "palace"));
    const speakerHint =
      Array.isArray(existingSpeakers) && existingSpeakers.length > 0
        ? `Reuse Khmer names when same voice returns: ${existingSpeakers.join(", ")}.`
        : "Use consistent Khmer names (e.g. ព្រះនាង, មេទ័ព, តួស្រី ១, តួប្រុស ១, លោកតា, លោកយាយ, ក្មេងប្រុស, ក្មេងស្រី).";
    const storyHintParts: string[] = [];
    if (typeof mediaTitle === "string" && mediaTitle.trim()) {
      storyHintParts.push(`Episode/Title: ${mediaTitle.trim().slice(0, 140)}`);
    }
    if (typeof storyNotes === "string" && storyNotes.trim()) {
      storyHintParts.push(`Plot/Character Notes: ${storyNotes.trim().slice(0, 500)}`);
    }
    const storyHintBlock =
      storyHintParts.length > 0
        ? `\nStory Context:\n${storyHintParts.join("\n")}`
        : "";

    const route = resolveFileModelsForProfile(modelProfile, speedMode);
    let verbatimHint = "";
    if (route.useTranscribePrepass) {
      try {
        const sttResp = await getAi().models.generateContent({
          model: GEMINI_TRANSCRIBE_MODEL,
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: String(mimeType || "audio/wav"),
                  data: String(audioBase64),
                },
              },
              {
                text: "Transcribe ONLY clearly audible human dialogue verbatim. NEVER transcribe on-screen titles/watermarks/credits, NEVER invent intro/outro lines (Thank you for watching / Subscribe / 谢谢观看 / 下集更精彩 / [Music]), and return empty text if silent or instrumental music only.",
              },
            ],
          },
          config: { httpOptions: { timeout: 12000 } },
        });
        const verbatim = sanitizeTranscriptText(sttResp.text || "");
        if (verbatim) {
          verbatimHint = `\nReference verbatim transcript from gemini-3.5-transcribe: "${verbatim.slice(0, 1500)}"`;
        }
      } catch (prepassErr) {
        if (isProjectTierUnavailableError(prepassErr)) {
          markAllGeminiModelsUnavailable();
        } else if (isDailyQuotaError(prepassErr)) {
          geminiQuotaTracker.markDailyQuotaExhausted(GEMINI_TRANSCRIBE_MODEL, prepassErr);
        }
        // Proceed with direct multimodal audio analysis if transcribe prepass is unavailable
      }
    }

    const audioContents = {
      parts: [
        {
          inlineData: {
            mimeType: String(mimeType || "audio/wav"),
            data: String(audioBase64),
          },
        },
        {
          text: allowKhmerTranslation
            ? `Clip ${clipDur.toFixed(2)}s. Split every audible spoken phrase tightly (0..${clipDur.toFixed(2)}s, never merge speakers). Omit silent/music-only intro, middle, or outro sections. Return JSON array with keys s(startSec), e(endSec), n(Khmer speakerName), g("f"|"m"), a("child"|"teen"|"adult"|"senior"), m(emotion), zh(original speech), km(natural spoken Cambodian drama Khmer matching the storyline & speaker relationship—NEVER literal word-for-word translation). Return [] if silent/music only.${verbatimHint}`
            : `Clip ${clipDur.toFixed(2)}s. Split every audible spoken phrase tightly (0..${clipDur.toFixed(2)}s, never merge speakers). Omit silent/music-only intro, middle, or outro sections. TRANSCRIBE ONLY — DO NOT TRANSLATE INTO KHMER. Return JSON array with keys s(startSec), e(endSec), n(Khmer speakerName), g("f"|"m"), a("child"|"teen"|"adult"|"senior"), m(emotion), zh(verbatim original spoken text). Return [] if silent/music only.${verbatimHint}`,
        },
      ],
    };

    const antiPhantomRule =
      'STRICT ANTI-HALLUCINATION RULE: Transcribe ONLY clearly audible human speech from this audio. NEVER invent or hallucinate intro/middle/outro phrases ("Thank you for watching", "Subscribe", "谢谢观看", "下集更精彩", "សូមអរគុណសម្រាប់ការទស្សនា"), NEVER output [Music]/(Silence) tags, and NEVER invent cues over silent or BGM-only gaps.';

    const systemInstruction = allowKhmerTranslation
      ? `Lightning-fast drama audio splitter & literary Khmer dubbing translator.
${antiPhantomRule}
${genreGuide}
${speakerHint}${storyHintBlock}
STORYTELLING RULE: Understand the whole dialogue flow in this clip first; translate Chinese idioms, sarcasm, and dropped pronouns into natural spoken Cambodian TV drama Khmer that fits the storyline and speaker hierarchy (NEVER stiff literal translation).
Keys: s=startSec, e=endSec, n=Khmer speakerName, g="f"|"m", a="child"|"teen"|"adult"|"senior", m=natural|happy_laugh|comedic_funny|stern_firm|sad_tearful|crying_sobbing|angry_intense|surprised_gasp|whisper_secret|empathetic_comfort, zh=original speech, km=pure spoken Khmer (no Chinese, no Thai).`
      : `Lightning-fast drama audio splitter & verbatim speech transcriber (TRANSCRIBE ONLY).
${antiPhantomRule}
${genreGuide}
${speakerHint}${storyHintBlock}
CRITICAL: Khmer translation is LOCKED/DISABLED. Do NOT translate into Khmer. Return only the verbatim original speech in "zh".
Keys: s=startSec, e=endSec, n=Khmer speakerName, g="f"|"m", a="child"|"teen"|"adult"|"senior", m=natural|happy_laugh|comedic_funny|stern_firm|sad_tearful|crying_sobbing|angry_intense|surprised_gasp|whisper_secret|empathetic_comfort, zh=verbatim original speech.`;

    return {
      clipDur,
      offsetSec: numOffset,
      audioContents,
      systemInstruction,
      responseSchema: allowKhmerTranslation
        ? compactSinglePassSchema
        : transcribeOnlySchema,
      primaryModel: route.primaryModel,
      backupModel: route.backupModel,
      thinkingLevel: route.thinkingLevel,
      usedTranscribePrepass: Boolean(verbatimHint),
      allowTranslation: allowKhmerTranslation,
    };
  };

  const isKeylessSttProfile = (profileRaw: unknown): boolean => {
    const p = String(profileRaw || "");
    return (
      p === "google_docs_voice_typing" ||
      p === "khmer_whisper_keyless" ||
      p === "whisper_large_v3" ||
      p === "whisper_turbo" ||
      p === "whisper_base"
    );
  };

  const isStrictGeminiSttProfile = (profileRaw: unknown): boolean => {
    const p = String(profileRaw || "");
    if (!p || p === "smart_auto") return false;
    return !isKeylessSttProfile(p) && p.startsWith("gemini_");
  };

  const resolveWhisperTierFromProfile = (profileRaw: unknown): WhisperModelTier => {
    const p = String(profileRaw || "");
    if (p === "whisper_large_v3") return "whisper-large-v3";
    if (p === "whisper_turbo") return "whisper-turbo";
    if (p === "whisper_base") return "whisper-base";
    return "auto";
  };

  const extFromAudioMime = (mimeRaw: unknown): string => {
    const m = String(mimeRaw || "").toLowerCase();
    if (m.includes("mp4") || m.includes("m4a")) return ".mp4";
    if (m.includes("webm")) return ".webm";
    if (m.includes("mpeg") || m.includes("mp3")) return ".mp3";
    if (m.includes("ogg")) return ".ogg";
    return ".wav";
  };

  const createWhisperWordByWordTranslator = (
    speedModeRaw: unknown = "balanced",
    dramaGenreRaw: unknown = "palace"
  ): WhisperCustomBatchTranslator | undefined => {
    if (!getGeminiApiKey() || areAllGeminiStudioModelsCoolingDown()) {
      return undefined;
    }
    const isFast = String(speedModeRaw || "").toLowerCase() === "lightning" || String(speedModeRaw || "").toLowerCase() === "fast";
    const genreGuide = getDramaGenrePrompt(String(dramaGenreRaw || "palace"));
    return async (lines, _sourceLang, targetLang, context) => {
      const resultMap = new Map<string, { translatedText: string; wordPairs?: SttWordPair[] }>();
      if (lines.length === 0 || targetLang !== "km" || !getGeminiApiKey() || areAllGeminiStudioModelsCoolingDown()) {
        return resultMap;
      }

      const primaryModel = isFast ? GEMINI_FLASH_LITE_MODEL : GEMINI_HYDROGEN_MODEL;
      const backupModel = isFast ? GEMINI_HYDROGEN_MODEL : GEMINI_FLASH_LITE_MODEL;
      const sysInst = buildTranslationSystemInstruction({
        targetLangCode: "km",
        targetLangDesc: "fluent pure Cambodian Khmer Unicode (អក្សរខ្មែរ U+1780–U+17FF)",
        isKhmerTarget: true,
        genreGuide,
        toneStyle: "word_by_word",
      });

      const wordPairSchema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            km: { type: Type.STRING },
            w: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  s: { type: Type.STRING },
                  k: { type: Type.STRING },
                },
                required: ["s", "k"],
              },
            },
          },
          required: ["id", "km", "w"],
        },
      };

      const userPayload = JSON.stringify({
        precedingLines: context?.precedingOriginalLines || [],
        previousKhmerLine: context?.previousTranslatedLine || "",
        lines: lines.map((l) => ({
          id: l.id,
          speaker: l.speakerName || "",
          text: l.text,
        })),
        instruction:
          'For each item, translate "text" accurately into Khmer ("km") word-by-word with strict Chuon Nath / RAC orthography (អក្ខរាវិរុទ្ធ), and include "w": array of word-by-word pairs { "s": sourceWord, "k": khmerWord }.',
      });

      try {
        const outcome = await executeWithModelAndKeylessFallback({
          primaryModel,
          backupModel,
          tracker: geminiQuotaTracker,
          invokeModel: async (model) => {
            const resp = await getAi().models.generateContent({
              model,
              contents: userPayload,
              config: {
                httpOptions: { timeout: 22000 },
                systemInstruction: sysInst,
                thinkingConfig: {
                  thinkingLevel: resolveSafeThinkingLevel(
                    model,
                    model === GEMINI_FLASH_LITE_MODEL ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW
                  ),
                },
                responseMimeType: "application/json",
                responseSchema: wordPairSchema,
              },
            });
            return parseJsonArrayResilient<Record<string, unknown>>(resp.text ?? "[]");
          },
          runKeylessFallback: async () => [],
        });

        for (const row of outcome.result || []) {
          const id = String(row.id || "").trim();
          const km = normalizeKhmerOrthography(stripStrayThaiFromKhmer(String(row.km || "").trim()));
          if (!id || !km) continue;
          const rawPairs = Array.isArray(row.w) ? row.w : [];
          const wordPairs: SttWordPair[] = rawPairs
            .map((p: unknown) => {
              const obj = (p && typeof p === "object" ? p : {}) as Record<string, unknown>;
              const src = String(obj.s || "").trim();
              const k = normalizeKhmerOrthography(stripStrayThaiFromKhmer(String(obj.k || "").trim()));
              return src && k ? { src, km: k } : null;
            })
            .filter((x): x is SttWordPair => x !== null);
          resultMap.set(id, { translatedText: km, ...(wordPairs.length > 0 ? { wordPairs } : {}) });
        }
      } catch {
        // Leave map empty so keyless strict word-by-word fallback populates cleanly
      }
      return resultMap;
    };
  };

  // Lightning SSE Streaming Audio Listening -> Phrase Splitting -> Speaker Classification -> Khmer Translation (Gemini AI or Keyless Whisper)
  app.post("/api/drama/transcribe-translate-stream", async (req, res) => {
    const abortCtrl = new AbortController();
    res.on("close", () => {
      if (!res.writableEnded) abortCtrl.abort();
    });

    try {
      const {
        audioBase64,
        mimeType = "audio/wav",
        durationSec = 45,
        offsetSec = 0,
        modelProfile = "smart_auto",
        speedMode = "lightning",
        allowTranslation = true,
        useKeyless = false,
        sessionId = "",
        languageHint = "auto",
        dramaGenre = "palace",
      } = req.body ?? {};
      if (!audioBase64 || typeof audioBase64 !== "string") {
        return res.status(400).json({ error: "Audio data is required." });
      }

      const routeCheck = resolveFileModelsForProfile(modelProfile, speedMode);
      const isExplicitKeyless = Boolean(useKeyless) || isKeylessSttProfile(modelProfile);
      const strictGemini = !isExplicitKeyless && isStrictGeminiSttProfile(modelProfile);
      if (strictGemini && !getGeminiApiKey()) {
        return res.status(400).json({ error: MISSING_GEMINI_KEY_ERROR });
      }
      if (strictGemini && routeCheck.allGeminiModelsCoolingDown) {
        return res.status(429).json({
          error:
            "កូតាប្រចាំថ្ងៃរបស់ Gemini Free Tier បានអស់បណ្តោះអាសន្ន (gemini-4-hydrogen, gemini-3.5-flash-lite)។ សូមរង់ចាំកូតាដំណើរការឡើងវិញ ដំឡើងគម្រោង Billing ឬប្តូរទៅ Smart Auto / Whisper។",
        });
      }
      const wantKeylessStt =
        isExplicitKeyless ||
        (!strictGemini && (!getGeminiApiKey() || routeCheck.allGeminiModelsCoolingDown));

      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.setHeader("X-Accel-Buffering", "no");
      res.flushHeaders?.();
      // Keep SSE connection alive through proxies while Whisper/Gemini processes a chunk
      res.write(`: open\n\n`);
      const heartbeatTimer = setInterval(() => {
        if (!res.writableEnded && !abortCtrl.signal.aborted) {
          res.write(`: keepalive\n\n`);
        }
      }, 6000);
      res.on("close", () => clearInterval(heartbeatTimer));
      res.on("finish", () => clearInterval(heartbeatTimer));

      const writeSse = (event: string, data: unknown) => {
        if (res.writableEnded || abortCtrl.signal.aborted) return;
        res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
      };

      const sanitizeHintLang = (raw: unknown): SttLanguage => {
        const v = String(raw || "").trim().toLowerCase();
        return v === "km" || v === "zh" || v === "en" || v === "th" || v === "vi" || v === "ja" || v === "ko"
          ? v
          : "auto";
      };

      const runKeylessStream = async () => {
        const cleanB64 = stripAudioBase64DataUriPrefix(audioBase64);
        const audioBuf = Buffer.from(cleanB64, "base64");
        const decoded = await decodeMediaBufferTo16kPcm(audioBuf, extFromAudioMime(mimeType));
        const sttLang: SttLanguage = "auto";
        const sttModelMode =
          speedMode === "accurate"
            ? "accurate"
            : speedMode === "turbo"
            ? "balanced"
            : "fast";
        const whisperModel = resolveWhisperTierFromProfile(modelProfile);
        const allowKhmer = allowTranslation !== false;
        let emittedCount = 0;

        const sttResult = await transcribeAudioKeyless({
          pcm: decoded.pcm,
          durationSec: decoded.durationSec || Math.max(0.5, Number(durationSec) || 45),
          offsetSec: Number(offsetSec) || 0,
          language: sttLang,
          languageHint: sanitizeHintLang(languageHint),
          sessionKey: typeof sessionId === "string" && sessionId.trim() ? sessionId.trim() : undefined,
          modelMode: sttModelMode,
          whisperModel,
          diarize: true,
          dramaNaming: true,
          translateTo: allowKhmer ? "km" : "none",
          customBatchTranslator:
            allowKhmer && !isExplicitKeyless
              ? createWhisperWordByWordTranslator(speedMode, dramaGenre)
              : undefined,
          signal: abortCtrl.signal,
          onSegment: (seg) => {
            const cleanOrig = sanitizeTranscriptText(seg.text);
            if (!cleanOrig) return;
            const cleanKm = allowKhmer
              ? normalizeKhmerOrthography(sanitizeTranscriptText(stripStrayThaiFromKhmer(seg.translatedText || cleanOrig)))
              : "";
            emittedCount++;
            writeSse("cue", {
              startSec: seg.startSec,
              endSec: seg.endSec,
              speakerName: seg.speakerName,
              speakerGender: seg.speakerGender,
              speakerAgeGroup: seg.speakerAgeGroup,
              emotion: "natural",
              chineseText: cleanOrig,
              khmerText: cleanKm,
              ...(seg.wordPairs && seg.wordPairs.length > 0 ? { wordPairs: seg.wordPairs } : {}),
            });
          },
        });

        return {
          count: emittedCount,
          modelUsed: `khmer-stt:${sttResult.modelUsed}`,
          languageUsed: sttResult.languageUsed,
        };
      };

      if (wantKeylessStt) {
        const keylessDone = await runKeylessStream();
        writeSse("done", keylessDone);
        if (!res.writableEnded) res.end();
        return;
      }

      const wavCheckBuf = extractWavBufferForSilenceCheck(audioBase64, mimeType);
      const {
        clipDur,
        offsetSec: numOffset,
        audioContents,
        systemInstruction,
        responseSchema,
        primaryModel,
        backupModel,
        thinkingLevel,
        usedTranscribePrepass,
        allowTranslation: allowKhmerTrans,
      } = await buildTranscribePayload(req.body ?? {});

      let streamCueTotal = 0;
      const streamModel = async (modelName: string) => {
        const extractor = new JsonArrayStreamExtractor();
        let emittedCount = 0;

        const streamResp = await getAi().models.generateContentStream({
          model: modelName,
          contents: audioContents,
          config: {
            httpOptions: { timeout: 30000 },
            abortSignal: abortCtrl.signal,
            systemInstruction,
            thinkingConfig: {
              thinkingLevel: resolveSafeThinkingLevel(modelName, thinkingLevel),
            },
            responseMimeType: "application/json",
            responseSchema,
          },
        });

        for await (const chunk of streamResp) {
          if (abortCtrl.signal.aborted) break;
          const textPart = chunk.text ?? "";
          if (!textPart) continue;
          const items = extractor.push(textPart);
          for (const item of items) {
            const normalized = normalizeExtractedCue(
              item,
              emittedCount,
              clipDur,
              numOffset,
              allowKhmerTrans,
              wavCheckBuf
            );
            if (normalized) {
              emittedCount++;
              streamCueTotal++;
              writeSse("cue", normalized);
            }
          }
        }

        // Recover any trailing objects if stream closed slightly before array bracket
        if (emittedCount === 0 && extractor.fullText.trim()) {
          const recovered = parseJsonArrayResilient<Record<string, unknown>>(
            extractor.fullText
          );
          for (const item of recovered) {
            const normalized = normalizeExtractedCue(
              item,
              emittedCount,
              clipDur,
              numOffset,
              allowKhmerTrans,
              wavCheckBuf
            );
            if (normalized) {
              emittedCount++;
              streamCueTotal++;
              writeSse("cue", normalized);
            }
          }
        }

        return {
          count: emittedCount,
          modelUsed: usedTranscribePrepass
            ? `gemini-3.5-transcribe+${modelName}`
            : modelName,
          languageUsed: undefined as string | undefined,
        };
      };

      const outcome = await executeWithModelAndKeylessFallback({
        primaryModel,
        backupModel,
        tracker: geminiQuotaTracker,
        isAborted: () => abortCtrl.signal.aborted,
        canRetryAfterPrimaryError: () => streamCueTotal === 0,
        canFallbackKeylessAfterBackupError: () => streamCueTotal === 0,
        invokeModel: (model) => streamModel(model),
        runKeylessFallback: strictGemini ? undefined : () => runKeylessStream(),
        onSwitchModel: (fromModel, toModel, err) => {
          console.warn(
            `Switching transcribe-translate-stream from ${fromModel} to ${toModel}:`,
            parseFriendlyApiError(err).message
          );
        },
        onFallbackKeyless: (lastModel, err) => {
          console.warn(
            `Switching transcribe-translate-stream from ${lastModel} to Keyless Whisper fallback:`,
            parseFriendlyApiError(err).message
          );
        },
      });

      writeSse("done", {
        count: outcome.result.count,
        modelUsed: outcome.result.modelUsed,
        ...(outcome.result.languageUsed ? { languageUsed: outcome.result.languageUsed } : {}),
      });
      if (!res.writableEnded) res.end();
    } catch (err) {
      if (abortCtrl.signal.aborted) {
        if (!res.writableEnded) res.end();
        return;
      }
      const formatted = parseFriendlyApiError(err);
      if (isQuotaOrUnavailableError(err)) {
        console.warn("Transcribe-translate-stream quota/unavailable:", formatted.message);
      } else {
        console.error("Transcribe-translate-stream error:", err);
      }
      if (!res.headersSent) {
        res.status(formatted.statusCode).json({ error: formatted.message });
      } else if (!res.writableEnded) {
        res.write(
          `event: error\ndata: ${JSON.stringify({ error: formatted.message })}\n\n`
        );
        res.end();
      }
    }
  });

  // Ultra-fast Single-Pass Audio Listening -> Phrase Splitting -> Speaker Gender & Age Classification -> Khmer Translation
  app.post("/api/drama/transcribe-translate", async (req, res) => {
    try {
      const {
        audioBase64,
        mimeType = "audio/wav",
        durationSec = 45,
        offsetSec = 0,
        modelProfile = "smart_auto",
        speedMode = "lightning",
        allowTranslation = true,
        useKeyless = false,
        sessionId = "",
        languageHint = "auto",
        dramaGenre = "palace",
      } = req.body ?? {};
      if (!audioBase64 || typeof audioBase64 !== "string") {
        return res.status(400).json({ error: "Audio data is required." });
      }

      const routeCheck = resolveFileModelsForProfile(modelProfile, speedMode);
      const isExplicitKeyless = Boolean(useKeyless) || isKeylessSttProfile(modelProfile);
      const strictGemini = !isExplicitKeyless && isStrictGeminiSttProfile(modelProfile);
      if (strictGemini && !getGeminiApiKey()) {
        return res.status(400).json({ error: MISSING_GEMINI_KEY_ERROR });
      }
      if (strictGemini && routeCheck.allGeminiModelsCoolingDown) {
        return res.status(429).json({
          error:
            "កូតាប្រចាំថ្ងៃរបស់ Gemini Free Tier បានអស់បណ្តោះអាសន្ន (gemini-4-hydrogen, gemini-3.5-flash-lite)។ សូមរង់ចាំកូតាដំណើរការឡើងវិញ ដំឡើងគម្រោង Billing ឬប្តូរទៅ Smart Auto / Whisper។",
        });
      }
      const wantKeylessStt =
        isExplicitKeyless ||
        (!strictGemini && (!getGeminiApiKey() || routeCheck.allGeminiModelsCoolingDown));

      const sanitizeHintLang = (raw: unknown): SttLanguage => {
        const v = String(raw || "").trim().toLowerCase();
        return v === "km" || v === "zh" || v === "en" || v === "th" || v === "vi" || v === "ja" || v === "ko"
          ? v
          : "auto";
      };

      const runKeylessBatch = async () => {
        const cleanB64 = stripAudioBase64DataUriPrefix(audioBase64);
        const audioBuf = Buffer.from(cleanB64, "base64");
        const decoded = await decodeMediaBufferTo16kPcm(audioBuf, extFromAudioMime(mimeType));
        const sttLang: SttLanguage = "auto";
        const sttModelMode =
          speedMode === "accurate"
            ? "accurate"
            : speedMode === "turbo"
            ? "balanced"
            : "fast";
        const whisperModel = resolveWhisperTierFromProfile(modelProfile);
        const allowKhmer = allowTranslation !== false;
        const sttResult = await transcribeAudioKeyless({
          pcm: decoded.pcm,
          durationSec: decoded.durationSec || Math.max(0.5, Number(durationSec) || 45),
          offsetSec: Number(offsetSec) || 0,
          language: sttLang,
          languageHint: sanitizeHintLang(languageHint),
          sessionKey: typeof sessionId === "string" && sessionId.trim() ? sessionId.trim() : undefined,
          modelMode: sttModelMode,
          whisperModel,
          diarize: true,
          dramaNaming: true,
          translateTo: allowKhmer ? "km" : "none",
          customBatchTranslator:
            allowKhmer && !isExplicitKeyless
              ? createWhisperWordByWordTranslator(speedMode, dramaGenre)
              : undefined,
        });

        const cues = sttResult.segments
          .map((seg) => {
            const cleanOrig = sanitizeTranscriptText(seg.text);
            if (!cleanOrig) return null;
            const cleanKm = allowKhmer
              ? normalizeKhmerOrthography(sanitizeTranscriptText(stripStrayThaiFromKhmer(seg.translatedText || cleanOrig)))
              : "";
            return {
              startSec: seg.startSec,
              endSec: seg.endSec,
              speakerName: seg.speakerName,
              speakerGender: seg.speakerGender,
              speakerAgeGroup: seg.speakerAgeGroup,
              emotion: "natural",
              chineseText: cleanOrig,
              khmerText: cleanKm,
              ...(seg.wordPairs && seg.wordPairs.length > 0 ? { wordPairs: seg.wordPairs } : {}),
            };
          })
          .filter((c): c is NonNullable<typeof c> => c !== null);

        return {
          cues,
          modelUsed: `khmer-stt:${sttResult.modelUsed}`,
          languageUsed: sttResult.languageUsed,
        };
      };

      if (wantKeylessStt) {
        return res.json(await runKeylessBatch());
      }

      const wavCheckBuf = extractWavBufferForSilenceCheck(audioBase64, mimeType);
      const {
        clipDur,
        offsetSec: numOffset,
        audioContents,
        systemInstruction,
        responseSchema,
        primaryModel,
        backupModel,
        thinkingLevel,
        usedTranscribePrepass,
        allowTranslation: allowKhmerTrans,
      } = await buildTranscribePayload(req.body ?? {});

      const runSinglePass = async (modelName: string) =>
        callWithRetry(
          async () => {
            const response = await getAi().models.generateContent({
              model: modelName,
              contents: audioContents,
              config: {
                httpOptions: { timeout: 60000 },
                systemInstruction,
                thinkingConfig: {
                  thinkingLevel: resolveSafeThinkingLevel(modelName, thinkingLevel),
                },
                responseMimeType: "application/json",
                responseSchema,
              },
            });
            const parsed = parseJsonArrayResilient<Record<string, unknown>>(response.text ?? "[]");
            const cues = parsed
              .map((item, idx) =>
                normalizeExtractedCue(
                  item,
                  idx,
                  clipDur,
                  numOffset,
                  allowKhmerTrans,
                  wavCheckBuf
                )
              )
              .filter((c): c is NonNullable<typeof c> => Boolean(c));
            return {
              cues,
              modelUsed: usedTranscribePrepass
                ? `gemini-3.5-transcribe+${modelName}`
                : modelName,
            };
          },
          2,
          400,
          true
        );

      const outcome = await executeWithModelAndKeylessFallback({
        primaryModel,
        backupModel,
        tracker: geminiQuotaTracker,
        invokeModel: (model) => runSinglePass(model),
        runKeylessFallback: strictGemini ? undefined : () => runKeylessBatch(),
        onSwitchModel: (fromModel, toModel, err) => {
          console.warn(
            `Switching transcribe-translate from ${fromModel} to ${toModel}:`,
            parseFriendlyApiError(err).message
          );
        },
        onFallbackKeyless: (lastModel, err) => {
          console.warn(
            `Switching transcribe-translate from ${lastModel} to Keyless Whisper fallback:`,
            parseFriendlyApiError(err).message
          );
        },
      });

      res.json(outcome.result);
    } catch (err) {
      const formatted = parseFriendlyApiError(err);
      if (isQuotaOrUnavailableError(err)) {
        console.warn("Transcribe-translate quota/unavailable:", formatted.message);
      } else {
        console.error("Transcribe-translate error:", err);
      }
      res.status(formatted.statusCode).json({ error: formatted.message });
    }
  });

  // Batch or single-line Chinese -> Khmer translation (story-context aware via Gemini AI or Keyless dialogue fallback)
  app.post("/api/drama/translate-lines", async (req, res) => {
    try {
      const {
        lines,
        dramaGenre = "palace",
        toneStyle = "natural",
        speedMode = "lightning",
        allowTranslation = true,
        useKeyless = false,
        modelProfile = "smart_auto",
        targetLanguage = "km",
        storyContext = null,
        precedingLines = [],
        followingLines = [],
        storyAware = true,
      } = req.body ?? {};
      const resolvedTargetLang =
        typeof targetLanguage === "string" && targetLanguage.trim()
          ? targetLanguage.trim().toLowerCase()
          : "km";
      const isKhmerTarget = resolvedTargetLang === "km";

      if (isKhmerTarget && allowTranslation === false) {
        return res.status(403).json({
          error: "ផ្ទាំង «អត្ថបទខ្មែរ (អូស/បន្លាយ)» កំពុងបិទ (ហាមបកប្រែ) — សូមបើកឡើងវិញជាមុនសិន។",
        });
      }
      if (!Array.isArray(lines) || lines.length === 0) {
        return res.status(400).json({ error: "At least one dialogue line is required." });
      }

      type InputLine = {
        id: string;
        speakerName?: string;
        speakerGender?: string;
        speakerAgeGroup?: string;
        emotion?: string;
        startSec?: number;
        endSec?: number;
        chineseText: string;
        existingKhmerText?: string;
      };

      const normalizedLines: InputLine[] = lines.map((l: Record<string, unknown>, idx: number) => ({
        id: String(l?.id || `line_${idx}`),
        speakerName: String(l?.speakerName || "").trim(),
        ...(typeof l?.speakerGender === "string" ? { speakerGender: l.speakerGender } : {}),
        ...(typeof l?.speakerAgeGroup === "string" ? { speakerAgeGroup: l.speakerAgeGroup } : {}),
        ...(typeof l?.emotion === "string" ? { emotion: l.emotion } : {}),
        ...(typeof l?.startSec === "number" ? { startSec: l.startSec } : {}),
        ...(typeof l?.endSec === "number" ? { endSec: l.endSec } : {}),
        chineseText: String(l?.chineseText || ""),
        ...(typeof l?.existingKhmerText === "string" && l.existingKhmerText.trim()
          ? { existingKhmerText: l.existingKhmerText.trim() }
          : {}),
      }));

      const normalizeNeighborList = (raw: unknown) =>
        Array.isArray(raw)
          ? raw
              .slice(0, 6)
              .map((n: Record<string, unknown>) => ({
                speakerName: String(n?.speakerName || "").trim(),
                chineseText: String(n?.chineseText || "").trim(),
                khmerText: String(n?.khmerText || "").trim(),
              }))
              .filter((n) => n.chineseText || n.khmerText)
          : [];
      const reqPreceding = normalizeNeighborList(precedingLines);
      const reqFollowing = normalizeNeighborList(followingLines);

      const targetLanguageDescriptions: Record<string, string> = {
        km: "fluent pure Cambodian Khmer Unicode (អក្សរខ្មែរ U+1780–U+17FF, NEVER Thai script)",
        en: "natural expressive English",
        zh: "natural Simplified Chinese (简体中文)",
        ja: "natural Japanese (日本語)",
        th: "natural Thai (ภาษาไทย)",
        ko: "natural Korean (한국어)",
        vi: "natural Vietnamese (Tiếng Việt)",
        tl: "natural Filipino / Tagalog",
        fil: "natural Filipino / Tagalog",
        id: "natural Indonesian (Bahasa Indonesia)",
        ms: "natural Malay (Bahasa Melayu)",
        hi: "natural Hindi (हिन्दी Devanagari script)",
      };
      const targetLangDesc =
        targetLanguageDescriptions[resolvedTargetLang] ||
        `natural ${resolvedTargetLang}`;

      const useStoryReasoning = isKhmerTarget && storyAware !== false;
      const isAccurate = speedMode === "accurate" || useStoryReasoning;
      let primaryModel: GeminiStudioModel = isAccurate
        ? GEMINI_HYDROGEN_MODEL
        : GEMINI_FLASH_LITE_MODEL;
      let backupModel: GeminiStudioModel = isAccurate
        ? GEMINI_FLASH_LITE_MODEL
        : GEMINI_HYDROGEN_MODEL;
      if (
        geminiQuotaTracker.isCoolingDown(primaryModel) &&
        !geminiQuotaTracker.isCoolingDown(backupModel)
      ) {
        const swap = primaryModel;
        primaryModel = backupModel;
        backupModel = swap;
      }

      const isWhisperProfile = isKeylessSttProfile(modelProfile);
      const effectiveToneStyle =
        toneStyle === "concise"
          ? "concise"
          : isWhisperProfile || toneStyle === "word_by_word"
          ? "word_by_word"
          : "natural";

      const translateKeylessSlice = async (targetLines: InputLine[]) => {
        const isStrictWordByWord = effectiveToneStyle === "word_by_word";
        const [trMap, wordPairsMap] = await Promise.all([
          translateDialogueLinesKeyless(
            targetLines.map((l) => ({
              id: l.id,
              text: l.chineseText,
            })),
            "auto",
            resolvedTargetLang,
            {
              precedingOriginalLines: reqPreceding
                .map((p) => p.chineseText)
                .filter(Boolean)
                .slice(-2),
              previousTranslatedLine:
                isKhmerTarget && reqPreceding.length > 0
                  ? reqPreceding[reqPreceding.length - 1]?.khmerText || ""
                  : "",
              conversational: !isStrictWordByWord,
              wordByWordStrict: isStrictWordByWord,
            }
          ),
          isStrictWordByWord && isKhmerTarget
            ? translateWordPairsKeyless(
                targetLines.map((l) => ({ id: l.id, text: l.chineseText })),
                "auto",
                "km"
              ).catch(() => new Map<string, SttWordPair[]>())
            : Promise.resolve(new Map<string, SttWordPair[]>()),
        ]);
        return targetLines.map((l) => {
          const rawTr = trMap.get(l.id) || l.chineseText;
          const baseSanitized = isKhmerTarget
            ? isStrictWordByWord
              ? normalizeKhmerOrthography(stripStrayThaiFromKhmer(rawTr))
              : polishKhmerDramaPhrasing(stripStrayThaiFromKhmer(rawTr))
            : rawTr.trim();
          const sanitized =
            effectiveToneStyle === "concise"
              ? condenseTranslationPreserveMeaning(baseSanitized, resolvedTargetLang)
              : baseSanitized;
          const pairs = wordPairsMap.get(l.id);
          return {
            id: l.id,
            speakerName: l.speakerName || "",
            speakerGender: l.speakerGender === "male" ? "male" : "female",
            speakerAgeGroup: validAgeGroups.has(String(l.speakerAgeGroup || ""))
              ? String(l.speakerAgeGroup)
              : "adult",
            emotion: EMOTION_DIRECTIONS[String(l.emotion || "")] ? String(l.emotion) : "natural",
            targetLanguage: resolvedTargetLang,
            translatedText: sanitized,
            khmerText: isKhmerTarget ? sanitized : "",
            ...(pairs && pairs.length > 0 ? { wordPairs: pairs } : {}),
          };
        });
      };

      const isExplicitKeylessTranslate = Boolean(useKeyless) || isKeylessSttProfile(modelProfile);
      const strictGeminiTranslate =
        !isExplicitKeylessTranslate && isStrictGeminiSttProfile(modelProfile);
      if (strictGeminiTranslate && !getGeminiApiKey()) {
        return res.status(400).json({ error: MISSING_GEMINI_KEY_ERROR });
      }

      const wantKeylessTranslate =
        isExplicitKeylessTranslate ||
        (!strictGeminiTranslate &&
          (!getGeminiApiKey() ||
            (geminiQuotaTracker.isCoolingDown(primaryModel) &&
              geminiQuotaTracker.isCoolingDown(backupModel))));

      if (wantKeylessTranslate) {
        return res.json({
          translations: await translateKeylessSlice(normalizedLines),
          modelUsed: "keyless-translate",
        });
      }

      const genreGuide = getDramaGenrePrompt(dramaGenre);
      let effectiveStoryContext: StoryContextInput | null =
        storyContext && typeof storyContext === "object"
          ? (storyContext as StoryContextInput)
          : null;

      // For long multi-slice scripts without a plotSummary, extract a fast holistic story + character map first
      // so every slice stays 100% faithful to the storyline & honorifics.
      if (
        useStoryReasoning &&
        normalizedLines.length > 40 &&
        !String(effectiveStoryContext?.plotSummary || "").trim()
      ) {
        try {
          const digestLines = normalizedLines.slice(0, 120).map((l, idx) => ({
            idx: idx + 1,
            speaker: l.speakerName || "តួអង្គ",
            gender: l.speakerGender || "female",
            text: l.chineseText,
          }));
          const prepassModel = geminiQuotaTracker.isCoolingDown(GEMINI_HYDROGEN_MODEL)
            ? GEMINI_FLASH_LITE_MODEL
            : GEMINI_HYDROGEN_MODEL;
          const preResp = await getAi().models.generateContent({
            model: prepassModel,
            contents: JSON.stringify({
              mediaTitle: effectiveStoryContext?.mediaTitle || "",
              extraNotes: effectiveStoryContext?.extraNotes || "",
              dialogue: digestLines,
            }),
            config: {
              httpOptions: { timeout: 25000 },
              systemInstruction: `Read this drama script holistically and return compact JSON { plotSummary, toneAnalysis, characters: [{ name, role, relationship, honorifics }] } in Cambodian Khmer (${genreGuide}) so translators keep pronouns, hierarchy, and plot continuity 100% consistent.`,
              thinkingConfig: {
                thinkingLevel: resolveSafeThinkingLevel(prepassModel, ThinkingLevel.LOW),
              },
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  plotSummary: { type: Type.STRING },
                  toneAnalysis: { type: Type.STRING },
                  characters: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        role: { type: Type.STRING },
                        relationship: { type: Type.STRING },
                        honorifics: { type: Type.STRING },
                      },
                      required: ["name", "role", "relationship", "honorifics"],
                    },
                  },
                },
                required: ["plotSummary", "toneAnalysis", "characters"],
              },
            },
          });
          const parsedCtx = parseJsonObjectResilient<StoryContextInput>(
            preResp.text ?? "{}"
          );
          if (parsedCtx && (parsedCtx.plotSummary || parsedCtx.characters?.length)) {
            effectiveStoryContext = {
              ...(effectiveStoryContext || {}),
              plotSummary: parsedCtx.plotSummary || effectiveStoryContext?.plotSummary,
              toneAnalysis: parsedCtx.toneAnalysis || effectiveStoryContext?.toneAnalysis,
              characters:
                Array.isArray(parsedCtx.characters) && parsedCtx.characters.length > 0
                  ? parsedCtx.characters
                  : effectiveStoryContext?.characters,
            };
          }
        } catch {
          // Proceed cleanly with available context if prepass fails
        }
      }

      const systemInstruction = buildTranslationSystemInstruction({
        targetLangCode: resolvedTargetLang,
        targetLangDesc,
        isKhmerTarget,
        genreGuide,
        toneStyle: effectiveToneStyle,
        storyContext: effectiveStoryContext,
      });

      const includeWordPairs = isKhmerTarget && effectiveToneStyle === "word_by_word";
      const responseSchema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            n: { type: Type.STRING },
            g: { type: Type.STRING },
            a: { type: Type.STRING },
            m: { type: Type.STRING },
            ...(isKhmerTarget ? { km: { type: Type.STRING } } : { tr: { type: Type.STRING } }),
            ...(includeWordPairs
              ? {
                  w: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        s: { type: Type.STRING },
                        k: { type: Type.STRING },
                      },
                      required: ["s", "k"],
                    },
                  },
                }
              : {}),
          },
          required: ["id", "n", "g", "a", "m", isKhmerTarget ? "km" : "tr"],
        },
      };

      let lastUsedModel: string = primaryModel;
      const translateSlice = async (
        slice: InputLine[],
        slicePreceding: Array<{ speakerName?: string; chineseText?: string; khmerText?: string }>,
        sliceFollowing: Array<{ speakerName?: string; chineseText?: string; khmerText?: string }>
      ) => {
        const hasNeighbors = slicePreceding.length > 0 || sliceFollowing.length > 0;
        const targetPayload = slice.map((l) => ({
          id: l.id,
          speakerName: l.speakerName || "",
          ...(l.speakerGender ? { gender: l.speakerGender } : {}),
          ...(l.speakerAgeGroup ? { ageGroup: l.speakerAgeGroup } : {}),
          ...(l.emotion ? { emotion: l.emotion } : {}),
          chineseText: l.chineseText,
          ...(l.existingKhmerText ? { draftKhmer: l.existingKhmerText } : {}),
        }));
        const payload = hasNeighbors
          ? JSON.stringify({
              readOnlyPrecedingLines: slicePreceding,
              linesToTranslate: targetPayload,
              readOnlyFollowingLines: sliceFollowing,
              instruction:
                "Use readOnlyPrecedingLines and readOnlyFollowingLines ONLY for plot, pronoun, and speaker-relationship continuity. Output JSON ONLY for linesToTranslate IDs.",
            })
          : JSON.stringify(targetPayload);

        const invoke = (modelName: string) =>
          callWithRetry(
            async () => {
              const targetThink = useStoryReasoning
                ? speedMode === "accurate"
                  ? ThinkingLevel.MEDIUM
                  : ThinkingLevel.LOW
                : ThinkingLevel.MINIMAL;
              const response = await getAi().models.generateContent({
                model: modelName,
                contents: payload,
                config: {
                  httpOptions: { timeout: 55000 },
                  systemInstruction,
                  thinkingConfig: {
                    thinkingLevel: resolveSafeThinkingLevel(modelName, targetThink),
                  },
                  responseMimeType: "application/json",
                  responseSchema,
                },
              });
              const rawRows = parseJsonArrayResilient<Record<string, unknown>>(
                response.text ?? "[]"
              );
              const targetIdSet = new Set(slice.map((s) => s.id));
              const filteredRows = rawRows.filter((row) =>
                targetIdSet.has(String(row.id || ""))
              );
              const rowsToMap = filteredRows.length > 0 ? filteredRows : rawRows;
              return rowsToMap.map((row) => {
                const rawG = String(row.g ?? row.speakerGender ?? "").trim().toLowerCase();
                const rawA = String(row.a ?? row.speakerAgeGroup ?? "").trim().toLowerCase();
                const rawM = String(row.m ?? row.emotion ?? "natural").trim();
                const rawTr = isKhmerTarget
                  ? String(row.km ?? row.khmerText ?? "").trim()
                  : String(row.tr ?? row.translatedText ?? row.km ?? "").trim();
                const baseTr = isKhmerTarget
                  ? effectiveToneStyle === "word_by_word"
                    ? normalizeKhmerOrthography(stripStrayThaiFromKhmer(rawTr))
                    : polishKhmerDramaPhrasing(stripStrayThaiFromKhmer(rawTr))
                  : rawTr;
                const cleanTr =
                  effectiveToneStyle === "concise"
                    ? condenseTranslationPreserveMeaning(baseTr, resolvedTargetLang)
                    : baseTr;
                const wordPairs = includeWordPairs && Array.isArray(row.w)
                  ? (row.w as unknown[])
                      .map((p) => {
                        const obj = (p && typeof p === "object" ? p : {}) as Record<string, unknown>;
                        const src = String(obj.s || "").trim();
                        const km = normalizeKhmerOrthography(
                          stripStrayThaiFromKhmer(String(obj.k || "").trim())
                        );
                        return src && km ? { src, km } : null;
                      })
                      .filter((x): x is SttWordPair => x !== null)
                  : undefined;
                return {
                  id: String(row.id || ""),
                  speakerName: String(row.n ?? row.speakerName ?? "").trim(),
                  speakerGender: rawG === "m" || rawG === "male" ? "male" : "female",
                  speakerAgeGroup: validAgeGroups.has(rawA) ? rawA : "adult",
                  emotion: EMOTION_DIRECTIONS[rawM] ? rawM : "natural",
                  targetLanguage: resolvedTargetLang,
                  translatedText: cleanTr,
                  khmerText: isKhmerTarget ? cleanTr : "",
                  ...(wordPairs && wordPairs.length > 0 ? { wordPairs } : {}),
                };
              });
            },
            2,
            400,
            true
          );

        const outcome = await executeWithModelAndKeylessFallback({
          primaryModel,
          backupModel,
          tracker: geminiQuotaTracker,
          invokeModel: (model) => invoke(model),
          runKeylessFallback: strictGeminiTranslate
            ? undefined
            : () => translateKeylessSlice(slice),
        });
        lastUsedModel = outcome.usedKeylessFallback ? "keyless-translate" : outcome.modelUsed;
        return outcome.result;
      };

      // Keep scenes up to 40 lines in a single holistic pass so there is zero context breakage
      const BATCH_SIZE = normalizedLines.length <= 40 ? 40 : 28;
      const sliceSpecs: Array<{
        slice: InputLine[];
        prec: Array<{ speakerName?: string; chineseText?: string; khmerText?: string }>;
        foll: Array<{ speakerName?: string; chineseText?: string; khmerText?: string }>;
      }> = [];
      for (let i = 0; i < normalizedLines.length; i += BATCH_SIZE) {
        const slice = normalizedLines.slice(i, i + BATCH_SIZE);
        const slicePrec =
          i === 0
            ? reqPreceding
            : normalizedLines.slice(Math.max(0, i - 3), i).map((x) => ({
                speakerName: x.speakerName,
                chineseText: x.chineseText,
                khmerText: x.existingKhmerText,
              }));
        const sliceFoll =
          i + BATCH_SIZE >= normalizedLines.length
            ? reqFollowing
            : normalizedLines
                .slice(i + BATCH_SIZE, Math.min(normalizedLines.length, i + BATCH_SIZE + 3))
                .map((x) => ({
                  speakerName: x.speakerName,
                  chineseText: x.chineseText,
                  khmerText: x.existingKhmerText,
                }));
        sliceSpecs.push({ slice, prec: slicePrec, foll: sliceFoll });
      }

      const results = new Array(sliceSpecs.length);
      let cursor = 0;
      const workerCount = Math.min(6, sliceSpecs.length);
      await Promise.all(
        Array.from({ length: workerCount }, async () => {
          while (true) {
            const idx = cursor++;
            if (idx >= sliceSpecs.length) break;
            results[idx] = await translateSlice(
              sliceSpecs[idx].slice,
              sliceSpecs[idx].prec,
              sliceSpecs[idx].foll
            );
          }
        })
      );

      res.json({ translations: results.flat(), modelUsed: lastUsedModel });
    } catch (err) {
      console.error("Translate-lines error:", err);
      const formatted = parseFriendlyApiError(err);
      res.status(formatted.statusCode).json({ error: formatted.message });
    }
  });

  // Fast holistic story-context Khmer alignment pass (runs automatically after chunked audio transcription or on demand)
  app.post("/api/drama/align-story-translations", async (req, res) => {
    const reqAbortCtrl = new AbortController();
    const handleResClose = () => {
      if (!res.writableEnded) {
        reqAbortCtrl.abort();
      }
    };
    res.on("close", handleResClose);
    try {
      const {
        cues = [],
        dramaGenre = "palace",
        extraNotes = "",
        videoFrames = [],
        durationSec = 30,
        mediaTitle = "",
        allowTranslation = true,
        useKeyless = false,
        modelProfile = "smart_auto",
      } = req.body ?? {};

      if (allowTranslation === false) {
        return res.status(403).json({
          error: "ផ្ទាំង «អត្ថបទខ្មែរ (អូស/បន្លាយ)» កំពុងបិទ (ហាមបកប្រែ) — សូមបើកឡើងវិញជាមុនសិន។",
        });
      }

      const validCues = Array.isArray(cues) ? cues : [];
      if (validCues.length === 0) {
        return res.status(400).json({ error: "មិនមានឃ្លាសម្រាប់សម្រួលតាមសាច់រឿងទេ។" });
      }

      const compactCues = validCues.map((c: Record<string, unknown>, idx: number) => ({
        id: String(c.id || `cue_${idx}`),
        startSec: Number(c.startSec) || 0,
        endSec: Number(c.endSec) || 0,
        speakerName: String(c.speakerName || ""),
        speakerGender: String(c.speakerGender || "female"),
        speakerAgeGroup: String(c.speakerAgeGroup || "adult"),
        emotion: String(c.emotion || "natural"),
        chineseText: String(c.chineseText || ""),
        khmerText: String(c.khmerText || ""),
      }));

      const genreGuide = getDramaGenrePrompt(String(dramaGenre || "palace"));
      const cleanNotes = typeof extraNotes === "string" ? extraNotes.trim() : "";
      const cleanTitle = typeof mediaTitle === "string" ? mediaTitle.trim() : "";

      const isWhisperStrictAlign = isKeylessSttProfile(modelProfile);

      const runKeylessAlign = async () => {
        const linesToMap = compactCues.map((c) => ({
          id: c.id,
          text: c.chineseText.trim() || c.khmerText.trim(),
        }));
        const needZhIndices = compactCues.some((c) =>
          /[\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AFa-zA-Z]/.test(c.chineseText)
        );
        let translatedMap = new Map<string, string>();
        if (needZhIndices) {
          try {
            translatedMap = await translateDialogueLinesKeyless(linesToMap, "auto", "km", {
              conversational: !isWhisperStrictAlign,
              wordByWordStrict: isWhisperStrictAlign,
            });
          } catch {
            translatedMap = new Map<string, string>();
          }
        }
        const refinedCues = compactCues.map((c) => {
          const candidate =
            (needZhIndices ? translatedMap.get(c.id) : "") ||
            c.khmerText ||
            c.chineseText;
          const cleanKm = isWhisperStrictAlign
            ? normalizeKhmerOrthography(stripStrayThaiFromKhmer(candidate))
            : polishKhmerDramaPhrasing(stripStrayThaiFromKhmer(candidate));
          return {
            id: c.id,
            refinedKhmerText: cleanKm || c.khmerText,
            reason: isWhisperStrictAlign
              ? "ផ្ទៀងផ្ទាត់អក្ខរាវិរុទ្ធ និងបកប្រែពីមួយពាក្យទៅមួយពាក្យ (Keyless)"
              : "សម្រួលឃ្លាសន្ទនាខ្មែរតាមលំដាប់ឈុត (Keyless)",
            suggestedEmotion: EMOTION_DIRECTIONS[c.emotion] ? c.emotion : "natural",
          };
        });
        return {
          plotSummary: `សង្ខេបសាច់រឿង (${compactCues.length} ឃ្លា · ${String(dramaGenre)})`,
          toneAnalysis: `លំដាប់សន្ទនាសាច់រឿងរយៈពេល ${Math.max(1, Number(durationSec) || 30).toFixed(1)}s`,
          characters: [],
          refinedCues,
          modelUsed: isWhisperStrictAlign ? "keyless-whisper-orthography" : "keyless-dialogue-align",
        };
      };

      const isExplicitKeylessAlign = Boolean(useKeyless) || isKeylessSttProfile(modelProfile);
      const strictGeminiAlign =
        !isExplicitKeylessAlign && isStrictGeminiSttProfile(modelProfile);
      if (strictGeminiAlign && !getGeminiApiKey()) {
        return res.status(400).json({ error: MISSING_GEMINI_KEY_ERROR });
      }
      if (
        isExplicitKeylessAlign ||
        (!strictGeminiAlign &&
          (!getGeminiApiKey() || areAllGeminiStudioModelsCoolingDown()))
      ) {
        return res.json(await runKeylessAlign());
      }
      if (strictGeminiAlign && areAllGeminiStudioModelsCoolingDown()) {
        const formatted = parseFriendlyApiError(
          new Error(
            `429 RESOURCE_EXHAUSTED: Gemini daily quota cooldown active (${GEMINI_HYDROGEN_MODEL}, ${GEMINI_FLASH_LITE_MODEL}).`
          )
        );
        return res.status(formatted.statusCode).json({ error: formatted.message });
      }

      const alignSchema = {
        type: Type.OBJECT,
        properties: {
          plotSummary: { type: Type.STRING },
          toneAnalysis: { type: Type.STRING },
          characters: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                role: { type: Type.STRING },
                relationship: { type: Type.STRING },
                honorifics: { type: Type.STRING },
              },
              required: ["name", "role", "relationship", "honorifics"],
            },
          },
          refinedCues: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                refinedKhmerText: { type: Type.STRING },
                reason: { type: Type.STRING },
                suggestedEmotion: { type: Type.STRING },
              },
              required: ["id", "refinedKhmerText", "reason", "suggestedEmotion"],
            },
          },
        },
        required: ["plotSummary", "toneAnalysis", "characters", "refinedCues"],
      };

      const systemInstruction = isWhisperStrictAlign
        ? `You are a Royal Academy of Cambodia (Chuon Nath) Khmer orthography editor & faithful word-by-word translator (អ្នកត្រួតពិនិត្យអក្ខរាវិរុទ្ធ និងបកប្រែត្រឹមត្រូវពីមួយពាក្យទៅមួយពាក្យ).
${genreGuide}

TASK:
1. Read ALL timeline cues together to resolve character honorifics and pronouns accurately.
2. For EVERY cue id, ensure "refinedKhmerText" translates EVERY word of "chineseText" faithfully word-by-word WITHOUT omitting or condensing words, AND uses 100% accurate standard Khmer orthography (អក្ខរាវិរុទ្ធ — សំឡេង/សម្រាប់/ឥឡូវ/អនុញ្ញាត/ឱ្យ/មិត្តភក្តិ/អរគុណ/កម្លាំង/តម្លៃ).
3. Pure Cambodian Khmer Unicode (U+1780–U+17FF) ONLY — NEVER Thai script or leftover source characters.`
        : `You are an elite Cambodian Khmer TV drama script doctor & dubbing adapter (អ្នកសម្រួលអត្ថបទរឿងភាគចិនឱ្យស៊ីនឹងសាច់រឿង).
${genreGuide}

TASK:
1. Read ALL timeline dialogue cues together (plus any video scene frames, episode title, and plot notes) from start to finish BEFORE editing any line.
2. Identify the real storyline conflict, who is speaking to whom, social rank, sarcasm/subtext, and emotional arc ("plotSummary", "toneAnalysis", "characters" with exact Khmer "honorifics").
3. For EVERY cue id in the input batch, rewrite "refinedKhmerText" so the Khmer dialogue fits the storyline naturally, fixes literal/robotic Chinese-to-Khmer phrasing, resolves dropped Chinese pronouns accurately, uses 100% consistent character honorifics (e.g., ព្រះអង្គ/ទូលបង្គំ, លោកគ្រូ/សិស្សប្អូន, បង/អូន/លោកប្រធាន), and matches dubbing length.
4. Pure Cambodian Khmer Unicode (U+1780–U+17FF) ONLY — NEVER Thai script or leftover Chinese characters.`;

      const safeFrames = Array.isArray(videoFrames) ? videoFrames.slice(0, 4) : [];
      const frameParts: Array<
        { text: string } | { inlineData: { mimeType: string; data: string } }
      > = [];
      for (const frame of safeFrames) {
        const base64 =
          typeof frame?.imageBase64 === "string"
            ? frame.imageBase64.replace(/^data:image\/[a-z+]+;base64,/i, "").trim()
            : "";
        if (base64.length > 32) {
          frameParts.push({
            text: `Video scene frame at ${Number(frame?.timeSec || 0).toFixed(1)}s:`,
          });
          frameParts.push({
            inlineData: {
              mimeType:
                typeof frame?.mimeType === "string" && frame.mimeType.startsWith("image/")
                  ? frame.mimeType
                  : "image/jpeg",
              data: base64,
            },
          });
        }
      }

      const firstBatch = compactCues.slice(0, 60);
      const runBatch = async (
        modelName: GeminiStudioModel,
        targetBatch: typeof compactCues,
        priorStory?: StoryContextInput | null
      ) =>
        callWithRetry(
          async () => {
            const ctxPrefix = priorStory
              ? buildStoryContextSummaryBlock(priorStory)
              : "";
            const parts = [
              ...(priorStory ? [] : frameParts),
              {
                text: JSON.stringify({
                  mediaTitle: cleanTitle,
                  dramaGenre: String(dramaGenre || "palace"),
                  durationSec: Number(durationSec) || 30,
                  extraPlotNotesOrScript: cleanNotes,
                  ...(ctxPrefix ? { establishedStoryContext: ctxPrefix } : {}),
                  timelineCues: targetBatch,
                }),
              },
            ];
            const response = await getAi().models.generateContent({
              model: modelName,
              contents: { parts },
              config: {
                httpOptions: { timeout: 25000 },
                abortSignal: reqAbortCtrl.signal,
                systemInstruction,
                thinkingConfig: {
                  thinkingLevel: resolveSafeThinkingLevel(
                    modelName,
                    modelName === GEMINI_FLASH_LITE_MODEL
                      ? ThinkingLevel.MINIMAL
                      : ThinkingLevel.LOW
                  ),
                },
                responseMimeType: "application/json",
                responseSchema: alignSchema,
              },
            });
            return parseJsonObjectResilient<Record<string, unknown>>(response.text ?? "{}");
          },
          2,
          450,
          true
        );

      const firstOutcome = await executeWithModelAndKeylessFallback({
        primaryModel: GEMINI_HYDROGEN_MODEL,
        backupModel: GEMINI_FLASH_LITE_MODEL,
        tracker: geminiQuotaTracker,
        isAborted: () => reqAbortCtrl.signal.aborted,
        invokeModel: (model) => runBatch(model, firstBatch, null),
        runKeylessFallback: strictGeminiAlign ? undefined : () => runKeylessAlign(),
      });

      const firstRaw = firstOutcome.result;
      const normalizeRefinedList = (rawList: unknown) =>
        (Array.isArray(rawList) ? rawList : [])
          .map((rc) => {
            const obj = (rc && typeof rc === "object" ? rc : {}) as Record<string, unknown>;
            const emo = String(obj.suggestedEmotion || "natural").trim();
            const rawKm = stripStrayThaiFromKhmer(String(obj.refinedKhmerText || "").trim());
            const km = isWhisperStrictAlign
              ? normalizeKhmerOrthography(rawKm)
              : polishKhmerDramaPhrasing(rawKm);
            return {
              id: String(obj.id || "").trim(),
              refinedKhmerText: km,
              reason: String(obj.reason || "").trim(),
              suggestedEmotion: EMOTION_DIRECTIONS[emo] ? emo : "natural",
            };
          })
          .filter((rc) => rc.id && rc.refinedKhmerText);

      let allRefined = normalizeRefinedList(firstRaw.refinedCues);
      const rawChars = Array.isArray(firstRaw.characters) ? firstRaw.characters : [];
      const characters = rawChars
        .map((ch) => {
          const obj = (ch && typeof ch === "object" ? ch : {}) as Record<string, unknown>;
          return {
            name: String(obj.name || "").trim(),
            role: String(obj.role || "").trim(),
            relationship: String(obj.relationship || "").trim(),
            honorifics: String(obj.honorifics || "").trim(),
          };
        })
        .filter((ch) => ch.name);

      const establishedContext: StoryContextInput = {
        mediaTitle: cleanTitle,
        plotSummary: String(firstRaw.plotSummary || "").trim(),
        toneAnalysis: String(firstRaw.toneAnalysis || "").trim(),
        extraNotes: cleanNotes,
        characters,
      };

      // If episode has > 60 cues, align remaining chunks in context-carrying windows
      if (!firstOutcome.usedKeylessFallback && compactCues.length > 60) {
        const remainingBatches: Array<typeof compactCues> = [];
        for (let i = 60; i < compactCues.length; i += 60) {
          remainingBatches.push(compactCues.slice(i, i + 60));
        }
        for (const remBatch of remainingBatches) {
          if (reqAbortCtrl.signal.aborted) break;
          try {
            const remOutcome = await executeWithModelAndKeylessFallback({
              primaryModel: GEMINI_HYDROGEN_MODEL,
              backupModel: GEMINI_FLASH_LITE_MODEL,
              tracker: geminiQuotaTracker,
              isAborted: () => reqAbortCtrl.signal.aborted,
              invokeModel: (model) => runBatch(model, remBatch, establishedContext),
            });
            allRefined = allRefined.concat(
              normalizeRefinedList(remOutcome.result.refinedCues)
            );
          } catch {
            // Keep existing translations for overflow batch if rate-limited or aborted
          }
        }
      }

      if (reqAbortCtrl.signal.aborted || res.writableEnded || res.headersSent) {
        return;
      }

      res.json({
        plotSummary: establishedContext.plotSummary || "",
        toneAnalysis: establishedContext.toneAnalysis || "",
        characters,
        refinedCues: allRefined,
        modelUsed: firstOutcome.modelUsed,
      });
    } catch (err) {
      if (reqAbortCtrl.signal.aborted || res.writableEnded || res.headersSent) {
        return;
      }
      const formatted = parseFriendlyApiError(err);
      if (isQuotaOrUnavailableError(err)) {
        console.warn("Align-story-translations unavailable:", formatted.message);
      } else {
        console.error("Align-story-translations error:", err);
      }
      res.status(formatted.statusCode).json({ error: formatted.message });
    } finally {
      res.off("close", handleResClose);
    }
  });

  // Analyze drama plot, character relationships, rewrite cues to fit storyline, and generate Khmer story recap narration
  app.post("/api/drama/analyze-story", async (req, res) => {
    try {
      const {
        cues = [],
        dramaGenre = "palace",
        extraNotes = "",
        videoFrames = [],
        durationSec = 30,
        mediaTitle = "",
        allowTranslation = true,
        modelProfile = "smart_auto",
      } = req.body ?? {};

      if (allowTranslation === false) {
        return res.status(403).json({
          error: "ផ្ទាំង «អត្ថបទខ្មែរ (អូស/បន្លាយ)» កំពុងបិទ (ហាមបកប្រែ) — សូមបើកឡើងវិញជាមុនសិន។",
        });
      }

      const validCues = Array.isArray(cues) ? cues : [];
      const cleanNotes = typeof extraNotes === "string" ? extraNotes.trim() : "";

      if (validCues.length === 0 && !cleanNotes) {
        return res.status(400).json({
          error: "សូមមានឃ្លាបកប្រែលើ Timeline ឬបញ្ចូលអត្ថបទសាច់រឿងជាមុនសិន។",
        });
      }

      const genreGuide = getDramaGenrePrompt(String(dramaGenre || "palace"));
      const totalDur = Math.max(5, Number(durationSec) || 30);

      const storyAnalysisSchema = {
        type: Type.OBJECT,
        properties: {
          plotSummary: {
            type: Type.STRING,
            description: "Concise Khmer summary of the plot, setting, and conflict.",
          },
          toneAnalysis: {
            type: Type.STRING,
            description: "Khmer description of emotional arc, tension, and speaking register.",
          },
          characters: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                role: { type: Type.STRING },
                relationship: { type: Type.STRING },
                honorifics: { type: Type.STRING },
              },
              required: ["name", "role", "relationship", "honorifics"],
            },
          },
          refinedCues: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                refinedKhmerText: { type: Type.STRING },
                reason: { type: Type.STRING },
                suggestedEmotion: { type: Type.STRING },
              },
              required: ["id", "refinedKhmerText", "reason", "suggestedEmotion"],
            },
          },
          narrationSegments: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                startSec: { type: Type.NUMBER },
                endSec: { type: Type.NUMBER },
                title: { type: Type.STRING },
                narrationKhmer: { type: Type.STRING },
                emotion: { type: Type.STRING },
              },
              required: ["startSec", "endSec", "title", "narrationKhmer", "emotion"],
            },
          },
          fullRecapScript: {
            type: Type.STRING,
            description: "Complete cohesive Khmer story recap narration ready to read aloud.",
          },
        },
        required: [
          "plotSummary",
          "toneAnalysis",
          "characters",
          "refinedCues",
          "narrationSegments",
          "fullRecapScript",
        ],
      };

      const systemInstruction = `You are an elite Cambodian Khmer drama script doctor, literary translator, and story-recap narrator (អ្នកវិភាគសាច់រឿង និងសម្រាយន័យរឿងភាគ).
Active Drama Genre Register:
${genreGuide}

Your mission has 4 synchronized parts (ALL text outputs MUST be in natural, idiomatic Cambodian Khmer):
1. Story & Tone Analysis:
   - Read all timeline cues (Chinese source + current Khmer), optional extra plot notes, and any attached video frames holistically to understand who is speaking to whom, social hierarchy, hidden tension, and plot progression.
   - Write "plotSummary" (3–5 rich sentences in Khmer) and "toneAnalysis" (2–3 sentences describing mood and register).
2. Character Relationship & Honorific Map ("characters"):
   - List key speakers/characters with their Khmer "role", "relationship" to others, and exact Khmer "honorifics" (ពាក្យគោរព/សព្វនាម ដូចជា ព្រះអង្គ/ទូលបង្គំ, លោកគ្រូ/សិស្សប្អូន, ឬ បង/អូន/លោកប្រធាន) matching the active genre.
3. Context-Aware Dialogue Adaptation ("refinedCues"):
   - For EVERY input cue id provided, rewrite/polish the Khmer dialogue ("refinedKhmerText") so it flows naturally with the storyline, fixes literal/robotic phrasing, uses consistent character honorifics, and matches spoken dubbing timing length.
   - Include a concise 1-sentence Khmer "reason" explaining how the meaning was adapted to fit the plot, plus "suggestedEmotion" (one of: natural, happy_laugh, comedic_funny, stern_firm, sad_tearful, crying_sobbing, angry_intense, surprised_gasp, whisper_secret, empathetic_comfort).
4. Story Recap Narration ("narrationSegments" & "fullRecapScript"):
   - Create 3 to 8 chronological "narrationSegments" spanning 0 to ${totalDur.toFixed(1)}s that explain and narrate the story smoothly in Khmer ("សម្រាយសាច់រឿង") so a viewer understands every twist and emotion, matching the active genre register.
   - Combine them into a cohesive, engaging "fullRecapScript" ready for voiceover reading.`;

      const compactCues = validCues.slice(0, 140).map((c: Record<string, unknown>) => ({
        id: String(c.id || ""),
        startSec: Number(c.startSec) || 0,
        endSec: Number(c.endSec) || 0,
        speakerName: String(c.speakerName || ""),
        speakerGender: String(c.speakerGender || "female"),
        speakerAgeGroup: String(c.speakerAgeGroup || "adult"),
        emotion: String(c.emotion || "natural"),
        chineseText: String(c.chineseText || ""),
        khmerText: String(c.khmerText || ""),
      }));

      const parts: Array<
        | { text: string }
        | { inlineData: { mimeType: string; data: string } }
      > = [];

      const safeFrames = Array.isArray(videoFrames) ? videoFrames.slice(0, 4) : [];
      for (const frame of safeFrames) {
        const base64 =
          typeof frame?.imageBase64 === "string"
            ? frame.imageBase64.replace(/^data:image\/[a-z+]+;base64,/i, "").trim()
            : "";
        if (base64.length > 32) {
          parts.push({
            text: `Video scene frame at ${Number(frame?.timeSec || 0).toFixed(1)}s:`,
          });
          parts.push({
            inlineData: {
              mimeType:
                typeof frame?.mimeType === "string" && frame.mimeType.startsWith("image/")
                  ? frame.mimeType
                  : "image/jpeg",
              data: base64,
            },
          });
        }
      }

      parts.push({
        text: JSON.stringify({
          mediaTitle: typeof mediaTitle === "string" ? mediaTitle : "",
          dramaGenre: String(dramaGenre || "palace"),
          durationSec: totalDur,
          extraPlotNotesOrScript: cleanNotes,
          timelineCues: compactCues,
        }),
      });

      const runAnalysis = async (modelName: GeminiStudioModel) =>
        callWithRetry(
          async () => {
            const response = await getAi().models.generateContent({
              model: modelName,
              contents: { parts },
              config: {
                httpOptions: { timeout: 75000 },
                systemInstruction,
                thinkingConfig: {
                  thinkingLevel: resolveSafeThinkingLevel(
                    modelName,
                    modelName === GEMINI_FLASH_LITE_MODEL
                      ? ThinkingLevel.MINIMAL
                      : ThinkingLevel.MEDIUM
                  ),
                },
                responseMimeType: "application/json",
                responseSchema: storyAnalysisSchema,
              },
            });
            return parseJsonObjectResilient<Record<string, unknown>>(response.text ?? "{}");
          },
          2,
          500,
          true
        );

      const buildKeylessStoryFallback = async (): Promise<Record<string, unknown>> => {
        const speakerMap = new Map<
          string,
          { name: string; gender: string; ageGroup: string; count: number }
        >();
        const needTranslate: Array<{ id: string; text: string }> = [];
        for (const c of compactCues) {
          const sp = c.speakerName.trim() || "តួអង្គ";
          const existing = speakerMap.get(sp);
          if (existing) {
            existing.count++;
          } else {
            speakerMap.set(sp, {
              name: sp,
              gender: c.speakerGender,
              ageGroup: c.speakerAgeGroup,
              count: 1,
            });
          }
          if (!c.khmerText.trim() && c.chineseText.trim()) {
            needTranslate.push({ id: c.id, text: c.chineseText });
          }
        }

        const translatedMap =
          needTranslate.length > 0
            ? await translateLinesKeylessBatch(needTranslate, "auto", "km")
            : new Map<string, string>();

        const honorificLabel = (ageGroup: string, gender: string) => {
          if (dramaGenre === "palace") {
            return gender === "male" ? "ព្រះអង្គ / ទូលបង្គំ" : "ម្ចាស់ក្សត្រី / អូន";
          }
          if (dramaGenre === "wuxia") {
            return gender === "male" ? "លោកគ្រូ / សិស្សប្អូន" : "សិស្សប្អូនស្រី / នាង";
          }
          if (ageGroup === "senior") return gender === "male" ? "លោកតា" : "លោកយាយ";
          return gender === "male" ? "បង / លោក" : "អូន / នាង";
        };

        const charactersList = Array.from(speakerMap.values()).map((sp) => ({
          name: sp.name,
          role: sp.count > 2 ? "តួអង្គសំខាន់ក្នុងឈុត" : "តួអង្គក្នុងឈុត",
          relationship: `សន្ទនាក្នុងរឿង (${sp.count} ឃ្លា)`,
          honorifics: honorificLabel(sp.ageGroup, sp.gender),
        }));

        const refined = compactCues
          .map((c) => {
            const rawKm = c.khmerText.trim() || translatedMap.get(c.id) || "";
            const cleanKm = stripStrayThaiFromKhmer(rawKm).trim();
            if (!cleanKm) return null;
            return {
              id: c.id,
              refinedKhmerText: cleanKm,
              reason: "បង្ហាញឃ្លាសម្រាយខ្មែរតាមលំដាប់ឈុត (Keyless)",
              suggestedEmotion: EMOTION_DIRECTIONS[c.emotion] ? c.emotion : "natural",
            };
          })
          .filter((item): item is NonNullable<typeof item> => item !== null);

        const groupSize = Math.max(1, Math.ceil(refined.length / 4));
        const segments: Array<{
          startSec: number;
          endSec: number;
          title: string;
          narrationKhmer: string;
          emotion: string;
        }> = [];

        for (let i = 0; i < compactCues.length; i += groupSize) {
          const slice = compactCues.slice(i, i + groupSize);
          const startSec = slice[0]?.startSec ?? 0;
          const endSec = Math.max(startSec + 1, slice[slice.length - 1]?.endSec ?? startSec + 3);
          const linesText = slice
            .map((c) => {
              const km = stripStrayThaiFromKhmer(
                c.khmerText.trim() || translatedMap.get(c.id) || c.chineseText
              ).trim();
              if (!km) return "";
              return c.speakerName ? `${c.speakerName} និយាយថា៖ «${km}»` : km;
            })
            .filter(Boolean)
            .join(" ");
          if (linesText) {
            segments.push({
              startSec,
              endSec,
              title: `ឈុតទី ${segments.length + 1}`,
              narrationKhmer: linesText,
              emotion: "natural",
            });
          }
        }

        if (segments.length === 0 && cleanNotes) {
          const noteKm = stripStrayThaiFromKhmer(
            await translateSingleKeyless(cleanNotes.slice(0, 600), "auto", "km")
          );
          segments.push({
            startSec: 0,
            endSec: totalDur,
            title: "សេចក្តីសង្ខេបសាច់រឿង",
            narrationKhmer: noteKm || cleanNotes,
            emotion: "natural",
          });
        }

        const fullScript = segments.map((s) => s.narrationKhmer).join("\n\n");
        return {
          plotSummary:
            segments[0]?.narrationKhmer ||
            `សង្ខេបសាច់រឿងចំនួន ${compactCues.length} ឃ្លា (${dramaGenre})`,
          toneAnalysis: `លំដាប់សន្ទនាសាច់រឿងតាមឈុត (${compactCues.length} ឃ្លា, រយៈពេល ${totalDur.toFixed(1)} វិនាទី)`,
          characters: charactersList,
          refinedCues: refined,
          narrationSegments: segments,
          fullRecapScript: fullScript,
        };
      };

      const strictGeminiStory = isStrictGeminiSttProfile(modelProfile);
      if (strictGeminiStory && !getGeminiApiKey()) {
        return res.status(400).json({ error: MISSING_GEMINI_KEY_ERROR });
      }

      const analysisOutcome = !getGeminiApiKey()
        ? {
            result: await buildKeylessStoryFallback(),
            modelUsed: "keyless-story-fallback",
            usedKeylessFallback: true,
          }
        : await executeWithModelAndKeylessFallback({
            primaryModel: GEMINI_HYDROGEN_MODEL,
            backupModel: GEMINI_FLASH_LITE_MODEL,
            tracker: geminiQuotaTracker,
            invokeModel: (model) => runAnalysis(model),
            runKeylessFallback: strictGeminiStory
              ? undefined
              : () => buildKeylessStoryFallback(),
            onSwitchModel: (fromModel, toModel) => {
              console.warn(`Switching analyze-story from ${fromModel} to ${toModel}`);
            },
            onFallbackKeyless: (lastModel, err) => {
              console.warn(
                `Switching analyze-story from ${lastModel} to Keyless fallback:`,
                parseFriendlyApiError(err).message
              );
            },
          });
      const rawResult = analysisOutcome.result;
      const modelUsed = analysisOutcome.modelUsed;

      const rawChars = Array.isArray(rawResult.characters) ? rawResult.characters : [];
      const characters = rawChars
        .map((ch) => {
          const obj = (ch && typeof ch === "object" ? ch : {}) as Record<string, unknown>;
          return {
            name: String(obj.name || "").trim(),
            role: String(obj.role || "").trim(),
            relationship: String(obj.relationship || "").trim(),
            honorifics: String(obj.honorifics || "").trim(),
          };
        })
        .filter((ch) => ch.name);

      const rawRefined = Array.isArray(rawResult.refinedCues) ? rawResult.refinedCues : [];
      const refinedCues = rawRefined
        .map((rc) => {
          const obj = (rc && typeof rc === "object" ? rc : {}) as Record<string, unknown>;
          const emo = String(obj.suggestedEmotion || "natural").trim();
          const cleanKm = polishKhmerDramaPhrasing(
            stripStrayThaiFromKhmer(String(obj.refinedKhmerText || "").trim())
          );
          return {
            id: String(obj.id || "").trim(),
            refinedKhmerText: cleanKm,
            reason: String(obj.reason || "").trim(),
            suggestedEmotion: EMOTION_DIRECTIONS[emo] ? emo : "natural",
          };
        })
        .filter((rc) => rc.id && rc.refinedKhmerText);

      const rawSegments = Array.isArray(rawResult.narrationSegments)
        ? rawResult.narrationSegments
        : [];
      const narrationSegments = rawSegments
        .map((seg, idx) => {
          const obj = (seg && typeof seg === "object" ? seg : {}) as Record<string, unknown>;
          const emo = String(obj.emotion || "natural").trim();
          const s = Math.max(0, Math.min(totalDur - 0.5, Number(obj.startSec) || idx * 4));
          const e = Math.max(
            s + 0.8,
            Math.min(totalDur, Number(obj.endSec) || s + 4)
          );
          return {
            startSec: Number(s.toFixed(2)),
            endSec: Number(e.toFixed(2)),
            title: String(obj.title || `ផ្នែកទី ${idx + 1}`).trim(),
            narrationKhmer: String(obj.narrationKhmer || "").trim(),
            emotion: EMOTION_DIRECTIONS[emo] ? emo : "natural",
          };
        })
        .filter((seg) => seg.narrationKhmer);

      const fullRecapScript =
        String(rawResult.fullRecapScript || "").trim() ||
        narrationSegments.map((s) => s.narrationKhmer).join("\n\n");

      res.json({
        plotSummary: String(rawResult.plotSummary || "").trim(),
        toneAnalysis: String(rawResult.toneAnalysis || "").trim(),
        characters,
        refinedCues,
        narrationSegments,
        fullRecapScript,
        modelUsed,
      });
    } catch (err) {
      console.error("Analyze-story error:", err);
      const formatted = parseFriendlyApiError(err);
      res.status(formatted.statusCode).json({ error: formatted.message });
    }
  });

  // Smart vision detection of original hardcoded subtitle position in rendered stage coordinates
  app.post("/api/drama/detect-subtitle-box", async (req, res) => {
    try {
      const rawFrames = Array.isArray(req.body?.frames) ? req.body.frames.slice(0, 4) : [];
      const contentBlocks: Array<
        | { type: "text"; text: string }
        | { type: "image"; mime_type: string; data: string }
      > = [];

      for (const frame of rawFrames) {
        const mimeType =
          typeof frame?.mimeType === "string" &&
          /^image\/(jpeg|jpg|png|webp)$/i.test(frame.mimeType)
            ? frame.mimeType === "image/jpg"
              ? "image/jpeg"
              : frame.mimeType
            : "image/jpeg";
        const base64 =
          typeof frame?.imageBase64 === "string"
            ? frame.imageBase64.replace(/^data:image\/[a-z+]+;base64,/i, "").trim()
            : "";
        if (base64.length > 64 && base64.length <= 4 * 1024 * 1024) {
          contentBlocks.push({
            type: "image",
            mime_type: mimeType,
            data: base64,
          });
        }
      }

      if (contentBlocks.length === 0) {
        return res.status(400).json({
          found: false,
          error: "មិនមានរូបភាព Frame សម្រាប់វិភាគទីតាំងអក្សរដើមទេ។",
        });
      }

      if (!getGeminiApiKey()) {
        return res.json({
          found: false,
          skipped: true,
          reason: "missing_key",
        });
      }

      const systemInstruction = `You locate the exact screen position of hardcoded dialogue SUBTITLES (typically Chinese, English, Thai, or Korean spoken dialogue text near the bottom/lower-middle of drama videos).
STRICT RULES:
1. Measure coordinates strictly as percentages (0 to 100) relative to the FULL provided image canvas (including any black or blurred letterbox/pillarbox bars!).
2. IGNORE channel logos, watermarks, corner UI badges, episode titles at the very top, or scrolling ads. Focus ONLY on the primary spoken dialogue subtitle line(s).
3. If multiple frames are provided, return the consensus bounding box that cleanly covers the spoken dialogue subtitles across frames (if some frames are 1-line and some are 2-line, expand heightPct slightly to cover both).
4. xPct and yPct are the CENTER of the subtitle bounding box (0..100).
5. widthPct and heightPct are the full WIDTH and HEIGHT of the subtitle bounding box (0..100).
6. If no dialogue subtitles appear in any frame, set found=false and confidence=0.
7. Write noteKm as one short natural Khmer sentence describing where the subtitles were found (or why not found).`;

      contentBlocks.push({
        type: "text",
        text: `Analyze these ${rawFrames.length} rendered video stage frame(s) and return the exact bounding box of the original hardcoded dialogue subtitles in percentage coordinates (0..100).`,
      });

      const subtitleBoxSchema = {
        type: "object",
        properties: {
          found: { type: "boolean" },
          xPct: { type: "number" },
          yPct: { type: "number" },
          widthPct: { type: "number" },
          heightPct: { type: "number" },
          lineCount: { type: "integer" },
          confidence: { type: "number" },
          noteKm: { type: "string" },
        },
        required: [
          "found",
          "xPct",
          "yPct",
          "widthPct",
          "heightPct",
          "lineCount",
          "confidence",
          "noteKm",
        ],
      };

      const candidateModels = ["gemini-3.5-flash-lite", "gemini-helium"] as const;
      let parsed: Record<string, unknown> | null = null;
      let modelUsed = "";
      let lastErr: unknown = null;

      for (const modelName of candidateModels) {
        try {
          const interaction = await getAi().interactions.create({
            model: modelName,
            input: contentBlocks,
            system_instruction: systemInstruction,
            generation_config: {
              thinking_level: "minimal",
            },
            response_format: {
              type: "text",
              mime_type: "application/json",
              schema: subtitleBoxSchema,
            },
            store: false,
          });
          const text = (interaction.output_text ?? "").trim();
          if (text) {
            parsed = parseJsonObjectResilient<Record<string, unknown>>(text);
            modelUsed = modelName;
            break;
          }
        } catch (err) {
          lastErr = err;
          continue;
        }
      }

      if (!parsed) {
        return res.json({
          found: false,
          skipped: true,
          reason:
            lastErr instanceof Error ? lastErr.message.slice(0, 140) : "ai_unavailable",
        });
      }

      const found = Boolean(parsed.found);
      const rawX = Number(parsed.xPct);
      const rawY = Number(parsed.yPct);
      const rawW = Number(parsed.widthPct);
      const rawH = Number(parsed.heightPct);
      const xPct = Number.isFinite(rawX) ? Math.min(92, Math.max(8, rawX)) : 50;
      const yPct = Number.isFinite(rawY) ? Math.min(94, Math.max(8, rawY)) : 84;
      const widthPct = Number.isFinite(rawW) ? Math.min(96, Math.max(16, rawW)) : 72;
      const heightPct = Number.isFinite(rawH) ? Math.min(34, Math.max(4, rawH)) : 9;
      const lineCount = Math.max(1, Math.min(3, Math.round(Number(parsed.lineCount) || 1)));
      const confidence = Number.isFinite(Number(parsed.confidence))
        ? Math.min(1, Math.max(0, Number(parsed.confidence)))
        : found
        ? 0.78
        : 0;

      return res.json({
        found,
        xPct: Math.abs(xPct - 50) <= 5 ? 50 : Number(xPct.toFixed(1)),
        yPct: Number(yPct.toFixed(1)),
        widthPct: Number(widthPct.toFixed(1)),
        heightPct: Number(heightPct.toFixed(1)),
        lineCount,
        confidence: Number(confidence.toFixed(2)),
        noteKm: String(parsed.noteKm || "").trim(),
        modelUsed,
      });
    } catch (err) {
      console.error("Detect-subtitle-box error:", err);
      return res.json({
        found: false,
        skipped: true,
        reason: err instanceof Error ? err.message.slice(0, 140) : "error",
      });
    }
  });

  // Compile schema_version 1.0 JSON into a cohesive compiled_prompt enforcing System Rules 1-3
  app.post("/api/prompt-assembler/compile", async (req, res) => {
    try {
      const rawSpec = req.body?.spec;
      if (!rawSpec || typeof rawSpec !== "object" || Array.isArray(rawSpec)) {
        return res.status(400).json({
          error: "សូមផ្ញើទិន្នន័យ spec JSON (schema_version 1.0) ឱ្យបានត្រឹមត្រូវ។",
        });
      }

      const normalized = normalizePromptAssemblerSpec(rawSpec);
      const ruleReport = evaluatePromptAssemblerRules(normalized);
      const offlineFallback = assembleCompiledPrompt(normalized);

      const outputSchema = {
        type: "object",
        properties: {
          compiled_prompt: {
            type: "string",
            description: "Single concise cinematic compiled_prompt paragraph following Rules 1-3.",
          },
          negative_prompt: {
            type: "string",
            description: "Refined concise negative_prompt without bloated buzzwords.",
          },
          notes_km: {
            type: "array",
            items: { type: "string" },
            description: "0 to 3 short Khmer notes explaining any adjustments made for Rules 1, 2, or 3.",
          },
        },
        required: ["compiled_prompt", "negative_prompt", "notes_km"],
      };

      const promptInput = JSON.stringify(
        {
          spec: {
            ...normalized,
            compiled_prompt: undefined,
          },
          precheck_warnings: ruleReport.checks
            .filter((c) => c.status !== "pass")
            .map((c) => `${c.labelEn}: ${c.messageKm}`),
        },
        null,
        2
      );

      let parsed: Record<string, unknown> | null = null;
      let usedModel = "";
      let lastErr: unknown = null;

      try {
        const interaction = await getAi().interactions.create({
          model: "gemini-helium",
          input: `Assemble a single cinematic compiled_prompt from this JSON scene spec:\n${promptInput}`,
          system_instruction: PROMPT_ASSEMBLER_SYSTEM_RULE,
          generation_config: {
            thinking_level: "minimal",
          },
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: outputSchema,
          },
          store: false,
        });
        const text = (interaction.output_text ?? "").trim();
        if (text) {
          parsed = parseJsonObjectResilient<Record<string, unknown>>(text);
          usedModel = "gemini-helium";
        }
      } catch (err) {
        lastErr = err;
      }

      if (!parsed || typeof parsed.compiled_prompt !== "string" || !parsed.compiled_prompt.trim()) {
        return res.status(502).json({
          error:
            lastErr instanceof Error
              ? `មិនអាចភ្ជាប់ Gemini ដើម្បីផ្គុំ Prompt បានទេ: ${lastErr.message.slice(0, 140)}`
              : "មិនអាចទទួល compiled_prompt ពី Gemini បានទេ",
          fallback: offlineFallback,
        });
      }

      const compiledPrompt = parsed.compiled_prompt.trim().slice(0, 1600);
      const negativePrompt =
        typeof parsed.negative_prompt === "string" && parsed.negative_prompt.trim()
          ? parsed.negative_prompt.trim().slice(0, 500)
          : normalized.negative_prompt;
      const notesKm = Array.isArray(parsed.notes_km)
        ? parsed.notes_km
            .map((n) => (typeof n === "string" ? n.trim().slice(0, 220) : ""))
            .filter(Boolean)
            .slice(0, 4)
        : [];

      const assembledSpec = {
        ...normalized,
        negative_prompt: negativePrompt,
        compiled_prompt: compiledPrompt,
      };

      return res.json({
        compiled_prompt: compiledPrompt,
        negative_prompt: negativePrompt,
        notes_km: notesKm,
        ruleReport,
        assembledSpec,
        usedModel,
        source: "gemini",
      });
    } catch (err) {
      console.error("Prompt assembler compile error:", err);
      return res.status(500).json({
        error: err instanceof Error ? err.message.slice(0, 160) : "Server error",
      });
    }
  });

  const formatStoryAiError = (
    err: unknown
  ): { status: number; message: string; code?: string } => {
    const rawMsg = err instanceof Error ? err.message : String(err ?? "");
    if (isMissingGeminiKeyError(err)) {
      return { status: 503, message: MISSING_GEMINI_KEY_ERROR, code: "MISSING_API_KEY" };
    }
    if (isProjectTierUnavailableError(err)) {
      markAllGeminiModelsUnavailable();
      return {
        status: 403,
        code: "PROJECT_BILLING_REQUIRED",
        message:
          "គម្រោង Gemini API នេះមិនមានកញ្ចប់ឥតគិតថ្លៃ (Free Tier) ទេ។ សូមបើក Billing ឬប្ដូរ API Key ដែលមានសិទ្ធិប្រើប្រាស់ក្នុង Settings > Secrets។",
      };
    }
    if (isAuthKeyError(err)) {
      return {
        status: 403,
        code: "AUTH_ERROR",
        message:
          "API Key មិនត្រឹមត្រូវ ឬគ្មានសិទ្ធិប្រើ Gemini ទេ។ សូមពិនិត្យ GEMINI_API_KEY ក្នុង Settings > Secrets។",
      };
    }
    if (isQuotaOrUnavailableError(err) || /429|RESOURCE_EXHAUSTED/i.test(rawMsg)) {
      return {
        status: 429,
        code: "QUOTA_EXCEEDED",
        message:
          "Gemini API បានឈានដល់កម្រិតកំណត់ (Quota Limit)។ សូមរង់ចាំបន្តិច ឬពិនិត្យ API Key ក្នុង Settings > Secrets។",
      };
    }
    return {
      status: 502,
      message: `មិនអាចភ្ជាប់ Gemini ដើម្បីបង្កើតសាច់រឿងបានទេ: ${rawMsg.slice(0, 140)}`,
    };
  };

  app.post("/api/story3d/generate-title", async (req, res) => {
    try {
      if (!getGeminiApiKey()) {
        return res.status(503).json({
          error: MISSING_GEMINI_KEY_ERROR,
          code: "MISSING_API_KEY",
        });
      }
      if (areAllGeminiStudioModelsCoolingDown()) {
        return res.status(403).json({
          error:
            "គម្រោង Gemini API នេះមិនមានកញ្ចប់ឥតគិតថ្លៃ (Free Tier) ទេ។ សូមបើក Billing ឬប្ដូរ API Key ដែលមានសិទ្ធិប្រើប្រាស់ក្នុង Settings > Secrets។",
          code: "PROJECT_BILLING_REQUIRED",
        });
      }

      const startedAt = Date.now();
      const rawGenre = typeof req.body?.genre === "string" ? req.body.genre : "village";
      const rawTone = typeof req.body?.tone === "string" ? req.body.tone : "warm";
      const settingHint =
        typeof req.body?.settingHint === "string"
          ? req.body.settingHint.trim().slice(0, 120)
          : "";

      const genreObj =
        AI_STORY_GENRES.find((g) => g.id === (rawGenre as AiStoryGenre)) ?? AI_STORY_GENRES[0];
      const toneObj =
        AI_STORY_TONES.find((t) => t.id === (rawTone as AiStoryTone)) ?? AI_STORY_TONES[0];

      const titleSchema = {
        type: "object",
        properties: {
          titles: {
            type: "array",
            items: { type: "string" },
          },
        },
        required: ["titles"],
      };

      const systemInstruction =
        "Cambodian short-story writer. Return exactly 4 vivid, natural Khmer titles for a 3D animated short drama. Pure Khmer strings only; no markdown, numbering, quotes, or English.";

      const userPrompt = [
        `Genre: ${genreObj.labelKm} (${genreObj.hintEn})`,
        `Tone: ${toneObj.labelKm} (${toneObj.hintEn})`,
        settingHint ? `Setting: ${settingHint}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      const interaction = await getAi().interactions.create({
        model: "gemini-3.5-flash-lite",
        input: userPrompt,
        system_instruction: systemInstruction,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: titleSchema,
        },
        store: false,
      });

      const text = (interaction.output_text ?? "").trim();
      const parsed = text ? parseJsonObjectResilient<Record<string, unknown>>(text) : null;
      const titles = Array.isArray(parsed?.titles)
        ? parsed.titles
            .map((t) => (typeof t === "string" ? cleanHeaderText(t) : ""))
            .filter(Boolean)
            .slice(0, 4)
        : [];

      if (titles.length === 0) {
        return res.status(502).json({
          error: "Gemini មិនបានត្រឡប់ចំណងជើងមកវិញទេ សូមសាកល្បងម្ដងទៀត។",
        });
      }

      return res.json({
        titles,
        modelUsed: "gemini-3.5-flash-lite",
        elapsedMs: Date.now() - startedAt,
      });
    } catch (err) {
      const formatted = formatStoryAiError(err);
      if (isProjectTierUnavailableError(err)) {
        console.warn(
          "AI story title paused: Gemini project requires billing-enabled API key (403)."
        );
      } else {
        console.error("AI story title error:", err);
      }
      return res.status(formatted.status).json({
        error: formatted.message,
        ...(formatted.code ? { code: formatted.code } : {}),
      });
    }
  });

  const SOCIAL_DIALOGUE_ALLOWED_EMOTIONS = new Set<string>([
    "joy_happy",
    "calm_peaceful",
    "excited",
    "playful_amused",
    "loving_affectionate",
    "sympathetic_compassionate",
    "reassuring_soothing",
    "patient",
    "confident",
    "grateful",
    "curious",
    "nostalgic",
    "shy_bashful",
    "surprised",
    "hopeful",
    "sad",
    "angry",
    "tired",
    "exhausted_tired",
    "debating_pushback",
    "affirming_agreeing",
  ]);

  const cleanDialogueSnippet = (raw: unknown, maxLen: number): string =>
    typeof raw === "string"
      ? raw
          .replace(/[\u0000-\u001F\u007F]/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, maxLen)
      : "";

  const cleanGeneratedKhmerLine = (raw: unknown): string => {
    if (typeof raw !== "string") return "";
    return raw
      .replace(/```[\s\S]*?```/g, "")
      .replace(/^["'«»“”\-\*\d\.\)\s]+/u, "")
      .replace(/["'«»“”]+$/u, "")
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 140);
  };

  // Words that can occasionally cause false-positive input-filter rejections
  // when combined with character age descriptors in automated village chats.
  const SENSITIVE_FILTER_TERMS_RE =
    /ដាច់ខ្យល់|ឈប់ភ្លាម|កុំមកជិត|ទឹកភ្នែក|ឈឺចិត្ត|ថ្ពាល់|អោប|ឱប|លើកពរ|ដេកលក់|ចូលដេក|គេង|យំ|ខឹង|សម្លាប់|ស្លាប់|ឈាម|អាក្រាត|ស្រាត/u;

  const isProhibitedContentError = (err: unknown): boolean => {
    const raw =
      err instanceof Error
        ? `${err.message} ${JSON.stringify((err as { body?: unknown }).body ?? "")}`
        : String(err ?? "");
    return /prohibited_content|input blocked|sensitive words|blocked by safety|policy violation/i.test(
      raw
    );
  };

  const toSafeRoleLabel = (ageKm: string, archetypeKm: string): string => {
    const combined = `${ageKm} ${archetypeKm}`;
    if (/៨ខែ|៨\s*ខែ|ទារក|ទារិកា|baby|infant/iu.test(combined)) {
      return "infant baby (8 months, cute short Khmer babble like អាអ៊ូ, ម៉ាក់, ប៉ា, ហិហិ)";
    }
    if (/៥\s*ឆ្នាំ|៥ឆ្នាំ|កុមារ|ក្មេង|boy|girl|kid/iu.test(combined)) {
      return "young child (5 years, cute polite Khmer using កូន/អូន toward elders and បង/មិត្ត toward peers)";
    }
    if (/១៤\s*ឆ្នាំ|១៤ឆ្នាំ|យុវសិស្ស|teen/iu.test(combined)) {
      return "teenager (14 years, lively polite student Khmer using អូន/ខ្ញុំ toward adults/elders and មិត្ត toward peers)";
    }
    if (/២២|២៣|យុវជន|យុវតី|young/iu.test(combined)) {
      return "young adult (22-23 years, warm respectful Khmer using ខ្ញុំ/ប្អូន/បង appropriately)";
    }
    if (/៥៤|វ័យកណ្ដាល|វ័យកណ្តាល|mid/iu.test(combined)) {
      return "middle-aged adult (54 years, caring mature Khmer using ពូ/មីង/អ៊ំ/ខ្ញុំ toward younger and លោកតា/លោកយាយ toward elders)";
    }
    if (/៦៨|៦៩|៨៣|លោកតា|លោកយាយ|យាយ|តា|senior|elder|grand/iu.test(combined)) {
      return "kind wise village elder (68-83 years, gentle warm Khmer using តា/យាយ to address younger people as ចៅ)";
    }
    return "adult village neighbor (38 years, friendly natural Khmer using ខ្ញុំ/បង/អូន/ពូ/មីង appropriately by age)";
  };

  const toSafeToneLabel = (rawEmotion: string): string => {
    switch (rawEmotion) {
      case "joy_happy":
      case "excited":
      case "playful_amused":
      case "loving_affectionate":
      case "affirming_agreeing":
        return "warm and cheerful";
      case "sad":
      case "sympathetic_compassionate":
      case "reassuring_soothing":
        return "gentle and encouraging";
      case "angry":
      case "debating_pushback":
        return "calm and polite";
      case "tired":
      case "exhausted_tired":
        return "relaxed and restful";
      case "curious":
      case "surprised":
        return "curious and lively";
      case "nostalgic":
      case "grateful":
      case "hopeful":
      case "patient":
      case "calm_peaceful":
      case "confident":
      case "shy_bashful":
        return "calm and friendly";
      default:
        return "friendly";
    }
  };

  app.post("/api/story3d/social-dialogue", async (req, res) => {
    try {
      if (!getGeminiApiKey()) {
        return res.status(503).json({
          error: MISSING_GEMINI_KEY_ERROR,
          code: "MISSING_API_KEY",
        });
      }
      if (areAllGeminiStudioModelsCoolingDown()) {
        return res.status(403).json({
          error:
            "គម្រោង Gemini API នេះមិនមានកញ្ចប់ឥតគិតថ្លៃ (Free Tier) ទេ ឬកំពុងសម្រាកបណ្ដោះអាសន្ន។ សូមពិនិត្យ API Key ក្នុង Settings > Secrets។",
          code: "PROJECT_BILLING_REQUIRED",
        });
      }

      const modeRaw = req.body?.mode === "solo_pack" ? "solo_pack" : "reply";
      const speakerLabelKm = cleanDialogueSnippet(req.body?.speakerLabelKm, 80);
      const speakerArchetypeKm = cleanDialogueSnippet(req.body?.speakerArchetypeKm, 120);
      const speakerAgeKm = cleanDialogueSnippet(req.body?.speakerAgeKm, 32);
      const partnerLabelKm = cleanDialogueSnippet(req.body?.partnerLabelKm, 80);
      const partnerArchetypeKm = cleanDialogueSnippet(req.body?.partnerArchetypeKm, 120);
      const partnerAgeKm = cleanDialogueSnippet(req.body?.partnerAgeKm, 32);
      const partnerLineKm = cleanDialogueSnippet(req.body?.partnerLineKm, 200);
      const partnerEmotion = cleanDialogueSnippet(req.body?.partnerEmotion, 40);
      const sceneContextKm = cleanDialogueSnippet(req.body?.sceneContextKm, 140);
      const nearbyObjectsKm = Array.isArray(req.body?.nearbyObjectsKm)
        ? req.body.nearbyObjectsKm
            .map((v: unknown) => cleanDialogueSnippet(v, 220))
            .filter(Boolean)
            .slice(0, 6)
        : [];
      const recentLines = Array.isArray(req.body?.recentLines)
        ? req.body.recentLines
            .map((v: unknown) => cleanDialogueSnippet(v, 140))
            .filter((s: string) => s.length > 0 && !SENSITIVE_FILTER_TERMS_RE.test(s))
            .slice(-20)
        : [];
      const isQuestion = Boolean(req.body?.isQuestion);
      const addressByName = Boolean(req.body?.addressByName);
      const speakerGenderRaw = req.body?.speakerGender === "female" ? "female" : "male";
      const rawStoryMemoryKm = cleanDialogueSnippet(req.body?.storyMemoryKm, 260);
      const storyMemoryKm =
        rawStoryMemoryKm && !SENSITIVE_FILTER_TERMS_RE.test(rawStoryMemoryKm)
          ? rawStoryMemoryKm
          : "";
      const activeTopicRaw =
        typeof req.body?.activeTopic === "string" && /^[a-z0-9_]{2,48}$/.test(req.body.activeTopic)
          ? req.body.activeTopic
          : "";
      const lastIntentRaw =
        typeof req.body?.lastIntent === "string" && /^[a-z0-9_]{2,32}$/.test(req.body.lastIntent)
          ? req.body.lastIntent
          : "";
      const speakerRoleRaw =
        typeof req.body?.speakerRole === "string" && /^[a-z_]{2,24}$/.test(req.body.speakerRole)
          ? req.body.speakerRole
          : "";
      const encounterCountRaw =
        typeof req.body?.encounterCount === "number" && Number.isFinite(req.body.encounterCount)
          ? Math.max(1, Math.min(999, Math.floor(req.body.encounterCount)))
          : 1;
      const conversationHistory: Array<{
        role: "me" | "partner";
        textKm: string;
        turnRole?: string;
        intent?: string;
      }> = Array.isArray(req.body?.conversationHistory)
        ? req.body.conversationHistory
            .slice(-10)
            .map(
              (
                turn: unknown
              ): {
                role: "me" | "partner";
                textKm: string;
                turnRole?: string;
                intent?: string;
              } | null => {
                const t = turn as {
                  role?: unknown;
                  textKm?: unknown;
                  turnRole?: unknown;
                  intent?: unknown;
                };
                const clean = cleanDialogueSnippet(t?.textKm, 160);
                if (!clean || SENSITIVE_FILTER_TERMS_RE.test(clean)) return null;
                const turnRole =
                  typeof t?.turnRole === "string" && /^[a-z_]{2,24}$/.test(t.turnRole)
                    ? t.turnRole
                    : undefined;
                const intent =
                  typeof t?.intent === "string" && /^[a-z0-9_]{2,32}$/.test(t.intent)
                    ? t.intent
                    : undefined;
                return {
                  role: t?.role === "me" ? "me" : "partner",
                  textKm: clean,
                  ...(turnRole ? { turnRole } : {}),
                  ...(intent ? { intent } : {}),
                };
              }
            )
            .filter(
              (
                x: {
                  role: "me" | "partner";
                  textKm: string;
                  turnRole?: string;
                  intent?: string;
                } | null
              ): x is {
                role: "me" | "partner";
                textKm: string;
                turnRole?: string;
                intent?: string;
              } => Boolean(x)
            )
        : [];

      const isMascotInfant = /៨ខែ|៨\s*ខែ|ទារក|ទារិកា/u.test(`${speakerAgeKm} ${speakerArchetypeKm}`);
      const safeSpeakerRole = toSafeRoleLabel(speakerAgeKm, speakerArchetypeKm);
      const safePartnerRole = toSafeRoleLabel(partnerAgeKm, partnerArchetypeKm);
      const safeTone = toSafeToneLabel(partnerEmotion);
      const startedAt = Date.now();

      const invokeDialogueModel = async (
        model: "gemini-helium" | "gemini-3.5-flash-lite",
        systemInstruction: string,
        userPrompt: string,
        schema: Record<string, unknown>
      ) => {
        const interaction = await getAi().interactions.create({
          model,
          input: userPrompt,
          system_instruction: systemInstruction,
          generation_config: {
            thinking_level: "minimal",
          },
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema,
          },
          store: false,
        });
        return (interaction.output_text ?? "").trim();
      };

      if (modeRaw === "solo_pack") {
        const soloSchema = {
          type: "object",
          properties: {
            lines: {
              type: "array",
              items: { type: "string" },
            },
          },
          required: ["lines"],
        };
        const systemInstruction = isMascotInfant
          ? "Write 6 cute, playful, wholesome spoken Khmer short lines for an 8-month-old baby mascot (simple happy sounds like អាអ៊ូ, ហិហិ, ម៉ាក់, ប៉ា, មើលផ្កា). Pure Khmer only. Never say character names. No English, no markdown."
          : "Write 6 fresh, wholesome, everyday spoken Khmer monologue lines tailored strictly to the speaker's age stage. 5 to 16 Khmer words each. NEVER say the character's name or catalog label; use natural age-appropriate Khmer words, self-pronouns, and tone. Pure Khmer only, family-friendly, varied, and do not mention unlisted objects. No English, no markdown, no numbering.";

        const userPrompt = [
          speakerAgeKm ? `Speaker age: ${speakerAgeKm}` : "",
          `Speaker age stage & tone: ${safeSpeakerRole}`,
          sceneContextKm ? `Village scene: ${sceneContextKm}` : "Village scene: peaceful sunny park",
          nearbyObjectsKm.length > 0
            ? `Nearby verified objects (with what/how/when to use):\n- ${nearbyObjectsKm.join("\n- ")}`
            : "",
          recentLines.length > 0 ? `Avoid repeating:\n- ${recentLines.join("\n- ")}` : "",
          "Generate 6 distinct, cheerful Khmer lines speaking purely in character for this age (do not mention character names).",
        ]
          .filter(Boolean)
          .join("\n");

        let modelUsed: "gemini-helium" | "gemini-3.5-flash-lite" = "gemini-helium";
        let rawText = "";
        try {
          rawText = await invokeDialogueModel(modelUsed, systemInstruction, userPrompt, soloSchema);
        } catch (primaryErr) {
          if (isAuthKeyError(primaryErr) || isProjectTierUnavailableError(primaryErr)) {
            throw primaryErr;
          }
          if (isProhibitedContentError(primaryErr)) {
            const safeFallbackPrompt =
              "Generate 6 wholesome, peaceful spoken Khmer sentences about walking in a sunny Cambodian village park, enjoying cool breeze, green trees, and friendly neighbors.";
            rawText = await invokeDialogueModel(
              modelUsed,
              "Return 6 short family-friendly spoken Khmer lines as JSON.",
              safeFallbackPrompt,
              soloSchema
            );
          } else {
            modelUsed = "gemini-3.5-flash-lite";
            rawText = await invokeDialogueModel(modelUsed, systemInstruction, userPrompt, soloSchema);
          }
        }

        const parsed = rawText ? parseJsonObjectResilient<Record<string, unknown>>(rawText) : null;
        const lines = Array.isArray(parsed?.lines)
          ? parsed.lines
              .map((l) => cleanGeneratedKhmerLine(l))
              .filter((l) => l.length >= 2 && /[\u1780-\u17FF]/u.test(l))
              .slice(0, 6)
          : [];

        if (lines.length === 0) {
          return res.status(502).json({
            error: "Gemini មិនបានត្រឡប់ឃ្លាសន្ទនាខ្មែរមកវិញទេ។",
          });
        }

        return res.json({
          mode: "solo_pack",
          lines,
          modelUsed,
          elapsedMs: Date.now() - startedAt,
        });
      }

      if (!partnerLineKm) {
        return res.status(400).json({ error: "Missing partnerLineKm for reply mode." });
      }

      const replySchema = {
        type: "object",
        properties: {
          textKm: { type: "string" },
          emotion: { type: "string" },
        },
        required: ["textKm", "emotion"],
      };

      const allowPartnerName = addressByName && Boolean(partnerLabelKm) && !isMascotInfant;
      const systemInstruction = isMascotInfant
        ? "Write 1 wholesome, playful Khmer short reaction for an 8-month-old baby mascot (2 to 5 simple Khmer words like អាអ៊ូ, ម៉ាក់ៗ, ប៉ាៗ, ហិហិ). Never say character names. Pure Khmer only, G-rated. Pick emotion from: joy_happy, curious, surprised, playful_amused."
        : [
            "Write 1 natural, wholesome, family-friendly spoken Khmer reply for an animated village story character responding to a neighbor.",
            "CRITICAL — ASKER/RESPONDER MEMORY & COHERENCE: Remember everything in storyMemoryKm and conversationHistory so every sentence flows seamlessly from the previous line like a real connected story. Stay on the active topic for several turns unless naturally resolved; NEVER randomly jump to an unrelated topic.",
            "If the listener asked a question (yes/no, choice 'ឬ', what/where/when/why/how), DIRECTLY ANSWER that exact question FIRST with a concrete, sensible Khmer answer — NEVER dodge, ignore, or give a generic reply. Match intent strictly (agree vs disagree, go vs stay/not-go, apologize vs forgive vs not-forgive, resolve vs refuse).",
            "After reacting or answering meaningfully, smoothly continue the same thread with a fresh detail or a light follow-up question when natural to keep the conversation alive.",
            "Always invent BRAND-NEW, creative Khmer phrasing — NEVER repeat or closely paraphrase any line in recentLines or conversation history.",
            "Keep it concise and conversational (1 to 2 short sentences, 8 to 24 Khmer words).",
            allowPartnerName
              ? `You may naturally address the listener by their clean Khmer name "${partnerLabelKm}" (never include English or parentheses) together with natural Khmer pronouns, honorifics, and polite particle (${speakerGenderRaw === "female" ? "ចាស for female" : "បាទ for male"}) matched to the speaker's exact age & gender and relationship across all 8 life stages. When natural for the mood or region, add subtle Khmer spoken particles such as ហ្នឹងហើយ, តើ, ណា៎, or អ្ហាះ.`
              : `NEVER say either character's name or catalog label. Speak strictly using natural Khmer pronouns, honorifics, and polite particle (${speakerGenderRaw === "female" ? "ចាស for female" : "បាទ for male"}) matched to the speaker's exact age & gender and their relationship to the listener across all 8 life stages (8m infant babble like អ៊ែ... អ៊ឺ? / អ៊ឺ... ម៉ាំ! / ហ៊ឹ... ហ៊ឹ!, 3-6y child កូន/ម៉ាក់, 9-11y primary & 15-17y teen ឯង/ខ្ញុំ, 20-25y young adult បង/ឯង/ខ្ញុំ, 35-50y middle-aged បង/អូន/យើង, 60-70y senior លោកបង/បង/អូន/ខ្ញុំ, 83y elder spouse តាវា/យាយវា or elder-to-grandchild តា/យាយ -> ចៅ). When natural for the mood or region, add subtle Khmer spoken particles such as ហ្នឹងហើយ, តើ, ណា៎, or អ្ហាះ.`,
            "Pure Khmer only; no English, no emojis, no quotes, no markdown.",
            "Do not invent props or vehicles unless mentioned.",
            "Pick emotion strictly from: joy_happy, calm_peaceful, excited, playful_amused, sympathetic_compassionate, reassuring_soothing, patient, confident, grateful, curious, nostalgic, surprised, hopeful, affirming_agreeing.",
          ].join("\n");

      const safePartnerLine = SENSITIVE_FILTER_TERMS_RE.test(partnerLineKm)
        ? ""
        : partnerLineKm;

      const userPrompt = [
        speakerAgeKm ? `Speaker age: ${speakerAgeKm}` : "",
        `Speaker gender: ${speakerGenderRaw} (use ${speakerGenderRaw === "female" ? "ចាស" : "បាទ"} if adding polite particle)`,
        `Speaker age stage & tone: ${safeSpeakerRole}`,
        partnerAgeKm ? `Listener age: ${partnerAgeKm}` : "",
        `Listener age stage & tone: ${safePartnerRole}`,
        speakerRoleRaw ? `Your turn role: ${speakerRoleRaw}` : "",
        encounterCountRaw > 1 ? `Encounter count with this listener: ${encounterCountRaw} (returning friends/neighbors)` : "",
        activeTopicRaw ? `Active story topic: ${activeTopicRaw}` : "",
        lastIntentRaw ? `Listener's last intent: ${lastIntentRaw}` : "",
        storyMemoryKm ? `Story memory so far: ${storyMemoryKm}` : "",
        `Conversation tone: ${safeTone}`,
        conversationHistory.length > 0
          ? `Recent conversation (oldest -> newest):\n${conversationHistory
              .map((h) => {
                const who = h.role === "me" ? "You" : "Listener";
                const tag = [h.turnRole, h.intent].filter(Boolean).join("/");
                return `${who}${tag ? ` [${tag}]` : ""}: ${h.textKm}`;
              })
              .join("\n")}`
          : "",
        safePartnerLine
          ? `Listener just said${isQuestion ? " (QUESTION — answer directly and specifically!)" : ""}: ${safePartnerLine}`
          : "Listener greeted warmly and shared how they feel today.",
        sceneContextKm ? `Village scene: ${sceneContextKm}` : "",
        nearbyObjectsKm.length > 0
          ? `Nearby verified objects (with what/how/when to use):\n- ${nearbyObjectsKm.join("\n- ")}`
          : "",
        recentLines.length > 0
          ? `Already spoken — DO NOT repeat or paraphrase:\n- ${recentLines.join("\n- ")}`
          : "",
        allowPartnerName
          ? `Listener name: ${partnerLabelKm}`
          : "",
        isQuestion
          ? allowPartnerName
            ? `Directly answer the listener's question in natural, age- and gender-appropriate Khmer while keeping story continuity with the previous lines, and feel free to address them naturally as ${partnerLabelKm}, then add a fresh connected thought or follow-up question.`
            : "Directly answer the listener's question in natural, age- and gender-appropriate Khmer while keeping story continuity with the previous lines, then add a fresh connected thought or follow-up question (do NOT mention any character names)."
          : allowPartnerName
            ? `Respond meaningfully so your line connects directly to the previous line and story memory in natural, age- and gender-appropriate Khmer, addressing the listener naturally as ${partnerLabelKm} when fitting.`
            : "Respond meaningfully so your line connects directly to the previous line and story memory in natural, age- and gender-appropriate Khmer (do NOT mention any character names).",
      ]
        .filter(Boolean)
        .join("\n");

      let modelUsed: "gemini-helium" | "gemini-3.5-flash-lite" = "gemini-helium";
      let rawText = "";
      try {
        rawText = await invokeDialogueModel(modelUsed, systemInstruction, userPrompt, replySchema);
      } catch (primaryErr) {
        if (isAuthKeyError(primaryErr) || isProjectTierUnavailableError(primaryErr)) {
          throw primaryErr;
        }
        if (isProhibitedContentError(primaryErr)) {
          const safeFallbackPrompt =
            `Write 1 friendly, wholesome spoken Khmer reply (6 to 16 Khmer words) for a peaceful village scene (${sceneContextKm || "Cambodian village park"}) in a ${safeTone} tone, continuing a warm conversation about the weather, trees, or daily walk.`;
          rawText = await invokeDialogueModel(
            modelUsed,
            "Return 1 polite, G-rated spoken Khmer line and emotion as JSON.",
            safeFallbackPrompt,
            replySchema
          );
        } else {
          modelUsed = "gemini-3.5-flash-lite";
          rawText = await invokeDialogueModel(modelUsed, systemInstruction, userPrompt, replySchema);
        }
      }

      const parsed = rawText ? parseJsonObjectResilient<Record<string, unknown>>(rawText) : null;
      const textKm = cleanGeneratedKhmerLine(parsed?.textKm);
      const rawEmotion = cleanDialogueSnippet(parsed?.emotion, 40);
      const replyEmotion = SOCIAL_DIALOGUE_ALLOWED_EMOTIONS.has(rawEmotion)
        ? rawEmotion
        : "joy_happy";

      if (!textKm || !/[\u1780-\u17FF]/u.test(textKm)) {
        return res.status(502).json({
          error: "Gemini មិនបានត្រឡប់ពាក្យសន្ទនាខ្មែរមកវិញទេ។",
        });
      }

      return res.json({
        mode: "reply",
        textKm,
        replyEmotion,
        modelUsed,
        elapsedMs: Date.now() - startedAt,
      });
    } catch (err) {
      if (isProhibitedContentError(err)) {
        console.warn("AI social dialogue skipped due to content filter.");
        return res.status(422).json({
          error: "ឃ្លានេះមិនអាចផ្ញើទៅ AI បានទេ។",
          code: "CONTENT_BLOCKED",
        });
      }
      const formatted = formatStoryAiError(err);
      if (isProjectTierUnavailableError(err)) {
        console.warn(
          "AI social dialogue paused: Gemini project requires billing-enabled API key (403)."
        );
      } else {
        console.error("AI social dialogue error:", err);
      }
      return res.status(formatted.status).json({
        error: formatted.message,
        ...(formatted.code ? { code: formatted.code } : {}),
      });
    }
  });

  const STORY_SCRIPT_SCHEMA = {
    type: "object",
    properties: {
      titleKm: { type: "string" },
      summaryKm: { type: "string" },
      characters: {
        type: "array",
        items: {
          type: "object",
          properties: {
            nameKm: { type: "string" },
            age: { type: "integer" },
            roleKm: { type: "string" },
          },
          required: ["nameKm", "age", "roleKm"],
        },
      },
      scenes: {
        type: "array",
        items: {
          type: "object",
          properties: {
            sceneTitleKm: { type: "string" },
            timeOfDayKm: { type: "string" },
            stageDirectionKm: { type: "string" },
            dialogues: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  speakerKm: { type: "string" },
                  lineKm: { type: "string" },
                },
                required: ["speakerKm", "lineKm"],
              },
            },
          },
          required: ["sceneTitleKm", "timeOfDayKm", "stageDirectionKm", "dialogues"],
        },
      },
    },
    required: ["titleKm", "summaryKm", "characters", "scenes"],
  };

  const buildStoryScriptParams = (body: Record<string, unknown> | undefined) => {
    const mode: "from_title" | "auto_title" =
      body?.mode === "auto_title" ? "auto_title" : "from_title";
    const titleInput =
      typeof body?.titleKm === "string" ? body.titleKm.trim().slice(0, 200) : "";
    const rawGenre = typeof body?.genre === "string" ? body.genre : "village";
    const rawTone = typeof body?.tone === "string" ? body.tone : "warm";
    const genreObj =
      AI_STORY_GENRES.find((g) => g.id === (rawGenre as AiStoryGenre)) ?? AI_STORY_GENRES[0];
    const toneObj =
      AI_STORY_TONES.find((t) => t.id === (rawTone as AiStoryTone)) ?? AI_STORY_TONES[0];

    const characterCount = Math.min(4, Math.max(2, Math.round(Number(body?.characterCount) || 3)));
    const sceneCount = Math.min(5, Math.max(2, Math.round(Number(body?.sceneCount) || 3)));
    const turnsPerScene = Math.min(4, Math.max(2, Math.round(Number(body?.turnsPerScene) || 3)));
    const settingHint =
      typeof body?.settingHint === "string" ? body.settingHint.trim().slice(0, 120) : "";
    const speedOpt = resolveAiStorySpeedOption(body?.speed);

    const systemInstruction = [
      "Expert Cambodian screenplay writer for 3D animated short dramas with TTS.",
      "Rules:",
      "- Write ALL fields in crisp, natural, idiomatic Khmer.",
      "- Emit titleKm, summaryKm, characters first, then scenes in order.",
      "- speakerKm must match a character nameKm verbatim.",
      "- lineKm MUST be PURE SPOKEN KHMER ONLY: NO *, #, (), [], «», quotes, colons (:, ៖, ：), or stage directions.",
      "- Each lineKm: 1-2 natural punchy sentences responding directly to the prior speaker.",
      "- stageDirectionKm: brief visual cue naming EXACTLY which characters appear in that scene.",
      "- summaryKm: 1 concise Khmer sentence.",
      "- Keep titleInput verbatim if provided; otherwise invent a memorable Khmer title.",
    ].join("\n");

    const userPrompt = [
      mode === "from_title" ? `Title: ${titleInput}` : "Invent an original Khmer title.",
      `Genre: ${genreObj.labelKm} (${genreObj.hintEn}) | Tone: ${toneObj.labelKm} (${toneObj.hintEn})`,
      `Characters: ${characterCount} | Scenes: ${sceneCount} | Turns/scene: ${turnsPerScene}`,
      settingHint ? `Setting: ${settingHint}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    return {
      mode,
      titleInput,
      characterCount,
      speedOpt,
      systemInstruction,
      userPrompt,
    };
  };

  app.post("/api/story3d/generate-script", async (req, res) => {
    try {
      if (!getGeminiApiKey()) {
        return res.status(503).json({
          error: MISSING_GEMINI_KEY_ERROR,
          code: "MISSING_API_KEY",
        });
      }
      if (areAllGeminiStudioModelsCoolingDown()) {
        return res.status(403).json({
          error:
            "គម្រោង Gemini API នេះមិនមានកញ្ចប់ឥតគិតថ្លៃ (Free Tier) ទេ។ សូមបើក Billing ឬប្ដូរ API Key ដែលមានសិទ្ធិប្រើប្រាស់ក្នុង Settings > Secrets។",
          code: "PROJECT_BILLING_REQUIRED",
        });
      }

      const startedAt = Date.now();
      const params = buildStoryScriptParams(req.body as Record<string, unknown> | undefined);
      if (params.mode === "from_title" && !params.titleInput) {
        return res.status(400).json({
          error: "សូមបញ្ចូលចំណងជើងរឿងជាមុនសិន ឬជ្រើស «AI បង្កើតស្វ័យប្រវត្តិ»។",
        });
      }

      const interaction = await getAi().interactions.create({
        model: params.speedOpt.model,
        input: params.userPrompt,
        system_instruction: params.systemInstruction,
        ...(params.speedOpt.thinkingLevel
          ? { generation_config: { thinking_level: params.speedOpt.thinkingLevel } }
          : {}),
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: STORY_SCRIPT_SCHEMA,
        },
        store: false,
      });

      const text = (interaction.output_text ?? "").trim();
      const parsed = text ? parseJsonObjectResilient<Record<string, unknown>>(text) : null;
      const story = normalizeAiGeneratedStory(parsed, params.characterCount);

      if (!story) {
        return res.status(502).json({
          error: "ទម្រង់សាច់រឿងដែល Gemini បង្កើតមិនទាន់ពេញលេញ សូមសាកល្បងម្ដងទៀត។",
        });
      }

      if (params.mode === "from_title" && params.titleInput) {
        story.titleKm = cleanHeaderText(params.titleInput) || story.titleKm;
      }

      const markdown = formatGeneratedStoryAsMarkdown(story);
      return res.json({
        story,
        markdown,
        modelUsed: params.speedOpt.model,
        speed: params.speedOpt.id,
        elapsedMs: Date.now() - startedAt,
      });
    } catch (err) {
      const formatted = formatStoryAiError(err);
      if (isProjectTierUnavailableError(err)) {
        console.warn(
          "AI story script paused: Gemini project requires billing-enabled API key (403)."
        );
      } else {
        console.error("AI story script error:", err);
      }
      return res.status(formatted.status).json({
        error: formatted.message,
        ...(formatted.code ? { code: formatted.code } : {}),
      });
    }
  });

  app.post("/api/story3d/generate-script-stream", async (req, res) => {
    if (!getGeminiApiKey()) {
      return res.status(503).json({
        error: MISSING_GEMINI_KEY_ERROR,
        code: "MISSING_API_KEY",
      });
    }
    if (areAllGeminiStudioModelsCoolingDown()) {
      return res.status(403).json({
        error:
          "គម្រោង Gemini API នេះមិនមានកញ្ចប់ឥតគិតថ្លៃ (Free Tier) ទេ។ សូមបើក Billing ឬប្ដូរ API Key ដែលមានសិទ្ធិប្រើប្រាស់ក្នុង Settings > Secrets។",
        code: "PROJECT_BILLING_REQUIRED",
      });
    }

    const params = buildStoryScriptParams(req.body as Record<string, unknown> | undefined);
    if (params.mode === "from_title" && !params.titleInput) {
      return res.status(400).json({
        error: "សូមបញ្ចូលចំណងជើងរឿងជាមុនសិន ឬជ្រើស «AI បង្កើតស្វ័យប្រវត្តិ»។",
      });
    }

    const startedAt = Date.now();
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();

    let clientClosed = false;
    res.on("close", () => {
      if (!res.writableEnded) {
        clientClosed = true;
      }
    });

    const sendEvent = (event: string, data: unknown) => {
      if (clientClosed || res.writableEnded) return;
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    try {
      sendEvent("start", {
        modelUsed: params.speedOpt.model,
        speed: params.speedOpt.id,
      });

      const stream = await getAi().interactions.create({
        model: params.speedOpt.model,
        input: params.userPrompt,
        system_instruction: params.systemInstruction,
        ...(params.speedOpt.thinkingLevel
          ? { generation_config: { thinking_level: params.speedOpt.thinkingLevel } }
          : {}),
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: STORY_SCRIPT_SCHEMA,
        },
        stream: true,
        store: false,
      });

      let fullText = "";
      for await (const event of stream) {
        if (clientClosed) break;
        if (
          event.event_type === "step.delta" &&
          event.delta.type === "text" &&
          event.delta.text
        ) {
          fullText += event.delta.text;
          sendEvent("delta", { text: event.delta.text });
        }
      }

      if (clientClosed) {
        if (!res.writableEnded) res.end();
        return;
      }

      const parsed = fullText.trim()
        ? parseJsonObjectResilient<Record<string, unknown>>(fullText.trim())
        : null;
      const story = normalizeAiGeneratedStory(parsed, params.characterCount);

      if (!story) {
        sendEvent("error", {
          error: "ទម្រង់សាច់រឿងដែល Gemini បង្កើតមិនទាន់ពេញលេញ សូមសាកល្បងម្ដងទៀត។",
        });
        if (!res.writableEnded) res.end();
        return;
      }

      if (params.mode === "from_title" && params.titleInput) {
        story.titleKm = cleanHeaderText(params.titleInput) || story.titleKm;
      }

      const markdown = formatGeneratedStoryAsMarkdown(story);
      sendEvent("done", {
        story,
        markdown,
        modelUsed: params.speedOpt.model,
        speed: params.speedOpt.id,
        elapsedMs: Date.now() - startedAt,
      });
      if (!res.writableEnded) res.end();
    } catch (err) {
      const formatted = formatStoryAiError(err);
      if (isProjectTierUnavailableError(err)) {
        console.warn(
          "AI story script stream paused: Gemini project requires billing-enabled API key (403)."
        );
      } else {
        console.error("AI story script stream error:", err);
      }
      sendEvent("error", {
        error: formatted.message,
        ...(formatted.code ? { code: formatted.code } : {}),
      });
      if (!res.writableEnded) res.end();
    }
  });

  app.post("/api/story3d/analyze-scene-props", async (req, res) => {
    try {
      if (!getGeminiApiKey()) {
        return res.status(503).json({
          error: MISSING_GEMINI_KEY_ERROR,
          code: "MISSING_API_KEY",
        });
      }
      if (areAllGeminiStudioModelsCoolingDown()) {
        return res.status(403).json({
          error:
            "គម្រោង Gemini API នេះមិនមានកញ្ចប់ឥតគិតថ្លៃ (Free Tier) ទេ។ សូមបើក Billing ឬប្ដូរ API Key ដែលមានសិទ្ធិប្រើប្រាស់ក្នុង Settings > Secrets។",
          code: "PROJECT_BILLING_REQUIRED",
        });
      }

      const projectTitleKm =
        typeof req.body?.projectTitleKm === "string"
          ? req.body.projectTitleKm.trim().slice(0, 120)
          : "";
      const sceneTitleKm =
        typeof req.body?.sceneTitleKm === "string"
          ? req.body.sceneTitleKm.trim().slice(0, 120)
          : "";
      const subtitleText =
        typeof req.body?.subtitleText === "string"
          ? req.body.subtitleText.trim().slice(0, 600)
          : "";
      const sceneIndex =
        typeof req.body?.sceneIndex === "number" && Number.isFinite(req.body.sceneIndex)
          ? Math.max(0, Math.floor(req.body.sceneIndex))
          : 0;
      const backgroundLabelKm =
        typeof req.body?.backgroundLabelKm === "string"
          ? req.body.backgroundLabelKm.trim().slice(0, 80)
          : "";
      const actors: Array<{ nameKm: string; action: string; emotion: string }> = Array.isArray(req.body?.actors)
        ? req.body.actors
            .slice(0, 10)
            .map((a: Record<string, unknown>) => ({
              nameKm: typeof a?.nameKm === "string" ? a.nameKm.trim().slice(0, 60) : "",
              action: typeof a?.action === "string" ? a.action.trim().slice(0, 40) : "",
              emotion: typeof a?.emotion === "string" ? a.emotion.trim().slice(0, 40) : "",
            }))
        : [];
      const existingPropTypes = Array.isArray(req.body?.existingPropTypes)
        ? req.body.existingPropTypes
            .filter((p: unknown): p is string => typeof p === "string" && isValidStory3DScenePropType(p))
            .slice(0, 60)
        : [];
      const bgIncludedPropTypes = Array.isArray(req.body?.backgroundIncludedPropTypes)
        ? req.body.backgroundIncludedPropTypes
            .filter((p: unknown): p is string => typeof p === "string" && isValidStory3DScenePropType(p))
            .slice(0, 40)
        : [];

      const compactCatalog = STORY3D_SCENE_PROP_TYPES.map((t) => {
        const m = STORY3D_SCENE_PROP_CATALOG[t];
        return `${t}: ${m.nameKm} (${m.category})`;
      }).join("\n");

      const schema = {
        type: "object",
        properties: {
          summaryKm: {
            type: "string",
            description: "One concise Khmer sentence summarizing the scene's meaning and what key props are missing.",
          },
          detectedThemesKm: {
            type: "array",
            items: { type: "string" },
            description: "1 to 4 short Khmer story themes detected in this scene.",
          },
          suggestions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                propType: {
                  type: "string",
                  description: "Exact propType key from the provided catalog list.",
                },
                priority: {
                  type: "string",
                  enum: ["required", "recommended", "atmosphere"],
                },
                reasonKm: {
                  type: "string",
                  description: "Short natural Khmer explanation of why this scene's meaning needs this prop.",
                },
                evidenceText: {
                  type: "string",
                  description: "Short Khmer phrase or cue from the scene explaining the link.",
                },
              },
              required: ["propType", "priority", "reasonKm"],
            },
          },
        },
        required: ["summaryKm", "detectedThemesKm", "suggestions"],
      };

      const systemInstruction = [
        "You are a Cambodian 3D animation art director analyzing a single scene.",
        "Infer what physical props are needed based on the explicit words AND implied cultural/narrative meaning of the scene (e.g., welcoming guests implies tea/water cups/mat; family dinner implies dining table/rice/plates/soup; village morning implies stilt house/water jar/stove).",
        "ONLY pick exact propType IDs from the catalog list provided below.",
        "Do NOT suggest propTypes that are already in existingPropTypes unless strictly essential. Prioritize genuinely MISSING props.",
        "Return 3 to 7 high-impact suggestions sorted from most essential to atmosphere. Write summaryKm, detectedThemesKm, reasonKm, and evidenceText in clean, natural Khmer with no markdown.",
      ].join("\n");

      const userPrompt = [
        projectTitleKm ? `Project: ${projectTitleKm}` : "",
        `Scene ${sceneIndex + 1} Title: ${sceneTitleKm || "(untitled)"}`,
        `Subtitle / Dialogue: ${subtitleText || "(empty)"}`,
        `Stage Background: ${backgroundLabelKm || "(unknown)"}`,
        actors.length > 0
          ? `Actors: ${actors.map((a) => `${a.nameKm} [action=${a.action}, emotion=${a.emotion}]`).join(", ")}`
          : "Actors: none",
        `Already placed props: ${existingPropTypes.length > 0 ? existingPropTypes.join(", ") : "none"}`,
        `Already visible in background: ${bgIncludedPropTypes.length > 0 ? bgIncludedPropTypes.join(", ") : "none"}`,
        "",
        "Allowed 3D Prop Catalog (propType: nameKm (category)):",
        compactCatalog,
      ]
        .filter(Boolean)
        .join("\n");

      const interaction = await getAi().interactions.create({
        model: "gemini-helium",
        input: userPrompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema,
        },
        store: false,
      });

      const text = (interaction.output_text ?? "").trim();
      const parsed = text ? parseJsonObjectResilient<Record<string, unknown>>(text) : null;
      if (!parsed) {
        return res.status(502).json({
          error: "Gemini មិនបានត្រឡប់លទ្ធផលវិភាគវត្ថុមកវិញទេ សូមសាកល្បងម្ដងទៀត។",
        });
      }

      const rawSuggestions = Array.isArray(parsed.suggestions) ? parsed.suggestions : [];
      const validSuggestions = rawSuggestions
        .map((s) => {
          const item = s as Record<string, unknown>;
          const pt = typeof item?.propType === "string" ? item.propType.trim() : "";
          if (!isValidStory3DScenePropType(pt)) return null;
          const prio =
            item?.priority === "required" ||
            item?.priority === "recommended" ||
            item?.priority === "atmosphere"
              ? item.priority
              : "recommended";
          return {
            propType: pt,
            priority: prio,
            reasonKm:
              typeof item?.reasonKm === "string" ? cleanHeaderText(item.reasonKm).slice(0, 140) : "",
            evidenceText:
              typeof item?.evidenceText === "string"
                ? cleanHeaderText(item.evidenceText).slice(0, 48)
                : "",
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
        .slice(0, 8);

      const detectedThemesKm = Array.isArray(parsed.detectedThemesKm)
        ? parsed.detectedThemesKm
            .map((t) => (typeof t === "string" ? cleanHeaderText(t).slice(0, 36) : ""))
            .filter(Boolean)
            .slice(0, 5)
        : [];

      const summaryKm =
        typeof parsed.summaryKm === "string" ? cleanHeaderText(parsed.summaryKm).slice(0, 220) : "";

      return res.json({
        summaryKm,
        detectedThemesKm,
        suggestions: validSuggestions,
        modelUsed: "gemini-helium",
      });
    } catch (err) {
      const formatted = formatStoryAiError(err);
      if (isProjectTierUnavailableError(err)) {
        console.warn(
          "AI scene props analysis paused: Gemini project requires billing-enabled API key (403)."
        );
      } else {
        console.error("AI scene props analysis error:", err);
      }
      return res.status(formatted.status).json({
        error: formatted.message,
        ...(formatted.code ? { code: formatted.code } : {}),
      });
    }
  });

  // Pre-warm and upload character reference samples in parallel before batch synthesis
  app.post("/api/dub/warmup", async (req, res) => {
    try {
      const sampleUrls: string[] = Array.isArray(req.body?.sampleUrls)
        ? req.body.sampleUrls
        : [];
      const unique = Array.from(
        new Set(sampleUrls.filter((u): u is string => typeof u === "string" && u.length > 0))
      );

      await Promise.all(
        unique.map(async (sampleUrl) => {
          const cleanUrl = sampleUrl.split("?")[0];
          let localPath: string | undefined;
          if (cleanUrl.includes("/assets/custom-voices/")) {
            localPath = resolveCustomVoicePath(cleanUrl);
          } else if (cleanUrl.includes("/assets/samples/")) {
            localPath = await ensureApsaraAssetCached(cacheDir, "samples", path.basename(cleanUrl));
          } else if (cleanUrl.includes("/assets/phumi-voices/")) {
            localPath = await ensureApsaraAssetCached(cacheDir, "phumi-voices", path.basename(cleanUrl));
          } else if (cleanUrl.includes("/assets/aistudio/")) {
            localPath = await ensureApsaraAssetCached(cacheDir, "aistudio", path.basename(cleanUrl));
          }
          if (localPath) {
            await uploadAudioToGradioSpace(VOXCPM_PRIMARY_URL, localPath);
          }
        })
      );
      res.json({ warmed: unique.length });
    } catch {
      res.json({ warmed: 0 });
    }
  });

  const resolveApsaraRefAudio = async (sampleUrl?: string): Promise<string | undefined> => {
    if (!sampleUrl || typeof sampleUrl !== "string") return undefined;
    const cleanUrl = sampleUrl.split("?")[0];
    if (cleanUrl.includes("/assets/custom-voices/")) {
      return resolveCustomVoicePath(cleanUrl);
    }
    if (cleanUrl.includes("/assets/samples/")) {
      return ensureApsaraAssetCached(cacheDir, "samples", path.basename(cleanUrl));
    }
    if (
      cleanUrl.includes("/assets/phumi-voices/") ||
      cleanUrl.includes("/assets/cache/phumi-voices/")
    ) {
      return ensureApsaraAssetCached(cacheDir, "phumi-voices", path.basename(cleanUrl));
    }
    if (
      cleanUrl.includes("/assets/aistudio/") ||
      cleanUrl.includes("/assets/cache/aistudio/")
    ) {
      return ensureApsaraAssetCached(cacheDir, "aistudio", path.basename(cleanUrl));
    }
    return undefined;
  };

  interface SynthesizeCueInput {
    text?: string;
    voiceName?: string;
    sampleUrl?: string;
    refText?: string;
    gender?: string;
    ageGroup?: string;
    ageYears?: number;
    emotion?: string;
    breathLevel?: string;
    preset?: string;
    style?: string;
    persona?: string;
    engine?: string;
    neuralGenderMode?: string;
    neuralSteadyStyle?: boolean;
    localServerUrl?: string;
    voxCpm2Model?: string;
    listenModelProfile?: string;
    geminiTtsModel?: string;
  }

  const synthesizeSingleCueOnServer = async (params: SynthesizeCueInput) => {
    const {
      text,
      voiceName = "Sota",
      sampleUrl = "",
      refText = "",
      gender = "female",
      ageGroup,
      ageYears,
      emotion = "natural",
      breathLevel = "natural",
      preset = "storyteller",
      style = "",
      persona = "",
      engine = "auto",
      neuralGenderMode = "mixed",
      neuralSteadyStyle = true,
      localServerUrl,
      voxCpm2Model,
      listenModelProfile,
      geminiTtsModel,
      targetPitchHz,
    } = params as SynthesizeCueInput & { targetPitchHz?: number };

    const rawInputText = String(text || "").trim();
    const cleanText = sanitizeTextForSpeech(rawInputText);
    if (!cleanText || !/[\p{L}\p{N}]/u.test(cleanText)) {
      const silentBuf = createSilent48kWav(0.45);
      return {
        audioBase64: silentBuf.toString("base64"),
        mimeType: "audio/wav",
        durationSec: 0.45,
        engineUsed: "apsaravox-23-pause",
        voiceName,
      };
    }

    const neuralOverride = resolveServerNeuralVoiceOverride({
      engine: String(engine),
      neuralGenderMode,
      neuralSteadyStyle,
      voiceName: String(voiceName),
      gender: String(gender),
      targetPitchHz: typeof targetPitchHz === "number" ? targetPitchHz : undefined,
      emotion,
      breathLevel,
      preset,
      ageGroup,
      ageYears: typeof ageYears === "number" ? ageYears : undefined,
    });
    const effectiveVoiceName = neuralOverride.voiceName;
    const effectiveGender = neuralOverride.gender;
    const effectiveTargetPitchHz = neuralOverride.targetPitchHz;

    const validLocalUrl = validateLocalVoxBridgeUrl(localServerUrl) || APSARAVOX_LOCAL_URL;
    const selectedModel: VoxCpm2ModelId = isSupportedVoxCpm2Model(voxCpm2Model)
      ? voxCpm2Model
      : VOXCPM2_KHMER_DEFAULT_MODEL;

    const cacheKey = JSON.stringify([
      "v10-v3-clean-soft",
      rawInputText,
      effectiveVoiceName,
      sampleUrl,
      effectiveGender,
      neuralOverride.ageGroup || "",
      neuralOverride.ageYears || "",
      neuralOverride.emotion,
      neuralOverride.breathLevel,
      neuralOverride.preset,
      style || "",
      persona || "",
      engine,
      engine === "edge" ? neuralOverride.mode : "",
      engine === "edge" ? neuralOverride.steadyStyle : "",
      validLocalUrl || "",
      engine === "voxcpm2" ? selectedModel : "",
      engine === "gemini-tts" ? String(listenModelProfile || "smart_auto") : "",
      engine === "gemini-tts" ? String(geminiTtsModel || "auto") : "",
      effectiveTargetPitchHz || "",
    ]);
    const cached = dubSynthCache.get(cacheKey);
    if (
      cached &&
      cached.engineUsed !== "apsaravox-23-pause" &&
      cached.durationSec >= 0.08 &&
      cached.audioBase64.length >= 240
    ) {
      return {
        audioBase64: cached.audioBase64,
        mimeType: "audio/wav",
        durationSec: cached.durationSec,
        engineUsed: `${cached.engineUsed}-cached`,
        voiceName,
      };
    }

    const controlInstruction = buildControlInstruction({
      style,
      persona,
      emotion,
      breathLevel,
      ageGroup,
      ageYears,
      gender,
    });

    let wavBuffer: Buffer | null = null;
    let engineUsed = engine === "auto" ? "apsaravox-23-fast" : "apsaravox-neural-km";
    let fallbackReason: string | undefined;

    if (engine === "voxcpm2") {
      // Standalone voxcpm2-khmer-tts pipeline (auto-synced from https://github.com/chomroeun123/voxcpm2-khmer-tts-.git)
      const syncStatus = await syncVoxCpm2KhmerRepo(false, validLocalUrl);
      const resolvedStyle = resolveVoxCpm2StyleParams(
        syncStatus.presets,
        preset,
        style,
        undefined,
        undefined
      );
      const effectiveControl = [resolvedStyle.style, controlInstruction]
        .filter(Boolean)
        .join(". ");
      const refAbsPath = await resolveApsaraRefAudio(sampleUrl).catch(() => undefined);
      const sentencePauseMs = syncStatus.scriptMeta.sentencePauseMs || 180;
      const chunks = splitKhmerSentences(
        cleanText,
        syncStatus.scriptMeta.maxChars || 180
      );

      const khmerModelCheck = inspectLocalVoxCpm2KhmerModel();
      const effectiveLocalModelPath =
        selectedModel === VOXCPM2_KHMER_HF_REPO_ID && khmerModelCheck.ready
          ? VOXCPM2_KHMER_LOCAL_MODEL_DIR
          : undefined;

      // Tier 1: Local Python scripts/khmer_tts.py runtime (auto-uses downloaded ravuthz/VoxCPM2-khmer folder when ready)
      if (!wavBuffer && syncStatus.localPythonReady && syncStatus.localPythonPath) {
        try {
          wavBuffer = await callLocalKhmerTtsPython({
            pythonPath: syncStatus.localPythonPath,
            text: cleanText,
            modelId: effectiveLocalModelPath || selectedModel,
            preset,
            style: effectiveControl,
            refAbsPath,
            refText,
            cfgValue: resolvedStyle.cfgValue,
            inferenceTimesteps: resolvedStyle.inferenceTimesteps,
            sentencePauseMs,
          });
          engineUsed = effectiveLocalModelPath
            ? "voxcpm2-khmer-tts-local-model"
            : "voxcpm2-khmer-tts-local-python";
        } catch (pyErr) {
          fallbackReason = pyErr instanceof Error ? pyErr.message : String(pyErr);
        }
      }

      // Tier 2: Local voxcpm2-khmer-tts HTTP bridge (if configured on localhost)
      if (!wavBuffer && validLocalUrl) {
        try {
          const chunkWavs: Buffer[] = [];
          for (const chunkText of chunks) {
            const w = await callLocalVoxCpmServer({
              localUrl: validLocalUrl,
              text: chunkText,
              voiceName,
              preset,
              style: effectiveControl,
              cfgValue: resolvedStyle.cfgValue,
              inferenceTimesteps: resolvedStyle.inferenceTimesteps,
              modelId: selectedModel,
              localModelPath: effectiveLocalModelPath,
              refAbsPath,
              refText,
            });
            chunkWavs.push(w);
          }
          wavBuffer = concatenateWavBuffersWithPause(chunkWavs, sentencePauseMs);
          engineUsed = effectiveLocalModelPath
            ? "voxcpm2-khmer-tts-local-model"
            : "voxcpm2-khmer-tts-local-bridge";
        } catch (localErr) {
          fallbackReason = localErr instanceof Error ? localErr.message : String(localErr);
        }
      }

      // Tier 3: Remote VoxCPM2 Spaces using voxcpm2-khmer-tts sentence chunking + presets
      if (!wavBuffer) {
        const tryTonleFirst = selectedModel === TONLE_TTS_MODEL_ID;
        if (tryTonleFirst) {
          if (!getTonleTtsApiKey()) {
            fallbackReason =
              "មិនទាន់កំណត់ TONLE_TTS_API_KEY លើ Server សម្រាប់ sokli0102/tonle-tts — ប្តូរទៅ VoxCPM-KM/Fallback ដោយស្វ័យប្រវត្តិ។";
          } else {
            try {
              const tonleWav = await callTonleTtsSpace({
                text: cleanText,
                preset,
                style: effectiveControl,
                gender,
                voiceName,
                refAbsPath,
                cfgValue: resolvedStyle.cfgValue,
                inferenceTimesteps: resolvedStyle.inferenceTimesteps,
              });
              wavBuffer = tonleWav;
              engineUsed = "voxcpm2-khmer-tts-tonle";
            } catch (tonleErr) {
              fallbackReason = tonleErr instanceof Error ? tonleErr.message : String(tonleErr);
            }
          }
        }

        const tryKhmerSpaceFirst =
          !wavBuffer &&
          (selectedModel === "ravuthz/VoxCPM2-khmer" || tryTonleFirst);
        if (tryKhmerSpaceFirst) {
          try {
            const chunkWavs: Buffer[] = [];
            for (const chunkText of chunks) {
              const w = await callVoxCpm2KhmerSpace({
                text: chunkText,
                refAbsPath,
                refText,
                cfgValue: resolvedStyle.cfgValue,
                inferenceTimesteps: resolvedStyle.inferenceTimesteps,
              });
              chunkWavs.push(w);
            }
            wavBuffer = concatenateWavBuffersWithPause(chunkWavs, sentencePauseMs);
            engineUsed = "voxcpm2-khmer-tts-ravuthz";
          } catch (kmErr) {
            fallbackReason = kmErr instanceof Error ? kmErr.message : String(kmErr);
          }
        }

        if (!wavBuffer) {
          if (Date.now() < voxCpmZeroGpuCooldownUntil) {
            fallbackReason =
              "កូតា ZeroGPU របស់ VoxCPM2 កំពុងសម្រាកបណ្តោះអាសន្ន — ប្តូរទៅ ApsaraVox 23 ដោយស្វ័យប្រវត្តិ។";
          } else {
            try {
              const chunkWavs: Buffer[] = [];
              for (const chunkText of chunks) {
                const w = await callVoxCpm2Primary({
                  text: chunkText,
                  controlInstruction: effectiveControl,
                  refAbsPath,
                  refText,
                  cfgValue: resolvedStyle.cfgValue,
                });
                chunkWavs.push(w);
              }
              wavBuffer = concatenateWavBuffersWithPause(chunkWavs, sentencePauseMs);
              engineUsed = "voxcpm2-khmer-tts";
            } catch (voxErr) {
              if (isZeroGpuQuotaError(voxErr)) {
                voxCpmZeroGpuCooldownUntil = Date.now() + 10 * 60 * 1000;
              } else if (isBackendBusyError(voxErr)) {
                voxCpmBusyCooldownUntil = Date.now() + 45 * 1000;
              }
              fallbackReason = voxErr instanceof Error ? voxErr.message : String(voxErr);
            }
          }
        }
      }
      if (wavBuffer && !hasAudibleWavSignal(wavBuffer)) {
        fallbackReason = "VoxCPM2 returned silent audio — switching to ApsaraVox 23.";
        wavBuffer = null;
      }
    } else if (engine === "auto") {
      const refAbsPath = sampleUrl
        ? await resolveApsaraRefAudio(sampleUrl).catch(() => undefined)
        : undefined;
      const khmerModelCheck = inspectLocalVoxCpm2KhmerModel();
      const effectiveLocalModelPath =
        selectedModel === VOXCPM2_KHMER_HF_REPO_ID && khmerModelCheck.ready
          ? VOXCPM2_KHMER_LOCAL_MODEL_DIR
          : undefined;
      const syncStatus = validLocalUrl || khmerModelCheck.ready
        ? await syncVoxCpm2KhmerRepo(false, validLocalUrl).catch(() => null)
        : null;

      if (syncStatus?.localPythonReady && syncStatus.localPythonPath) {
        try {
          const resolvedStyle = resolveVoxCpm2StyleParams(
            syncStatus.presets,
            preset,
            style,
            undefined,
            undefined
          );
          const pyWav = await callLocalKhmerTtsPython({
            pythonPath: syncStatus.localPythonPath,
            text: cleanText,
            modelId: effectiveLocalModelPath || selectedModel,
            preset,
            style: [resolvedStyle.style, controlInstruction].filter(Boolean).join(". "),
            refAbsPath,
            refText,
            cfgValue: resolvedStyle.cfgValue,
            inferenceTimesteps: resolvedStyle.inferenceTimesteps,
            sentencePauseMs: syncStatus.scriptMeta.sentencePauseMs || 180,
          });
          if (hasAudibleWavSignal(pyWav)) {
            wavBuffer = pyWav;
            engineUsed = "apsaravox-voxcpm2-local";
          }
        } catch (pyErr) {
          fallbackReason = pyErr instanceof Error ? pyErr.message : String(pyErr);
        }
      }

      if (!wavBuffer && validLocalUrl) {
        try {
          wavBuffer = await callLocalVoxCpmServer({
            localUrl: validLocalUrl,
            text: cleanText,
            voiceName,
            preset,
            style: controlInstruction,
            modelId: selectedModel,
            localModelPath: effectiveLocalModelPath,
            refAbsPath,
            refText,
          });
          if (hasAudibleWavSignal(wavBuffer)) {
            engineUsed = "apsaravox-voxcpm2-local";
          } else {
            wavBuffer = null;
          }
        } catch (localErr) {
          fallbackReason = localErr instanceof Error ? localErr.message : String(localErr);
        }
      }
    } else if (engine === "gemini-tts") {
      if (!getGeminiApiKey()) {
        throw new Error(MISSING_GEMINI_KEY_ERROR);
      }
      const hasBuiltInProfile = Boolean(lookupBuiltinApsara23Profile(voiceName));
      const refAbsForProfile =
        !hasBuiltInProfile && sampleUrl
          ? await resolveApsaraRefAudio(sampleUrl).catch(() => undefined)
          : undefined;
      const targetProfile = await resolveTargetVoiceAcousticProfile({
        voiceName,
        gender,
        sampleAbsPath: refAbsForProfile,
      });
      const geminiRes = await synthesizeWithGeminiTtsDetailed({
        text: rawInputText,
        gender,
        ageGroup,
        ageYears: typeof ageYears === "number" ? ageYears : undefined,
        emotion,
        breathLevel,
        preset,
        style,
        persona,
        targetProfile,
        targetPitchHz: typeof targetPitchHz === "number" ? targetPitchHz : undefined,
        geminiTtsModel,
        listenModelProfile,
        strictGemini: true,
      });
      wavBuffer = geminiRes.wavBuffer;
      engineUsed = `gemini-tts:${geminiRes.modelUsed}`;
    } else if (
      engine === "mms-tts-khm" ||
      engine === "khmer-tts-v3" ||
      engine === MMS_V3_COMBO_ENGINE_ID
    ) {
      const targetLocalEngine =
        engine === MMS_V3_COMBO_ENGINE_ID
          ? resolveMmsV3TargetEngine(effectiveGender, params.voiceName)
          : engine;
      const engineLabel =
        targetLocalEngine === "khmer-tts-v3" ? "Khmer TTS v3" : "MMS-TTS ខ្មែរ";
      try {
        let localInputText = rawInputText;
        const hasKhmerLetters = /[\u1780-\u17D2\u17E0-\u17E9]/.test(localInputText);
        const hasCjkLetters = /[\u4E00-\u9FFF]/.test(localInputText);
        if (hasCjkLetters && !hasKhmerLetters) {
          try {
            const translated = await quickTranslateChineseCueToKhmer(
              sanitizeTextForSpeech(localInputText)
            );
            if (/[\u1780-\u17D2]/.test(translated)) {
              localInputText = translated;
            }
          } catch {
            // Keep original text if auto-translation fails
          }
        } else if (hasCjkLetters && hasKhmerLetters) {
          const khmerOnly = localInputText.replace(/[\u4E00-\u9FFF]+/g, " ").trim();
          if (/[\u1780-\u17D2]/.test(khmerOnly)) {
            localInputText = khmerOnly;
          }
        }

        const localRes =
          targetLocalEngine === "khmer-tts-v3"
            ? await synthesizeWithKhmerTtsV3({
                text: localInputText,
                emotion: neuralOverride.emotion,
                preset: neuralOverride.preset,
                breathLevel: neuralOverride.breathLevel,
              })
            : await synthesizeWithMmsTtsKhmer({ text: localInputText });
        if (hasAudibleWavSignal(localRes.wavBuffer)) {
          wavBuffer = localRes.wavBuffer;
          engineUsed =
            engine === MMS_V3_COMBO_ENGINE_ID
              ? `${targetLocalEngine}-combo`
              : targetLocalEngine;
        } else {
          fallbackReason = `${engineLabel} បានបង្កើតសំឡេងស្ងាត់ — ប្តូរទៅ Neural ខ្មែរ។`;
        }
      } catch (localErr) {
        fallbackReason =
          localErr instanceof Error
            ? localErr.message
            : `មិនអាចដំណើរការ ${engineLabel} បានទេ — ប្តូរទៅ Neural ខ្មែរ។`;
      }
    }

    if (!wavBuffer) {
      if (engine === "gemini-tts") {
        throw new Error("Gemini TTS មិនបានបង្កើតសំឡេងទេ (Gemini សុទ្ធ — មិនប្តូរទៅ Edge / ApsaraVox)។");
      }
      const hasBuiltInProfile = Boolean(lookupBuiltinApsara23Profile(effectiveVoiceName));
      const refAbsForProfile =
        !hasBuiltInProfile && sampleUrl && !neuralOverride.forcedGender
          ? await resolveApsaraRefAudio(sampleUrl).catch(() => undefined)
          : undefined;
      let targetProfile = await resolveTargetVoiceAcousticProfile({
        voiceName: effectiveVoiceName,
        gender: effectiveGender,
        sampleAbsPath: refAbsForProfile,
      });
      if (
        neuralOverride.forcedGender &&
        targetProfile.gender !== neuralOverride.forcedGender
      ) {
        targetProfile =
          neuralOverride.forcedGender === "male"
            ? APSARA_23_ACOUSTIC_PROFILES.Arun
            : APSARA_23_ACOUSTIC_PROFILES.Maly;
      }
      wavBuffer = await synthesizeWithEdgeKhmerTts({
        text: rawInputText,
        gender: effectiveGender,
        ageGroup: neuralOverride.ageGroup,
        ageYears: neuralOverride.ageYears,
        voiceName: effectiveVoiceName,
        emotion: neuralOverride.emotion,
        breathLevel: neuralOverride.breathLevel,
        preset: neuralOverride.preset,
        style,
        persona,
        targetPitchHz: effectiveTargetPitchHz,
        targetProfile,
        steadyStyle: neuralOverride.steadyStyle,
      });
      engineUsed =
        engine === "auto"
          ? "apsaravox-23-human"
          : "apsaravox-neural-km";
    }

    wavBuffer = trimWavLeadingTrailingSilence(wavBuffer);
    wavBuffer = normalizeWavVoiceClarity(wavBuffer);
    if (!hasAudibleWavSignal(wavBuffer)) {
      throw new Error("Synthesized audio had no audible speech energy.");
    }
    const durationSec = getWavDurationSec(wavBuffer);
    const audioBase64 = wavBuffer.toString("base64");
    setDubCache(cacheKey, { audioBase64, durationSec, engineUsed });

    return {
      audioBase64,
      mimeType: "audio/wav",
      durationSec,
      engineUsed,
      voiceName: effectiveVoiceName,
      fallbackReason,
    };
  };

  // Lightning SSE Batch Synthesis: single request, deduped jobs, 8x server workers for ApsaraVox 23, live streaming cues
  app.post("/api/dub/synthesize-batch-stream", async (req, res) => {
    let clientClosed = false;
    res.on("close", () => {
      if (!res.writableEnded) clientClosed = true;
    });

    try {
      const {
        jobs,
        engine = "auto",
        neuralGenderMode = "mixed",
        neuralSteadyStyle = true,
        localServerUrl = "",
        voxCpm2Model = "",
        listenModelProfile = "",
        geminiTtsModel = "",
      } = req.body ?? {};
      if (!Array.isArray(jobs) || jobs.length === 0) {
        return res.status(400).json({ error: "At least one synthesis job is required." });
      }

      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.setHeader("X-Accel-Buffering", "no");
      res.flushHeaders?.();

      const writeSse = (event: string, data: unknown) => {
        if (res.writableEnded || clientClosed) return;
        res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
      };

      // Pre-warm HuggingFace Gradio samples only when pure VoxCPM2 ZeroGPU cloning is requested
      if (engine === "voxcpm2") {
        const uniqueSampleUrls = Array.from(
          new Set(
            jobs
              .map((j: { sampleUrl?: unknown }) =>
                typeof j?.sampleUrl === "string" ? j.sampleUrl : ""
              )
              .filter(Boolean)
          )
        );
        void Promise.allSettled(
          uniqueSampleUrls.map(async (u) => {
            const localPath = await resolveApsaraRefAudio(u);
            if (localPath) {
              await uploadAudioToGradioSpace(VOXCPM_PRIMARY_URL, localPath);
            }
          })
        );
      }

      const dedupInflight = new Map<
        string,
        Promise<Awaited<ReturnType<typeof synthesizeSingleCueOnServer>>>
      >();
      let succeeded = 0;
      let clonedCount = 0;
      let nextIdx = 0;
      const batchSteady = normalizeNeuralSteadyStyle(neuralSteadyStyle);
      const concurrency =
        engine === "voxcpm2" ||
        isLocalOnnxDubEngine(engine) ||
        (engine === "edge" && batchSteady)
          ? 1
          : engine === "edge"
          ? Math.min(2, jobs.length)
          : engine === "gemini-tts"
          ? Math.min(4, jobs.length)
          : Math.min(12, jobs.length);

      const worker = async () => {
        while (!clientClosed) {
          const idx = nextIdx++;
          if (idx >= jobs.length) break;
          const job = jobs[idx] as (SynthesizeCueInput & { id?: string; targetPitchHz?: number }) | undefined;
          const cueId = String(job?.id || `job_${idx}`);
          const jobEngine = String(job?.engine || engine || "auto");
          const effectiveNeuralGenderMode = normalizeNeuralVoiceGenderMode(
            job?.neuralGenderMode ?? neuralGenderMode
          );
          const effectiveNeuralSteadyStyle = normalizeNeuralSteadyStyle(
            job?.neuralSteadyStyle ?? neuralSteadyStyle
          );
          const effectiveLocalServerUrl = String(job?.localServerUrl || localServerUrl || "");
          const effectiveVoxCpm2Model = String(job?.voxCpm2Model || voxCpm2Model || "");
          const effectiveListenProfile = String(
            job?.listenModelProfile || listenModelProfile || ""
          );
          const effectiveGeminiTtsModel = String(
            job?.geminiTtsModel || geminiTtsModel || ""
          );
          const sig = JSON.stringify([
            "v10-v3-clean-soft",
            String(job?.text || "").trim(),
            job?.voiceName || "",
            job?.sampleUrl || "",
            job?.gender || "",
            job?.ageGroup || "",
            job?.ageYears || "",
            job?.emotion || "natural",
            job?.breathLevel || "natural",
            job?.preset || "storyteller",
            jobEngine,
            jobEngine === "edge" ? effectiveNeuralGenderMode : "",
            jobEngine === "edge" ? effectiveNeuralSteadyStyle : "",
            job?.targetPitchHz || "",
            job?.style || "",
            job?.persona || "",
            effectiveLocalServerUrl,
            effectiveVoxCpm2Model,
            jobEngine === "gemini-tts" ? effectiveListenProfile : "",
            jobEngine === "gemini-tts" ? effectiveGeminiTtsModel : "",
          ]);

          try {
            let taskPromise = dedupInflight.get(sig);
            if (!taskPromise) {
              taskPromise = synthesizeSingleCueOnServer({
                ...job,
                text: String(job?.text || ""),
                engine: jobEngine,
                neuralGenderMode: effectiveNeuralGenderMode,
                neuralSteadyStyle: effectiveNeuralSteadyStyle,
                localServerUrl: effectiveLocalServerUrl || undefined,
                voxCpm2Model: effectiveVoxCpm2Model || undefined,
                listenModelProfile: effectiveListenProfile || undefined,
                geminiTtsModel: effectiveGeminiTtsModel || undefined,
              }).catch((err) => {
                dedupInflight.delete(sig);
                throw err;
              });
              dedupInflight.set(sig, taskPromise);
            }
            const result = await taskPromise;
            if (clientClosed) break;
            succeeded++;
            if (String(result.engineUsed || "").includes("voxcpm2")) {
              clonedCount++;
            }
            writeSse("cue", {
              id: cueId,
              ...result,
            });
          } catch (jobErr) {
            if (clientClosed) break;
            const formatted = parseFriendlyApiError(jobErr);
            writeSse("cue_error", {
              id: cueId,
              error: formatted.message,
            });
          }
        }
      };

      await Promise.all(Array.from({ length: concurrency }, () => worker()));
      writeSse("done", { succeeded, total: jobs.length, clonedCount });
      if (!res.writableEnded) res.end();
    } catch (err) {
      if (clientClosed) {
        if (!res.writableEnded) res.end();
        return;
      }
      console.error("Dub synthesize batch stream error:", err);
      const formatted = parseFriendlyApiError(err);
      if (!res.headersSent) {
        res.status(formatted.statusCode).json({ error: formatted.message });
      } else if (!res.writableEnded) {
        res.write(
          `event: error\ndata: ${JSON.stringify({ error: formatted.message })}\n\n`
        );
        res.end();
      }
    }
  });

  // Synthesize Khmer dubbing audio via ApsaraVox engines (ApsaraVox 23 fast parallel + VoxCPM2 + Neural Khmer)
  app.post("/api/dub/synthesize", async (req, res) => {
    try {
      const rawText = String(req.body?.text || "").trim();
      if (!rawText) {
        return res.status(400).json({ error: "Khmer text cannot be empty." });
      }
      const result = await synthesizeSingleCueOnServer(req.body ?? {});
      res.json(result);
    } catch (err) {
      const explicitCode = (err as { statusCode?: number })?.statusCode;
      const formatted = parseFriendlyApiError(err);
      const status = explicitCode || formatted.statusCode;
      if (status === 400 || status === 403 || status === 429 || status === 503) {
        console.warn("Dub synthesize notice:", formatted.message);
      } else {
        console.error("Dub synthesize error:", err);
      }
      res.status(status).json({ error: formatted.message });
    }
  });

  // Export timeline-aligned master 48kHz WAV or 320kbps MP3 dubbing track via ffmpeg
  app.post("/api/dub/export-wav", async (req, res) => {
    const tmpDir = createManagedTempDir("apsaradub-export-");
    try {
      const {
        segments,
        totalDurationSec = 30,
        format = "wav",
        filename,
        dubVolume = 1.0,
      } = req.body ?? {};
      if (!Array.isArray(segments) || segments.length === 0) {
        return res.status(400).json({ error: "No dubbed audio segments to export." });
      }

      const targetFormat: "wav" | "mp3" =
        String(format).toLowerCase() === "mp3" ? "mp3" : "wav";
      const maxSegEndSec = segments.reduce((max, seg) => {
        const end = Number(seg?.endSec);
        const start = Number(seg?.startSec);
        return Math.max(max, Number.isFinite(end) ? end : 0, Number.isFinite(start) ? start + 1 : 0);
      }, 0);
      const baseDurationSec = Math.max(
        1,
        Number(totalDurationSec) || 30,
        maxSegEndSec + 0.15
      );

      const inputs: string[] = [
        "-f",
        "lavfi",
        "-t",
        baseDurationSec.toFixed(3),
        "-i",
        "anullsrc=r=48000:cl=mono",
      ];

      const filterParts: string[] = [];
      const mixLabels: string[] = ["[0:a]"];

      for (let i = 0; i < segments.length; i++) {
        const seg = segments[i];
        const rawB64 = typeof seg?.audioBase64 === "string" ? seg.audioBase64.trim() : "";
        if (!rawB64) continue;
        const cleanB64 = stripAudioBase64DataUriPrefix(rawB64);
        const buf = Buffer.from(cleanB64, "base64");
        if (buf.length < 16) continue;

        const looksLikeMp3 =
          (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) ||
          (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0);
        const segExt = looksLikeMp3 ? "mp3" : "wav";
        const segPath = path.join(tmpDir, `seg_${i}.${segExt}`);
        fs.writeFileSync(segPath, buf);
        inputs.push("-i", segPath);

        const inputIdx = mixLabels.length;
        const delayMs = Math.max(0, Math.round((Number(seg.startSec) || 0) * 1000));
        const rate = Math.min(2.0, Math.max(0.5, Number(seg.playbackRate) || 1.0));
        const atempoFilter =
          Math.abs(rate - 1.0) > 0.02 ? `atempo=${rate.toFixed(3)},` : "";
        const label = `[a${inputIdx}]`;
        filterParts.push(
          `[${inputIdx}:a]aresample=48000,${atempoFilter}adelay=${delayMs}|${delayMs}${label}`
        );
        mixLabels.push(label);
      }

      req.body = undefined;

      if (mixLabels.length === 1) {
        return res.status(400).json({ error: "No valid audio segments provided." });
      }

      const safeVol = Math.min(2.0, Math.max(0.05, Number(dubVolume) || 1.0));
      const volumeFilter =
        Math.abs(safeVol - 1.0) > 0.01 ? `volume=${safeVol.toFixed(3)},` : "";
      const filterComplex = `${filterParts.join(";")};${mixLabels.join("")}amix=inputs=${mixLabels.length}:duration=first:normalize=0,${volumeFilter}alimiter=limit=0.94[out]`;

      const fallbackFilename =
        targetFormat === "mp3"
          ? "apsaradub-khmer-master.mp3"
          : "apsaradub-khmer-master-48khz.wav";
      const cleanedFilename =
        typeof filename === "string" && filename.trim()
          ? filename
              .trim()
              .replace(/[^a-zA-Z0-9._-]/g, "_")
              .replace(/\.(wav|mp3)$/i, "") + `.${targetFormat}`
          : fallbackFilename;

      if (targetFormat === "mp3") {
        const outPath = path.join(tmpDir, "master_khmer_dub.mp3");
        await execFileAsync(
          "ffmpeg",
          [
            "-y",
            ...inputs,
            "-filter_complex",
            filterComplex,
            "-map",
            "[out]",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "320k",
            "-ar",
            "48000",
            outPath,
          ],
          { timeout: 60000 }
        );

        await sendValidatedFileStream(
          res,
          outPath,
          "audio/mpeg",
          128,
          `attachment; filename="${cleanedFilename}"`
        );
      } else {
        const outPath = path.join(tmpDir, "master_khmer_dub.wav");
        await execFileAsync(
          "ffmpeg",
          [
            "-y",
            ...inputs,
            "-filter_complex",
            filterComplex,
            "-map",
            "[out]",
            "-c:a",
            "pcm_s16le",
            outPath,
          ],
          { timeout: 60000 }
        );

        await sendValidatedFileStream(
          res,
          outPath,
          "audio/wav",
          44,
          `attachment; filename="${cleanedFilename}"`
        );
      }
    } catch (err) {
      console.error("Dub audio export error:", err);
      if (!res.headersSent) {
        res.status(500).json({
          error: err instanceof Error ? err.message : "Failed exporting master dubbed audio track.",
        });
      }
    } finally {
      cleanupManagedTempDir(tmpDir);
    }
  });

  // Clean Vocal Removal: Strip spoken dialogue and keep background music (BGM) via FFmpeg Multi-Band DSP
  app.post(
    "/api/audio/remove-vocals",
    express.raw({ type: "application/octet-stream", limit: "200mb" }),
    async (req, res) => {
      const tmpDir = createManagedTempDir("apsaradub-bgm-");
      try {
        const rawBuf = req.body;
        if (!Buffer.isBuffer(rawBuf) || rawBuf.length < 128) {
          return res.status(400).json({ error: "សូមផ្ទុកឯកសារវីដេអូ ឬសំឡេងជាមុនសិន។" });
        }

        const modeParam = getSingleQueryString(req.query.mode) || "clean";
        const safeExt = sanitizeAudioExtHint(getSingleQueryString(req.query.ext), ".mp4");
        const inPath = path.join(tmpDir, `source${safeExt}`);
        const outPath = path.join(tmpDir, "clean_bgm.wav");
        fs.writeFileSync(inPath, rawBuf);
        req.body = undefined;

        // Probe audio stream existence & channel count
        let hasAudioStream: boolean | null = null;
        let channels = 2;
        try {
          const { stdout } = await execFileAsync(
            "ffprobe",
            [
              "-v",
              "error",
              "-select_streams",
              "a:0",
              "-show_entries",
              "stream=channels",
              "-of",
              "default=noprint_wrappers=1:nokey=1",
              inPath,
            ],
            { timeout: 15000 }
          );
          const trimmed = stdout.trim();
          if (!trimmed) {
            hasAudioStream = false;
          } else {
            const firstLine = trimmed.split(/\r?\n/)[0]?.trim() || "";
            const parsedCh = parseInt(firstLine, 10);
            hasAudioStream = true;
            if (Number.isFinite(parsedCh) && parsedCh > 0) channels = parsedCh;
          }
        } catch {
          // fallback: let ffmpeg attempt decoding audio stream
          hasAudioStream = null;
        }

        if (hasAudioStream === false) {
          return res.status(422).json({
            code: "NO_AUDIO_STREAM",
            error: "ឯកសារវីដេអូនេះគ្មានសំឡេង (No Audio Track) សម្រាប់ដកសំឡេងនិយាយទេ។",
          });
        }

        // Measure stereo side-channel energy (L-R) to avoid silence on pseudo-stereo mono sources
        let hasStereoSideEnergy = channels >= 2;
        if (channels >= 2) {
          try {
            const { stderr } = await execFileAsync(
              "ffmpeg",
              [
                "-v",
                "info",
                "-i",
                inPath,
                "-map",
                "0:a:0",
                "-t",
                "12",
                "-af",
                "pan=mono|c0=0.5*c0-0.5*c1,astats=metadata=0:reset=0",
                "-f",
                "null",
                "-",
              ],
              { timeout: 20000 }
            );
            const rmsMatch = stderr.match(/RMS level dB:\s*([-\d.inf]+)/i);
            if (rmsMatch) {
              const val = rmsMatch[1].toLowerCase();
              if (val.includes("inf") || parseFloat(val) < -58) {
                hasStereoSideEnergy = false;
              }
            }
          } catch {
            // keep default
          }
        }

        const spectralMonoFilter =
          modeParam === "deep"
            ? "asplit=2[low][high];[low]lowpass=f=200,volume=1.05[l];[high]highpass=f=200,bandreject=f=650:t=q:w=0.9,bandreject=f=1500:t=q:w=0.8,bandreject=f=2800:t=q:w=0.9,equalizer=f=4800:t=q:w=1.4:g=3.5[h];[l][h]amix=inputs=2:normalize=0,afftdn=nf=-25,dynaudnorm=f=150:g=9"
            : "asplit=2[low][high];[low]lowpass=f=210,volume=1.02[l];[high]highpass=f=210,bandreject=f=1100:t=q:w=0.75,bandreject=f=2400:t=q:w=0.85,equalizer=f=420:t=q:w=1.2:g=-7,equalizer=f=4500:t=q:w=1.4:g=2.5[h];[l][h]amix=inputs=2:normalize=0,afftdn=nf=-26,dynaudnorm=f=150:g=9";

        let filterGraph = "";
        let strategy = "multiband-midside";

        if (!hasStereoSideEnergy) {
          strategy = "spectral-mono";
          // Mono / pseudo-stereo fallback: suppress spoken vocal formant bands (280Hz-3600Hz) while preserving warm bass & high strings
          filterGraph = spectralMonoFilter;
        } else if (modeParam === "deep") {
          // Aggressive Dialogue Strip: tighter center suppression + vocal presence notch + bass preserved
          filterGraph =
            "asplit=2[low][high];[low]lowpass=f=145,volume=0.78[l];[high]highpass=f=145,stereotools=mode=lr>lr:mlev=0.015625:slev=1.35,bandreject=f=950:t=q:w=1.5,equalizer=f=2100:t=q:w=1.2:g=-6,equalizer=f=3400:t=q:w=1.4:g=-4[h];[l][h]amix=inputs=2:normalize=0,afftdn=nf=-25,dynaudnorm=f=140:g=10";
        } else if (modeParam === "karaoke") {
          // Warm BGM + Drums & Strings preserved
          filterGraph =
            "asplit=2[low][high];[low]lowpass=f=210,volume=0.95[l];[high]highpass=f=210,stereotools=mode=lr>lr:mlev=0.045:slev=1.20[h];[l][h]amix=inputs=2:normalize=0,afftdn=nf=-30,dynaudnorm=f=160:g=8";
        } else {
          // Clean Balanced Studio Vocal Removal
          filterGraph =
            "asplit=2[low][high];[low]lowpass=f=175,volume=0.88[l];[high]highpass=f=175,stereotools=mode=lr>lr:mlev=0.025:slev=1.25,equalizer=f=1150:t=q:w=1.1:g=-4,equalizer=f=2500:t=q:w=1.3:g=-3.5[h];[l][h]amix=inputs=2:normalize=0,afftdn=nf=-28,dynaudnorm=f=150:g=9";
        }

        const runVocalFfmpeg = async (af: string) =>
          execFileAsync(
            "ffmpeg",
            [
              "-y",
              "-i",
              inPath,
              "-map",
              "0:a:0",
              "-vn",
              "-af",
              af,
              "-ar",
              "48000",
              "-ac",
              "2",
              "-c:a",
              "pcm_s16le",
              outPath,
            ],
            { timeout: 90000 }
          );

        const isNoAudioStreamError = (e: unknown): boolean => {
          const stderr =
            e && typeof e === "object" && "stderr" in e
              ? String((e as { stderr?: unknown }).stderr || "")
              : "";
          return /does not contain any stream|matches no streams|Stream map .* matches no streams/i.test(
            stderr
          );
        };

        try {
          await runVocalFfmpeg(filterGraph);
        } catch (primaryErr) {
          if (isNoAudioStreamError(primaryErr)) {
            return res.status(422).json({
              code: "NO_AUDIO_STREAM",
              error: "ឯកសារវីដេអូនេះគ្មានសំឡេង (No Audio Track) សម្រាប់ដកសំឡេងនិយាយទេ។",
            });
          }
          if (strategy === "multiband-midside") {
            strategy = "spectral-mono";
            try {
              await runVocalFfmpeg(spectralMonoFilter);
            } catch (fallbackErr) {
              if (isNoAudioStreamError(fallbackErr)) {
                return res.status(422).json({
                  code: "NO_AUDIO_STREAM",
                  error: "ឯកសារវីដេអូនេះគ្មានសំឡេង (No Audio Track) សម្រាប់ដកសំឡេងនិយាយទេ។",
                });
              }
              throw fallbackErr;
            }
          } else {
            throw primaryErr;
          }
        }

        try {
          fs.rmSync(inPath, { force: true });
        } catch {
          // ignore
        }

        res.setHeader("X-Vocal-Removal-Strategy", strategy);
        await sendValidatedFileStream(
          res,
          outPath,
          "audio/wav",
          44,
          'attachment; filename="apsaradub-clean-bgm-48khz.wav"'
        );
      } catch (err) {
        console.error("Vocal removal error:", err);
        if (!res.headersSent) {
          res.status(500).json({
            error:
              err instanceof Error
                ? `មិនអាចដកសំឡេងនិយាយចេញបាន៖ ${err.message}`
                : "Vocal removal failed.",
          });
        }
      } finally {
        cleanupManagedTempDir(tmpDir);
      }
    }
  );

  // Fallback WAV audio extraction when browser decodeAudioData fails on exotic containers (e.g. MKV/HEVC)
  app.post(
    "/api/audio/extract-wav",
    express.raw({ type: "application/octet-stream", limit: "400mb" }),
    async (req, res) => {
      const tmpDir = createManagedTempDir("apsaradub-wav-");
      try {
        const rawBuf = req.body;
        if (!Buffer.isBuffer(rawBuf) || rawBuf.length < 128) {
          return res.status(400).json({ error: "Empty media payload." });
        }
        const inPath = path.join(tmpDir, "source.media");
        const outPath = path.join(tmpDir, "audio.wav");
        fs.writeFileSync(inPath, rawBuf);
        req.body = undefined;

        try {
          await execFileAsync(
            "ffmpeg",
            [
              "-y",
              "-i",
              inPath,
              "-vn",
              "-ar",
              "48000",
              "-ac",
              "2",
              "-c:a",
              "pcm_s16le",
              outPath,
            ],
            { timeout: 120000 }
          );
        } catch {
          return res.status(204).end();
        }

        try {
          fs.rmSync(inPath, { force: true });
        } catch {
          // ignore
        }

        if (!fs.existsSync(outPath) || fs.statSync(outPath).size < 64) {
          return res.status(204).end();
        }

        await sendValidatedFileStream(res, outPath, "audio/wav", 64);
      } catch (err) {
        console.error("Extract WAV error:", err);
        if (!res.headersSent) {
          res.status(500).json({ error: "Audio extraction failed." });
        }
      } finally {
        cleanupManagedTempDir(tmpDir);
      }
    }
  );

  // Ultra-fast MP4 muxer for WebCodecs H.264 stream + 48kHz mixed WAV (zero re-encode at HD/FHD)
  // Body format: [4-byte uint32LE videoByteLength][video.mp4 bytes][audio.wav bytes]
  app.post(
    "/api/video/mux-fast",
    express.raw({ type: "application/octet-stream", limit: "400mb" }),
    async (req, res) => {
      const tmpDir = createManagedTempDir("apsaradub-mux-");
      try {
        const rawBuf = req.body;
        if (!Buffer.isBuffer(rawBuf) || rawBuf.length < 16) {
          return res.status(400).json({ error: "Mux payload is invalid." });
        }

        const videoLen = rawBuf.readUInt32LE(0);
        if (videoLen < 64 || 4 + videoLen > rawBuf.length) {
          return res.status(400).json({ error: "Invalid video segment length." });
        }

        const videoSlice = rawBuf.subarray(4, 4 + videoLen);
        const audioSlice = rawBuf.subarray(4 + videoLen);

        const clampEven = (val: number) => {
          const clamped = Math.max(360, Math.min(7680, Math.round(val)));
          return clamped % 2 === 0 ? clamped : clamped + 1;
        };
        const targetW = clampEven(Number(getSingleQueryString(req.query.w)) || 1920);
        const targetH = clampEven(Number(getSingleQueryString(req.query.h)) || 1080);
        const canvasW = clampEven(Number(getSingleQueryString(req.query.cw)) || targetW);
        const canvasH = clampEven(Number(getSingleQueryString(req.query.ch)) || targetH);
        const tier = sanitizeExportTier(req.query.tier);
        const speed = getSingleQueryString(req.query.speed).toLowerCase() === "standard" ? "standard" : "turbo";
        const fps = Math.max(24, Math.min(60, Math.round(Number(getSingleQueryString(req.query.fps)) || 30)));

        const videoPath = path.join(tmpDir, "video.mp4");
        const audioPath = path.join(tmpDir, "audio.wav");
        const outPath = path.join(tmpDir, "export.mp4");
        fs.writeFileSync(videoPath, videoSlice);
        const hasAudio = audioSlice.length > 44;
        if (hasAudio) {
          fs.writeFileSync(audioPath, audioSlice);
        }
        req.body = undefined;

        const exactDimensions = canvasW === targetW && canvasH === targetH;
        const args: string[] = ["-y", "-i", videoPath];
        if (hasAudio) {
          args.push("-i", audioPath, "-map", "0:v:0", "-map", "1:a:0");
        } else {
          args.push("-map", "0:v:0");
        }

        if (exactDimensions) {
          // Stream copy video directly — takes ~0.2s without touching pixels
          args.push("-c:v", "copy");
        } else {
          const is8k = tier === "8k" || targetW >= 4320 || targetH >= 4320;
          const scaleFlag = speed === "turbo" ? "bilinear" : is8k ? "bicubic" : "lanczos";
          const vf =
            speed === "standard" && !is8k
              ? `scale=${targetW}:${targetH}:flags=${scaleFlag},unsharp=3:3:0.3:3:3:0.0`
              : `scale=${targetW}:${targetH}:flags=${scaleFlag}`;
          args.push(
            "-vf",
            vf,
            "-vsync",
            "cfr",
            "-r",
            String(fps),
            "-g",
            String(fps * 2),
            "-c:v",
            "libx264",
            "-preset",
            speed === "turbo" ? "ultrafast" : "veryfast",
            ...(speed === "turbo" ? ["-tune", "zerolatency"] : []),
            "-crf",
            speed === "turbo" ? "20" : "18",
            "-threads",
            "0",
            "-pix_fmt",
            "yuv420p"
          );
        }

        if (hasAudio) {
          args.push("-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest");
        }
        args.push("-movflags", "+faststart", outPath);

        await execFileAsync("ffmpeg", args, { timeout: 180000 });

        try {
          fs.rmSync(videoPath, { force: true });
          if (hasAudio) fs.rmSync(audioPath, { force: true });
        } catch {
          // ignore
        }

        await sendValidatedFileStream(
          res,
          outPath,
          "video/mp4",
          256,
          `attachment; filename="apsaradub-${tier}-${targetW}x${targetH}.mp4"`
        );
      } catch (err) {
        console.error("Fast MP4 mux error:", err);
        if (!res.headersSent) {
          res.status(500).json({
            error: err instanceof Error ? err.message : "Fast MP4 mux failed.",
          });
        }
      } finally {
        cleanupManagedTempDir(tmpDir);
      }
    }
  );

  // Transcode & upscale browser-rendered MediaRecorder fallback video to crisp MP4 (H.264 + AAC 48kHz)
  app.post(
    "/api/video/transcode",
    express.raw({ type: "application/octet-stream", limit: "400mb" }),
    async (req, res) => {
      const tmpDir = createManagedTempDir("apsaradub-mp4-");
      try {
        const rawBuf = req.body;
        if (!Buffer.isBuffer(rawBuf) || rawBuf.length < 256) {
          return res.status(400).json({ error: "Video payload is empty." });
        }

        const rawW = Number(getSingleQueryString(req.query.w)) || 1920;
        const rawH = Number(getSingleQueryString(req.query.h)) || 1080;
        const clampEven = (val: number) => {
          const clamped = Math.max(360, Math.min(7680, Math.round(val)));
          return clamped % 2 === 0 ? clamped : clamped + 1;
        };
        const targetW = clampEven(rawW);
        const targetH = clampEven(rawH);
        const tier = sanitizeExportTier(req.query.tier);
        const speed = getSingleQueryString(req.query.speed).toLowerCase() === "standard" ? "standard" : "turbo";
        const fps = Math.max(24, Math.min(60, Math.round(Number(getSingleQueryString(req.query.fps)) || 30)));
        const is8k = tier === "8k" || targetW >= 4320 || targetH >= 4320;
        const is4k = !is8k && (tier === "4k" || targetW >= 2160 || targetH >= 2160);
        const is2k = !is8k && !is4k && (tier === "2k" || targetW >= 1440 || targetH >= 1440);

        const inPath = path.join(tmpDir, "render.media");
        const outPath = path.join(tmpDir, "export.mp4");
        fs.writeFileSync(inPath, rawBuf);
        req.body = undefined;

        let srcW = 0;
        let srcH = 0;
        try {
          const { stdout } = await execFileAsync(
            "ffprobe",
            [
              "-v",
              "error",
              "-select_streams",
              "v:0",
              "-show_entries",
              "stream=width,height",
              "-of",
              "csv=p=0",
              inPath,
            ],
            { timeout: 10000 }
          );
          const parts = stdout.trim().split(",");
          srcW = Number(parts[0]) || 0;
          srcH = Number(parts[1]) || 0;
        } catch {
          // Proceed with transcode if ffprobe fails
        }

        const exactSize = srcW === targetW && srcH === targetH;
        const args: string[] = ["-y", "-i", inPath];

        if (!exactSize) {
          const scaleFlag =
            speed === "turbo" ? "bilinear" : is8k ? "bicubic" : "lanczos";
          const vf =
            speed === "standard" && (is2k || is4k)
              ? `scale=${targetW}:${targetH}:flags=${scaleFlag},unsharp=3:3:0.3:3:3:0.0`
              : `scale=${targetW}:${targetH}:flags=${scaleFlag}`;
          args.push("-vf", vf);
        }
        const preset =
          speed === "turbo"
            ? "ultrafast"
            : is8k || is4k
            ? "ultrafast"
            : "veryfast";
        const crf = speed === "turbo" || is8k ? "20" : "18";
        args.push(
          "-vsync",
          "cfr",
          "-r",
          String(fps),
          "-g",
          String(fps * 2),
          "-c:v",
          "libx264",
          "-preset",
          preset,
          ...(speed === "turbo" ? ["-tune", "zerolatency"] : []),
          "-crf",
          crf,
          "-threads",
          "0",
          "-pix_fmt",
          "yuv420p"
        );

        args.push(
          "-movflags",
          "+faststart",
          "-c:a",
          "aac",
          "-b:a",
          "192k",
          "-ar",
          "48000",
          outPath
        );

        await execFileAsync("ffmpeg", args, { timeout: 180000 });

        try {
          fs.rmSync(inPath, { force: true });
        } catch {
          // ignore
        }

        await sendValidatedFileStream(
          res,
          outPath,
          "video/mp4",
          256,
          `attachment; filename="apsaradub-${tier}-${targetW}x${targetH}.mp4"`
        );
      } catch (err) {
        console.error("Video MP4 transcode error:", err);
        if (!res.headersSent) {
          res.status(500).json({
            error: err instanceof Error ? err.message : "MP4 transcode failed.",
          });
        }
      } finally {
        cleanupManagedTempDir(tmpDir);
      }
    }
  );

  // Keyless Batch Translation (preserves full word-by-word meaning & returns segmented words + pairs)
  app.post("/api/stt/translate", async (req, res) => {
    try {
      const { lines, sourceLang = "auto", targetLang = "km", wordByWord = true } = req.body ?? {};
      if (!Array.isArray(lines) || lines.length === 0) {
        return res.status(400).json({ error: "Transcript lines are required." });
      }
      const normalizedLines = lines.map((l: { id?: string; text?: string }, idx: number) => ({
        id: String(l.id || `line_${idx}`),
        text: String(l.text || ""),
      }));
      const srcStr = String(sourceLang || "auto");
      const dstStr = String(targetLang || "km").trim().toLowerCase() || "km";
      const [map, pairsMap] = await Promise.all([
        translateLinesKeylessBatch(normalizedLines, srcStr, dstStr),
        wordByWord && dstStr === "km"
          ? translateWordPairsKeyless(normalizedLines, srcStr, "km").catch(
              () => new Map<string, SttWordPair[]>()
            )
          : Promise.resolve(new Map<string, SttWordPair[]>()),
      ]);
      res.json({
        translations: normalizedLines.map((line) => {
          const rawTranslated = map.get(line.id) || line.text;
          const translatedText =
            dstStr === "km"
              ? normalizeKhmerOrthography(rawTranslated)
              : rawTranslated;
          const det = detectDetailedLanguage(line.text);
          const segmentedWords = segmentSourceWords(line.text);
          const wordPairs = pairsMap.get(line.id);
          return {
            id: line.id,
            translatedText,
            detectedLanguage: det.code,
            detectedLanguageLabel: det.labelKh,
            languageConfidence: det.confidence,
            segmentedWords,
            ...(wordPairs && wordPairs.length > 0 ? { wordPairs } : {}),
          };
        }),
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Translation failed.",
      });
    }
  });

  // Keyless Google Docs Voice Typing: Language ID + Word Segmentation + Full Word-by-Word Khmer Translation
  app.post("/api/stt/voice-typing-translate", async (req, res) => {
    try {
      const {
        text = "",
        sourceLang = "auto",
        targetLang = "km",
        segments,
      } = req.body ?? {};
      const cleanText = String(text || "").trim();
      const hasSegments = Array.isArray(segments) && segments.length > 0;
      if (!cleanText && !hasSegments) {
        return res.status(400).json({ error: "Text or transcript segments are required." });
      }
      const src = String(sourceLang || "auto");
      const dst = String(targetLang || "km").trim().toLowerCase() || "km";

      if (hasSegments) {
        const segmentItems: Array<{ id: string; text: string }> = segments.map(
          (s: { id?: string; text?: string }, idx: number) => ({
            id: String(s.id || `vt_${idx}`),
            text: String(s.text || "").trim(),
          })
        );
        const nonEmpty = segmentItems.filter((s) => s.text.length > 0);
        const results = await Promise.all(
          nonEmpty.map(async (seg) => ({
            id: seg.id,
            ...(await segmentAndTranslateWordByWordKeyless(seg.text, src, dst)),
          }))
        );
        const combinedOrig = nonEmpty.map((s) => s.text).join(" ");
        const combinedDet = detectDetailedLanguage(combinedOrig);
        return res.json({
          requiresApiKey: false,
          originalText: combinedOrig,
          detectedLanguage: src !== "auto" ? src.split("-")[0] : combinedDet.code,
          detectedLanguageLabel:
            src !== "auto" ? getLanguageInfoMeta(src).labelKh : combinedDet.labelKh,
          detectedLanguageNative:
            src !== "auto" ? getLanguageInfoMeta(src).nativeLabel : combinedDet.nativeLabel,
          languageConfidence: combinedDet.confidence,
          scripts: combinedDet.scripts,
          segmentedWords: results.flatMap((r) => r.segmentedWords),
          wordPairs: results.flatMap((r) => r.wordPairs),
          khmerText: results.map((r) => r.khmerText).filter(Boolean).join(" "),
          items: results,
        });
      }

      const result = await segmentAndTranslateWordByWordKeyless(cleanText, src, dst);
      return res.json({
        requiresApiKey: false,
        ...result,
      });
    } catch (err) {
      return res.status(500).json({
        error: err instanceof Error ? err.message : "Voice typing translation failed.",
      });
    }
  });

  // Keyless Audio/Video Transcription + Word Segmentation + Clear Language Detection + Full Word-by-Word Khmer Translation
  app.post(
    "/api/stt/transcribe-file",
    express.raw({ type: "application/octet-stream", limit: "250mb" }),
    async (req, res) => {
      try {
        const rawBuf = req.body;
        if (!Buffer.isBuffer(rawBuf) || rawBuf.length < 64) {
          return res.status(400).json({ error: "Empty audio/video file payload." });
        }
        const ext = sanitizeAudioExtHint(getSingleQueryString(req.query.ext), ".wav");
        const rawLang = getSingleQueryString(req.query.lang) || "auto";
        const targetLangRaw = (getSingleQueryString(req.query.targetLang) || "km").toLowerCase();
        const rawTier = getSingleQueryString(req.query.tier) || "auto";
        const rawMode = getSingleQueryString(req.query.mode) || "balanced";

        const sttLang: SttLanguage =
          rawLang === "km" ||
          rawLang === "zh" ||
          rawLang === "en" ||
          rawLang === "th" ||
          rawLang === "vi" ||
          rawLang === "ja" ||
          rawLang === "ko"
            ? rawLang
            : "auto";
        const whisperModel: WhisperModelTier =
          rawTier === "whisper-large-v3" ||
          rawTier === "whisper-turbo" ||
          rawTier === "whisper-base"
            ? rawTier
            : "auto";
        const modelMode =
          rawMode === "accurate" ? "accurate" : rawMode === "fast" ? "fast" : "balanced";
        const translateTo =
          targetLangRaw === "en" || targetLangRaw === "zh" || targetLangRaw === "none"
            ? targetLangRaw
            : "km";

        const decoded = await decodeMediaBufferTo16kPcm(rawBuf, ext);
        const sttResult = await transcribeAudioKeyless({
          pcm: decoded.pcm,
          durationSec: decoded.durationSec,
          language: sttLang,
          modelMode,
          whisperModel,
          diarize: true,
          dramaNaming: true,
          translateTo,
          longPhraseMode: false,
        });

        const fullOriginalText = sttResult.segments.map((s) => s.text).filter(Boolean).join(" ");
        const det = detectDetailedLanguage(fullOriginalText);
        const effectiveLang =
          sttResult.languageUsed && sttResult.languageUsed !== "auto"
            ? sttResult.languageUsed
            : det.code;
        const langMeta = getLanguageInfoMeta(effectiveLang);

        return res.json({
          requiresApiKey: false,
          durationSec: sttResult.durationSec,
          modelUsed: sttResult.modelUsed,
          detectedLanguage: effectiveLang,
          detectedLanguageLabel: langMeta.labelKh,
          detectedLanguageNative: langMeta.nativeLabel,
          languageConfidence: det.confidence,
          scripts: det.scripts,
          originalText: fullOriginalText,
          khmerText: sttResult.segments
            .map((s) => s.translatedText || "")
            .filter(Boolean)
            .join(" "),
          segmentedWords: segmentSourceWords(fullOriginalText),
          wordPairs: sttResult.segments.flatMap((s) => s.wordPairs || []),
          speakers: sttResult.speakers,
          segments: sttResult.segments,
        });
      } catch (err) {
        const formatted = parseFriendlyApiError(err);
        return res.status(formatted.statusCode || 500).json({
          error: formatted.message,
        });
      }
    }
  );

  // Serve persisted Custom Cloned Voice WAV samples safely
  app.get("/assets/custom-voices/:filename", (req, res) => {
    const filename = String(req.params.filename || "");
    if (!isValidCustomVoiceFilename(filename)) {
      return res.status(400).json({ error: "Invalid voice filename." });
    }
    const absPath = resolveContainedFilePath(getCustomVoicesDir(), filename);
    if (!absPath || !fs.existsSync(absPath)) {
      return res.status(404).json({ error: "Custom voice audio not found." });
    }
    const stat = fs.statSync(absPath);
    res.setHeader("Content-Type", "audio/wav");
    res.setHeader("Content-Length", String(stat.size));
    res.setHeader("Cache-Control", "public, max-age=86400");
    const stream = fs.createReadStream(absPath);
    const cleanup = () => stream.destroy();
    req.on("close", cleanup);
    res.on("close", cleanup);
    res.on("error", cleanup);
    stream.on("error", () => {
      if (!res.headersSent) {
        res.status(500).json({ error: "Failed reading custom voice audio." });
      } else {
        res.destroy();
      }
    });
    stream.pipe(res);
  });

  // Kiri-Style Keyless Voice Cloning: List saved custom cloned voices
  app.get("/api/voice-clone/list", (_req, res) => {
    try {
      res.json({ voices: listCustomVoices() });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "Failed listing custom cloned voices.",
      });
    }
  });

  // Kiri-Style Keyless Voice Cloning: Analyze uploaded/recorded sample (waveform, acoustic gender/pitch, preview WAV)
  app.post(
    "/api/voice-clone/analyze-sample",
    express.raw({ type: "application/octet-stream", limit: "150mb" }),
    async (req, res) => {
      try {
        const rawBuf = req.body;
        if (!Buffer.isBuffer(rawBuf) || rawBuf.length < 64) {
          return res.status(400).json({ error: "Empty audio sample payload." });
        }
        const ext = sanitizeAudioExtHint(getSingleQueryString(req.query.ext), ".wav");
        const prepared = await prepareCleanCloneSampleWav({
          inputBuffer: rawBuf,
          extHint: ext,
          maxDurationSec: 60,
        });
        req.body = undefined;
        res.json({
          durationSec: prepared.durationSec,
          waveformPeaks: prepared.waveformPeaks,
          pitchHz: prepared.pitchHz,
          detectedGender: prepared.detectedGender,
          detectedAgeGroup: prepared.detectedAgeGroup,
          wavBase64: prepared.wavBuffer.toString("base64"),
        });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : "Failed analyzing voice sample.",
        });
      }
    }
  );

  // Kiri-Style Keyless Voice Cloning: Create & persist custom voice clone (automatic Whisper refText + 48kHz clean WAV + background VoxCPM2 upload)
  app.post(
    "/api/voice-clone/create",
    express.raw({ type: "application/octet-stream", limit: "150mb" }),
    async (req, res) => {
      try {
        let rawBuf: Buffer;
        let ext = ".wav";
        let name = "";
        let gender: "auto" | "female" | "male" = "auto";
        let ageGroup: "auto" | "child" | "teen" | "adult" | "senior" = "auto";
        let languageHint: SttLanguage = "auto";
        let refText = "";
        let trimStartSec: number | undefined;
        let trimEndSec: number | undefined;
        let autoTranscribe = true;

        if (Buffer.isBuffer(req.body)) {
          rawBuf = req.body;
          ext = sanitizeAudioExtHint(getSingleQueryString(req.query.ext), ".wav");
          name = getSingleQueryString(req.query.name).trim();
          const g = getSingleQueryString(req.query.gender) || "auto";
          gender = g === "female" || g === "male" ? g : "auto";
          const a = getSingleQueryString(req.query.ageGroup) || "auto";
          ageGroup =
            a === "child" || a === "teen" || a === "adult" || a === "senior" ? a : "auto";
          languageHint = (getSingleQueryString(req.query.language) as SttLanguage) || "auto";
          refText = getSingleQueryString(req.query.refText).trim();
          const ts = Number(getSingleQueryString(req.query.trimStartSec));
          const te = Number(getSingleQueryString(req.query.trimEndSec));
          if (Number.isFinite(ts) && ts >= 0) trimStartSec = ts;
          if (Number.isFinite(te) && te > 0) trimEndSec = te;
          autoTranscribe = (getSingleQueryString(req.query.autoTranscribe) || "true") !== "false";
          req.body = undefined;
        } else {
          const body = (req.body ?? {}) as Record<string, unknown>;
          const b64 = stripAudioBase64DataUriPrefix(body.audioBase64);
          if (!b64) {
            return res.status(400).json({ error: "Audio sample payload is required." });
          }
          rawBuf = Buffer.from(b64, "base64");
          ext = sanitizeAudioExtHint(body.ext, ".wav");
          name = String(body.name || "").trim();
          const g = String(body.gender || "auto");
          gender = g === "female" || g === "male" ? g : "auto";
          const a = String(body.ageGroup || "auto");
          ageGroup =
            a === "child" || a === "teen" || a === "adult" || a === "senior" ? a : "auto";
          languageHint = (String(body.language || "auto") as SttLanguage) || "auto";
          refText = String(body.refText || "").trim();
          if (typeof body.trimStartSec === "number") trimStartSec = body.trimStartSec;
          if (typeof body.trimEndSec === "number") trimEndSec = body.trimEndSec;
          autoTranscribe = body.autoTranscribe !== false;
        }

        if (rawBuf.length < 128) {
          return res.status(400).json({ error: "Audio sample is empty." });
        }

        const record = await createCustomClonedVoice({
          inputBuffer: rawBuf,
          extHint: ext,
          name,
          gender,
          ageGroup,
          languageHint,
          refText,
          trimStartSec,
          trimEndSec,
          autoTranscribe,
        });

        // Pre-warm upload onto VoxCPM2 Zero-Shot server in background so first generation is instant
        const absWavPath = resolveCustomVoicePath(record.sampleUrl);
        if (absWavPath) {
          void uploadAudioToGradioSpace(VOXCPM_PRIMARY_URL, absWavPath).catch(() => {});
        }

        res.json({ voice: record });
      } catch (err) {
        console.error("Voice clone create error:", err);
        res.status(500).json({
          error: err instanceof Error ? err.message : "Failed creating cloned voice.",
        });
      }
    }
  );

  // Update saved custom cloned voice metadata
  app.patch("/api/voice-clone/:id", (req, res) => {
    const id = String(req.params.id || "");
    const updated = updateCustomVoiceMetadata(id, req.body ?? {});
    if (!updated) {
      return res.status(404).json({ error: "Cloned voice not found." });
    }
    res.json({ voice: updated });
  });

  // Delete saved custom cloned voice
  app.delete("/api/voice-clone/:id", (req, res) => {
    const id = String(req.params.id || "");
    const removed = deleteCustomVoice(id);
    if (!removed) {
      return res.status(404).json({ error: "Cloned voice not found." });
    }
    res.json({ deleted: true, id });
  });

  // Kiri-Style Keyless Voice Cloning: Synthesize speech from cloned voice (WAV or MP3 + speed/pitch control)
  app.post("/api/voice-clone/generate", async (req, res) => {
    try {
      const {
        voiceId = "",
        voiceName = "Cloned Voice",
        sampleUrl = "",
        refText = "",
        gender = "female",
        ageGroup = "adult",
        ageYears,
        text = "",
        emotion = "natural",
        breathLevel = "natural",
        preset = "storyteller",
        style = "",
        persona = "",
        engine = "auto",
        localServerUrl = "",
        voxCpm2Model = "",
        listenModelProfile = "",
        geminiTtsModel = "",
        speedRate = 1.0,
        pitchSemitones = 0,
        outputFormat = "mp3",
      } = req.body ?? {};

      const rawCloneText = String(text || "").trim();
      const cleanText = sanitizeTextForSpeech(rawCloneText);
      if (!cleanText) {
        return res.status(400).json({ error: "សូមបញ្ចូលអត្ថបទដើម្បីបង្កើតសំឡេង។" });
      }

      const customVoice = voiceId ? getCustomVoiceById(String(voiceId)) : undefined;
      const effectiveSampleUrl = customVoice?.sampleUrl || String(sampleUrl || "");
      const effectiveRefText = customVoice?.refText || String(refText || "");
      const effectiveVoiceName = customVoice?.name || String(voiceName || "Custom Clone");
      const effectiveGender = customVoice?.gender || String(gender || "female");
      const effectiveAgeGroup = customVoice?.ageGroup || String(ageGroup || "adult");

      const synthResult = await (async () => {
        const result = await synthesizeSingleCueOnServer({
          text: rawCloneText,
          voiceName: effectiveVoiceName,
          sampleUrl: effectiveSampleUrl,
          refText: effectiveRefText,
          gender: effectiveGender,
          ageGroup: effectiveAgeGroup,
          ageYears: customVoice?.ageYears ?? ageYears,
          emotion,
          breathLevel,
          preset,
          style,
          persona: customVoice?.conversationalPersona || persona,
          engine,
          localServerUrl: localServerUrl ? String(localServerUrl) : undefined,
          voxCpm2Model: voxCpm2Model ? String(voxCpm2Model) : undefined,
          listenModelProfile: listenModelProfile ? String(listenModelProfile) : undefined,
          geminiTtsModel: geminiTtsModel ? String(geminiTtsModel) : undefined,
          targetPitchHz: customVoice?.pitchHz,
        } as SynthesizeCueInput & { targetPitchHz?: number });
        return result;
      })();

      let finalWavBuf: Buffer = Buffer.from(synthResult.audioBase64, "base64");
      const numSpeed = Number(speedRate) || 1.0;
      const numPitch = Number(pitchSemitones) || 0;
      if (Math.abs(numSpeed - 1.0) >= 0.015 || Math.abs(numPitch) >= 0.15) {
        finalWavBuf = await applySpeedAndPitchToWav(finalWavBuf, numSpeed, numPitch);
      }

      const finalDurationSec = getWavDurationSec(finalWavBuf);
      const wantMp3 = String(outputFormat).toLowerCase() === "mp3";
      if (wantMp3) {
        const mp3Buf = await transcodeWavToMp3(finalWavBuf);
        return res.json({
          audioBase64: mp3Buf.toString("base64"),
          mimeType: "audio/mpeg",
          format: "mp3",
          wavBase64: finalWavBuf.toString("base64"),
          durationSec: finalDurationSec,
          engineUsed: synthResult.engineUsed,
          voiceName: effectiveVoiceName,
          fallbackReason: synthResult.fallbackReason,
        });
      }

      res.json({
        audioBase64: finalWavBuf.toString("base64"),
        mimeType: "audio/wav",
        format: "wav",
        durationSec: finalDurationSec,
        engineUsed: synthResult.engineUsed,
        voiceName: effectiveVoiceName,
        fallbackReason: synthResult.fallbackReason,
      });
    } catch (err) {
      const explicitCode = (err as { statusCode?: number })?.statusCode;
      const formatted = parseFriendlyApiError(err);
      const status = explicitCode || formatted.statusCode;
      if (status === 400 || status === 403 || status === 429 || status === 503) {
        console.warn("Voice clone generate notice:", formatted.message);
      } else {
        console.error("Voice clone generate error:", err);
      }
      res.status(status).json({ error: formatted.message });
    }
  });

  // Keyless OpenAI Whisper (whisper-large-v3 / whisper-turbo / whisper-base) Status & Auto-Connect
  app.get("/api/whisper/status", (_req, res) => {
    res.json({
      ...getKeylessWhisperStatus(),
      geminiConfigured: Boolean(getGeminiApiKey()),
    });
  });

  app.post("/api/whisper/connect", async (req, res) => {
    try {
      const rawTier = String(req.body?.tier || req.body?.whisperModel || "auto");
      const rawProfile = String(req.body?.profile || "");
      const speedMode = String(req.body?.speedMode || "lightning");
      const tier: WhisperModelTier =
        rawTier === "whisper-large-v3" || rawTier === "whisper-turbo" || rawTier === "whisper-base"
          ? rawTier
          : rawProfile
          ? resolveWhisperTierFromProfile(rawProfile)
          : "auto";
      const modelMode =
        speedMode === "accurate" ? "accurate" : speedMode === "lightning" ? "fast" : "balanced";
      const result = await connectKeylessWhisper(tier, modelMode);
      res.json(result);
    } catch (err) {
      const formatted = parseFriendlyApiError(err);
      res.status(formatted.statusCode || 500).json({
        ok: false,
        requiresApiKey: false,
        error: formatted.message,
        status: getKeylessWhisperStatus(),
      });
    }
  });

  // Social-Video-Downloader API routes (TikTok, Douyin, Bilibili, Kuaishou, YouTube, ShortDrama)
  app.post("/api/ai/branded-thumbnail", (req, res) => {
    void handleAiThumbnail(req, res);
  });
  app.post("/api/translate", (req, res) => {
    void handleSocialTranslateRequest(req, res);
  });
  app.use(async (req, res, next) => {
    if (req.url && req.url.startsWith("/api/")) {
      try {
        const handled = await handleSocialDownloaderApiRequest(req, res);
        if (handled) return;
      } catch (err) {
        next(err);
        return;
      }
    }
    next();
  });

  // Never let unmatched /api routes or Express body-parser errors return HTML <!doctype ...>
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });

  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (req.path.startsWith("/api")) {
        if (res.headersSent) return;
        const errObj = err as { status?: number; statusCode?: number };
        const status = Number(errObj?.status || errObj?.statusCode || 500);
        const message =
          err instanceof Error ? err.message : "Internal API error";
        res
          .status(status >= 400 && status < 600 ? status : 500)
          .json({ error: message });
        return;
      }
      next(err);
    }
  );

  const httpServer = http.createServer(app);
  httpServer.keepAliveTimeout = 65_000;
  httpServer.headersTimeout = 66_000;
  httpServer.requestTimeout = 300_000;

  if (!IS_PROD) {
    const { createServer } = await import("vite");
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: null,
        allowedHosts: true,
        ws: {
          server: httpServer,
          path: "/__vite_ws",
        },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.method !== "GET" || req.path.startsWith("/api/")) {
        return next();
      }
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  const wss = new WebSocketServer({ noServer: true, maxPayload: 2 * 1024 * 1024 });
  httpServer.on("upgrade", (req, socket, head) => {
    try {
      const url = new URL(req.url || "/", "http://localhost");
      if (url.pathname === "/api/live-listen") {
        wss.handleUpgrade(req, socket, head, (ws) => {
          wss.emit("connection", ws, req);
        });
        return;
      }
      if (url.pathname.startsWith("/__vite_ws")) {
        return;
      }
    } catch {
      // ignore malformed URL
    }
    socket.destroy();
  });

  const translateLivePhraseToKhmer = async (
    text: string,
    genre: string,
    recentTurns: Array<{ originalText: string; khmerText?: string }> = []
  ): Promise<{ khmerText: string; emotion: string }> => {
    const clean = text.trim();
    if (!clean) return { khmerText: "", emotion: "natural" };
    const priorHistory =
      recentTurns.length > 0
        ? `Previous dialogue turns (keep pronouns, honorifics & storyline continuity consistent; DO NOT repeat prior turns):\n${recentTurns
            .slice(-5)
            .map((t) =>
              t.khmerText
                ? `- "${t.originalText}" => "${t.khmerText}"`
                : `- "${t.originalText}"`
            )
            .join("\n")}\n\n`
        : "";
    const liveSysPrompt = `Translate this spoken drama phrase into concise, natural spoken Cambodian Khmer conversation dialogue (${getDramaGenrePrompt(
      genre
    )}) that connects smoothly with the previous turns like real characters in the storyline (consistent pronouns, hierarchy, and reply intent; NEVER literal word-for-word translation; NEVER output Thai script). Return JSON { "km": string, "m": "natural"|"happy_laugh"|"comedic_funny"|"stern_firm"|"sad_tearful"|"angry_intense"|"surprised_gasp" }.`;
    for (const model of [GEMINI_HYDROGEN_MODEL, GEMINI_FLASH_LITE_MODEL] as const) {
      if (geminiQuotaTracker.isCoolingDown(model)) continue;
      try {
        const resp = await getAi().models.generateContent({
          model,
          contents: `${priorHistory}Current spoken phrase to translate:\n"${clean}"`,
          config: {
            httpOptions: { timeout: 15000 },
            systemInstruction: liveSysPrompt,
            thinkingConfig: {
              thinkingLevel: resolveSafeThinkingLevel(
                model,
                model === GEMINI_HYDROGEN_MODEL ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL
              ),
            },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                km: { type: Type.STRING },
                m: { type: Type.STRING },
              },
              required: ["km", "m"],
            },
          },
        });
        const parsed = JSON.parse(resp.text || "{}") as { km?: string; m?: string };
        const km = polishKhmerDramaPhrasing(
          stripStrayThaiFromKhmer(String(parsed.km || clean).trim())
        );
        return {
          khmerText: km || clean,
          emotion: EMOTION_DIRECTIONS[String(parsed.m || "")] ? String(parsed.m) : "natural",
        };
      } catch (err) {
        if (isDailyQuotaError(err)) {
          geminiQuotaTracker.markDailyQuotaExhausted(model, err);
        }
      }
    }
    return { khmerText: clean, emotion: "natural" };
  };

  wss.on("connection", async (clientWs, req) => {
    clientWs.on("error", () => {
      // suppress socket crash on abrupt client disconnect
    });
    const sendWs = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    const reqUrl = new URL(req.url || "/api/live-listen", "http://localhost");
    const profile = String(reqUrl.searchParams.get("profile") || "smart_auto");
    const genre = String(reqUrl.searchParams.get("genre") || "palace");
    let monitorAudio = reqUrl.searchParams.get("monitorAudio") === "true";
    let allowTranslation = reqUrl.searchParams.get("allowTranslation") !== "false";
    const linkedTts = resolveGeminiTtsModelOrder({ listenModelProfileRaw: profile });

    const startKeylessWhisperLive = (requestedTier: WhisperModelTier) => {
      const liveSessionKey = `live_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const tierLabel =
        requestedTier === "auto"
          ? "OpenAI Whisper Auto (large-v3 / turbo / base · គ្មាន API Key)"
          : `OpenAI ${requestedTier} (គ្មាន API Key)`;
      let closedLive = false;
      let pcmFrames: Float32Array[] = [];
      let totalSamples = 0;
      let speechActive = false;
      let silenceSamples = 0;
      let flushQueue = Promise.resolve();

      const flushUtterancePcm = () => {
        if (closedLive || pcmFrames.length === 0 || totalSamples < 4800) {
          pcmFrames = [];
          totalSamples = 0;
          speechActive = false;
          silenceSamples = 0;
          return;
        }
        const frames = pcmFrames;
        const len = totalSamples;
        pcmFrames = [];
        totalSamples = 0;
        speechActive = false;
        silenceSamples = 0;

        flushQueue = flushQueue.then(async () => {
          if (closedLive) return;
          const merged = new Float32Array(len);
          let off = 0;
          for (const f of frames) {
            merged.set(f, off);
            off += f.length;
          }
          const durSec = Number((merged.length / 16000).toFixed(2));
          sendWs({ type: "interaction_status", status: "IDLE" });
          sendWs({ type: "interim", text: `កំពុងបម្លែងសំឡេង (${requestedTier})...` });
          try {
            const stt = await transcribeAudioKeyless({
              pcm: merged,
              durationSec: durSec,
              language: "auto",
              sessionKey: liveSessionKey,
              modelMode: "fast",
              whisperModel: requestedTier,
              diarize: false,
              translateTo: allowTranslation ? "km" : "none",
              customBatchTranslator: allowTranslation
                ? createWhisperWordByWordTranslator("fast", genre)
                : undefined,
            });
            for (const seg of stt.segments) {
              const orig = sanitizeTranscriptText(seg.text);
              if (!orig) continue;
              const km = allowTranslation
                ? normalizeKhmerOrthography(sanitizeTranscriptText(stripStrayThaiFromKhmer(seg.translatedText || orig)))
                : "";
              sendWs({
                type: "cue_final",
                originalText: orig,
                khmerText: km,
                ...(seg.wordPairs && seg.wordPairs.length > 0 ? { wordPairs: seg.wordPairs } : {}),
                speakerGender: seg.speakerGender,
                emotion: "natural",
                durationSec: Math.max(1.2, Number((seg.endSec - seg.startSec).toFixed(2))),
                resolvedModel: stt.modelUsed,
                linkedTtsModel: linkedTts.primaryTtsModel,
              });
            }
          } catch (err) {
            sendWs({
              type: "error",
              message: parseFriendlyApiError(err).message,
            });
          } finally {
            sendWs({ type: "interim", text: "" });
          }
        });
      };

      void connectKeylessWhisper(requestedTier, "fast")
        .then((conn) => {
          if (closedLive) return;
          sendWs({
            type: "ready",
            profile,
            resolvedModel: conn.repoId,
            routeLabel: `${tierLabel} · ${conn.tier}`,
            linkedTtsModel: linkedTts.primaryTtsModel,
          });
        })
        .catch((err) => {
          if (closedLive) return;
          sendWs({
            type: "error",
            message: parseFriendlyApiError(err).message,
          });
        });

      clientWs.on("message", (raw) => {
        if (closedLive) return;
        try {
          const msg = JSON.parse(raw.toString()) as {
            type?: string;
            audio?: string;
            allowTranslation?: boolean;
          };
          if (msg.type === "audio" && msg.audio) {
            const buf = Buffer.from(msg.audio, "base64");
            const samples = Math.floor(buf.length / 2);
            if (samples <= 0) return;
            const f32 = new Float32Array(samples);
            let sumSq = 0;
            for (let i = 0; i < samples; i++) {
              const v = buf.readInt16LE(i * 2) / 32768;
              f32[i] = v;
              sumSq += v * v;
            }
            const rms = Math.sqrt(sumSq / samples);
            if (rms >= 0.015) {
              if (!speechActive) {
                speechActive = true;
                sendWs({ type: "interaction_status", status: "IN_PROGRESS" });
                sendWs({ type: "interim", text: "កំពុងស្តាប់ (OpenAI Whisper)..." });
              }
              silenceSamples = 0;
              pcmFrames.push(f32);
              totalSamples += samples;
            } else if (speechActive) {
              silenceSamples += samples;
              pcmFrames.push(f32);
              totalSamples += samples;
              if (silenceSamples >= 13600) {
                flushUtterancePcm();
              }
            }
            if (totalSamples >= 16000 * 9) {
              flushUtterancePcm();
            }
          } else if (msg.type === "config" && typeof msg.allowTranslation === "boolean") {
            allowTranslation = msg.allowTranslation;
          } else if (msg.type === "flush") {
            flushUtterancePcm();
          }
        } catch {
          // ignore malformed frames
        }
      });

      clientWs.on("close", () => {
        closedLive = true;
        pcmFrames = [];
        totalSamples = 0;
      });
    };

    if (isKeylessSttProfile(profile)) {
      startKeylessWhisperLive(resolveWhisperTierFromProfile(profile));
      return;
    }
    if (!getGeminiApiKey()) {
      if (isStrictGeminiSttProfile(profile)) {
        sendWs({ type: "error", message: MISSING_GEMINI_KEY_ERROR });
        clientWs.close();
        return;
      }
      startKeylessWhisperLive(resolveWhisperTierFromProfile(profile));
      return;
    }

    type LiveSpec = {
      model: "gemini-4-live" | "gemini-4-live-translate" | "gemini-3.5-transcribe-live";
      routeLabel: string;
      config: Record<string, unknown>;
    };

    const buildLiveSpec = (targetProfile: string): LiveSpec => {
      if (!allowTranslation) {
        return {
          model: "gemini-3.5-transcribe-live",
          routeLabel: "Gemini 3.5 Transcribe Live · ហាមបកប្រែ",
          config: {
            responseModalities: [Modality.TEXT],
            inputAudioTranscription: {
              languageCodes: [],
            },
          },
        };
      }
      switch (targetProfile) {
        case "gemini_3_5_transcribe_live":
          return {
            model: "gemini-3.5-transcribe-live",
            routeLabel: "Gemini 3.5 Transcribe Live",
            config: {
              responseModalities: [Modality.TEXT],
              inputAudioTranscription: {
                languageCodes: [],
              },
            },
          };
        case "gemini_4_live_translate":
        case "gemini_3_5_live_translate":
          return {
            model: "gemini-4-live-translate",
            routeLabel:
              targetProfile === "gemini_3_5_live_translate"
                ? "Gemini 3.5 Live Translate"
                : "Gemini 4 Live Translate",
            config: {
              responseModalities: [Modality.AUDIO],
              inputAudioTranscription: {},
              outputAudioTranscription: {},
              translationConfig: {
                targetLanguageCode: "km",
                echoTargetLanguage: false,
              },
            },
          };
        case "gemini_3_8_live_thinking":
          return {
            model: "gemini-4-live",
            routeLabel: "Gemini 3.8 Live Extended Thinking",
            config: {
              responseModalities: [Modality.AUDIO],
              thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
              inputAudioTranscription: {},
              outputAudioTranscription: {},
              systemInstruction: `You are a Khmer drama live listening & dubbing assistant (${getDramaGenrePrompt(
                genre
              )}). Listen carefully and respond briefly with natural spoken Cambodian Khmer dubbing translation.`,
            },
          };
        case "gemini_2_5_flash_native_audio":
          return {
            model: "gemini-4-live",
            routeLabel: "Gemini 2.5 Flash Native Audio Dialog",
            config: {
              responseModalities: [Modality.AUDIO],
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              inputAudioTranscription: {},
              outputAudioTranscription: {},
              systemInstruction: `Respond as an intimate native-audio conversational Khmer dialog interpreter (${getDramaGenrePrompt(
                genre
              )}). Keep every line warm, expressive, and natural for immediate Khmer dubbing.`,
            },
          };
        case "gemini_robotics_er_2_preview":
          return {
            model: "gemini-4-live",
            routeLabel: "Gemini Robotics ER 2 Preview",
            config: {
              responseModalities: [Modality.AUDIO],
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              inputAudioTranscription: {},
              outputAudioTranscription: {},
              systemInstruction: `Listen with embodied scene-and-action reasoning (${getDramaGenrePrompt(
                genre
              )}). Translate spoken lines and implied scene cues concisely into natural Cambodian Khmer voiceover.`,
            },
          };
        case "gemini_4_live":
        case "gemini_3_8_live":
        case "gemini_3_flash_live":
          return {
            model: "gemini-4-live",
            routeLabel:
              targetProfile === "gemini_3_flash_live"
                ? "Gemini 3 Flash Live"
                : targetProfile === "gemini_3_8_live"
                ? "Gemini 3.8 Live"
                : "Gemini 4 Live",
            config: {
              responseModalities: [Modality.AUDIO],
              thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
              inputAudioTranscription: {},
              outputAudioTranscription: {},
              systemInstruction: `Listen to incoming speech and translate each phrase concisely into natural spoken Cambodian Khmer dubbing (${getDramaGenrePrompt(
                genre
              )}).`,
            },
          };
        case "smart_auto":
        default:
          return monitorAudio
            ? {
                model: "gemini-4-live-translate",
                routeLabel: "Smart Auto · Gemini 4 Live Translate",
                config: {
                  responseModalities: [Modality.AUDIO],
                  inputAudioTranscription: {},
                  outputAudioTranscription: {},
                  translationConfig: {
                    targetLanguageCode: "km",
                    echoTargetLanguage: false,
                  },
                },
              }
            : {
                model: "gemini-3.5-transcribe-live",
                routeLabel: "Smart Auto · Gemini 3.5 Transcribe Live",
                config: {
                  responseModalities: [Modality.TEXT],
                  inputAudioTranscription: {
                    languageCodes: [],
                  },
                },
              };
      }
    };

    let activeSession: Awaited<ReturnType<ReturnType<typeof getLiveAi>["live"]["connect"]>> | null = null;
    let isDisposed = false;
    let pendingInputText = "";
    let pendingOutputText = "";
    let phraseTimer: ReturnType<typeof setTimeout> | null = null;
    let phraseStartMs = Date.now();
    let activeSpec = buildLiveSpec(profile);
    const recentLiveApiTurns: Array<{ originalText: string; khmerText?: string }> = [];

    const commitBufferedPhrase = async () => {
      if (phraseTimer) {
        clearTimeout(phraseTimer);
        phraseTimer = null;
      }
      const orig = pendingInputText.trim();
      const out = pendingOutputText.trim();
      pendingInputText = "";
      pendingOutputText = "";
      if (!orig && !out) return;

      const durSec = Math.max(1.2, Math.min(12, (Date.now() - phraseStartMs) / 1000));
      phraseStartMs = Date.now();

      if (!allowTranslation) {
        sendWs({
          type: "cue_final",
          originalText: orig || out,
          khmerText: "",
          durationSec: Number(durSec.toFixed(2)),
          resolvedModel: activeSpec.model,
          linkedTtsModel: linkedTts.primaryTtsModel,
        });
        return;
      }

      if (out) {
        const cleanOut = polishKhmerDramaPhrasing(stripStrayThaiFromKhmer(out)) || out;
        recentLiveApiTurns.push({ originalText: orig || cleanOut, khmerText: cleanOut });
        if (recentLiveApiTurns.length > 5) recentLiveApiTurns.shift();
        sendWs({
          type: "cue_final",
          originalText: orig || cleanOut,
          khmerText: cleanOut,
          durationSec: Number(durSec.toFixed(2)),
          resolvedModel: activeSpec.model,
          linkedTtsModel: linkedTts.primaryTtsModel,
        });
        return;
      }

      const translated = await translateLivePhraseToKhmer(
        orig,
        genre,
        recentLiveApiTurns.slice(-4)
      );
      const cleanKm = translated.khmerText || orig;
      recentLiveApiTurns.push({ originalText: orig, khmerText: cleanKm });
      if (recentLiveApiTurns.length > 5) recentLiveApiTurns.shift();
      sendWs({
        type: "cue_final",
        originalText: orig,
        khmerText: cleanKm,
        emotion: translated.emotion,
        durationSec: Number(durSec.toFixed(2)),
        resolvedModel: activeSpec.model,
        linkedTtsModel: linkedTts.primaryTtsModel,
      });
    };

    const schedulePhraseCommit = () => {
      if (phraseTimer) clearTimeout(phraseTimer);
      phraseTimer = setTimeout(() => {
        void commitBufferedPhrase();
      }, 1450);
    };

    const connectLive = async (spec: LiveSpec) => {
      return getLiveAi().live.connect({
        model: spec.model,
        config: spec.config,
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            if (isDisposed) return;
            const content = message.serverContent;
            if (content?.interimInputTranscription?.text) {
              if (!pendingInputText) phraseStartMs = Date.now();
              sendWs({
                type: "interim",
                text: `${pendingInputText} ${content.interimInputTranscription.text}`.trim(),
              });
            }
            if (content?.inputTranscription?.text) {
              if (!pendingInputText) phraseStartMs = Date.now();
              pendingInputText = `${pendingInputText} ${content.inputTranscription.text}`.trim();
              sendWs({
                type: "transcript",
                text: pendingInputText,
              });
              schedulePhraseCommit();
            }
            if (content?.outputTranscription?.text && allowTranslation) {
              pendingOutputText = `${pendingOutputText} ${content.outputTranscription.text}`.trim();
              sendWs({
                type: "output_transcript",
                text: pendingOutputText,
              });
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data && monitorAudio && allowTranslation) {
                sendWs({ type: "audio", data: part.inlineData.data });
              }
            }
            if (content?.interrupted) {
              sendWs({ type: "interrupted" });
            }
            const status = content?.interactionStatus;
            if (status === InteractionStatus.IN_PROGRESS || status === InteractionStatus.IDLE) {
              sendWs({
                type: "interaction_status",
                status: status === InteractionStatus.IN_PROGRESS ? "IN_PROGRESS" : "IDLE",
              });
            }
            if (
              content?.turnComplete &&
              (pendingInputText || (allowTranslation && pendingOutputText))
            ) {
              if (
                !status ||
                status === InteractionStatus.IDLE
              ) {
                void commitBufferedPhrase();
              }
            }
          },
          onerror: (errEvent) => {
            if (isDisposed) return;
            const msg =
              errEvent instanceof Error
                ? errEvent.message
                : (errEvent as { message?: string })?.message || "Gemini Live stream error.";
            sendWs({ type: "error", message: msg });
          },
          onclose: () => {
            if (!isDisposed) {
              void commitBufferedPhrase();
            }
          },
        },
      });
    };

    try {
      try {
        activeSession = await connectLive(activeSpec);
      } catch (primaryErr) {
        if (
          (profile === "smart_auto" || !allowTranslation) &&
          activeSpec.model !== "gemini-4-live"
        ) {
          activeSpec = {
            model: "gemini-4-live",
            routeLabel: allowTranslation
              ? "Smart Auto · Gemini 4 Live"
              : "Gemini 4 Live · ហាមបកប្រែ",
            config: allowTranslation
              ? {
                  responseModalities: [Modality.AUDIO],
                  thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
                  inputAudioTranscription: {},
                  outputAudioTranscription: {},
                  systemInstruction: `Listen to incoming speech and translate each phrase concisely into natural spoken Cambodian Khmer dubbing (${getDramaGenrePrompt(
                    genre
                  )}).`,
                }
              : {
                  responseModalities: [Modality.AUDIO],
                  thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
                  inputAudioTranscription: {},
                  systemInstruction:
                    "Listen and transcribe spoken dialogue accurately in the original language only. Do NOT translate into Khmer.",
                },
          };
          activeSession = await connectLive(activeSpec);
        } else {
          throw primaryErr;
        }
      }

      if (isDisposed) {
        activeSession.close();
        return;
      }

      sendWs({
        type: "ready",
        profile,
        resolvedModel: activeSpec.model,
        routeLabel: activeSpec.routeLabel,
        linkedTtsModel: linkedTts.primaryTtsModel,
      });
    } catch (err) {
      if (!isDisposed && !activeSession && profile === "smart_auto") {
        startKeylessWhisperLive("auto");
        return;
      }
      const formatted = parseFriendlyApiError(err);
      sendWs({ type: "error", message: formatted.message });
      clientWs.close();
      return;
    }

    clientWs.on("message", (raw) => {
      if (isDisposed || !activeSession) return;
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          audio?: string;
          monitorAudio?: boolean;
          allowTranslation?: boolean;
        };
        if (msg.type === "audio" && msg.audio) {
          activeSession.sendRealtimeInput({
            audio: { data: msg.audio, mimeType: "audio/pcm;rate=16000" },
          });
        } else if (msg.type === "config") {
          if (typeof msg.monitorAudio === "boolean") {
            monitorAudio = msg.monitorAudio;
          }
          if (typeof msg.allowTranslation === "boolean") {
            allowTranslation = msg.allowTranslation;
            if (!allowTranslation) {
              pendingOutputText = "";
            }
          }
        } else if (msg.type === "flush") {
          void commitBufferedPhrase();
        }
      } catch {
        // ignore invalid client frames
      }
    });

    clientWs.on("close", () => {
      isDisposed = true;
      if (phraseTimer) {
        clearTimeout(phraseTimer);
        phraseTimer = null;
      }
      if (activeSession) {
        try {
          activeSession.close();
        } catch {
          // ignore
        }
        activeSession = null;
      }
    });
  });

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`APSARA PRO 8K Studio running on http://0.0.0.0:${PORT}`);
    const localKhmerModel = inspectLocalVoxCpm2KhmerModel();
    if (localKhmerModel.ready) {
      console.log(
        `[VoxCPM2-khmer] Local model ready at ${VOXCPM2_KHMER_LOCAL_MODEL_DIR} (${localKhmerModel.completedFiles}/${localKhmerModel.totalFiles} files)`
      );
    }
    // Automatically pull ApsaraVox 23 + Phumi 48kHz voice assets from vensrey80-bit/Khmer-Text-to-Speech.git
    void syncApsaraKiriVoxRepo(cacheDir, true)
      .then((status) => {
        console.log(
          `[ApsaraVox 23] Auto-synced ${status.repoSlug} (${status.syncMethod || "cached"}${
            status.commitSha ? ` @ ${status.commitSha}` : ""
          }, ${status.baseVoiceCount ?? status.voiceCount ?? 23} base + ${status.phumiVoiceCount ?? 0} Phumi voices, ${status.cachedAudioFiles ?? 0} audio files)`
        );
      })
      .catch((err) => {
        console.warn(
          "[ApsaraVox 23] Background auto-sync skipped:",
          err instanceof Error ? err.message : String(err)
        );
      });
    // Automatically pull & connect standalone voxcpm2-khmer-tts from chomroeun123/voxcpm2-khmer-tts-.git
    void syncVoxCpm2KhmerRepo(false)
      .then((status) => {
        console.log(
          `[VoxCPM2] Auto-synced ${status.repoSlug} (${status.syncMethod}${
            status.commitSha ? ` @ ${status.commitSha}` : ""
          }, ${status.syncedFiles.length} files)`
        );
      })
      .catch((err) => {
        console.warn(
          "[VoxCPM2] Background auto-sync skipped:",
          err instanceof Error ? err.message : String(err)
        );
      });
    if (!getGeminiApiKey()) {
      void connectKeylessWhisper("auto", "fast")
        .then((conn) => {
          console.log(
            `[OpenAI Whisper Keyless] Auto-connected ${conn.tier} (${conn.repoId}, ${conn.dtype})`
          );
        })
        .catch((err) => {
          console.warn(
            "[OpenAI Whisper Keyless] Background auto-connect skipped:",
            err instanceof Error ? err.message : String(err)
          );
        });
    }
  });

  let isShuttingDown = false;
  const gracefulShutdown = (signal: string) => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    console.log(`[Server] Received ${signal}, closing gracefully...`);
    try {
      wss.close();
    } catch {
      // ignore
    }
    httpServer.close(() => {
      process.exit(0);
    });
    const forceExit = setTimeout(() => process.exit(0), 5000);
    forceExit.unref?.();
  };

  process.once("SIGTERM", () => gracefulShutdown("SIGTERM"));
  process.once("SIGINT", () => gracefulShutdown("SIGINT"));
  process.on("unhandledRejection", (reason) => {
    console.warn(
      "[Server] Unhandled promise rejection:",
      reason instanceof Error ? reason.message : String(reason)
    );
  });
}

createApp();
