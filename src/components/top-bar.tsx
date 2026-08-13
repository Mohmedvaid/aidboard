import type { ReactNode } from 'react';

import { COPY } from '@/data/copy';

export interface TopBarProps {
  studentName: string;
  aidCycle: string;
  /** Already formatted; this component does not know what day it is. */
  todayLabel: string;
}

export function TopBar({ studentName, aidCycle, todayLabel }: TopBarProps): ReactNode {
  return (
    <header className="mb-7xl flex flex-wrap items-baseline justify-between gap-3xl">
      <p className="font-display text-md font-bold tracking-tight">
        {COPY.product.wordmarkLead}
        <span className="text-indigo">{COPY.product.wordmarkTail}</span>
      </p>
      <p className="text-2xs font-medium tracking-caps text-faint uppercase">
        {studentName} · {aidCycle} · {todayLabel}
      </p>
    </header>
  );
}
