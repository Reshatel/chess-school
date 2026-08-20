'use client';

import { useLayoutEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';

/**
 * KnightMoveReveal
 * ------------------------------------------------------------------
 * The entrance moment for the Contact section. A knight glyph flies in
 * from off-screen and makes its characteristic move — two squares one
 * way, one square the other — and the section is uncovered in the same
 * bent path: a top panel peels open left-to-right as the knight crosses
 * it, then a bottom panel peels open top-to-bottom as the knight drops.
 * The knight "lands" with a squash and a small burst of square
 * fragments, like chips off the board.
 *
 * Driven the same way PricingSection drives its reveal: a single
 * scrubbed ScrollTrigger with onUpdate, imperatively setting values
 * from progress — no gsap.timeline()/toggleActions in the loop.
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const PARTICLE_ANGLES = [15, 55, 95, 135, 175, 205, 245, 285, 325, 355];

// Progress boundaries within the scrubbed range, 0→1.
const LEG1_END = 0.5; // knight crosses the top band
const LEG2_END = 0.82; // knight drops onto the landing point
const FADE_END = 1; // knight + overlay dissolve

const LAND_X = 58;
const LAND_Y = 78;
const RISE_Y = 22;

export default function KnightMoveReveal({
  sectionRef,
}: {
  sectionRef: React.RefObject<HTMLElement | null>;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const topPanelRef = useRef<HTMLDivElement>(null);
  const bottomPanelRef = useRef<HTMLDivElement>(null);
  const knightRef = useRef<HTMLSpanElement>(null);
  const particlesRef = useRef<(HTMLSpanElement | null)[]>([]);
  const hasLandedRef = useRef(false);

  useLayoutEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.set(knightRef.current, { left: '-15%', top: `${RISE_Y}%`, rotate: -8, opacity: 1, scaleX: 1, scaleY: 1 });
      gsap.set(topPanelRef.current, { scaleX: 1 });
      gsap.set(bottomPanelRef.current, { scaleY: 1 });
      gsap.set(overlayRef.current, { autoAlpha: 1 });
      gsap.set(particlesRef.current.filter(Boolean), { x: 0, y: 0, opacity: 0, scale: 0 });

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 80%',
        end: 'top 20%',
        scrub: 0.4,
        onUpdate: (self) => {
          const p = self.progress;

          if (p <= LEG1_END) {
            // Leg 1 — crossing the top band.
            const t = clamp01(p / LEG1_END);
            gsap.set(knightRef.current, {
              left: `${lerp(-15, LAND_X, t)}%`,
              top: `${RISE_Y}%`,
              rotate: lerp(-8, 6, t),
              scaleX: 1,
              scaleY: 1,
            });
            gsap.set(topPanelRef.current, { scaleX: 1 - t });
            gsap.set(bottomPanelRef.current, { scaleY: 1 });
            hasLandedRef.current = false;
          } else if (p <= LEG2_END) {
            // Leg 2 — dropping onto the landing point.
            const t = clamp01((p - LEG1_END) / (LEG2_END - LEG1_END));
            gsap.set(knightRef.current, {
              left: `${LAND_X}%`,
              top: `${lerp(RISE_Y, LAND_Y, t)}%`,
              rotate: lerp(6, -4, t),
              scaleX: lerp(1, 0.9, t),
              scaleY: lerp(1, 1.15, t),
            });
            gsap.set(topPanelRef.current, { scaleX: 0 });
            gsap.set(bottomPanelRef.current, { scaleY: 1 - t });

            if (t < 0.98) hasLandedRef.current = false;
          } else {
            // Landing + fade — fires the impact/particle burst once.
            const t = clamp01((p - LEG2_END) / (FADE_END - LEG2_END));
            gsap.set(knightRef.current, {
              left: `${LAND_X}%`,
              top: `${LAND_Y}%`,
              rotate: 0,
              scaleX: lerp(1.25, 1, clamp01(t / 0.4)),
              scaleY: lerp(0.7, 1, clamp01(t / 0.4)),
              opacity: 1 - clamp01((t - 0.6) / 0.4),
            });
            gsap.set(topPanelRef.current, { scaleX: 0 });
            gsap.set(bottomPanelRef.current, { scaleY: 0 });
            gsap.set(overlayRef.current, {
              autoAlpha: t >= 0.999 ? 0 : 1,
              pointerEvents: t >= 0.999 ? 'none' : 'auto',
            });

            if (!hasLandedRef.current) {
              hasLandedRef.current = true;
              particlesRef.current.forEach((el, i) => {
                if (!el) return;
                const angle = (PARTICLE_ANGLES[i] * Math.PI) / 180;
                const dist = 40 + Math.random() * 50;
                gsap.fromTo(
                  el,
                  { x: 0, y: 0, opacity: 1, scale: 1 },
                  {
                    x: Math.cos(angle) * dist,
                    y: Math.sin(angle) * dist - 10,
                    opacity: 0,
                    scale: 0.3,
                    duration: 0.55 + Math.random() * 0.2,
                    ease: 'power2.out',
                  }
                );
              });
            }
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [sectionRef]);

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    >
      <div ref={topPanelRef} className="absolute inset-x-0 top-0 h-[46%] origin-left bg-board-ebony">
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #F5F1E8 1px, transparent 1px), linear-gradient(to bottom, #F5F1E8 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      <div ref={bottomPanelRef} className="absolute inset-x-0 top-[46%] bottom-0 origin-top bg-board-ebony">
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #F5F1E8 1px, transparent 1px), linear-gradient(to bottom, #F5F1E8 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      <span
        ref={knightRef}
        className="absolute select-none font-serif text-[9vw] leading-none text-brass will-change-transform sm:text-[6vw]"
        style={{ transform: 'translate(-50%, -50%)' }}
      >
        ♞
      </span>

      <div className="absolute" style={{ left: `${LAND_X}%`, top: `${LAND_Y}%` }}>
        {PARTICLE_ANGLES.map((angle, i) => (
          <span
            key={angle}
            ref={(el) => {
              particlesRef.current[i] = el;
            }}
            className="absolute -left-1 -top-1 h-2 w-2 rounded-[2px] bg-brass/70"
          />
        ))}
      </div>
    </div>
  );
}