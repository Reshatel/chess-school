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

    // Даємо шрифтам/зображенням долетіти, тоді перераховуємо тригери —
    // інакше позиції start/end у ScrollTrigger лишаться з невірною висотою.
    const id = requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      ScrollTrigger.refresh();
    });

    return () => cancelAnimationFrame(id);
  }, []);

  return null;
}