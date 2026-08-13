'use client';

import type { ReactNode } from 'react';

import { COPY } from '@/data/copy';
import { STATUS_PRECEDENCE } from '@/domain/constants';
import type { ApplicationStatus, StatusFilter } from '@/domain/types';

import { STATUS_LABEL } from './status-appearance';

export interface FilterChipsProps {
  counts: Record<ApplicationStatus, number>;
  totalCount: number;
  activeFilter: StatusFilter;
  onSelect: (filter: StatusFilter) => void;
}

/**
 * Status filters with counts. A status nobody currently holds is left out
 * rather than shown at zero — an empty option is a dead end, and the set
 * changes as the board does.
 */
export function FilterChips({
  counts,
  totalCount,
  activeFilter,
  onSelect,
}: FilterChipsProps): ReactNode {
  const options: { filter: StatusFilter; label: string; count: number }[] = [
    { filter: 'all', label: COPY.filters.all, count: totalCount },
    ...STATUS_PRECEDENCE.filter((status) => counts[status] > 0).map((status) => ({
      filter: status as StatusFilter,
      label: STATUS_LABEL[status],
      count: counts[status],
    })),
  ];

  return (
    <div
      className="mt-7xl mb-xl flex flex-wrap gap-sm"
      role="group"
      aria-label={COPY.filters.legend}
    >
      {options.map(({ filter, label, count }) => (
        <button
          key={filter}
          type="button"
          onClick={() => onSelect(filter)}
          aria-pressed={activeFilter === filter}
          className={`rounded-full border px-xl py-sm text-xs transition-quick ${
            activeFilter === filter
              ? 'border-ink bg-ink font-medium text-on-fill'
              : 'border-rule bg-card text-soft hover:text-ink'
          }`}
        >
          {COPY.filters.label(label, count)}
        </button>
      ))}
    </div>
  );
}
