import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  resolveVideoBgStylePreset,
  type DramaCue,
  type SampleSceneSlide,
  type SubtitleBgStyle,
  type SubtitleTransform,
  type VideoBgStyle,
} from "../types/drama";
import {
  buildFeatheredBackdropCss,
  findActiveCueAtTime,
  getKineticSubtitlePreset,
  resolveActiveKineticFrame,
  type KineticSubtitlePresetId,
} from "../utils/kineticCaptions";
import type { PlaybackClock } from "../utils/playbackClock";
import { shouldUpdateThrottledUi } from "../utils/playbackSyncHelpers";

interface LiveSubtitleOverlayProps {
  cues: DramaCue[];
  fallbackCue: DramaCue | null;
  playbackClock?: PlaybackClock;
  fallbackTime: number;
  showSubtitles: boolean;
  showBilingual: boolean;
  subtitleTransform: SubtitleTransform;
  subtitleBg: SubtitleBgStyle;
  subtitleStyle: "kinetic" | "classic";
  kineticPreset?: KineticSubtitlePresetId;
  preserveSteadyPace?: boolean;
  waveformPeaks?: number[];
  peaksPerSec: number;
  subtitleBoxRef: React.RefObject<HTMLDivElement | null>;
  isDraggingOrResizing: boolean;
  dragType?: "move" | "resize";
  onStartMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  onStartResize: (e: React.PointerEvent<HTMLDivElement>) => void;
}

export const LiveSubtitleOverlay: React.FC<LiveSubtitleOverlayProps> = React.memo(
  ({
    cues,
    fallbackCue,
    playbackClock,
    fallbackTime,
    showSubtitles,
    showBilingual,
    subtitleTransform,
    subtitleBg,
    subtitleStyle,
    kineticPreset,
    preserveSteadyPace = false,
    waveformPeaks,
    peaksPerSec,
    subtitleBoxRef,
    isDraggingOrResizing,
    dragType,
    onStartMove,
    onStartResize,
  }) => {
    const [clockSnapshot, setClockSnapshot] = useState<{
      cueId: string | null;
      kineticSig: string;
      timeSec: number;
    }>(() => {
      const t = playbackClock ? playbackClock.getTime() : fallbackTime;
      const initialCue =
        findActiveCueAtTime(cues, t, { preserveSteadyPace }) || fallbackCue;
      let sig = "";
      if (showSubtitles && subtitleStyle === "kinetic" && initialCue) {
        const kf = resolveActiveKineticFrame(
          initialCue,
          t,
          waveformPeaks,
          peaksPerSec,
          { preserveSteadyPace }
        );
        if (kf) sig = `${kf.chunk.index}:${kf.activeWordIndex}`;
      }
      return {
        cueId: initialCue?.id ?? null,
        kineticSig: sig,
        timeSec: t,
      };
    });

    const cuesRef = useRef(cues);
    cuesRef.current = cues;
    const showRef = useRef(showSubtitles);
    showRef.current = showSubtitles;
    const styleRef = useRef(subtitleStyle);
    styleRef.current = subtitleStyle;
    const steadyRef = useRef(preserveSteadyPace);
    steadyRef.current = preserveSteadyPace;
    const peaksRef = useRef(waveformPeaks);
    peaksRef.current = waveformPeaks;
    const ppsRef = useRef(peaksPerSec);
    ppsRef.current = peaksPerSec;

    useEffect(() => {
      if (!playbackClock) return;
      let lastCheckAt = 0;
      let lastCheckedTime = playbackClock.getTime();
      return playbackClock.subscribe((t) => {
        const now = performance.now();
        const jumped = Math.abs(t - lastCheckedTime) > 0.12;
        if (!shouldUpdateThrottledUi(lastCheckAt, now, 32, jumped)) return;
        lastCheckAt = now;
        lastCheckedTime = t;

        const nextCue = findActiveCueAtTime(cuesRef.current, t, {
          preserveSteadyPace: steadyRef.current,
        });
        const nextCueId = nextCue?.id ?? null;
        let nextSig = "";
        if (showRef.current && styleRef.current === "kinetic" && nextCue) {
          const kf = resolveActiveKineticFrame(
            nextCue,
            t,
            peaksRef.current,
            ppsRef.current,
            { preserveSteadyPace: steadyRef.current }
          );
          if (kf) {
            nextSig = `${kf.chunk.index}:${kf.activeWordIndex}`;
          }
        }
        setClockSnapshot((prev) => {
          if (prev.cueId === nextCueId && prev.kineticSig === nextSig) {
            return prev;
          }
          return {
            cueId: nextCueId,
            kineticSig: nextSig,
            timeSec: t,
          };
        });
      });
    }, [playbackClock]);

    // Sync immediately when cues / style / visibility change while paused
    useEffect(() => {
      const t = playbackClock ? playbackClock.getTime() : fallbackTime;
      const nextCue = findActiveCueAtTime(cues, t, { preserveSteadyPace });
      const nextCueId = nextCue?.id ?? null;
      let nextSig = "";
      if (showSubtitles && subtitleStyle === "kinetic" && nextCue) {
        const kf = resolveActiveKineticFrame(
          nextCue,
          t,
          waveformPeaks,
          peaksPerSec,
          { preserveSteadyPace }
        );
        if (kf) {
          nextSig = `${kf.chunk.index}:${kf.activeWordIndex}`;
        }
      }
      setClockSnapshot((prev) => {
        if (
          prev.cueId === nextCueId &&
          prev.kineticSig === nextSig &&
          Math.abs(prev.timeSec - t) < 0.001
        ) {
          return prev;
        }
        return {
          cueId: nextCueId,
          kineticSig: nextSig,
          timeSec: t,
        };
      });
    }, [
      cues,
      showSubtitles,
      subtitleStyle,
      preserveSteadyPace,
      waveformPeaks,
      peaksPerSec,
      playbackClock,
      fallbackTime,
    ]);

    const featheredBgCss = useMemo(
      () => buildFeatheredBackdropCss(subtitleBg.color, subtitleBg.opacity),
      [subtitleBg.color, subtitleBg.opacity]
    );
    const hasFeatheredBg = Boolean(featheredBgCss.background);
    const presetSpec = useMemo(
      () => getKineticSubtitlePreset(kineticPreset),
      [kineticPreset]
    );

    const activeCue = useMemo(() => {
      if (!showSubtitles) return null;
      if (clockSnapshot.cueId) {
        return cues.find((c) => c.id === clockSnapshot.cueId) || null;
      }
      return null;
    }, [showSubtitles, cues, clockSnapshot.cueId]);

    const kineticFrame = useMemo(() => {
      if (!showSubtitles || !activeCue || subtitleStyle !== "kinetic") {
        return null;
      }
      const t = playbackClock ? playbackClock.getTime() : clockSnapshot.timeSec;
      return resolveActiveKineticFrame(
        activeCue,
        t,
        waveformPeaks,
        peaksPerSec,
        { preserveSteadyPace }
      );
    }, [
      showSubtitles,
      activeCue,
      subtitleStyle,
      preserveSteadyPace,
      playbackClock,
      clockSnapshot.timeSec,
      clockSnapshot.kineticSig,
      waveformPeaks,
      peaksPerSec,
    ]);

    if (!showSubtitles || !activeCue) return null;

    return (
      <div
        ref={subtitleBoxRef}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={onStartMove}
        style={{
          left: `${subtitleTransform.xPct}%`,
          top: `${subtitleTransform.yPct}%`,
          transform: `translate3d(-50%, -50%, 0) scale(${subtitleTransform.scale})`,
        }}
        className={`group/sub absolute z-30 flex flex-col items-center text-center max-w-[82%] px-3.5 py-2 rounded-xl border transition-colors select-none touch-none cursor-grab active:cursor-grabbing ${
          isDraggingOrResizing
            ? "border-amber-400/85 bg-black/35"
            : "border-transparent hover:border-amber-400/65 hover:bg-black/25"
        }`}
        title="ចាប់អូសដើម្បីផ្លាស់ទី · ទាញជ្រុងទាំង ៤ ដើម្បីបង្រួមឬពង្រីក"
      >
        <div
          onPointerDown={onStartResize}
          title="ទាញដើម្បីបង្រួម/ពង្រីក"
          className={`absolute -top-1.5 -left-1.5 w-3 h-3 rounded-sm bg-amber-400 border border-slate-950 cursor-nwse-resize transition-opacity ${
            isDraggingOrResizing ? "opacity-100" : "opacity-0 group-hover/sub:opacity-100"
          }`}
        />
        <div
          onPointerDown={onStartResize}
          title="ទាញដើម្បីបង្រួម/ពង្រីក"
          className={`absolute -top-1.5 -right-1.5 w-3 h-3 rounded-sm bg-amber-400 border border-slate-950 cursor-nesw-resize transition-opacity ${
            isDraggingOrResizing ? "opacity-100" : "opacity-0 group-hover/sub:opacity-100"
          }`}
        />
        <div
          onPointerDown={onStartResize}
          title="ទាញដើម្បីបង្រួម/ពង្រីក"
          className={`absolute -bottom-1.5 -left-1.5 w-3 h-3 rounded-sm bg-amber-400 border border-slate-950 cursor-nesw-resize transition-opacity ${
            isDraggingOrResizing ? "opacity-100" : "opacity-0 group-hover/sub:opacity-100"
          }`}
        />
        <div
          onPointerDown={onStartResize}
          title="ទាញដើម្បីបង្រួម/ពង្រីក"
          className={`absolute -bottom-1.5 -right-1.5 w-3 h-3 rounded-sm bg-amber-400 border border-slate-950 cursor-nwse-resize transition-opacity ${
            isDraggingOrResizing ? "opacity-100" : "opacity-0 group-hover/sub:opacity-100"
          }`}
        />

        {isDraggingOrResizing && (
          <div className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-slate-950/95 border border-amber-400/60 text-[10px] font-mono-tabular text-amber-300 whitespace-nowrap pointer-events-none shadow">
            {dragType === "move"
              ? `X ${Math.round(subtitleTransform.xPct)}% · Y ${Math.round(subtitleTransform.yPct)}%`
              : `ទំហំ ${Math.round(subtitleTransform.scale * 100)}%`}
          </div>
        )}

        {subtitleStyle === "kinetic" && kineticFrame ? (
          <div
            key={`${activeCue.id}-chunk-${kineticFrame.chunk.index}`}
            data-testid="live-kinetic-caption"
            data-kinetic-preset={presetSpec.id}
            className="animate-kinetic-chunk flex flex-col items-center"
          >
            {showBilingual &&
              Boolean(activeCue.khmerText.trim()) &&
              kineticFrame.chunk.chineseSlice && (
                <p
                  style={{ color: presetSpec.secondaryTextColor }}
                  className="text-xs md:text-sm mb-1.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] whitespace-nowrap"
                >
                  {kineticFrame.chunk.chineseSlice}
                </p>
              )}

            <div className="relative px-8 md:px-11 py-2">
              {hasFeatheredBg && (
                <div
                  aria-hidden="true"
                  style={featheredBgCss}
                  className="absolute inset-0 pointer-events-none"
                />
              )}
              <p
                style={{
                  textShadow: presetSpec.containerShadowCss,
                  fontWeight: presetSpec.baseFontWeight,
                }}
                className="relative z-10 text-lg md:text-2xl leading-relaxed tracking-wide whitespace-nowrap"
              >
                {kineticFrame.chunk.words.map((word, wIdx) => {
                  const isCurrent = wIdx === kineticFrame.activeWordIndex;
                  const isSpoken = wIdx < kineticFrame.activeWordIndex;
                  return (
                    <React.Fragment key={`${kineticFrame.chunk.index}-${wIdx}`}>
                      {word.leadingSpace}
                      <span
                        className={isCurrent ? "animate-kinetic-word inline-block" : ""}
                        style={
                          isCurrent
                            ? {
                                color: presetSpec.activeColor,
                                fontWeight: presetSpec.activeFontWeight,
                                textShadow: presetSpec.activeGlowCss,
                                WebkitTextStroke:
                                  presetSpec.id === "clean_minimal"
                                    ? undefined
                                    : `0.6px ${presetSpec.activeStrokeColor}`,
                                borderBottom: presetSpec.activeUnderlineColor
                                  ? `2px solid ${presetSpec.activeUnderlineColor}`
                                  : undefined,
                                paddingBottom: presetSpec.activeUnderlineColor ? "1px" : undefined,
                              }
                            : {
                                color: isSpoken
                                  ? presetSpec.spokenColor
                                  : presetSpec.upcomingColor,
                                WebkitTextStroke:
                                  presetSpec.id === "clean_minimal"
                                    ? undefined
                                    : `0.4px ${presetSpec.inactiveStrokeColor}`,
                              }
                        }
                      >
                        {word.text}
                      </span>
                    </React.Fragment>
                  );
                })}
              </p>
            </div>
          </div>
        ) : (
          <>
            {showBilingual &&
              Boolean(activeCue.khmerText.trim()) &&
              activeCue.chineseText && (
                <p className="text-xs md:text-sm text-slate-200/90 mb-1.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                  {activeCue.chineseText}
                </p>
              )}

            <div className="relative px-8 md:px-11 py-2">
              {hasFeatheredBg && (
                <div
                  aria-hidden="true"
                  style={featheredBgCss}
                  className="absolute inset-0 pointer-events-none"
                />
              )}
              <p className="relative z-10 text-lg md:text-2xl font-semibold text-white leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.98)]">
                {activeCue.khmerText || activeCue.chineseText}
              </p>
            </div>
          </>
        )}
      </div>
    );
  }
);
LiveSubtitleOverlay.displayName = "LiveSubtitleOverlay";

interface LiveTimedVisibilityGateProps {
  isVisibleAt: (timeSec: number) => boolean;
  forceShow: boolean;
  playbackClock?: PlaybackClock;
  fallbackTime: number;
  watchKey: string;
  renderContent?: () => React.ReactNode;
  children?: React.ReactNode;
}

export const LiveTimedVisibilityGate: React.FC<LiveTimedVisibilityGateProps> = React.memo(
  ({
    isVisibleAt,
    forceShow,
    playbackClock,
    fallbackTime,
    watchKey,
    renderContent,
    children,
  }) => {
    const isVisibleAtRef = useRef(isVisibleAt);
    isVisibleAtRef.current = isVisibleAt;
    const forceShowRef = useRef(forceShow);
    forceShowRef.current = forceShow;

    const [visible, setVisible] = useState<boolean>(() => {
      if (forceShow) return true;
      const t = playbackClock ? playbackClock.getTime() : fallbackTime;
      return isVisibleAt(t);
    });

    useEffect(() => {
      const t = playbackClock ? playbackClock.getTime() : fallbackTime;
      const next = forceShow || isVisibleAtRef.current(t);
      setVisible((prev) => (prev === next ? prev : next));
    }, [forceShow, watchKey, playbackClock, fallbackTime]);

    useEffect(() => {
      if (!playbackClock) return;
      let lastCheckAt = 0;
      let lastCheckedTime = playbackClock.getTime();
      return playbackClock.subscribe((t) => {
        const now = performance.now();
        const jumped = Math.abs(t - lastCheckedTime) > 0.15;
        if (!shouldUpdateThrottledUi(lastCheckAt, now, 50, jumped)) return;
        lastCheckAt = now;
        lastCheckedTime = t;
        const next = forceShowRef.current || isVisibleAtRef.current(t);
        setVisible((prev) => (prev === next ? prev : next));
      });
    }, [playbackClock]);

    if (!visible) return null;
    return <>{renderContent ? renderContent() : children}</>;
  }
);
LiveTimedVisibilityGate.displayName = "LiveTimedVisibilityGate";

interface LiveStageStripTitleProps {
  videoUrl: string | null;
  sampleSlides: SampleSceneSlide[];
  playbackClock?: PlaybackClock;
  fallbackTime: number;
}

export const LiveStageStripTitle: React.FC<LiveStageStripTitleProps> = React.memo(
  ({ videoUrl, sampleSlides, playbackClock, fallbackTime }) => {
    const [sceneTitle, setSceneTitle] = useState<string>(() => {
      if (videoUrl) return "វីដេអូរឿងភាគផ្ទាល់ខ្លួន";
      const t = playbackClock ? playbackClock.getTime() : fallbackTime;
      const found =
        sampleSlides.find((s) => t >= s.startSec && t < s.endSec) ||
        sampleSlides[sampleSlides.length - 1];
      return found?.sceneTitle || "ឈុតគំរូរឿងភាគចិន";
    });
    const slidesRef = useRef(sampleSlides);
    slidesRef.current = sampleSlides;

    useEffect(() => {
      if (videoUrl) {
        const nextTitle = "វីដេអូរឿងភាគផ្ទាល់ខ្លួន";
        setSceneTitle((prev) => (prev === nextTitle ? prev : nextTitle));
        return;
      }
      const t = playbackClock ? playbackClock.getTime() : fallbackTime;
      const foundNow =
        sampleSlides.find((s) => t >= s.startSec && t < s.endSec) ||
        sampleSlides[sampleSlides.length - 1];
      const nextNowTitle = foundNow?.sceneTitle || "ឈុតគំរូរឿងភាគចិន";
      setSceneTitle((prev) => (prev === nextNowTitle ? prev : nextNowTitle));
      if (!playbackClock) return;
      return playbackClock.subscribe((timeSec) => {
        const list = slidesRef.current;
        const found =
          list.find((s) => timeSec >= s.startSec && timeSec < s.endSec) ||
          list[list.length - 1];
        const nextTitle = found?.sceneTitle || "ឈុតគំរូរឿងភាគចិន";
        setSceneTitle((prev) => (prev === nextTitle ? prev : nextTitle));
      });
    }, [videoUrl, sampleSlides, playbackClock, fallbackTime]);

    return <span className="font-medium text-slate-100 truncate">{sceneTitle}</span>;
  }
);
LiveStageStripTitle.displayName = "LiveStageStripTitle";

interface LiveVideoBackdropProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  videoUrl: string | null;
  videoFitMode: "blur-fit" | "crop-fill";
  videoBgStyle?: VideoBgStyle;
  videoFlipH?: boolean;
  isPlaying: boolean;
}

export const LiveVideoBackdrop: React.FC<LiveVideoBackdropProps> = React.memo(
  ({ videoRef, videoUrl, videoFitMode, videoBgStyle, videoFlipH = false, isPlaying }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const preset = useMemo(
      () => resolveVideoBgStylePreset(videoBgStyle),
      [videoBgStyle]
    );
    const isBlur = videoFitMode === "blur-fit" && preset.kind === "blur";

    useEffect(() => {
      if (!isBlur || !videoUrl) return;
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (!canvas || !video) return;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;

      const drawFrame = () => {
        if (video.readyState < 2 || video.videoWidth <= 0 || video.videoHeight <= 0) {
          return;
        }
        const cw = canvas.width;
        const ch = canvas.height;
        const scale = Math.max(cw / video.videoWidth, ch / video.videoHeight) * 1.08;
        const dw = video.videoWidth * scale;
        const dh = video.videoHeight * scale;
        ctx.fillStyle = preset.fallbackColor;
        ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(video, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
      };

      drawFrame();

      const onFrameEvent = () => drawFrame();
      video.addEventListener("loadeddata", onFrameEvent);
      video.addEventListener("seeked", onFrameEvent);
      video.addEventListener("loadedmetadata", onFrameEvent);

      let rafId: number | null = null;
      let lastPaintAt = 0;
      const tick = (now: number) => {
        if (now - lastPaintAt >= 80) {
          lastPaintAt = now;
          drawFrame();
        }
        rafId = window.requestAnimationFrame(tick);
      };
      if (isPlaying) {
        rafId = window.requestAnimationFrame(tick);
      }

      return () => {
        video.removeEventListener("loadeddata", onFrameEvent);
        video.removeEventListener("seeked", onFrameEvent);
        video.removeEventListener("loadedmetadata", onFrameEvent);
        if (rafId !== null) window.cancelAnimationFrame(rafId);
      };
    }, [isBlur, isPlaying, videoRef, videoUrl, preset.fallbackColor]);

    if (videoFitMode !== "blur-fit") return null;

    if (preset.kind === "solid") {
      return (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{ backgroundColor: preset.solidColor || preset.fallbackColor }}
        />
      );
    }

    if (preset.kind === "gradient") {
      return (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{ background: preset.previewCss }}
        />
      );
    }

    const isClearGlass = preset.glassSheen === "clear";
    const isSmokeGlass = preset.glassSheen === "smoke";
    const glassOverlayBg = isClearGlass
      ? "linear-gradient(135deg, rgba(255,255,255,0.34) 0%, rgba(200,232,255,0.12) 32%, rgba(255,255,255,0.03) 52%, rgba(186,230,253,0.16) 74%, rgba(255,255,255,0.28) 100%)"
      : isSmokeGlass
        ? "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(148,163,184,0.06) 30%, rgba(15,23,42,0.18) 55%, rgba(125,211,252,0.09) 78%, rgba(255,255,255,0.14) 100%)"
        : undefined;

    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ backgroundColor: preset.fallbackColor }}
      >
        <canvas
          ref={canvasRef}
          width={64}
          height={64}
          style={{
            transform: videoFlipH ? "scale(-1.15, 1.15)" : "scale(1.15)",
          }}
          className={`w-full h-full object-cover opacity-95 ${
            isClearGlass
              ? "blur-2xl brightness-110 saturate-125"
              : isSmokeGlass
                ? "blur-2xl brightness-95 saturate-110"
                : "blur-xl"
          }`}
        />
        <div
          className="absolute inset-0"
          style={{ backgroundColor: preset.veilCss || "rgba(0, 0, 0, 0.54)" }}
        />
        {glassOverlayBg && (
          <div
            className="absolute inset-0"
            style={{
              background: glassOverlayBg,
              boxShadow: isClearGlass
                ? "inset 0 0 0 1px rgba(255,255,255,0.34), inset 0 1px 0 rgba(255,255,255,0.55)"
                : "inset 0 0 0 1px rgba(255,255,255,0.22), inset 0 1px 0 rgba(255,255,255,0.3)",
            }}
          />
        )}
      </div>
    );
  }
);
LiveVideoBackdrop.displayName = "LiveVideoBackdrop";

interface LiveSampleSlideshowProps {
  sampleSlides: SampleSceneSlide[];
  isPortraitOrSquare: boolean;
  videoFitMode: "blur-fit" | "crop-fill";
  videoBgStyle?: VideoBgStyle;
  videoFlipH?: boolean;
  playbackClock?: PlaybackClock;
  fallbackTime: number;
}

export const LiveSampleSlideshow: React.FC<LiveSampleSlideshowProps> = React.memo(
  ({
    sampleSlides,
    isPortraitOrSquare,
    videoFitMode,
    videoBgStyle,
    videoFlipH = false,
    playbackClock,
    fallbackTime,
  }) => {
    const bgPreset = useMemo(
      () => resolveVideoBgStylePreset(videoBgStyle),
      [videoBgStyle]
    );
    const [activeSlideId, setActiveSlideId] = useState<string>(() => {
      const t = playbackClock ? playbackClock.getTime() : fallbackTime;
      return (
        sampleSlides.find((s) => t >= s.startSec && t < s.endSec) ||
        sampleSlides[sampleSlides.length - 1]
      )?.id ?? "";
    });
    const imgRefs = useRef<Record<string, HTMLImageElement | null>>({});
    const slidesRef = useRef(sampleSlides);
    slidesRef.current = sampleSlides;

    useEffect(() => {
      const t = playbackClock ? playbackClock.getTime() : fallbackTime;
      const activeNow =
        sampleSlides.find((s) => t >= s.startSec && t < s.endSec) ||
        sampleSlides[sampleSlides.length - 1];
      if (activeNow) {
        setActiveSlideId((prev) => (prev === activeNow.id ? prev : activeNow.id));
      }
      if (!playbackClock) return;
      return playbackClock.subscribe((timeSec) => {
        const list = slidesRef.current;
        const active =
          list.find((s) => timeSec >= s.startSec && timeSec < s.endSec) ||
          list[list.length - 1];
        if (!active) return;
        setActiveSlideId((prev) => (prev === active.id ? prev : active.id));
        const img = imgRefs.current[active.id];
        if (img) {
          const prog = Math.min(
            1,
            Math.max(
              0,
              (timeSec - active.startSec) /
                Math.max(0.5, active.endSec - active.startSec)
            )
          );
          const scaleVal = (1 + prog * 0.06).toFixed(4);
          const shiftX = ((prog - 0.5) * -12).toFixed(2);
          img.style.transform = `${videoFlipH ? "scaleX(-1) " : ""}scale(${scaleVal}) translate3d(${shiftX}px, 0, 0)`;
        }
      });
    }, [sampleSlides, playbackClock, fallbackTime, videoFlipH]);

    const showCustomBackdrop = videoFitMode === "blur-fit";
    const isClearGlass = bgPreset.glassSheen === "clear";
    const isSmokeGlass = bgPreset.glassSheen === "smoke";
    const glassOverlayBg = isClearGlass
      ? "linear-gradient(135deg, rgba(255,255,255,0.34) 0%, rgba(200,232,255,0.12) 32%, rgba(255,255,255,0.03) 52%, rgba(186,230,253,0.16) 74%, rgba(255,255,255,0.28) 100%)"
      : isSmokeGlass
        ? "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(148,163,184,0.06) 30%, rgba(15,23,42,0.18) 55%, rgba(125,211,252,0.09) 78%, rgba(255,255,255,0.14) 100%)"
        : undefined;
    const slideFitClass =
      videoFitMode === "blur-fit" || isPortraitOrSquare
        ? "object-contain"
        : "object-cover";

    return (
      <div
        className="relative w-full h-full overflow-hidden bg-black"
        style={
          showCustomBackdrop && bgPreset.kind !== "blur"
            ? { background: bgPreset.previewCss }
            : { backgroundColor: bgPreset.fallbackColor }
        }
      >
        {sampleSlides.map((slide) => {
          const isCurrent = slide.id === activeSlideId;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-700 ${
                isCurrent ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            >
              {showCustomBackdrop && bgPreset.kind === "blur" && (
                <>
                  <img
                    src={slide.imageUrl}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    style={{
                      transform: videoFlipH ? "scale(-1.1, 1.1)" : "scale(1.1)",
                    }}
                    className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
                      isClearGlass
                        ? "blur-2xl brightness-110 saturate-125"
                        : isSmokeGlass
                          ? "blur-2xl brightness-95 saturate-110"
                          : "blur-xl"
                    }`}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      backgroundColor: bgPreset.veilCss || "rgba(0, 0, 0, 0.54)",
                    }}
                  />
                  {glassOverlayBg && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background: glassOverlayBg,
                        boxShadow: isClearGlass
                          ? "inset 0 0 0 1px rgba(255,255,255,0.34), inset 0 1px 0 rgba(255,255,255,0.55)"
                          : "inset 0 0 0 1px rgba(255,255,255,0.22), inset 0 1px 0 rgba(255,255,255,0.3)",
                      }}
                    />
                  )}
                </>
              )}
              <img
                ref={(el) => {
                  imgRefs.current[slide.id] = el;
                }}
                src={slide.imageUrl}
                alt={slide.sceneTitle}
                referrerPolicy="no-referrer"
                style={{
                  transform: videoFlipH ? "scaleX(-1)" : undefined,
                }}
                className={`relative z-10 w-full h-full will-change-transform ${slideFitClass}`}
              />
              <div className="sr-only">{slide.sceneTitle}</div>
            </div>
          );
        })}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35 pointer-events-none z-10" />
      </div>
    );
  }
);
LiveSampleSlideshow.displayName = "LiveSampleSlideshow";
