'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import CoachRadar from '@/components/ui/CoachRadar';
import type { Coach } from '@/lib/coaches';

type CoachDossierProps = {
  coach: Coach | null;
  onClose: () => void;
};

export default function CoachDossier({ coach, onClose }: CoachDossierProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!coach) return;

    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    const ctx = gsap.context(() => {
      gsap.fromTo(rootRef.current, { opacity: 0 }, { opacity: 1, duration: 0.4 });
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 24, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'power3.out', delay: 0.05 }
      );
    }, rootRef);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
      ctx.revert();
    };
  }, [coach, onClose]);

  if (!coach) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-board-ebony/90 p-4 opacity-0 backdrop-blur-md md:p-10"
      role="dialog"
      aria-modal="true"
      aria-label={`${coach.name} profile`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="relative grid w-full max-w-5xl gap-10 rounded-lg border border-brass/20 bg-walnut p-8 md:grid-cols-[1.05fr_1fr] md:p-12"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close profile"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-board-ivory/15 font-mono text-board-ivory/60 transition-colors hover:border-brass/50 hover:text-brass"
        >
          ✕
        </button>

        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-brass">{coach.title}</p>
          <h3 className="mt-3 font-display text-4xl font-medium text-board-ivory md:text-5xl">
            {coach.name}
          </h3>

          <div className="mt-6 relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-brass/40 bg-board-ebony shadow-lg md:h-28 md:w-28">
            {/* @ts-ignore - тимчасово, поки ви не додасте поле avatar в type Coach */}
            {coach.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                // Формуємо правильний шлях до папки public/coaches
                // @ts-ignore
                src={`/coaches/${coach.avatar}`}
                alt={coach.name}
                className="h-full w-full object-cover mix-blend-luminosity opacity-90 transition-all duration-500 hover:mix-blend-normal hover:opacity-100"
              />
            ) : (
              <span className="font-display text-4xl text-brass/50">
                {coach.name.charAt(0)}
              </span>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 font-mono text-xs uppercase tracking-wide text-board-ivory/45">
            <span>{coach.rating} Elo</span>
            <span>{coach.years}+ years coaching</span>
            <span>{coach.students}+ students trained</span>
          </div>

          <p className="mt-8 max-w-md font-body text-base leading-relaxed text-board-ivory/70">
            {coach.bio}
          </p>

          <div className="mt-8 flex flex-wrap gap-2">
            {coach.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-brass/30 px-3 py-1 font-mono text-[10px] uppercase tracking-wide text-brass"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center justify-center border-t border-board-ivory/10 pt-8 md:border-l md:border-t-0 md:pl-10 md:pt-0">
          <p className="mb-2 font-mono text-xs uppercase tracking-[0.25em] text-board-ivory/40">
            Style Radar
          </p>
          <CoachRadar profile={coach.styleProfile} />
        </div>
      </div>
    </div>
  );
}