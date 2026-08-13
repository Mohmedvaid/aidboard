import { COPY } from '@/data/copy';
import type { ApplicationStatus } from '@/domain/types';

/**
 * How each status looks and reads.
 *
 * The class strings are written out in full rather than composed, because
 * Tailwind resolves utilities by scanning source text: a name built at runtime
 * produces no CSS.
 */

export const STATUS_LABEL: Record<ApplicationStatus, string> = {
  awarded: COPY.status.awarded,
  submitted: COPY.status.submitted,
  ready: COPY.status.ready,
  waiting: COPY.status.waiting,
  progress: COPY.status.progress,
};

/** Solid fills. Used for money-bar segments and legend swatches. */
export const STATUS_FILL: Record<ApplicationStatus, string> = {
  awarded: 'bg-green',
  submitted: 'bg-teal',
  ready: 'bg-indigo',
  waiting: 'bg-rust',
  progress: 'bg-slate',
};

/**
 * Soft backgrounds for status tags, whose labels are always `--color-ink`.
 *
 * Two of the fills clear 3:1 as a fill but not 4.5:1 as text, so tinting the
 * label to match its status would fail AA on exactly the statuses a student
 * most needs to read. Ink on a soft ground passes everywhere — see D-4 in
 * docs/BACKLOG.md.
 */
export const STATUS_TAG_BACKGROUND: Record<ApplicationStatus, string> = {
  awarded: 'bg-green-soft',
  submitted: 'bg-green-soft',
  ready: 'bg-indigo-soft',
  waiting: 'bg-rust-soft',
  progress: 'bg-mute-soft',
};
