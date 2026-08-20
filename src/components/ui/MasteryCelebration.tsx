'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { gsap } from '@/lib/gsap';

const PARTICLE_GLYPHS = ['♛', '♞', '♜', '♝'];
const PARTICLE_COUNT = 12;

type MasteryCelebrationProps = {
  open: boolean;
  onClose: () => void;
};

export default function MasteryCelebration({
  open,
  onClose,
}: MasteryCelebrationProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<HTMLDivElement>(null);

  // Позиції/розміри гліфів рахуємо один раз при відкритті, а не на
  // кожен рендер — і лише на клієнті (компонент і так не існує в DOM,
  // доки open === false, тож гідрації це не заважає).
  const particles = useMemo(() => {
    if (!open) return [];
    return Array.from({ length: PARTICLE_COUNT }).map((_, i) => ({
      left: (100 / PARTICLE_COUNT) * i + gsap.utils.random(-3, 3),
      size: gsap.utils.random(18, 34),
      glyph: PARTICLE_GLYPHS[i % PARTICLE_GLYPHS.length],
    }));
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(rootRef.current, { opacity: 0 }, { opacity: 1, duration: 0.6 });

      if (!prefersReducedMotion) {
        tl.fromTo(
          ringRef.current,
          { scale: 0.1, opacity: 0 },
          { scale: 1, opacity: 1, duration: 1, ease: 'back.out(1.6)' },
          '-=0.3'
        );
      } else {
        tl.set(ringRef.current, { scale: 1, opacity: 1 });
      }

      tl.fromTo(
        '.mastery-line',
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.12 },
        '-=0.5'
      );

      if (!prefersReducedMotion && particlesRef.current) {
        const nodes = particlesRef.current.querySelectorAll('.mastery-piece');
        nodes.forEach((node, i) => {
          gsap.fromTo(
            node,
            { y: 40, opacity: 0, rotate: gsap.utils.random(-25, 25) },
            {
              y: -260 - Math.random() * 160,
              opacity: 0,
              rotate: `+=${gsap.utils.random(-40, 40)}`,
              duration: gsap.utils.random(3.2, 4.8),
              delay: 0.4 + i * 0.09,
              ease: 'power1.out',
              repeat: -1,
              repeatDelay: gsap.utils.random(0.6, 1.6),
              onStart: () => gsap.set(node, { opacity: 1 }),
            }
          );
        });
      }
    }, rootRef);

    return () => ctx.revert();
  }, [open]);

  if (!open) return null;

  const handleClose = () => {
    gsap.to(rootRef.current, {
      opacity: 0,
      duration: 0.4,
      ease: 'power2.in',
      onComplete: onClose,
    });
  };

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-board-ebony/85 opacity-0 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="All puzzles solved"
    >
      <div
        ref={particlesRef}
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        {particles.map((p, i) => (
          <span
            key={i}
            className="mastery-piece absolute select-none font-serif text-brass/70"
            style={{ left: `${p.left}%`, bottom: '-5%', fontSize: `${p.size}px` }}
          >
            {p.glyph}
          </span>
        ))}
      </div>

      <div
        ref={ringRef}
        className="pointer-events-none absolute h-[560px] w-[560px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(180,140,80,0.35) 0%, rgba(180,140,80,0.08) 45%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-lg px-8 text-center">
        <p className="mastery-line mb-4 font-mono text-xs uppercase tracking-[0.3em] text-brass">
          Three for three
        </p>
        <h2 className="mastery-line font-display text-[clamp(2.25rem,5vw,3.75rem)] font-medium leading-[1.1] text-board-ivory">
          Every board, solved.
        </h2>
        <p className="mastery-line mt-6 font-body text-lg text-board-ivory/70">
          Mate in one, two, and three — found without a hint. That&rsquo;s the kind
          of pattern recognition we train from day one.
        </p>
        <button
          type="button"
          onClick={handleClose}
          className="mastery-line mt-10 rounded-full border border-brass/40 px-6 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-brass transition-colors hover:bg-brass/10"
        >
          Continue
        </button>
      </div>
    </div>
  );
}