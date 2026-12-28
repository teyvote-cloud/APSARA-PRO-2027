import { DEFAULT_SCENE_AUDIO } from "./story3dAudio.ts";
import type {
  Story3DBackgroundId,
  Story3DProject,
  Story3DScene,
} from "./story3dState.ts";

export const KHMER_ORTHOGRAPHY_PIPELINE_ASSET_PATH =
  "/assets/aistudio/gemini-code-1798337822800_2b0d636a.json";

export interface OrthographyVowelExample {
  word: string;
  group?: string;
  type?: string;
}

export interface OrthographyDrill {
  word: string;
  syllables?: readonly string[];
  breakdown?: string;
  note?: string;
}

export interface OrthographyPipelineModule {
  id: string;
  title: string;
  narration_km?: string;
  visual_prompt_3d?: string;
  examples?: readonly OrthographyVowelExample[];
  drills?: readonly OrthographyDrill[];
}

export interface OrthographyQuizQuestion {
  q: string;
  answer: string;
}

export interface KhmerOrthographyPipelineData {
  project_title: string;
  target_audience: string;
  language: string;
  aspect_ratios: readonly string[];
  camera_style: string;
  modules: readonly OrthographyPipelineModule[];
  quiz_questions: readonly OrthographyQuizQuestion[];
}

/** Exact pipeline JSON loaded from `/assets/aistudio/gemini-code-1798337822800_2b0d636a.json` */
export const KHMER_ORTHOGRAPHY_PIPELINE_DATA: KhmerOrthographyPipelineData = {
  project_title: "Khmer Orthography & Syllables 3D Kids Series",
  target_audience: "Kids (Ages 6-12)",
  language: "km",
  aspect_ratios: ["16:9", "9:16"],
  camera_style: "locked_off_or_gentle_3d_showcase",
  modules: [
    {
      id: "m1_structure",
      title: "ផ្នែកធំៗនៃអក្សរខ្មែរ",
      narration_km:
        "អក្សរខ្មែរមាន ៣ ផ្នែកធំៗ គឺ ព្យញ្ជនៈ ៣៣ តួ ស្រៈ និងវណ្ណយុត្ត ព្រមទាំងមានជើងព្យញ្ជនៈសម្រាប់ផ្សំ។",
      visual_prompt_3d:
        "Cute 3D Pixar-style floating blocks in an Angkor-inspired classroom showing ព្យញ្ជនៈ, ស្រៈ, and វណ្ណយុត្ត with warm golden lighting.",
    },
    {
      id: "m2_vowels",
      title: "ស្រៈនិស្ស័យ និងស្រៈពេញតួ",
      narration_km:
        "ស្រៈនិស្ស័យត្រូវផ្សំជាមួយព្យញ្ជនៈដើម ដូចជា កា និង គា រីឯស្រៈពេញតួអាចឈរតែឯងបាន ដូចជា ឥ ឧ ឪ និង ឱ។",
      examples: [
        { word: "កា", group: "អ" },
        { word: "គា", group: "អ៊" },
        { word: "ឪពុក", type: "full_vowel" },
        { word: "ឱកាស", type: "full_vowel" },
      ],
    },
    {
      id: "m3_legs_syllables",
      title: "ការផ្សំជើងព្យញ្ជនៈ និងបំបែកព្យាង្គ",
      drills: [
        { word: "ស្ពាន", syllables: ["ស្ពាន"], breakdown: "ស + ជើង ព + ា + ន" },
        { word: "ប្រាសាទ", syllables: ["ប្រា", "សាទ"], breakdown: "ប+ជើង រ+ា | ស+ា+ទ" },
        { word: "គ្រូពេទ្យ", syllables: ["គ្រូ", "ពេទ្យ"], breakdown: "គ+ជើង រ+ូ | ព+េ+ទ្យ" },
        {
          word: "ព្រះអាទិត្យ",
          syllables: ["ព្រះ", "អា", "ទិត្យ"],
          breakdown: "ព+ជើង រ+ះ | អ+ា | ទ+ិ+ត្យ",
        },
      ],
    },
    {
      id: "m4_orthography_advanced",
      title: "ទណ្ឌឃាដ និងតួប្រកបស្មុគស្មាញ",
      drills: [
        { word: "កេរ្តិ៍ឈ្មោះ", note: "ប្រកប រ + ជើង ត + ទណ្ឌឃាដ" },
        { word: "វប្បធម៌", note: "ទណ្ឌឃាដលើ ម អាន ធ័រ" },
        { word: "អភិវឌ្ឍន៍", note: "ទណ្ឌឃាដលើ ន បំបាំងសំឡេងចុង" },
        { word: "ប្រវត្តិសាស្ត្រ", note: "ចង្កោម ស្ត្រ នៅចុងពាក្យ" },
      ],
    },
  ],
  quiz_questions: [
    {
      q: "ពាក្យ «អភិវឌ្ឍន៍» មានទណ្ឌឃាដលើតួណា?",
      answer: "លើ «ន» ដើម្បីបំបាំងសំឡេងតួចុងក្រោយ",
    },
    {
      q: "ពាក្យ «ឧទ្យាន» បំបែកព្យាង្គយ៉ាងដូចម្តេច?",
      answer: "ឧ + ទ្យាន",
    },
    {
      q: "ពាក្យ «ក្ដីសង្ឃឹម» ព្យាង្គទី១ ផ្សំពីអ្វី?",
      answer: "ក + ជើង ដ + ស្រៈ ៃ",
    },
  ],
};

/** Optional editorial note shown subtly on known spelling nuances */
export function getQuizEditorialNoteKm(question: string): string | null {
  if (question.includes("ក្ដី")) {
    return "កំណត់សម្គាល់៖ តាមអក្ខរាវិរុទ្ធខ្មែរ ព្យាង្គ «ក្ដី» ប្រើ ស្រៈ ី (ក + ជើង ដ + ស្រៈ ី)។";
  }
  return null;
}

export function buildModuleSubtitleKm(mod: OrthographyPipelineModule): string {
  if (mod.narration_km && mod.narration_km.trim().length > 0) {
    return mod.narration_km.trim();
  }
  if (mod.drills && mod.drills.length > 0) {
    return mod.drills
      .map((d) => {
        if (d.breakdown) return `«${d.word}» (${d.breakdown})`;
        if (d.note) return `«${d.word}» (${d.note})`;
        return `«${d.word}»`;
      })
      .join(" · ");
  }
  if (mod.examples && mod.examples.length > 0) {
    return mod.examples.map((e) => `«${e.word}»`).join(" · ");
  }
  return mod.title;
}

export function serializePipelineJson(
  data: KhmerOrthographyPipelineData = KHMER_ORTHOGRAPHY_PIPELINE_DATA
): string {
  return JSON.stringify(data, null, 2);
}

/**
 * Converts the 4 modules + 3 quiz questions into a complete playable 7-scene
 * Story3DProject ready for TTS narration, 3D stage showcase, and WebM export.
 */
export function buildStory3DProjectFromPipeline(
  data: KhmerOrthographyPipelineData = KHMER_ORTHOGRAPHY_PIPELINE_DATA
): Story3DProject {
  const stamp = Date.now().toString(36);
  const scenes: Story3DScene[] = [];

  const moduleBg = (id: string): Story3DBackgroundId => {
    if (id === "m1_structure") return "kids_playground_khmer_literacy_popup";
    if (id === "m2_vowels") return "kids_playground_srah_popup";
    if (id === "m3_legs_syllables") return "kids_playground_khmer_literacy_popup";
    return "kids_playground_khmer_pond_popup";
  };

  data.modules.forEach((mod, idx) => {
    scenes.push({
      id: `ortho-mod-${mod.id}-${stamp}`,
      titleKm: `${idx + 1}. ${mod.title}`,
      durationSec: mod.drills && mod.drills.length > 0 ? 8 : 6,
      backgroundId: moduleBg(mod.id),
      cameraPreset: idx % 2 === 0 ? "wide" : "orbit_gentle",
      subtitleText: buildModuleSubtitleKm(mod),
      bgm: { ...DEFAULT_SCENE_AUDIO, trackId: "village_breeze" },
      actors: [
        {
          id: `ortho-act-${idx}-lead-${stamp}`,
          characterId: "apsara",
          x: -0.65,
          z: 0.2,
          facingYaw: 0.25,
          scale: 1.0,
          emotion: "joy_happy",
          action: idx === 0 ? "wave" : "talk",
          isSpeaking: true,
        },
        {
          id: `ortho-act-${idx}-kid-${stamp}`,
          characterId: "khmer_krama_boy",
          x: 0.65,
          z: 0.25,
          facingYaw: -0.25,
          scale: 0.94,
          emotion: "surprised",
          action: "cheer_hop",
          isSpeaking: false,
        },
      ],
    });
  });

  data.quiz_questions.forEach((qq, qIdx) => {
    scenes.push({
      id: `ortho-quiz-${qIdx + 1}-${stamp}`,
      titleKm: `សំណួរទី ${qIdx + 1}`,
      durationSec: 6,
      backgroundId: "kids_playground_khmer_literacy_popup",
      cameraPreset: "two_shot",
      subtitleText: `សំណួរ៖ ${qq.q} — ចម្លើយ៖ ${qq.answer}`,
      bgm: { ...DEFAULT_SCENE_AUDIO, trackId: "village_breeze" },
      actors: [
        {
          id: `ortho-qact-${qIdx}-host-${stamp}`,
          characterId: "apsara",
          x: -0.6,
          z: 0.22,
          facingYaw: 0.22,
          scale: 1.0,
          emotion: "asking_probing",
          action: "talk",
          isSpeaking: true,
        },
        {
          id: `ortho-qact-${qIdx}-student-${stamp}`,
          characterId: "khmer_krama_boy",
          x: 0.6,
          z: 0.22,
          facingYaw: -0.22,
          scale: 0.95,
          emotion: "proud",
          action: "cheer_hop",
          isSpeaking: false,
        },
      ],
    });
  });

  return {
    version: 1,
    titleKm: "អក្ខរាវិរុទ្ធ & ព្យាង្គខ្មែរ (វីដេអូ 3D កុមារ)",
    scenes,
    updatedAt: new Date().toISOString(),
    lockConsistency: true,
  };
}

export interface OrthographyEpisodeSpec {
  id: "ep1_kids" | "ep2_drills";
  titleKm: string;
  audienceKm: string;
  targetDurationLabelKm: string;
  moduleIds: readonly string[];
  quizIndices: readonly number[];
  accentHex: string;
}

export const KHMER_ORTHOGRAPHY_EPISODES: readonly OrthographyEpisodeSpec[] = [
  {
    id: "ep1_kids",
    titleKm: "Episode 1៖ មូលដ្ឋានអក្សរ & ស្រៈ (កុមារតូច)",
    audienceKm: "កុមារតូច (៦–៨ ឆ្នាំ)",
    targetDurationLabelKm: "៣–៥ នាទី/ភាគ",
    moduleIds: ["m1_structure", "m2_vowels"],
    quizIndices: [1],
    accentHex: "#10b981",
  },
  {
    id: "ep2_drills",
    titleKm: "Episode 2៖ កម្រងលំហាត់ផ្សំជើង & ទណ្ឌឃាដ",
    audienceKm: "កម្រងលំហាត់ (៨–១២ ឆ្នាំ)",
    targetDurationLabelKm: "៣–៥ នាទី/ភាគ",
    moduleIds: ["m3_legs_syllables", "m4_orthography_advanced"],
    quizIndices: [0, 2],
    accentHex: "#a855f7",
  },
] as const;

export function buildStory3DProjectFromEpisode(
  episodeId: OrthographyEpisodeSpec["id"],
  data: KhmerOrthographyPipelineData = KHMER_ORTHOGRAPHY_PIPELINE_DATA
): Story3DProject {
  const ep =
    KHMER_ORTHOGRAPHY_EPISODES.find((e) => e.id === episodeId) ??
    KHMER_ORTHOGRAPHY_EPISODES[0];
  const filtered: KhmerOrthographyPipelineData = {
    ...data,
    modules: data.modules.filter((m) => ep.moduleIds.includes(m.id)),
    quiz_questions: ep.quizIndices
      .map((i) => data.quiz_questions[i])
      .filter((q): q is OrthographyQuizQuestion => Boolean(q)),
  };
  const project = buildStory3DProjectFromPipeline(filtered);
  return {
    ...project,
    titleKm: ep.titleKm,
  };
}

export interface SyllableTimingSlot {
  text: string;
  startSec: number;
  endSec: number;
}

/** Splits a sequence of syllables or words evenly across a TTS window for color highlight syncing */
export function computeSyllableHighlightTimings(
  syllables: readonly string[],
  totalDurationSec: number
): SyllableTimingSlot[] {
  const safeList = syllables.filter((s) => s.trim().length > 0);
  if (safeList.length === 0) return [];
  const safeDur = Math.max(0.5, Number.isFinite(totalDurationSec) ? totalDurationSec : 3);
  const step = safeDur / safeList.length;
  return safeList.map((text, idx) => ({
    text,
    startSec: Number((idx * step).toFixed(3)),
    endSec: Number(((idx + 1) * step).toFixed(3)),
  }));
}

export function getActiveSyllableHighlightIndex(
  timings: readonly SyllableTimingSlot[],
  elapsedSec: number
): number {
  if (timings.length === 0) return -1;
  if (elapsedSec <= 0) return 0;
  for (let i = 0; i < timings.length; i += 1) {
    if (elapsedSec < timings[i].endSec) return i;
  }
  return timings.length - 1;
}

export interface QuizCountdownState {
  remainingSec: number;
  progress01: number;
  revealed: boolean;
}

/** Computes live 5-second retention countdown state for end-of-video Quiz Overlay */
export function computeQuizCountdownState(
  elapsedSec: number,
  durationSec = 5
): QuizCountdownState {
  const safeDur = Math.max(1, Number.isFinite(durationSec) ? durationSec : 5);
  const safeElapsed = Math.max(0, Number.isFinite(elapsedSec) ? elapsedSec : 0);
  const clamped = Math.min(safeDur, safeElapsed);
  const remainingSec = Math.max(0, Math.ceil(safeDur - clamped));
  return {
    remainingSec,
    progress01: clamped / safeDur,
    revealed: safeElapsed >= safeDur,
  };
}
