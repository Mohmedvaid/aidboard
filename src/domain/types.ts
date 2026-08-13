/**
 * The model the whole screen is derived from.
 *
 * An application is never given a status; a status is computed from the shape
 * of its requirements. That is deliberate — a stored status is a second source
 * of truth that drifts the moment a requirement changes.
 */

/**
 * Who has to act: `STUDENT`, or the name of the person who owes it, shown
 * verbatim. Splitting work the student owns from work someone else owes is
 * the product argument, so it is in the model rather than in a view filter.
 *
 * The sentinel lives here rather than in `constants.ts` because seed data has
 * to name it and `src/data/` may import from `domain/types.ts` only.
 */
export type Owner = string;

export const STUDENT: Owner = 'student';

export interface Requirement {
  id: string;
  label: string;
  /** `STUDENT`, or the name of the person who owes it. */
  owner: Owner;
  done: boolean;
  /** ISO date the owner was asked. Present only on requirements owed by others. */
  askedOn?: string;
}

export interface Application {
  id: string;
  name: string;
  org: string;
  /** Award value in whole dollars. Every aggregate on the screen is in these. */
  amount: number;
  /** ISO date, `YYYY-MM-DD`. */
  deadline: string;
  submitted: boolean;
  awarded: boolean;
  requirements: Requirement[];
}

/**
 * Ordered by precedence, first match wins. An application can satisfy several
 * of these at once — a submitted application still has requirements, an awarded
 * one is also submitted — so the order is the rule, not a display convenience.
 */
export type ApplicationStatus =
  | 'awarded'
  | 'submitted'
  | 'ready'
  | 'waiting'
  | 'progress';

/** An open award the student's existing essay already satisfies. */
export interface ReuseCandidate {
  id: string;
  name: string;
  org: string;
  amount: number;
  deadline: string;
}

/** A requirement the student owns, paired with the application it belongs to. */
export interface StudentAction {
  application: Application;
  requirement: Requirement;
}

/** An outstanding requirement owed by someone other than the student. */
export interface Blocker {
  application: Application;
  requirement: Requirement;
  /** Days since the owner was asked. */
  waitingDays: number;
}

/** Award dollars per status, every status present, zeroes included. */
export type DollarsByStatus = Record<ApplicationStatus, number>;

/** The filter applied to the money bar, the chips, and the application table. */
export type StatusFilter = ApplicationStatus | 'all';
