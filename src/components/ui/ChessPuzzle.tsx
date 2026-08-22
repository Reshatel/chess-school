'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { gsap } from '@/lib/gsap';
import type { PieceDropHandlerArgs } from 'react-chessboard';

const boardStyle: React.CSSProperties = { borderRadius: '2px' };
const darkSquareStyle: React.CSSProperties = {
  backgroundColor: 'var(--color-felt)',
};
const lightSquareStyle: React.CSSProperties = {
  backgroundColor: 'var(--color-board-ivory)',
};

// Пауза перед автоматичним ходом чорних — щоб хід гравця встиг
// дограти власну анімацію переміщення фігури, перш ніж дошка зміниться знову.
const BLACK_REPLY_DELAY = 650;

const strip = (san: string) => san.replace(/[+#]/g, '');

type ChessPuzzleProps = {
  id: string;
  label: string;
  instruction: string;
  fen: string;
  /** Мат у скількох ходах — визначає довжину solution/replies. */
  difficulty: number;
  /** Ходи БІЛИХ у SAN, по порядку. Останній хід — мат. */
  solution: string[];
  /** Форсовані ходи ЧОРНИХ у SAN. Довжина завжди solution.length - 1. */
  replies: string[];
  onSolved?: (id: string) => void;
};

type Status = 'playing' | 'thinking' | 'wrong' | 'solved';

export default function ChessPuzzle({
  id,
  instruction,
  fen,
  difficulty,
  solution,
  replies,
  onSolved,
}: ChessPuzzleProps) {
  const game = useMemo(() => new Chess(fen), [fen]);
  const [position, setPosition] = useState(fen);
  const [status, setStatus] = useState<Status>('playing');
  // Скільки ходів білих гравець уже знайшов правильно.
  const [step, setStep] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const replyTimeout = useRef<number>(0);

  useEffect(() => () => window.clearTimeout(replyTimeout.current), []);

  const triggerWrong = () => {
    setStatus('wrong');
    gsap.fromTo(
      wrapRef.current,
      { x: -8 },
      { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' }
    );
    window.setTimeout(() => setStatus('playing'), 1200);
  };

  const handleDrop = ({ sourceSquare, targetSquare }: PieceDropHandlerArgs) => {
    if (status !== 'playing' || !targetSquare) return false;

    // ⚠️ нелегальний хід КИДАЄ ВИНЯТОК у встановленій версії chess.js,
    // а не повертає null — тому обов'язково try/catch.
    let move;
    try {
      move = game.move({ from: sourceSquare, to: targetSquare, promotion: 'q' });
    } catch {
      triggerWrong();
      return false;
    }

    const expected = strip(solution[step]);
    if (strip(move.san) !== expected) {
      // хід легальний, але не той — відкочуємо стан chess.js, щоб він
      // лишався синхронним із тим, що бачить користувач на дошці
      game.undo();
      triggerWrong();
      return false;
    }

    setPosition(game.fen());
    const nextStep = step + 1;
    setStep(nextStep);

    if (nextStep === solution.length) {
      setStatus('solved');
      onSolved?.(id);
      return true;
    }

    // Хід гравця вірний, але це не фінал — розігруємо форсовану
    // відповідь чорних автоматично й блокуємо дошку на час паузи.
    setStatus('thinking');
    const replySan = replies[step];
    replyTimeout.current = window.setTimeout(() => {
      game.move(replySan);
      setPosition(game.fen());
      setStatus('playing');
    }, BLACK_REPLY_DELAY);

    return true;
  };

  return (
    <div className="flex flex-col items-center">
  <span className="mb-3 rounded-full bg-board-ebony px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-brass">
    Mate in {difficulty}
  </span>

  <div ref={wrapRef} className="relative w-full max-w-[260px] sm:max-w-[300px]">
    <div
      className={`relative aspect-square overflow-hidden rounded-sm shadow-[0_20px_50px_-20px_rgba(28,27,24,0.5)] transition-shadow duration-500 ${
        status === 'solved' ? 'ring-2 ring-brass animate-[mate-flash_0.9s_ease-out]' : ''
      }`}
    >
      <Chessboard
        options={{
          id: `puzzle-${id}`,
          position,
          boardStyle,
          darkSquareStyle,
          lightSquareStyle,
          showNotation: false,
          allowDragging: status === 'playing',
          showAnimations: true,
          animationDurationInMs: 300,
          onPieceDrop: handleDrop,
        }}
      />

      {status === 'wrong' && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-board-ebony/45 backdrop-blur-[1px]">
          <span className="animate-[card-in_0.3s_ease-out] rounded-full bg-board-ebony px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-brass">
            Try again
          </span>
        </div>
      )}

      {status === 'solved' && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-felt/70">
          <span className="animate-[card-in_0.5s_ease-out] rounded-full bg-brass px-5 py-2 font-mono text-xs uppercase tracking-[0.2em] text-board-ebony">
            ✓ Solved
          </span>
        </div>
      )}
    </div>
  </div>

  {/* далі progress dots + label + instruction без змін */}

      {difficulty > 1 && (
        <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
          {Array.from({ length: difficulty }).map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                i < step
                  ? 'bg-brass'
                  : i === step && status === 'thinking'
                    ? 'animate-pulse bg-brass/50'
                    : 'bg-board-ebony/15'
              }`}
            />
          ))}
        </div>
      )}

      <p className="mt-3 font-mono text-xs uppercase tracking-[0.2em] text-brass md:mt-6">
        Puzzle 0{id}
      </p>
      <p className="mt-1 max-w-[260px] text-center font-body text-xs text-board-ebony/70 sm:text-sm md:mt-2">
        {status === 'thinking' ? 'Black replies…' : instruction}
      </p>
    </div>
  );
}