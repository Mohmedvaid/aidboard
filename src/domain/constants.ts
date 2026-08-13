import type { ApplicationStatus } from './types';

/**
 * Status precedence. First match wins, and the order is a product decision:
 * an outcome (awarded, submitted) outranks a state of readiness, and being
 * blocked by someone else outranks being merely unfinished, because the
 * student can act on the second and only nudge on the first.
 */
export const STATUS_PRECEDENCE: readonly ApplicationStatus[] = [
  'awarded',
  'submitted',
  'ready',
  'waiting',
  'progress',
] as const;

/**
 * A deadline inside this many days is written relatively ("Due in 9 days")
 * because that is how a student holding eight of these thinks about it.
 * Past it, an absolute date reads better than "Due in 47 days".
 *
 * Three weeks is a judgement, not a finding — see D-1 in docs/BACKLOG.md.
 */
export const RELATIVE_DEADLINE_DAYS = 21;

/**
 * At or inside this many days a deadline is called out as urgent. Five working
 * days is the point where an outstanding item stops being schedulable and
 * starts being a risk, given most requirements here take an evening.
 */
export const URGENT_DEADLINE_DAYS = 5;

/**
 * The "do next" list is a shortlist, not an inbox. Past seven rows a student
 * reads it as a backlog and stops treating the top item as the next thing to
 * do, which is the one job this panel has. The full set stays in the table.
 */
export const MAX_VISIBLE_ACTIONS = 7;

/**
 * A money-bar segment narrower than this cannot hold its own label legibly,
 * so below it the segment renders as a fill only and the legend carries the
 * number. Expressed as a percentage of the bar's width.
 */
export const MIN_LABELLED_SEGMENT_PERCENT = 11;
