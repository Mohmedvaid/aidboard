'use client';

import { useMemo, useReducer, type ReactNode } from 'react';

import type { RequirementTemplate } from '@/domain/reuse';
import {
  countsByStatus,
  dollarsAwarded,
  dollarsBlocked,
  dollarsByStatus,
  dollarsInPlay,
  openApplicationCount,
  percentagesByStatus,
} from '@/domain/aggregate';
import { MAX_VISIBLE_ACTIONS, URGENT_DEADLINE_DAYS } from '@/domain/constants';
import { deadlineLabel } from '@/domain/deadlines';
import {
  filterByStatus,
  isUrgent,
  rankActions,
  rankBlockers,
  sortForDisplay,
} from '@/domain/ranking';
import { dashboardReducer, initialState } from '@/domain/reducer';
import { liveApplications } from '@/domain/status';
import type { Application, ApplicationStatus, ReuseCandidate, StatusFilter } from '@/domain/types';

import { ActionList, type RankedAction } from './action-list';
import { ApplicationTable } from './application-table';
import { BlockerList } from './blocker-list';
import { FilterChips } from './filter-chips';
import { Hero } from './hero';
import { MoneyBar } from './money-bar';
import { ReuseCard } from './reuse-card';

export interface DashboardProps {
  applications: Application[];
  reuseCandidates: ReuseCandidate[];
  reuseRequirements: RequirementTemplate[];
  /** Read once at the route boundary and passed down. Never read here. */
  today: string;
}

/**
 * The interactive island.
 *
 * One reducer holds the facts. Everything on the screen — statuses, totals,
 * rankings, counts — is derived from those facts on render, because a derived
 * value kept in state is the thing that goes stale the moment a requirement is
 * ticked off.
 */
export function Dashboard({
  applications,
  reuseCandidates,
  reuseRequirements,
  today,
}: DashboardProps): ReactNode {
  const [state, dispatch] = useReducer(dashboardReducer, applications, initialState);

  const live = useMemo(
    () => liveApplications(state.applications, today),
    [state.applications, today],
  );

  const totals = useMemo(() => dollarsByStatus(live), [live]);
  const percentages = useMemo(() => percentagesByStatus(totals), [totals]);
  const counts = useMemo(() => countsByStatus(live), [live]);

  const allActions = useMemo(() => rankActions(live, today), [live, today]);
  const visibleActions: RankedAction[] = useMemo(
    () =>
      allActions.slice(0, MAX_VISIBLE_ACTIONS).map((action) => ({
        ...action,
        deadline: deadlineLabel(action.application.deadline, today),
        isUrgent: isUrgent(action.application, today, URGENT_DEADLINE_DAYS),
      })),
    [allActions, today],
  );

  const blockers = useMemo(() => rankBlockers(live, today), [live, today]);

  const visibleApplications = useMemo(
    () => sortForDisplay(filterByStatus(live, state.filter), today),
    [live, state.filter, today],
  );

  return (
    <>
      <Hero
        dollarsInPlay={dollarsInPlay(live)}
        dollarsBlocked={dollarsBlocked(live)}
        dollarsAwarded={dollarsAwarded(live)}
        openApplications={openApplicationCount(live)}
      />

      <MoneyBar
        totals={totals}
        percentages={percentages}
        activeFilter={state.filter}
        onToggleStatus={(status: ApplicationStatus) =>
          dispatch({ type: 'toggleFilter', filter: status })
        }
      />

      <div className="mt-9xl grid grid-single items-start gap-3xl md:grid-split">
        <ActionList
          actions={visibleActions}
          totalCount={allActions.length}
          onComplete={(applicationId, requirementId) =>
            dispatch({ type: 'completeRequirement', applicationId, requirementId })
          }
        />

        <div className="grid gap-3xl">
          <BlockerList
            blockers={blockers}
            remindedRequirementIds={state.remindedRequirementIds}
            onRemind={(requirementId) => dispatch({ type: 'sendReminder', requirementId })}
          />

          <ReuseCard
            candidates={reuseCandidates}
            adopted={state.reuseAdopted}
            onAdopt={() =>
              dispatch({
                type: 'adoptReuseCandidates',
                candidates: reuseCandidates,
                requirements: reuseRequirements,
              })
            }
          />
        </div>
      </div>

      <FilterChips
        counts={counts}
        totalCount={live.length}
        activeFilter={state.filter}
        onSelect={(filter: StatusFilter) => dispatch({ type: 'setFilter', filter })}
      />

      <ApplicationTable
        applications={visibleApplications}
        today={today}
        expandedApplicationIds={state.expandedApplicationIds}
        onToggle={(applicationId) => dispatch({ type: 'toggleExpanded', applicationId })}
        onSubmit={(applicationId) => dispatch({ type: 'submitApplication', applicationId })}
      />
    </>
  );
}
