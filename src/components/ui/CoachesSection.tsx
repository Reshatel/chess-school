'use client';

import { useState } from 'react';
import ChessboardWipe from '@/components/ui/ChessboardWipe';
import CoachCard from '@/components/ui/CoachCard';
import CoachDossier from '@/components/ui/CoachDossier';
import { COACHES } from '@/lib/coaches';

export default function CoachesSection() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeCoach = COACHES.find((c) => c.id === activeId) ?? null;

  return (
    <section id="coaches" className="relative bg-board-ebony">
      <ChessboardWipe>
        <div className="flex h-full flex-col items-center justify-center px-6 text-center">
          <p className="mb-4 font-mono text-sm uppercase tracking-[0.25em] text-brass">
            The Coaches
          </p>
          <h2 className="max-w-3xl font-display text-[clamp(2rem,4.5vw,3.5rem)] font-medium leading-[1.15] text-board-ivory">
            Three styles. One standard of rigor.
          </h2>
        </div>
      </ChessboardWipe>

      <div className="relative z-10 mx-auto max-w-6xl px-6 pb-32 pt-20 md:px-12 lg:px-20">
        <div className="grid gap-10 md:grid-cols-3">
          {COACHES.map((coach) => (
            <CoachCard key={coach.id} coach={coach} onOpen={setActiveId} />
          ))}
        </div>
      </div>

      {/* key на id тренера — форсує ремаунт модалки при перемиканні
          між тренерами, щоб анімація графа програвалась заново, а
          strokeDashoffset не залишався в стані попереднього коуча */}
      <CoachDossier key={activeId} coach={activeCoach} onClose={() => setActiveId(null)} />
    </section>
  );
}