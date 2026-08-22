'use client';

import { useLayoutEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import ContactForm from '@/components/ui/ContactForm';

const CONTACT_LINKS: { label: string; value: string; href?: string }[] = [
  { label: 'Email', value: 'hello@tempochess.academy', href: 'mailto:hello@tempochess.academy' },
  { label: 'Telegram', value: '@tempochess', href: 'https://t.me/tempochess' },
  { label: 'Location', value: 'Remote — sessions worldwide' },
];

const SOCIALS = [
  { label: 'Instagram', href: 'https://instagram.com' },
  { label: 'X', href: 'https://x.com' },
  { label: 'YouTube', href: 'https://youtube.com' },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// Частка загального скролу wrapper'а, що йде на сам "виїзд" панелі знизу
// нагору. Решта (SLIDE_END → 1) — на кінематографічну появу контенту,
// поки панель уже повністю накрила попередню секцію.
const SLIDE_END = 0.42;

/** Magnetic hover: link drifts toward the pointer, snaps back on leave. */
function useMagnetic(ref: React.RefObject<HTMLElement | null>, strength = 0.35) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      xTo(relX * strength);
      yTo(relY * strength);
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [ref, strength]);
}

function MagneticLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  useMagnetic(ref, 0.3);
  return (
    <a ref={ref} href={href} className={className}>
      {children}
    </a>
  );
}

export default function ContactSection() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const knightRef = useRef<HTMLSpanElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const hasRevealedRef = useRef(false);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Стартові стани
      gsap.set(panelRef.current, { yPercent: 100, rotateX: -10, scale: 0.94, transformOrigin: 'bottom center' });
      gsap.set('.reveal-line', { y: '120%', rotateZ: 5 });
      gsap.set('.reveal-fade', { opacity: 0, y: 30 });
      gsap.set(formRef.current, { opacity: 0, y: 50, scale: 0.95 });

      // Постійне "дихання" фонового світіння — не прив'язане до скролу
      gsap.to(glowRef.current, {
        scale: 1.15,
        opacity: 0.3,
        duration: 4,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        force3D: true,
      });

      // Паралакс гігантського коня — на весь діапазон wrapper'а
      gsap.fromTo(
        knightRef.current,
        { y: '20vh', rotation: -5 },
        {
          y: '-20vh',
          rotation: 5,
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.5,
          },
        }
      );

      // Головний драйвер: один scrub-триггер на весь wrapper.
      // 0 → SLIDE_END: панель виїжджає знизу і накриває попередню секцію.
      // SLIDE_END → 1: кінематографічна поява контенту (один раз).
      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: 'top bottom',
        end: 'bottom bottom',
        scrub: 0.6,
        onUpdate: (self) => {
          const p = self.progress;
          const slideT = clamp01(p / SLIDE_END);

          gsap.set(panelRef.current, {
            yPercent: 100 * (1 - slideT),
            rotateX: -10 * (1 - slideT),
            scale: 0.94 + 0.06 * slideT,
            boxShadow: `0 ${-60 * slideT}px ${100 * slideT}px ${-30 * slideT}px rgba(0,0,0,${0.55 * slideT})`,
          });

          if (p >= SLIDE_END && !hasRevealedRef.current) {
            hasRevealedRef.current = true;

            gsap.to('.reveal-line', {
              y: '0%',
              rotateZ: 0,
              duration: 1,
              stagger: 0.15,
              ease: 'power4.out',
              force3D: true,
            });
            gsap.to('.reveal-fade', {
              opacity: 1,
              y: 0,
              duration: 0.8,
              stagger: 0.1,
              ease: 'power3.out',
              force3D: true,
              delay: 0.25,
            });
            gsap.to(formRef.current, {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 1.2,
              ease: 'expo.out',
              force3D: true,
              delay: 0.4,
            });
          }
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="contact"
      ref={wrapperRef}
      className="relative z-30 -mt-[100vh] h-[240vh]"
      style={{ perspective: '1600px' }}
    >
      <div
        ref={panelRef}
        className="sticky top-0 flex h-screen w-full items-start overflow-y-auto overflow-x-hidden bg-board-ebony py-10 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:items-center sm:overflow-hidden sm:py-24 lg:py-40"
        style={{ willChange: 'transform' }}
      >
        {/* Film-grain texture — премium, static, cheap */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] opacity-[0.035] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />

        {/* Фонове світіння */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-20 blur-[150px]">
          <div
            ref={glowRef}
            className="h-[60vh] w-[60vw] rounded-full bg-brass/30 mix-blend-screen will-change-transform"
          />
        </div>

        {/* Величезний водяний знак фігури */}
        <span
          ref={knightRef}
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 bottom-0 select-none font-serif text-[40vw] leading-none text-board-ivory/[0.03] will-change-transform"
        >
          ♞
        </span>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 md:px-12 lg:px-20">
          <div className="grid items-center gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-24">
            <div className="flex flex-col lg:col-span-5">
              <div className="reveal-fade mb-4 flex items-center gap-4 sm:mb-8">
                <span className="h-px w-8 bg-brass" />
                <span className="font-mono text-xs uppercase tracking-[0.3em] text-brass">
                  The Endgame
                </span>
              </div>

              <h2 className="font-display text-5xl font-medium leading-[0.95] tracking-tight text-board-ivory sm:text-6xl lg:text-8xl">
                <div className="overflow-hidden pb-2">
                  <div className="reveal-line origin-bottom-left will-change-transform">Your</div>
                </div>
                <div className="overflow-hidden pb-2">
                  <div className="reveal-line origin-bottom-left text-board-ivory/40 will-change-transform">
                    Move.
                  </div>
                </div>
              </h2>

              <p className="reveal-fade mt-4 max-w-md font-body text-base leading-relaxed text-board-ivory/60 will-change-[opacity,transform] sm:mt-8 sm:text-lg">
                Tell us where your game stands and where you want it to go. We analyze every
                inquiry and reply within a day with a precise plan.
              </p>

              <div className="mt-6 flex flex-col gap-4 border-l border-board-ivory/10 pl-4 sm:mt-16 sm:gap-8 sm:pl-6">
                {CONTACT_LINKS.map((item, i) => (
                  <div
                    key={item.label}
                    className="reveal-fade group relative flex flex-col gap-1 will-change-[opacity,transform]"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-board-ivory/30">
                      0{i + 1} — {item.label}
                    </span>
                    {item.href ? (
                      <MagneticLink
                        href={item.href}
                        className="inline-block w-fit font-display text-xl text-board-ivory transition-colors duration-300 hover:text-brass"
                      >
                        {item.value}
                      </MagneticLink>
                    ) : (
                      <span className="font-display text-xl text-board-ivory">{item.value}</span>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-6 flex gap-6 border-t border-board-ivory/10 pt-4 sm:mt-16 sm:gap-8 sm:pt-8">
                {SOCIALS.map((s) => (
                  <MagneticLink
                    key={s.label}
                    href={s.href}
                    className="reveal-fade w-fit font-mono text-xs uppercase tracking-[0.2em] text-board-ivory/40 transition-colors hover:text-brass will-change-[opacity,transform]"
                  >
                    {s.label}
                  </MagneticLink>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div ref={formRef} className="relative mx-auto w-full max-w-2xl will-change-transform">
                <div className="absolute -left-2 -top-2 h-6 w-6 border-l border-t border-brass/40 sm:-left-4 sm:-top-4 sm:h-8 sm:w-8" />
                <div className="absolute -bottom-2 -right-2 h-6 w-6 border-b border-r border-brass/40 sm:-bottom-4 sm:-right-4 sm:h-8 sm:w-8" />

                <ContactForm />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}