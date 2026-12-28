import React, { useEffect, useState, useCallback } from "react";
import { Copy, Minus, Square, X } from "lucide-react";

interface WindowControlsProps {
  onFallbackNotice?: (message: string) => void;
  className?: string;
}

function getElectronBridge() {
  if (typeof window === "undefined") return null;
  if (window.electronWindow) return window.electronWindow;
  if (window.electronAPI) return window.electronAPI;
  return null;
}

export const WindowControls: React.FC<WindowControlsProps> = ({
  onFallbackNotice,
  className = "",
}) => {
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    const bridge = getElectronBridge();

    if (bridge?.isMaximized) {
      let active = true;
      void bridge
        .isMaximized()
        .then((val) => {
          if (active) setIsMaximized(Boolean(val));
        })
        .catch(() => {});

      const unsubscribe = bridge.onMaximizeChanged?.((val) => {
        setIsMaximized(Boolean(val));
      });

      return () => {
        active = false;
        unsubscribe?.();
      };
    }

    if (typeof document === "undefined") return;
    const syncFullscreen = () => {
      setIsMaximized(Boolean(document.fullscreenElement));
    };
    syncFullscreen();
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreen);
    };
  }, []);

  const handleMinimize = useCallback(() => {
    const bridge = getElectronBridge();
    if (bridge?.minimize) {
      void bridge.minimize();
      return;
    }
    if (typeof document !== "undefined" && document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => {});
      return;
    }
    onFallbackNotice?.("ប៊ូតុង Minimize នឹងដំណើរការពេញលេញពេលបើកក្នុងកម្មវិធី Electron។");
  }, [onFallbackNotice]);

  const handleToggleMaximize = useCallback(() => {
    const bridge = getElectronBridge();
    if (bridge?.toggleMaximize) {
      void bridge
        .toggleMaximize()
        .then((nextState) => {
          if (typeof nextState === "boolean") {
            setIsMaximized(nextState);
          }
        })
        .catch(() => {});
      return;
    }
    if (typeof document === "undefined") return;
    if (document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => {});
    } else {
      void document.documentElement
        .requestFullscreen?.()
        .catch(() => {
          onFallbackNotice?.("ប៊ូតុង Maximize/Restore នឹងដំណើរការពេញលេញពេលបើកក្នុងកម្មវិធី Electron។");
        });
    }
  }, [onFallbackNotice]);

  const handleClose = useCallback(() => {
    const bridge = getElectronBridge();
    if (bridge?.close) {
      void bridge.close();
      return;
    }
    if (typeof document !== "undefined" && document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => {});
      return;
    }
    onFallbackNotice?.("ប៊ូតុង Close នឹងបិទបង្អួចកម្មវិធីពេលបើកក្នុង Electron។");
  }, [onFallbackNotice]);

  return (
    <div
      role="group"
      aria-label="ការគ្រប់គ្រងបង្អួចកម្មវិធី"
      className={`electron-no-drag inline-flex items-center h-8 sm:h-[34px] rounded-full overflow-hidden border border-white/15 bg-white/[0.06] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_4px_14px_rgba(0,0,0,0.4)] shrink-0 ${className}`}
    >
      <button
        type="button"
        onClick={handleMinimize}
        title="Minimize · បង្រួមបង្អួច"
        aria-label="បង្រួមបង្អួច (Minimize)"
        className="h-full w-8 sm:w-9 flex items-center justify-center text-slate-200 hover:text-white hover:bg-white/12 active:bg-white/18 transition-colors focus-visible:outline-none focus-visible:bg-white/15 cursor-pointer"
      >
        <Minus className="w-3.5 h-3.5" strokeWidth={2.2} />
      </button>

      <span aria-hidden="true" className="w-px h-4 bg-white/12 shrink-0" />

      <button
        type="button"
        onClick={handleToggleMaximize}
        title={isMaximized ? "Restore · បង្រួមទំហំដើម" : "Maximize · ពង្រីកពេញអេក្រង់"}
        aria-label={
          isMaximized
            ? "បង្រួមទំហំដើម (Restore)"
            : "ពង្រីកពេញអេក្រង់ (Maximize)"
        }
        aria-pressed={isMaximized}
        className="h-full w-8 sm:w-9 flex items-center justify-center text-slate-200 hover:text-amber-200 hover:bg-white/12 active:bg-white/18 transition-colors focus-visible:outline-none focus-visible:bg-white/15 cursor-pointer"
      >
        {isMaximized ? (
          <Copy className="w-3 h-3 -scale-x-100" strokeWidth={2.1} />
        ) : (
          <Square className="w-3 h-3" strokeWidth={2.1} />
        )}
      </button>

      <span aria-hidden="true" className="w-px h-4 bg-white/12 shrink-0" />

      <button
        type="button"
        onClick={handleClose}
        title="Close · បិទកម្មវិធី"
        aria-label="បិទកម្មវិធី (Close)"
        className="h-full w-8 sm:w-9 flex items-center justify-center text-slate-200 hover:text-white hover:bg-rose-500/90 active:bg-rose-600 transition-colors focus-visible:outline-none focus-visible:bg-rose-500/90 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" strokeWidth={2.2} />
      </button>
    </div>
  );
};
