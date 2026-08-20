'use client';

import { Chessboard } from 'react-chessboard';

type PiecePlacement = { square: string; piece: string };

// Будуємо FEN вручну з довільного набору фігур — тут не потрібна
// легальність партії (chess.js), лише коректний формат розстановки.
function buildFEN(pieces: PiecePlacement[]): string {
  const files = 'abcdefgh';
  const board: string[][] = Array.from({ length: 8 }, () => Array(8).fill(''));

  pieces.forEach(({ square, piece }) => {
    const file = files.indexOf(square[0]);
    const rank = Number(square[1]);
    const row = 8 - rank;
    board[row][file] = piece;
  });

  const rows = board.map((row) => {
    let fen = '';
    let empty = 0;
    row.forEach((cell) => {
      if (cell) {
        if (empty > 0) {
          fen += empty;
          empty = 0;
        }
        fen += cell;
      } else {
        empty += 1;
      }
    });
    if (empty > 0) fen += empty;
    return fen;
  });

  return `${rows.join('/')} w - - 0 1`;
}

export const PROGRAM_LEVELS = [
  {
    id: 'beginner',
    rank: 2,
    piece: 'P',
    notation: 'd2',
    title: 'Beginner',
    audience: 'New to chess, ages 6+',
    format: 'Group lessons, once a week',
    skills: 'Piece movement, basic tactics, chess etiquette',
    duration: '8 weeks',
  },
  {
    id: 'intermediate',
    rank: 4,
    piece: 'P',
    notation: 'd4',
    title: 'Intermediate',
    audience: 'Knows the rules, some tournament exposure',
    format: 'Small groups, twice a week',
    skills: 'Opening principles, tactical patterns, endgame basics',
    duration: '12 weeks',
  },
  {
    id: 'advanced',
    rank: 6,
    piece: 'P',
    notation: 'd6',
    title: 'Advanced',
    audience: 'Club-level players seeking depth',
    format: 'Semi-private, twice a week + game reviews',
    skills: 'Positional strategy, calculation, opening repertoire',
    duration: '16 weeks',
  },
  {
    id: 'tournament',
    rank: 8,
    piece: 'Q',
    notation: 'd8=Q',
    title: 'Tournament',
    audience: 'Competitive players preparing for rated events',
    format: 'One-on-one coaching and sparring',
    skills: 'Deep preparation, psychological resilience, tournament nerve',
    duration: 'Ongoing, season-based',
  },
] as const;

const FRAMES = PROGRAM_LEVELS.map((level) =>
  buildFEN([
    { square: 'a1', piece: 'K' },
    { square: 'a8', piece: 'k' },
    { square: `d${level.rank}`, piece: level.piece },
  ])
);

const boardStyle: React.CSSProperties = { borderRadius: '2px' };
const darkSquareStyle: React.CSSProperties = {
  backgroundColor: 'var(--color-felt)',
};
const lightSquareStyle: React.CSSProperties = {
  backgroundColor: 'var(--color-board-ivory)',
};

type ProgramPromotionBoardProps = {
  activeIndex: number;
  isPromotion: boolean;
};

export default function ProgramPromotionBoard({
  activeIndex,
  isPromotion,
}: ProgramPromotionBoardProps) {
  return (
    <div
      className={`relative aspect-square w-full max-w-[380px] rounded-sm shadow-[0_30px_80px_-30px_rgba(28,27,24,0.45)] ${
        isPromotion
          ? 'ring-2 ring-brass animate-[mate-flash_0.9s_ease-out]'
          : ''
      }`}
    >
      <Chessboard
        options={{
          id: 'programs-board',
          position: FRAMES[activeIndex],
          boardStyle,
          darkSquareStyle,
          lightSquareStyle,
          showNotation: false,
          allowDragging: false,
          showAnimations: true,
          animationDurationInMs: 500,
        }}
      />
    </div>
  );
}