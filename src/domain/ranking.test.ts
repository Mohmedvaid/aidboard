import { describe, expect, it } from 'vitest';

import { filterByStatus, isUrgent, rankActions, rankBlockers, sortForDisplay } from './ranking';
import { makeApplication, makeOwedRequirement, makeRequirement } from './test-factory';

const TODAY = '2026-08-12';

describe('rankActions', () => {
  it('returns only requirements the student owns', () => {
    const application = makeApplication({
      requirements: [
        makeRequirement({ label: 'Mine', done: false }),
        makeOwedRequirement({ label: 'Theirs' }),
      ],
    });

    const actions = rankActions([application], TODAY);

    expect(actions.map((action) => action.requirement.label)).toEqual(['Mine']);
  });

  it('leaves out requirements already done', () => {
    const application = makeApplication({
      requirements: [
        makeRequirement({ label: 'Done', done: true }),
        makeRequirement({ label: 'Outstanding', done: false }),
      ],
    });

    const actions = rankActions([application], TODAY);

    expect(actions.map((action) => action.requirement.label)).toEqual(['Outstanding']);
  });

  it('leaves out applications already sent, which have no action left', () => {
    const application = makeApplication({
      submitted: true,
      requirements: [makeRequirement({ done: false })],
    });

    expect(rankActions([application], TODAY)).toEqual([]);
  });

  it('leaves out applications already awarded', () => {
    const application = makeApplication({
      awarded: true,
      requirements: [makeRequirement({ done: false })],
    });

    expect(rankActions([application], TODAY)).toEqual([]);
  });

  it('puts the soonest deadline first, whatever the award is worth', () => {
    const soonSmall = makeApplication({
      name: 'Soon',
      amount: 500,
      deadline: '2026-08-14',
      requirements: [makeRequirement({ done: false })],
    });
    const laterLarge = makeApplication({
      name: 'Later',
      amount: 9000,
      deadline: '2026-09-30',
      requirements: [makeRequirement({ done: false })],
    });

    const actions = rankActions([laterLarge, soonSmall], TODAY);

    expect(actions.map((action) => action.application.name)).toEqual(['Soon', 'Later']);
  });

  it('breaks a shared deadline with the larger award', () => {
    const small = makeApplication({
      name: 'Small',
      amount: 1200,
      deadline: '2026-08-20',
      requirements: [makeRequirement({ done: false })],
    });
    const large = makeApplication({
      name: 'Large',
      amount: 6000,
      deadline: '2026-08-20',
      requirements: [makeRequirement({ done: false })],
    });

    const actions = rankActions([small, large], TODAY);

    expect(actions.map((action) => action.application.name)).toEqual(['Large', 'Small']);
  });

  it('lists every outstanding requirement of one application separately', () => {
    const application = makeApplication({
      requirements: [
        makeRequirement({ label: 'First', done: false }),
        makeRequirement({ label: 'Second', done: false }),
      ],
    });

    expect(rankActions([application], TODAY)).toHaveLength(2);
  });

  it('returns nothing when there are no applications', () => {
    expect(rankActions([], TODAY)).toEqual([]);
  });
});

describe('rankBlockers', () => {
  it('returns only requirements owed by other people', () => {
    const application = makeApplication({
      requirements: [
        makeRequirement({ label: 'Mine', done: false }),
        makeOwedRequirement({ label: 'Theirs' }),
      ],
    });

    const blockers = rankBlockers([application], TODAY);

    expect(blockers.map((blocker) => blocker.requirement.label)).toEqual(['Theirs']);
  });

  it('reports how long the person has been waited on', () => {
    const application = makeApplication({
      requirements: [makeOwedRequirement({ askedOn: '2026-08-01' })],
    });

    expect(rankBlockers([application], TODAY)[0]?.waitingDays).toBe(11);
  });

  it('reports zero days when nobody recorded the ask', () => {
    const application = makeApplication({
      requirements: [makeRequirement({ owner: 'Prof. Ruiz', done: false })],
    });

    expect(rankBlockers([application], TODAY)[0]?.waitingDays).toBe(0);
  });

  it('puts the soonest deadline first', () => {
    const later = makeApplication({
      name: 'Later',
      deadline: '2026-09-30',
      requirements: [makeOwedRequirement()],
    });
    const sooner = makeApplication({
      name: 'Sooner',
      deadline: '2026-08-17',
      requirements: [makeOwedRequirement()],
    });

    const blockers = rankBlockers([later, sooner], TODAY);

    expect(blockers.map((blocker) => blocker.application.name)).toEqual(['Sooner', 'Later']);
  });

  it('leaves out applications already sent', () => {
    const application = makeApplication({
      submitted: true,
      requirements: [makeOwedRequirement()],
    });

    expect(rankBlockers([application], TODAY)).toEqual([]);
  });

  it('leaves out applications already awarded', () => {
    const application = makeApplication({
      awarded: true,
      requirements: [makeOwedRequirement()],
    });

    expect(rankBlockers([application], TODAY)).toEqual([]);
  });

  it('returns nothing when nobody is holding the student up', () => {
    const application = makeApplication({ requirements: [makeRequirement({ done: false })] });

    expect(rankBlockers([application], TODAY)).toEqual([]);
  });
});

describe('isUrgent', () => {
  it('is true for a deadline inside the window', () => {
    expect(isUrgent(makeApplication({ deadline: '2026-08-15' }), TODAY, 5)).toBe(true);
  });

  it('is true on the last day of the window', () => {
    expect(isUrgent(makeApplication({ deadline: '2026-08-17' }), TODAY, 5)).toBe(true);
  });

  it('is false the day after the window closes', () => {
    expect(isUrgent(makeApplication({ deadline: '2026-08-18' }), TODAY, 5)).toBe(false);
  });

  it('is true for a deadline today', () => {
    expect(isUrgent(makeApplication({ deadline: TODAY }), TODAY, 5)).toBe(true);
  });

  it('is false once the deadline has passed, because urgency no longer applies', () => {
    expect(isUrgent(makeApplication({ deadline: '2026-08-01' }), TODAY, 5)).toBe(false);
  });
});

describe('sortForDisplay', () => {
  it('groups applications by status precedence', () => {
    const inProgress = makeApplication({
      name: 'In progress',
      requirements: [makeRequirement({ done: false })],
    });
    const awarded = makeApplication({ name: 'Awarded', awarded: true });
    const ready = makeApplication({
      name: 'Ready',
      requirements: [makeRequirement({ done: true })],
    });

    const sorted = sortForDisplay([inProgress, awarded, ready], TODAY);

    expect(sorted.map((application) => application.name)).toEqual([
      'Awarded',
      'Ready',
      'In progress',
    ]);
  });

  it('puts the soonest deadline first inside one status', () => {
    const later = makeApplication({
      name: 'Later',
      deadline: '2026-10-01',
      requirements: [makeRequirement({ done: true })],
    });
    const sooner = makeApplication({
      name: 'Sooner',
      deadline: '2026-08-20',
      requirements: [makeRequirement({ done: true })],
    });

    const sorted = sortForDisplay([later, sooner], TODAY);

    expect(sorted.map((application) => application.name)).toEqual(['Sooner', 'Later']);
  });

  it('leaves the caller’s array untouched', () => {
    const first = makeApplication({
      name: 'First',
      requirements: [makeRequirement({ done: false })],
    });
    const second = makeApplication({ name: 'Second', awarded: true });
    const original = [first, second];

    sortForDisplay(original, TODAY);

    expect(original.map((application) => application.name)).toEqual(['First', 'Second']);
  });

  it('returns an empty list when given none', () => {
    expect(sortForDisplay([], TODAY)).toEqual([]);
  });
});

describe('filterByStatus', () => {
  it('passes everything through for the all filter', () => {
    const applications = [makeApplication(), makeApplication({ awarded: true })];

    expect(filterByStatus(applications, 'all')).toHaveLength(2);
  });

  it('keeps only applications in the chosen status', () => {
    const awarded = makeApplication({ name: 'Awarded', awarded: true });
    const ready = makeApplication({
      name: 'Ready',
      requirements: [makeRequirement({ done: true })],
    });

    const filtered = filterByStatus([awarded, ready], 'awarded');

    expect(filtered.map((application) => application.name)).toEqual(['Awarded']);
  });

  it('returns nothing when no application holds the chosen status', () => {
    expect(filterByStatus([makeApplication({ awarded: true })], 'waiting')).toEqual([]);
  });
});
