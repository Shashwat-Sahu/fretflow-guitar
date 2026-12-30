export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
export type NoteName = (typeof NOTE_NAMES)[number];

export interface GuitarStringInfo {
  /** 1 = High E (thinnest), 6 = Low E (thickest) */
  stringNumber: 1 | 2 | 3 | 4 | 5 | 6;
  name: string;
  noteWithOctave: string;
  openMidi: number;
  openFreq: number;
  gaugeLabel: string;
  thicknessPx: number;
}

/** Ordered from String 6 (Low E) to String 1 (High E) for chord diagrams & array indexing */
export const GUITAR_STRINGS_LOW_TO_HIGH: GuitarStringInfo[] = [
  { stringNumber: 6, name: 'E', noteWithOctave: 'E2', openMidi: 40, openFreq: 82.41, gaugeLabel: '.046"', thicknessPx: 3.8 },
  { stringNumber: 5, name: 'A', noteWithOctave: 'A2', openMidi: 45, openFreq: 110.0, gaugeLabel: '.036"', thicknessPx: 3.2 },
  { stringNumber: 4, name: 'D', noteWithOctave: 'D3', openMidi: 50, openFreq: 146.83, gaugeLabel: '.026"', thicknessPx: 2.6 },
  { stringNumber: 3, name: 'G', noteWithOctave: 'G3', openMidi: 55, openFreq: 196.0, gaugeLabel: '.017"', thicknessPx: 2.1 },
  { stringNumber: 2, name: 'B', noteWithOctave: 'B3', openMidi: 59, openFreq: 246.94, gaugeLabel: '.013"', thicknessPx: 1.6 },
  { stringNumber: 1, name: 'e', noteWithOctave: 'E4', openMidi: 64, openFreq: 329.63, gaugeLabel: '.010"', thicknessPx: 1.2 },
];

/** Ordered from String 1 (High E, top row on horizontal fretboard) to String 6 (Low E, bottom row) */
export const GUITAR_STRINGS_HIGH_TO_LOW: GuitarStringInfo[] = [...GUITAR_STRINGS_LOW_TO_HIGH].reverse();

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function midiToNoteName(midi: number): NoteName {
  return NOTE_NAMES[((midi % 12) + 12) % 12];
}

export function midiToNoteWithOctave(midi: number): string {
  const note = midiToNoteName(midi);
  const octave = Math.floor(midi / 12) - 1;
  return `${note}${octave}`;
}

export function noteWithOctaveToMidi(noteStr: string): number {
  const match = /^([A-G]#?)(-?\d+)$/.exec(noteStr.trim());
  if (!match) return 60;
  const [, note, octStr] = match;
  const idx = NOTE_NAMES.indexOf(note as NoteName);
  const octave = parseInt(octStr, 10);
  return (octave + 1) * 12 + idx;
}

export interface DetectedPitchInfo {
  freq: number;
  midi: number;
  noteName: NoteName;
  octave: number;
  noteWithOctave: string;
  cents: number;
}

export function freqToNoteInfo(freq: number): DetectedPitchInfo {
  const midiFloat = 69 + 12 * Math.log2(freq / 440);
  const midi = Math.round(midiFloat);
  const cents = Math.round((midiFloat - midi) * 100);
  const noteName = midiToNoteName(midi);
  const octave = Math.floor(midi / 12) - 1;
  return {
    freq,
    midi,
    noteName,
    octave,
    noteWithOctave: `${noteName}${octave}`,
    cents,
  };
}

export function getNoteAtFret(stringNumber: 1 | 2 | 3 | 4 | 5 | 6, fret: number) {
  const strInfo = GUITAR_STRINGS_LOW_TO_HIGH.find((s) => s.stringNumber === stringNumber)!;
  const midi = strInfo.openMidi + fret;
  return {
    midi,
    freq: midiToFreq(midi),
    noteName: midiToNoteName(midi),
    noteWithOctave: midiToNoteWithOctave(midi),
  };
}

export const INTERVAL_LABELS = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7'] as const;

export function getIntervalLabel(root: NoteName, note: NoteName): string {
  const rootIdx = NOTE_NAMES.indexOf(root);
  const noteIdx = NOTE_NAMES.indexOf(note);
  const semitones = (noteIdx - rootIdx + 12) % 12;
  return INTERVAL_LABELS[semitones];
}

export interface ScaleDefinition {
  id: string;
  name: string;
  intervals: number[];
  formula: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  description: string;
}

export const SCALES: ScaleDefinition[] = [
  {
    id: 'minor-pentatonic',
    name: 'Minor Pentatonic',
    intervals: [0, 3, 5, 7, 10],
    formula: '1 - b3 - 4 - 5 - b7',
    level: 'beginner',
    description: 'The #1 scale for rock, blues, and pop soloing. Only 5 notes—almost impossible to hit a bad note.',
  },
  {
    id: 'major-pentatonic',
    name: 'Major Pentatonic',
    intervals: [0, 2, 4, 7, 9],
    formula: '1 - 2 - 3 - 5 - 6',
    level: 'beginner',
    description: 'Bright, uplifting 5-note scale used in country, pop, and classic rock melodies.',
  },
  {
    id: 'major',
    name: 'Major Scale (Ionian)',
    intervals: [0, 2, 4, 5, 7, 9, 11],
    formula: '1 - 2 - 3 - 4 - 5 - 6 - 7',
    level: 'intermediate',
    description: 'The foundation of Western music theory. All chords and modes are derived from this 7-note scale.',
  },
  {
    id: 'natural-minor',
    name: 'Natural Minor (Aeolian)',
    intervals: [0, 2, 3, 5, 7, 8, 10],
    formula: '1 - 2 - b3 - 4 - 5 - b6 - b7',
    level: 'intermediate',
    description: 'Emotional, dramatic 7-note minor scale essential for ballads, metal, and modern pop.',
  },
  {
    id: 'blues',
    name: 'Blues Scale',
    intervals: [0, 3, 5, 6, 7, 10],
    formula: '1 - b3 - 4 - b5 - 5 - b7',
    level: 'intermediate',
    description: 'Minor pentatonic plus the gritty b5 "blue note" for expressive phrasing and bends.',
  },
  {
    id: 'dorian',
    name: 'Dorian Mode',
    intervals: [0, 2, 3, 5, 7, 9, 10],
    formula: '1 - 2 - b3 - 4 - 5 - 6 - b7',
    level: 'advanced',
    description: 'Minor scale with a raised natural 6th—signature sound of Santana, funk, and jazz-fusion.',
  },
  {
    id: 'mixolydian',
    name: 'Mixolydian Mode',
    intervals: [0, 2, 4, 5, 7, 9, 10],
    formula: '1 - 2 - 3 - 4 - 5 - 6 - b7',
    level: 'advanced',
    description: 'Major scale with a flat 7th—ideal over dominant 7th chords in blues-rock and jam bands.',
  },
  {
    id: 'harmonic-minor',
    name: 'Harmonic Minor',
    intervals: [0, 2, 3, 5, 7, 8, 11],
    formula: '1 - 2 - b3 - 4 - 5 - b6 - 7',
    level: 'advanced',
    description: 'Exotic, neoclassical minor sound with a dramatic raised 7th leading tone.',
  },
];

export function getScaleNotes(root: NoteName, scale: ScaleDefinition): NoteName[] {
  const rootIdx = NOTE_NAMES.indexOf(root);
  return scale.intervals.map((semi) => NOTE_NAMES[(rootIdx + semi) % 12]);
}
