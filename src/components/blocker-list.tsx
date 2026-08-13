'use client';

import type { ReactNode } from 'react';

import { COPY } from '@/data/copy';
import type { Blocker } from '@/domain/types';

import { EmptyState } from './empty-state';
import { Panel } from './panel';

export interface BlockerListProps {
  blockers: Blocker[];
  /** Requirement ids whose owner has already been reminded this session. */
  remindedRequirementIds: readonly string[];
  onRemind: (requirementId: string) => void;
}

/**
 * Work owed by other people, pulled out of the task list entirely.
 *
 * The failure mode in this workflow is almost never the form; it is the
 * professor who has not sent the letter. Separating it makes the task list
 * actionable, makes blocked dollars measurable, and gives the student
 * something to do about a blocker they do not control.
 */
export function BlockerList({
  blockers,
  remindedRequirementIds,
  onRemind,
}: BlockerListProps): ReactNode {
  return (
    <Panel title={COPY.blockers.title} meta={COPY.blockers.meta(blockers.length)}>
      {blockers.length === 0 ? (
        <EmptyState title={COPY.blockers.emptyTitle} body={COPY.blockers.emptyBody} />
      ) : (
        <ul className="list-none p-0">
          {blockers.map(({ application, requirement, waitingDays }) => {
            const reminded = remindedRequirementIds.includes(requirement.id);

            return (
              <li key={requirement.id} className="border-b border-rule py-xl last:border-b-0">
                <div className="flex items-baseline justify-between gap-lg">
                  <p className="font-medium">{requirement.owner}</p>
                  <p className="text-xs whitespace-nowrap text-faint">
                    {COPY.blockers.waitedFor(waitingDays)}
                  </p>
                </div>
                <p className="mt-hair text-xs text-soft">
                  {requirement.label} · {application.name}
                </p>

                {/* aria-disabled rather than disabled: a disabled button is
                    removed from the tab order, so clicking this one would drop
                    the user's focus to the top of the document at the exact
                    moment it changed state and told them something. */}
                <button
                  type="button"
                  onClick={reminded ? undefined : () => onRemind(requirement.id)}
                  aria-disabled={reminded}
                  aria-label={reminded ? undefined : COPY.blockers.remindLabel(requirement.owner)}
                  className={`mt-md rounded-lg border border-rule bg-card px-xl py-sm text-xs font-medium transition-quick ${
                    reminded
                      ? 'cursor-default text-soft opacity-60'
                      : 'text-ink hover:border-indigo hover:text-indigo'
                  }`}
                >
                  {reminded ? COPY.blockers.reminded : COPY.blockers.remind}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
