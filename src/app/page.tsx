import type { ReactNode } from 'react';

import { Dashboard } from '@/components/dashboard';
import { TopBar } from '@/components/top-bar';
import {
  AID_CYCLE,
  REUSE_CANDIDATES,
  REUSE_REQUIREMENTS,
  SEED_APPLICATIONS,
  SEED_TODAY,
  STUDENT_NAME,
} from '@/data/applications';
import { formatShortDate } from '@/lib/dates';

/**
 * The route shell. A server component: the page frame, the wordmark, and the
 * heading ship as HTML with no JavaScript attached, so the first paint is real
 * content rather than a skeleton waiting on hydration.
 *
 * This is also the only place in the application that decides what day it is.
 * Everything below takes the date as a value, which is what makes the date
 * logic assertable at its boundaries.
 *
 * The date is the seed's own, not the wall clock. The seed is a fixed scenario
 * built around one specific day; reading the real clock would silently lapse
 * its deadlines one by one until the screen no longer showed what it was
 * built to show.
 */
export default function Page(): ReactNode {
  const today = SEED_TODAY;

  return (
    <main className="mx-auto max-w-shell px-5xl pt-6xl pb-9xl">
      <TopBar
        studentName={STUDENT_NAME}
        aidCycle={AID_CYCLE}
        todayLabel={formatShortDate(today)}
      />

      <Dashboard
        applications={SEED_APPLICATIONS}
        reuseCandidates={REUSE_CANDIDATES}
        reuseRequirements={REUSE_REQUIREMENTS}
        today={today}
      />
    </main>
  );
}
