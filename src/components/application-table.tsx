'use client';

import type { ReactNode } from 'react';

import { COPY } from '@/data/copy';
import { deadlineLabel } from '@/domain/deadlines';
import { applicationStatus, canSubmit, outstandingOwners } from '@/domain/status';
import type { Application } from '@/domain/types';

import { ApplicationRow } from './application-row';
import { EmptyState } from './empty-state';

export interface ApplicationTableProps {
  applications: Application[];
  today: string;
  expandedApplicationIds: readonly string[];
  onToggle: (applicationId: string) => void;
  onSubmit: (applicationId: string) => void;
}

/** Every application in the current view, grouped by status then deadline. */
export function ApplicationTable({
  applications,
  today,
  expandedApplicationIds,
  onToggle,
  onSubmit,
}: ApplicationTableProps): ReactNode {
  return (
    <section
      aria-label={COPY.table.label}
      className="rounded-xl border border-rule bg-card"
    >
      {applications.length === 0 ? (
        <EmptyState title={COPY.table.emptyTitle} body={COPY.table.emptyBody} />
      ) : (
        applications.map((application) => (
          <ApplicationRow
            key={application.id}
            application={application}
            status={applicationStatus(application)}
            deadline={deadlineLabel(application.deadline, today)}
            expanded={expandedApplicationIds.includes(application.id)}
            outstandingOwners={outstandingOwners(application)}
            canSubmit={canSubmit(application)}
            onToggle={onToggle}
            onSubmit={onSubmit}
          />
        ))
      )}
    </section>
  );
}
