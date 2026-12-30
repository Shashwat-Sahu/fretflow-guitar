import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, MicOff, Volume2, CheckCircle2, AlertCircle, SkipForward, RotateCcw } from 'lucide-react';
import { useGuitarMic } from '../hooks/useGuitarMic';
import { evaluateChordMatch } from '../audio/pitchDetection';
import { getChordById } from '../data/chords';
import { playChordSound, playGuitarMidi } from '../audio/guitarSynth';
import { NOTE_NAMES, noteWithOctaveToMidi } from '../data/musicTheory';
import { LessonExercise, SequenceStep } from '../data/curriculum';
import { CelebrationBurst } from './FingerColors';

interface LiveMicCoachProps {
  exercise: LessonExercise;
  isCompleted: boolean;
  onComplete: () => void;
  /** Optional callback to highlight the current target on a parent fretboard */
  onTargetChange?: (target: { noteWithOctave?: string; chordId?: string }) => void;
  /** Optional callback to pass live detected notes up to parent fretboard */
  onLiveDetection?: (noteWithOctave: string | null, activeNotes: string[]) => void;
}

export const LiveMicCoach: React.FC<LiveMicCoachProps> = ({
  exercise,
  isCompleted,
  onComplete,
  onTargetChange,
  onLiveDetection,
}) => {
  const mic = useGuitarMic();
  const [stepIdx, setStepIdx] = useState(0);
  const [holdProgress, setHoldProgress] = useState(0); // 0..100
  const [justMatchedLabel, setJustMatchedLabel] = useState<string | null>(null);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const holdFramesRef = useRef(0);
  const cooldownRef = useRef(0);

  // Reset step when exercise changes
  useEffect(() => {
    setStepIdx(0);
    setHoldProgress(0);
    setJustMatchedLabel(null);
    holdFramesRef.current = 0;
    cooldownRef.current = 0;
  }, [exercise.id]);

  // Determine current target (either single-note, chord, or current step of sequence)
  const currentTarget: SequenceStep | null = useMemo(() => {
    if (exercise.type === 'single-note' && exercise.targetNote) {
      return { label: exercise.targetNote, type: 'note', value: exercise.targetNote };
    }
    if (exercise.type === 'chord' && exercise.targetChordId) {
      const c = getChordById(exercise.targetChordId);
      return { label: c ? c.shortName : exercise.targetChordId, type: 'chord', value: exercise.targetChordId };
    }
    if (exercise.type === 'sequence' && exercise.sequence && exercise.sequence[stepIdx]) {
      return exercise.sequence[stepIdx];
    }
    return null;
  }, [exercise, stepIdx]);

  // Notify parent of target changes for fretboard highlighting
  useEffect(() => {
    if (!onTargetChange || !currentTarget) return;
    if (currentTarget.type === 'note') {
      onTargetChange({ noteWithOctave: currentTarget.value });
    } else {
      onTargetChange({ chordId: currentTarget.value });
    }
  }, [currentTarget, onTargetChange]);

  // Notify parent of live mic notes
  useEffect(() => {
    onLiveDetection?.(mic.pitch?.noteWithOctave ?? null, mic.activeNotes);
  }, [mic.pitch, mic.activeNotes, onLiveDetection]);

  const targetChord = useMemo(() => {
    if (currentTarget?.type === 'chord') {
      return getChordById(currentTarget.value) ?? null;
    }
    return null;
  }, [currentTarget]);

  const chordMatch = useMemo(() => {
    if (!mic.isListening || !targetChord || mic.volume < 0.06) return null;
    return evaluateChordMatch(mic.chroma, targetChord);
  }, [mic.isListening, mic.chroma, mic.volume, targetChord]);

  // Evaluate match frame-by-frame
  useEffect(() => {
    if (!mic.isListening || !currentTarget || isCompleted) return;
    if (cooldownRef.current > 0) {
      cooldownRef.current--;
      return;
    }

    let isMatching = false;

    if (currentTarget.type === 'note' && mic.pitch) {
      const targetVal = currentTarget.value;
      const hasOctave = /\d$/.test(targetVal);
      if (hasOctave) {
        // Allow exact octave or ±12 semitones if user plays an octave off? Better: exact pitch class + within 12 semitones or exact noteWithOctave, with ±35 cents tolerance
        isMatching =
          mic.pitch.noteWithOctave === targetVal && Math.abs(mic.pitch.cents) <= 38;
      } else {
        isMatching = mic.pitch.noteName === targetVal && Math.abs(mic.pitch.cents) <= 38;
      }
    } else if (currentTarget.type === 'chord' && chordMatch) {
      isMatching = chordMatch.matched;
    }

    if (isMatching) {
      holdFramesRef.current += 1;
      const requiredFrames = currentTarget.type === 'note' ? 12 : 14; // ~220-260ms steady ring
      const pct = Math.min(100, Math.round((holdFramesRef.current / requiredFrames) * 100));
      setHoldProgress(pct);

      if (holdFramesRef.current >= requiredFrames) {
        holdFramesRef.current = 0;
        setHoldProgress(0);
        cooldownRef.current = 20; // brief pause before next step
        setJustMatchedLabel(currentTarget.label);
        setCelebrationKey((k) => k + 1);

        if (exercise.type === 'sequence' && exercise.sequence) {
          if (stepIdx + 1 < exercise.sequence.length) {
            setStepIdx((prev) => prev + 1);
          } else {
            onComplete();
          }
        } else {
          onComplete();
        }
      }
    } else {
      holdFramesRef.current = Math.max(0, holdFramesRef.current - 1);
      setHoldProgress(Math.round((holdFramesRef.current / 14) * 100));
    }
  }, [mic.isListening, mic.pitch, chordMatch, currentTarget, exercise, stepIdx, isCompleted, onComplete]);

  const handleHearTarget = () => {
    if (!currentTarget) return;
    if (currentTarget.type === 'note') {
      const midi = noteWithOctaveToMidi(currentTarget.value);
      playGuitarMidi(midi, 0, 1.5);
    } else if (targetChord) {
      playChordSound(targetChord, 'strum');
    }
  };

  const handleAdvanceManual = () => {
    if (exercise.type === 'sequence' && exercise.sequence && stepIdx + 1 < exercise.sequence.length) {
      setStepIdx((prev) => prev + 1);
    } else {
      onComplete();
    }
  };

  // Generate actionable coaching feedback
  const coachingFeedback = useMemo(() => {
    if (isCompleted) return { status: 'success', text: 'Exercise completed! Great playing.' };
    if (!mic.isListening) return { status: 'idle', text: 'Click "Start Mic Listener" and play your guitar.' };
    if (mic.volume < 0.05) return { status: 'quiet', text: 'Listening... Pluck or strum your guitar a bit louder.' };

    if (currentTarget?.type === 'note') {
      if (!mic.pitch) return { status: 'listening', text: 'Hearing sound—pluck one clean single string.' };
      if (mic.pitch.noteWithOctave === currentTarget.value) {
        if (Math.abs(mic.pitch.cents) <= 38) {
          return { status: 'matching', text: `Spot on! Hold ${mic.pitch.noteWithOctave}...` };
        }
        return {
          status: 'warn',
          text: `You're on ${mic.pitch.noteWithOctave}, but ${mic.pitch.cents > 0 ? 'sharp' : 'flat'} (${mic.pitch.cents > 0 ? '+' : ''}${mic.pitch.cents}¢).`,
        };
      }
      return {
        status: 'warn',
        text: `Hearing ${mic.pitch.noteWithOctave} — aim for ${currentTarget.value}.`,
      };
    }

    if (currentTarget?.type === 'chord' && chordMatch) {
      if (chordMatch.matched) {
        return { status: 'matching', text: `Sounds like ${currentTarget.label}! Let it ring...` };
      }
      if (chordMatch.missingNotes.length > 0) {
        return {
          status: 'warn',
          text: `Hearing [${chordMatch.activeNotes.join(', ') || '...'}]. Missing ${chordMatch.missingNotes.join(', ')} — check muted fingers.`,
        };
      }
      return {
        status: 'warn',
        text: `Hearing [${chordMatch.activeNotes.join(', ')}] — strum only the chord strings cleanly.`,
      };
    }

    return { status: 'listening', text: 'Listening to your guitar...' };
  }, [isCompleted, mic.isListening, mic.volume, mic.pitch, currentTarget, chordMatch]);

  return (
    <div className="relative rounded-2xl border border-slate-800 bg-slate-950/80 p-5 shadow-lg">
      <CelebrationBurst
        triggerKey={celebrationKey}
        message={justMatchedLabel ? `Awesome! Nailed ${justMatchedLabel}!` : 'Great Job!'}
      />
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
            Live Audio Coach
          </span>
          <h4 className="text-base font-bold text-white">{exercise.title}</h4>
          <p className="text-xs text-slate-400 mt-0.5">{exercise.instruction}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleHearTarget}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors"
          >
            <Volume2 className="h-4 w-4 text-amber-400" />
            Hear Target
          </button>

          <button
            type="button"
            onClick={mic.isListening ? mic.stopListening : mic.startListening}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              mic.isListening
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50 hover:bg-rose-500/30'
                : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
            }`}
          >
            {mic.isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            {mic.isListening ? 'Stop Mic' : 'Start Mic Listener'}
          </button>
        </div>
      </div>

      {mic.error && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{mic.error}</span>
        </div>
      )}

      {/* Sequence Progress Pills */}
      {exercise.type === 'sequence' && exercise.sequence && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {exercise.sequence.map((step, idx) => {
            const done = isCompleted || idx < stepIdx;
            const active = !isCompleted && idx === stepIdx;
            return (
              <div
                key={`${step.label}-${idx}`}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition-all ${
                  done
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : active
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                    : 'border-slate-800 bg-slate-900 text-slate-500'
                }`}
              >
                {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                <span>{step.label}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Target + Live Feedback Box */}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Current Target
          </div>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="text-2xl font-extrabold text-amber-400">
              {currentTarget?.label ?? 'Complete'}
            </span>
            {targetChord && (
              <span className="font-mono text-xs text-slate-400">
                Notes: {targetChord.notes.join(' · ')}
              </span>
            )}
          </div>
          <p className="mt-2 text-xs text-slate-400">
            <span className="font-semibold text-slate-300">Tip:</span> {exercise.hint}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                What Your Guitar Sounds Like
              </span>
              {/* Animated 5-bar live audio wave */}
              <div className="flex items-end gap-1 h-4">
                {[0.55, 0.9, 1.0, 0.75, 0.45].map((mult, i) => (
                  <span
                    key={i}
                    className={`w-1 rounded-full transition-all duration-75 ${
                      mic.volume > 0.04 ? 'bg-emerald-400' : 'bg-slate-700'
                    }`}
                    style={{
                      height: `${Math.max(20, Math.min(100, Math.round(mic.volume * mult * 115)))}%`,
                    }}
                  />
                ))}
              </div>
            </div>

            <p
              className={`mt-2 text-sm font-semibold ${
                coachingFeedback.status === 'success' || coachingFeedback.status === 'matching'
                  ? 'text-emerald-300'
                  : coachingFeedback.status === 'warn'
                  ? 'text-amber-300'
                  : 'text-slate-300'
              }`}
            >
              {coachingFeedback.text}
            </p>

            {justMatchedLabel && !isCompleted && (
              <p className="mt-1 text-xs font-semibold text-emerald-400">
                ✓ Nice! Locked in {justMatchedLabel}
              </p>
            )}
          </div>

          {/* Hold Stability Progress */}
          <div className="mt-3">
            <div className="mb-1 flex justify-between text-[10px] text-slate-400">
              <span>Match Stability</span>
              <span>{isCompleted ? '100%' : `${holdProgress}%`}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full transition-all duration-75 ${
                  isCompleted ? 'bg-emerald-400' : 'bg-cyan-400'
                }`}
                style={{ width: `${isCompleted ? 100 : holdProgress}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Live Chromagram Visualizer when listening for chords */}
      {mic.isListening && currentTarget?.type === 'chord' && (
        <div className="mt-3 rounded-xl border border-slate-800/80 bg-slate-900/50 p-3">
          <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Live Pitch Spectrum (Target notes highlighted in amber)
          </div>
          <div className="grid grid-cols-12 gap-1.5 items-end h-14">
            {NOTE_NAMES.map((note, idx) => {
              const val = mic.chroma[idx] ?? 0;
              const isTargetNote = targetChord?.notes.includes(note) ?? false;
              return (
                <div key={note} className="flex flex-col items-center gap-1 h-full justify-end">
                  <div className="w-full flex-1 flex items-end bg-slate-800/60 rounded-sm overflow-hidden">
                    <div
                      className={`w-full transition-all duration-75 ${
                        isTargetNote ? 'bg-amber-400' : 'bg-cyan-400/70'
                      }`}
                      style={{ height: `${Math.round(val * 100)}%` }}
                    />
                  </div>
                  <span
                    className={`font-mono text-[10px] ${
                      isTargetNote ? 'font-bold text-amber-300' : 'text-slate-500'
                    }`}
                  >
                    {note}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer manual controls */}
      <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-800/60 text-xs">
        <button
          type="button"
          onClick={() => {
            setStepIdx(0);
            holdFramesRef.current = 0;
            setHoldProgress(0);
            setJustMatchedLabel(null);
          }}
          className="flex items-center gap-1 text-slate-400 hover:text-slate-200 transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Step
        </button>

        {!isCompleted && (
          <button
            type="button"
            onClick={handleAdvanceManual}
            className="flex items-center gap-1 text-slate-400 hover:text-amber-300 transition-colors"
          >
            <span>Skip / Mark Done</span>
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
