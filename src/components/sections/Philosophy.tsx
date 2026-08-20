'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import PhilosophyBoard, { FRAMES } from '@/components/ui/PhilosophyBoard';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const IVORY = '#f6f3ea';
const FELT = '#2f4739';
const EBONY = '#1c1b18';
const BRASS = '#a8823d';

export default function Philosophy() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const notRef = useRef<HTMLSpanElement>(null);
  const punchlineRef = useRef<HTMLParagraphElement>(null);
  const boardWrapRef = useRef<HTMLDivElement>(null);

  const paraPart1Ref = useRef<HTMLSpanElement>(null);
  const paraPart2Ref = useRef<HTMLSpanElement>(null);
  const paraHighlightRef = useRef<HTMLSpanElement>(null);

  const [boardProgress, setBoardProgress] = useState(0);
  const [boardScale, setBoardScale] = useState(1);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Тільки opacity, без рухів y чи scale для тексту
      gsap.set(headlineRef.current, { opacity: 0 });
      gsap.set(notRef.current, { opacity: 0 });
      gsap.set(punchlineRef.current, { opacity: 0 });
      gsap.set(boardWrapRef.current, { opacity: 0 });
      gsap.set([paraPart1Ref.current, paraPart2Ref.current, paraHighlightRef.current], { opacity: 0 });

      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.8, // Можете збільшити до 1.5 - 1.8 для ще більшої плавності
        onUpdate: (self) => {
          const progress = self.progress;

          // Проява дошки
          const boardRevealT = clamp01(progress / 0.12);
          gsap.set(boardWrapRef.current, { opacity: boardRevealT });

          // Проява заголовка
          gsap.set(headlineRef.current, { opacity: clamp01(progress / 0.22) });

          // Поступова проява абзацу
          const p1T = clamp01((progress - 0.08) / 0.12);
          gsap.set(paraPart1Ref.current, { opacity: p1T });

          const p2T = clamp01((progress - 0.15) / 0.18);
          gsap.set([paraPart2Ref.current, paraHighlightRef.current], { opacity: p2T });

          // ОНОВЛЕНИЙ ТАЙМІНГ ДОШКИ: 0.3 → 0.75 (завершується раніше для паузи)
          const boardT = clamp01((progress - 0.3) / 0.45);
          setBoardProgress(boardT);
          
          // Синхронізований наїзд камери
          setBoardScale(1 + 0.07 * clamp01((progress - 0.35) / 0.4));

          const mateThreshold = 7 / FRAMES.length;
          const mateT = clamp01((boardT - mateThreshold) / (1 - mateThreshold));
          
          // Проява фінальних слів
          gsap.set(notRef.current, { opacity: mateT });
          gsap.set(punchlineRef.current, { opacity: mateT });
          
          // Зміна кольорів фону та заголовка
          gsap.set(sceneRef.current, {
            backgroundColor: gsap.utils.interpolate(IVORY, FELT, mateT),
          });
          gsap.set(headlineRef.current, {
            color: gsap.utils.interpolate(EBONY, IVORY, mateT),
          });

          // Магія кольорів абзацу
          gsap.set([paraPart1Ref.current, paraPart2Ref.current], {
            color: gsap.utils.interpolate(
              'rgba(28,27,24,0.7)', 
              'rgba(246,243,234,0.5)', 
              mateT
            ),
          });
          
          gsap.set(paraHighlightRef.current, {
            color: gsap.utils.interpolate(
              'rgba(28,27,24,0.7)', 
              BRASS, 
              mateT
            ),
          });
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="philosophy" className="relative bg-paper">
      {/* ОНОВЛЕНА ВИСОТА СЕКЦІЇ */}
      <div ref={wrapperRef} className="relative h-[380vh]">
        <div
          ref={sceneRef}
          className="sticky top-0 flex h-screen items-center overflow-hidden px-6 md:px-12 lg:px-20"
        >
          <div className="mx-auto flex w-full max-w-3xl flex-col items-center text-center">
            <p className="mb-6 font-mono text-sm uppercase tracking-[0.25em] text-brass">
              Philosophy
            </p>

            <h2
              ref={headlineRef}
              className="font-display text-[clamp(2rem,4.5vw,3.75rem)] font-medium leading-[1.15] text-board-ebony"
            >
              Chess is <span ref={notRef} className="inline-block text-brass"> not {'  ㅤ'}</span>
              about the move.
            </h2>

            <p
              ref={punchlineRef}
              className="mt-3 font-display text-[clamp(1.5rem,3vw,2.5rem)] italic text-brass"
            >
              It&rsquo;s about what you see before it.
            </p>

            <div ref={boardWrapRef} className="mt-14 md:mt-16">
              <PhilosophyBoard progress={boardProgress} scale={boardScale} />
            </div>

            <p className="mt-14 max-w-xl text-left font-body text-lg leading-relaxed">
              <span ref={paraPart1Ref}>
                We don&rsquo;t teach openings by heart. We teach the habit of
                looking one layer deeper —{' '}
              </span>
              <span ref={paraPart2Ref}>
                the discipline behind concentration, memory, logic, and the patience to wait for{' '}
              </span>
              <span ref={paraHighlightRef} className="font-medium">
                the right moment.
              </span>
            </p>
            
          </div>
        </div>
      </div>
    </section>
  );
}