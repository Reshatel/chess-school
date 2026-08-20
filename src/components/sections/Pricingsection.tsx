'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import PricingCard from '@/components/ui/PricingCard';
import BillingClock from '@/components/ui/BillingClock';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// Скільки частки скролу секції йде на розкриття напису — решта лишається
// на читання й вибір тарифу, поки панель ще запінена.
const OPEN_THRESHOLD = 0.45;

// Дірка-напис росте від ледь помітної до такої, що літери зливаються
// й повністю поглинають кришку.
const SCALE_FROM = 0.35;
const SCALE_TO = 34;

export type PricingTier = {
  id: string;
  /** Шаховий контроль часу у нотації "хвилини+інкремент" — реально означає темп/глибину плану. */
  notation: string;
  name: string;
  tagline: string;
  pricing:
    | { type: 'recurring'; monthly: number; annual: number }
    | { type: 'session'; session: number };
  features: string[];
  cta: string;
  featured?: boolean;
  /** Шахова нотація ходу як бейдж — '!!' для рекомендованого тарифу. */
  badge?: string;
};

const TIERS: PricingTier[] = [
  {
    id: 'bullet',
    notation: '1+0',
    name: 'Bullet',
    tagline: 'A single session to test the waters — no commitment, full attention.',
    pricing: { type: 'session', session: 45 },
    features: [
      '60-minute 1:1 session',
      'Position review sent as a PDF',
      'Book anytime, no subscription',
      'Works with any skill level',
    ],
    cta: 'Book a session',
  },
  {
    id: 'rapid',
    notation: '10+0',
    name: 'Rapid',
    tagline: 'Steady, structured coaching for players serious about improving.',
    pricing: { type: 'recurring', monthly: 220, annual: 2112 },
    features: [
      '4 × 60-minute sessions monthly',
      'Personalized curriculum tracking',
      'Weekly puzzle homework',
      'Priority scheduling',
      'Monthly progress report',
    ],
    cta: 'Start training',
    featured: true,
    badge: '!!',
  },
  {
    id: 'classical',
    notation: '90+30',
    name: 'Classical',
    tagline: 'Full academy immersion with a Master-level coach and tournament prep.',
    pricing: { type: 'recurring', monthly: 650, annual: 6240 },
    features: [
      'Unlimited weekly session access',
      '1:1 coaching with a Master-titled trainer',
      'Tournament preparation & post-mortems',
      'Direct messaging with your coach',
      'Access to the private study group',
    ],
    cta: 'Apply for admission',
  },
];

export default function PricingSection() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const maskGroupRef = useRef<SVGGElement>(null);
  const hasRevealedRef = useRef(false);

  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly');

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(maskGroupRef.current, { scale: SCALE_FROM, transformOrigin: '50% 50%' });
      gsap.set(overlayRef.current, { opacity: 1 });
      gsap.set('.pricing-card', { opacity: 0, y: 24 });

      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1,
        onUpdate: (self) => {
          const raw = clamp01(self.progress / OPEN_THRESHOLD);
          // легке прискорення ближче до кінця — літери "розганяються",
          // ніби фігура прискорюється в останній фазі ходу
          const eased = raw ** 1.35;
          const scale = SCALE_FROM + (SCALE_TO - SCALE_FROM) * eased;

          gsap.set(maskGroupRef.current, { scale });
          gsap.set(overlayRef.current, { opacity: 1 - raw ** 4 });

          if (raw >= 1 && !hasRevealedRef.current) {
            hasRevealedRef.current = true;
            gsap.to('.pricing-card', {
              opacity: 1,
              y: 0,
              duration: 0.8,
              stagger: 0.12,
              ease: 'power3.out',
            });
          }
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="pricing" className="relative z-20">
      <div ref={wrapperRef} className="relative h-[350vh]">
        <div
          ref={panelRef}
          style={{ backgroundColor: 'var(--color-felt)' }}
          className="sticky top-0 flex h-screen w-full flex-col items-center justify-center overflow-hidden px-6 py-20 shadow-[0_0_120px_rgba(28,27,24,0.5)] md:px-12 lg:px-20"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-4 font-mono text-sm uppercase tracking-[0.25em] text-brass">
              Membership
            </p>
            <h2 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.15] text-board-ivory">
              Pick your opening move.
            </h2>
          </div>

          <div className="mt-10">
            <BillingClock billing={billing} onChange={setBilling} />
          </div>

          <div className="mt-14 grid w-full max-w-6xl gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {TIERS.map((tier) => (
              <div key={tier.id} className="pricing-card">
                <PricingCard tier={tier} billing={billing} />
              </div>
            ))}
          </div>

          <p className="mt-10 max-w-md text-center font-mono text-[11px] uppercase tracking-[0.15em] text-board-ivory/40">
            No contracts. Resign the plan anytime.
          </p>

          {/* Кришка з дірою-написом: реальний дебютний рядок ("1.e4 e5 2.Nf3
              Nc6 3.Bb5" — іспанська партія) вирізаний у суцільній кришці як
              SVG-маска. Літери масштабуються від скролу й зрештою зливаються,
              поглинаючи всю кришку — панель "відкривається" крізь власний хід. */}
          <div ref={overlayRef} className="pointer-events-none absolute inset-0 z-20">
            <svg
              viewBox="0 0 1600 900"
              preserveAspectRatio="xMidYMid slice"
              className="h-full w-full"
            >
              <mask id="opening-move-mask" maskUnits="userSpaceOnUse">
                <rect x="0" y="0" width="1600" height="900" fill="white" />
                <g ref={maskGroupRef}>
                  <text
                    x="800"
                    y="450"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="font-mono"
                    fontSize="88"
                    letterSpacing="2"
                    fill="black"
                  >
                    1.e4 e5 2.Nf3 Nc6 3.Bb5
                  </text>
                </g>
              </mask>
              <rect
                x="0"
                y="0"
                width="1600"
                height="900"
                fill="var(--color-board-ebony)"
                mask="url(#opening-move-mask)"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}