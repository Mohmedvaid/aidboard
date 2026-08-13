'use client';

import type { ReactNode } from 'react';

import { COPY } from '@/data/copy';
import type { DeadlineLabel } from '@/domain/deadlines';
import type { StudentAction } from '@/domain/types';
import { formatMoney } from '@/lib/money';

import { deadlineText } from './deadline-text';
import { EmptyState } from './empty-state';
import { TickIcon } from './icons';
import { Panel } from './panel';

/** An action with everything the row needs already worked out for it. */
export interface RankedAction extends StudentAction {
  deadline: DeadlineLabel;
  isUrgent: boolean;
}

export interface ActionListProps {
  /** Ranked and already trimmed to what should be shown. */
  actions: RankedAction[];
  /** Everything outstanding, including what did not fit. */
  totalCount: number;
  onComplete: (applicationId: string, requirementId: string) => void;
}

/**
 * What to do next: only work the student personally owns, deadline first and
 * dollars second, so the top row is genuinely the top row.
 */
export function ActionList({ actions, totalCount, onComplete }: ActionListProps): ReactNode {
  return (
    <Panel title={COPY.actions.title} meta={COPY.actions.meta(totalCount)}>
      {actions.length === 0 ? (
        <EmptyState title={COPY.actions.emptyTitle} body={COPY.actions.emptyBody} />
      ) : (
        <ul className="list-none p-0">
          {actions.map(({ application, requirement, deadline, isUrgent }) => (
            <li
              key={requirement.id}
              className="flex items-start gap-xl border-b border-rule py-xl last:border-b-0"
            >
              <button
                type="button"
                onClick={() => onComplete(application.id, requirement.id)}
                aria-label={COPY.actions.markDone(requirement.label)}
                className="grid size-4xl flex-none place-items-center rounded-md border-hair border-slate bg-card text-transparent transition-quick hover:border-indigo hover:text-slate"
              >
                <TickIcon />
              </button>

              <div className="min-w-0 flex-1">
                <p className="leading-snug font-medium">{requirement.label}</p>
                <p className="mt-xs flex flex-wrap items-center gap-xs text-xs text-soft">
                  {application.name}
                  <span aria-hidden="true" className="text-rule">
                    ·
                  </span>
                  <span className={isUrgent ? 'font-semibold text-rust' : undefined}>
                    {deadlineText(deadline)}
                  </span>
                </p>
              </div>

              <p className="font-display text-base font-semibold whitespace-nowrap">
                {formatMoney(application.amount)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
