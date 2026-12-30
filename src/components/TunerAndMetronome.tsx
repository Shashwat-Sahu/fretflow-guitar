import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2, Play, Square, Activity } from 'lucide-react';
import { useGuitarMic } from '../hooks/useGuitarMic';
import { GUITAR_STRINGS_LOW_TO_HIGH, NOTE_NAMES } from '../data/musicTheory';
import { playGuitarMidi, playMetronomeClick } from '../audio/guitarSynth';

export const TunerAndMetronome: React.FC = () => {
  const mic = useGuitarMic();

  // Metronome state
  const [bpm, setBpm] = useState(90);
  const [beatsPerBar, setBeatsPerBar] = useState(4);
  const [isMetronomeRunning, setIsMetronomeRunning] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(0);
  const beatRef = useRef(0);

  useEffect(() => {
    if (!isMetronomeRunning) {
      setCurrentBeat(0);
      beatRef.current = 0;
      return;
    }

    const intervalMs = (60 / bpm) * 1000;
    // Play first beat immediately
    playMetronomeClick(true);
    setCurrentBeat(1);
    beatRef.current = 1;

    const timer = window.setInterval(() => {
      const next = (beatRef.current % beatsPerBar) + 1;
      beatRef.current = next;
      setCurrentBeat(next);
      playMetronomeClick(next === 1);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isMetronomeRunning, bpm, beatsPerBar]);

  const inTune = mic.pitch !== null && Math.abs(mic.pitch.cents) <= 6;
  const needlePercent = mic.pitch
    ? Math.max(2, Math.min(98, 50 + (mic.pitch.cents / 50) * 48))
    : 50;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Chromatic & 6-String Guitar Tuner */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white">Live Guitar Tuner</h2>
            <p className="text-xs text-slate-400">
              Standard Tuning: E2 · A2 · D3 · G3 · B3 · E4 (A4 = 440 Hz)
            </p>
          </div>
          <button
            type="button"
            onClick={mic.isListening ? mic.stopListening : mic.startListening}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              mic.isListening
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50 hover:bg-rose-500/30'
                : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
            }`}
          >
            {mic.isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            {mic.isListening ? 'Stop Tuner' : 'Start Tuner Mic'}
          </button>
        </div>

        {/* Pitch Meter */}
        <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950 p-6 text-center">
          <div className="text-5xl font-black tracking-tight font-mono">
            {mic.pitch ? (
              <span className={inTune ? 'text-emerald-400' : 'text-amber-300'}>
                {mic.pitch.noteWithOctave}
              </span>
            ) : (
              <span className="text-slate-700">--</span>
            )}
          </div>
          <div className="mt-1 font-mono text-xs text-slate-400">
            {mic.pitch
              ? `${mic.pitch.freq.toFixed(1)} Hz · ${mic.pitch.cents > 0 ? '+' : ''}${mic.pitch.cents} cents`
              : mic.isListening
              ? 'Pluck a single open string...'
              : 'Turn on the mic to tune your guitar'}
          </div>

          {/* Cents tuning bar */}
          <div className="mt-5">
            <div className="relative h-4 w-full rounded-full bg-slate-800 overflow-hidden">
              <div className="absolute left-1/2 top-0 bottom-0 w-1 -translate-x-1/2 bg-emerald-400/60 z-10" />
              {mic.pitch && (
                <div
                  className={`absolute top-0.5 bottom-0.5 w-3 -translate-x-1/2 rounded-full transition-all duration-75 ${
                    inTune ? 'bg-emerald-400 shadow-[0_0_12px_#34d399]' : 'bg-amber-400'
                  }`}
                  style={{ left: `${needlePercent}%` }}
                />
              )}
            </div>
            <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-500">
              <span>-50¢ (Flat)</span>
              <span className={inTune ? 'font-bold text-emerald-400' : ''}>
                {inTune ? 'IN TUNE' : '0¢'}
              </span>
              <span>+50¢ (Sharp)</span>
            </div>
          </div>
        </div>

        {/* 6 Reference String Buttons */}
        <div className="mt-5">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
            <Volume2 className="h-3.5 w-3.5 text-amber-400" />
            <span>Click any string to hear its reference pitch:</span>
          </div>
          <div className="grid grid-cols-6 gap-2">
            {GUITAR_STRINGS_LOW_TO_HIGH.map((s) => {
              const isMatched = mic.pitch?.noteWithOctave === s.noteWithOctave && inTune;
              return (
                <button
                  key={s.stringNumber}
                  type="button"
                  onClick={() => playGuitarMidi(s.openMidi, 0, 2.0)}
                  className={`flex flex-col items-center rounded-xl border py-2.5 transition-all ${
                    isMatched
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-slate-800 bg-slate-950/70 text-slate-200 hover:border-amber-400/60 hover:bg-slate-800'
                  }`}
                >
                  <span className="text-[10px] text-slate-500">Str {s.stringNumber}</span>
                  <span className="font-mono text-sm font-bold">{s.noteWithOctave}</span>
                  <span className="font-mono text-[10px] text-slate-400">{s.openFreq}Hz</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Metronome & Live Chromagram Lab */}
      <div className="flex flex-col gap-6">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Practice Metronome</h2>
              <p className="text-xs text-slate-400">Build rock-solid timing for strumming and scales</p>
            </div>
            <button
              type="button"
              onClick={() => setIsMetronomeRunning((r) => !r)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                isMetronomeRunning
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50'
                  : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
              }`}
            >
              {isMetronomeRunning ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isMetronomeRunning ? 'Stop' : 'Start'}
            </button>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4">
            <div className="font-mono text-4xl font-black text-white">
              {bpm} <span className="text-sm font-normal text-slate-400">BPM</span>
            </div>
            <div className="flex gap-1.5">
              {[3, 4, 6].map((sig) => (
                <button
                  key={sig}
                  type="button"
                  onClick={() => setBeatsPerBar(sig)}
                  className={`rounded-lg px-3 py-1.5 font-mono text-xs font-bold border ${
                    beatsPerBar === sig
                      ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                      : 'border-slate-700 bg-slate-800 text-slate-400'
                  }`}
                >
                  {sig}/4
                </button>
              ))}
            </div>
          </div>

          <input
            type="range"
            min={40}
            max={200}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            className="mt-4 w-full accent-amber-400 cursor-pointer"
          />

          {/* Beat Visualizer */}
          <div className="mt-4 flex items-center justify-center gap-3">
            {Array.from({ length: beatsPerBar }, (_, i) => i + 1).map((b) => {
              const active = currentBeat === b;
              return (
                <div
                  key={b}
                  className={`flex h-10 w-10 items-center justify-center rounded-full font-mono text-sm font-bold transition-all ${
                    active
                      ? b === 1
                        ? 'bg-amber-400 text-slate-950 scale-110 shadow-[0_0_16px_rgba(251,191,36,0.7)]'
                        : 'bg-emerald-400 text-slate-950 scale-105'
                      : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {b}
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Note Spectrum */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">Live Polyphonic Note Detector</h3>
          </div>
          <p className="text-xs text-slate-400 mb-3">
            Strum any chord with the Tuner Mic active to see which notes are ringing out.
          </p>
          <div className="grid grid-cols-12 gap-1.5 items-end h-20">
            {NOTE_NAMES.map((note, idx) => {
              const val = mic.chroma[idx] ?? 0;
              return (
                <div key={note} className="flex flex-col items-center gap-1 h-full justify-end">
                  <div className="w-full flex-1 flex items-end rounded bg-slate-950 overflow-hidden border border-slate-800/80">
                    <div
                      className="w-full bg-gradient-to-t from-cyan-500 to-emerald-400 transition-all duration-75"
                      style={{ height: `${Math.round(val * 100)}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] font-semibold text-slate-400">{note}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
