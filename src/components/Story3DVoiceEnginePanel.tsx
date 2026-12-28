import React from "react";
import { AudioLines, Check, Loader2, RotateCcw, Volume2 } from "lucide-react";
import {
  MMS_V3_COMBO_LABEL,
  NEURAL_VOICE_GENDER_MODES,
  formatMmsV3TargetLabel,
  resolveMmsV3TargetEngine,
  type DubEngine,
  type GeminiTtsModelChoice,
  type NeuralVoiceGenderMode,
} from "../types/drama";

export interface Story3DVoiceEngineMeta {
  id: DubEngine;
  label: string;
}

export const STORY3D_VOICE_ENGINES: ReadonlyArray<Story3DVoiceEngineMeta> = [
  { id: "auto", label: "ApsaraVox 23" },
  { id: "voxcpm2", label: "VoxCPM2" },
  { id: "edge", label: "Neural ខ្មែរ" },
  { id: "gemini-tts", label: "Gemini TTS" },
  { id: "mms-tts-khm", label: "MMS-TTS ខ្មែរ" },
  { id: "khmer-tts-v3", label: "Khmer TTS v3" },
];

export function formatStory3DEngineBadge(engineUsed?: string, engineId?: DubEngine): string {
  const raw = (engineUsed || "").toLowerCase();
  if (raw.includes("mms") && raw.includes("v3")) return "MMS+v3";
  if (raw.includes("khmer-tts-v3") || raw.includes("v3")) return "v3";
  if (raw.includes("mms")) return "MMS";
  if (raw.includes("gemini")) return "Gemini";
  if (raw.includes("edge") || raw.includes("neural")) return "Neural";
  if (raw.includes("voxcpm2")) return "VoxCPM2";
  if (engineId === "mms-v3-combo") return "MMS+v3";
  if (engineId === "khmer-tts-v3") return "v3";
  if (engineId === "mms-tts-khm") return "MMS";
  if (engineId === "gemini-tts") return "Gemini";
  if (engineId === "edge") return "Neural";
  if (engineId === "voxcpm2") return "VoxCPM2";
  return "ApsaraVox";
}

export function getStory3DEngineShortLabel(engine?: DubEngine): string {
  switch (engine) {
    case "voxcpm2":
      return "VoxCPM2";
    case "edge":
      return "Neural ខ្មែរ";
    case "gemini-tts":
      return "Gemini TTS";
    case "mms-tts-khm":
      return "MMS-TTS ខ្មែរ";
    case "khmer-tts-v3":
      return "Khmer TTS v3";
    case "mms-v3-combo":
      return MMS_V3_COMBO_LABEL;
    default:
      return "ApsaraVox 23";
  }
}

export interface Story3DVoiceEnginePanelProps {
  activeEngine: DubEngine;
  onChangeEngine: (engine: DubEngine) => void;
  neuralGenderMode?: NeuralVoiceGenderMode;
  onChangeNeuralGenderMode?: (mode: NeuralVoiceGenderMode) => void;
  neuralSteadyStyle?: boolean;
  onToggleNeuralSteadyStyle?: () => void;
  geminiTtsModel?: GeminiTtsModelChoice;
  onChangeGeminiTtsModel?: (model: GeminiTtsModelChoice) => void;
  mmsTtsReady?: boolean;
  mmsTtsLoading?: boolean;
  onWarmMmsTts?: () => void;
  khmerTtsV3Ready?: boolean;
  khmerTtsV3Loading?: boolean;
  onWarmKhmerTtsV3?: () => void;
  voxCpm2Connected?: boolean;
  isSyncingVoxCpm2?: boolean;
  onSyncVoxCpm2?: () => void;
  speakerGender?: "male" | "female";
  speakerName?: string;
  testingNeuralVoice?: "Piseth" | "Sreymom" | null;
  onTestNeuralVoice?: (voice: "Piseth" | "Sreymom") => void;
}

export const Story3DVoiceEnginePanel: React.FC<Story3DVoiceEnginePanelProps> = ({
  activeEngine,
  onChangeEngine,
  neuralGenderMode = "mixed",
  onChangeNeuralGenderMode,
  neuralSteadyStyle = true,
  onToggleNeuralSteadyStyle,
  geminiTtsModel = "auto",
  onChangeGeminiTtsModel,
  mmsTtsReady = false,
  mmsTtsLoading = false,
  onWarmMmsTts,
  khmerTtsV3Ready = false,
  khmerTtsV3Loading = false,
  onWarmKhmerTtsV3,
  voxCpm2Connected = false,
  isSyncingVoxCpm2 = false,
  onSyncVoxCpm2,
  speakerGender,
  speakerName,
  testingNeuralVoice = null,
  onTestNeuralVoice,
}) => {
  const comboTarget =
    activeEngine === "mms-v3-combo"
      ? resolveMmsV3TargetEngine(speakerGender, speakerName)
      : null;

  return (
    <div
      data-testid="story3d-voice-engine-panel"
      className="p-2 rounded-lg bg-[#0B0E14]/90 border border-white/10 space-y-1.5"
    >
      <div className="flex items-center justify-between gap-2 text-[10px]">
        <span className="inline-flex items-center gap-1 font-semibold text-amber-200">
          <AudioLines className="w-3 h-3 text-amber-400 shrink-0" />
          <span>ម៉ាស៊ីនសំឡេង</span>
        </span>
        <span className="text-[9.5px] text-slate-400 truncate max-w-[160px]">
          {getStory3DEngineShortLabel(activeEngine)}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1">
        {STORY3D_VOICE_ENGINES.map((eng) => {
          const isSelected = activeEngine === eng.id;
          return (
            <button
              key={eng.id}
              type="button"
              data-testid={`story3d-engine-${eng.id}`}
              aria-pressed={isSelected}
              onClick={() => onChangeEngine(eng.id)}
              className={`px-1.5 py-1.5 rounded-md text-[10px] font-medium transition-colors text-center cursor-pointer border ${
                isSelected
                  ? eng.id === "gemini-tts"
                    ? "bg-sky-500/25 border-sky-400/60 text-sky-100"
                    : eng.id === "mms-tts-khm"
                    ? "bg-emerald-500/25 border-emerald-400/60 text-emerald-100"
                    : eng.id === "khmer-tts-v3"
                    ? "bg-fuchsia-500/25 border-fuchsia-400/60 text-fuchsia-100"
                    : "bg-amber-500/25 border-amber-400/60 text-amber-100"
                  : "bg-[#0F141E] border-white/10 text-slate-300 hover:text-white hover:bg-white/10"
              }`}
            >
              {eng.label}
            </button>
          );
        })}

        <button
          type="button"
          data-testid="story3d-engine-mms-v3-combo"
          aria-pressed={activeEngine === "mms-v3-combo"}
          onClick={() => onChangeEngine("mms-v3-combo")}
          className={`col-span-2 px-2 py-1.5 rounded-md text-[10px] font-semibold transition-colors text-center cursor-pointer border whitespace-nowrap ${
            activeEngine === "mms-v3-combo"
              ? "bg-gradient-to-r from-emerald-500/30 to-fuchsia-500/30 border-emerald-400/70 text-white"
              : "bg-[#0F141E] border-white/10 text-slate-200 hover:text-white hover:bg-white/10"
          }`}
        >
          {MMS_V3_COMBO_LABEL}
        </button>
      </div>

      {/* Contextual controls for the selected engine */}
      {activeEngine === "edge" && (
        <div className="pt-1 border-t border-white/10 space-y-1.5">
          {onChangeNeuralGenderMode && (
            <div className="grid grid-cols-3 gap-1">
              {NEURAL_VOICE_GENDER_MODES.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  aria-pressed={neuralGenderMode === m.key}
                  onClick={() => onChangeNeuralGenderMode(m.key)}
                  className={`px-1 py-1 rounded text-[9.5px] font-medium border transition cursor-pointer ${
                    neuralGenderMode === m.key
                      ? "bg-amber-500/25 border-amber-400/60 text-amber-100"
                      : "bg-[#0F141E] border-white/10 text-slate-400 hover:text-white"
                  }`}
                >
                  {m.shortLabel}
                </button>
              ))}
            </div>
          )}
          <div className="grid grid-cols-2 gap-1">
            {(
              [
                {
                  name: "Piseth" as const,
                  id: "km-KH-PisethNeural",
                  role: "ប្រុស",
                  active: neuralGenderMode !== "female_only",
                },
                {
                  name: "Sreymom" as const,
                  id: "km-KH-SreymomNeural",
                  role: "ស្រី",
                  active: neuralGenderMode !== "male_only",
                },
              ] as const
            ).map((v) => {
              const isTesting = testingNeuralVoice === v.name;
              return (
                <button
                  key={v.id}
                  type="button"
                  data-testid={`story3d-test-neural-${v.name.toLowerCase()}`}
                  disabled={Boolean(testingNeuralVoice) && !isTesting}
                  onClick={() => onTestNeuralVoice?.(v.name)}
                  title={`${v.name} (${v.id}) — សំឡេង${v.role}`}
                  className={`flex items-center justify-between gap-1 px-1.5 py-1 rounded border text-left transition cursor-pointer disabled:opacity-60 ${
                    v.active
                      ? "bg-sky-500/15 border-sky-400/40 text-sky-100 hover:bg-sky-500/25"
                      : "bg-[#0F141E] border-white/10 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[9.5px] font-semibold leading-tight truncate">
                      {v.name} · {v.role}
                    </div>
                    <div className="text-[8px] font-mono opacity-75 truncate">{v.id}</div>
                  </div>
                  {isTesting ? (
                    <Loader2 className="w-3 h-3 animate-spin text-sky-300 shrink-0" />
                  ) : (
                    <Volume2 className="w-3 h-3 text-sky-300 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
          {onToggleNeuralSteadyStyle && (
            <label className="flex items-center justify-between gap-2 px-1.5 py-1 rounded bg-white/[0.03] text-[9.5px] text-slate-300 cursor-pointer">
              <span>រក្សាស្ទីល &amp; សំឡេងថេរចប់រឿង</span>
              <input
                type="checkbox"
                checked={neuralSteadyStyle}
                onChange={onToggleNeuralSteadyStyle}
                className="w-3.5 h-3.5 accent-amber-400 cursor-pointer"
              />
            </label>
          )}
        </div>
      )}

      {activeEngine === "gemini-tts" && onChangeGeminiTtsModel && (
        <div className="pt-1 border-t border-white/10 grid grid-cols-3 gap-1">
          {(
            [
              ["auto", "Auto"],
              ["gemini-3.8-flash-tts", "3.8 Flash"],
              ["gemini-3.8-flash-lite-tts", "3.8 Lite"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={geminiTtsModel === id}
              onClick={() => onChangeGeminiTtsModel(id)}
              className={`px-1 py-1 rounded text-[9.5px] font-medium border transition cursor-pointer ${
                geminiTtsModel === id
                  ? "bg-sky-500/25 border-sky-400/60 text-sky-100"
                  : "bg-[#0F141E] border-white/10 text-slate-400 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {activeEngine === "voxcpm2" && onSyncVoxCpm2 && (
        <div className="pt-1 border-t border-white/10 flex items-center justify-between gap-1.5 text-[9.5px]">
          <span className={voxCpm2Connected ? "text-emerald-300" : "text-amber-200/85"}>
            {voxCpm2Connected ? "បានភ្ជាប់ VoxCPM2" : "VoxCPM2 មិនទាន់ភ្ជាប់"}
          </span>
          <button
            type="button"
            disabled={isSyncingVoxCpm2}
            onClick={onSyncVoxCpm2}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/35 text-amber-100 font-medium disabled:opacity-60 cursor-pointer"
          >
            {isSyncingVoxCpm2 ? (
              <Loader2 className="w-2.5 h-2.5 animate-spin" />
            ) : voxCpm2Connected ? (
              <Check className="w-2.5 h-2.5" />
            ) : (
              <RotateCcw className="w-2.5 h-2.5" />
            )}
            <span>{isSyncingVoxCpm2 ? "កំពុងភ្ជាប់..." : voxCpm2Connected ? "Sync" : "ភ្ជាប់"}</span>
          </button>
        </div>
      )}

      {activeEngine === "mms-tts-khm" && onWarmMmsTts && (
        <div className="pt-1 border-t border-white/10 flex items-center justify-between gap-1.5 text-[9.5px]">
          <span className="text-emerald-200 truncate">Meta MMS 48kHz · ប្រុស/ទូទៅ</span>
          <button
            type="button"
            disabled={mmsTtsLoading}
            onClick={onWarmMmsTts}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-100 font-medium disabled:opacity-60 cursor-pointer shrink-0"
          >
            {mmsTtsLoading ? (
              <Loader2 className="w-2.5 h-2.5 animate-spin" />
            ) : mmsTtsReady ? (
              <Check className="w-2.5 h-2.5" />
            ) : (
              <RotateCcw className="w-2.5 h-2.5" />
            )}
            <span>{mmsTtsLoading ? "កំពុងផ្ទុក..." : mmsTtsReady ? "រួចរាល់" : "ផ្ទុក"}</span>
          </button>
        </div>
      )}

      {activeEngine === "khmer-tts-v3" && onWarmKhmerTtsV3 && (
        <div className="pt-1 border-t border-white/10 flex items-center justify-between gap-1.5 text-[9.5px]">
          <span className="text-fuchsia-200 truncate">Khmer TTS v3 48kHz · ស្រី</span>
          <button
            type="button"
            disabled={khmerTtsV3Loading}
            onClick={onWarmKhmerTtsV3}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-fuchsia-500/20 hover:bg-fuchsia-500/35 text-fuchsia-100 font-medium disabled:opacity-60 cursor-pointer shrink-0"
          >
            {khmerTtsV3Loading ? (
              <Loader2 className="w-2.5 h-2.5 animate-spin" />
            ) : khmerTtsV3Ready ? (
              <Check className="w-2.5 h-2.5" />
            ) : (
              <RotateCcw className="w-2.5 h-2.5" />
            )}
            <span>
              {khmerTtsV3Loading ? "កំពុងផ្ទុក..." : khmerTtsV3Ready ? "រួចរាល់" : "ផ្ទុក"}
            </span>
          </button>
        </div>
      )}

      {activeEngine === "mms-v3-combo" && (
        <div className="pt-1 border-t border-white/10 space-y-1 text-[9.5px]">
          {comboTarget && (
            <div className="px-1.5 py-0.5 rounded bg-white/[0.04] text-slate-200 truncate">
              ឈុតនេះប្រើ: <span className="font-semibold text-amber-200">{formatMmsV3TargetLabel(comboTarget)}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            {onWarmMmsTts && (
              <button
                type="button"
                disabled={mmsTtsLoading}
                onClick={onWarmMmsTts}
                className="flex-1 inline-flex items-center justify-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-100 font-medium disabled:opacity-60 cursor-pointer"
              >
                {mmsTtsLoading ? (
                  <Loader2 className="w-2.5 h-2.5 animate-spin" />
                ) : mmsTtsReady ? (
                  <Check className="w-2.5 h-2.5" />
                ) : (
                  <RotateCcw className="w-2.5 h-2.5" />
                )}
                <span>MMS {mmsTtsReady ? "រួច" : "ផ្ទុក"}</span>
              </button>
            )}
            {onWarmKhmerTtsV3 && (
              <button
                type="button"
                disabled={khmerTtsV3Loading}
                onClick={onWarmKhmerTtsV3}
                className="flex-1 inline-flex items-center justify-center gap-1 px-1.5 py-0.5 rounded bg-fuchsia-500/20 hover:bg-fuchsia-500/35 text-fuchsia-100 font-medium disabled:opacity-60 cursor-pointer"
              >
                {khmerTtsV3Loading ? (
                  <Loader2 className="w-2.5 h-2.5 animate-spin" />
                ) : khmerTtsV3Ready ? (
                  <Check className="w-2.5 h-2.5" />
                ) : (
                  <RotateCcw className="w-2.5 h-2.5" />
                )}
                <span>v3 {khmerTtsV3Ready ? "រួច" : "ផ្ទុក"}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
