import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { ViewportClampedPopover } from "./ViewportClampedPopover";
import { ToggleSwitch } from "./ToggleSwitch";
import {
  CLICK_SOUND_EVENT,
  loadClickSoundSettings,
  playUiClickSound,
  saveClickSoundSettings,
  type ClickSoundSettings,
  type ClickSoundStyle,
} from "../utils/uiClickSound";

interface ClickSoundToggleProps {
  className?: string;
}

const SOUND_STYLES: Array<{ key: ClickSoundStyle; label: string }> = [
  { key: "droplet", label: "តំណក់ទឹក" },
  { key: "soft", label: "ទន់ស្រាល" },
  { key: "crisp", label: "ច្បាស់" },
];

export const ClickSoundToggle: React.FC<ClickSoundToggleProps> = ({
  className = "",
}) => {
  const [settings, setSettings] = useState<ClickSoundSettings>(() =>
    loadClickSoundSettings()
  );
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sync = (e: Event) => {
      const detail = (e as CustomEvent<ClickSoundSettings>).detail;
      if (detail) {
        setSettings(detail);
      } else {
        setSettings(loadClickSoundSettings());
      }
    };
    window.addEventListener(CLICK_SOUND_EVENT, sync);
    return () => window.removeEventListener(CLICK_SOUND_EVENT, sync);
  }, []);

  const updateSettings = (patch: Partial<ClickSoundSettings>, preview = false) => {
    const next = saveClickSoundSettings({ ...settings, ...patch });
    setSettings(next);
    if (preview && next.enabled) {
      playUiClickSound({
        styleOverride: next.style,
        volumeOverride: next.volume,
        force: true,
      });
    }
  };

  return (
    <div ref={anchorRef} className={`electron-no-drag relative shrink-0 ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={
          settings.enabled
            ? "សំឡេងពេលចុច កំពុងបើក"
            : "សំឡេងពេលចុច កំពុងបិទ"
        }
        title={
          settings.enabled
            ? "សំឡេងពេលចុច៖ ON · ចុចដើម្បីប្តូរ ឬបិទ"
            : "សំឡេងពេលចុច៖ OFF · ចុចដើម្បីបើក"
        }
        className={`h-8 sm:h-[34px] w-8 sm:w-[34px] rounded-full border flex items-center justify-center transition-colors cursor-pointer backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_4px_14px_rgba(0,0,0,0.4)] ${
          settings.enabled
            ? "border-sky-300/40 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25 hover:text-white"
            : "border-white/15 bg-white/[0.06] text-slate-400 hover:bg-white/12 hover:text-slate-200"
        }`}
      >
        {settings.enabled ? (
          <Volume2 className="w-3.5 h-3.5" strokeWidth={2.2} />
        ) : (
          <VolumeX className="w-3.5 h-3.5" strokeWidth={2.2} />
        )}
      </button>

      <ViewportClampedPopover
        open={open}
        anchorRef={anchorRef}
        onClose={() => setOpen(false)}
        preferredWidth={248}
        align="right"
        preferredPlacement="bottom"
        ariaLabel="ការកំណត់សំឡេងពេលចុច"
        className="p-3 space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
          <div>
            <div className="text-xs font-semibold text-white">សំឡេងពេលចុច</div>
            <div className="text-[10px] text-slate-400">
              ឮសំឡេងពេលចុចប៊ូតុងក្នុងកម្មវិធី
            </div>
          </div>
          <ToggleSwitch
            checked={settings.enabled}
            accent="sky"
            size="sm"
            dataNoSound
            ariaLabel="សំឡេងពេលចុច"
            onChange={(next) => updateSettings({ enabled: next }, next)}
          />
        </div>

        <div className="space-y-1.5">
          <div className="text-[10.5px] text-slate-300 font-medium">ស្ទីលសំឡេង</div>
          <div className="grid grid-cols-3 gap-1">
            {SOUND_STYLES.map((st) => {
              const active = settings.style === st.key;
              return (
                <button
                  key={st.key}
                  type="button"
                  data-no-sound="true"
                  onClick={() => updateSettings({ enabled: true, style: st.key }, true)}
                  className={`px-2 py-1.5 rounded border text-[10px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-sky-500 text-slate-950 border-sky-300 font-semibold"
                      : "bg-[#0B0E14] border-white/10 text-slate-300 hover:border-sky-400/45 hover:text-white"
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1 pt-0.5">
          <div className="flex items-center justify-between text-[10.5px] text-slate-300">
            <span>កម្រិតសំឡេង</span>
            <span className="font-mono-tabular text-sky-300">
              {Math.round(settings.volume * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            step={5}
            value={Math.round(settings.volume * 100)}
            onChange={(e) => {
              const vol = Number(e.target.value) / 100;
              updateSettings({ volume: vol }, false);
            }}
            onPointerUp={() => {
              if (settings.enabled) {
                playUiClickSound({
                  styleOverride: settings.style,
                  volumeOverride: settings.volume,
                  force: true,
                });
              }
            }}
            className="w-full accent-sky-400 cursor-pointer"
          />
        </div>
      </ViewportClampedPopover>
    </div>
  );
};
