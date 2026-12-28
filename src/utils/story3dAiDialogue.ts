import {
  normalizeDollEmotion,
  type DollEmotion,
} from "./roamingDollState.ts";
import { resolveCharacterAgeInfo } from "./story3dAgeDialogue.ts";
import { isKhmerQuestionLine } from "./story3dSemanticQa.ts";

const KHMER_CHAR_RE = /[\u1780-\u17FF]/u;
const SENSITIVE_SEND_FILTER_RE =
  /ដាច់ខ្យល់|ឈប់ភ្លាម|កុំមកជិត|ទឹកភ្នែក|ឈឺចិត្ត|ថ្ពាល់|អោប|ឱប|លើកពរ|ដេកលក់|ចូលដេក|គេង|យំ|ខឹង/u;

export interface SocialAiReplyRequest {
  turnKey: string;
  speakerActorId: string;
  speakerCharacterId: string;
  speakerLabelKm: string;
  speakerArchetypeKm: string;
  speakerGender?: "male" | "female";
  partnerActorId: string;
  partnerCharacterId: string;
  partnerLabelKm: string;
  partnerArchetypeKm: string;
  partnerLineKm: string;
  partnerEmotion: string;
  conversationHistory?: ReadonlyArray<{
    role: "me" | "partner";
    textKm: string;
    turnRole?: string;
    intent?: string;
  }>;
  isQuestion?: boolean;
  storyMemoryKm?: string;
  activeTopic?: string;
  lastIntent?: string;
  speakerRole?: string;
  encounterCount?: number;
  sceneContextKm?: string;
  nearbyObjectsKm?: readonly string[];
  addressByName?: boolean;
  onReply: (textKm: string, replyEmotion: DollEmotion) => void;
}

export interface SocialAiSoloPackRequest {
  characterKey: string;
  characterId: string;
  speakerLabelKm: string;
  speakerArchetypeKm: string;
  speakerGender?: "male" | "female";
  sceneContextKm?: string;
  nearbyObjectsKm?: readonly string[];
}

export interface SocialAiDialogueControllerOptions {
  endpointUrl?: string;
  fetchImpl?: typeof fetch;
  nowMs?: () => number;
  minGapMs?: number;
  maxConcurrent?: number;
  maxRecentLines?: number;
  transientCooldownMs?: number;
  quotaCooldownMs?: number;
  missingKeyCooldownMs?: number;
  billingRequiredCooldownMs?: number;
}

export interface SocialAiDialogueController {
  requestReply: (req: SocialAiReplyRequest) => boolean;
  prefetchSoloLines: (req: SocialAiSoloPackRequest) => Promise<string[]>;
  popSoloLine: (characterKey: string) => string | null;
  getSoloBufferSize: (characterKey: string) => number;
  recordLine: (lineKm: string) => void;
  getRecentLines: () => string[];
  isCoolingDown: () => boolean;
  resetCooldown: () => void;
  dispose: () => void;
}

function normalizeKhmerLine(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 140);
  if (!cleaned || !KHMER_CHAR_RE.test(cleaned)) return "";
  return cleaned;
}

function buildCompactRecent(lines: readonly string[], limit: number): string[] {
  return lines
    .filter((line) => !SENSITIVE_SEND_FILTER_RE.test(line))
    .slice(-Math.min(20, limit));
}

function buildCompactHistory(
  history?: ReadonlyArray<{
    role: "me" | "partner";
    textKm: string;
    turnRole?: string;
    intent?: string;
  }>
): Array<{ role: "me" | "partner"; textKm: string; turnRole?: string; intent?: string }> {
  if (!Array.isArray(history) || history.length === 0) return [];
  const out: Array<{ role: "me" | "partner"; textKm: string; turnRole?: string; intent?: string }> = [];
  for (const item of history.slice(-10)) {
    const clean = normalizeKhmerLine(item?.textKm);
    if (!clean || SENSITIVE_SEND_FILTER_RE.test(clean)) continue;
    const safeTurnRole =
      typeof item.turnRole === "string" && /^[a-z_]{2,24}$/.test(item.turnRole)
        ? item.turnRole
        : undefined;
    const safeIntent =
      typeof item.intent === "string" && /^[a-z_]{2,32}$/.test(item.intent)
        ? item.intent
        : undefined;
    out.push({
      role: item.role === "me" ? "me" : "partner",
      textKm: clean,
      ...(safeTurnRole ? { turnRole: safeTurnRole } : {}),
      ...(safeIntent ? { intent: safeIntent } : {}),
    });
  }
  return out;
}

/**
 * Non-blocking client controller for live Gemini-generated Khmer social dialogue.
 * - Deduplicates requests per turnKey so animation frames never spam the backend.
 * - Respects rate limits, concurrency caps, and automatic cooldowns on 429/503/network errors.
 * - Tracks rolling recent lines so characters avoid repeating phrasing across turns.
 * - Never throws into the 3D render loop; callers always retain built-in fallback lines.
 */
export function createSocialAiDialogueController(
  opts: SocialAiDialogueControllerOptions = {}
): SocialAiDialogueController {
  const endpointUrl = opts.endpointUrl ?? "/api/story3d/social-dialogue";
  const fetchImpl = opts.fetchImpl ?? globalThis.fetch;
  const nowMs = opts.nowMs ?? (() => Date.now());
  const minGapMs = opts.minGapMs ?? 600;
  const maxConcurrent = Math.max(1, opts.maxConcurrent ?? 2);
  const maxRecentLines = Math.max(6, Math.min(120, opts.maxRecentLines ?? 60));
  const transientCooldownMs = opts.transientCooldownMs ?? 8_000;
  const quotaCooldownMs = opts.quotaCooldownMs ?? 30_000;
  const missingKeyCooldownMs = opts.missingKeyCooldownMs ?? 60_000;
  const billingRequiredCooldownMs = opts.billingRequiredCooldownMs ?? 15 * 60_000;

  let disposed = false;
  let cooldownUntilMs = 0;
  let lastRequestAtMs = 0;
  let inFlightCount = 0;

  const seenTurnKeys = new Set<string>();
  const recentTurnOrder: string[] = [];
  const MAX_SEEN_TURNS = 120;

  const recentLines: string[] = [];
  const recentLineSet = new Set<string>();

  const soloBuffers = new Map<string, string[]>();
  const soloInFlight = new Set<string>();
  const activeControllers = new Set<AbortController>();

  const recordLine = (rawLine: string): void => {
    const clean = normalizeKhmerLine(rawLine);
    if (!clean) return;
    if (recentLineSet.has(clean)) return;
    recentLines.push(clean);
    recentLineSet.add(clean);
    while (recentLines.length > maxRecentLines) {
      const dropped = recentLines.shift();
      if (dropped) recentLineSet.delete(dropped);
    }
  };

  const rememberTurnKey = (turnKey: string): void => {
    if (seenTurnKeys.has(turnKey)) return;
    seenTurnKeys.add(turnKey);
    recentTurnOrder.push(turnKey);
    while (recentTurnOrder.length > MAX_SEEN_TURNS) {
      const dropped = recentTurnOrder.shift();
      if (dropped) seenTurnKeys.delete(dropped);
    }
  };

  const removeRecentLine = (rawLine: string): void => {
    const clean = normalizeKhmerLine(rawLine);
    if (!clean || !recentLineSet.has(clean)) return;
    recentLineSet.delete(clean);
    const idx = recentLines.indexOf(clean);
    if (idx >= 0) recentLines.splice(idx, 1);
  };

  const applyErrorCooldown = (status: number, code?: string): void => {
    const now = nowMs();
    if (code === "PROJECT_BILLING_REQUIRED") {
      cooldownUntilMs = Math.max(cooldownUntilMs, now + billingRequiredCooldownMs);
    } else if (status === 503 || code === "MISSING_API_KEY" || status === 401 || status === 403) {
      cooldownUntilMs = Math.max(cooldownUntilMs, now + missingKeyCooldownMs);
    } else if (status === 429) {
      cooldownUntilMs = Math.max(cooldownUntilMs, now + quotaCooldownMs);
    } else if (status === 422 || code === "CONTENT_BLOCKED") {
      // Single blocked turn should not disable AI dialogue for long; fall back cleanly for this turn.
      cooldownUntilMs = Math.max(cooldownUntilMs, now + 2_000);
    } else {
      cooldownUntilMs = Math.max(cooldownUntilMs, now + transientCooldownMs);
    }
  };

  const isCoolingDown = (): boolean => nowMs() < cooldownUntilMs;

  const resetCooldown = (): void => {
    cooldownUntilMs = 0;
  };

  const requestReply = (req: SocialAiReplyRequest): boolean => {
    if (disposed || typeof fetchImpl !== "function") return false;
    const turnKey = (req.turnKey || "").trim();
    const partnerLineKm = normalizeKhmerLine(req.partnerLineKm);
    if (!turnKey || !partnerLineKm) return false;
    if (seenTurnKeys.has(turnKey)) return false;

    const now = nowMs();
    if (now < cooldownUntilMs) return false;
    if (inFlightCount >= maxConcurrent) return false;
    if (lastRequestAtMs > 0 && now - lastRequestAtMs < minGapMs) return false;

    rememberTurnKey(turnKey);
    recordLine(partnerLineKm);
    lastRequestAtMs = now;
    inFlightCount += 1;

    const speakerAge = resolveCharacterAgeInfo(req.speakerCharacterId, req.speakerArchetypeKm);
    const partnerAge = resolveCharacterAgeInfo(req.partnerCharacterId, req.partnerArchetypeKm);
    const speakerGender = req.speakerGender ?? speakerAge.gender;

    const ac = new AbortController();
    activeControllers.add(ac);

    const compactHistory = buildCompactHistory(req.conversationHistory);
    const isQuestion =
      typeof req.isQuestion === "boolean"
        ? req.isQuestion
        : isKhmerQuestionLine(partnerLineKm);

    const cleanMemoryKm =
      typeof req.storyMemoryKm === "string"
        ? req.storyMemoryKm
            .replace(/[\u0000-\u001F\u007F]/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 260)
        : "";
    const safeMemoryKm =
      cleanMemoryKm && !SENSITIVE_SEND_FILTER_RE.test(cleanMemoryKm) ? cleanMemoryKm : "";
    const safeActiveTopic =
      typeof req.activeTopic === "string" && /^[a-z0-9_]{2,48}$/.test(req.activeTopic)
        ? req.activeTopic
        : "";
    const safeLastIntent =
      typeof req.lastIntent === "string" && /^[a-z0-9_]{2,32}$/.test(req.lastIntent)
        ? req.lastIntent
        : "";
    const safeSpeakerRole =
      typeof req.speakerRole === "string" && /^[a-z_]{2,24}$/.test(req.speakerRole)
        ? req.speakerRole
        : "";
    const safeEncounterCount =
      typeof req.encounterCount === "number" && Number.isFinite(req.encounterCount)
        ? Math.max(1, Math.min(999, Math.floor(req.encounterCount)))
        : undefined;

    const payload = {
      mode: "reply" as const,
      speakerLabelKm: req.speakerLabelKm.slice(0, 80),
      speakerArchetypeKm: req.speakerArchetypeKm.slice(0, 120),
      speakerAgeKm: speakerAge.ageLabelKm.slice(0, 32),
      speakerGender,
      partnerLabelKm: req.partnerLabelKm.slice(0, 80),
      partnerArchetypeKm: req.partnerArchetypeKm.slice(0, 120),
      partnerAgeKm: partnerAge.ageLabelKm.slice(0, 32),
      partnerLineKm: partnerLineKm.slice(0, 200),
      partnerEmotion: (req.partnerEmotion || "").slice(0, 40),
      isQuestion,
      ...(compactHistory.length > 0 ? { conversationHistory: compactHistory } : {}),
      ...(safeMemoryKm ? { storyMemoryKm: safeMemoryKm } : {}),
      ...(safeActiveTopic ? { activeTopic: safeActiveTopic } : {}),
      ...(safeLastIntent ? { lastIntent: safeLastIntent } : {}),
      ...(safeSpeakerRole ? { speakerRole: safeSpeakerRole } : {}),
      ...(safeEncounterCount !== undefined ? { encounterCount: safeEncounterCount } : {}),
      sceneContextKm: (req.sceneContextKm || "").slice(0, 140),
      nearbyObjectsKm: (req.nearbyObjectsKm ?? []).slice(0, 8),
      addressByName: Boolean(req.addressByName),
      recentLines: buildCompactRecent(recentLines, maxRecentLines),
    };

    void (async () => {
      try {
        const res = await fetchImpl(endpointUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: ac.signal,
        });
        if (!res.ok) {
          let code: string | undefined;
          try {
            const errBody = (await res.json()) as { code?: unknown };
            if (typeof errBody?.code === "string") code = errBody.code;
          } catch {
            // ignore JSON parse errors
          }
          if (res.status === 422 || code === "CONTENT_BLOCKED") {
            removeRecentLine(partnerLineKm);
          }
          applyErrorCooldown(res.status, code);
          return;
        }
        const data = (await res.json()) as {
          textKm?: unknown;
          replyEmotion?: unknown;
        };
        if (disposed || ac.signal.aborted) return;
        const cleanReply = normalizeKhmerLine(data?.textKm);
        if (!cleanReply || recentLineSet.has(cleanReply)) {
          return;
        }
        recordLine(cleanReply);
        const emotion = normalizeDollEmotion(
          typeof data?.replyEmotion === "string" ? data.replyEmotion : "joy_happy"
        );
        req.onReply(cleanReply, emotion);
      } catch (err) {
        const isAbort =
          ac.signal.aborted ||
          (err instanceof Error && err.name === "AbortError");
        if (!isAbort && !disposed) {
          cooldownUntilMs = Math.max(cooldownUntilMs, nowMs() + transientCooldownMs);
        }
      } finally {
        activeControllers.delete(ac);
        inFlightCount = Math.max(0, inFlightCount - 1);
      }
    })();

    return true;
  };

  const prefetchSoloLines = async (req: SocialAiSoloPackRequest): Promise<string[]> => {
    if (disposed || typeof fetchImpl !== "function") return [];
    const key = (req.characterKey || "").trim();
    if (!key) return [];
    if (soloInFlight.has(key)) return [];
    const now = nowMs();
    if (now < cooldownUntilMs) return [];
    if (inFlightCount >= maxConcurrent) return [];

    soloInFlight.add(key);
    inFlightCount += 1;
    lastRequestAtMs = now;

    const speakerAge = resolveCharacterAgeInfo(req.characterId, req.speakerArchetypeKm);
    const speakerGender = req.speakerGender ?? speakerAge.gender;
    const ac = new AbortController();
    activeControllers.add(ac);

    try {
      const res = await fetchImpl(endpointUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "solo_pack",
          speakerLabelKm: req.speakerLabelKm.slice(0, 80),
          speakerArchetypeKm: req.speakerArchetypeKm.slice(0, 120),
          speakerAgeKm: speakerAge.ageLabelKm.slice(0, 32),
          speakerGender,
          sceneContextKm: (req.sceneContextKm || "").slice(0, 140),
          nearbyObjectsKm: (req.nearbyObjectsKm ?? []).slice(0, 8),
          recentLines: buildCompactRecent(recentLines, maxRecentLines),
        }),
        signal: ac.signal,
      });
      if (!res.ok) {
        let code: string | undefined;
        try {
          const errBody = (await res.json()) as { code?: unknown };
          if (typeof errBody?.code === "string") code = errBody.code;
        } catch {
          // ignore
        }
        applyErrorCooldown(res.status, code);
        return [];
      }
      const data = (await res.json()) as { lines?: unknown };
      if (disposed || ac.signal.aborted || !Array.isArray(data?.lines)) return [];

      const accepted: string[] = [];
      const existing = soloBuffers.get(key) ?? [];
      for (const raw of data.lines) {
        const clean = normalizeKhmerLine(raw);
        if (!clean || recentLineSet.has(clean) || existing.includes(clean)) continue;
        existing.push(clean);
        accepted.push(clean);
        if (existing.length >= 12) break;
      }
      if (existing.length > 0) {
        soloBuffers.set(key, existing);
      }
      return accepted;
    } catch (err) {
      const isAbort =
        ac.signal.aborted ||
        (err instanceof Error && err.name === "AbortError");
      if (!isAbort && !disposed) {
        cooldownUntilMs = Math.max(cooldownUntilMs, nowMs() + transientCooldownMs);
      }
      return [];
    } finally {
      activeControllers.delete(ac);
      soloInFlight.delete(key);
      inFlightCount = Math.max(0, inFlightCount - 1);
    }
  };

  const popSoloLine = (characterKey: string): string | null => {
    const buf = soloBuffers.get(characterKey);
    if (!buf || buf.length === 0) return null;
    const next = buf.shift() ?? null;
    if (buf.length === 0) soloBuffers.delete(characterKey);
    if (next) {
      recordLine(next);
    }
    return next;
  };

  const getSoloBufferSize = (characterKey: string): number =>
    soloBuffers.get(characterKey)?.length ?? 0;

  const dispose = (): void => {
    disposed = true;
    activeControllers.forEach((ac) => {
      try {
        ac.abort();
      } catch {
        // ignore
      }
    });
    activeControllers.clear();
    soloInFlight.clear();
  };

  return {
    requestReply,
    prefetchSoloLines,
    popSoloLine,
    getSoloBufferSize,
    recordLine,
    getRecentLines: () => [...recentLines],
    isCoolingDown,
    resetCooldown,
    dispose,
  };
}
