'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { gsap } from '@/lib/gsap';

// Італійська партія — перші п'ять півходів, розігруються по черзі.
const OPENING_MOVES = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'] as const;


const boardStyle: React.CSSProperties = {
  borderRadius: '2px',
};

const darkSquareStyle: React.CSSProperties = {
  backgroundColor: 'var(--color-felt)',
};

const lightSquareStyle: React.CSSProperties = {
  backgroundColor: 'var(--color-board-ivory)',
};

export default function ChessBoardIntro() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [game] = useState(() => new Chess());
  const [position, setPosition] = useState(game.fen());

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 1.1 });

      // Дошка "виїжджає" знизу тим самим прийомом, що й слова заголовка
      tl.fromTo(
        wrapRef.current,
        { yPercent: 100 },
        { yPercent: 0, duration: 0.9, ease: 'power4.out' }
      );

      OPENING_MOVES.forEach((move, i) => {
        tl.call(
          () => {
            game.move(move);
            setPosition(game.fen());
          },
          undefined,
          i === 0 ? '+=0.4' : '+=0.55'
        );
      });
    });

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative aspect-square w-full max-w-[440px] rounded-sm ">
      <div className="h-full w-full overflow-hidden rounded-sm">
        <div ref={wrapRef} className="h-full w-full">
          <Chessboard
            options={{
              id: 'hero-board',
              position,
              boardStyle,
              darkSquareStyle,
              lightSquareStyle,
              showNotation: false,
              allowDragging: false,
              showAnimations: true,
              animationDurationInMs: 550,
            }}
          />
        </div>
      </div>
    </div>
  );
}