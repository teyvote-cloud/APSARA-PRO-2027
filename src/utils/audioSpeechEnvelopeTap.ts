/**
 * Zero-allocation Web Audio AnalyserNode taps for reading the real-time ApsaraVox
 * speech envelope from either an AudioNode bus or an HTMLAudioElement.
 */

import {
  extractSpeechEnvelopeFromTimeAndFreq,
  type SpeechEnvelopeSample,
} from "./speechViseme";

export interface SpeechEnvelopeTap {
  sample: () => SpeechEnvelopeSample;
  dispose: () => void;
}

const SILENT_SAMPLE: SpeechEnvelopeSample = {
  energy: 0,
  lowBand: 0,
  midBand: 0,
  highBand: 0,
  centroid: 0,
  active: false,
};

const FFT_SIZE = 256;

/**
 * Attaches a passive AnalyserNode branch to an existing Web Audio node so the audio
 * bus can continue routing cleanly while we inspect time/frequency buffers every frame.
 */
export function createAudioNodeSpeechTap(
  ctx: AudioContext,
  sourceNode: AudioNode
): SpeechEnvelopeTap {
  const analyser = ctx.createAnalyser();
  analyser.fftSize = FFT_SIZE;
  analyser.smoothingTimeConstant = 0.34;

  const timeBytes = new Uint8Array(analyser.fftSize);
  const freqBytes = new Uint8Array(analyser.frequencyBinCount);
  let disposed = false;

  try {
    sourceNode.connect(analyser);
  } catch {
    return {
      sample: () => SILENT_SAMPLE,
      dispose: () => {},
    };
  }

  return {
    sample: () => {
      if (disposed || ctx.state !== "running") {
        return SILENT_SAMPLE;
      }
      analyser.getByteTimeDomainData(timeBytes);
      analyser.getByteFrequencyData(freqBytes);
      return extractSpeechEnvelopeFromTimeAndFreq(
        timeBytes,
        freqBytes,
        ctx.sampleRate,
        analyser.fftSize
      );
    },
    dispose: () => {
      if (disposed) return;
      disposed = true;
      try {
        sourceNode.disconnect(analyser);
      } catch {
        // node may already be disconnected
      }
      try {
        analyser.disconnect();
      } catch {
        // ignore
      }
    },
  };
}

interface HtmlAudioTapEntry {
  ctx: AudioContext;
  analyser: AnalyserNode;
  timeBytes: Uint8Array<ArrayBuffer>;
  freqBytes: Uint8Array<ArrayBuffer>;
  failed: boolean;
}

const htmlAudioTapCache = new WeakMap<HTMLAudioElement, HtmlAudioTapEntry | null>();

/**
 * Lazily taps an HTMLAudioElement using a WeakMap-cached MediaElementAudioSourceNode +
 * AnalyserNode. Falls back cleanly to null if AudioContext is unavailable or blocked
 * (e.g. autoplay policy or cross-origin restrictions).
 */
export function sampleHtmlAudioEnvelope(
  audioEl: HTMLAudioElement | null | undefined
): SpeechEnvelopeSample | null {
  if (!audioEl || audioEl.paused || audioEl.ended || audioEl.muted || audioEl.volume <= 0.01) {
    return null;
  }

  let entry = htmlAudioTapCache.get(audioEl);
  if (entry === undefined) {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        htmlAudioTapCache.set(audioEl, null);
        return null;
      }
      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(audioEl);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = FFT_SIZE;
      analyser.smoothingTimeConstant = 0.34;
      source.connect(analyser);
      analyser.connect(ctx.destination);
      entry = {
        ctx,
        analyser,
        timeBytes: new Uint8Array(new ArrayBuffer(analyser.fftSize)),
        freqBytes: new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount)),
        failed: false,
      };
      htmlAudioTapCache.set(audioEl, entry);
    } catch {
      htmlAudioTapCache.set(audioEl, null);
      return null;
    }
  }

  if (!entry || entry.failed) {
    return null;
  }

  if (entry.ctx.state === "suspended") {
    void entry.ctx.resume().catch(() => {});
    return null;
  }
  if (entry.ctx.state !== "running") {
    return null;
  }

  try {
    entry.analyser.getByteTimeDomainData(entry.timeBytes);
    entry.analyser.getByteFrequencyData(entry.freqBytes);
    return extractSpeechEnvelopeFromTimeAndFreq(
      entry.timeBytes,
      entry.freqBytes,
      entry.ctx.sampleRate,
      entry.analyser.fftSize
    );
  } catch {
    entry.failed = true;
    return null;
  }
}
