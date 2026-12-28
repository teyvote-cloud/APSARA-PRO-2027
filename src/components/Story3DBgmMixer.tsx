import React from "react";
import { Music, Play, Square, Volume2, VolumeX, CopyCheck, Repeat, ArrowRight } from "lucide-react";
import {
  STORY3D_BGM_LIBRARY,
  STORY3D_BGM_TRACK_IDS,
  normalizeSceneAudio,
  type Story3DBgmTrackId,
  type Story3DSceneAudio,
} from "../utils/story3dAudio";

interface Story3DBgmMixerProps {
  audio: Story3DSceneAudio | undefined;
  sceneDurationSec: number;
  previewingTrackId: Story3DBgmTrackId | null;
  onChangeAudio: (next: Story3DSceneAudio) => void;
  onTogglePreview: (trackId: Story3DBgmTrackId) => void;
  onApplyMixToAll: (mix: Pick<Story3DSceneAudio, "volume" | "ambienceVolume" | "fadeInSec" | "fadeOutSec">) => void;
}

export const Story3DBgmMixer: React.FC<Story3DBgmMixerProps> = ({
  audio,
  sceneDurationSec,
  previewingTrackId,
  onChangeAudio,
  onTogglePreview,
  onApplyMixToAll,
}) => {
  const current = normalizeSceneAudio(audio);
  const trackMeta = STORY3D_BGM_LIBRARY[current.trackId];

  // Build crisp SVG envelope path showing Fade In -> Sustain -> Fade Out
  const dur = Math.max(1, sceneDurationSec);
  const w = 260;
  const h = 36;
  const padY = 4;
  const maxPeakY = padY + (1 - (current.muted || current.trackId === "none" ? 0 : current.volume)) * (h - padY * 2);
  const xIn = Math.min(w * 0.45, (current.fadeInSec / dur) * w);
  const xOut = Math.max(w * 0.55, w - (current.fadeOutSec / dur) * w);
  const baseY = h - padY;
  const envPoints = `${0},${baseY} ${xIn.toFixed(1)},${maxPeakY.toFixed(1)} ${xOut.toFixed(1)},${maxPeakY.toFixed(1)} ${w},${baseY}`;
  const envFill = `${envPoints} ${w},${baseY} 0,${baseY}`;

  return (
    <div
      data-testid="story3d-bgm-mixer"
      className="p-2.5 rounded-lg bg-[#0B0E14] border border-white/10 flex flex-col gap-2"
    >
      {/* Header + Mute */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Music className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span className="text-[11px] font-semibold text-amber-200 truncate">
            ភ្លេងផ្ទៃខាងក្រោយ (BGM Library)
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            data-testid="story3d-bgm-loop"
            aria-pressed={current.loop !== false}
            aria-label={current.loop !== false ? "ចាក់ឡើងវិញបទភ្លេង កំពុងបើក" : "ចាក់ឡើងវិញបទភ្លេង កំពុងបិទ"}
            title={current.loop !== false ? "Loop: បើក (ចាក់ឡើងវិញ)" : "Loop: បិទ (ចាក់ម្ដង)"}
            onClick={() => onChangeAudio({ ...current, loop: current.loop === false })}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border whitespace-nowrap cursor-pointer ${
              current.loop !== false
                ? "bg-amber-400/15 border-amber-300/45 text-amber-200"
                : "bg-white/[0.04] border-white/15 text-slate-300"
            }`}
          >
            {current.loop !== false ? <Repeat className="w-3 h-3" /> : <ArrowRight className="w-3 h-3" />}
            <span>{current.loop !== false ? "Loop" : "ម្ដង"}</span>
          </button>

          <button
            type="button"
            data-testid="story3d-bgm-mute"
            aria-pressed={current.muted}
            aria-label={current.muted ? "បើកសំឡេងភ្លេងឈុត" : "បិទសំឡេងភ្លេងឈុត"}
            onClick={() => onChangeAudio({ ...current, muted: !current.muted })}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border whitespace-nowrap cursor-pointer ${
              current.muted
                ? "bg-rose-500/20 border-rose-400/50 text-rose-200"
                : "bg-emerald-500/15 border-emerald-400/40 text-emerald-200"
            }`}
          >
            {current.muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
            <span>{current.muted ? "បិទ" : "បើក"}</span>
          </button>
        </div>
      </div>

      {/* Built-in 6 Track Library Cards */}
      <div className="grid grid-cols-1 gap-1 max-h-[132px] overflow-y-auto pr-0.5">
        {STORY3D_BGM_TRACK_IDS.map((id) => {
          const meta = STORY3D_BGM_LIBRARY[id];
          const isSelected = current.trackId === id;
          const isPreviewing = previewingTrackId === id;
          return (
            <div
              key={id}
              data-testid={`story3d-bgm-track-${id}`}
              onClick={() => onChangeAudio({ ...current, trackId: id, muted: false })}
              className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-md border transition cursor-pointer ${
                isSelected
                  ? "bg-amber-400/15 border-amber-300/60 text-white"
                  : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07]"
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: meta.accentColor }}
                />
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold truncate">{meta.titleKm}</div>
                  <div className="text-[9.5px] text-slate-400 truncate">
                    {meta.moodKm}
                    {meta.bpm > 0 ? ` · ${meta.bpm} BPM` : ""}
                  </div>
                </div>
              </div>

              {id !== "none" && (
                <button
                  type="button"
                  data-testid={`story3d-bgm-preview-${id}`}
                  aria-label={isPreviewing ? `ផ្អាកសាកល្បង ${meta.titleKm}` : `សាកល្បង ${meta.titleKm}`}
                  aria-pressed={isPreviewing}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isSelected) {
                      onChangeAudio({ ...current, trackId: id, muted: false });
                    }
                    onTogglePreview(id);
                  }}
                  className={`inline-flex items-center justify-center w-6 h-6 rounded border shrink-0 cursor-pointer ${
                    isPreviewing
                      ? "bg-amber-400/30 border-amber-300 text-amber-100"
                      : "bg-white/[0.06] border-white/15 text-slate-200 hover:bg-white/[0.14]"
                  }`}
                >
                  {isPreviewing ? <Square className="w-2.5 h-2.5 fill-current" /> : <Play className="w-2.5 h-2.5 fill-current" />}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Live Envelope Visualizer */}
      <div className="rounded-md bg-[#07090F] border border-white/10 p-1.5">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="w-full h-8 overflow-visible"
          aria-label="ក្រាហ្វកម្រិតភ្លេង Fade In និង Fade Out"
        >
          <polygon points={envFill} fill={trackMeta.accentColor} fillOpacity={0.2} />
          <polyline
            points={envPoints}
            fill="none"
            stroke={current.muted || current.trackId === "none" ? "#64748b" : trackMeta.accentColor}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </svg>
        <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 mt-0.5">
          <span>In {current.fadeInSec.toFixed(1)}s</span>
          <span className="text-slate-300">{trackMeta.ambienceLabelKm}</span>
          <span>Out {current.fadeOutSec.toFixed(1)}s</span>
        </div>
      </div>

      {/* Volume + Ambience + Fade Mix Sliders */}
      <div className="grid grid-cols-2 gap-x-2.5 gap-y-2">
        <label className="text-[10px] text-slate-400">
          ភ្លេង BGM: <span className="font-mono text-amber-200">{Math.round(current.volume * 100)}%</span>
          <input
            type="range"
            aria-label="កម្រិតសំឡេងភ្លេង BGM"
            min={0}
            max={1}
            step={0.01}
            value={current.volume}
            onChange={(e) => onChangeAudio({ ...current, volume: Number(e.target.value) })}
            className="w-full accent-amber-400 mt-0.5 cursor-pointer"
          />
        </label>

        <label className="text-[10px] text-slate-400">
          បរិយាកាស: <span className="font-mono text-sky-200">{Math.round(current.ambienceVolume * 100)}%</span>
          <input
            type="range"
            aria-label="កម្រិតសំឡេងបរិយាកាស"
            min={0}
            max={1}
            step={0.01}
            value={current.ambienceVolume}
            onChange={(e) => onChangeAudio({ ...current, ambienceVolume: Number(e.target.value) })}
            className="w-full accent-sky-400 mt-0.5 cursor-pointer"
          />
        </label>

        <label className="text-[10px] text-slate-400">
          Fade In: <span className="font-mono text-emerald-200">{current.fadeInSec.toFixed(1)}s</span>
          <input
            type="range"
            aria-label="រយៈពេល Fade In"
            min={0}
            max={2.5}
            step={0.1}
            value={current.fadeInSec}
            onChange={(e) => onChangeAudio({ ...current, fadeInSec: Number(e.target.value) })}
            className="w-full accent-emerald-400 mt-0.5 cursor-pointer"
          />
        </label>

        <label className="text-[10px] text-slate-400">
          Fade Out: <span className="font-mono text-rose-200">{current.fadeOutSec.toFixed(1)}s</span>
          <input
            type="range"
            aria-label="រយៈពេល Fade Out"
            min={0}
            max={2.5}
            step={0.1}
            value={current.fadeOutSec}
            onChange={(e) => onChangeAudio({ ...current, fadeOutSec: Number(e.target.value) })}
            className="w-full accent-rose-400 mt-0.5 cursor-pointer"
          />
        </label>
      </div>

      {/* Apply Mix Levels Across All Scenes */}
      <button
        type="button"
        data-testid="story3d-bgm-apply-all"
        onClick={() =>
          onApplyMixToAll({
            volume: current.volume,
            ambienceVolume: current.ambienceVolume,
            fadeInSec: current.fadeInSec,
            fadeOutSec: current.fadeOutSec,
          })
        }
        className="inline-flex items-center justify-center gap-1.5 w-full py-1.5 rounded-md bg-white/[0.05] hover:bg-amber-400/15 border border-white/10 hover:border-amber-300/40 text-[10.5px] font-medium text-slate-200 transition cursor-pointer"
      >
        <CopyCheck className="w-3.5 h-3.5 text-amber-300" />
        <span>អនុវត្តកម្រិត Mix លើគ្រប់ឈុត</span>
      </button>
    </div>
  );
};
