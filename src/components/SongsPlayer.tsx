import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Square,
  Mic,
  MicOff,
  RotateCcw,
  CheckCircle2,
  ArrowDown,
  ArrowUp,
  Music,
  Gauge,
} from 'lucide-react';
import { SONGS, SongDefinition } from '../data/songs';
import { getChordById } from '../data/chords';
import { ChordDiagramCard } from './ChordDiagramCard';
import { useGuitarMic } from '../hooks/useGuitarMic';
import { evaluateChordMatch } from '../audio/pitchDetection';
import { playChordSound, playMetronomeClick } from '../audio/guitarSynth';
import { CelebrationBurst } from './FingerColors';

interface SongsPlayerProps {
  initialSongId?: string | null;
}

export const SongsPlayer: React.FC<SongsPlayerProps> = ({ initialSongId = null }) => {
  const [selectedSongId, setSelectedSongId] = useState<string>(initialSongId ?? SONGS[0].id);
  const [levelFilter, setLevelFilter] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');
  const [isPlaying, setIsPlaying] = useState(false);
  const [tempoScale, setTempoScale] = useState(100); // 60% to 110%
  const [currentBarIdx, setCurrentBarIdx] = useState(0);
  const [currentBeatInBar, setCurrentBeatInBar] = useState(1);
  const [matchedBars, setMatchedBars] = useState<number[]>([]);
  const [playBackingChords, setPlayBackingChords] = useState(true);
  const [celebrationKey, setCelebrationKey] = useState(0);

  const mic = useGuitarMic();

  useEffect(() => {
    if (initialSongId) {
      setSelectedSongId(initialSongId);
      setIsPlaying(false);
      setCurrentBarIdx(0);
      setCurrentBeatInBar(1);
      setMatchedBars([]);
    }
  }, [initialSongId]);

  const song: SongDefinition = useMemo(
    () => SONGS.find((s) => s.id === selectedSongId) ?? SONGS[0],
    [selectedSongId]
  );

  const filteredSongs = useMemo(
    () => (levelFilter === 'all' ? SONGS : SONGS.filter((s) => s.level === levelFilter)),
    [levelFilter]
  );

  const effectiveBpm = Math.round((song.bpm * tempoScale) / 100);
  const activeBar = song.bars[currentBarIdx] ?? song.bars[0];
  const activeChord = getChordById(activeBar.chordId) ?? null;

  // Refs for clean interval stepping
  const barIdxRef = useRef(0);
  const beatRef = useRef(1);

  const handleSelectSong = (s: SongDefinition) => {
    setSelectedSongId(s.id);
    setIsPlaying(false);
    setCurrentBarIdx(0);
    setCurrentBeatInBar(1);
    setMatchedBars([]);
    barIdxRef.current = 0;
    beatRef.current = 1;
  };

  // Playback loop
  useEffect(() => {
    if (!isPlaying) return;

    const beatMs = (60 / effectiveBpm) * 1000;

    // Trigger first beat immediately
    const triggerBeat = (bIdx: number, beat: number) => {
      playMetronomeClick(beat === 1);
      if (beat === 1 && playBackingChords) {
        const c = getChordById(song.bars[bIdx].chordId);
        if (c) playChordSound(c, 'strum');
      }
    };

    triggerBeat(barIdxRef.current, beatRef.current);

    const timer = window.setInterval(() => {
      const bar = song.bars[barIdxRef.current];
      if (beatRef.current < bar.beats) {
        beatRef.current += 1;
      } else {
        beatRef.current = 1;
        barIdxRef.current = (barIdxRef.current + 1) % song.bars.length;
        if (barIdxRef.current === 0) {
          setMatchedBars([]);
        }
      }
      setCurrentBarIdx(barIdxRef.current);
      setCurrentBeatInBar(beatRef.current);
      triggerBeat(barIdxRef.current, beatRef.current);
    }, beatMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, effectiveBpm, song, playBackingChords]);

  // Live mic verification for the active bar's chord
  const liveMatch = useMemo(() => {
    if (!mic.isListening || !activeChord || mic.volume < 0.05) return null;
    return evaluateChordMatch(mic.chroma, activeChord);
  }, [mic.isListening, mic.chroma, mic.volume, activeChord]);

  useEffect(() => {
    if (liveMatch?.matched) {
      setMatchedBars((prev) => {
        if (prev.includes(currentBarIdx)) return prev;
        setCelebrationKey((k) => k + 1);
        return [...prev, currentBarIdx];
      });
    }
  }, [liveMatch, currentBarIdx]);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left 4 cols: Song Library */}
      <div className="lg:col-span-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Play-Along Songs
          </h2>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as typeof levelFilter)}
            className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-300"
          >
            <option value="all">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>

        <div className="space-y-2">
          {filteredSongs.map((s) => {
            const selected = s.id === song.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectSong(s)}
                className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                  selected
                    ? 'border-amber-400/80 bg-slate-900 shadow-md'
                    : 'border-slate-800/80 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-900/70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-white">{s.title}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{s.style}</div>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      s.level === 'beginner'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : s.level === 'intermediate'
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'bg-purple-500/15 text-purple-300'
                    }`}
                  >
                    {s.level}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {s.chordsUsed.map((cid) => (
                    <span
                      key={cid}
                      className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-300"
                    >
                      {cid}
                    </span>
                  ))}
                  <span className="ml-auto font-mono text-[10px] text-slate-500">{s.bpm} BPM</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right 8 cols: Interactive Play-Along Stage */}
      <div className="lg:col-span-8 space-y-5">
        <div className="relative rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl">
          <CelebrationBurst triggerKey={celebrationKey} message={`Nice ${activeBar.chordId}!`} />
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Music className="h-4 w-4 text-amber-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  {song.style}
                </span>
              </div>
              <h2 className="mt-1 text-2xl font-extrabold text-white">{song.title}</h2>
              <p className="mt-1 text-xs text-slate-400">{song.description}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={mic.isListening ? mic.stopListening : mic.startListening}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  mic.isListening
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50'
                    : 'bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700'
                }`}
              >
                {mic.isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5 text-emerald-400" />}
                {mic.isListening ? 'Mic On' : 'Listen to My Guitar'}
              </button>

              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className={`flex items-center gap-2 rounded-xl px-5 py-2 text-xs font-bold transition-all ${
                  isPlaying
                    ? 'bg-rose-500 text-white hover:bg-rose-400'
                    : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20'
                }`}
              >
                {isPlaying ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {isPlaying ? 'Stop' : 'Play Along'}
              </button>
            </div>
          </div>

          {/* Tempo & Backing Controls */}
          <div className="mt-5 flex flex-wrap items-center gap-5 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3">
            <div className="flex items-center gap-2.5 flex-1 min-w-[220px]">
              <Gauge className="h-4 w-4 text-amber-400 shrink-0" />
              <span className="text-xs font-semibold text-slate-300">Speed: {tempoScale}%</span>
              <input
                type="range"
                min={50}
                max={115}
                step={5}
                value={tempoScale}
                onChange={(e) => setTempoScale(Number(e.target.value))}
                className="flex-1 accent-amber-400 cursor-pointer"
              />
              <span className="font-mono text-xs text-amber-300 font-bold">{effectiveBpm} BPM</span>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={playBackingChords}
                onChange={(e) => setPlayBackingChords(e.target.checked)}
                className="accent-emerald-400 h-4 w-4 rounded"
              />
              Play Chord Guide
            </label>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setCurrentBarIdx(0);
                setCurrentBeatInBar(1);
                setMatchedBars([]);
                barIdxRef.current = 0;
                beatRef.current = 1;
              }}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>

          {/* Strumming Pattern Visualizer + Animated Pick */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-950/50 px-4 py-3">
            <div className="flex items-center gap-3">
              {/* Animated Strumming Pick */}
              <div
                key={`${currentBarIdx}-${currentBeatInBar}`}
                className={`flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15 text-amber-300 ${
                  isPlaying
                    ? song.strumPattern[(currentBeatInBar - 1) % song.strumPattern.length] === 'U'
                      ? 'animate-pick-up'
                      : 'animate-pick-down'
                    : ''
                }`}
                title="Strumming hand motion"
              >
                {song.strumPattern[(currentBeatInBar - 1) % song.strumPattern.length] === 'U' ? (
                  <ArrowUp className="h-5 w-5" />
                ) : (
                  <ArrowDown className="h-5 w-5" />
                )}
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Strumming Pattern ({song.timeSignature})
                </div>
                <div className="text-xs text-slate-300 mt-0.5">{song.strumLabel}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {song.strumPattern.map((stroke, i) => {
                const isActiveStroke =
                  isPlaying && i === (currentBeatInBar - 1) % song.strumPattern.length;
                return (
                  <div
                    key={i}
                    className={`flex h-9 w-8 flex-col items-center justify-center rounded-lg border font-mono text-xs font-bold transition-transform ${
                      isActiveStroke ? 'scale-115 ring-2 ring-white/70 ' : ''
                    }${
                      stroke === 'D'
                        ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                        : stroke === 'U'
                        ? 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                        : 'border-slate-800 bg-slate-900 text-slate-600'
                    }`}
                  >
                    {stroke === 'D' ? (
                      <ArrowDown className="h-3.5 w-3.5" />
                    ) : stroke === 'U' ? (
                      <ArrowUp className="h-3.5 w-3.5" />
                    ) : (
                      '·'
                    )}
                    <span className="text-[9px] leading-none mt-0.5">{stroke}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Yousician-Style Chord Timeline */}
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
              <span>Chord Timeline (Click any bar to jump)</span>
              {mic.isListening && (
                <span className={liveMatch?.matched ? 'font-bold text-emerald-400' : 'text-slate-400'}>
                  {liveMatch?.matched
                    ? `✓ Nailed ${activeBar.chordId}!`
                    : `Hearing: ${mic.activeNotes.join(', ') || '...'}`}
                </span>
              )}
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-4">
              {song.bars.map((bar, idx) => {
                const isActive = idx === currentBarIdx;
                const isMatched = matchedBars.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      barIdxRef.current = idx;
                      beatRef.current = 1;
                      setCurrentBarIdx(idx);
                      setCurrentBeatInBar(1);
                    }}
                    className={`relative rounded-xl border p-3 text-left transition-all ${
                      isActive
                        ? 'border-amber-400 bg-amber-500/15 shadow-[0_0_20px_rgba(245,158,11,0.18)] scale-[1.02]'
                        : isMatched
                        ? 'border-emerald-500/50 bg-emerald-500/10'
                        : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xl font-black text-white">{bar.chordId}</span>
                      {isMatched && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                    </div>
                    {bar.lyricCue && (
                      <p className="mt-1 truncate text-[11px] text-slate-400">{bar.lyricCue}</p>
                    )}
                    {/* Beat dots inside active bar */}
                    <div className="mt-2.5 flex gap-1.5">
                      {Array.from({ length: bar.beats }, (_, b) => b + 1).map((b) => (
                        <span
                          key={b}
                          className={`h-1.5 flex-1 rounded-full transition-all ${
                            isActive && currentBeatInBar === b
                              ? 'bg-amber-400'
                              : isActive && currentBeatInBar > b
                              ? 'bg-amber-400/40'
                              : 'bg-slate-800'
                          }`}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Active Chord Diagram + Coach Tip */}
        {activeChord && (
          <div className="grid gap-5 md:grid-cols-12 items-start">
            <div className="md:col-span-5">
              <ChordDiagramCard chord={activeChord} isSelected compact />
            </div>
            <div className="md:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Current Chord: {activeChord.name}
              </div>
              <p className="text-sm text-slate-200">{activeChord.tip}</p>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-400">
                <span className="font-semibold text-slate-200">Song Tip:</span> {song.coachTip}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
