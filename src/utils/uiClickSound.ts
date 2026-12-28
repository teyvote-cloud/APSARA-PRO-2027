export type ClickSoundStyle = "droplet" | "soft" | "crisp";

export interface ClickSoundSettings {
  enabled: boolean;
  style: ClickSoundStyle;
  volume: number; // 0..1
}

export const CLICK_SOUND_STORAGE_KEY = "khmer-drama-ui-click-sound-v1";
export const CLICK_SOUND_EVENT = "khmer-drama:click-sound-changed";

export const DEFAULT_CLICK_SOUND_SETTINGS: ClickSoundSettings = {
  enabled: true,
  style: "droplet",
  volume: 0.45,
};

let sharedAudioCtx: AudioContext | null = null;
let lastPlayMs = 0;

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function loadClickSoundSettings(): ClickSoundSettings {
  if (typeof window === "undefined") return { ...DEFAULT_CLICK_SOUND_SETTINGS };
  try {
    const raw = window.localStorage.getItem(CLICK_SOUND_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CLICK_SOUND_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<ClickSoundSettings>;
    const style: ClickSoundStyle =
      parsed.style === "soft" || parsed.style === "crisp" || parsed.style === "droplet"
        ? parsed.style
        : DEFAULT_CLICK_SOUND_SETTINGS.style;
    return {
      enabled: typeof parsed.enabled === "boolean" ? parsed.enabled : true,
      style,
      volume:
        typeof parsed.volume === "number" && Number.isFinite(parsed.volume)
          ? clamp(parsed.volume, 0.05, 1)
          : DEFAULT_CLICK_SOUND_SETTINGS.volume,
    };
  } catch {
    return { ...DEFAULT_CLICK_SOUND_SETTINGS };
  }
}

export function saveClickSoundSettings(
  next: ClickSoundSettings
): ClickSoundSettings {
  const clean: ClickSoundSettings = {
    enabled: Boolean(next.enabled),
    style:
      next.style === "soft" || next.style === "crisp" || next.style === "droplet"
        ? next.style
        : "droplet",
    volume: clamp(next.volume, 0.05, 1),
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CLICK_SOUND_STORAGE_KEY, JSON.stringify(clean));
      window.dispatchEvent(
        new CustomEvent<ClickSoundSettings>(CLICK_SOUND_EVENT, { detail: clean })
      );
    } catch {
      // Ignore storage quota errors
    }
  }
  return clean;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  try {
    if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
      sharedAudioCtx = new Ctor();
    }
    if (sharedAudioCtx.state === "suspended") {
      void sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

const ACCENT_PITCH_RATIO: Record<string, number> = {
  sky: 1.0,
  emerald: 1.08,
  amber: 0.94,
  violet: 1.14,
  rose: 0.86,
  slate: 0.98,
};

export interface PlayClickSoundOptions {
  accent?: string;
  styleOverride?: ClickSoundStyle;
  volumeOverride?: number;
  force?: boolean;
}

/**
 * Plays a lightweight, zero-latency Web Audio tactile click sound.
 * Respects persisted user settings unless `force` is passed (e.g. previewing style).
 */
export function playUiClickSound(options?: PlayClickSoundOptions): void {
  const nowMs = Date.now();
  if (!options?.force && nowMs - lastPlayMs < 32) return;

  const settings = loadClickSoundSettings();
  if (!options?.force && !settings.enabled) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  lastPlayMs = nowMs;

  const style = options?.styleOverride ?? settings.style;
  const volume = clamp(options?.volumeOverride ?? settings.volume, 0.02, 1);
  const pitch = ACCENT_PITCH_RATIO[options?.accent ?? "sky"] ?? 1.0;

  try {
    const t = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(volume, t);
    masterGain.connect(ctx.destination);

    if (style === "droplet") {
      // Crystal water-droplet chirp matching the app's droplet UI
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520 * pitch, t);
      osc.frequency.exponentialRampToValueAtTime(1180 * pitch, t + 0.032);
      osc.frequency.exponentialRampToValueAtTime(840 * pitch, t + 0.068);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.24, t + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);

      osc.connect(env);
      env.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.085);

      // Subtle glassy overtone shimmer
      const shimmer = ctx.createOscillator();
      const shimmerEnv = ctx.createGain();
      shimmer.type = "triangle";
      shimmer.frequency.setValueAtTime(1560 * pitch, t);
      shimmer.frequency.exponentialRampToValueAtTime(2100 * pitch, t + 0.028);

      shimmerEnv.gain.setValueAtTime(0.0001, t);
      shimmerEnv.gain.linearRampToValueAtTime(0.07, t + 0.003);
      shimmerEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);

      shimmer.connect(shimmerEnv);
      shimmerEnv.connect(masterGain);
      shimmer.start(t);
      shimmer.stop(t + 0.05);
    } else if (style === "soft") {
      // Warm gentle tactile pop
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(420 * pitch, t);
      osc.frequency.exponentialRampToValueAtTime(220 * pitch, t + 0.05);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.26, t + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);

      osc.connect(env);
      env.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.065);
    } else {
      // Crisp mechanical micro-switch click
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1400 * pitch, t);
      osc.frequency.exponentialRampToValueAtTime(420 * pitch, t + 0.022);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.24, t + 0.002);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);

      osc.connect(env);
      env.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.036);

      // Tiny filtered noise transient
      const sampleCount = Math.max(64, Math.floor(ctx.sampleRate * 0.012));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(2600 * pitch, t);
      filter.Q.setValueAtTime(1.6, t);

      const nEnv = ctx.createGain();
      nEnv.gain.setValueAtTime(0.11, t);
      nEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.014);

      noise.connect(filter);
      filter.connect(nEnv);
      nEnv.connect(masterGain);
      noise.start(t);
      noise.stop(t + 0.018);
    }

    // Release masterGain node cleanly after envelopes decay
    window.setTimeout(() => {
      try {
        masterGain.disconnect();
      } catch {
        // Ignore
      }
    }, 180);
  } catch {
    // Ignore transient audio scheduling issues
  }
}
