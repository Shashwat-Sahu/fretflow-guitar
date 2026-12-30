import React, { useCallback, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  BookOpen,
  Lightbulb,
  Trophy,
  Play,
  ArrowLeft,
  Music,
  Guitar,
  Sliders,
} from 'lucide-react';
import { CURRICULUM, Lesson } from '../data/curriculum';
import { SONGS } from '../data/songs';
import { DifficultyLevel, getChordById } from '../data/chords';
import { NoteName } from '../data/musicTheory';
import { InteractiveFretboard } from './InteractiveFretboard';
import { ChordDiagramCard } from './ChordDiagramCard';
import { LiveMicCoach } from './LiveMicCoach';

interface GuidedCurriculumProps {
  completedExerciseIds: string[];
  onCompleteExercise: (exerciseId: string, lesson: Lesson) => void;
  onOpenSong: (songId: string) => void;
  onOpenTuner: () => void;
}

const LEVELS: { id: DifficultyLevel; title: string; subtitle: string; color: string }[] = [
  { id: 'beginner', title: 'Level 1 · Beginner', subtitle: 'Tuning, Open Chords & First Songs', color: 'emerald' },
  { id: 'intermediate', title: 'Level 2 · Intermediate', subtitle: 'Barre Chords, Pentatonics & Blues', color: 'amber' },
  { id: 'advanced', title: 'Level 3 · Advanced', subtitle: 'CAGED, Jazz Voicings, Modes & Bends', color: 'purple' },
];

type PathwayNode =
  | { kind: 'lesson'; lesson: Lesson }
  | { kind: 'song'; songId: string; title: string; subtitle: string };

/** Interleaves lessons and song milestones into a Yousician-style progression path */
function buildPathwayForLevel(level: DifficultyLevel): PathwayNode[] {
  const lessons = CURRICULUM.filter((l) => l.level === level).sort((a, b) => a.order - b.order);
  const nodes: PathwayNode[] = [];

  for (const lesson of lessons) {
    nodes.push({ kind: 'lesson', lesson });

    if (lesson.id === 'beg-3') {
      const s = SONGS.find((x) => x.id === 'song-2chord-groove');
      if (s) nodes.push({ kind: 'song', songId: s.id, title: s.title, subtitle: 'Play-Along Song · Em & Dsus2' });
    } else if (lesson.id === 'beg-5') {
      const s = SONGS.find((x) => x.id === 'song-stand-by-me');
      if (s) nodes.push({ kind: 'song', songId: s.id, title: s.title, subtitle: 'Play-Along Song · G, Em, C, D' });
    } else if (lesson.id === 'int-1') {
      const s = SONGS.find((x) => x.id === 'song-power-anthem');
      if (s) nodes.push({ kind: 'song', songId: s.id, title: s.title, subtitle: 'Play-Along Song · Power Chords' });
    } else if (lesson.id === 'int-2') {
      const s = SONGS.find((x) => x.id === 'song-rising-sun');
      if (s) nodes.push({ kind: 'song', songId: s.id, title: s.title, subtitle: 'Play-Along Song · Barre Chord Challenge' });
    } else if (lesson.id === 'int-3') {
      const s = SONGS.find((x) => x.id === 'song-12bar-blues');
      if (s) nodes.push({ kind: 'song', songId: s.id, title: s.title, subtitle: 'Play-Along Song · 12-Bar Blues' });
    } else if (lesson.id === 'adv-2') {
      const s = SONGS.find((x) => x.id === 'song-jazz-cafe');
      if (s) nodes.push({ kind: 'song', songId: s.id, title: s.title, subtitle: 'Play-Along Song · Jazz ii–V–I' });
    }
  }
  return nodes;
}

export const GuidedCurriculum: React.FC<GuidedCurriculumProps> = ({
  completedExerciseIds,
  onCompleteExercise,
  onOpenSong,
  onOpenTuner,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel>('beginner');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeExerciseIdx, setActiveExerciseIdx] = useState(0);
  const [fretboardTarget, setFretboardTarget] = useState<{ noteWithOctave?: string; chordId?: string }>({});
  const [liveNote, setLiveNote] = useState<string | null>(null);
  const [liveNotes, setLiveNotes] = useState<NoteName[]>([]);

  const isLessonComplete = useCallback(
    (lesson: Lesson) => lesson.exercises.every((ex) => completedExerciseIds.includes(ex.id)),
    [completedExerciseIds]
  );

  const nextUpLesson = useMemo(
    () => CURRICULUM.find((l) => !isLessonComplete(l)) ?? CURRICULUM[0],
    [isLessonComplete]
  );

  const pathwayNodes = useMemo(() => buildPathwayForLevel(selectedLevel), [selectedLevel]);

  const activeLesson = useMemo(
    () => (activeLessonId ? CURRICULUM.find((l) => l.id === activeLessonId) ?? null : null),
    [activeLessonId]
  );

  const handleOpenLesson = (lesson: Lesson) => {
    setSelectedLevel(lesson.level);
    setActiveLessonId(lesson.id);
    setActiveExerciseIdx(0);
    setFretboardTarget({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTargetChange = useCallback((target: { noteWithOctave?: string; chordId?: string }) => {
    setFretboardTarget(target);
  }, []);

  const handleLiveDetection = useCallback((noteWithOctave: string | null, activeNotes: string[]) => {
    setLiveNote(noteWithOctave);
    setLiveNotes(activeNotes as NoteName[]);
  }, []);

  if (activeLesson) {
    const activeExercise = activeLesson.exercises[activeExerciseIdx] ?? activeLesson.exercises[0];
    const targetChord = fretboardTarget.chordId ? getChordById(fretboardTarget.chordId) ?? null : null;

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveLessonId(null)}
            className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Learning Pathway
          </button>

          <div className="flex items-center gap-2">
            {activeLesson.id === 'beg-1' && (
              <button
                type="button"
                onClick={onOpenTuner}
                className="flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
              >
                <Sliders className="h-3.5 w-3.5" />
                Open Visual Headstock Tuner
              </button>
            )}
            <span className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 font-mono text-xs font-bold text-amber-300">
              +{activeLesson.xp} XP
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-300 border border-amber-500/30">
              {activeLesson.level} · Step {activeLesson.order}
            </span>
            {isLessonComplete(activeLesson) && (
              <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300 border border-emerald-500/30">
                <CheckCircle2 className="h-3 w-3" /> Completed
              </span>
            )}
          </div>
          <h2 className="mt-2 text-2xl font-extrabold text-white">{activeLesson.title}</h2>
          <p className="mt-1 text-sm text-slate-400">{activeLesson.subtitle}</p>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-400">
                <BookOpen className="h-3.5 w-3.5" /> Key Concepts
              </div>
              <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
                {activeLesson.theory.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-sky-400">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
                <Lightbulb className="h-3.5 w-3.5" /> Finger &amp; Posture Tips
              </div>
              <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
                {activeLesson.techniqueTips.map((tip, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-amber-400">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {activeLesson.exercises.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {activeLesson.exercises.map((ex, idx) => {
              const done = completedExerciseIds.includes(ex.id);
              const selected = idx === activeExerciseIdx;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setActiveExerciseIdx(idx)}
                  className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all ${
                    selected
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : done
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {done && <CheckCircle2 className="h-3.5 w-3.5" />}
                  <span>
                    Part {idx + 1}: {ex.title}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className={`grid gap-5 ${targetChord ? 'xl:grid-cols-12' : ''}`}>
          <div className={targetChord ? 'xl:col-span-8' : ''}>
            <LiveMicCoach
              exercise={activeExercise}
              isCompleted={completedExerciseIds.includes(activeExercise.id)}
              onComplete={() => onCompleteExercise(activeExercise.id, activeLesson)}
              onTargetChange={handleTargetChange}
              onLiveDetection={handleLiveDetection}
            />
          </div>
          {targetChord && (
            <div className="xl:col-span-4">
              <ChordDiagramCard chord={targetChord} isSelected compact />
            </div>
          )}
        </div>

        <InteractiveFretboard
          activeChord={targetChord}
          targetNoteWithOctave={fretboardTarget.noteWithOctave ?? null}
          liveDetectedNoteWithOctave={liveNote}
          liveDetectedNotes={liveNotes}
          numFrets={12}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Continue Your Journey Hero */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/40 p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300 border border-emerald-500/30">
              Your Next Step · {nextUpLesson.level}
            </span>
            <h2 className="text-2xl font-extrabold text-white">{nextUpLesson.title}</h2>
            <p className="text-sm text-slate-300">{nextUpLesson.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenTuner}
              className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-xs font-bold text-slate-200 hover:bg-slate-700 transition-colors"
            >
              <Sliders className="h-4 w-4 text-amber-400" />
              Tune Guitar First
            </button>
            <button
              type="button"
              onClick={() => handleOpenLesson(nextUpLesson)}
              className="flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 transition-all"
            >
              <Play className="h-4 w-4 fill-slate-950" />
              Start Lesson
            </button>
          </div>
        </div>
      </div>

      {/* Level Track Tabs */}
      <div className="grid gap-3 md:grid-cols-3">
        {LEVELS.map((lvl) => {
          const lvlLessons = CURRICULUM.filter((l) => l.level === lvl.id);
          const doneCount = lvlLessons.filter(isLessonComplete).length;
          const pct = Math.round((doneCount / lvlLessons.length) * 100);
          const isActive = selectedLevel === lvl.id;

          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => setSelectedLevel(lvl.id)}
              className={`rounded-2xl border p-4 text-left transition-all ${
                isActive
                  ? 'border-amber-400/80 bg-slate-900 shadow-lg'
                  : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-white">{lvl.title}</span>
                <span className="font-mono text-xs font-bold text-amber-400">
                  {doneCount}/{lvlLessons.length}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">{lvl.subtitle}</p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Connected Milestone Pathway */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="relative mx-auto max-w-3xl space-y-4">
          <div className="pointer-events-none absolute left-6 top-6 bottom-6 w-0.5 bg-slate-800" />

          {pathwayNodes.map((node, idx) => {
            if (node.kind === 'song') {
              return (
                <div key={`song-${node.songId}-${idx}`} className="relative flex items-center gap-4 pl-1">
                  <div className="z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-amber-400 bg-amber-500/20 text-amber-300 shadow-[0_0_14px_rgba(245,158,11,0.25)]">
                    <Music className="h-4 w-4" />
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenSong(node.songId)}
                    className="flex flex-1 flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-left hover:border-amber-400 hover:bg-amber-500/10 transition-all"
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                        Song Milestone
                      </span>
                      <div className="text-base font-bold text-white">{node.title}</div>
                      <div className="text-xs text-slate-400">{node.subtitle}</div>
                    </div>
                    <span className="rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-extrabold text-slate-950">
                      Play Song
                    </span>
                  </button>
                </div>
              );
            }

            const { lesson } = node;
            const done = isLessonComplete(lesson);
            const isNext = nextUpLesson.id === lesson.id;

            return (
              <div key={lesson.id} className="relative flex items-center gap-4 pl-1">
                <div
                  className={`z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 font-mono text-sm font-black transition-all ${
                    done
                      ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                      : isNext
                      ? 'border-emerald-400 bg-slate-900 text-emerald-300 shadow-[0_0_16px_rgba(52,211,153,0.45)]'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  {done ? <CheckCircle2 className="h-5 w-5" /> : lesson.order}
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenLesson(lesson)}
                  className={`flex flex-1 flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all ${
                    isNext
                      ? 'border-emerald-400/70 bg-slate-900 shadow-lg'
                      : done
                      ? 'border-emerald-500/30 bg-slate-900/70 hover:border-emerald-400/60'
                      : 'border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-white">{lesson.title}</span>
                      {isNext && (
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                          UP NEXT
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">{lesson.subtitle}</p>
                    <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {lesson.durationMin} min
                      </span>
                      <span className="flex items-center gap-1 text-amber-400">
                        <Trophy className="h-3 w-3" /> +{lesson.xp} XP
                      </span>
                      <span className="flex items-center gap-1">
                        <Guitar className="h-3 w-3" /> {lesson.exercises.length} exercise{lesson.exercises.length > 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`rounded-xl px-4 py-2 text-xs font-bold ${
                      done
                        ? 'bg-slate-800 text-emerald-300'
                        : isNext
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-800 text-slate-200'
                    }`}
                  >
                    {done ? 'Review' : 'Practice'}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
