import React from 'react';
import { Play, Music2, Mic } from 'lucide-react';
import { ChordDefinition } from '../data/chords';
import { GUITAR_STRINGS_LOW_TO_HIGH } from '../data/musicTheory';
import { playChordSound, playGuitarMidi } from '../audio/guitarSynth';
import { FINGER_COLORS } from './FingerColors';

interface ChordDiagramCardProps {
  chord: ChordDefinition;
  isSelected?: boolean;
  onSelect?: (chord: ChordDefinition) => void;
  onPractice?: (chord: ChordDefinition) => void;
  compact?: boolean;
}

export const ChordDiagramCard: React.FC<ChordDiagramCardProps> = ({
  chord,
  isSelected = false,
  onSelect,
  onPractice,
  compact = false,
}) => {
  const nonZeroFrets = chord.frets.filter((f) => f > 0);
  const minFret = nonZeroFrets.length > 0 ? Math.min(...nonZeroFrets) : 1;
  const maxFret = nonZeroFrets.length > 0 ? Math.max(...nonZeroFrets) : 4;
  const startFret = maxFret <= 4 ? 1 : minFret;
  const visibleFrets = 4;

  const width = 156;
  const height = 164;
  const leftPad = 26;
  const topPad = 28;
  const stringGap = 21;
  const fretGap = 26;

  return (
    <div
      onClick={() => onSelect?.(chord)}
      className={`group flex flex-col justify-between rounded-2xl border p-4 transition-all ${
        onSelect ? 'cursor-pointer' : ''
      } ${
        isSelected
          ? 'border-amber-400/80 bg-slate-900 shadow-[0_0_24px_rgba(245,158,11,0.15)]'
          : 'border-slate-800 bg-slate-900/70 hover:border-slate-700 hover:bg-slate-900'
      }`}
    >
      <div>
        <div className="mb-2 flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white">{chord.shortName}</h3>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                  chord.difficulty === 'beginner'
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : chord.difficulty === 'intermediate'
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                }`}
              >
                {chord.difficulty}
              </span>
            </div>
            <p className="text-xs text-slate-400">{chord.name}</p>
          </div>
          <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-slate-300">
            {chord.notes.join(' · ')}
          </span>
        </div>

        {/* Interactive SVG Chord Diagram */}
        <div className="my-2 flex flex-col items-center rounded-xl bg-slate-950/70 py-2 border border-slate-800/80">
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
            {startFret > 1 && (
              <text
                x={leftPad - 10}
                y={topPad + fretGap * 0.65}
                textAnchor="end"
                className="fill-amber-400 font-mono text-[11px] font-bold"
              >
                {startFret}fr
              </text>
            )}

            <line
              x1={leftPad}
              y1={topPad}
              x2={leftPad + stringGap * 5}
              y2={topPad}
              stroke={startFret === 1 ? '#e2e8f0' : '#475569'}
              strokeWidth={startFret === 1 ? 4 : 1.5}
            />

            {Array.from({ length: visibleFrets }, (_, i) => i + 1).map((f) => (
              <line
                key={f}
                x1={leftPad}
                y1={topPad + f * fretGap}
                x2={leftPad + stringGap * 5}
                y2={topPad + f * fretGap}
                stroke="#334155"
                strokeWidth={1.5}
              />
            ))}

            {Array.from({ length: 6 }, (_, idx) => {
              const x = leftPad + idx * stringGap;
              const strokeW = 2.3 - idx * 0.25;
              return (
                <line
                  key={idx}
                  x1={x}
                  y1={topPad}
                  x2={x}
                  y2={topPad + visibleFrets * fretGap}
                  stroke="#94a3b8"
                  strokeWidth={strokeW}
                />
              );
            })}

            {chord.barre &&
              (() => {
                const relFret = chord.barre.fret - startFret + 1;
                if (relFret < 1 || relFret > visibleFrets) return null;
                const fromIdx = 6 - chord.barre.fromString;
                const toIdx = 6 - chord.barre.toString;
                const x1 = leftPad + fromIdx * stringGap;
                const x2 = leftPad + toIdx * stringGap;
                const y = topPad + (relFret - 0.5) * fretGap;
                return (
                  <rect
                    x={Math.min(x1, x2) - 8}
                    y={y - 8}
                    width={Math.abs(x2 - x1) + 16}
                    height={16}
                    rx={8}
                    fill="#38bdf8"
                    opacity={0.85}
                  />
                );
              })()}

            {chord.frets.map((fret, idx) => {
              const x = leftPad + idx * stringGap;
              const finger = chord.fingers[idx];
              const strInfo = GUITAR_STRINGS_LOW_TO_HIGH[idx];
              const handleStringPluck = (e: React.MouseEvent) => {
                e.stopPropagation();
                if (fret >= 0) {
                  playGuitarMidi(strInfo.openMidi + fret, 0, 1.5);
                }
              };

              if (fret === -1) {
                return (
                  <text
                    key={idx}
                    x={x}
                    y={topPad - 10}
                    textAnchor="middle"
                    className="fill-rose-400 font-mono text-[11px] font-bold"
                  >
                    X
                  </text>
                );
              }
              if (fret === 0) {
                return (
                  <circle
                    key={idx}
                    cx={x}
                    cy={topPad - 13}
                    r={5}
                    fill="transparent"
                    stroke="#34d399"
                    strokeWidth={2}
                    className="cursor-pointer hover:stroke-white"
                    onClick={handleStringPluck}
                  />
                );
              }
              const relFret = fret - startFret + 1;
              if (relFret < 1 || relFret > visibleFrets) return null;
              const y = topPad + (relFret - 0.5) * fretGap;
              const dotFill = FINGER_COLORS[finger]?.svgFill ?? '#fbbf24';

              return (
                <g key={idx} onClick={handleStringPluck} className="cursor-pointer">
                  <circle cx={x} cy={y} r={9} fill={dotFill} stroke="#0f172a" strokeWidth={1.5} />
                  {finger > 0 && (
                    <text
                      x={x}
                      y={y + 3.5}
                      textAnchor="middle"
                      className="fill-slate-950 font-mono text-[10px] font-black"
                    >
                      {finger}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          <span className="text-[10px] text-slate-500">Tap any colored dot or O to hear that string</span>
        </div>

        {!compact && (
          <p className="mt-2 text-xs leading-relaxed text-slate-300">{chord.description}</p>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            playChordSound(chord, 'strum');
          }}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors"
        >
          <Play className="h-3.5 w-3.5 text-amber-400" />
          Strum
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            playChordSound(chord, 'arpeggio');
          }}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors"
        >
          <Music2 className="h-3.5 w-3.5 text-emerald-400" />
          Pick 1-by-1
        </button>
        {onPractice && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPractice(chord);
            }}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors"
          >
            <Mic className="h-3.5 w-3.5" />
            Test With My Guitar
          </button>
        )}
      </div>
    </div>
  );
};
