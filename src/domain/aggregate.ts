import { STATUS_PRECEDENCE } from './constants';
import { applicationStatus } from './status';
import type { Application, ApplicationStatus, DollarsByStatus } from './types';

/**
 * Award dollars per status.
 *
 * Denominated in dollars rather than application counts on purpose: counting
 * treats a $1,200 award and a $6,000 award as equal units of progress, so a
 * student who finished the small ones and stalled on the large ones would see
 * a healthy bar and have a bad situation.
 *
 * Every status is present, zeroes included, so callers can render a stable set
 * without checking for absent keys.
 */
export function dollarsByStatus(applications: Application[]): DollarsByStatus {
  const totals = Object.fromEntries(
    STATUS_PRECEDENCE.map((status) => [status, 0]),
  ) as DollarsByStatus;

  for (const application of applications) {
    totals[applicationStatus(application)] += application.amount;
  }

  return totals;
}

/** Application counts per status, for the filter chips. */
export function countsByStatus(applications: Application[]): Record<ApplicationStatus, number> {
  const counts = Object.fromEntries(STATUS_PRECEDENCE.map((status) => [status, 0])) as Record<
    ApplicationStatus,
    number
  >;

  for (const application of applications) {
    counts[applicationStatus(application)] += 1;
  }

  return counts;
}

/**
 * The hero figure: money that could still be won. Awarded dollars are excluded
 * because that decision is already made — this is what is left to play for.
 */
export function dollarsInPlay(applications: Application[]): number {
  return applications
    .filter((application) => !application.awarded)
    .reduce((total, application) => total + application.amount, 0);
}

/** Dollars already won. */
export function dollarsAwarded(applications: Application[]): number {
  return applications
    .filter((application) => application.awarded)
    .reduce((total, application) => total + application.amount, 0);
}

/**
 * Dollars sitting behind somebody else's desk. Measurable only because work
 * owed by others is modelled separately from work the student owns.
 */
export function dollarsBlocked(applications: Application[]): number {
  return applications
    .filter((application) => applicationStatus(application) === 'waiting')
    .reduce((total, application) => total + application.amount, 0);
}

/** Applications neither sent nor decided — the ones still asking for work. */
export function openApplicationCount(applications: Application[]): number {
  return applications.filter((application) => !application.submitted && !application.awarded)
    .length;
}

/**
 * Each status as a percentage of the total, for the money bar's widths.
 *
 * A zero total returns zero widths rather than dividing by it, which is the
 * empty-dashboard case and has to render rather than throw.
 */
export function percentagesByStatus(totals: DollarsByStatus): DollarsByStatus {
  const grandTotal = STATUS_PRECEDENCE.reduce((sum, status) => sum + totals[status], 0);
  if (grandTotal === 0) {
    return Object.fromEntries(
      STATUS_PRECEDENCE.map((status) => [status, 0]),
    ) as DollarsByStatus;
  }

  return Object.fromEntries(
    STATUS_PRECEDENCE.map((status) => [status, (totals[status] / grandTotal) * 100]),
  ) as DollarsByStatus;
}
