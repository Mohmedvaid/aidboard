import { describe, expect, it } from 'vitest';

import {
  type DashboardAction,
  type DashboardState,
  dashboardReducer,
  initialState,
} from './reducer';
import type { RequirementTemplate } from './reuse';
import { applicationStatus } from './status';
import { makeApplication, makeOwedRequirement, makeRequirement } from './test-factory';
import { STUDENT, type ReuseCandidate } from './types';

const candidate: ReuseCandidate = {
  id: 'devlin-civic-leadership',
  name: 'Devlin Civic Leadership Award',
  org: 'Devlin Foundation',
  amount: 3000,
  deadline: '2026-09-25',
};

const reuseRequirements: RequirementTemplate[] = [
  { label: 'Community impact essay', owner: STUDENT, done: true },
  { label: 'Application form', owner: STUDENT, done: false },
];

describe('initialState', () => {
  it('starts with no filter, nothing expanded, and nothing reminded', () => {
    const state = initialState([]);

    expect(state).toEqual({
      applications: [],
      filter: 'all',
      expandedApplicationIds: [],
      remindedRequirementIds: [],
      reuseAdopted: false,
    });
  });

  it('holds the applications it was given', () => {
    const application = makeApplication();

    expect(initialState([application]).applications).toEqual([application]);
  });
});

describe('completeRequirement', () => {
  it('marks the named requirement done', () => {
    const application = makeApplication({
      id: 'app',
      requirements: [makeRequirement({ id: 'req', done: false })],
    });

    const next = dashboardReducer(initialState([application]), {
      type: 'completeRequirement',
      applicationId: 'app',
      requirementId: 'req',
    });

    expect(next.applications[0]?.requirements[0]?.done).toBe(true);
  });

  it('recomputes the derived status, so a last outstanding item makes it ready', () => {
    const application = makeApplication({
      id: 'app',
      requirements: [makeRequirement({ id: 'req', done: false })],
    });

    const next = dashboardReducer(initialState([application]), {
      type: 'completeRequirement',
      applicationId: 'app',
      requirementId: 'req',
    });

    expect(applicationStatus(next.applications[0]!)).toBe('ready');
  });

  it('leaves the other requirements of the same application alone', () => {
    const application = makeApplication({
      id: 'app',
      requirements: [
        makeRequirement({ id: 'req', done: false }),
        makeRequirement({ id: 'other', done: false }),
      ],
    });

    const next = dashboardReducer(initialState([application]), {
      type: 'completeRequirement',
      applicationId: 'app',
      requirementId: 'req',
    });

    expect(next.applications[0]?.requirements[1]?.done).toBe(false);
  });

  it('leaves other applications untouched', () => {
    const target = makeApplication({
      id: 'app',
      requirements: [makeRequirement({ id: 'req', done: false })],
    });
    const other = makeApplication({
      id: 'other-app',
      requirements: [makeRequirement({ id: 'other-req', done: false })],
    });

    const next = dashboardReducer(initialState([target, other]), {
      type: 'completeRequirement',
      applicationId: 'app',
      requirementId: 'req',
    });

    expect(next.applications[1]?.requirements[0]?.done).toBe(false);
  });

  it('is a no-op for an application id nobody holds', () => {
    const state = initialState([makeApplication({ id: 'app' })]);

    const next = dashboardReducer(state, {
      type: 'completeRequirement',
      applicationId: 'missing',
      requirementId: 'req',
    });

    expect(next.applications).toEqual(state.applications);
  });

  it('is a no-op for a requirement id the application does not hold', () => {
    const application = makeApplication({
      id: 'app',
      requirements: [makeRequirement({ id: 'req', done: false })],
    });

    const next = dashboardReducer(initialState([application]), {
      type: 'completeRequirement',
      applicationId: 'app',
      requirementId: 'missing',
    });

    expect(next.applications[0]?.requirements[0]?.done).toBe(false);
  });

  it('does not mutate the state it was given', () => {
    const application = makeApplication({
      id: 'app',
      requirements: [makeRequirement({ id: 'req', done: false })],
    });
    const state = initialState([application]);

    dashboardReducer(state, {
      type: 'completeRequirement',
      applicationId: 'app',
      requirementId: 'req',
    });

    expect(state.applications[0]?.requirements[0]?.done).toBe(false);
  });
});

describe('submitApplication', () => {
  it('marks the application submitted', () => {
    const application = makeApplication({ id: 'app' });

    const next = dashboardReducer(initialState([application]), {
      type: 'submitApplication',
      applicationId: 'app',
    });

    expect(next.applications[0]?.submitted).toBe(true);
  });

  it('moves the application into the submitted status', () => {
    const application = makeApplication({
      id: 'app',
      requirements: [makeRequirement({ done: true })],
    });

    const next = dashboardReducer(initialState([application]), {
      type: 'submitApplication',
      applicationId: 'app',
    });

    expect(applicationStatus(next.applications[0]!)).toBe('submitted');
  });

  it('is a no-op for an application id nobody holds', () => {
    const state = initialState([makeApplication({ id: 'app' })]);

    const next = dashboardReducer(state, { type: 'submitApplication', applicationId: 'missing' });

    expect(next.applications[0]?.submitted).toBe(false);
  });
});

describe('sendReminder', () => {
  it('records that the requirement’s owner has been reminded', () => {
    const application = makeApplication({
      requirements: [makeOwedRequirement({ id: 'req' })],
    });

    const next = dashboardReducer(initialState([application]), {
      type: 'sendReminder',
      requirementId: 'req',
    });

    expect(next.remindedRequirementIds).toEqual(['req']);
  });

  it('records a second reminder to a different person alongside the first', () => {
    const state: DashboardState = {
      ...initialState([]),
      remindedRequirementIds: ['first'],
    };

    const next = dashboardReducer(state, { type: 'sendReminder', requirementId: 'second' });

    expect(next.remindedRequirementIds).toEqual(['first', 'second']);
  });

  it('does not record the same requirement twice', () => {
    const state: DashboardState = {
      ...initialState([]),
      remindedRequirementIds: ['req'],
    };

    const next = dashboardReducer(state, { type: 'sendReminder', requirementId: 'req' });

    expect(next.remindedRequirementIds).toEqual(['req']);
  });
});

describe('setFilter', () => {
  it('applies the chosen status', () => {
    const next = dashboardReducer(initialState([]), { type: 'setFilter', filter: 'waiting' });

    expect(next.filter).toBe('waiting');
  });

  it('applies the same status again without clearing it', () => {
    const state: DashboardState = { ...initialState([]), filter: 'waiting' };

    const next = dashboardReducer(state, { type: 'setFilter', filter: 'waiting' });

    expect(next.filter).toBe('waiting');
  });
});

describe('toggleFilter', () => {
  it('applies a status that is not currently active', () => {
    const next = dashboardReducer(initialState([]), { type: 'toggleFilter', filter: 'ready' });

    expect(next.filter).toBe('ready');
  });

  it('clears back to all when the active status is chosen again', () => {
    const state: DashboardState = { ...initialState([]), filter: 'ready' };

    const next = dashboardReducer(state, { type: 'toggleFilter', filter: 'ready' });

    expect(next.filter).toBe('all');
  });

  it('switches straight from one status to another', () => {
    const state: DashboardState = { ...initialState([]), filter: 'ready' };

    const next = dashboardReducer(state, { type: 'toggleFilter', filter: 'awarded' });

    expect(next.filter).toBe('awarded');
  });
});

describe('toggleExpanded', () => {
  it('opens a row that was closed', () => {
    const next = dashboardReducer(initialState([]), {
      type: 'toggleExpanded',
      applicationId: 'app',
    });

    expect(next.expandedApplicationIds).toEqual(['app']);
  });

  it('closes a row that was open', () => {
    const state: DashboardState = { ...initialState([]), expandedApplicationIds: ['app'] };

    const next = dashboardReducer(state, { type: 'toggleExpanded', applicationId: 'app' });

    expect(next.expandedApplicationIds).toEqual([]);
  });

  it('keeps several rows open at once', () => {
    const state: DashboardState = { ...initialState([]), expandedApplicationIds: ['first'] };

    const next = dashboardReducer(state, { type: 'toggleExpanded', applicationId: 'second' });

    expect(next.expandedApplicationIds).toEqual(['first', 'second']);
  });
});

describe('adoptReuseCandidates', () => {
  it('adds an application for each candidate', () => {
    const next = dashboardReducer(initialState([]), {
      type: 'adoptReuseCandidates',
      candidates: [candidate],
      requirements: reuseRequirements,
    });

    expect(next.applications).toHaveLength(1);
    expect(next.applications[0]?.name).toBe('Devlin Civic Leadership Award');
  });

  it('keeps the applications already on the board', () => {
    const existing = makeApplication({ id: 'existing' });

    const next = dashboardReducer(initialState([existing]), {
      type: 'adoptReuseCandidates',
      candidates: [candidate],
      requirements: reuseRequirements,
    });

    expect(next.applications.map((application) => application.id)).toEqual([
      'existing',
      'devlin-civic-leadership',
    ]);
  });

  it('clears the filter, so the new applications are not adopted into a hidden view', () => {
    const state: DashboardState = { ...initialState([]), filter: 'awarded' };

    const next = dashboardReducer(state, {
      type: 'adoptReuseCandidates',
      candidates: [candidate],
      requirements: reuseRequirements,
    });

    expect(next.filter).toBe('all');
  });

  it('records that the offer has been taken up', () => {
    const next = dashboardReducer(initialState([]), {
      type: 'adoptReuseCandidates',
      candidates: [candidate],
      requirements: reuseRequirements,
    });

    expect(next.reuseAdopted).toBe(true);
  });

  it('ignores a second adoption, so the awards cannot be added twice', () => {
    const once = dashboardReducer(initialState([]), {
      type: 'adoptReuseCandidates',
      candidates: [candidate],
      requirements: reuseRequirements,
    });

    const twice = dashboardReducer(once, {
      type: 'adoptReuseCandidates',
      candidates: [candidate],
      requirements: reuseRequirements,
    });

    expect(twice).toBe(once);
  });

  it('adopts an empty set without adding anything', () => {
    const next = dashboardReducer(initialState([]), {
      type: 'adoptReuseCandidates',
      candidates: [],
      requirements: reuseRequirements,
    });

    expect(next.applications).toEqual([]);
    expect(next.reuseAdopted).toBe(true);
  });
});

describe('an action the reducer does not know', () => {
  it('returns the state unchanged rather than throwing', () => {
    const state = initialState([makeApplication()]);

    const next = dashboardReducer(state, { type: 'resetEverything' } as unknown as DashboardAction);

    expect(next).toBe(state);
  });
});
