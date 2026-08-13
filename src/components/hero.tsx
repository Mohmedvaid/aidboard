import type { ReactNode } from 'react';

import { COPY } from '@/data/copy';
import { formatMoney } from '@/lib/money';

export interface HeroProps {
  dollarsInPlay: number;
  dollarsBlocked: number;
  dollarsAwarded: number;
  openApplications: number;
}

/**
 * The one number the screen exists to show, and the sentence that qualifies it.
 *
 * Denominated in award dollars rather than applications completed: a count
 * treats a $1,200 award and a $6,000 award as equal units of progress, which
 * lets a bad situation read as a healthy one.
 */
export function Hero({
  dollarsInPlay,
  dollarsBlocked,
  dollarsAwarded,
  openApplications,
}: HeroProps): ReactNode {
  return (
    <div className="mb-2xl">
      {/* The eyebrow is inside the heading, not above it. On its own the h1
          would be a bare figure — "$24,800" tells somebody arriving at a
          headings list nothing at all about what the number counts. */}
      <h1>
        <span className="mb-lg block text-2xs font-semibold tracking-caps text-soft uppercase">
          {COPY.hero.eyebrow}
        </span>
        <span className="block font-display text-figure font-semibold tracking-figure">
          {formatMoney(dollarsInPlay)}
        </span>
      </h1>
      <p className="mt-md max-w-note text-base text-soft">
        {COPY.hero.across.lead}{' '}
        <strong className="font-semibold text-ink">
          {COPY.hero.across.count(openApplications)}
        </strong>
        {COPY.hero.across.trail}{' '}
        {dollarsBlocked > 0 && <>{COPY.hero.blocked(formatMoney(dollarsBlocked))} </>}
        {COPY.hero.awarded(formatMoney(dollarsAwarded))}
      </p>
    </div>
  );
}
