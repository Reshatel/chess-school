'use client';

type BillingClockProps = {
  billing: 'monthly' | 'annual';
  onChange: (billing: 'monthly' | 'annual') => void;
};

export default function BillingClock({ billing, onChange }: BillingClockProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Billing period"
      className="mx-auto flex w-fit items-stretch rounded-sm bg-board-ebony p-1.5 shadow-[0_10px_30px_-15px_rgba(28,27,24,0.6)]"
    >
      {(['monthly', 'annual'] as const).map((option) => {
        const active = billing === option;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option)}
            className={`relative flex items-center gap-2 rounded-[2px] px-6 py-2.5 font-mono text-xs uppercase tracking-[0.2em] transition-all duration-300 ${
              active
                ? 'translate-y-0 bg-brass text-board-ebony'
                : 'translate-y-0.5 text-board-ivory/50 hover:text-board-ivory/80'
            }`}
          >
            {active && (
              <span
                className="h-1.5 w-1.5 animate-pulse rounded-full bg-board-ebony/60"
                aria-hidden="true"
              />
            )}
            {option === 'monthly' ? 'Monthly' : 'Annual'}
            {option === 'annual' && (
              <span
                className={`ml-1 rounded-full px-1.5 py-0.5 font-mono text-[9px] ${
                  active ? 'bg-board-ebony text-brass' : 'bg-board-ivory/10 text-board-ivory/60'
                }`}
              >
                −20%
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}