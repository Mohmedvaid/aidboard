import { daysSince, daysUntil } from '@/lib/dates';

import { STATUS_PRECEDENCE } from './constants';
import { applicationStatus, isStudentOwned, outstandingRequirements } from './status';
import type { Application, Blocker, StatusFilter, StudentAction } from './types';

/**
 * Work the student personally owns, ranked.
 *
 * Deadline first, then dollars. Deadline leads because a missed deadline is
 * worth nothing regardless of the award size; dollars break the tie because
 * between two things due the same day, the larger award is the better use of
 * the evening. Sent and decided applications contribute nothing — there is no
 * action left on them.
 */
export function rankActions(applications: Application[], today: string): StudentAction[] {
  const actions: StudentAction[] = [];

  for (const application of applications) {
    if (application.submitted || application.awarded) continue;

    for (const requirement of outstandingRequirements(application)) {
      if (isStudentOwned(requirement)) actions.push({ application, requirement });
    }
  }

  return actions.sort(
    (left, right) =>
      daysUntil(left.application.deadline, today) - daysUntil(right.application.deadline, today) ||
      right.application.amount - left.application.amount,
  );
}

/**
 * Outstanding work owed by other people, soonest deadline first.
 *
 * Carries how long each person has been waiting, because "asked eleven days
 * ago" is what turns a passive list into a reason to send a reminder.
 */
export function rankBlockers(applications: Application[], today: string): Blocker[] {
  const blockers: Blocker[] = [];

  for (const application of applications) {
    if (application.submitted || application.awarded) continue;

    for (const requirement of outstandingRequirements(application)) {
      if (isStudentOwned(requirement)) continue;

      blockers.push({
        application,
        requirement,
        waitingDays: requirement.askedOn === undefined ? 0 : daysSince(requirement.askedOn, today),
      });
    }
  }

  return blockers.sort(
    (left, right) =>
      daysUntil(left.application.deadline, today) - daysUntil(right.application.deadline, today),
  );
}

/** True when a deadline is close enough to be called out. */
export function isUrgent(application: Application, today: string, withinDays: number): boolean {
  const remaining = daysUntil(application.deadline, today);

  return remaining >= 0 && remaining <= withinDays;
}

/**
 * The application table's order: status precedence, then soonest deadline.
 * Grouping by status is what lets the table be read as a set of piles rather
 * than a flat list.
 */
export function sortForDisplay(applications: Application[], today: string): Application[] {
  return [...applications].sort(
    (left, right) =>
      STATUS_PRECEDENCE.indexOf(applicationStatus(left)) -
        STATUS_PRECEDENCE.indexOf(applicationStatus(right)) ||
      daysUntil(left.deadline, today) - daysUntil(right.deadline, today),
  );
}

/** Applications matching the active filter. `all` passes everything through. */
export function filterByStatus(
  applications: Application[],
  filter: StatusFilter,
): Application[] {
  if (filter === 'all') return applications;

  return applications.filter((application) => applicationStatus(application) === filter);
}
