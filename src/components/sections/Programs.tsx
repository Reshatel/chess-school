'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import PieceIcon from '@/components/ui/PieceIcon';

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const SLIDE_THRESHOLD = 0.5;
const HIGHLIGHT_DELAY = 0.2;

const PROGRAM_LEVELS = [
  {
    id: 'beginner',
    piece: 'pawn' as const,
    points: 1,
    title: 'Beginner',
    audience: 'New to chess, ages 6+',
    format: 'Group lessons, once a week',
    skills: 'Piece movement, basic tactics, chess etiquette',
    duration: '8 weeks',
  },
  {
    id: 'intermediate',
    piece: 'knight' as const,
    points: 3,
    title: 'Intermediate',
    audience: 'Knows the rules, some tournament exposure',
    format: 'Small groups, twice a week',
    skills: 'Opening principles, tactical patterns, endgame basics',
    duration: '12 weeks',
  },
  {
    id: 'advanced',
    piece: 'rook' as const,
    points: 5,
    title: 'Advanced',
    audience: 'Club-level players seeking depth',
    format: 'Semi-private, twice a week + game reviews',
    skills: 'Positional strategy, calculation, opening repertoire',
    duration: '16 weeks',
  },
  {
    id: 'tournament',
    piece: 'queen' as const,
    points: 9,
    title: 'Tournament',
    audience: 'Competitive players preparing for rated events',
    format: 'One-on-one coaching and sparring',
    skills: 'Deep preparation, psychological resilience, tournament nerve',
    duration: 'Ongoing, season-based',
  },
];

export default function Programs() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null); 
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  
  const scaleSettersRef = useRef<Array<(value: number) => void>>([]);
  const liftSettersRef = useRef<Array<(value: number) => void>>([]);
  
  const hasRevealedRef = useRef(false);
  const scrollActiveRef = useRef(-1);

  const [scrollActiveIndex, setScrollActiveIndex] = useState(-1);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [mobileCardIndex, setMobileCardIndex] = useState(0);

  const activeIndex = hoverIndex ?? scrollActiveIndex;

  useLayoutEffect(() => {
    const cleanupFns: Array<() => void> = [];

    const ctx = gsap.context(() => {
      const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

      gsap.set(panelRef.current, { xPercent: 100 });
      gsap.set('.program-card', { 
        opacity: 0, 
        y: 80, 
        scale: 0.9,
        rotateX: -15, 
        transformPerspective: 1000 
      });

      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1,
        onUpdate: (self) => {
          const progress = self.progress;

          if (panelRef.current) {
             const slideT = clamp01(progress / SLIDE_THRESHOLD);
             gsap.set(panelRef.current, { xPercent: 100 * (1 - slideT) });
          }

          if (progress >= SLIDE_THRESHOLD * 0.8 && !hasRevealedRef.current) {
            hasRevealedRef.current = true;
            gsap.to('.program-card', {
              opacity: 1,
              y: 0,
              scale: 1,
              rotateX: 0,
              duration: 1.4,
              stagger: 0.15,
              ease: 'expo.out',
            });
          }

          const highlightStart = SLIDE_THRESHOLD + HIGHLIGHT_DELAY;
          let nextIndex = -1;
          if (progress >= highlightStart) {
            const highlightT = clamp01((progress - highlightStart) / (1 - highlightStart));
            nextIndex = Math.min(
              PROGRAM_LEVELS.length - 1,
              Math.floor(highlightT * PROGRAM_LEVELS.length)
            );
          }
          if (nextIndex !== scrollActiveRef.current) {
            scrollActiveRef.current = nextIndex;
            setScrollActiveIndex(nextIndex);
          }
        },
      });

      if (canHover) {
        cardRefs.current.forEach((card, i) => {
          if (!card) return;

          const setRotateX = gsap.quickTo(card, 'rotateX', { duration: 0.6, ease: 'power3.out' });
          const setRotateY = gsap.quickTo(card, 'rotateY', { duration: 0.6, ease: 'power3.out' });
          
          scaleSettersRef.current[i] = gsap.quickTo(card, 'scale', { duration: 0.7, ease: 'expo.out' });
          liftSettersRef.current[i] = gsap.quickTo(card, 'y', { duration: 0.7, ease: 'expo.out' });

          const handleMove = (e: MouseEvent) => {
            const rect = card.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width; 
            const py = (e.clientY - rect.top) / rect.height; 
            
            setRotateX((py - 0.5) * -24); 
            setRotateY((px - 0.5) * 24);

            card.style.setProperty('--mouse-x', `${px * 100}%`);
            card.style.setProperty('--mouse-y', `${py * 100}%`);
          };

          const handleEnter = () => setHoverIndex(i);
          const handleLeave = () => {
            setRotateX(0);
            setRotateY(0);
            setHoverIndex(null);
            card.style.setProperty('--mouse-x', `-100%`);
            card.style.setProperty('--mouse-y', `-100%`);
          };

          card.addEventListener('mousemove', handleMove);
          card.addEventListener('mouseenter', handleEnter);
          card.addEventListener('mouseleave', handleLeave);
          
          cleanupFns.push(() => {
            card.removeEventListener('mousemove', handleMove);
            card.removeEventListener('mouseenter', handleEnter);
            card.removeEventListener('mouseleave', handleLeave);
          });
        });
      } else {
        cardRefs.current.forEach((card) => {
          if (!card) return;
          gsap.set(card, { rotateX: 0, rotateY: 0 });
        });
      }
    }, wrapperRef);

    return () => {
      cleanupFns.forEach((fn) => fn());
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    if (activeIndex === -1) return;

    scaleSettersRef.current.forEach((setScale, i) => {
      setScale?.(i === activeIndex ? 1.04 : 1);
    });
    
    liftSettersRef.current.forEach((setLift, i) => {
      setLift?.(i === activeIndex ? -12 : 0);
    });

    if (window.innerWidth < 1024 && gridRef.current) {
      const container = gridRef.current;
      const activeCard = cardRefs.current[activeIndex];
      if (activeCard) {
        const scrollLeft = activeCard.offsetLeft - (container.offsetWidth / 2) + (activeCard.offsetWidth / 2);
        container.scrollTo({
          left: scrollLeft,
          behavior: 'smooth'
        });
      }
    }
  }, [activeIndex]);

  const handleGridScroll = () => {
    const container = gridRef.current;
    if (!container) return;
    const card = cardRefs.current[0];
    if (!card) return;
    const cardWidth = card.offsetWidth + 24; // 24 = gap-6
    const idx = Math.round(container.scrollLeft / cardWidth);
    setMobileCardIndex(Math.min(PROGRAM_LEVELS.length - 1, Math.max(0, idx)));
  };

  const handlePanelMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    if (glowRef.current) {
      glowRef.current.style.background = `radial-gradient(800px circle at ${x}% ${y}%, rgba(168,130,61,0.08), transparent 70%)`;
    }
  };

  return (
    <section id="programs" className="relative z-10 -mt-[100vh]">
      <div ref={wrapperRef} className="relative h-[360vh]">
        <div
          ref={panelRef}
          onMouseMove={handlePanelMouseMove}
          className="sticky top-0 flex h-dvh w-full flex-col justify-center bg-board-ivory px-4 py-8 shadow-[-30px_0_80px_-30px_rgba(28,27,24,0.35)] sm:px-6 sm:py-10 md:px-12 lg:overflow-hidden lg:px-20 lg:py-20"
        >
          <div className="pointer-events-none absolute inset-0 opacity-[0.03] mix-blend-multiply" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }} />

          <span
            aria-hidden
            className="pointer-events-none absolute bottom-[-8%] left-1/2 -translate-x-1/2 select-none font-display text-[72vw] leading-none text-board-ebony/[0.04] lg:left-auto lg:translate-x-0 lg:-bottom-[10%] lg:-right-[6%] lg:text-[46vw] lg:text-board-ebony/[0.035]"
          >
            ♛
          </span>
          <div ref={glowRef} aria-hidden className="pointer-events-none absolute inset-0 transition-opacity duration-500" />

          <div className="relative z-10">
            <p className="mb-2 font-mono text-xs uppercase tracking-[0.25em] text-brass md:mb-4 md:text-sm">
              Programs
            </p>
            <h2 className="max-w-2xl font-display text-[clamp(1.5rem,4vw,3.25rem)] font-medium leading-[1.15] text-board-ebony">
              Every player starts as a pawn. Not everyone learns to see like a queen.
            </h2>

            {/* ОСЬ ГОЛОВНА ЗМІНА: Додано pt-10 pb-16 для простору по вертикалі та -mx-6 px-6 для скролу "від краю до краю" на мобільному */}
            <div
              ref={gridRef}
              onScroll={handleGridScroll}
              className="relative flex w-full snap-x snap-mandatory flex-row gap-6 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden mt-5 py-6 -mx-6 px-6 sm:-mx-8 sm:px-8 md:-mx-12 md:px-12 lg:grid lg:grid-cols-4 lg:overflow-visible lg:mx-auto lg:mt-14 lg:max-w-7xl lg:px-0 lg:py-0 lg:[perspective:1200px]"
            >
              {PROGRAM_LEVELS.map((level, i) => {
                const isActive = i === activeIndex;
                const isHovered = hoverIndex === i;
                
                return (
                  <div
                    key={level.id}
                    ref={(el) => { cardRefs.current[i] = el; }}
                    style={{ '--mouse-x': '-100%', '--mouse-y': '-100%' } as React.CSSProperties}
                    className={`program-card group relative w-[78vw] shrink-0 snap-center sm:w-[320px] lg:w-auto overflow-hidden rounded-xl border p-5 sm:p-6 lg:p-8 transition-colors duration-700 [transform-style:preserve-3d] ${
                      isActive
                        ? 'z-10 border-brass/40 bg-felt shadow-[0_6px_20px_-2px_rgba(28,27,24,0.35)] lg:shadow-[0_30px_60px_-20px_rgba(28,27,24,0.6)]'
                        : 'border-board-ebony/10 bg-paper shadow-sm'
                    }`}
                  >
                    <div 
                      className="pointer-events-none absolute inset-0 z-50 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      style={{
                        background: isActive 
                          ? 'radial-gradient(circle at var(--mouse-x) var(--mouse-y), rgba(255,255,255,0.12) 0%, transparent 60%)'
                          : 'radial-gradient(circle at var(--mouse-x) var(--mouse-y), rgba(168,130,61,0.08) 0%, transparent 60%)'
                      }}
                    />

                    <div className="relative z-10 [transform:translateZ(30px)] transition-transform duration-500 ease-out">
                      <span
                        className={`absolute right-0 top-0 font-mono text-[11px] uppercase tracking-[0.15em] transition-colors duration-500 ${
                          isActive ? 'text-board-ivory/50' : 'text-board-ebony/40'
                        }`}
                      >
                        {level.points} pt
                      </span>

                      <div
                        className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full border transition-all duration-700 sm:h-20 sm:w-20 lg:h-24 lg:w-24 ${
                          isActive
                            ? 'border-board-ivory/30 bg-board-ivory/5 shadow-[0_0_30px_rgba(246,243,234,0.1)]'
                            : 'border-brass/30 bg-board-ivory'
                        }`}
                        style={{ transform: isHovered ? 'translateZ(20px)' : 'translateZ(0px)' }}
                      >
                        <PieceIcon
                          type={level.piece}
                          fill={isActive ? '#f6f3ea' : 'var(--color-brass)'}
                          className={`h-8 w-8 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:h-10 sm:w-10 lg:h-12 lg:w-12 ${
                            isActive ? 'scale-110 drop-shadow-md' : ''
                          }`}
                        />
                      </div>

                      <h3
                        className={`mt-4 text-center font-display text-xl font-medium transition-colors duration-500 lg:mt-6 lg:text-2xl ${
                          isActive ? 'text-board-ivory' : 'text-board-ebony'
                        }`}
                      >
                        {level.title}
                      </h3>

                      <div
                        className={`mx-auto mt-4 h-[2px] w-full overflow-hidden transition-colors duration-500 ${
                          isActive ? 'bg-board-ivory/20' : 'bg-board-ebony/10'
                        }`}
                      >
                        <div
                          className="h-full bg-brass transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]"
                          style={{ 
                            width: '100%', 
                            transform: `translateX(-${100 - (level.points / 9) * 100}%)` 
                          }}
                        />
                      </div>

                      <dl
                        className={`mt-4 space-y-3 font-body text-sm transition-colors duration-500 lg:mt-6 lg:space-y-4 ${
                          isActive ? 'text-board-ivory/80' : 'text-board-ebony/75'
                        }`}
                      >
                        {[
                          { label: 'For', value: level.audience },
                          { label: 'Format', value: level.format },
                          { label: 'Focus', value: level.skills },
                          { label: 'Duration', value: level.duration },
                        ].map((item) => (
                          <div key={item.label}>
                            <dt
                              className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors duration-500 ${
                                isActive ? 'text-board-ivory/45' : 'text-board-ebony/40'
                              }`}
                            >
                              {item.label}
                            </dt>
                            <dd className="mt-1 leading-relaxed">{item.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination dots — mobile only */}
            <div className="mt-3 flex justify-center gap-2 lg:hidden">
              {PROGRAM_LEVELS.map((level, i) => (
                <button
                  key={level.id}
                  aria-label={`Go to ${level.title}`}
                  onClick={() => {
                    const container = gridRef.current;
                    const card = cardRefs.current[i];
                    if (!container || !card) return;
                    const scrollLeft =
                      card.offsetLeft - container.offsetWidth / 2 + card.offsetWidth / 2;
                    container.scrollTo({ left: scrollLeft, behavior: 'smooth' });
                  }}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === mobileCardIndex ? 'w-5 bg-brass' : 'w-1.5 bg-board-ebony/20'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}