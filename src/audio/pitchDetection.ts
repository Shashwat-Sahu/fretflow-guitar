import { ChordDefinition } from '../data/chords';
import { DetectedPitchInfo, NOTE_NAMES, NoteName, freqToNoteInfo } from '../data/musicTheory';

/**
 * Computes RMS volume of a time-domain Float32Array buffer.
 */
export function computeRms(buffer: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < buffer.length; i++) {
    sum += buffer[i] * buffer[i];
  }
  return Math.sqrt(sum / buffer.length);
}

/**
 * YIN-style normalized autocorrelation pitch detector tuned for guitar (70 Hz - 1200 Hz).
 * Returns null if signal is too quiet or non-periodic (noise/silence).
 */
export function detectSinglePitch(buffer: Float32Array, sampleRate: number, minRms = 0.012): DetectedPitchInfo | null {
  const rms = computeRms(buffer);
  if (rms < minRms) return null;

  const n = buffer.length;
  const maxLag = Math.min(Math.floor(sampleRate / 68), Math.floor(n / 2));
  const minLag = Math.floor(sampleRate / 1250);

  // Difference function d(tau)
  const diff = new Float32Array(maxLag + 1);
  for (let tau = minLag; tau <= maxLag; tau++) {
    let sum = 0;
    for (let i = 0; i < n - maxLag; i++) {
      const delta = buffer[i] - buffer[i + tau];
      sum += delta * delta;
    }
    diff[tau] = sum;
  }

  // Cumulative mean normalized difference function (CMNDF)
  const cmndf = new Float32Array(maxLag + 1);
  cmndf[0] = 1;
  let runningSum = 0;
  for (let tau = 1; tau <= maxLag; tau++) {
    runningSum += diff[tau];
    cmndf[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
  }

  // Find first tau below threshold
  const threshold = 0.16;
  let bestTau = -1;
  for (let tau = minLag; tau < maxLag; tau++) {
    if (cmndf[tau] < threshold) {
      while (tau + 1 < maxLag && cmndf[tau + 1] < cmndf[tau]) {
        tau++;
      }
      bestTau = tau;
      break;
    }
  }

  // Fallback to global minimum if no dip crossed threshold
  if (bestTau === -1) {
    let minVal = Infinity;
    for (let tau = minLag; tau < maxLag; tau++) {
      if (cmndf[tau] < minVal) {
        minVal = cmndf[tau];
        bestTau = tau;
      }
    }
    if (minVal > 0.35 || bestTau <= 0) return null;
  }

  // Parabolic interpolation for sub-sample accuracy
  let betterTau = bestTau;
  if (bestTau > minLag && bestTau < maxLag - 1) {
    const s0 = cmndf[bestTau - 1];
    const s1 = cmndf[bestTau];
    const s2 = cmndf[bestTau + 1];
    const denom = 2 * (2 * s1 - s2 - s0);
    if (Math.abs(denom) > 1e-6) {
      betterTau = bestTau + (s2 - s0) / denom;
    }
  }

  const freq = sampleRate / betterTau;
  if (freq < 68 || freq > 1250) return null;

  return freqToNoteInfo(freq);
}

/**
 * Computes a 12-bin normalized Chromagram (C..B) from an FFT frequency magnitude array.
 * Focuses on the guitar fundamental & lower harmonic range (75 Hz – 1400 Hz).
 */
export function computeChromagram(freqData: Float32Array, sampleRate: number, fftSize: number): number[] {
  const chroma = new Array<number>(12).fill(0);
  const binHz = sampleRate / fftSize;
  const minBin = Math.max(1, Math.floor(75 / binHz));
  const maxBin = Math.min(freqData.length - 1, Math.ceil(1400 / binHz));

  for (let bin = minBin; bin <= maxBin; bin++) {
    const db = freqData[bin];
    if (db < -78) continue;
    // Convert dB to linear energy
    const mag = Math.pow(10, db / 20);
    const freq = bin * binHz;
    const midi = Math.round(69 + 12 * Math.log2(freq / 440));
    const pc = ((midi % 12) + 12) % 12;
    // Weight lower-mid guitar range slightly higher than upper harmonics
    const weight = freq < 500 ? 1.25 : 0.85;
    chroma[pc] += mag * mag * weight;
  }

  const maxVal = Math.max(...chroma, 1e-9);
  return chroma.map((v) => v / maxVal);
}

export interface ChordMatchResult {
  matched: boolean;
  confidence: number; // 0..1
  activeNotes: NoteName[];
  missingNotes: NoteName[];
  extraNotes: NoteName[];
}

/**
 * Evaluates whether the live chromagram matches a target ChordDefinition.
 */
export function evaluateChordMatch(chroma: number[], chord: ChordDefinition): ChordMatchResult {
  const activeNotes: NoteName[] = [];
  for (let i = 0; i < 12; i++) {
    if (chroma[i] >= 0.28) {
      activeNotes.push(NOTE_NAMES[i]);
    }
  }

  const targetIndices = new Set(chord.notes.map((n) => NOTE_NAMES.indexOf(n)));

  let targetEnergy = 0;
  let nonTargetEnergy = 0;
  const missingNotes: NoteName[] = [];

  for (let i = 0; i < 12; i++) {
    if (targetIndices.has(i)) {
      targetEnergy += chroma[i];
      if (chroma[i] < 0.22) {
        missingNotes.push(NOTE_NAMES[i]);
      }
    } else {
      nonTargetEnergy += chroma[i];
    }
  }

  const avgTarget = targetEnergy / Math.max(1, targetIndices.size);
  const avgNonTarget = nonTargetEnergy / Math.max(1, 12 - targetIndices.size);
  const extraNotes = activeNotes.filter((n) => !chord.notes.includes(n));

  // Confidence combines strong presence of target notes & low off-chord energy
  const rawScore = avgTarget * 1.15 - avgNonTarget * 1.4;
  const confidence = Math.max(0, Math.min(1, rawScore));

  // Match if most target notes are clearly ringing and off-chord notes aren't dominating
  const matched =
    missingNotes.length <= (chord.notes.length >= 4 ? 1 : 0) &&
    confidence >= 0.36 &&
    extraNotes.length <= 1;

  return {
    matched,
    confidence,
    activeNotes,
    missingNotes,
    extraNotes,
  };
}
