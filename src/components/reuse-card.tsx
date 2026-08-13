'use client';

import type { ReactNode } from 'react';

import { COPY } from '@/data/copy';
import type { ReuseCandidate } from '@/domain/types';
import { formatMoney } from '@/lib/money';

export interface ReuseCardProps {
  candidates: ReuseCandidate[];
  adopted: boolean;
  onAdopt: () => void;
}

/**
 * Written work treated as an asset rather than a one-off.
 *
 * Students write the same community-impact essay six times. Surfacing the open
 * awards it already fits converts sunk effort into new applications — and it is
 * the same matching the platform performs for administrators, pointed the other
 * way.
 *
 * The matches are seeded, not scored. Real scoring is C-1 in docs/BACKLOG.md.
 */
export function ReuseCard({ candidates, adopted, onAdopt }: ReuseCardProps): ReactNode {
  return (
    <section className="rounded-xl border border-indigo-rule bg-indigo-soft p-4xl">
      <p className="text-2xs font-semibold tracking-caps text-indigo uppercase">
        {COPY.reuse.eyebrow}
      </p>
      <h2 className="mt-md mb-sm font-display text-md font-semibold tracking-snug">
        {COPY.reuse.heading(candidates.length)}
      </h2>
      <p className="text-sm text-indigo-ink">{COPY.reuse.body}</p>

      <ul className="mt-xl list-none p-0 text-xs text-indigo-ink">
        {candidates.map((candidate) => (
          <li
            key={candidate.id}
            className="flex justify-between gap-lg border-t border-indigo-rule py-sm"
          >
            <span>{candidate.name}</span>
            <strong className="font-semibold text-indigo">{formatMoney(candidate.amount)}</strong>
          </li>
        ))}
      </ul>

      {/* aria-disabled, not disabled: the button stays focusable so the person
          who pressed it keeps their place and hears what changed. */}
      <button
        type="button"
        onClick={adopted ? undefined : onAdopt}
        aria-disabled={adopted}
        className={`mt-2xl w-full rounded-lg px-xl py-lg text-sm font-semibold text-on-fill transition-quick ${
          adopted ? 'cursor-default bg-green' : 'bg-indigo hover:brightness-110'
        }`}
      >
        {adopted ? COPY.reuse.started : COPY.reuse.start(candidates.length)}
      </button>
    </section>
  );
}
