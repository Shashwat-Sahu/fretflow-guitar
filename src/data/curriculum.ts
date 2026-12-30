import { DifficultyLevel } from './chords';

export type ExerciseType = 'single-note' | 'chord' | 'sequence';

export interface SequenceStep {
  label: string;
  type: 'note' | 'chord';
  /** e.g. 'E2', 'A2' for note, or 'Em', 'G' for chord */
  value: string;
}

export interface LessonExercise {
  id: string;
  title: string;
  instruction: string;
  type: ExerciseType;
  /** For 'single-note': e.g. 'E2' or 'A' (any octave if no digit) */
  targetNote?: string;
  /** For 'chord': chord id from CHORDS */
  targetChordId?: string;
  /** For 'sequence': ordered steps to play one after another */
  sequence?: SequenceStep[];
  hint: string;
}

export interface Lesson {
  id: string;
  level: DifficultyLevel;
  order: number;
  title: string;
  subtitle: string;
  durationMin: number;
  xp: number;
  theory: string[];
  techniqueTips: string[];
  exercises: LessonExercise[];
}

export const CURRICULUM: Lesson[] = [
  // ==================== BEGINNER TRACK ====================
  {
    id: 'beg-1',
    level: 'beginner',
    order: 1,
    title: 'Anatomy, Posture & Tuning All 6 Strings',
    subtitle: 'Get comfortable holding your guitar and tune E-A-D-G-B-e using the live mic.',
    durationMin: 10,
    xp: 100,
    theory: [
      'A standard 6-string guitar is tuned from thickest (6th) to thinnest (1st) string as: E2 – A2 – D3 – G3 – B3 – E4.',
      'Remember it with: "Eddie Ate Dynamite, Good Bye Eddie."',
      'String 6 is closest to your chin when holding the guitar normally; String 1 is closest to the floor.',
    ],
    techniqueTips: [
      'Sit upright with the guitar waist resting on your right thigh (for right-handed players).',
      'Keep your fretting thumb behind the neck—avoid wrapping it tightly over the top.',
      'Pluck one open string at a time cleanly and let it ring so the microphone hears a pure pitch.',
    ],
    exercises: [
      {
        id: 'beg-1-ex1',
        title: 'Tune & Pluck All 6 Open Strings',
        instruction: 'Pluck each open string from Low E (6th) to High E (1st) as prompted.',
        type: 'sequence',
        sequence: [
          { label: 'String 6 (E2)', type: 'note', value: 'E2' },
          { label: 'String 5 (A2)', type: 'note', value: 'A2' },
          { label: 'String 4 (D3)', type: 'note', value: 'D3' },
          { label: 'String 3 (G3)', type: 'note', value: 'G3' },
          { label: 'String 2 (B3)', type: 'note', value: 'B3' },
          { label: 'String 1 (E4)', type: 'note', value: 'E4' },
        ],
        hint: 'Pluck one string at a time and mute the others with your palm so pitches do not overlap.',
      },
    ],
  },
  {
    id: 'beg-2',
    level: 'beginner',
    order: 2,
    title: 'Clean Fretting & First Single Notes',
    subtitle: 'Learn how to press frets cleanly without buzz on the 1st & 6th strings.',
    durationMin: 12,
    xp: 120,
    theory: [
      'Each fret raises the pitch of a string by 1 semitone (half step).',
      'On the Low E (6th) string: Open = E2, Fret 1 = F2, Fret 3 = G2.',
      'On the High E (1st) string: Open = E4, Fret 1 = F4, Fret 3 = G4.',
    ],
    techniqueTips: [
      'Place your fingertip just behind the metal fret wire—not in the middle of the wooden space and not directly on top of the wire.',
      'Use the very tip of your finger, keeping your knuckles curved.',
      'Apply just enough pressure for a clear tone; pressing too hard bends the note sharp.',
    ],
    exercises: [
      {
        id: 'beg-2-ex1',
        title: 'Low E String Walk (E - F - G)',
        instruction: 'Play Open Low E, then Fret 1 (F2), then Fret 3 (G2).',
        type: 'sequence',
        sequence: [
          { label: 'Open E (E2)', type: 'note', value: 'E2' },
          { label: 'Fret 1 (F2)', type: 'note', value: 'F2' },
          { label: 'Fret 3 (G2)', type: 'note', value: 'G2' },
        ],
        hint: 'Use your Index finger for Fret 1 and Ring finger for Fret 3.',
      },
      {
        id: 'beg-2-ex2',
        title: 'High E String Walk (E - F - G)',
        instruction: 'Now do the same pattern on the thin 1st string: Open E4, F4, G4.',
        type: 'sequence',
        sequence: [
          { label: 'Open e (E4)', type: 'note', value: 'E4' },
          { label: 'Fret 1 (F4)', type: 'note', value: 'F4' },
          { label: 'Fret 3 (G4)', type: 'note', value: 'G4' },
        ],
        hint: 'Keep your finger arched so it does not touch the B string.',
      },
    ],
  },
  {
    id: 'beg-3',
    level: 'beginner',
    order: 3,
    title: 'Your First Two Chords: Em & Am',
    subtitle: 'Play your first full chords and hear how minor chords sound.',
    durationMin: 15,
    xp: 150,
    theory: [
      'A chord is 3 or more notes played together. Minor chords (Em, Am) have a moody, emotional sound built from Root, minor 3rd, and 5th.',
      'Em uses all 6 strings with only 2 fingers. Am shifts a similar shape down one string and skips the Low E string.',
    ],
    techniqueTips: [
      'For Em: Middle finger on A string fret 2, Ring finger on D string fret 2.',
      'Strum smoothly from your wrist, not a stiff elbow.',
      'Check each string one by one if a chord sounds muffled—adjust whichever finger is touching a neighbor string.',
    ],
    exercises: [
      {
        id: 'beg-3-ex1',
        title: 'Play E Minor (Em)',
        instruction: 'Form Em and strum all 6 strings cleanly.',
        type: 'chord',
        targetChordId: 'Em',
        hint: 'Ensure the open G, B, and High E strings ring freely without being touched by your ring finger.',
      },
      {
        id: 'beg-3-ex2',
        title: 'Play A Minor (Am)',
        instruction: 'Form Am and strum strings 5 down to 1 (skip Low E).',
        type: 'chord',
        targetChordId: 'Am',
        hint: 'Index finger on B string fret 1, Middle on D fret 2, Ring on G fret 2.',
      },
    ],
  },
  {
    id: 'beg-4',
    level: 'beginner',
    order: 4,
    title: 'The Campfire Trio: G, C & D Major',
    subtitle: 'Master the three most popular major chords in acoustic & pop music.',
    durationMin: 20,
    xp: 180,
    theory: [
      'Major chords sound bright and happy. G, C, and D are the I, IV, and V chords in the Key of G Major!',
      'With just G, C, D, and Em, you can play hundreds of famous songs.',
    ],
    techniqueTips: [
      'For C Major, angle your wrist slightly forward so your fingertips come straight down onto the fretboard.',
      'For D Major, strum only the top 4 strings (D, G, B, e).',
      'Practice lifting your fingers 1 cm off the strings and landing all fingers together at once.',
    ],
    exercises: [
      {
        id: 'beg-4-ex1',
        title: 'Play G Major',
        instruction: 'Form G Major and strum all 6 strings.',
        type: 'chord',
        targetChordId: 'G',
        hint: 'Ring finger on High E fret 3, Middle on Low E fret 3, Index on A fret 2.',
      },
      {
        id: 'beg-4-ex2',
        title: 'Play C Major',
        instruction: 'Form C Major and strum strings 5 down to 1.',
        type: 'chord',
        targetChordId: 'C',
        hint: 'Avoid hitting the Low E string; keep open G and High E ringing.',
      },
      {
        id: 'beg-4-ex3',
        title: 'Play D Major',
        instruction: 'Form D Major and strum the top 4 strings.',
        type: 'chord',
        targetChordId: 'D',
        hint: 'Start your strum at the open D (4th) string.',
      },
    ],
  },
  {
    id: 'beg-5',
    level: 'beginner',
    order: 5,
    title: 'First Chord Progression: G → Em → C → D',
    subtitle: 'Connect chords smoothly in a classic 4-chord progression.',
    durationMin: 15,
    xp: 200,
    theory: [
      'The I – vi – IV – V progression (G – Em – C – D) is one of the most iconic chord sequences in pop and rock.',
      'Smooth chord changes come from keeping your fretting hand relaxed and moving fingers together in the air.',
    ],
    techniqueTips: [
      'Notice the pivot finger! Between G and Em, your index finger stays near the 2nd fret of the A string.',
      'Between C and Am, your index (B1) and middle (D2) fingers do not even need to move!',
    ],
    exercises: [
      {
        id: 'beg-5-ex1',
        title: '4-Chord Loop: G → Em → C → D',
        instruction: 'Play each chord cleanly as the tracker advances through the progression.',
        type: 'sequence',
        sequence: [
          { label: 'G Major', type: 'chord', value: 'G' },
          { label: 'E Minor', type: 'chord', value: 'Em' },
          { label: 'C Major', type: 'chord', value: 'C' },
          { label: 'D Major', type: 'chord', value: 'D' },
        ],
        hint: 'Take your time between chords at first—accuracy builds speed.',
      },
    ],
  },
  {
    id: 'beg-6',
    level: 'beginner',
    order: 6,
    title: 'E Major, A Major & Strumming Rhythm',
    subtitle: 'Complete your open chord toolkit with E and A Major + sus embellishments.',
    durationMin: 15,
    xp: 200,
    theory: [
      'Now you know A, C, D, E, G (the 5 CAGED open major shapes) plus Em and Am!',
      'Adding Dsus2 and Dsus4 gives your strumming instant melodic movement without changing chords.',
    ],
    techniqueTips: [
      'Keep your strumming arm moving like a pendulum in steady 8th notes: Down-Up-Down-Up.',
      'Try the classic Island Strum: Down, Down-Up, Up-Down-Up.',
    ],
    exercises: [
      {
        id: 'beg-6-ex1',
        title: 'A – D – E Rock Progression',
        instruction: 'Play A Major, D Major, and E Major in sequence.',
        type: 'sequence',
        sequence: [
          { label: 'A Major', type: 'chord', value: 'A' },
          { label: 'D Major', type: 'chord', value: 'D' },
          { label: 'E Major', type: 'chord', value: 'E' },
        ],
        hint: 'Use your index finger as an anchor on the G string when switching between D and E.',
      },
      {
        id: 'beg-6-ex2',
        title: 'Sus Embellishment: D → Dsus4 → Dsus2 → D',
        instruction: 'Hold D Major and add/lift your pinky and middle finger.',
        type: 'sequence',
        sequence: [
          { label: 'D', type: 'chord', value: 'D' },
          { label: 'Dsus4', type: 'chord', value: 'Dsus4' },
          { label: 'Dsus2', type: 'chord', value: 'Dsus2' },
          { label: 'D', type: 'chord', value: 'D' },
        ],
        hint: 'Only your pinky (for Dsus4) and middle finger (lifting for Dsus2) need to move!',
      },
    ],
  },

  // ==================== INTERMEDIATE TRACK ====================
  {
    id: 'int-1',
    level: 'intermediate',
    order: 1,
    title: 'Power Chords & Movable Neck Shapes',
    subtitle: 'Unlock rock, punk, and metal rhythm playing anywhere on the fretboard.',
    durationMin: 15,
    xp: 220,
    theory: [
      'A power chord (5 chord) contains only the Root and the Perfect 5th—no 3rd! Because it has no 3rd, it works in both major and minor keys.',
      'The shape is identical everywhere: Index on the root, Ring finger 2 frets higher on the next string.',
    ],
    techniqueTips: [
      'Mute the unused thinner strings by letting your index finger rest lightly across them.',
      'Use downstrokes with palm muting for a tight, punchy rock tone.',
    ],
    exercises: [
      {
        id: 'int-1-ex1',
        title: 'Power Chord Riff: E5 → G5 → A5 → C5',
        instruction: 'Play each power chord cleanly.',
        type: 'sequence',
        sequence: [
          { label: 'E5 (Open)', type: 'chord', value: 'E5' },
          { label: 'G5 (Fret 3)', type: 'chord', value: 'G5' },
          { label: 'A5 (Open)', type: 'chord', value: 'A5' },
          { label: 'C5 (Fret 3)', type: 'chord', value: 'C5' },
        ],
        hint: 'Focus on hitting only the 2–3 strings in the power chord.',
      },
    ],
  },
  {
    id: 'int-2',
    level: 'intermediate',
    order: 2,
    title: 'Conquering Barre Chords: F & Bm',
    subtitle: 'Break through the biggest intermediate milestone with clean barre technique.',
    durationMin: 20,
    xp: 280,
    theory: [
      'Your index finger acts like a movable capo! F Major is simply an E Major shape moved up 1 fret.',
      'B Minor (Bm) is simply an A Minor shape moved up 2 frets.',
      'Once you master these two shapes, you can play ANY major or minor chord in any key.',
    ],
    techniqueTips: [
      'Roll your index finger slightly onto its bony side rather than pressing with the soft pad.',
      'Position your thumb directly behind the 1st/2nd fret, opposite your middle finger.',
      'Pull your fretting elbow slightly toward your body to use arm weight instead of pure thumb squeeze.',
    ],
    exercises: [
      {
        id: 'int-2-ex1',
        title: 'F Major Barre Chord',
        instruction: 'Play F Major so all 6 strings ring clearly.',
        type: 'chord',
        targetChordId: 'F',
        hint: 'Check the B and High E strings—press slightly lower with the base of your index finger.',
      },
      {
        id: 'int-2-ex2',
        title: 'B Minor (Bm) Barre Chord',
        instruction: 'Play Bm on the 2nd fret (strings 5 to 1).',
        type: 'chord',
        targetChordId: 'Bm',
        hint: 'Keep your index finger straight across strings 5 to 1 at fret 2.',
      },
    ],
  },
  {
    id: 'int-3',
    level: 'intermediate',
    order: 3,
    title: '7th Chords & 12-Bar Blues in E',
    subtitle: 'Play dominant 7th chords and the classic 12-bar blues turnaround.',
    durationMin: 18,
    xp: 250,
    theory: [
      'Adding a flat 7th (b7) to a major triad creates a Dominant 7th chord (E7, A7, B7).',
      'In Blues, all three I, IV, and V chords are played as Dominant 7ths, giving that gritty tension.',
    ],
    techniqueTips: [
      'Keep a swung triplet groove ("1-and-a 2-and-a") for authentic blues feel.',
      'For B7, aim your pick from the A string down so Low E stays quiet.',
    ],
    exercises: [
      {
        id: 'int-3-ex1',
        title: 'Blues Turnaround: E7 → A7 → B7 → E7',
        instruction: 'Play through the core chords of a 12-bar blues in E.',
        type: 'sequence',
        sequence: [
          { label: 'E7', type: 'chord', value: 'E7' },
          { label: 'A7', type: 'chord', value: 'A7' },
          { label: 'B7', type: 'chord', value: 'B7' },
          { label: 'E7', type: 'chord', value: 'E7' },
        ],
        hint: 'Notice how your middle finger stays on D2/A2 as an anchor between E7 and B7!',
      },
    ],
  },
  {
    id: 'int-4',
    level: 'intermediate',
    order: 4,
    title: 'A Minor Pentatonic Scale (Box 1)',
    subtitle: 'Play your first soloing scale note-by-note with live pitch verification.',
    durationMin: 20,
    xp: 280,
    theory: [
      'The Minor Pentatonic scale uses 5 notes: 1 – b3 – 4 – 5 – b7. In A Minor, those notes are A – C – D – E – G.',
      'Box 1 at the 5th fret is the most famous lead guitar pattern ever—two notes per string!',
    ],
    techniqueTips: [
      'Assign one finger per fret: Index = Fret 5, Middle = Fret 6, Ring = Fret 7, Pinky = Fret 8.',
      'Alternate pick (Down – Up – Down – Up) as you climb up the strings.',
    ],
    exercises: [
      {
        id: 'int-4-ex1',
        title: 'Climb A Minor Pentatonic (5th Fret)',
        instruction: 'Play the first 6 notes of Box 1 from Low E fret 5 up to G string fret 5.',
        type: 'sequence',
        sequence: [
          { label: 'E str Fret 5 (A2)', type: 'note', value: 'A2' },
          { label: 'E str Fret 8 (C3)', type: 'note', value: 'C3' },
          { label: 'A str Fret 5 (D3)', type: 'note', value: 'D3' },
          { label: 'A str Fret 7 (E3)', type: 'note', value: 'E3' },
          { label: 'D str Fret 5 (G3)', type: 'note', value: 'G3' },
          { label: 'D str Fret 7 (A3)', type: 'note', value: 'A3' },
        ],
        hint: 'Use Index on fret 5, Ring on fret 7, and Pinky on fret 8.',
      },
    ],
  },
  {
    id: 'int-5',
    level: 'intermediate',
    order: 5,
    title: 'Lush Voicings: Maj7, m7 & Cadd9',
    subtitle: 'Upgrade standard progressions with rich 4-note chord colors.',
    durationMin: 15,
    xp: 250,
    theory: [
      'Major 7th (Cmaj7, Fmaj7) and Minor 7th (Am7) chords add dreamy, modern texture to pop and indie songs.',
      'Cadd9 adds the 9th (D) on top of a C chord, making transitions from G Major effortless.',
    ],
    techniqueTips: [
      'Try fingerpicking P-I-M-A (Thumb on bass, Index on G, Middle on B, Ring on High E) to let each note shimmer.',
    ],
    exercises: [
      {
        id: 'int-5-ex1',
        title: 'Dreamy Progression: Fmaj7 → Cmaj7 → Am7 → Cadd9',
        instruction: 'Play each lush chord cleanly.',
        type: 'sequence',
        sequence: [
          { label: 'Fmaj7', type: 'chord', value: 'Fmaj7' },
          { label: 'Cmaj7', type: 'chord', value: 'Cmaj7' },
          { label: 'Am7', type: 'chord', value: 'Am7' },
          { label: 'Cadd9', type: 'chord', value: 'Cadd9' },
        ],
        hint: 'Strum gently—7th chords sound best with a light touch.',
      },
    ],
  },
  {
    id: 'int-6',
    level: 'intermediate',
    order: 6,
    title: 'Fretboard Geography: Octave Shapes',
    subtitle: 'Learn to find any note anywhere on the neck instantly.',
    durationMin: 15,
    xp: 260,
    theory: [
      'An octave is the exact same note 12 semitones higher.',
      'From any note on the 6th or 5th string, go UP 2 frets and DOWN 2 strings (toward the floor) to find its octave!',
      'At the 12th fret (double dot), every string repeats its open note one octave higher.',
    ],
    techniqueTips: [
      'Say the note name out loud every time you play an octave pair.',
    ],
    exercises: [
      {
        id: 'int-6-ex1',
        title: 'Find All the G Notes',
        instruction: 'Play G2 (Low E fret 3), G3 (D string fret 5), and G4 (High E fret 3).',
        type: 'sequence',
        sequence: [
          { label: 'Low E Fret 3 (G2)', type: 'note', value: 'G2' },
          { label: 'D str Fret 5 (G3)', type: 'note', value: 'G3' },
          { label: 'High E Fret 3 (G4)', type: 'note', value: 'G4' },
        ],
        hint: 'Notice how Low E fret 3 and D string fret 5 form the 2-frets-up, 2-strings-over octave shape.',
      },
    ],
  },

  // ==================== ADVANCED TRACK ====================
  {
    id: 'adv-1',
    level: 'advanced',
    order: 1,
    title: 'The CAGED System & Neck Mapping',
    subtitle: 'Connect chords and scales seamlessly across the entire fretboard.',
    durationMin: 22,
    xp: 320,
    theory: [
      'CAGED stands for the 5 open chord shapes: C, A, G, E, D. Every chord can be played anywhere on the neck by shifting these 5 shapes.',
      'For example, F Major (fret 1) is an E-shape. Move it to fret 8 and it becomes C Major!',
    ],
    techniqueTips: [
      'Visualize the root notes inside each CAGED shape before placing your fingers.',
      'Use the Fretboard Explorer tab to toggle C Major scale notes and see how every CAGED chord fits inside the scale.',
    ],
    exercises: [
      {
        id: 'adv-1-ex1',
        title: 'C Major Across the Neck',
        instruction: 'Play C Major open, C5 at fret 3, and F Major (E-shape barre) as a reference.',
        type: 'sequence',
        sequence: [
          { label: 'C Open', type: 'chord', value: 'C' },
          { label: 'C5 (Fret 3)', type: 'chord', value: 'C5' },
          { label: 'F#m (Fret 2)', type: 'chord', value: 'F#m' },
        ],
        hint: 'Keep your barre finger flat and relaxed when shifting positions.',
      },
    ],
  },
  {
    id: 'adv-2',
    level: 'advanced',
    order: 2,
    title: 'Jazz ii–V–I Progression (Dm7 – G13 – Cmaj7)',
    subtitle: 'Master smooth jazz voice leading and extended dominant chords.',
    durationMin: 25,
    xp: 350,
    theory: [
      'The ii–V–I is the backbone of jazz harmony. In C Major: Dm7 (ii) → G7/G13 (V) → Cmaj7 (I).',
      'G13 replaces the standard 5th with the colorful 13th (E), creating rich voice leading into Cmaj7.',
    ],
    techniqueTips: [
      'Use hybrid picking or thumb + 3 fingers to pluck all 4 voices of G13 simultaneously.',
      'Focus on smooth transitions from the 5th-fret Dm7 barre down to 3rd-fret G13.',
    ],
    exercises: [
      {
        id: 'adv-2-ex1',
        title: 'Jazz ii – V – I in C',
        instruction: 'Play Dm7 (5th fret), G13 (3rd fret), and resolve to Cmaj7.',
        type: 'sequence',
        sequence: [
          { label: 'Dm7 (Fret 5)', type: 'chord', value: 'Dm7' },
          { label: 'G13 (Fret 3)', type: 'chord', value: 'G13' },
          { label: 'Cmaj7', type: 'chord', value: 'Cmaj7' },
        ],
        hint: 'For G13, mute the A and High E strings cleanly.',
      },
    ],
  },
  {
    id: 'adv-3',
    level: 'advanced',
    order: 3,
    title: 'Modal Playing: A Dorian Scale',
    subtitle: 'Explore the soulful raised-6th sound of Dorian in funk, fusion, and Santana-style rock.',
    durationMin: 20,
    xp: 320,
    theory: [
      'Dorian is the 2nd mode of the Major scale (Formula: 1 – 2 – b3 – 4 – 5 – 6 – b7).',
      'Compared to Natural Minor, Dorian has a bright natural 6th (F# in A Dorian) that pairs amazingly with Dm7 or D9 backing chords.',
    ],
    techniqueTips: [
      'Emphasize the F# (natural 6th) over an A minor groove so the modal color stands out.',
    ],
    exercises: [
      {
        id: 'adv-3-ex1',
        title: 'Play A Dorian Characteristic Notes',
        instruction: 'Play A3 → C4 → E4 → F#4 → G4 → A4.',
        type: 'sequence',
        sequence: [
          { label: 'A3 (D str f7)', type: 'note', value: 'A3' },
          { label: 'C4 (G str f5)', type: 'note', value: 'C4' },
          { label: 'E4 (B str f5)', type: 'note', value: 'E4' },
          { label: 'F#4 (B str f7)', type: 'note', value: 'F#4' },
          { label: 'G4 (B str f8)', type: 'note', value: 'G4' },
          { label: 'A4 (e str f5)', type: 'note', value: 'A4' },
        ],
        hint: 'Notice how F#4 on B string fret 7 gives that signature Dorian lift!',
      },
    ],
  },
  {
    id: 'adv-4',
    level: 'advanced',
    order: 4,
    title: 'Expressive Lead: Whole-Step String Bending',
    subtitle: 'Use the live pitch detector to bend notes accurately in tune!',
    durationMin: 18,
    xp: 340,
    theory: [
      'A whole-step bend raises a fretted note by 2 semitones—matching the pitch 2 frets higher.',
      'Blind bending sounds out of tune; training your ear with a live pitch meter locks in your muscle memory.',
    ],
    techniqueTips: [
      'Support your ring finger (fret 7) with your middle and index fingers behind it on the same string.',
      'Rotate your wrist like turning a doorknob rather than pushing with isolated finger strength.',
    ],
    exercises: [
      {
        id: 'adv-4-ex1',
        title: 'Whole-Step Bend: Fret 7 (D4) → Bend to E4',
        instruction: 'First play E4 (G str fret 9) as your reference, then fret G str fret 7 (D4) and bend up until the mic reads E4!',
        type: 'sequence',
        sequence: [
          { label: 'Reference E4 (G f9)', type: 'note', value: 'E4' },
          { label: 'Bend D4 → E4 (G f7)', type: 'note', value: 'E4' },
        ],
        hint: 'Push the G string upward toward the ceiling using 3 fingers together.',
      },
    ],
  },
  {
    id: 'adv-5',
    level: 'advanced',
    order: 5,
    title: 'Blues Scale & Mixolydian Tension',
    subtitle: 'Blend the b5 "blue note" with major-3rd Mixolydian phrasing.',
    durationMin: 20,
    xp: 340,
    theory: [
      'The Blues scale adds the b5 (Eb in A Blues) to the minor pentatonic.',
      'Advanced blues players mix Minor Pentatonic (b3) with Mixolydian (major 3rd & 6th) over dominant 7th chords.',
    ],
    techniqueTips: [
      'Use the b5 note as a passing tone—slide quickly through it rather than landing on it for too long.',
    ],
    exercises: [
      {
        id: 'adv-5-ex1',
        title: 'A Blues Scale Phrase',
        instruction: 'Play A3 → C4 → D4 → D#4 (blue note) → E4 → G4.',
        type: 'sequence',
        sequence: [
          { label: 'A3', type: 'note', value: 'A3' },
          { label: 'C4', type: 'note', value: 'C4' },
          { label: 'D4', type: 'note', value: 'D4' },
          { label: 'D#4 (b5)', type: 'note', value: 'D#4' },
          { label: 'E4', type: 'note', value: 'E4' },
          { label: 'G4', type: 'note', value: 'G4' },
        ],
        hint: 'Play D4 (G str f7), D#4 (G str f8), E4 (G str f9 or B str f5).',
      },
    ],
  },
  {
    id: 'adv-6',
    level: 'advanced',
    order: 6,
    title: 'Full Fretboard Mastery Challenge',
    subtitle: 'Prove total neck fluency by finding notes across all registers.',
    durationMin: 15,
    xp: 400,
    theory: [
      'True fretboard fluency means knowing where every natural and sharp/flat note lives without counting up from the open string.',
    ],
    techniqueTips: [
      'Use octave landmarks and the 5th/7th/12th fret markers to orient yourself instantly.',
    ],
    exercises: [
      {
        id: 'adv-6-ex1',
        title: 'Fretboard Sprint: C3 → F#3 → B3 → D#4 → G4',
        instruction: 'Locate and play each target pitch cleanly on your guitar.',
        type: 'sequence',
        sequence: [
          { label: 'C3', type: 'note', value: 'C3' },
          { label: 'F#3', type: 'note', value: 'F#3' },
          { label: 'B3', type: 'note', value: 'B3' },
          { label: 'D#4', type: 'note', value: 'D#4' },
          { label: 'G4', type: 'note', value: 'G4' },
        ],
        hint: 'Check the interactive Fretboard tab if you need to visualize where each pitch lives!',
      },
    ],
  },
];
