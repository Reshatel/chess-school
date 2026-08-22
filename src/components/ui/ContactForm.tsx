'use client';

import { useState, useRef, useEffect, type FormEvent } from 'react';

export default function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'sent'>('idle');
  const [hasSignature, setHasSignature] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasRectRef = useRef<DOMRect | null>(null);

  // Рефи для "Пружинної фізики" (Lazy Brush) + midpoint-згладжування
  const pointerRef = useRef({ x: 0, y: 0, isDown: false });
  const springRef = useRef({ x: 0, y: 0, lastX: 0, lastY: 0 });
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#E8C468';
        ctx.shadowColor = 'rgba(212, 175, 55, 0.45)';
        ctx.shadowBlur = 5;
      }
    }

    return () => cancelAnimationFrame(frameRef.current);
  }, []);

  const getCoordinates = (e: React.PointerEvent) => {
    if (!canvasRectRef.current) return { x: 0, y: 0 };
    return {
      x: e.clientX - canvasRectRef.current.left,
      y: e.clientY - canvasRectRef.current.top,
    };
  };

  // Головний цикл малювання — тепер з ink-glow і quadratic-згладжуванням,
  // замість сирих lineTo-відрізків між кадрами (звідси відчуття "Paint").
  const drawLoop = () => {
    const p = pointerRef.current;
    const s = springRef.current;

    const dx = p.x - s.x;
    const dy = p.y - s.y;
    const dist = Math.hypot(dx, dy);

    if (!p.isDown && dist < 0.5) {
      return;
    }

    const TENSION = 0.3;
    s.x += dx * TENSION;
    s.y += dy * TENSION;

    const midX = (s.lastX + s.x) / 2;
    const midY = (s.lastY + s.y) / 2;

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      // Продовжуємо ОДИН накопичувальний шлях (без beginPath щокадру) —
      // тінь і товщина застосовуються до всієї лінії разом, тому стики
      // між кадрами не дають "намиста".
      ctx.lineWidth = 2.5;
      ctx.quadraticCurveTo(s.lastX, s.lastY, midX, midY);
      ctx.stroke();
    }

    s.lastX = s.x;
    s.lastY = s.y;

    frameRef.current = requestAnimationFrame(drawLoop);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);

    const canvas = canvasRef.current;
    if (!canvas) return;

    canvasRectRef.current = canvas.getBoundingClientRect();
    const coords = getCoordinates(e);

    pointerRef.current = { x: coords.x, y: coords.y, isDown: true };
    springRef.current = {
      x: coords.x, y: coords.y,
      lastX: coords.x, lastY: coords.y,
    };

    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Малюємо стартову крапку окремим коротким штрихом...
      ctx.beginPath();
      ctx.arc(coords.x, coords.y, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = '#E8C468';
      ctx.fill();

      // ...а тоді відкриваємо ОДИН шлях, який drawLoop лише продовжує —
      // ніколи не викликаємо beginPath() знову для цього штриха.
      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
    }

    if (!hasSignature) setHasSignature(true);

    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(drawLoop);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!pointerRef.current.isDown) return;
    const coords = getCoordinates(e);
    pointerRef.current.x = coords.x;
    pointerRef.current.y = coords.y;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointerRef.current.isDown = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setHasSignature(false);
      pointerRef.current.isDown = false;
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!hasSignature) return;
    setStatus('sent');
  };

  if (status === 'sent') {
    return (
      <div className="flex w-full flex-col items-center justify-center rounded-2xl border border-board-ivory/10 bg-board-ebony/40 px-8 py-24 text-center backdrop-blur-xl transition-all duration-700">
        <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-brass/30 bg-brass/5 shadow-[0_0_30px_rgba(212,175,55,0.15)]">
          <span className="font-serif text-3xl text-brass" aria-hidden="true">
            ♞
          </span>
        </div>
        <h3 className="font-display text-3xl tracking-wide text-board-ivory md:text-4xl">
          Move recorded.
        </h3>
        <p className="mt-4 max-w-sm font-body text-base text-board-ivory/60">
          The board is set. We analyze every inquiry and will reply within 24 hours.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="relative w-full rounded-2xl border border-board-ivory/10 bg-board-ebony/50 p-5 shadow-2xl backdrop-blur-xl sm:p-8 lg:p-12"
    >
      <div className="mb-6 flex items-center justify-between sm:mb-10">
        <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-board-ivory/40">
          Make Contact
        </span>
        <span className="font-serif text-xl text-brass opacity-80" aria-hidden="true">
          ♞
        </span>
      </div>

      <div className="flex flex-col gap-5 sm:gap-8">
        <label className="group relative block cursor-text">
          <input
            type="text"
            name="name"
            required
            placeholder=" "
            className="peer w-full border-b border-board-ivory/20 bg-transparent pb-3 pt-6 font-display text-lg text-board-ivory outline-none sm:text-xl transition-colors focus:border-brass"
          />
          <span className="pointer-events-none absolute left-0 top-6 font-mono text-[11px] uppercase tracking-[0.2em] text-board-ivory/40 transition-all duration-300 peer-focus:-translate-y-6 peer-focus:text-[10px] peer-focus:text-brass peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:text-[10px] peer-[:not(:placeholder-shown)]:text-board-ivory/60">
            01 — Name
          </span>
        </label>

        <label className="group relative block cursor-text">
          <input
            type="email"
            name="email"
            required
            placeholder=" "
            className="peer w-full border-b border-board-ivory/20 bg-transparent pb-3 pt-6 font-display text-lg text-board-ivory outline-none sm:text-xl transition-colors focus:border-brass"
          />
          <span className="pointer-events-none absolute left-0 top-6 font-mono text-[11px] uppercase tracking-[0.2em] text-board-ivory/40 transition-all duration-300 peer-focus:-translate-y-6 peer-focus:text-[10px] peer-focus:text-brass peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:text-[10px] peer-[:not(:placeholder-shown)]:text-board-ivory/60">
            02 — Email
          </span>
        </label>

        <label className="group relative block cursor-text">
          <textarea
            name="message"
            required
            rows={3}
            placeholder=" "
            className="peer mt-2 w-full resize-none border-b border-board-ivory/20 bg-transparent pb-3 pt-6 font-display text-xl leading-relaxed text-board-ivory outline-none transition-colors focus:border-brass"
          />
          <span className="pointer-events-none absolute left-0 top-6 font-mono text-[11px] uppercase tracking-[0.2em] text-board-ivory/40 transition-all duration-300 peer-focus:-translate-y-6 peer-focus:text-[10px] peer-focus:text-brass peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:text-[10px] peer-[:not(:placeholder-shown)]:text-board-ivory/60">
            03 — Message
          </span>
        </label>

        <div className="relative pt-4">
          <span className="mb-4 block font-mono text-[11px] uppercase tracking-[0.2em] text-board-ivory/40">
            04 — Signature
          </span>
          <div className="group relative overflow-hidden rounded-xl border border-board-ivory/20 bg-black/20 transition-colors focus-within:border-brass hover:border-board-ivory/40">
            {!hasSignature && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="font-serif text-2xl italic text-board-ivory/10">
                  Sign here
                </span>
              </div>
            )}

            {/* тонка лінія підпису, як на чеку — суто декоративна */}
            <div className="pointer-events-none absolute inset-x-8 top-[68%] border-t border-dashed border-board-ivory/15" />

            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="h-[140px] w-full cursor-crosshair touch-none sm:h-[220px]"
            />

            {hasSignature && (
              <button
                type="button"
                onClick={clearSignature}
                className="absolute right-3 top-3 rounded-md bg-board-ebony px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-board-ivory/50 transition-colors hover:text-brass"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={!hasSignature}
        className="group mt-8 flex w-full items-center justify-center gap-4 rounded-full bg-brass px-8 py-3.5 font-mono text-xs uppercase tracking-[0.2em] text-board-ebony transition-all hover:bg-board-ivory hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-brass disabled:hover:shadow-none sm:mt-12 sm:py-4"
      >
        <span>{hasSignature ? 'Initiate Game' : 'Sign to Submit'}</span>
        <span
          aria-hidden="true"
          className="transition-transform duration-300 group-hover:translate-x-1 group-disabled:translate-x-0"
        >
          →
        </span>
      </button>
    </form>
  );
}