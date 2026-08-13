import { COPY } from '@/data/copy';
import type { DeadlineLabel } from '@/domain/deadlines';

/**
 * Words for a deadline shape. The domain decided which shape the date is; this
 * is the only place that decides how it is said.
 */
export function deadlineText(label: DeadlineLabel): string {
  switch (label.kind) {
    case 'closed':
      return COPY.deadline.closed;
    case 'today':
      return COPY.deadline.today;
    case 'tomorrow':
      return COPY.deadline.tomorrow;
    case 'inDays':
      return COPY.deadline.inDays(label.days);
    case 'onDate':
      return COPY.deadline.onDate(label.date);
  }
}
