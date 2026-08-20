'use client';

import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import type { Arrow } from 'react-chessboard';

function buildFrames(moves: string[]): string[] {
  const chess = new Chess();
  const frames = [chess.fen()];
  for (const move of moves) {
    chess.move(move);
    frames.push(chess.fen());
  }
  return frames;
}

// 1.e4 e5 2.Qh5 Nc6 3.Bc4 Nf6?? 4.Qxf7# — "Scholar's Mate".
const SCHOLARS_MATE = ['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6', 'Qxf7'];
export const FRAMES = buildFrames(SCHOLARS_MATE);

export const MOVE_LABELS = [
  'Starting position',
  '1. e4',
  '1…e5',
  '2. Qh5',
  '2…Nc6',
  '3. Bc4',
  '3…Nf6??',
  '4. Qxf7#',
];

export function getFrameIndex(progress: number) {
  return Math.min(FRAMES.length - 1, Math.floor(progress * FRAMES.length));
}


const boardStyle: React.CSSProperties = { borderRadius: '2px' };
const darkSquareStyle: React.CSSProperties = {
  backgroundColor: 'var(--color-felt)',
};
const lightSquareStyle: React.CSSProperties = {
  backgroundColor: 'var(--color-board-ivory)',
};

type PhilosophyBoardProps = {
  /** 0..1 — прогрес по відведеній цій дошці ділянці скролу */
  progress: number;
  /** легкий наїзд камери перед кульмінацією, 1 = без зуму */
  scale?: number;
};

export default function PhilosophyBoard({
  progress,
  scale = 1,
}: PhilosophyBoardProps) {
  const frameIndex = getFrameIndex(progress);
  const isDanger = frameIndex === 5 || frameIndex === 6; // після Bc4, до мату
  const isMate = frameIndex === FRAMES.length - 1;

  return (
    <div
      style={{ transform: `scale(${scale})` }}
      className="relative w-full max-w-[400px]"
    >
      <div
        className={`relative aspect-square rounded-sm ${
          isMate ? 'ring-2 ring-brass animate-[mate-flash_0.9s_ease-out]' : ''
        }`}
      >
        <Chessboard
          options={{
            id: 'philosophy-board',
            position: FRAMES[frameIndex],
            boardStyle,
            darkSquareStyle,
            lightSquareStyle,
            showNotation: false,
            allowDragging: false,
            showAnimations: true,
            animationDurationInMs: 300,
            // arrows: isDanger ? DANGER_ARROWS : [],
          }}
        />
      </div>

      <p className="mt-6 flex items-center justify-between font-mono text-xs uppercase tracking-[0.2em] text-brass">
        <span>{MOVE_LABELS[frameIndex]}</span>
        {isDanger && !isMate && <span className="animate-pulse">watch f7</span>}
      </p>
    </div>
  );
}