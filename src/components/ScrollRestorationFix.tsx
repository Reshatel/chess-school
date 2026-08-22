'use client';

import { useEffect } from 'react';
import { ScrollTrigger } from '@/lib/gsap';

export default function ScrollRestorationFix() {
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    // Скидаємо ДО того, як Lenis/ScrollTrigger встигнуть виміряти layout.
    window.scrollTo(0, 0);

    // Wait for fonts + images to settle before recalculating trigger positions.
    // A single rAF is too early on mobile — use document.fonts.ready so
    // layout heights are final when ScrollTrigger.refresh() runs.
    let rafId: number;
    document.fonts.ready.then(() => {
      window.scrollTo(0, 0);
      rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
    });

    return () => cancelAnimationFrame(rafId);
  }, []);

  return null;
}