'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import type { CoachStyleAxis } from '@/lib/coaches';

const SIZE = 480;
const CENTER = SIZE / 2;
const MAX_RADIUS = 150;
const RING_FRACTIONS = [0.25, 0.5, 0.75, 1];

const toRad = (deg: number) => (deg * Math.PI) / 180;
const angleFor = (i: number, n: number) => toRad(-90 + (360 / n) * i);
const pointAt = (angle: number, radius: number) => ({
  x: CENTER + Math.cos(angle) * radius,
  y: CENTER + Math.sin(angle) * radius,
});
const polygonAt = (n: number, radiusFn: (i: number) => number) =>
  Array.from({ length: n }, (_, i) => {
    const p = pointAt(angleFor(i, n), radiusFn(i));
    return `${p.x},${p.y}`;
  }).join(' ');

type CoachRadarProps = {
  profile: CoachStyleAxis[];
};

export default function CoachRadar({ profile }: CoachRadarProps) {
  const n = profile.length;
  const svgRef = useRef<SVGSVGElement>(null);
  const dataPolyRef = useRef<SVGPolygonElement>(null);

  const rings = useMemo(() => RING_FRACTIONS.map((f) => polygonAt(n, () => MAX_RADIUS * f)), [n]);
  const axisEnds = useMemo(() => profile.map((_, i) => pointAt(angleFor(i, n), MAX_RADIUS)), [profile, n]);
  const labelPoints = useMemo(
    () => profile.map((_, i) => pointAt(angleFor(i, n), MAX_RADIUS + 34)),
    [profile, n]
  );

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const axisLines = gsap.utils.toArray<SVGLineElement>('.radar-axis');
      axisLines.forEach((el) => {
        const len = el.getTotalLength();
        gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
      });

      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

      tl.fromTo(
        '.radar-ring',
        { opacity: 0, scale: 0.7 },
        { opacity: 1, scale: 1, duration: 0.5, stagger: 0.08 }
      )
        .to(axisLines, { strokeDashoffset: 0, duration: 0.5, stagger: 0.05 }, '-=0.35')
        .fromTo('.radar-label', { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.04 }, '-=0.3');

      // "Плетення павутинки": контур профілю росте від центру до
      // реального значення (0 → t → value), а не просто проявляється.
      const growth = { t: 0 };
      tl.to(
        growth,
        {
          t: 1,
          duration: 0.9,
          ease: 'power3.out',
          onUpdate: () => {
            const points = profile
              .map((axis, i) => {
                const r = MAX_RADIUS * (axis.value / 100) * growth.t;
                const p = pointAt(angleFor(i, n), r);
                return `${p.x},${p.y}`;
              })
              .join(' ');
            dataPolyRef.current?.setAttribute('points', points);
          },
        },
        '-=0.4'
      ).fromTo(
        '.radar-vertex',
        { opacity: 0 },
        { opacity: 1, duration: 0.35, stagger: 0.04 },
        '-=0.3'
      );
    }, svgRef);

    return () => ctx.revert();
  }, [profile, n]);

  return (
    <svg ref={svgRef} viewBox={`0 0 ${SIZE} ${SIZE}`} className="mx-auto w-full max-w-[420px]">
      {rings.map((points, i) => (
        <polygon
          key={i}
          className="radar-ring"
          points={points}
          fill="none"
          stroke="var(--color-board-ivory)"
          strokeOpacity={0.12}
          strokeWidth={1}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
      ))}

      {axisEnds.map((p, i) => (
        <line
          key={i}
          className="radar-axis"
          x1={CENTER}
          y1={CENTER}
          x2={p.x}
          y2={p.y}
          stroke="var(--color-board-ivory)"
          strokeOpacity={0.18}
          strokeWidth={1}
        />
      ))}

      <polygon
        ref={dataPolyRef}
        points={`${CENTER},${CENTER}`}
        fill="var(--color-brass)"
        fillOpacity={0.22}
        stroke="var(--color-brass)"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />

      {profile.map((axis, i) => {
        const vp = pointAt(angleFor(i, n), MAX_RADIUS * (axis.value / 100));
        return (
          <circle
            key={`v-${i}`}
            className="radar-vertex"
            cx={vp.x}
            cy={vp.y}
            r={4}
            fill="var(--color-brass)"
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          />
        );
      })}

      {labelPoints.map((p, i) => (
        <text
          key={i}
          className="radar-label fill-board-ivory/70 font-mono text-[10px] uppercase tracking-wide"
          x={p.x}
          y={p.y}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {profile[i].axis}
        </text>
      ))}
    </svg>
  );
}