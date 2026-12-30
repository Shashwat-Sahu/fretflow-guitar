import { ChordDefinition } from '../data/chords';
import { GUITAR_STRINGS_LOW_TO_HIGH, midiToFreq } from '../data/musicTheory';

let sharedAudioCtx: AudioContext | null = null;

export function getAudioContext(): AudioContext {
  if (!sharedAudioCtx) {
    sharedAudioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

/**
 * Synthesizes a warm, realistic plucked acoustic guitar string using filtered harmonics
 * and an exponential pluck envelope.
 */
export function playGuitarNote(freq: number, delaySec = 0, durationSec = 1.6, gainLevel = 0.28): void {
  const ctx = getAudioContext();
  const startTime = ctx.currentTime + delaySec;

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, startTime);
  masterGain.gain.linearRampToValueAtTime(gainLevel, startTime + 0.008);
  masterGain.gain.exponentialRampToValueAtTime(0.0008, startTime + durationSec);

  // Low-pass filter that starts bright at the pick attack and warms up quickly
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(freq * 9, 5200), startTime);
  filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 2.1, 320), startTime + durationSec * 0.65);
  filter.Q.value = 1.2;

  // Fundamental + 2nd & 3rd harmonics for rich acoustic timbre
  const osc1 = ctx.createOscillator();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, startTime);

  const osc2 = ctx.createOscillator();
  osc2.type = 'sawtooth';
  osc2.frequency.setValueAtTime(freq, startTime);

  const osc2Gain = ctx.createGain();
  osc2Gain.gain.value = 0.35;

  osc1.connect(filter);
  osc2.connect(osc2Gain);
  osc2Gain.connect(filter);

  filter.connect(masterGain);
  masterGain.connect(ctx.destination);

  osc1.start(startTime);
  osc2.start(startTime);
  osc1.stop(startTime + durationSec + 0.05);
  osc2.stop(startTime + durationSec + 0.05);
}

export function playGuitarMidi(midi: number, delaySec = 0, durationSec = 1.6, gainLevel = 0.28): void {
  playGuitarNote(midiToFreq(midi), delaySec, durationSec, gainLevel);
}

/**
 * Strums or arpeggiates a ChordDefinition from Low E to High E.
 */
export function playChordSound(chord: ChordDefinition, mode: 'strum' | 'arpeggio' = 'strum'): void {
  const stepDelay = mode === 'strum' ? 0.032 : 0.22;
  let activeIndex = 0;

  chord.frets.forEach((fret, idx) => {
    if (fret < 0) return; // muted string
    const strInfo = GUITAR_STRINGS_LOW_TO_HIGH[idx];
    const midi = strInfo.openMidi + fret;
    playGuitarMidi(midi, activeIndex * stepDelay, mode === 'strum' ? 2.1 : 1.5, 0.22);
    activeIndex++;
  });
}

/**
 * Plays a crisp metronome click (accented on beat 1).
 */
export function playMetronomeClick(accent = false): void {
  const ctx = getAudioContext();
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(accent ? 1320 : 880, now);
  osc.frequency.exponentialRampToValueAtTime(accent ? 660 : 440, now + 0.035);

  gain.gain.setValueAtTime(accent ? 0.35 : 0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.05);
}
