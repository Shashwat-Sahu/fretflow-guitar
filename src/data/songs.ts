import { DifficultyLevel } from './chords';

export interface SongBar {
  chordId: string;
  beats: number;
  lyricCue?: string;
}

export interface SongDefinition {
  id: string;
  title: string;
  style: string;
  level: DifficultyLevel;
  bpm: number;
  timeSignature: '4/4' | '3/4' | '6/8';
  strumPattern: ('D' | 'U' | '-')[];
  strumLabel: string;
  chordsUsed: string[];
  description: string;
  coachTip: string;
  bars: SongBar[];
}

export const SONGS: SongDefinition[] = [
  {
    id: 'song-2chord-groove',
    title: 'Desert Highway (2-Chord Groove)',
    style: 'Folk Rock · Beginner First Song',
    level: 'beginner',
    bpm: 88,
    timeSignature: '4/4',
    strumPattern: ['D', '-', 'D', 'U', '-', 'U', 'D', 'U'],
    strumLabel: 'Down · Down-Up · Up-Down-Up',
    chordsUsed: ['Em', 'Dsus2'],
    description: 'Your very first full song! Alternates smoothly between Em and Dsus2 with an easy, hypnotic rhythm.',
    coachTip: 'Keep your strumming hand moving steadily down-up even on the "-" rests.',
    bars: [
      { chordId: 'Em', beats: 4, lyricCue: 'Verse — Bar 1' },
      { chordId: 'Dsus2', beats: 4, lyricCue: 'Verse — Bar 2' },
      { chordId: 'Em', beats: 4, lyricCue: 'Verse — Bar 3' },
      { chordId: 'Dsus2', beats: 4, lyricCue: 'Verse — Bar 4' },
    ],
  },
  {
    id: 'song-stand-by-me',
    title: 'Classic 50s Soul (Stand By Me Groove)',
    style: 'Soul / Pop · Campfire Essential',
    level: 'beginner',
    bpm: 96,
    timeSignature: '4/4',
    strumPattern: ['D', '-', 'D', 'U', '-', 'U', 'D', 'U'],
    strumLabel: 'Down · Down-Up · Up-Down-Up',
    chordsUsed: ['G', 'Em', 'C', 'D'],
    description: 'The timeless I – vi – IV – V progression used in hundreds of classic and modern hits.',
    coachTip: 'Use your index finger on A-string fret 2 as a pivot between G and Em.',
    bars: [
      { chordId: 'G', beats: 4, lyricCue: 'When the night has come...' },
      { chordId: 'G', beats: 4, lyricCue: '...and the land is dark' },
      { chordId: 'Em', beats: 4, lyricCue: 'And the moon is the only...' },
      { chordId: 'Em', beats: 4, lyricCue: '...light we will see' },
      { chordId: 'C', beats: 4, lyricCue: 'No I won\'t be afraid...' },
      { chordId: 'D', beats: 4, lyricCue: '...just as long as you stand' },
      { chordId: 'G', beats: 4, lyricCue: '...stand by me' },
      { chordId: 'G', beats: 4, lyricCue: 'Turnaround' },
    ],
  },
  {
    id: 'song-heavens-door',
    title: 'Acoustic Ballad (G – D – Am / C)',
    style: 'Classic Rock · Acoustic',
    level: 'beginner',
    bpm: 72,
    timeSignature: '4/4',
    strumPattern: ['D', '-', 'D', '-', 'D', 'U', 'D', 'U'],
    strumLabel: 'Down · Down · Down-Up-Down-Up',
    chordsUsed: ['G', 'D', 'Am', 'C'],
    description: 'Slow, spacious ballad perfect for practicing clean open chord transitions.',
    coachTip: 'Notice how the progression alternates endings: first Am, then C on the repeat!',
    bars: [
      { chordId: 'G', beats: 2, lyricCue: 'Mama take this badge...' },
      { chordId: 'D', beats: 2, lyricCue: '...off of me' },
      { chordId: 'Am', beats: 4, lyricCue: 'I can\'t use it anymore' },
      { chordId: 'G', beats: 2, lyricCue: 'It\'s getting dark...' },
      { chordId: 'D', beats: 2, lyricCue: '...too dark to see' },
      { chordId: 'C', beats: 4, lyricCue: 'Feel like I\'m knockin\'...' },
    ],
  },
  {
    id: 'song-power-anthem',
    title: 'Arena Rock Riff (Power Chords)',
    style: 'Hard Rock · Intermediate',
    level: 'intermediate',
    bpm: 112,
    timeSignature: '4/4',
    strumPattern: ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D'],
    strumLabel: 'Driving 8th-Note Downstrokes',
    chordsUsed: ['E5', 'G5', 'A5', 'C5'],
    description: 'Punchy movable power chord anthem—tighten up with light palm muting on the bridge.',
    coachTip: 'Slide your index finger along the 6th and 5th strings without lifting completely off the neck.',
    bars: [
      { chordId: 'E5', beats: 4, lyricCue: 'Intro Riff — E5' },
      { chordId: 'G5', beats: 4, lyricCue: 'Move up to Fret 3 (G5)' },
      { chordId: 'A5', beats: 4, lyricCue: 'Open A5 Punch' },
      { chordId: 'C5', beats: 2, lyricCue: 'Climb to C5' },
      { chordId: 'G5', beats: 2, lyricCue: 'Resolve G5' },
    ],
  },
  {
    id: 'song-rising-sun',
    title: 'Rising Sun Arpeggio (Am – C – D – F)',
    style: 'Folk Blues · Intermediate Barre',
    level: 'intermediate',
    bpm: 84,
    timeSignature: '6/8',
    strumPattern: ['D', '-', 'D', 'U', 'D', 'U'],
    strumLabel: '6/8 Sway: Low Bass → Arpeggio',
    chordsUsed: ['Am', 'C', 'D', 'F', 'E7'],
    description: 'Iconic 6/8 minor ballad that puts your F Major barre chord into a real musical context.',
    coachTip: 'Pick the bass note first on beat 1, then sweep down strings 3-2-1.',
    bars: [
      { chordId: 'Am', beats: 3, lyricCue: 'There is a house...' },
      { chordId: 'C', beats: 3, lyricCue: '...in New Orleans' },
      { chordId: 'D', beats: 3, lyricCue: 'They call the...' },
      { chordId: 'F', beats: 3, lyricCue: '...Rising Sun (Barre!)' },
      { chordId: 'Am', beats: 3, lyricCue: 'And it\'s been the ruin...' },
      { chordId: 'E7', beats: 3, lyricCue: '...of many a poor boy' },
    ],
  },
  {
    id: 'song-12bar-blues',
    title: '12-Bar Blues Shuffle in E',
    style: 'Chicago Blues · Intermediate',
    level: 'intermediate',
    bpm: 98,
    timeSignature: '4/4',
    strumPattern: ['D', '-', 'U', 'D', '-', 'U', 'D', '-'],
    strumLabel: 'Swung Blues Shuffle',
    chordsUsed: ['E7', 'A7', 'B7'],
    description: 'Every guitarist must know the 12-bar blues! Uses E7, A7, and B7.',
    coachTip: 'Keep the groove relaxed and bouncy; mute the strings slightly between beats.',
    bars: [
      { chordId: 'E7', beats: 4, lyricCue: 'Bar 1 (I)' },
      { chordId: 'A7', beats: 4, lyricCue: 'Bar 2 (Quick IV)' },
      { chordId: 'E7', beats: 4, lyricCue: 'Bar 3–4 (I)' },
      { chordId: 'A7', beats: 4, lyricCue: 'Bar 5–6 (IV)' },
      { chordId: 'E7', beats: 4, lyricCue: 'Bar 7–8 (I)' },
      { chordId: 'B7', beats: 2, lyricCue: 'Bar 9 (V)' },
      { chordId: 'A7', beats: 2, lyricCue: 'Bar 10 (IV)' },
      { chordId: 'E7', beats: 2, lyricCue: 'Bar 11 (I)' },
      { chordId: 'B7', beats: 2, lyricCue: 'Bar 12 (Turnaround V)' },
    ],
  },
  {
    id: 'song-jazz-cafe',
    title: 'Midnight Jazz Cafe (ii – V – I)',
    style: 'Jazz / Neo-Soul · Advanced',
    level: 'advanced',
    bpm: 86,
    timeSignature: '4/4',
    strumPattern: ['D', '-', 'U', '-', 'D', '-', 'U', '-'],
    strumLabel: 'Syncopated Jazz Comping',
    chordsUsed: ['Dm7', 'G13', 'Cmaj7', 'Am7'],
    description: 'Smooth jazz standard progression with lush 7th and 13th chord voicings.',
    coachTip: 'Pluck the chords lightly with your fingers instead of heavy strumming for warm jazz tone.',
    bars: [
      { chordId: 'Dm7', beats: 4, lyricCue: 'ii7 — Dm7 (5th fret)' },
      { chordId: 'G13', beats: 4, lyricCue: 'V13 — G13 (3rd fret)' },
      { chordId: 'Cmaj7', beats: 4, lyricCue: 'Imaj7 — Cmaj7' },
      { chordId: 'Am7', beats: 4, lyricCue: 'vi7 — Am7 Turnaround' },
    ],
  },
];
