export type CoachStyleAxis = { axis: string; value: number };

export type Coach = {
  id: string;
  name: string;
  title: string;
  tagline: string;
  photo: string;
  piece: 'queen' | 'knight' | 'bishop';
  rating: number;
  years: number;
  students: number;
  tags: string[];
  bio: string;
  avatar?: string;
  styleProfile: CoachStyleAxis[];
};

// Спільні осі для всіх тренерів — навмисно однакові, щоб профілі
// можна було порівнювати одне з одним, а не лише в межах одного графа.
const AXES = ['Openings', 'Middlegame', 'Endgame', 'Attack', 'Calculation', 'Teaching'] as const;

const profile = (values: Record<(typeof AXES)[number], number>): CoachStyleAxis[] =>
  AXES.map((axis) => ({ axis, value: values[axis] }));

export const COACHES: Coach[] = [
  {
    id: 'volkov',
    name: 'Aris Volkov',
    title: 'Head Coach — Classical Strategy',
    tagline: 'Builds students who win the position before they win the game.',
    photo: '/coaches/volkov.jpg',
    piece: 'queen',
    rating: 2410,
    years: 14,
    students: 220,
    avatar: 'volkov.jpg',
    tags: ['Positional', 'Endgame Mastery', 'Prophylaxis'],
    bio: 'A former International Master who traded tournament travel for the classroom, Aris teaches chess the way old masters played it: slowly, and on purpose. His students learn to feel a weak pawn from across the board before they learn to punish it.',
    styleProfile: profile({
      Openings: 70,
      Middlegame: 85,
      Endgame: 95,
      Attack: 40,
      Calculation: 65,
      Teaching: 80,
    }),
  },
  {
    id: 'calder',
    name: 'Ines Calder',
    title: 'Junior Development Lead',
    tagline: 'Turns calculation into a habit instead of a lucky guess.',
    photo: '/coaches/calder.jpg',
    piece: 'knight',
    rating: 2280,
    years: 9,
    students: 340,
    avatar: 'calder.jpg',
    tags: ['Calculation', 'Pattern Recognition', 'Tournament Nerves'],
    bio: "A Woman FIDE Master with a background in youth psychology, Ines designs the academy's junior curriculum. She treats calculation as a trainable muscle and tournament nerves as a skill, not a personality trait.",
    styleProfile: profile({
      Openings: 60,
      Middlegame: 75,
      Endgame: 55,
      Attack: 50,
      Calculation: 95,
      Teaching: 90,
    }),
  },
  {
    id: 'marsh',
    name: 'Devon Marsh',
    title: 'Rapid & Tactics Specialist',
    tagline: 'Teaches students to make the board uncomfortable for everyone else.',
    photo: '/coaches/marsh.jpg',
    piece: 'bishop',
    rating: 2350,
    years: 11,
    students: 180,
    avatar: 'marsh.jpg',
    tags: ['Attacking Chess', 'Sacrifice', 'Rapid Play'],
    bio: "A former national rapid champion, Devon coaches the students who'd rather create a problem than solve one. His sessions favor sharp openings and calculated risk — the kind that wins games before the endgame ever starts.",
    styleProfile: profile({
      Openings: 85,
      Middlegame: 80,
      Endgame: 45,
      Attack: 95,
      Calculation: 75,
      Teaching: 65,
    }),
  },
];