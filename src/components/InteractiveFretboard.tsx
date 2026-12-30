import React, { useState } from 'react';
import { Volume2, Sparkles } from 'lucide-react';
import { ChordDefinition } from '../data/chords';
import {
  GUITAR_STRINGS_HIGH_TO_LOW,
  NoteName,
  ScaleDefinition,
  getIntervalLabel,
  getNoteAtFret,
  getScaleNotes,
} from '../data/musicTheory';
import { playGuitarMidi } from '../audio/guitarSynth';
import { FINGER_COLORS, FingerColorLegend } from './FingerColors';

interface InteractiveFretboardProps {
  activeChord?: ChordDefinition | null;
  activeScale?: { root: NoteName; scale: ScaleDefinition } | null;
  liveDetectedNoteWithOctave?: string | null;
  liveDetectedNotes?: NoteName[];
  numFrets?: number;
  showIntervals?: boolean;
  targetNoteWithOctave?: string | null;
}

const INLAY_FRETS = [3, 5, 7, 9, 12, 15, 17, 19, 21];

export const InteractiveFretboard: React.FC<InteractiveFretboardProps> = ({
  activeChord = null,
  activeScale = null,
  liveDetectedNoteWithOctave = null,
  liveDetectedNotes = [],
  numFrets = 15,
  showIntervals = false,
  targetNoteWithOctave = null,
}) => {
  const [lastClicked, setLastClicked] = useState<{
    stringNumber: number;
    fret: number;
    noteWithOctave: string;
    freq: number;
    pulseKey: number;
  } | null>(null);

  const scaleNotes = activeScale ? getScaleNotes(activeScale.root, activeScale.scale) : null;
  const frets = Array.from({ length: numFrets + 1 }, (_, i) => i);

  const handleFretClick = (stringNumber: 1 | 2 | 3 | 4 | 5 | 6, fret: number) => {
    const info = getNoteAtFret(stringNumber, fret);
    playGuitarMidi(info.midi, 0, 1.5);
    setLastClicked({
      stringNumber,
      fret,
      noteWithOctave: info.noteWithOctave,
      freq: info.freq,
      pulseKey: Date.now(),
    });
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 shadow-xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm text-slate-300">
          <Volume2 className="h-4 w-4 text-amber-400" />
          <span>Click any dot or string to hear &amp; watch it vibrate</span>
          {lastClicked && (
            <span className="ml-2 animate-pop-bounce rounded-md bg-amber-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-amber-300 border border-amber-500/30">
              String {lastClicked.stringNumber} · Fret {lastClicked.fret} → {lastClicked.noteWithOctave}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400 inline-block" /> Target
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 inline-block" /> In Scale
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 inline-block animate-pulse" /> Mic Heard
          </span>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="min-w-[820px] select-none">
          {/* Fret Numbers Header */}
          <div className="mb-1.5 grid" style={{ gridTemplateColumns: `64px 48px repeat(${numFrets}, minmax(44px, 1fr))` }}>
            <div className="text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500">String</div>
            <div className="text-center text-[11px] font-bold text-amber-400/90">Open</div>
            {frets.slice(1).map((f) => (
              <div
                key={f}
                className={`text-center font-mono text-xs ${
                  INLAY_FRETS.includes(f) ? 'font-bold text-slate-200' : 'text-slate-500'
                }`}
              >
                {f}
              </div>
            ))}
          </div>

          {/* Fretboard Wood Surface */}
          <div className="relative rounded-xl border border-amber-950/60 bg-gradient-to-b from-[#2b1d16] via-[#241711] to-[#1e120d] py-2 shadow-inner">
            {GUITAR_STRINGS_HIGH_TO_LOW.map((strInfo) => {
              const chordArrayIdx = 6 - strInfo.stringNumber;
              const chordFret = activeChord ? activeChord.frets[chordArrayIdx] : null;
              const chordFinger = activeChord ? activeChord.fingers[chordArrayIdx] : 0;
              const isChordMuted = chordFret === -1;
              const isVibrating =
                lastClicked?.stringNumber === strInfo.stringNumber ||
                (liveDetectedNoteWithOctave !== null &&
                  Array.from({ length: numFrets + 1 }, (_, f) => getNoteAtFret(strInfo.stringNumber, f).noteWithOctave).includes(
                    liveDetectedNoteWithOctave
                  ) &&
                  false); // vibrate on click pulse!

              return (
                <div
                  key={strInfo.stringNumber}
                  className="relative grid items-center h-11"
                  style={{ gridTemplateColumns: `64px 48px repeat(${numFrets}, minmax(44px, 1fr))` }}
                >
                  {/* String Label */}
                  <div className="z-10 flex items-center justify-center gap-1 pr-1">
                    <span className="font-mono text-xs font-bold text-slate-300">{strInfo.noteWithOctave}</span>
                    {isChordMuted && (
                      <span className="rounded bg-rose-500/20 px-1 text-[10px] font-bold text-rose-400">X</span>
                    )}
                  </div>

                  {/* Animated vibrating metallic string line */}
                  <div
                    key={isVibrating ? lastClicked?.pulseKey : `idle-${strInfo.stringNumber}`}
                    className={`pointer-events-none absolute left-[64px] right-0 z-0 bg-gradient-to-r from-slate-300/85 via-slate-100/95 to-slate-400/80 shadow-sm ${
                      isVibrating ? 'animate-string-vibrate bg-emerald-300' : ''
                    }`}
                    style={{ height: `${strInfo.thicknessPx}px`, top: '50%', transform: 'translateY(-50%)' }}
                  />

                  {/* Frets 0..numFrets */}
                  {frets.map((fret) => {
                    const noteInfo = getNoteAtFret(strInfo.stringNumber, fret);
                    const isChordNote = chordFret !== null && chordFret === fret;
                    const isInScale = scaleNotes ? scaleNotes.includes(noteInfo.noteName) : false;
                    const isScaleRoot = activeScale ? activeScale.root === noteInfo.noteName : false;
                    const isTarget = targetNoteWithOctave === noteInfo.noteWithOctave;
                    const isLiveExact = liveDetectedNoteWithOctave === noteInfo.noteWithOctave;
                    const isLivePitchClass = liveDetectedNotes.includes(noteInfo.noteName);
                    const isClicked =
                      lastClicked?.stringNumber === strInfo.stringNumber && lastClicked?.fret === fret;

                    const label =
                      isChordNote && chordFinger > 0
                        ? String(chordFinger)
                        : showIntervals && activeScale
                        ? getIntervalLabel(activeScale.root, noteInfo.noteName)
                        : showIntervals && activeChord && isChordNote
                        ? getIntervalLabel(activeChord.rootNote, noteInfo.noteName)
                        : noteInfo.noteName;

                    const showBadge =
                      isChordNote ||
                      isInScale ||
                      isTarget ||
                      isLiveExact ||
                      isClicked ||
                      (!activeChord && !activeScale);

                    const fingerColor = chordFinger > 0 ? FINGER_COLORS[chordFinger] : null;

                    let badgeClass =
                      'bg-slate-800/85 text-slate-300 border border-slate-600/70 opacity-75 hover:opacity-100 hover:scale-110';

                    if (isLiveExact) {
                      badgeClass =
                        'bg-cyan-400 text-slate-950 font-black border-2 border-white shadow-[0_0_16px_rgba(34,211,238,0.95)] scale-115';
                    } else if (isChordNote && fingerColor) {
                      badgeClass = `${fingerColor.bg} ${fingerColor.text} font-black border-2 ${fingerColor.border} shadow-md scale-105`;
                    } else if (isChordNote) {
                      badgeClass =
                        'bg-emerald-400 text-slate-950 font-black border-2 border-emerald-200 shadow-md';
                    } else if (isTarget) {
                      badgeClass =
                        'bg-amber-400 text-slate-950 font-black border-2 border-amber-100 shadow-[0_0_14px_rgba(251,191,36,0.85)] animate-pulse scale-110';
                    } else if (isScaleRoot) {
                      badgeClass =
                        'bg-amber-500 text-slate-950 font-bold border border-amber-200 shadow-md';
                    } else if (isInScale) {
                      badgeClass =
                        'bg-emerald-500 text-slate-950 font-bold border border-emerald-200 shadow-md';
                    } else if (isLivePitchClass && !activeChord && !activeScale) {
                      badgeClass =
                        'bg-cyan-500/30 text-cyan-200 border border-cyan-400 font-semibold';
                    } else if (isClicked) {
                      badgeClass =
                        'bg-amber-400 text-slate-950 font-bold border-2 border-white scale-115';
                    }

                    return (
                      <button
                        key={fret}
                        type="button"
                        onClick={() => handleFretClick(strInfo.stringNumber, fret)}
                        title={`String ${strInfo.stringNumber} (${strInfo.name}) Fret ${fret}: ${noteInfo.noteWithOctave}`}
                        className={`relative z-10 flex h-full items-center justify-center transition-colors ${
                          fret === 0
                            ? 'border-r-[5px] border-r-amber-100/80 bg-slate-950/55'
                            : 'border-r border-r-slate-400/40 hover:bg-white/5'
                        }`}
                      >
                        {strInfo.stringNumber === 3 && INLAY_FRETS.includes(fret) && (
                          <span
                            className={`pointer-events-none absolute -bottom-1.5 h-2.5 w-2.5 rounded-full bg-amber-100/25 ${
                              fret === 12 ? '-translate-y-4' : ''
                            }`}
                          />
                        )}
                        {strInfo.stringNumber === 4 && fret === 12 && (
                          <span className="pointer-events-none absolute -top-1.5 h-2.5 w-2.5 rounded-full bg-amber-100/25" />
                        )}

                        {showBadge && (
                          <span
                            className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] transition-transform ${badgeClass}`}
                          >
                            {label}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {activeChord && <FingerColorLegend />}

      {activeScale && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
          <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
          <span className="font-semibold text-white">
            {activeScale.root} {activeScale.scale.name}
          </span>
          <span className="text-slate-400">({activeScale.scale.formula})</span>
          <span className="text-slate-500">·</span>
          <span className="font-mono text-emerald-300">
            Notes: {getScaleNotes(activeScale.root, activeScale.scale).join(' – ')}
          </span>
        </div>
      )}
    </div>
  );
};
