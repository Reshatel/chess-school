'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import ChessPuzzle from '@/components/ui/ChessPuzzle';
import MasteryCelebration from '@/components/ui/MasteryCelebration';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const OPEN_THRESHOLD = 0.55;

type PuzzleData = {
  id: string;
  label: string;
  instruction: string;
  fen: string;
  difficulty: number;
  /** Ходи білих у SAN. Останній елемент — мат. */
  solution: string[];
  /** Форсовані ходи чорних у SAN, довжина = solution.length - 1. */
  replies: string[];
};

// Усі лінії перевірені брутфорс-солвером (python-chess): для кожної
// відповіді чорних на кожному кроці ВСІ легальні продовження ведуть
// до мату рівно на заданому ході — і жодним коротшим шляхом.
const PUZZLES: PuzzleData[] = [
  {
    id: 'back-rank',
    label: 'Puzzle 01',
    instruction: 'White to move. Checkmate in one, on the back rank.',
    fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',
    difficulty: 1,
    solution: ['Ra8#'],
    replies: [],
  },
  {
    id: 'king-queen-technique',
    label: 'Puzzle 02',
    instruction:
      'White to move. Checkmate in two — walk the king up before the queen closes in.',
    fen: '8/8/4K2k/8/8/8/6Q1/8 w - - 0 1',
    difficulty: 2,
    solution: ['Kf6', 'Qg7#'],
    replies: ['Kh7'],
  },
  {
    id: 'rook-ladder',
    label: 'Puzzle 03',
    instruction:
      'White to move. Checkmate in three — cut the king off, then close the door.',
    fen: '8/8/8/5R2/1K6/8/8/1k6 w - - 0 1',
    difficulty: 3,
    solution: ['Kc3', 'Rf1', 'Ra1#'],
    replies: ['Ka2', 'Ka3'],
  },
];

export default function ChessLab() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const hasRevealedRef = useRef(false);

  const [solvedIds, setSolvedIds] = useState<Set<string>>(new Set());
  const [celebrationOpen, setCelebrationOpen] = useState(false);

  const handlePuzzleSolved = (id: string) => {
    setSolvedIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      if (next.size === PUZZLES.length) {
        // невелика пауза — щоб гравець встиг побачити "Solved" на самій
        // дошці, перш ніж екран перехопить увагу оверлеєм
        window.setTimeout(() => setCelebrationOpen(true), 700);
      }
      return next;
    });
  };

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(panelRef.current, {
        scale: 0.035,
        borderRadius: '50%',
        rotate: -10,
      });
      gsap.set('.puzzle-item', { opacity: 0, y: 24 });

      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1,
        onUpdate: (self) => {
          const openT = clamp01(self.progress / OPEN_THRESHOLD);
          gsap.set(panelRef.current, {
            scale: 0.035 + 0.965 * openT,
            borderRadius: `${50 * (1 - openT)}%`,
            rotate: -10 * (1 - openT),
          });

          if (openT >= 1 && !hasRevealedRef.current) {
            hasRevealedRef.current = true;
            gsap.to('.puzzle-item', {
              opacity: 1,
              y: 0,
              duration: 0.8,
              stagger: 0.15,
              ease: 'power3.out',
            });
          }
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="chess-lab" className="relative z-10 -mt-[100vh]">
      <div ref={wrapperRef} className="relative h-[260vh]">
        <div
          ref={panelRef}
          style={{ transformOrigin: '50% 50%' }}
          className="sticky top-0 flex h-screen w-full flex-col items-center justify-center overflow-hidden bg-board-ivory px-4 py-10 shadow-[0_0_120px_rgba(28,27,24,0.4)] sm:px-6 sm:py-14 md:px-12 lg:px-20 lg:py-20"
        >
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-2 font-mono text-xs uppercase tracking-[0.25em] text-brass md:mb-4 md:text-sm">
              Chess Lab
            </p>
            <h2 className="font-display text-[clamp(1.4rem,4vw,3.25rem)] font-medium leading-[1.15] text-board-ebony">
              Some positions have only one right answer. Find it.
            </h2>
          </div>

          <div className="-mx-4 mt-6 flex w-[calc(100%+2rem)] snap-x snap-mandatory gap-5 overflow-x-auto px-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-6 sm:w-[calc(100%+3rem)] sm:gap-6 sm:px-6 md:mt-10 lg:mx-auto lg:mt-16 lg:grid lg:w-full lg:max-w-6xl lg:grid-cols-3 lg:gap-14 lg:overflow-visible lg:px-0">
            {PUZZLES.map((puzzle) => (
              <div key={puzzle.id} className="puzzle-item w-[72vw] shrink-0 snap-center sm:w-[300px] lg:w-auto">
                <ChessPuzzle {...puzzle} onSolved={handlePuzzleSolved} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Оверлей навмисно ПОЗА panelRef: у того є inline transform
          (scale/rotate від скролу), а будь-який transform на предку
          ламає position: fixed — воно перестає бути відносно вʼюпорту. */}
      <MasteryCelebration
        open={celebrationOpen}
        onClose={() => setCelebrationOpen(false)}
      />
    </section>
  );
}