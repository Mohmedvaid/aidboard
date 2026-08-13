'use client';

import type { ReactNode } from 'react';

import { COPY } from '@/data/copy';
import type { DeadlineLabel } from '@/domain/deadlines';
import { isStudentOwned } from '@/domain/status';
import type { Application, ApplicationStatus } from '@/domain/types';
import { formatMoney } from '@/lib/money';

import { deadlineText } from './deadline-text';
import { CaretIcon } from './icons';
import { StatusTag } from './status-tag';

export interface ApplicationRowProps {
  application: Application;
  status: ApplicationStatus;
  deadline: DeadlineLabel;
  expanded: boolean;
  /** People who still owe something, named in the reason submission is blocked. */
  outstandingOwners: string[];
  canSubmit: boolean;
  onToggle: (applicationId: string) => void;
  onSubmit: (applicationId: string) => void;
}

/**
 * One application, with its requirements underneath when opened.
 *
 * The row header is a real button rather than a clickable div, so it is
 * reachable by keyboard and announces its own expanded state. The submit
 * control sits inside the detail rather than in the header, because submitting
 * is not what expanding a row is for.
 */
export function ApplicationRow({
  application,
  status,
  deadline,
  expanded,
  outstandingOwners,
  canSubmit,
  onToggle,
  onSubmit,
}: ApplicationRowProps): ReactNode {
  const detailId = `${application.id}-requirements`;

  return (
    <div className="border-b border-rule last:border-b-0">
      <h3>
        <button
          type="button"
          onClick={() => onToggle(application.id)}
          aria-expanded={expanded}
          aria-controls={detailId}
          /* The button wraps the whole row, so its text content would otherwise
             become the heading's name: award, organisation, amount, deadline and
             status run together as one string. This names what the control
             actually does; the row's detail stays readable as text. */
          aria-label={COPY.table.expand(application.name)}
          className="grid w-full grid-row-compact items-center gap-y-sm gap-x-2xl px-4xl py-3xl text-left transition-quick hover:bg-paper-hover sm:grid-row-full"
        >
          <span>
            <span className="block font-medium tracking-micro">{application.name}</span>
            <span className="mt-hair block text-xs text-faint">{application.org}</span>
          </span>

          <span className="text-right font-display font-semibold">
            {formatMoney(application.amount)}
          </span>

          <span className="hidden text-sm text-soft sm:block">{deadlineText(deadline)}</span>

          <span className="hidden sm:block">
            <StatusTag status={status} />
          </span>

          <span
            className={`hidden justify-self-end text-faint transition-slow sm:block ${
              expanded ? 'rotate-90' : ''
            }`}
          >
            <CaretIcon />
          </span>
        </button>
      </h3>

      {expanded && (
        <div id={detailId} className="px-4xl pt-hair pb-5xl">
          <ul className="list-none p-0">
            {application.requirements.map((requirement) => (
              <li
                key={requirement.id}
                className="flex items-center gap-xl border-b border-rule py-md text-sm last:border-b-0"
              >
                <span aria-hidden="true" className={requirement.done ? 'text-green' : 'text-slate'}>
                  {requirement.done
                    ? COPY.table.requirementDone
                    : COPY.table.requirementOutstanding}
                </span>
                <span className={requirement.done ? 'text-faint line-through' : undefined}>
                  {requirement.label}
                </span>
                <span className="ml-auto text-xs whitespace-nowrap text-faint">
                  {isStudentOwned(requirement) ? COPY.table.owedByYou : requirement.owner}
                </span>
              </li>
            ))}
          </ul>

          {canSubmit && (
            <button
              type="button"
              onClick={() => onSubmit(application.id)}
              aria-label={COPY.table.submitLabel(application.name)}
              className="mt-xl rounded-lg bg-indigo px-3xl py-md text-sm font-semibold text-on-fill transition-quick hover:brightness-110"
            >
              {COPY.table.submit}
            </button>
          )}

          {!canSubmit && outstandingOwners.length > 0 && (
            <p className="mt-xl text-sm text-rust">
              {COPY.table.blocked(outstandingOwners.join(', '))}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
