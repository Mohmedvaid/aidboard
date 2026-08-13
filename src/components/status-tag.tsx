import type { ReactNode } from 'react';

import type { ApplicationStatus } from '@/domain/types';

import { STATUS_LABEL, STATUS_TAG_BACKGROUND } from './status-appearance';

export interface StatusTagProps {
  status: ApplicationStatus;
}

/**
 * A status, always as a word on a soft ground. The colour is a second signal,
 * never the only one, so the tag reads the same to someone who cannot separate
 * the hues.
 */
export function StatusTag({ status }: StatusTagProps): ReactNode {
  return (
    <span
      className={`inline-block rounded-full px-md py-xs text-2xs font-semibold tracking-wide whitespace-nowrap text-ink ${STATUS_TAG_BACKGROUND[status]}`}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
