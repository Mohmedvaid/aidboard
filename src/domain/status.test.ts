import { describe, expect, it } from 'vitest';

import {
  applicationStatus,
  canSubmit,
  isLive,
  isStudentOwned,
  liveApplications,
  outstandingOwners,
  outstandingRequirements,
} from './status';
import { makeApplication, makeOwedRequirement, makeRequirement } from './test-factory';
import { STUDENT } from './types';

const TODAY = '2026-08-12';

describe('isStudentOwned', () => {
  it('is true for a requirement the student owes', () => {
    expect(isStudentOwned(makeRequirement({ owner: STUDENT }))).toBe(true);
  });

  it('is false for a requirement owed by a named person', () => {
    expect(isStudentOwned(makeOwedRequirement({ owner: 'Dean Whitfield' }))).toBe(false);
  });
});

describe('outstandingRequirements', () => {
  it('returns only the requirements not yet done', () => {
    const application = makeApplication({
      requirements: [
        makeRequirement({ label: 'Done', done: true }),
        makeRequirement({ label: 'Outstanding', done: false }),
      ],
    });

    const outstanding = outstandingRequirements(application);

    expect(outstanding.map((requirement) => requirement.label)).toEqual(['Outstanding']);
  });

  it('returns nothing when every requirement is done', () => {
    const application = makeApplication({ requirements: [makeRequirement({ done: true })] });

    expect(outstandingRequirements(application)).toEqual([]);
  });
});

describe('outstandingOwners', () => {
  it('names the people who still owe something, excluding the student', () => {
    const application = makeApplication({
      requirements: [
        makeRequirement({ done: false }),
        makeOwedRequirement({ owner: 'Prof. Ruiz' }),
        makeOwedRequirement({ owner: 'Dean Whitfield' }),
      ],
    });

    expect(outstandingOwners(application)).toEqual(['Prof. Ruiz', 'Dean Whitfield']);
  });

  it('names a person once even when they owe several things', () => {
    const application = makeApplication({
      requirements: [
        makeOwedRequirement({ owner: 'Prof. Ruiz' }),
        makeOwedRequirement({ owner: 'Prof. Ruiz' }),
      ],
    });

    expect(outstandingOwners(application)).toEqual(['Prof. Ruiz']);
  });

  it('names nobody when the outstanding work is all the student’s', () => {
    const application = makeApplication({ requirements: [makeRequirement({ done: false })] });

    expect(outstandingOwners(application)).toEqual([]);
  });
});

describe('applicationStatus', () => {
  it('reports an awarded application as awarded', () => {
    const application = makeApplication({ awarded: true, submitted: true });

    expect(applicationStatus(application)).toBe('awarded');
  });

  it('reports a submitted application as submitted', () => {
    const application = makeApplication({ submitted: true });

    expect(applicationStatus(application)).toBe('submitted');
  });

  it('reports an application with nothing outstanding as ready', () => {
    const application = makeApplication({ requirements: [makeRequirement({ done: true })] });

    expect(applicationStatus(application)).toBe('ready');
  });

  it('reports an application with no requirements at all as ready', () => {
    const application = makeApplication({ requirements: [] });

    expect(applicationStatus(application)).toBe('ready');
  });

  it('reports an application waiting on someone else as waiting', () => {
    const application = makeApplication({
      requirements: [makeRequirement({ done: true }), makeOwedRequirement()],
    });

    expect(applicationStatus(application)).toBe('waiting');
  });

  it('reports an application with only the student’s work left as in progress', () => {
    const application = makeApplication({
      requirements: [makeRequirement({ done: false }), makeRequirement({ done: true })],
    });

    expect(applicationStatus(application)).toBe('progress');
  });

  it('prefers awarded over submitted when both are set', () => {
    const application = makeApplication({ awarded: true, submitted: true });

    expect(applicationStatus(application)).toBe('awarded');
  });

  it('prefers submitted over waiting when a recommender is still outstanding', () => {
    const application = makeApplication({
      submitted: true,
      requirements: [makeOwedRequirement()],
    });

    expect(applicationStatus(application)).toBe('submitted');
  });

  it('prefers waiting over in progress when both kinds of work are outstanding', () => {
    const application = makeApplication({
      requirements: [makeRequirement({ done: false }), makeOwedRequirement()],
    });

    expect(applicationStatus(application)).toBe('waiting');
  });

  it('is independent of the deadline, so a lapsed application keeps its status', () => {
    const application = makeApplication({
      deadline: '2020-01-01',
      requirements: [makeRequirement({ done: true })],
    });

    expect(applicationStatus(application)).toBe('ready');
  });
});

describe('canSubmit', () => {
  it('allows submission when every requirement is done', () => {
    const application = makeApplication({ requirements: [makeRequirement({ done: true })] });

    expect(canSubmit(application)).toBe(true);
  });

  it('blocks submission when a recommender requirement is outstanding', () => {
    const application = makeApplication({ requirements: [makeOwedRequirement()] });

    expect(canSubmit(application)).toBe(false);
  });

  it('blocks submission on an application that has already been sent', () => {
    const application = makeApplication({ submitted: true, requirements: [] });

    expect(canSubmit(application)).toBe(false);
  });
});

describe('isLive', () => {
  it('keeps an application whose deadline is still ahead', () => {
    expect(isLive(makeApplication({ deadline: '2026-08-20' }), TODAY)).toBe(true);
  });

  it('keeps an application due today, because the day is not over', () => {
    expect(isLive(makeApplication({ deadline: TODAY }), TODAY)).toBe(true);
  });

  it('drops an application that lapsed unsubmitted', () => {
    expect(isLive(makeApplication({ deadline: '2026-08-11' }), TODAY)).toBe(false);
  });

  it('keeps a lapsed application that was submitted in time', () => {
    const application = makeApplication({ deadline: '2026-07-30', submitted: true });

    expect(isLive(application, TODAY)).toBe(true);
  });

  it('keeps a lapsed application that was awarded', () => {
    const application = makeApplication({ deadline: '2026-07-11', awarded: true });

    expect(isLive(application, TODAY)).toBe(true);
  });
});

describe('liveApplications', () => {
  it('returns only the applications still worth showing', () => {
    const open = makeApplication({ name: 'Open', deadline: '2026-09-01' });
    const lapsed = makeApplication({ name: 'Lapsed', deadline: '2026-08-01' });
    const awarded = makeApplication({ name: 'Awarded', deadline: '2026-07-01', awarded: true });

    const live = liveApplications([open, lapsed, awarded], TODAY);

    expect(live.map((application) => application.name)).toEqual(['Open', 'Awarded']);
  });

  it('returns an empty list when given none', () => {
    expect(liveApplications([], TODAY)).toEqual([]);
  });
});
