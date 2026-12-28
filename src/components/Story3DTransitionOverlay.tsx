import React from "react";
import {
  computeCameraTransitionTransform,
  computeTransitionCover,
  type Story3DConcreteTransitionId,
} from "../utils/story3dTransitions";

interface Story3DTransitionOverlayProps {
  styleId: "none" | Story3DConcreteTransitionId;
  /** Phase in [0, 1]: 0 clear, 0->0.5 closing, 0.5 peak covered, 0.5->1 opening, 1 clear */
  phase: number;
}

const BLIND_INDICES = [0, 1, 2, 3, 4, 5, 6] as const;
const WHIP_STREAK_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export const Story3DTransitionOverlay: React.FC<Story3DTransitionOverlayProps> = ({
  styleId,
  phase,
}) => {
  if (styleId === "none") return null;
  const cover = computeTransitionCover(phase);
  if (cover <= 0.008) return null;

  if (styleId === "soft_dissolve") {
    const blurPx = cover * 6.5;
    return (
      <div
        data-testid="story3d-transition-overlay"
        data-transition-style="soft_dissolve"
        className="pointer-events-none absolute inset-0 z-[25]"
        style={{
          backdropFilter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
          WebkitBackdropFilter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
          opacity: cover,
          background:
            "radial-gradient(circle at 50% 50%, rgba(226,232,240,0.46) 0%, rgba(30,41,59,0.68) 58%, rgba(11,16,26,0.86) 100%)",
        }}
      />
    );
  }

  if (styleId === "smooth_blur") {
    const blurPx = cover * 14;
    return (
      <div
        data-testid="story3d-transition-overlay"
        data-transition-style="smooth_blur"
        className="pointer-events-none absolute inset-0 z-[25]"
        style={{
          backdropFilter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
          WebkitBackdropFilter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
          opacity: Math.min(1, cover * 0.96),
          background:
            "radial-gradient(circle at 50% 50%, rgba(241,245,249,0.34) 0%, rgba(148,163,184,0.28) 52%, rgba(15,23,42,0.54) 100%)",
        }}
      />
    );
  }

  if (styleId === "fade_white") {
    return (
      <div
        data-testid="story3d-transition-overlay"
        data-transition-style="fade_white"
        className="pointer-events-none absolute inset-0 z-[25]"
        style={{
          opacity: Math.min(0.96, cover),
          background:
            "radial-gradient(circle at 50% 50%, #fffdf8 0%, #f8fafc 60%, #e2e8f0 100%)",
        }}
      />
    );
  }

  if (styleId === "gentle_slide") {
    const exiting = phase <= 0.5;
    const xPct = exiting ? -(1 - cover) * 90 : (1 - cover) * 90;
    const blurPx = cover * 3.5;
    return (
      <div
        data-testid="story3d-transition-overlay"
        data-transition-style="gentle_slide"
        className="pointer-events-none absolute inset-0 z-[25] overflow-hidden"
        style={{
          backdropFilter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
          WebkitBackdropFilter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
        }}
      >
        <div
          className="absolute inset-y-0 -inset-x-1/2"
          style={{
            opacity: Math.min(1, cover * 1.15),
            transform: `translate3d(${xPct}%, 0, 0)`,
            background:
              "linear-gradient(90deg, rgba(15,23,42,0) 0%, rgba(15,23,42,0.88) 26%, rgba(30,41,59,0.95) 50%, rgba(15,23,42,0.88) 74%, rgba(15,23,42,0) 100%)",
          }}
        />
      </div>
    );
  }

  if (styleId === "soft_curtain") {
    const reachPct = Math.min(72, cover * 72);
    return (
      <div
        data-testid="story3d-transition-overlay"
        data-transition-style="soft_curtain"
        className="pointer-events-none absolute inset-0 z-[25] overflow-hidden"
      >
        <div
          className="absolute inset-y-0 left-0"
          style={{
            width: `${reachPct}%`,
            opacity: Math.min(1, cover * 1.12),
            background:
              "linear-gradient(90deg, rgba(9,13,22,0.98) 0%, rgba(15,23,42,0.88) 62%, rgba(15,23,42,0) 100%)",
          }}
        />
        <div
          className="absolute inset-y-0 right-0"
          style={{
            width: `${reachPct}%`,
            opacity: Math.min(1, cover * 1.12),
            background:
              "linear-gradient(270deg, rgba(9,13,22,0.98) 0%, rgba(15,23,42,0.88) 62%, rgba(15,23,42,0) 100%)",
          }}
        />
      </div>
    );
  }

  if (styleId === "warm_glow_fade") {
    const blurPx = cover * 5;
    return (
      <div
        data-testid="story3d-transition-overlay"
        data-transition-style="warm_glow_fade"
        className="pointer-events-none absolute inset-0 z-[25]"
        style={{
          backdropFilter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
          WebkitBackdropFilter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
          opacity: Math.min(0.95, cover),
          background:
            "radial-gradient(circle at 50% 45%, rgba(255,248,225,0.88) 0%, rgba(251,191,36,0.48) 46%, rgba(69,26,3,0.72) 100%)",
        }}
      />
    );
  }

  if (styleId === "camera_glide") {
    const cam = computeCameraTransitionTransform(styleId, phase);
    const sheenShift = (phase - 0.5) * 44;
    return (
      <div
        data-testid="story3d-transition-overlay"
        data-transition-style="camera_glide"
        className="pointer-events-none absolute inset-0 z-[25] overflow-hidden"
        style={{
          backdropFilter: cam.blurPx > 0.15 ? `blur(${cam.blurPx.toFixed(2)}px)` : undefined,
          WebkitBackdropFilter: cam.blurPx > 0.15 ? `blur(${cam.blurPx.toFixed(2)}px)` : undefined,
          opacity: Math.min(1, cover * 0.96),
          background:
            "radial-gradient(circle at 50% 50%, rgba(226,244,255,0.22) 0%, rgba(186,230,253,0.08) 46%, rgba(8,14,26,0.34) 100%)",
        }}
      >
        <div
          className="absolute -inset-y-6 -inset-x-1/4"
          style={{
            transform: `translate3d(${sheenShift}%, 0, 0)`,
            background:
              "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,247,224,0.18) 50%, rgba(255,255,255,0) 100%)",
          }}
        />
      </div>
    );
  }

  if (styleId === "camera_whip_pan") {
    const cam = computeCameraTransitionTransform(styleId, phase);
    const dir = phase <= 0.5 ? -1 : 1;
    const sweepPct = dir * (1 - cover) * 32;
    return (
      <div
        data-testid="story3d-transition-overlay"
        data-transition-style="camera_whip_pan"
        className="pointer-events-none absolute inset-0 z-[25] overflow-hidden"
        style={{
          backdropFilter: cam.blurPx > 0.15 ? `blur(${cam.blurPx.toFixed(2)}px)` : undefined,
          WebkitBackdropFilter: cam.blurPx > 0.15 ? `blur(${cam.blurPx.toFixed(2)}px)` : undefined,
          opacity: Math.min(1, cover * 0.98),
          background:
            "linear-gradient(90deg, rgba(8,14,28,0.34) 0%, rgba(56,189,248,0.20) 32%, rgba(240,249,255,0.34) 50%, rgba(251,191,36,0.18) 68%, rgba(8,14,28,0.34) 100%)",
        }}
      >
        {WHIP_STREAK_INDICES.map((i) => {
          const topPct = 6 + i * 9.2;
          const heightPct = 1.6 + ((i * 13) % 5) * 0.65;
          const shift = sweepPct * (0.7 + (i % 3) * 0.25);
          return (
            <div
              key={i}
              className="absolute -inset-x-12"
              style={{
                top: `${topPct}%`,
                height: `${heightPct}%`,
                transform: `translate3d(${shift}%, 0, 0)`,
                background:
                  i % 3 === 0
                    ? "linear-gradient(90deg, transparent 0%, rgba(186,230,253,0.42) 48%, transparent 100%)"
                    : "linear-gradient(90deg, transparent 0%, rgba(255,251,235,0.32) 52%, transparent 100%)",
              }}
            />
          );
        })}
      </div>
    );
  }

  if (styleId === "camera_dolly_through") {
    const cam = computeCameraTransitionTransform(styleId, phase);
    const scale = 0.88 + cover * 0.34;
    return (
      <div
        data-testid="story3d-transition-overlay"
        data-transition-style="camera_dolly_through"
        className="pointer-events-none absolute inset-0 z-[25] overflow-hidden flex items-center justify-center"
        style={{
          backdropFilter: cam.blurPx > 0.15 ? `blur(${cam.blurPx.toFixed(2)}px)` : undefined,
          WebkitBackdropFilter: cam.blurPx > 0.15 ? `blur(${cam.blurPx.toFixed(2)}px)` : undefined,
          opacity: Math.min(1, cover * 0.98),
          background:
            "radial-gradient(circle at 50% 50%, rgba(236,253,245,0.40) 0%, rgba(167,243,208,0.18) 32%, rgba(15,23,42,0.22) 68%, rgba(6,12,22,0.46) 100%)",
        }}
      >
        <div
          className="w-[155%] h-[155%] shrink-0"
          style={{
            transform: `scale(${scale.toFixed(3)})`,
            background:
              "repeating-conic-gradient(from 0deg, rgba(255,255,255,0.16) 0deg 2deg, transparent 2deg 22.5deg)",
            WebkitMaskImage:
              "radial-gradient(circle at 50% 50%, transparent 18%, black 58%, transparent 82%)",
            maskImage:
              "radial-gradient(circle at 50% 50%, transparent 18%, black 58%, transparent 82%)",
          }}
        />
      </div>
    );
  }

  if (styleId === "camera_orbit_flow") {
    const cam = computeCameraTransitionTransform(styleId, phase);
    const leakX = 50 + (phase - 0.5) * 68;
    return (
      <div
        data-testid="story3d-transition-overlay"
        data-transition-style="camera_orbit_flow"
        className="pointer-events-none absolute inset-0 z-[25] overflow-hidden"
        style={{
          backdropFilter: cam.blurPx > 0.15 ? `blur(${cam.blurPx.toFixed(2)}px)` : undefined,
          WebkitBackdropFilter: cam.blurPx > 0.15 ? `blur(${cam.blurPx.toFixed(2)}px)` : undefined,
          opacity: Math.min(1, cover * 0.96),
          background: `radial-gradient(circle at ${leakX.toFixed(1)}% 42%, rgba(254,243,199,0.34) 0%, rgba(251,191,36,0.16) 30%, rgba(56,189,248,0.08) 54%, rgba(6,9,16,0.38) 100%)`,
        }}
      />
    );
  }

  if (styleId === "fade_black") {
    return (
      <div
        data-testid="story3d-transition-overlay"
        data-transition-style="fade_black"
        className="pointer-events-none absolute inset-0 z-[25] bg-[#060910]"
        style={{ opacity: cover }}
      />
    );
  }

  if (styleId === "flash_gold") {
    return (
      <div
        data-testid="story3d-transition-overlay"
        data-transition-style="flash_gold"
        className="pointer-events-none absolute inset-0 z-[25]"
        style={{
          opacity: Math.min(1, cover * 1.05),
          background:
            "radial-gradient(circle at 50% 50%, #fffbeb 0%, #fde68a 26%, #f59e0b 62%, #78350f 100%)",
        }}
      />
    );
  }

  if (styleId === "curtain_wipe") {
    const shiftPct = (1 - cover) * 102;
    return (
      <div
        data-testid="story3d-transition-overlay"
        data-transition-style="curtain_wipe"
        className="pointer-events-none absolute inset-0 z-[25] overflow-hidden"
      >
        <div
          className="absolute inset-y-0 left-0 w-[51.5%] border-r-4 border-amber-400 shadow-[8px_0_24px_rgba(0,0,0,0.6)]"
          style={{
            transform: `translate3d(-${shiftPct}%, 0, 0)`,
            background:
              "repeating-linear-gradient(90deg, #450a0a 0px, #7f1d1d 14px, #b91c1c 26px, #7f1d1d 38px)",
          }}
        />
        <div
          className="absolute inset-y-0 right-0 w-[51.5%] border-l-4 border-amber-400 shadow-[-8px_0_24px_rgba(0,0,0,0.6)]"
          style={{
            transform: `translate3d(${shiftPct}%, 0, 0)`,
            background:
              "repeating-linear-gradient(90deg, #7f1d1d 0px, #b91c1c 12px, #7f1d1d 24px, #450a0a 38px)",
          }}
        />
      </div>
    );
  }

  if (styleId === "iris_circle") {
    const radius = Math.max(0, (1 - cover) * 76);
    return (
      <div
        data-testid="story3d-transition-overlay"
        data-transition-style="iris_circle"
        className="pointer-events-none absolute inset-0 z-[25]"
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
        >
          <defs>
            <mask id="story3d-iris-mask">
              <rect x="0" y="0" width="100" height="100" fill="white" />
              <circle cx="50" cy="50" r={radius} fill="black" />
            </mask>
          </defs>
          <rect
            x="0"
            y="0"
            width="100"
            height="100"
            fill="#070b14"
            mask="url(#story3d-iris-mask)"
          />
          {radius > 1 && radius < 74 && (
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="#fbbf24"
              strokeWidth="1.2"
              opacity={0.9}
            />
          )}
        </svg>
      </div>
    );
  }

  if (styleId === "slide_left") {
    const entering = phase <= 0.5;
    const xPct = entering ? (1 - cover) * 115 : -(1 - cover) * 115;
    return (
      <div
        data-testid="story3d-transition-overlay"
        data-transition-style="slide_left"
        className="pointer-events-none absolute inset-0 z-[25] overflow-hidden"
      >
        <div
          className="absolute -inset-y-4 -inset-x-10"
          style={{
            transform: `translate3d(${xPct}%, 0, 0) skewX(-8deg)`,
            background:
              "linear-gradient(90deg, #0f172a 0%, #0d9488 22%, #fbbf24 50%, #0284c7 78%, #0f172a 100%)",
          }}
        />
      </div>
    );
  }

  if (styleId === "zoom_burst") {
    const scale = 0.55 + cover * 0.95;
    const rotateDeg = (phase - 0.5) * 48;
    return (
      <div
        data-testid="story3d-transition-overlay"
        data-transition-style="zoom_burst"
        className="pointer-events-none absolute inset-0 z-[25] overflow-hidden flex items-center justify-center"
        style={{ opacity: Math.min(1, cover * 1.1) }}
      >
        <div
          className="w-[180%] h-[180%] shrink-0"
          style={{
            transform: `scale(${scale}) rotate(${rotateDeg}deg)`,
            background:
              "repeating-conic-gradient(from 0deg, #fbbf24 0deg 15deg, #0f172a 15deg 30deg)",
          }}
        />
        <div
          className="absolute w-36 h-36 rounded-full"
          style={{
            transform: `scale(${0.4 + cover * 1.9})`,
            background:
              "radial-gradient(circle, #fffbeb 0%, #ec4899 55%, transparent 78%)",
          }}
        />
      </div>
    );
  }

  if (styleId === "lotus_split") {
    const d = Math.max(0, (1 - cover) * 76);
    const polyPath = `M 0 0 H 100 V 100 H 0 Z M 50 ${50 - d} L ${50 + d} 50 L 50 ${50 + d} L ${50 - d} 50 Z`;
    return (
      <div
        data-testid="story3d-transition-overlay"
        data-transition-style="lotus_split"
        className="pointer-events-none absolute inset-0 z-[25]"
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="w-full h-full"
        >
          <path d={polyPath} fill="#2e1065" fillRule="evenodd" />
          <polygon
            points={`50,${50 - d} ${50 + d},50 50,${50 + d} ${50 - d},50`}
            fill="none"
            stroke="#f0abfc"
            strokeWidth="1.4"
          />
        </svg>
      </div>
    );
  }

  // blinds_shutter
  return (
    <div
      data-testid="story3d-transition-overlay"
      data-transition-style="blinds_shutter"
      className="pointer-events-none absolute inset-0 z-[25] flex flex-col"
    >
      {BLIND_INDICES.map((i) => {
        const localCover = Math.max(
          0,
          Math.min(1, cover * 1.25 - (i / BLIND_INDICES.length) * 0.25)
        );
        return (
          <div key={i} className="flex-1 flex items-center">
            <div
              className="w-full h-full border-y border-amber-300/45"
              style={{
                transform: `scaleY(${localCover})`,
                backgroundColor: i % 2 === 0 ? "#0f172a" : "#1e1b4b",
              }}
            />
          </div>
        );
      })}
    </div>
  );
};
