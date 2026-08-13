import { applicationFromCandidate, type RequirementTemplate } from './reuse';
import type { Application, ReuseCandidate, StatusFilter } from './types';

/**
 * The whole of the dashboard's mutable state.
 *
 * Only facts live here. Status, totals, rankings, and counts are derived from
 * `applications` on every render, because a cached derived value is the thing
 * that goes stale the moment a requirement is ticked off.
 *
 * Nothing is persisted. State resets on reload and that is intended — see S-1
 * in docs/BACKLOG.md for why persistence without auth was cut rather than
 * half-built.
 */
export interface DashboardState {
  applications: Application[];
  filter: StatusFilter;
  /** Applications whose requirement detail is open in the table. */
  expandedApplicationIds: readonly string[];
  /** Requirements whose owner has been reminded this session. */
  remindedRequirementIds: readonly string[];
  reuseAdopted: boolean;
}

export type DashboardAction =
  | { type: 'completeRequirement'; applicationId: string; requirementId: string }
  | { type: 'submitApplication'; applicationId: string }
  | { type: 'sendReminder'; requirementId: string }
  | { type: 'setFilter'; filter: StatusFilter }
  | { type: 'toggleFilter'; filter: StatusFilter }
  | { type: 'toggleExpanded'; applicationId: string }
  | {
      type: 'adoptReuseCandidates';
      candidates: readonly ReuseCandidate[];
      requirements: readonly RequirementTemplate[];
    };

export function initialState(applications: Application[]): DashboardState {
  return {
    applications,
    filter: 'all',
    expandedApplicationIds: [],
    remindedRequirementIds: [],
    reuseAdopted: false,
  };
}

function toggle(ids: readonly string[], id: string): readonly string[] {
  return ids.includes(id) ? ids.filter((existing) => existing !== id) : [...ids, id];
}

function add(ids: readonly string[], id: string): readonly string[] {
  return ids.includes(id) ? ids : [...ids, id];
}

export function dashboardReducer(
  state: DashboardState,
  action: DashboardAction,
): DashboardState {
  switch (action.type) {
    case 'completeRequirement':
      return {
        ...state,
        applications: state.applications.map((application) =>
          application.id !== action.applicationId
            ? application
            : {
                ...application,
                requirements: application.requirements.map((requirement) =>
                  requirement.id === action.requirementId
                    ? { ...requirement, done: true }
                    : requirement,
                ),
              },
        ),
      };

    case 'submitApplication':
      return {
        ...state,
        applications: state.applications.map((application) =>
          application.id === action.applicationId
            ? { ...application, submitted: true }
            : application,
        ),
      };

    case 'sendReminder':
      return {
        ...state,
        remindedRequirementIds: add(state.remindedRequirementIds, action.requirementId),
      };

    case 'setFilter':
      return { ...state, filter: action.filter };

    // Clicking the active status again clears the filter. The money bar and the
    // legend use this so a segment doubles as its own off switch; the chips set
    // the filter outright, because a chip row already shows what is selected.
    case 'toggleFilter':
      return { ...state, filter: state.filter === action.filter ? 'all' : action.filter };

    case 'toggleExpanded':
      return {
        ...state,
        expandedApplicationIds: toggle(state.expandedApplicationIds, action.applicationId),
      };

    // Adopting resets the filter: the new applications would otherwise land
    // outside the active view and the button would look like it did nothing.
    case 'adoptReuseCandidates': {
      if (state.reuseAdopted) return state;

      const adopted = action.candidates.map((candidate) =>
        applicationFromCandidate(candidate, action.requirements),
      );

      return {
        ...state,
        applications: [...state.applications, ...adopted],
        filter: 'all',
        reuseAdopted: true,
      };
    }

    default:
      return state;
  }
}
