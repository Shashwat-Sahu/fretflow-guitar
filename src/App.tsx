import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Guitar,
  Compass,
  Grid,
  Sliders,
  Trophy,
  Search,
  Mic,
  MicOff,
  Music,
} from 'lucide-react';
import { CHORDS, ChordCategory, ChordDefinition, DifficultyLevel } from './data/chords';
import { CURRICULUM, Lesson } from './data/curriculum';
import { NOTE_NAMES, NoteName, SCALES } from './data/musicTheory';
import { GuidedCurriculum } from './components/GuidedCurriculum';
import { InteractiveFretboard } from './components/InteractiveFretboard';
import { ChordDiagramCard } from './components/ChordDiagramCard';
import { HeadstockTuner } from './components/HeadstockTuner';
import { SongsPlayer } from './components/SongsPlayer';
import { LiveMicCoach } from './components/LiveMicCoach';
import { useGuitarMic } from './hooks/useGuitarMic';

type AppTab = 'pathway' | 'songs' | 'fretboard' | 'chords' | 'tuner';

const STORAGE_KEY = 'fretflow_progress_v1';

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('pathway');
  const [requestedSongId, setRequestedSongId] = useState<string | null>(null);
  const [completedExerciseIds, setCompletedExerciseIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedExerciseIds));
    } catch {
      // ignore storage errors
    }
  }, [completedExerciseIds]);

  const handleCompleteExercise = useCallback((exerciseId: string, _lesson: Lesson) => {
    setCompletedExerciseIds((prev) => (prev.includes(exerciseId) ? prev : [...prev, exerciseId]));
  }, []);

  const handleOpenSong = useCallback((songId: string) => {
    setRequestedSongId(songId);
    setActiveTab('songs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const totalXp = useMemo(() => {
    return CURRICULUM.reduce((acc, lesson) => {
      const done = lesson.exercises.every((ex) => completedExerciseIds.includes(ex.id));
      return done ? acc + lesson.xp : acc;
    }, 0);
  }, [completedExerciseIds]);

  // Fretboard Explorer state
  const [explorerRoot, setExplorerRoot] = useState<NoteName>('A');
  const [explorerScaleId, setExplorerScaleId] = useState<string>('minor-pentatonic');
  const [explorerShowScale, setExplorerShowScale] = useState<boolean>(true);
  const [explorerShowIntervals, setExplorerShowIntervals] = useState<boolean>(false);
  const explorerMic = useGuitarMic();

  const activeExplorerScale = useMemo(
    () => SCALES.find((s) => s.id === explorerScaleId) ?? SCALES[0],
    [explorerScaleId]
  );

  // Chord Library state
  const [chordSearch, setChordSearch] = useState('');
  const [chordCategory, setChordCategory] = useState<ChordCategory | 'All'>('All');
  const [chordDifficulty, setChordDifficulty] = useState<DifficultyLevel | 'all'>('all');
  const [selectedChord, setSelectedChord] = useState<ChordDefinition>(CHORDS[0]);
  const [practicingChord, setPracticingChord] = useState<ChordDefinition | null>(null);

  const filteredChords = useMemo(() => {
    return CHORDS.filter((c) => {
      if (chordCategory !== 'All' && c.category !== chordCategory) return false;
      if (chordDifficulty !== 'all' && c.difficulty !== chordDifficulty) return false;
      if (chordSearch.trim()) {
        const q = chordSearch.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.shortName.toLowerCase().includes(q) ||
          c.notes.some((n) => n.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [chordSearch, chordCategory, chordDifficulty]);

  const categories: (ChordCategory | 'All')[] = [
    'All',
    'Open',
    'Barre',
    'Power',
    '7th & Blues',
    'Sus & Add',
    'Jazz & Extended',
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Clean Studio Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/20">
              <Guitar className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-white">FretFlow</h1>
              <p className="text-[11px] text-slate-400">Interactive Guitar Learning Studio</p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/90 p-1">
            {[
              { id: 'pathway' as const, label: 'Pathway', icon: Compass },
              { id: 'songs' as const, label: 'Songs', icon: Music },
              { id: 'tuner' as const, label: 'Tuner', icon: Sliders },
              { id: 'chords' as const, label: 'Chords', icon: Guitar },
              { id: 'fretboard' as const, label: 'Fretboard', icon: Grid },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                    active
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5">
            <Trophy className="h-4 w-4 text-amber-400" />
            <span className="font-mono text-xs font-bold text-amber-300">{totalXp} XP</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === 'pathway' && (
          <GuidedCurriculum
            completedExerciseIds={completedExerciseIds}
            onCompleteExercise={handleCompleteExercise}
            onOpenSong={handleOpenSong}
            onOpenTuner={() => setActiveTab('tuner')}
          />
        )}

        {activeTab === 'songs' && <SongsPlayer initialSongId={requestedSongId} />}

        {activeTab === 'tuner' && <HeadstockTuner />}

        {activeTab === 'fretboard' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-white">6-String Fretboard &amp; Scale Explorer</h2>
                  <p className="text-xs text-slate-400">
                    Click any string and fret to hear the note, overlay scales, or play your guitar to see notes light up live.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={explorerMic.isListening ? explorerMic.stopListening : explorerMic.startListening}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                    explorerMic.isListening
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50'
                      : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                  }`}
                >
                  {explorerMic.isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  {explorerMic.isListening ? 'Stop Mic' : 'Light Up Notes With My Guitar'}
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-800 pt-4">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <input
                    type="checkbox"
                    checked={explorerShowScale}
                    onChange={(e) => setExplorerShowScale(e.target.checked)}
                    className="accent-amber-400 h-4 w-4 rounded"
                  />
                  Highlight Scale
                </label>

                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-400">Root:</span>
                  <select
                    value={explorerRoot}
                    onChange={(e) => setExplorerRoot(e.target.value as NoteName)}
                    disabled={!explorerShowScale}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-xs font-bold text-amber-300"
                  >
                    {NOTE_NAMES.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-400">Scale:</span>
                  <select
                    value={explorerScaleId}
                    onChange={(e) => setExplorerScaleId(e.target.value)}
                    disabled={!explorerShowScale}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    {SCALES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.level})
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 ml-auto">
                  <input
                    type="checkbox"
                    checked={explorerShowIntervals}
                    onChange={(e) => setExplorerShowIntervals(e.target.checked)}
                    className="accent-emerald-400 h-4 w-4 rounded"
                  />
                  Show Intervals (1, b3, 5...)
                </label>
              </div>

              {explorerShowScale && (
                <p className="mt-3 text-xs text-slate-400">{activeExplorerScale.description}</p>
              )}

              {explorerMic.isListening && (
                <div className="mt-3 flex items-center gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-2 text-xs">
                  <span className="font-semibold text-cyan-300">Live Mic:</span>
                  <span className="font-mono text-white">
                    {explorerMic.pitch
                      ? `${explorerMic.pitch.noteWithOctave} (${explorerMic.pitch.freq.toFixed(1)} Hz)`
                      : 'Pluck a note on your guitar...'}
                  </span>
                </div>
              )}
            </div>

            <InteractiveFretboard
              activeScale={explorerShowScale ? { root: explorerRoot, scale: activeExplorerScale } : null}
              showIntervals={explorerShowIntervals}
              liveDetectedNoteWithOctave={explorerMic.pitch?.noteWithOctave ?? null}
              liveDetectedNotes={explorerMic.activeNotes}
              numFrets={15}
            />
          </div>
        )}

        {activeTab === 'chords' && (
          <div className="space-y-6">
            {practicingChord && (
              <div className="rounded-2xl border border-amber-400/50 bg-slate-900 p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">
                    Practicing: <span className="text-amber-400">{practicingChord.name}</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setPracticingChord(null)}
                    className="rounded-lg border border-slate-700 px-3 py-1 text-xs font-semibold text-slate-300 hover:bg-slate-800"
                  >
                    Close Practice
                  </button>
                </div>
                <LiveMicCoach
                  exercise={{
                    id: `chord-lab-${practicingChord.id}`,
                    title: `Play ${practicingChord.name} (${practicingChord.shortName})`,
                    instruction: `Form ${practicingChord.shortName} and strum cleanly so all chord notes ring.`,
                    type: 'chord',
                    targetChordId: practicingChord.id,
                    hint: practicingChord.tip,
                  }}
                  isCompleted={false}
                  onComplete={() => {}}
                />
              </div>
            )}

            <InteractiveFretboard activeChord={selectedChord} numFrets={12} />

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={chordSearch}
                  onChange={(e) => setChordSearch(e.target.value)}
                  placeholder="Search chords by name or note (e.g. Am, F, G7, C#)..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setChordCategory(cat)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      chordCategory === cat
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <select
                value={chordDifficulty}
                onChange={(e) => setChordDifficulty(e.target.value as DifficultyLevel | 'all')}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200"
              >
                <option value="all">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredChords.map((chord) => (
                <ChordDiagramCard
                  key={chord.id}
                  chord={chord}
                  isSelected={selectedChord.id === chord.id}
                  onSelect={(c) => setSelectedChord(c)}
                  onPractice={(c) => {
                    setSelectedChord(c);
                    setPracticingChord(c);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
