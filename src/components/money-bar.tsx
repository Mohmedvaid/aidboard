'use client';

import type { ReactNode } from 'react';

import { COPY } from '@/data/copy';
import { STATUS_PRECEDENCE } from '@/domain/constants';
import type { ApplicationStatus, DollarsByStatus, StatusFilter } from '@/domain/types';
import { formatMoney } from '@/lib/money';

import { STATUS_FILL, STATUS_LABEL } from './status-appearance';

export interface MoneyBarProps {
  totals: DollarsByStatus;
  percentages: DollarsByStatus;
  activeFilter: StatusFilter;
  onToggleStatus: (status: ApplicationStatus) => void;
}

/**
 * Award dollars by status, sized by money rather than by application count,
 * and clickable to filter the table below.
 *
 * Segment widths are the one inline style on the screen. They are a computed
 * share of the total — data, not a design value — and there is no token that
 * could express "however much of the bar this status happens to own".
 *
 * The numbers live in the legend rather than inside the fills. White on the
 * lighter fills does not reach 4.5:1, and ink on the darker ones does not
 * either, so no single label colour would pass on all five (D-3, D-4 in
 * docs/BACKLOG.md). Each segment still names itself to a screen reader, and a
 * hairline of paper between segments keeps adjacent fills distinguishable
 * without relying on their luminance difference.
 */
export function MoneyBar({
  totals,
  percentages,
  activeFilter,
  onToggleStatus,
}: MoneyBarProps): ReactNode {
  const occupied = STATUS_PRECEDENCE.filter((status) => totals[status] > 0);

  return (
    <div className="mt-7xl mb-lg">
      <div
        className="flex h-8xl gap-hair overflow-hidden rounded-xl border border-rule bg-card"
        role="group"
        aria-label={COPY.moneyBar.label}
      >
        {occupied.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => onToggleStatus(status)}
            style={{ width: `${percentages[status]}%` }}
            aria-pressed={activeFilter === status}
            aria-label={COPY.moneyBar.segment(STATUS_LABEL[status], formatMoney(totals[status]))}
            className={`min-w-hair transition-base hover:brightness-110 ${STATUS_FILL[status]}`}
          />
        ))}
      </div>

      <ul className="mt-lg flex list-none flex-wrap gap-sm p-0">
        {occupied.map((status) => (
          <li key={status}>
            <button
              type="button"
              onClick={() => onToggleStatus(status)}
              aria-pressed={activeFilter === status}
              className={`flex items-center gap-sm rounded-full border py-xs pr-xl pl-md text-xs transition-quick ${
                activeFilter === status
                  ? 'border-ink font-medium text-ink'
                  : 'border-rule text-soft'
              }`}
            >
              <span
                aria-hidden="true"
                className={`size-md flex-none rounded-xs ${STATUS_FILL[status]}`}
              />
              {STATUS_LABEL[status]}{' '}
              <strong className="font-semibold text-ink">{formatMoney(totals[status])}</strong>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
