import { daysUntil, formatShortDate } from '@/lib/dates';

import { RELATIVE_DEADLINE_DAYS } from './constants';

/**
 * How a deadline should be read, as a shape rather than a sentence.
 *
 * The domain decides which of these a date is; `src/data/copy.ts` decides how
 * each one is worded. Splitting them is what keeps product logic testable and
 * copy reviewable as copy.
 */
export type DeadlineLabel =
  | { kind: 'closed' }
  | { kind: 'today' }
  | { kind: 'tomorrow' }
  | { kind: 'inDays'; days: number }
  | { kind: 'onDate'; date: string };

/**
 * A deadline inside `RELATIVE_DEADLINE_DAYS` is counted down, because that is
 * how a student holding eight of these thinks about it. Past that, an absolute
 * date reads better than "Due in 47 days".
 */
export function deadlineLabel(deadline: string, today: string): DeadlineLabel {
  const remaining = daysUntil(deadline, today);

  if (remaining < 0) return { kind: 'closed' };
  if (remaining === 0) return { kind: 'today' };
  if (remaining === 1) return { kind: 'tomorrow' };
  if (remaining <= RELATIVE_DEADLINE_DAYS) return { kind: 'inDays', days: remaining };

  return { kind: 'onDate', date: formatShortDate(deadline) };
}
