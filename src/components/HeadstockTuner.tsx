import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, MicOff, Volume2, Play, Square, CheckCircle2, ArrowUp, ArrowDown } from 'lucide-react';
import { useGuitarMic } from '../hooks/useGuitarMic';
import { GUITAR_TUNINGS, TuningString } from '../data/tunings';
import { playGuitarMidi, playMetronomeClick } from '../audio/guitarSynth';

export const HeadstockTuner: React.FC = () => {
  const mic = useGuitarMic();
  const [selectedTuningId, setSelectedTuningId] = useState('standard');
  const [selectedStringNum, setSelectedStringNum] = useState<number | null>(null);
  const [tunedStrings, setTunedStrings] = useState<number[]>([]);

  // Metronome state
  const [bpm, setBpm] = useState(90);
  const [beatsPerBar, setBeatsPerBar] = useState(4);
  const [isMetronomeRunning, setIsMetronomeRunning] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(0);
  const beatRef = useRef(0);

  const activeTuning = useMemo(
    () => GUITAR_TUNINGS.find((t) => t.id === selectedTuningId) ?? GUITAR_TUNINGS[0],
    [selectedTuningId]
  );

  // Auto-detect closest string in active tuning when mic is listening
  const closestString: TuningString | null = useMemo(() => {
    if (!mic.pitch) return null;
    if (selectedStringNum !== null) {
      return activeTuning.strings.find((s) => s.stringNumber === selectedStringNum) ?? null;
    }
    let best: TuningString = activeTuning.strings[0];
    let bestDist = Infinity;
    for (const s of activeTuning.strings) {
      const dist = Math.abs(mic.pitch.freq - s.freq);
      if (dist < bestDist) {
        bestDist = dist;
        best = s;
      }
    }
    return best;
  }, [mic.pitch, activeTuning, selectedStringNum]);

  // Cents relative to closest target string
  const centsDiff = useMemo(() => {
    if (!mic.pitch || !closestString) return null;
    return Math.round(1200 * Math.log2(mic.pitch.freq / closestString.freq));
  }, [mic.pitch, closestString]);

  const isInTune = centsDiff !== null && Math.abs(centsDiff) <= 8;

  // Mark string as tuned when held in tune briefly
  useEffect(() => {
    if (isInTune && closestString) {
      setTunedStrings((prev) =>
        prev.includes(closestString.stringNumber) ? prev : [...prev, closestString.stringNumber]
      );
    }
  }, [isInTune, closestString]);

  // Reset tuned checkmarks when switching tuning
  useEffect(() => {
    setTunedStrings([]);
    setSelectedStringNum(null);
  }, [selectedTuningId]);

  useEffect(() => {
    if (!isMetronomeRunning) {
      setCurrentBeat(0);
      beatRef.current = 0;
      return;
    }
    const intervalMs = (60 / bpm) * 1000;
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

  const needlePercent =
    centsDiff !== null ? Math.max(4, Math.min(96, 50 + (centsDiff / 50) * 46)) : 50;

  // Left side pegs: 4 (D), 5 (A), 6 (E) top-to-bottom; Right side pegs: 3 (G), 2 (B), 1 (e) top-to-bottom
  const leftPegs = [4, 5, 6].map((n) => activeTuning.strings.find((s) => s.stringNumber === n)!);
  const rightPegs = [3, 2, 1].map((n) => activeTuning.strings.find((s) => s.stringNumber === n)!);

  const renderPegButton = (s: TuningString, side: 'left' | 'right') => {
    const isTarget = closestString?.stringNumber === s.stringNumber;
    const isDone = tunedStrings.includes(s.stringNumber);
    const isPinned = selectedStringNum === s.stringNumber;

    return (
      <button
        key={s.stringNumber}
        type="button"
        onClick={() => {
          setSelectedStringNum((prev) => (prev === s.stringNumber ? null : s.stringNumber));
          playGuitarMidi(s.midi, 0, 2.0);
        }}
        className={`group flex items-center gap-2.5 rounded-xl border px-3 py-2.5 transition-all ${
          side === 'left' ? 'flex-row-reverse text-right' : 'flex-row text-left'
        } ${
          isTarget && isInTune
            ? 'border-emerald-400 bg-emerald-500/20 shadow-[0_0_18px_rgba(52,211,153,0.3)]'
            : isTarget
            ? 'border-amber-400 bg-amber-500/15'
            : isDone
            ? 'border-emerald-500/40 bg-emerald-500/10'
            : isPinned
            ? 'border-sky-400 bg-sky-500/15'
            : 'border-slate-700/80 bg-slate-900/90 hover:border-slate-500'
        }`}
      >
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-sm font-black transition-colors ${
            isTarget && isInTune
              ? 'bg-emerald-400 text-slate-950'
              : isTarget
              ? 'bg-amber-400 text-slate-950'
              : isDone
              ? 'bg-emerald-500/25 text-emerald-300'
              : 'bg-slate-800 text-white group-hover:bg-slate-700'
          }`}
        >
          {s.label}
        </div>
        <div className="min-w-[54px]">
          <div className="flex items-center gap-1 justify-between">
            <span className="font-mono text-xs font-bold text-white">{s.noteWithOctave}</span>
            {isDone && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
          </div>
          <div className="text-[10px] text-slate-400">String {s.stringNumber}</div>
        </div>
      </button>
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left 7 cols: Visual Guitar Headstock Tuner */}
      <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white">Guitar Tuner</h2>
            <p className="text-xs text-slate-400">
              Click any peg to hear it, or pluck your string with the mic on.
            </p>
          </div>
          <button
            type="button"
            onClick={mic.isListening ? mic.stopListening : mic.startListening}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
              mic.isListening
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50 hover:bg-rose-500/30'
                : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20'
            }`}
          >
            {mic.isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            {mic.isListening ? 'Stop Tuner' : 'Start Mic Tuner'}
          </button>
        </div>

        {/* Tuning Preset Selector */}
        <div className="mt-4 flex flex-wrap gap-2">
          {GUITAR_TUNINGS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTuningId(t.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                t.id === selectedTuningId
                  ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.name.split(' (')[0]}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-400">
          <span className="font-semibold text-slate-300">{activeTuning.name}:</span>{' '}
          {activeTuning.description}
        </p>

        {/* Live Guidance Meter */}
        <div className="mt-5 rounded-2xl border border-slate-800 bg-slate-950 p-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Target String
              </span>
              <div className="font-mono text-2xl font-black text-white">
                {closestString ? `${closestString.noteWithOctave} (Str ${closestString.stringNumber})` : '--'}
              </div>
            </div>

            <div className="text-right">
              {mic.pitch && centsDiff !== null ? (
                isInTune ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 border border-emerald-500/40">
                    <CheckCircle2 className="h-4 w-4" /> IN TUNE!
                  </span>
                ) : centsDiff < 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300 border border-amber-500/40">
                    <ArrowUp className="h-3.5 w-3.5" /> Too Low — Tighten Peg
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-300 border border-rose-500/40">
                    <ArrowDown className="h-3.5 w-3.5" /> Too High — Loosen Peg
                  </span>
                )
              ) : (
                <span className="text-xs text-slate-500">
                  {mic.isListening ? 'Pluck one open string...' : 'Mic is off'}
                </span>
              )}
            </div>
          </div>

          <div className="mt-4 relative h-3.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div className="absolute left-1/2 top-0 bottom-0 w-1 -translate-x-1/2 bg-emerald-400/70 z-10" />
            {mic.pitch && centsDiff !== null && (
              <div
                className={`absolute top-0.5 bottom-0.5 w-3.5 -translate-x-1/2 rounded-full transition-all duration-75 ${
                  isInTune ? 'bg-emerald-400 shadow-[0_0_12px_#34d399]' : 'bg-amber-400'
                }`}
                style={{ left: `${needlePercent}%` }}
              />
            )}
          </div>
          <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-500">
            <span>Flat (-50¢)</span>
            <span>{mic.pitch ? `${mic.pitch.freq.toFixed(1)} Hz` : '0¢'}</span>
            <span>Sharp (+50¢)</span>
          </div>
        </div>

        {/* Visual Guitar Headstock (3+3 Peg Layout) */}
        <div className="mt-5 flex items-center justify-center gap-4 rounded-2xl border border-slate-800/80 bg-slate-950/60 p-5">
          <div className="flex flex-col gap-3">{leftPegs.map((s) => renderPegButton(s, 'left'))}</div>

          {/* Wooden Headstock Silhouette */}
          <div className="relative flex h-56 w-28 flex-col items-center justify-between rounded-t-2xl border-2 border-amber-950/80 bg-gradient-to-b from-[#2f1e15] to-[#1e120c] py-5 shadow-inner">
            <span className="font-mono text-[10px] font-bold tracking-widest text-amber-200/40 uppercase">
              FretFlow
            </span>
            <div className="flex flex-col gap-1.5 w-full px-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-0.5 w-full bg-slate-400/30 rounded-full" />
              ))}
            </div>
            <div className="h-2.5 w-full bg-amber-100/80" title="Guitar Nut" />
          </div>

          <div className="flex flex-col gap-3">{rightPegs.map((s) => renderPegButton(s, 'right'))}</div>
        </div>
      </div>

      {/* Right 5 cols: Metronome & Quick Reference */}
      <div className="lg:col-span-5 space-y-6">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Metronome</h2>
              <p className="text-xs text-slate-400">Lock in your strumming tempo</p>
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

          <div className="mt-5 flex items-center justify-between">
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

          <div className="mt-5 flex items-center justify-center gap-3">
            {Array.from({ length: beatsPerBar }, (_, i) => i + 1).map((b) => {
              const active = currentBeat === b;
              return (
                <div
                  key={b}
                  className={`flex h-11 w-11 items-center justify-center rounded-full font-mono text-sm font-bold transition-all ${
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

        {/* Beginner Tuning Tip Box */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Volume2 className="h-4 w-4 text-amber-400" />
            <span>How to Tune Without Breaking a String</span>
          </div>
          <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
            <li>• Always pluck one open string at a time and let it ring for 2 seconds.</li>
            <li>• Turn the tuning peg slowly in small quarter-turns while watching the meter.</li>
            <li>• If a string is sharp (too high), loosen it slightly below the target note and tune UP into pitch—this keeps the string from slipping.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
