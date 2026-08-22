'use client';

import { useLayoutEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';

// 8×5 — компроміс між ефектом і кількістю gsap.set() на кожен tick скролу
const COLS = 8;
const ROWS = 5;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

type ChessboardWipeProps = {
  children: React.ReactNode;
};

export default function ChessboardWipe({ children }: ChessboardWipeProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<(HTMLDivElement | null)[]>([]);

  const tiles = Array.from({ length: COLS * ROWS }, (_, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    return { col, row, dark: (col + row) % 2 === 0 };
  });

  useLayoutEffect(() => {
    const maxWave = COLS + ROWS - 2;

    const ctx = gsap.context(() => {
      gsap.set(tileRefs.current, { rotateY: 0 });

      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.6,
        onUpdate: (self) => {
          tiles.forEach((t, i) => {
            // хвиля по діагоналі: верхньо-лівий кут флипається першим
            const wave = (t.col + t.row) / maxWave;
            const localT = clamp01((self.progress - wave * 0.55) / 0.45);
            gsap.set(tileRefs.current[i], { rotateY: localT * -170 });
          });
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
    // tiles детермінований від COLS/ROWS — стабільний між рендерами
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={wrapperRef} className="relative h-[180vh]">
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-board-ebony">
        <div className="absolute inset-0 z-0">{children}</div>

        <div
          className="pointer-events-none absolute left-1/2 top-1/2 z-10 grid -translate-x-1/2 -translate-y-1/2"
          style={{
            gridTemplateColumns: `repeat(${COLS}, max(calc(100vw / ${COLS}), calc(100vh / ${ROWS})))`,
            gridTemplateRows: `repeat(${ROWS}, max(calc(100vw / ${COLS}), calc(100vh / ${ROWS})))`,
            perspective: '1400px',
          }}
        >
          {tiles.map((t, i) => (
            <div
              key={i}
              ref={(el) => {
                tileRefs.current[i] = el;
              }}
              className={t.dark ? 'bg-board-ebony' : 'bg-board-ivory'}
              style={{
                transformStyle: 'preserve-3d',
                backfaceVisibility: 'hidden',
                transformOrigin: 'center',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}