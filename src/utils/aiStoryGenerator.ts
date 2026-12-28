import { cleanSpokenDialogueText } from "./story3dDialogueAudio.ts";

export type AiStoryMode = "from_title" | "auto_title";

export type AiStorySpeedMode = "lightning" | "balanced";

export interface AiStorySpeedOption {
  id: AiStorySpeedMode;
  labelKm: string;
  descKm: string;
  model: "gemini-3.5-flash-lite" | "gemini-helium";
  thinkingLevel?: "minimal" | "low";
}

export const AI_STORY_SPEED_OPTIONS: ReadonlyArray<AiStorySpeedOption> = [
  {
    id: "lightning",
    labelKm: "រន្ទះបាញ់",
    descKm: "លឿនបំផុត (~1–2s)",
    model: "gemini-3.5-flash-lite",
  },
  {
    id: "balanced",
    labelKm: "ឆ្លាត & រហ័ស",
    descKm: "ពាក្យសន្ទនាស៊ីជម្រៅ",
    model: "gemini-helium",
    thinkingLevel: "minimal",
  },
];

export function resolveAiStorySpeedOption(raw?: unknown): AiStorySpeedOption {
  if (raw === "balanced") return AI_STORY_SPEED_OPTIONS[1];
  return AI_STORY_SPEED_OPTIONS[0];
}

export type AiStoryGenre =
  | "village"
  | "family"
  | "romance"
  | "comedy"
  | "folklore"
  | "mystery"
  | "school"
  | "modern";

export type AiStoryTone =
  | "warm"
  | "funny"
  | "emotional"
  | "dramatic"
  | "peaceful";

export interface AiStoryGenreOption {
  id: AiStoryGenre;
  labelKm: string;
  hintEn: string;
}

export interface AiStoryToneOption {
  id: AiStoryTone;
  labelKm: string;
  hintEn: string;
}

export const AI_STORY_GENRES: ReadonlyArray<AiStoryGenreOption> = [
  { id: "village", labelKm: "ជីវិតជនបទខ្មែរ", hintEn: "warm rural Cambodian village life" },
  { id: "family", labelKm: "គ្រួសារ & មនោសញ្ចេតនា", hintEn: "heartwarming Cambodian family drama" },
  { id: "comedy", labelKm: "កំប្លែងស្រាល", hintEn: "lighthearted witty everyday comedy" },
  { id: "romance", labelKm: "ស្នេហារ៉ូមែនទិក", hintEn: "gentle sweet romance" },
  { id: "folklore", labelKm: "រឿងនិទាន & ប្រពៃណី", hintEn: "Khmer folklore and heritage" },
  { id: "school", labelKm: "យុវវ័យ & សាលារៀន", hintEn: "youth friendship and school life" },
  { id: "mystery", labelKm: "អាថ៌កំបាំង", hintEn: "intriguing gentle village mystery" },
  { id: "modern", labelKm: "ទីក្រុង & សម័យទំនើប", hintEn: "modern Phnom Penh city life" },
];

export const AI_STORY_TONES: ReadonlyArray<AiStoryToneOption> = [
  { id: "warm", labelKm: "កក់ក្ដៅ", hintEn: "warm, nostalgic, heartfelt" },
  { id: "peaceful", labelKm: "ស្ងប់ស្ងាត់", hintEn: "calm, poetic, peaceful" },
  { id: "funny", labelKm: "សប្បាយកំប្លែង", hintEn: "playful, cheerful, humorous" },
  { id: "emotional", labelKm: "រំជួលចិត្ត", hintEn: "deeply moving, poignant" },
  { id: "dramatic", labelKm: "តានតឹង", hintEn: "suspenseful, dramatic" },
];

export interface AiStoryCharacterSpec {
  nameKm: string;
  age: number;
  roleKm: string;
}

export interface AiStoryDialogueLine {
  speakerKm: string;
  lineKm: string;
}

export interface AiStorySceneSpec {
  sceneTitleKm: string;
  timeOfDayKm: string;
  stageDirectionKm: string;
  dialogues: AiStoryDialogueLine[];
}

export interface AiGeneratedStory {
  titleKm: string;
  summaryKm: string;
  characters: AiStoryCharacterSpec[];
  scenes: AiStorySceneSpec[];
}

export interface PartialAiGeneratedStory {
  titleKm: string;
  summaryKm: string;
  characters: AiStoryCharacterSpec[];
  scenes: AiStorySceneSpec[];
}

export interface AiStoryGenerateRequest {
  mode: AiStoryMode;
  titleKm?: string;
  genre: AiStoryGenre;
  tone: AiStoryTone;
  characterCount: 2 | 3 | 4;
  sceneCount: 2 | 3 | 4 | 5;
  turnsPerScene: 2 | 3 | 4;
  settingHint?: string;
  speed?: AiStorySpeedMode;
}

export interface AiStoryGenerateResponse {
  story: AiGeneratedStory;
  markdown: string;
  modelUsed: string;
  elapsedMs?: number;
  speed?: AiStorySpeedMode;
}

export interface AiTitleSuggestionsResponse {
  titles: string[];
  modelUsed: string;
  elapsedMs?: number;
}

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"] as const;

export function toKhmerDigits(num: number): string {
  return String(Math.max(0, Math.round(num)))
    .split("")
    .map((ch) => {
      const idx = ch.charCodeAt(0) - 48;
      return idx >= 0 && idx <= 9 ? KHMER_DIGITS[idx] : ch;
    })
    .join("");
}

export function cleanHeaderText(raw: string): string {
  return raw
    .replace(/[*#`~_<>[\]]+/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function cleanSpeakerName(raw: string): string {
  return raw
    .replace(/[*#`~_()[\]:៖：]+/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function cleanDialogueForAiScript(raw: string): string {
  return cleanSpokenDialogueText(raw)
    .replace(/[«»""''„“”]/g, "")
    .replace(/[:៖：]/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function normalizeAiGeneratedStory(
  raw: unknown,
  fallbackCharacterCount = 3
): AiGeneratedStory | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;

  const titleKm = cleanHeaderText(typeof obj.titleKm === "string" ? obj.titleKm : "");
  const summaryKm = cleanHeaderText(typeof obj.summaryKm === "string" ? obj.summaryKm : "");

  const rawChars = Array.isArray(obj.characters) ? obj.characters : [];
  const characters: AiStoryCharacterSpec[] = [];
  const seenNames = new Set<string>();

  for (const item of rawChars) {
    if (!item || typeof item !== "object") continue;
    const c = item as Record<string, unknown>;
    const nameKm = cleanSpeakerName(typeof c.nameKm === "string" ? c.nameKm : "");
    if (!nameKm || seenNames.has(nameKm)) continue;
    seenNames.add(nameKm);
    const parsedAge = Number(c.age);
    const age =
      Number.isFinite(parsedAge) && parsedAge >= 1 && parsedAge <= 105
        ? Math.round(parsedAge)
        : 28;
    const roleKm = cleanHeaderText(typeof c.roleKm === "string" ? c.roleKm : "") || "តួអង្គក្នុងរឿង";
    characters.push({ nameKm, age, roleKm });
    if (characters.length >= 6) break;
  }

  const rawScenes = Array.isArray(obj.scenes) ? obj.scenes : [];
  const scenes: AiStorySceneSpec[] = [];

  for (const item of rawScenes) {
    if (!item || typeof item !== "object") continue;
    const s = item as Record<string, unknown>;
    const sceneTitleKm =
      cleanHeaderText(typeof s.sceneTitleKm === "string" ? s.sceneTitleKm : "") ||
      `ទីតាំងឈុតទី ${toKhmerDigits(scenes.length + 1)}`;
    const timeOfDayKm =
      cleanHeaderText(typeof s.timeOfDayKm === "string" ? s.timeOfDayKm : "") || "ពេលរសៀល";
    const stageDirectionKm = cleanHeaderText(
      typeof s.stageDirectionKm === "string" ? s.stageDirectionKm : ""
    )
      .replace(/[()]/g, "")
      .trim();

    const rawDialogues = Array.isArray(s.dialogues) ? s.dialogues : [];
    const dialogues: AiStoryDialogueLine[] = [];

    for (const dItem of rawDialogues) {
      if (!dItem || typeof dItem !== "object") continue;
      const d = dItem as Record<string, unknown>;
      let speakerKm = cleanSpeakerName(typeof d.speakerKm === "string" ? d.speakerKm : "");
      const lineKm = cleanDialogueForAiScript(typeof d.lineKm === "string" ? d.lineKm : "");
      if (!lineKm) continue;

      if (!speakerKm) {
        if (characters.length > 0) {
          speakerKm = characters[dialogues.length % characters.length].nameKm;
        } else {
          continue;
        }
      } else if (characters.length > 0 && !seenNames.has(speakerKm)) {
        // Match partial name (e.g., "តា សុខ" vs "តាសុខ") against roster
        const compactSpeaker = speakerKm.replace(/\s+/g, "");
        const matched = characters.find(
          (ch) => ch.nameKm.replace(/\s+/g, "") === compactSpeaker
        );
        if (matched) {
          speakerKm = matched.nameKm;
        } else if (characters.length < Math.max(fallbackCharacterCount, 6)) {
          seenNames.add(speakerKm);
          characters.push({ nameKm: speakerKm, age: 30, roleKm: "តួអង្គក្នុងរឿង" });
        }
      } else if (characters.length === 0) {
        seenNames.add(speakerKm);
        characters.push({ nameKm: speakerKm, age: 30, roleKm: "តួអង្គក្នុងរឿង" });
      }

      dialogues.push({ speakerKm, lineKm });
    }

    if (dialogues.length === 0) continue;
    scenes.push({
      sceneTitleKm,
      timeOfDayKm,
      stageDirectionKm,
      dialogues,
    });
  }

  if (!titleKm || scenes.length === 0 || characters.length === 0) {
    return null;
  }

  return {
    titleKm,
    summaryKm,
    characters,
    scenes,
  };
}

export function formatGeneratedStoryAsMarkdown(story: AiGeneratedStory): string {
  const lines: string[] = [];
  lines.push(`## ចំណងជើង៖ **${cleanHeaderText(story.titleKm)}**`);
  lines.push("");
  lines.push("### តួអង្គ");
  lines.push("");

  for (const ch of story.characters) {
    lines.push(
      `* **${cleanSpeakerName(ch.nameKm)} (អាយុ ${toKhmerDigits(ch.age)} ឆ្នាំ):** ${cleanHeaderText(ch.roleKm)}`
    );
  }

  for (let i = 0; i < story.scenes.length; i += 1) {
    const sc = story.scenes[i];
    lines.push("");
    lines.push("---");
    lines.push("");
    lines.push(
      `### ឈុតទី ${toKhmerDigits(i + 1)}៖ ${cleanHeaderText(sc.sceneTitleKm)} (${cleanHeaderText(sc.timeOfDayKm)})`
    );
    lines.push("");
    if (sc.stageDirectionKm.trim()) {
      lines.push(`*(${cleanHeaderText(sc.stageDirectionKm).replace(/[()]/g, "")})*`);
      lines.push("");
    }
    for (const d of sc.dialogues) {
      const pureLine = cleanDialogueForAiScript(d.lineKm);
      if (!pureLine) continue;
      lines.push(`**${cleanSpeakerName(d.speakerKm)}：** ${pureLine}`);
      lines.push("");
    }
  }

  return lines.join("\n").trim();
}

function unescapeJsonFragment(raw: string): string {
  return raw
    .replace(/\\"/g, '"')
    .replace(/\\n/g, " ")
    .replace(/\\r/g, " ")
    .replace(/\\t/g, " ")
    .replace(/\\\\/g, "\\");
}

function readJsonStringField(source: string, key: string): string {
  const re = new RegExp(`"${key}"\\s*:\\s*"((?:\\\\.|[^"\\\\])*)(?:"|$)`);
  const match = source.match(re);
  if (!match) return "";
  return unescapeJsonFragment(match[1]);
}

function extractObjectBlocks(arraySlice: string): string[] {
  const blocks: string[] = [];
  let depth = 0;
  let inString = false;
  let escaped = false;
  let start = -1;

  for (let i = 0; i < arraySlice.length; i += 1) {
    const ch = arraySlice[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === "{") {
      if (depth === 0) start = i;
      depth += 1;
    } else if (ch === "}") {
      depth -= 1;
      if (depth === 0 && start !== -1) {
        blocks.push(arraySlice.slice(start, i + 1));
        start = -1;
      }
    } else if (ch === "]" && depth === 0) {
      break;
    }
  }

  // Include the trailing partial object so fields stream live mid-object
  if (depth > 0 && start !== -1) {
    blocks.push(arraySlice.slice(start));
  }
  return blocks;
}

/**
 * Incrementally extracts title, summary, characters, scenes, and spoken
 * dialogue lines from a partially streamed JSON buffer without throwing.
 */
export function extractPartialAiStory(rawBuffer: string): PartialAiGeneratedStory {
  const cleaned = rawBuffer.replace(/^```(?:json)?\s*/i, "").trimStart();
  const titleKm = cleanHeaderText(readJsonStringField(cleaned, "titleKm"));
  const summaryKm = cleanHeaderText(readJsonStringField(cleaned, "summaryKm"));

  const characters: AiStoryCharacterSpec[] = [];
  const charsMatch = cleaned.match(/"characters"\s*:\s*\[/);
  if (charsMatch && charsMatch.index !== undefined) {
    const afterChars = cleaned.slice(charsMatch.index + charsMatch[0].length);
    for (const block of extractObjectBlocks(afterChars)) {
      const nameKm = cleanSpeakerName(readJsonStringField(block, "nameKm"));
      if (!nameKm) continue;
      const ageMatch = block.match(/"age"\s*:\s*(\d+)/);
      const parsedAge = ageMatch ? Number(ageMatch[1]) : 28;
      const age =
        Number.isFinite(parsedAge) && parsedAge >= 1 && parsedAge <= 105
          ? Math.round(parsedAge)
          : 28;
      const roleKm = cleanHeaderText(readJsonStringField(block, "roleKm"));
      characters.push({ nameKm, age, roleKm });
    }
  }

  const scenes: AiStorySceneSpec[] = [];
  const scenesMatch = cleaned.match(/"scenes"\s*:\s*\[/);
  if (scenesMatch && scenesMatch.index !== undefined) {
    const afterScenes = cleaned.slice(scenesMatch.index + scenesMatch[0].length);
    for (const sBlock of extractObjectBlocks(afterScenes)) {
      const sceneTitleKm = cleanHeaderText(readJsonStringField(sBlock, "sceneTitleKm"));
      const timeOfDayKm = cleanHeaderText(readJsonStringField(sBlock, "timeOfDayKm"));
      const stageDirectionKm = cleanHeaderText(readJsonStringField(sBlock, "stageDirectionKm"))
        .replace(/[()]/g, "")
        .trim();

      const dialogues: AiStoryDialogueLine[] = [];
      const dlgMatch = sBlock.match(/"dialogues"\s*:\s*\[/);
      if (dlgMatch && dlgMatch.index !== undefined) {
        const afterDlg = sBlock.slice(dlgMatch.index + dlgMatch[0].length);
        for (const dBlock of extractObjectBlocks(afterDlg)) {
          const speakerKm = cleanSpeakerName(readJsonStringField(dBlock, "speakerKm"));
          const lineKm = cleanDialogueForAiScript(readJsonStringField(dBlock, "lineKm"));
          if (!speakerKm && !lineKm) continue;
          dialogues.push({ speakerKm, lineKm });
        }
      }

      if (!sceneTitleKm && !stageDirectionKm && dialogues.length === 0) continue;
      scenes.push({
        sceneTitleKm: sceneTitleKm || `ឈុតទី ${toKhmerDigits(scenes.length + 1)}`,
        timeOfDayKm,
        stageDirectionKm,
        dialogues,
      });
    }
  }

  return {
    titleKm,
    summaryKm,
    characters,
    scenes,
  };
}

export async function generateAiStoryTitles(params: {
  genre: AiStoryGenre;
  tone: AiStoryTone;
  settingHint?: string;
}): Promise<AiTitleSuggestionsResponse> {
  const resp = await fetch("/api/story3d/generate-title", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = (await resp.json().catch(() => ({}))) as Record<string, unknown>;
  if (!resp.ok) {
    throw new Error(
      typeof data.error === "string" && data.error.trim()
        ? data.error
        : "មិនអាចបង្កើតចំណងជើងដោយ AI បានទេ។"
    );
  }
  const titles = Array.isArray(data.titles)
    ? data.titles
        .map((t) => (typeof t === "string" ? cleanHeaderText(t) : ""))
        .filter(Boolean)
    : [];
  if (titles.length === 0) {
    throw new Error("AI មិនបានត្រឡប់ចំណងជើងមកវិញទេ សូមសាកល្បងម្ដងទៀត។");
  }
  return {
    titles,
    modelUsed: typeof data.modelUsed === "string" ? data.modelUsed : "gemini-3.5-flash-lite",
    elapsedMs: typeof data.elapsedMs === "number" ? data.elapsedMs : undefined,
  };
}

export async function generateAiStoryScript(
  request: AiStoryGenerateRequest
): Promise<AiStoryGenerateResponse> {
  const resp = await fetch("/api/story3d/generate-script", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  const data = (await resp.json().catch(() => ({}))) as Record<string, unknown>;
  if (!resp.ok) {
    throw new Error(
      typeof data.error === "string" && data.error.trim()
        ? data.error
        : "មិនអាចបង្កើតសាច់រឿងដោយ AI បានទេ។"
    );
  }
  const normalized = normalizeAiGeneratedStory(data.story, request.characterCount);
  if (!normalized) {
    throw new Error("ទម្រង់សាច់រឿងដែល AI បង្កើតមិនទាន់ពេញលេញ សូមសាកល្បងម្ដងទៀត។");
  }
  const markdown =
    typeof data.markdown === "string" && data.markdown.trim()
      ? data.markdown
      : formatGeneratedStoryAsMarkdown(normalized);

  return {
    story: normalized,
    markdown,
    modelUsed: typeof data.modelUsed === "string" ? data.modelUsed : "gemini-3.5-flash-lite",
    elapsedMs: typeof data.elapsedMs === "number" ? data.elapsedMs : undefined,
    speed: data.speed === "balanced" ? "balanced" : "lightning",
  };
}

export interface StreamAiStoryCallbacks {
  onPartial?: (partial: PartialAiGeneratedStory, rawBuffer: string) => void;
  onFirstToken?: (elapsedMs: number) => void;
}

/**
 * Streams a Khmer story script over SSE from `/api/story3d/generate-script-stream`
 * so the user sees titles, characters, scenes, and dialogues appear immediately.
 */
export async function streamAiStoryScript(
  request: AiStoryGenerateRequest,
  callbacks?: StreamAiStoryCallbacks,
  signal?: AbortSignal
): Promise<AiStoryGenerateResponse> {
  const startedAt = Date.now();
  const resp = await fetch("/api/story3d/generate-script-stream", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify(request),
    signal,
  });

  const contentType = resp.headers.get("content-type") ?? "";
  if (!resp.ok || !contentType.includes("text/event-stream") || !resp.body) {
    const data = (await resp.json().catch(() => ({}))) as Record<string, unknown>;
    if (!resp.ok) {
      throw new Error(
        typeof data.error === "string" && data.error.trim()
          ? data.error
          : "មិនអាចបង្កើតសាច់រឿងដោយ AI បានទេ។"
      );
    }
    const normalized = normalizeAiGeneratedStory(data.story, request.characterCount);
    if (!normalized) {
      throw new Error("ទម្រង់សាច់រឿងដែល AI បង្កើតមិនទាន់ពេញលេញ សូមសាកល្បងម្ដងទៀត។");
    }
    return {
      story: normalized,
      markdown:
        typeof data.markdown === "string" && data.markdown.trim()
          ? data.markdown
          : formatGeneratedStoryAsMarkdown(normalized),
      modelUsed: typeof data.modelUsed === "string" ? data.modelUsed : "gemini-3.5-flash-lite",
      elapsedMs:
        typeof data.elapsedMs === "number" ? data.elapsedMs : Date.now() - startedAt,
      speed: data.speed === "balanced" ? "balanced" : "lightning",
    };
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let sseBuffer = "";
  let rawJsonBuffer = "";
  let sawFirstToken = false;
  let finalPayload: AiStoryGenerateResponse | null = null;
  let streamErrorMsg: string | null = null;

  const processEventBlock = (block: string) => {
    let eventName = "message";
    const dataLines: string[] = [];
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trim());
      }
    }
    const dataRaw = dataLines.join("\n");
    if (!dataRaw) return;
    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(dataRaw) as Record<string, unknown>;
    } catch {
      return;
    }

    if (eventName === "delta" && typeof payload.text === "string") {
      if (!sawFirstToken) {
        sawFirstToken = true;
        callbacks?.onFirstToken?.(Date.now() - startedAt);
      }
      rawJsonBuffer += payload.text;
      callbacks?.onPartial?.(extractPartialAiStory(rawJsonBuffer), rawJsonBuffer);
    } else if (eventName === "done") {
      const normalized = normalizeAiGeneratedStory(payload.story, request.characterCount);
      if (normalized) {
        finalPayload = {
          story: normalized,
          markdown:
            typeof payload.markdown === "string" && payload.markdown.trim()
              ? payload.markdown
              : formatGeneratedStoryAsMarkdown(normalized),
          modelUsed:
            typeof payload.modelUsed === "string"
              ? payload.modelUsed
              : resolveAiStorySpeedOption(request.speed).model,
          elapsedMs:
            typeof payload.elapsedMs === "number"
              ? payload.elapsedMs
              : Date.now() - startedAt,
          speed: payload.speed === "balanced" ? "balanced" : "lightning",
        };
      }
    } else if (eventName === "error") {
      streamErrorMsg =
        typeof payload.error === "string" && payload.error.trim()
          ? payload.error
          : "មិនអាចបង្កើតសាច់រឿងដោយ AI បានទេ។";
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    sseBuffer += decoder.decode(value, { stream: true });
    let sepIdx = sseBuffer.indexOf("\n\n");
    while (sepIdx !== -1) {
      const block = sseBuffer.slice(0, sepIdx);
      sseBuffer = sseBuffer.slice(sepIdx + 2);
      processEventBlock(block);
      sepIdx = sseBuffer.indexOf("\n\n");
    }
  }
  if (sseBuffer.trim()) {
    processEventBlock(sseBuffer);
  }

  if (streamErrorMsg) {
    throw new Error(streamErrorMsg);
  }
  if (!finalPayload) {
    throw new Error("ទម្រង់សាច់រឿងដែល AI បង្កើតមិនទាន់ពេញលេញ សូមសាកល្បងម្ដងទៀត។");
  }
  return finalPayload;
}
