'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { gsap } from '@/lib/gsap';
import type { Coach } from '@/lib/coaches';

const PIECE_GLYPH: Record<Coach['piece'], string> = {
  queen: '♛',
  knight: '♞',
  bishop: '♝',
};

type CoachCardProps = {
  coach: Coach;
  onOpen: (id: string) => void;
};

export default function CoachCard({ coach, onOpen }: CoachCardProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLButtonElement>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const photoClass = `coach-photo-${coach.id}`;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;

    gsap.to(innerRef.current, {
      rotateX: relY * -6,
      rotateY: relX * 8,
      duration: 0.5,
      ease: 'power3.out',
    });
    // легкий паралакс самого фото всередині фіксованого фрейму картки
    gsap.to(`.${photoClass}`, { x: relX * -12, y: relY * -12, duration: 0.6, ease: 'power3.out' });
  };

  const handleLeave = () => {
    gsap.to(innerRef.current, { rotateX: 0, rotateY: 0, duration: 0.6, ease: 'power3.out' });
    gsap.to(`.${photoClass}`, { x: 0, y: 0, duration: 0.6, ease: 'power3.out' });
  };

  return (
    <div ref={wrapRef} onMouseMove={handleMove} onMouseLeave={handleLeave} style={{ perspective: 1000 }}>
      <button
        type="button"
        ref={innerRef}
        onClick={() => onOpen(coach.id)}
        style={{ transformStyle: 'preserve-3d' }}
        className="group relative block w-full overflow-hidden rounded-lg border border-brass/15 bg-board-ebony text-left transition-colors duration-300 hover:border-brass/40"
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden">
          {!imgFailed ? (
            <Image
              src={coach.photo}
              alt={coach.name}
              fill
              sizes="(min-width: 768px) 33vw, 90vw"
              className={`${photoClass} scale-[1.1] object-cover object-top transition-transform duration-700 group-hover:scale-[1.16]`}
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div
              className={`${photoClass} flex h-full w-full items-center justify-center bg-gradient-to-br from-felt via-board-ebony to-walnut`}
            >
              <span className="font-display text-8xl font-medium text-board-ivory/15">
                {coach.name.charAt(0)}
              </span>
            </div>
          )}

          {/* duotone-тонування — щоб фото різної якості/освітлення
              читались як одна консистентна серія */}
          <div className="pointer-events-none absolute inset-0 bg-board-ebony opacity-55 mix-blend-color" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-board-ebony via-board-ebony/15 to-transparent" />

          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-4 select-none font-serif text-brass/60"
            style={{ fontSize: 32 }}
          >
            {PIECE_GLYPH[coach.piece]}
          </span>
        </div>

        <div className="relative p-7">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-brass">{coach.title}</p>
          <h3 className="mt-3 font-display text-2xl text-board-ivory md:text-3xl">{coach.name}</h3>
          <p className="mt-3 max-w-xs font-body text-sm text-board-ivory/60">{coach.tagline}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            {coach.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-board-ivory/15 px-3 py-1 font-mono text-[10px] uppercase tracking-wide text-board-ivory/50"
              >
                {tag}
              </span>
            ))}
          </div>

          <span className="mt-7 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-brass">
            View profile
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </span>
        </div>
      </button>
    </div>
  );
}