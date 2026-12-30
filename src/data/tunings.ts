export interface TuningString {
  stringNumber: 6 | 5 | 4 | 3 | 2 | 1;
  label: string;
  noteWithOctave: string;
  midi: number;
  freq: number;
}

export interface GuitarTuning {
  id: string;
  name: string;
  badge: string;
  description: string;
  strings: TuningString[]; // Ordered 6 (Low) -> 1 (High)
}

export const GUITAR_TUNINGS: GuitarTuning[] = [
  {
    id: 'standard',
    name: 'Standard (E A D G B e)',
    badge: 'Most Common',
    description: 'The universal tuning used for 90% of songs, lessons, and chords.',
    strings: [
      { stringNumber: 6, label: 'E', noteWithOctave: 'E2', midi: 40, freq: 82.41 },
      { stringNumber: 5, label: 'A', noteWithOctave: 'A2', midi: 45, freq: 110.0 },
      { stringNumber: 4, label: 'D', noteWithOctave: 'D3', midi: 50, freq: 146.83 },
      { stringNumber: 3, label: 'G', noteWithOctave: 'G3', midi: 55, freq: 196.0 },
      { stringNumber: 2, label: 'B', noteWithOctave: 'B3', midi: 59, freq: 246.94 },
      { stringNumber: 1, label: 'e', noteWithOctave: 'E4', midi: 64, freq: 329.63 },
    ],
  },
  {
    id: 'drop-d',
    name: 'Drop D (D A D G B e)',
    badge: 'Rock & Metal',
    description: 'Drop only the 6th string down 2 semitones to D2 for massive 1-finger power chords.',
    strings: [
      { stringNumber: 6, label: 'D', noteWithOctave: 'D2', midi: 38, freq: 73.42 },
      { stringNumber: 5, label: 'A', noteWithOctave: 'A2', midi: 45, freq: 110.0 },
      { stringNumber: 4, label: 'D', noteWithOctave: 'D3', midi: 50, freq: 146.83 },
      { stringNumber: 3, label: 'G', noteWithOctave: 'G3', midi: 55, freq: 196.0 },
      { stringNumber: 2, label: 'B', noteWithOctave: 'B3', midi: 59, freq: 246.94 },
      { stringNumber: 1, label: 'e', noteWithOctave: 'E4', midi: 64, freq: 329.63 },
    ],
  },
  {
    id: 'half-step-down',
    name: 'Half-Step Down (Eb Ab Db Gb Bb eb)',
    badge: 'Hendrix / Guns N\' Roses',
    description: 'Every string tuned 1 semitone flat for a warmer, slightly looser string tension.',
    strings: [
      { stringNumber: 6, label: 'D#', noteWithOctave: 'D#2', midi: 39, freq: 77.78 },
      { stringNumber: 5, label: 'G#', noteWithOctave: 'G#2', midi: 44, freq: 103.83 },
      { stringNumber: 4, label: 'C#', noteWithOctave: 'C#3', midi: 49, freq: 138.59 },
      { stringNumber: 3, label: 'F#', noteWithOctave: 'F#3', midi: 54, freq: 185.0 },
      { stringNumber: 2, label: 'A#', noteWithOctave: 'A#3', midi: 58, freq: 233.08 },
      { stringNumber: 1, label: 'd#', noteWithOctave: 'D#4', midi: 63, freq: 311.13 },
    ],
  },
  {
    id: 'open-g',
    name: 'Open G (D G D G B D)',
    badge: 'Blues & Slide',
    description: 'Strumming all open strings plays a G Major chord—popularized by Keith Richards.',
    strings: [
      { stringNumber: 6, label: 'D', noteWithOctave: 'D2', midi: 38, freq: 73.42 },
      { stringNumber: 5, label: 'G', noteWithOctave: 'G2', midi: 43, freq: 98.0 },
      { stringNumber: 4, label: 'D', noteWithOctave: 'D3', midi: 50, freq: 146.83 },
      { stringNumber: 3, label: 'G', noteWithOctave: 'G3', midi: 55, freq: 196.0 },
      { stringNumber: 2, label: 'B', noteWithOctave: 'B3', midi: 59, freq: 246.94 },
      { stringNumber: 1, label: 'D', noteWithOctave: 'D4', midi: 62, freq: 293.66 },
    ],
  },
  {
    id: 'dadgad',
    name: 'DADGAD (D A D G A D)',
    badge: 'Celtic / Ambient',
    description: 'Dreamy suspended Dsus4 open tuning great for acoustic fingerstyle.',
    strings: [
      { stringNumber: 6, label: 'D', noteWithOctave: 'D2', midi: 38, freq: 73.42 },
      { stringNumber: 5, label: 'A', noteWithOctave: 'A2', midi: 45, freq: 110.0 },
      { stringNumber: 4, label: 'D', noteWithOctave: 'D3', midi: 50, freq: 146.83 },
      { stringNumber: 3, label: 'G', noteWithOctave: 'G3', midi: 55, freq: 196.0 },
      { stringNumber: 2, label: 'A', noteWithOctave: 'A3', midi: 57, freq: 220.0 },
      { stringNumber: 1, label: 'D', noteWithOctave: 'D4', midi: 62, freq: 293.66 },
    ],
  },
];
