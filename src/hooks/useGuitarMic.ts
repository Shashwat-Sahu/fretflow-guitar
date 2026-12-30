import { useCallback, useEffect, useRef, useState } from 'react';
import {
  computeChromagram,
  computeRms,
  detectSinglePitch,
} from '../audio/pitchDetection';
import { DetectedPitchInfo, NOTE_NAMES, NoteName } from '../data/musicTheory';

export interface MicState {
  isListening: boolean;
  error: string | null;
  volume: number; // 0..1 normalized
  pitch: DetectedPitchInfo | null;
  chroma: number[]; // length 12 (C..B)
  activeNotes: NoteName[];
}

const EMPTY_CHROMA = new Array<number>(12).fill(0);

export function useGuitarMic() {
  const [state, setState] = useState<MicState>({
    isListening: false,
    error: null,
    volume: 0,
    pitch: null,
    chroma: EMPTY_CHROMA,
    activeNotes: [],
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const timeBufRef = useRef<Float32Array | null>(null);
  const freqBufRef = useRef<Float32Array | null>(null);

  const stopListening = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    setState((prev) => ({
      ...prev,
      isListening: false,
      volume: 0,
      pitch: null,
      chroma: EMPTY_CHROMA,
      activeNotes: [],
    }));
  }, []);

  const startListening = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 8192;
      analyser.smoothingTimeConstant = 0.72;
      source.connect(analyser);

      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      streamRef.current = stream;
      timeBufRef.current = new Float32Array(new ArrayBuffer(analyser.fftSize * 4));
      freqBufRef.current = new Float32Array(new ArrayBuffer(analyser.frequencyBinCount * 4));

      setState((prev) => ({ ...prev, isListening: true, error: null }));

      const tick = () => {
        const an = analyserRef.current;
        const ac = audioCtxRef.current;
        const tBuf = timeBufRef.current;
        const fBuf = freqBufRef.current;
        if (!an || !ac || !tBuf || !fBuf) return;

        an.getFloatTimeDomainData(tBuf);
        an.getFloatFrequencyData(fBuf);

        const rms = computeRms(tBuf);
        const volume = Math.min(1, rms * 8);
        const pitch = detectSinglePitch(tBuf, ac.sampleRate, 0.012);
        const chroma = rms > 0.01 ? computeChromagram(fBuf, ac.sampleRate, an.fftSize) : EMPTY_CHROMA;

        const activeNotes: NoteName[] = [];
        if (rms > 0.01) {
          for (let i = 0; i < 12; i++) {
            if (chroma[i] >= 0.35) activeNotes.push(NOTE_NAMES[i]);
          }
        }

        setState({
          isListening: true,
          error: null,
          volume,
          pitch,
          chroma,
          activeNotes,
        });

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not access microphone. Please allow microphone permissions in your browser.';
      setState((prev) => ({ ...prev, isListening: false, error: msg }));
    }
  }, []);

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  return {
    ...state,
    startListening,
    stopListening,
  };
}
