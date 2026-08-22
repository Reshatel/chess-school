'use client';

import dynamic from 'next/dynamic';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import type { PieceType, PiecePose } from '@/components/three/ChessPieceModel';

const WhyChessScene = dynamic(
  () => import('@/components/three/WhyChessScene'),
  { ssr: false }
);

const TOTAL_TURNS = 3;

type Benefit = {
  id: string;
  label: string;
  text: string;
  pieceType: PieceType;
  positionY: number;
  rotationX: number;
  scale: number;
  cameraZ: number;
};

// Перші 2 — ферзь (Concentration, Foresight), другі 2 — кінь
// (Strategy, Decision-Making). Саме на межі 2→3 (Foresight → Strategy)
// відбувається "перетворення" фігури.
const BENEFITS: Benefit[] = [
  {
    id: 'focus',
    label: 'Concentration',
    text: 'One lapse in attention can undo forty good moves. Chess builds the habit of staying fully present.',
    pieceType: 'queen',
    positionY: 0,
    rotationX: 0,
    scale: 1,
    cameraZ: 7,
  },
  {
    id: 'foresight',
    label: 'Foresight',
    text: 'Calculating consequences before they happen — on the board, and off it.',
    pieceType: 'queen',
    positionY: 0,
    rotationX: 0.15,
    scale: 1,
    cameraZ: 8.5,
  },
  {
    id: 'strategy',
    label: 'Strategy',
    text: 'Tactics win moments; strategy wins games. You learn to plan several moves beyond the obvious one.',
    pieceType: 'knight',
    positionY: 0.3,
    rotationX: 0,
    scale: 1,
    cameraZ: 8,
  },
  {
    id: 'decisions',
    label: 'Decision-Making',
    text: 'Every move is a decision made under uncertainty and time pressure. Chess is decision-making, practiced daily.',
    pieceType: 'knight',
    positionY: 0,
    rotationX: 0,
    scale: 1.08,
    cameraZ: 6.7,
  },
];

const SEGMENT = 1 / BENEFITS.length; // 0.25 — межа Concentration → Foresight

export default function WhyChess() {
  const sectionRef = useRef<HTMLElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [rotationY, setRotationY] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1,
        onUpdate: (self) => {
          const progress = self.progress;

          const nextIndex = Math.min(
            BENEFITS.length - 1,
            Math.floor(progress * BENEFITS.length)
          );
          if (nextIndex !== activeRef.current) {
            activeRef.current = nextIndex;
            setActiveIndex(nextIndex);
          }

          // Перша чверть скролу (Concentration) — фігура нерухома.
          // Далі — неперервне обертання без стрибків аж до кінця секції.
          const spinProgress = Math.max(
            0,
            (progress - SEGMENT) / (1 - SEGMENT)
          );
          setRotationY(spinProgress * TOTAL_TURNS * Math.PI * 2);
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  const active = BENEFITS[activeIndex];
  const pose: PiecePose = {
    rotationY,
    rotationX: active.rotationX,
    positionY: active.positionY,
    scale: active.scale,
  };

  return (
    <section id="why-chess" ref={sectionRef} className="relative bg-walnut">
      <div ref={wrapperRef} className="relative h-[320vh]">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden px-4 sm:px-6 md:px-12 lg:px-20">
          {/* лише легка віньєтка глибини — без текстури-шуму й без 3D fog */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(120% 90% at 50% 45%, rgba(246,243,234,0.05), transparent 60%), radial-gradient(140% 100% at 50% 50%, transparent 40%, rgba(0,0,0,0.35) 100%)',
            }}
          />

          <div className="relative mx-auto grid w-full max-w-7xl items-center gap-4 md:gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
            <div>
              <p className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-brass md:mb-6 md:text-sm">
                Why Chess
              </p>

              <div className="mb-4 flex gap-2 md:mb-10">
                {BENEFITS.map((b, i) => (
                  <span
                    key={b.id}
                    className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${
                      i <= activeIndex ? 'bg-brass' : 'bg-board-ivory/15'
                    }`}
                  />
                ))}
              </div>

              <div key={active.id} className="animate-[card-in_0.5s_ease-out]">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-board-ivory/40">
                  0{activeIndex + 1} / 0{BENEFITS.length}
                </p>
                <h3 className="mt-2 font-display text-3xl font-medium text-board-ivory sm:text-4xl md:mt-3 md:text-5xl">
                  {active.label}
                </h3>
                <p className="mt-3 max-w-md font-body text-base text-board-ivory/70 md:mt-6 md:text-lg">
                  {active.text}
                </p>
              </div>
            </div>

            <div className="h-[42vh] w-full sm:h-[50vh] md:h-[60vh] lg:h-[78vh]">
              <WhyChessScene
                pieceType={active.pieceType}
                pose={pose}
                cameraZ={active.cameraZ}
                isVisible={isVisible}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}