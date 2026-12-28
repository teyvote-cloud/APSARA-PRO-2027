import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Music,
  Pause,
  Play,
  Repeat,
  Repeat1,
  SkipBack,
  SkipForward,
  Square,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from "lucide-react";
import { ViewportClampedPopover } from "./ViewportClampedPopover";
import {
  STORY3D_BGM_LIBRARY,
  Story3DBgmEngine,
} from "../utils/story3dAudio";
import {
  BACKGROUND_AUDIO_EVENT,
  BACKGROUND_LOOP_MODE_OPTIONS,
  BUILT_IN_BACKGROUND_TRACK_IDS,
  CUSTOM_BACKGROUND_TRACK_ID,
  cycleBackgroundLoopMode,
  formatTrackTime,
  loadBackgroundAudioSettings,
  resolveSteppedTrackId,
  resolveTrackCycleDurationSec,
  resolveTrackEndAction,
  saveBackgroundAudioSettings,
  type BackgroundAudioSettings,
  type BackgroundLoopMode,
  type BackgroundTrackSelectionId,
  type BuiltInBackgroundTrackId,
} from "../utils/backgroundAudio";

interface BackgroundAudioToggleProps {
  className?: string;
}

interface CustomAudioFile {
  name: string;
  url: string;
  durationSec: number;
}

function getLoopIcon(mode: BackgroundLoopMode) {
  if (mode === "one") return Repeat1;
  if (mode === "all") return Repeat;
  return ArrowRight;
}

export const BackgroundAudioToggle: React.FC<BackgroundAudioToggleProps> = ({
  className = "",
}) => {
  const [settings, setSettings] = useState<BackgroundAudioSettings>(() =>
    loadBackgroundAudioSettings()
  );
  const [selectedId, setSelectedId] = useState<BackgroundTrackSelectionId>(() =>
    loadBackgroundAudioSettings().trackId
  );
  const [customTrack, setCustomTrack] = useState<CustomAudioFile | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [open, setOpen] = useState(false);

  const anchorRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bgmEngineRef = useRef<Story3DBgmEngine | null>(null);
  const customAudioRef = useRef<HTMLAudioElement | null>(null);
  const customUrlRef = useRef<string | null>(null);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const selectedIdRef = useRef(selectedId);
  selectedIdRef.current = selectedId;
  const customTrackRef = useRef(customTrack);
  customTrackRef.current = customTrack;

  const isCustomActive =
    selectedId === CUSTOM_BACKGROUND_TRACK_ID && customTrack !== null;

  const activeDurationSec = isCustomActive
    ? Math.max(0, customTrack.durationSec)
    : resolveTrackCycleDurationSec(
        selectedId === CUSTOM_BACKGROUND_TRACK_ID ? settings.trackId : selectedId
      );

  const activeTitle = isCustomActive
    ? customTrack.name
    : STORY3D_BGM_LIBRARY[
        selectedId === CUSTOM_BACKGROUND_TRACK_ID ? settings.trackId : selectedId
      ].titleKm;

  const activeSubtitle = isCustomActive
    ? "ឯកសារសំឡេងផ្ទាល់ខ្លួន"
    : (() => {
        const meta =
          STORY3D_BGM_LIBRARY[
            selectedId === CUSTOM_BACKGROUND_TRACK_ID
              ? settings.trackId
              : selectedId
          ];
        return meta.bpm > 0 ? `${meta.moodKm} · ${meta.bpm} BPM` : meta.moodKm;
      })();

  const activeAccent = isCustomActive
    ? "#38bdf8"
    : STORY3D_BGM_LIBRARY[
        selectedId === CUSTOM_BACKGROUND_TRACK_ID ? settings.trackId : selectedId
      ].accentColor;

  const updateSettings = useCallback(
    (patch: Partial<BackgroundAudioSettings>) => {
      const next = saveBackgroundAudioSettings({
        ...settingsRef.current,
        ...patch,
      });
      setSettings(next);
    },
    []
  );

  // Sync settings changes across tabs/components
  useEffect(() => {
    const sync = (e: Event) => {
      const detail = (e as CustomEvent<BackgroundAudioSettings>).detail;
      const next = detail ?? loadBackgroundAudioSettings();
      setSettings(next);
    };
    window.addEventListener(BACKGROUND_AUDIO_EVENT, sync);
    return () => window.removeEventListener(BACKGROUND_AUDIO_EVENT, sync);
  }, []);

  // Initialize and dispose Web Audio engine + custom HTMLAudioElement
  useEffect(() => {
    const engine = new Story3DBgmEngine();
    bgmEngineRef.current = engine;

    const audioEl = new Audio();
    audioEl.preload = "metadata";
    customAudioRef.current = audioEl;

    return () => {
      audioEl.pause();
      audioEl.removeAttribute("src");
      customAudioRef.current = null;
      if (customUrlRef.current) {
        URL.revokeObjectURL(customUrlRef.current);
        customUrlRef.current = null;
      }
      engine.dispose();
      bgmEngineRef.current = null;
    };
  }, []);

  const handleTrackCompleted = useCallback(() => {
    const curId = selectedIdRef.current;
    const curSettings = settingsRef.current;
    const hasCustom = Boolean(customTrackRef.current);
    const outcome = resolveTrackEndAction(curId, curSettings.loopMode, hasCustom);

    if (outcome.action === "stop") {
      setIsPlaying(false);
      setElapsedSec(0);
      if (customAudioRef.current) {
        customAudioRef.current.pause();
        customAudioRef.current.currentTime = 0;
      }
      bgmEngineRef.current?.stop();
      return;
    }

    if (outcome.action === "restart") {
      setElapsedSec(0);
      if (curId === CUSTOM_BACKGROUND_TRACK_ID && customAudioRef.current) {
        customAudioRef.current.currentTime = 0;
        void customAudioRef.current.play().catch(() => setIsPlaying(false));
      }
      return;
    }

    // Switch to next track in loop-all mode
    setElapsedSec(0);
    setSelectedId(outcome.trackId);
    if (outcome.trackId !== CUSTOM_BACKGROUND_TRACK_ID) {
      const nextSettings = saveBackgroundAudioSettings({
        ...curSettings,
        trackId: outcome.trackId,
      });
      setSettings(nextSettings);
    }
  }, []);

  // Wire custom <audio> element metadata, timeupdate, and end events
  useEffect(() => {
    const audioEl = customAudioRef.current;
    if (!audioEl) return;

    const onLoadedMeta = () => {
      if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        setCustomTrack((prev) =>
          prev ? { ...prev, durationSec: audioEl.duration } : prev
        );
      }
    };
    const onTimeUpdate = () => {
      if (selectedIdRef.current === CUSTOM_BACKGROUND_TRACK_ID) {
        setElapsedSec(audioEl.currentTime);
      }
    };
    const onEnded = () => {
      if (selectedIdRef.current === CUSTOM_BACKGROUND_TRACK_ID) {
        handleTrackCompleted();
      }
    };

    audioEl.addEventListener("loadedmetadata", onLoadedMeta);
    audioEl.addEventListener("timeupdate", onTimeUpdate);
    audioEl.addEventListener("ended", onEnded);
    return () => {
      audioEl.removeEventListener("loadedmetadata", onLoadedMeta);
      audioEl.removeEventListener("timeupdate", onTimeUpdate);
      audioEl.removeEventListener("ended", onEnded);
    };
  }, [handleTrackCompleted]);

  // Keep built-in Web Audio engine and custom HTMLAudioElement synchronized
  useEffect(() => {
    const engine = bgmEngineRef.current;
    const audioEl = customAudioRef.current;
    if (!engine || !audioEl) return;

    if (isPlaying && isCustomActive && customTrack) {
      engine.stop();
      if (audioEl.src !== customTrack.url) {
        audioEl.src = customTrack.url;
      }
      audioEl.loop = settings.loopMode === "one";
      audioEl.volume = settings.muted ? 0 : Math.max(0, Math.min(1, settings.volume));
      if (audioEl.paused) {
        void audioEl.play().catch(() => setIsPlaying(false));
      }
      return;
    }

    if (!audioEl.paused) {
      audioEl.pause();
    }

    if (isPlaying && !isCustomActive) {
      const builtInId: BuiltInBackgroundTrackId =
        selectedId === CUSTOM_BACKGROUND_TRACK_ID ? settings.trackId : selectedId;
      const cycleDur = resolveTrackCycleDurationSec(builtInId);
      engine.sync(
        true,
        {
          trackId: builtInId,
          volume: settings.volume,
          ambienceVolume: Math.min(1, settings.volume * 0.55),
          fadeInSec: 0.4,
          fadeOutSec: 0.4,
          muted: settings.muted,
          loop: settings.loopMode !== "off",
        },
        elapsedSec,
        cycleDur,
        settings.muted
      );
      return;
    }

    engine.stop();
  }, [
    isPlaying,
    isCustomActive,
    customTrack,
    selectedId,
    settings.trackId,
    settings.volume,
    settings.muted,
    settings.loopMode,
    elapsedSec,
  ]);

  // Progress timer for built-in synthesized tracks
  useEffect(() => {
    if (!isPlaying || isCustomActive) return;
    const builtInId: BuiltInBackgroundTrackId =
      selectedId === CUSTOM_BACKGROUND_TRACK_ID ? settings.trackId : selectedId;
    const cycleDur = resolveTrackCycleDurationSec(builtInId);
    let lastMs = performance.now();

    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.max(0, (now - lastMs) * 0.001);
      lastMs = now;
      setElapsedSec((prev) => {
        const next = prev + dt;
        if (next >= cycleDur) {
          window.setTimeout(handleTrackCompleted, 0);
          return 0;
        }
        return next;
      });
    }, 150);

    return () => window.clearInterval(timer);
  }, [isPlaying, isCustomActive, selectedId, settings.trackId, handleTrackCompleted]);

  const handleSelectTrack = (id: BackgroundTrackSelectionId, autoPlay = true) => {
    setSelectedId(id);
    setElapsedSec(0);
    if (customAudioRef.current) {
      customAudioRef.current.currentTime = 0;
    }
    if (id !== CUSTOM_BACKGROUND_TRACK_ID) {
      updateSettings({ trackId: id });
    }
    if (autoPlay) {
      setIsPlaying(true);
    }
  };

  const handleTogglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleStop = () => {
    setIsPlaying(false);
    setElapsedSec(0);
    if (customAudioRef.current) {
      customAudioRef.current.pause();
      customAudioRef.current.currentTime = 0;
    }
    bgmEngineRef.current?.stop();
  };

  const handleStepTrack = (direction: 1 | -1) => {
    const nextId = resolveSteppedTrackId(
      selectedId,
      direction,
      Boolean(customTrack)
    );
    handleSelectTrack(nextId, isPlaying);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (customUrlRef.current) {
      URL.revokeObjectURL(customUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    customUrlRef.current = url;
    const nextCustom: CustomAudioFile = {
      name: file.name,
      url,
      durationSec: 0,
    };
    setCustomTrack(nextCustom);
    setSelectedId(CUSTOM_BACKGROUND_TRACK_ID);
    setElapsedSec(0);
    setIsPlaying(true);
  };

  const handleRemoveCustomTrack = () => {
    if (customAudioRef.current) {
      customAudioRef.current.pause();
      customAudioRef.current.removeAttribute("src");
    }
    if (customUrlRef.current) {
      URL.revokeObjectURL(customUrlRef.current);
      customUrlRef.current = null;
    }
    setCustomTrack(null);
    if (selectedId === CUSTOM_BACKGROUND_TRACK_ID) {
      setSelectedId(settings.trackId);
      setElapsedSec(0);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (activeDurationSec <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const nextTime = ratio * activeDurationSec;
    setElapsedSec(nextTime);
    if (isCustomActive && customAudioRef.current) {
      customAudioRef.current.currentTime = nextTime;
    }
  };

  const progressPct =
    activeDurationSec > 0
      ? Math.max(0, Math.min(100, (elapsedSec / activeDurationSec) * 100))
      : 0;

  const LoopIcon = getLoopIcon(settings.loopMode);
  const currentLoopOption =
    BACKGROUND_LOOP_MODE_OPTIONS.find((opt) => opt.mode === settings.loopMode) ??
    BACKGROUND_LOOP_MODE_OPTIONS[0];

  return (
    <div ref={anchorRef} className={`electron-no-drag relative shrink-0 ${className}`}>
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={handleFileChange}
      />

      <button
        type="button"
        data-testid="bg-audio-toggle-btn"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={
          isPlaying
            ? `ភ្លេងផ្ទៃខាងក្រោយ កំពុងចាក់: ${activeTitle}`
            : "បើកឧបករណ៍ជ្រើសភ្លេងផ្ទៃខាងក្រោយ"
        }
        title={
          isPlaying
            ? `ភ្លេងផ្ទៃខាងក្រោយ៖ ${activeTitle} · ${currentLoopOption.labelKm}`
            : "ភ្លេងផ្ទៃខាងក្រោយ (Background Audio & Loop)"
        }
        className={`h-8 sm:h-[34px] w-8 sm:w-[34px] rounded-full border flex items-center justify-center transition-colors cursor-pointer backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_4px_14px_rgba(0,0,0,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
          isPlaying && !settings.muted
            ? "border-amber-300/60 bg-amber-400/20 text-amber-200 hover:bg-amber-400/30 hover:text-white"
            : open
            ? "border-amber-300/45 bg-amber-500/15 text-amber-100"
            : "border-white/15 bg-white/[0.06] text-slate-300 hover:bg-white/12 hover:text-white"
        }`}
      >
        <Music className="w-3.5 h-3.5" strokeWidth={2.2} />
      </button>

      <ViewportClampedPopover
        open={open}
        anchorRef={anchorRef}
        onClose={() => setOpen(false)}
        preferredWidth={312}
        align="right"
        preferredPlacement="bottom"
        ariaLabel="ភ្លេងផ្ទៃខាងក្រោយ និងការចាក់ឡើងវិញ"
        className="p-3.5 space-y-3"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-2.5">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">
              ភ្លេងផ្ទៃខាងក្រោយ
            </div>
            <div className="text-[11px] text-slate-400 truncate mt-0.5">
              {activeTitle} · {currentLoopOption.labelKm}
            </div>
          </div>
          <button
            type="button"
            data-testid="bg-audio-mute-btn"
            aria-pressed={settings.muted}
            aria-label={settings.muted ? "បើកសំឡេងភ្លេង" : "បិទសំឡេងភ្លេង"}
            onClick={() => updateSettings({ muted: !settings.muted })}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
              settings.muted
                ? "bg-rose-500/15 border-rose-400/45 text-rose-200 hover:bg-rose-500/25"
                : "bg-white/[0.05] border-white/10 text-slate-200 hover:bg-white/10"
            }`}
          >
            {settings.muted ? (
              <VolumeX className="w-3.5 h-3.5" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
            <span>{settings.muted ? "បិទ" : "បើក"}</span>
          </button>
        </div>

        {/* Now Playing + Transport Controls */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-400 truncate">
              {activeSubtitle}
            </span>
            <span className="text-[11px] font-mono tabular-nums text-slate-300 shrink-0">
              {formatTrackTime(elapsedSec)} / {formatTrackTime(activeDurationSec)}
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="វឌ្ឍនភាពបទភ្លេង"
            aria-valuemin={0}
            aria-valuemax={Math.max(1, Math.round(activeDurationSec))}
            aria-valuenow={Math.round(elapsedSec)}
            onClick={handleSeek}
            className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden cursor-pointer"
          >
            <div
              className="h-full rounded-full transition-[width] duration-150 ease-linear motion-reduce:transition-none"
              style={{
                width: `${progressPct}%`,
                backgroundColor: settings.muted ? "#64748b" : activeAccent,
              }}
            />
          </div>

          <div className="flex items-center justify-between gap-1.5 pt-0.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                data-testid="bg-audio-prev-btn"
                aria-label="បទមុន"
                onClick={() => handleStepTrack(-1)}
                className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-white/[0.05] border border-white/10 text-slate-200 hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                data-testid="bg-audio-play-btn"
                aria-label={isPlaying ? "ផ្អាកភ្លេង" : "ចាក់ភ្លេង"}
                aria-pressed={isPlaying}
                onClick={handleTogglePlay}
                className="inline-flex items-center justify-center gap-1.5 h-8 px-3.5 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-current" />
                    <span>ផ្អាក</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>ចាក់</span>
                  </>
                )}
              </button>

              <button
                type="button"
                data-testid="bg-audio-stop-btn"
                aria-label="ឈប់ភ្លេង"
                onClick={handleStop}
                className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-white/[0.05] border border-white/10 text-slate-200 hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <Square className="w-3 h-3 fill-current" />
              </button>

              <button
                type="button"
                data-testid="bg-audio-next-btn"
                aria-label="បទបន្ទាប់"
                onClick={() => handleStepTrack(1)}
                className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-white/[0.05] border border-white/10 text-slate-200 hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              data-testid="bg-audio-loop-cycle-btn"
              title={currentLoopOption.titleKm}
              aria-label={`របៀបចាក់ឡើងវិញ៖ ${currentLoopOption.labelKm}`}
              onClick={() =>
                updateSettings({
                  loopMode: cycleBackgroundLoopMode(settings.loopMode),
                })
              }
              className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-md border text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                settings.loopMode === "off"
                  ? "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/10"
                  : "bg-amber-400/15 border-amber-300/50 text-amber-200 hover:bg-amber-400/25"
              }`}
            >
              <LoopIcon className="w-3.5 h-3.5" />
              <span>{settings.loopMode === "one" ? "1" : settings.loopMode === "all" ? "All" : "Off"}</span>
            </button>
          </div>
        </div>

        {/* Loop Mode Segmented Selector */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-medium text-slate-300">
            របៀបចាក់ឡើងវិញ (Loop)
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#0B0E14] border border-white/10">
            {BACKGROUND_LOOP_MODE_OPTIONS.map((opt) => {
              const active = settings.loopMode === opt.mode;
              return (
                <button
                  key={opt.mode}
                  type="button"
                  data-testid={`bg-audio-loop-${opt.mode}`}
                  aria-pressed={active}
                  title={opt.titleKm}
                  onClick={() => updateSettings({ loopMode: opt.mode })}
                  className={`px-2 py-1.5 rounded-md text-[10.5px] font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                    active
                      ? "bg-amber-400/20 text-amber-100 border border-amber-300/45"
                      : "text-slate-400 border border-transparent hover:text-slate-200 hover:bg-white/[0.04]"
                  }`}
                >
                  {opt.labelKm}
                </button>
              );
            })}
          </div>
        </div>

        {/* Track Picker */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-300">
              ជ្រើសរើសបទភ្លេង
            </span>
            <button
              type="button"
              data-testid="bg-audio-upload-btn"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 text-[10.5px] font-medium text-sky-300 hover:text-sky-200 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded px-1"
            >
              <Upload className="w-3 h-3" />
              <span>ផ្ទុកឯកសារ</span>
            </button>
          </div>

          <div className="max-h-[184px] overflow-y-auto divide-y divide-white/[0.06] border-t border-b border-white/10">
            {customTrack && (
              <div
                data-testid="bg-audio-track-custom"
                onClick={() => handleSelectTrack(CUSTOM_BACKGROUND_TRACK_ID, true)}
                className={`flex items-center justify-between gap-2 px-2 py-2 transition-colors cursor-pointer ${
                  isCustomActive
                    ? "bg-sky-500/15 text-white"
                    : "text-slate-300 hover:bg-white/[0.04]"
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[11.5px] font-semibold truncate">
                    {customTrack.name}
                  </div>
                  <div className="text-[10px] text-slate-400 tabular-nums truncate">
                    ឯកសារផ្ទាល់ខ្លួន
                    {customTrack.durationSec > 0
                      ? ` · ${formatTrackTime(customTrack.durationSec)}`
                      : ""}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="លុបឯកសារសំឡេងផ្ទាល់ខ្លួន"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveCustomTrack();
                  }}
                  className="inline-flex items-center justify-center w-6 h-6 rounded text-slate-400 hover:text-rose-300 hover:bg-rose-500/15 transition-colors shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            )}

            {BUILT_IN_BACKGROUND_TRACK_IDS.map((id) => {
              const meta = STORY3D_BGM_LIBRARY[id];
              const active = selectedId === id;
              const cycleSec = resolveTrackCycleDurationSec(id);
              return (
                <button
                  key={id}
                  type="button"
                  data-testid={`bg-audio-track-${id}`}
                  aria-pressed={active}
                  onClick={() => handleSelectTrack(id, true)}
                  className={`w-full flex items-center justify-between gap-2 px-2 py-2 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-300 ${
                    active
                      ? "bg-amber-400/15 text-white"
                      : "text-slate-300 hover:bg-white/[0.04]"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[11.5px] font-semibold truncate">
                      {meta.titleKm}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate tabular-nums">
                      {meta.moodKm} · {meta.bpm} BPM · {formatTrackTime(cycleSec)}
                    </div>
                  </div>
                  <span className="text-[10px] font-medium text-amber-300 shrink-0 whitespace-nowrap">
                    {active ? (isPlaying ? "កំពុងចាក់" : "បានជ្រើស") : ""}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Volume */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-slate-300">
            <span>កម្រិតសំឡេង</span>
            <span className="font-mono tabular-nums text-amber-200">
              {settings.muted ? "Muted" : `${Math.round(settings.volume * 100)}%`}
            </span>
          </div>
          <input
            type="range"
            data-testid="bg-audio-volume-slider"
            aria-label="កម្រិតសំឡេងភ្លេងផ្ទៃខាងក្រោយ"
            min={0}
            max={100}
            step={1}
            value={Math.round(settings.volume * 100)}
            onChange={(e) => {
              const nextVol = Number(e.target.value) / 100;
              updateSettings({ volume: nextVol, muted: nextVol === 0 });
            }}
            className="w-full accent-amber-400 cursor-pointer"
          />
        </div>
      </ViewportClampedPopover>
    </div>
  );
};
