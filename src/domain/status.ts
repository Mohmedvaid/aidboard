import { daysUntil } from '@/lib/dates';

import { type Application, type ApplicationStatus, type Requirement, STUDENT } from './types';

/** True when the student owes this requirement themselves. */
export function isStudentOwned(requirement: Requirement): boolean {
  return requirement.owner === STUDENT;
}

/** Requirements still outstanding, whoever owes them. */
export function outstandingRequirements(application: Application): Requirement[] {
  return application.requirements.filter((requirement) => !requirement.done);
}

/** People other than the student with something still outstanding, in order. */
export function outstandingOwners(application: Application): string[] {
  const owners = outstandingRequirements(application)
    .filter((requirement) => !isStudentOwned(requirement))
    .map((requirement) => requirement.owner);

  return [...new Set(owners)];
}

/**
 * Derives an application's status. An application can satisfy several of these
 * conditions at once — an awarded application is also submitted, and a
 * submitted one still has requirements attached — so precedence is ordered and
 * the first match wins.
 *
 * Deliberately independent of the deadline: a lapsed application is still
 * whatever it was when it lapsed, and dropping it out of view is a filtering
 * decision made by `liveApplications`, not a status.
 */
export function applicationStatus(application: Application): ApplicationStatus {
  if (application.awarded) return 'awarded';
  if (application.submitted) return 'submitted';

  const outstanding = outstandingRequirements(application);
  if (outstanding.length === 0) return 'ready';
  if (outstanding.some((requirement) => !isStudentOwned(requirement))) return 'waiting';

  return 'progress';
}

/** True when every requirement is done and the application has not been sent. */
export function canSubmit(application: Application): boolean {
  return applicationStatus(application) === 'ready';
}

/**
 * An application still worth showing: either the deadline has not passed, or
 * it is already sent and the outcome still matters.
 *
 * Applications that lapse unsubmitted drop out here. That is a known gap, not
 * an oversight — see S-4 in docs/BACKLOG.md.
 */
export function isLive(application: Application, today: string): boolean {
  return (
    daysUntil(application.deadline, today) >= 0 || application.submitted || application.awarded
  );
}

/** The applications the dashboard reasons about. Everything derives from this. */
export function liveApplications(applications: Application[], today: string): Application[] {
  return applications.filter((application) => isLive(application, today));
}
