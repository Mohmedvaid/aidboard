import type { ReactNode } from 'react';

export interface EmptyStateProps {
  title: string;
  body: string;
}

/**
 * What a panel says when it has nothing to show. Always a sentence about the
 * student's situation rather than "no results" — an empty "do next" list is
 * good news and should read like it.
 */
export function EmptyState({ title, body }: EmptyStateProps): ReactNode {
  return (
    <p className="px-4xl py-7xl text-center text-sm text-soft">
      <strong className="mb-xs block font-display text-base font-semibold text-ink">
        {title}
      </strong>
      {body}
    </p>
  );
}
