'use client';

import type { PricingTier } from '@/components/sections/Pricingsection';

type PricingCardProps = {
  tier: PricingTier;
  billing: 'monthly' | 'annual';
};

const fmt = (n: number) => `$${n.toLocaleString('en-US')}`;

export default function PricingCard({ tier, billing }: PricingCardProps) {
  // Визначаємо ціну, роблячи пряму перевірку типу, щоб TypeScript це зрозумів
  const price = tier.pricing.type === 'recurring'
    ? billing === 'monthly'
      ? tier.pricing.monthly
      : Math.round(tier.pricing.annual / 12)
    : tier.pricing.session;

    const period = tier.pricing.type === 'recurring' ? '/mo' : '/session';

  return (
    <div
      className={`relative flex h-full flex-col rounded-sm px-5 py-6 transition-transform duration-500 sm:px-6 sm:py-8 lg:px-8 lg:py-10 ${
        tier.featured
          ? 'bg-board-ebony text-board-ivory shadow-[0_30px_70px_-25px_rgba(28,27,24,0.55)] ring-1 ring-brass lg:-translate-y-4'
          : 'bg-board-ivory text-board-ebony shadow-[0_20px_50px_-25px_rgba(28,27,24,0.35)] ring-1 ring-board-ebony/10'
      }`}
    >
      {tier.badge && (
        <span
          className="absolute -top-3 right-8 flex h-8 w-8 items-center justify-center rounded-full bg-brass font-mono text-xs font-bold text-board-ebony shadow-md"
          aria-hidden="true"
        >
          {tier.badge}
        </span>
      )}

      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-brass">
        {tier.notation}
      </p>

      <h3 className="mt-3 font-display text-2xl font-medium">{tier.name}</h3>
      <p className={`mt-2 text-sm ${tier.featured ? 'text-board-ivory/65' : 'text-board-ebony/60'}`}>
        {tier.tagline}
      </p>

      <div className="mt-4 flex items-baseline gap-1.5 sm:mt-6 lg:mt-8">
        <span className="font-display text-[2rem] leading-none sm:text-[2.75rem]">{fmt(price)}</span>
        <span
          className={`font-mono text-xs uppercase tracking-wide ${
            tier.featured ? 'text-board-ivory/50' : 'text-board-ebony/45'
          }`}
        >
          {period}
        </span>
      </div>
      
      {/* Пряма перевірка типу тут вирішує помилку на 59-му рядку */}
      {tier.pricing.type === 'recurring' && billing === 'annual' && (
        <p className="mt-1.5 font-mono text-[11px] text-brass">
          billed {fmt(tier.pricing.annual)} annually
        </p>
      )}

      <ul className="mt-4 flex flex-1 flex-col gap-2 sm:mt-6 sm:gap-3 lg:mt-8">
        {tier.features.map((f) => (
          <li key={f} className="flex items-start gap-2.5 text-sm">
            <span className="mt-[3px] font-mono text-xs text-brass">✓</span>
            <span className={tier.featured ? 'text-board-ivory/80' : 'text-board-ebony/75'}>{f}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className={`mt-6 w-full rounded-sm py-2.5 font-mono text-xs uppercase tracking-[0.2em] transition-colors duration-300 sm:py-3 lg:mt-10 ${
          tier.featured
            ? 'bg-brass text-board-ebony hover:bg-board-ivory'
            : 'bg-board-ebony text-board-ivory hover:bg-brass hover:text-board-ebony'
        }`}
      >
        {tier.cta}
      </button>
    </div>
  );
}