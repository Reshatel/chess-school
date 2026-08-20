'use client';

import { useLayoutEffect, useRef } from 'react';
import { gsap, SplitText } from '@/lib/gsap';
import ChessBoardIntro from '@/components/ui/ChessBoardIntro';

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const split = new SplitText(headlineRef.current, {
        type: 'words,lines',
        linesClass: 'overflow-hidden',
      });

      const tl = gsap.timeline({
        delay: 0.9,
        defaults: { ease: 'power4.out' },
      });

      tl.from(split.words, {
        yPercent: 120,
        opacity: 0,
        duration: 0.9,
        stagger: 0.06,
      }).from(
        '.hero-eyebrow, .hero-sub, .hero-cta',
        { y: 16, opacity: 0, duration: 0.7, stagger: 0.08 },
        '-=0.5'
      );

      return () => split.revert();
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-screen items-center overflow-hidden bg-board-ivory px-6 py-24 md:px-12 lg:px-20"
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="hero-eyebrow mb-6 font-mono text-sm uppercase tracking-[0.25em] text-felt">
            Tempo — Chess Academy
          </p>

          <h1
            ref={headlineRef}
            className="font-display text-[clamp(2.6rem,6vw,5rem)] font-medium leading-[1.05] text-board-ebony"
          >
            Think eight moves ahead of everyone else.
          </h1>

          <p className="hero-sub mt-8 max-w-md font-body text-lg text-board-ebony/70">
            Tempo teaches chess as a discipline of thought — strategy,
            patience, and foresight — for players from their first move to
            their first title.
          </p>

          <div className="hero-cta mt-10 flex flex-wrap items-center gap-6">
            <a
              href="#programs"
              className="rounded-sm bg-felt px-8 py-4 font-body text-sm font-medium text-board-ivory transition-colors hover:bg-board-ebony"
            >
              Book your first lesson
            </a>
            
            <a
              href="#philosophy"
              className="font-mono text-sm tracking-wide text-board-ebony/60 underline-offset-4 hover:underline"
            >
              e4 — see our approach
            </a>
          </div>
        </div>

        <div className="flex justify-center lg:justify-end">
          <ChessBoardIntro />
        </div>
      </div>
    </section>
  );
}