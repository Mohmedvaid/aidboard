import { describe, expect, it } from 'vitest';

import {
  countsByStatus,
  dollarsAwarded,
  dollarsBlocked,
  dollarsByStatus,
  dollarsInPlay,
  openApplicationCount,
  percentagesByStatus,
} from './aggregate';
import { makeApplication, makeOwedRequirement, makeRequirement } from './test-factory';
import type { DollarsByStatus } from './types';

const ready = (amount: number) =>
  makeApplication({ amount, requirements: [makeRequirement({ done: true })] });

const waiting = (amount: number) =>
  makeApplication({ amount, requirements: [makeOwedRequirement()] });

const inProgress = (amount: number) =>
  makeApplication({ amount, requirements: [makeRequirement({ done: false })] });

describe('dollarsByStatus', () => {
  it('sums award dollars into the status each application derives', () => {
    const totals = dollarsByStatus([ready(5000), waiting(3000), inProgress(1000)]);

    expect(totals.ready).toBe(5000);
    expect(totals.waiting).toBe(3000);
    expect(totals.progress).toBe(1000);
  });

  it('adds several applications sharing a status together', () => {
    const totals = dollarsByStatus([ready(5000), ready(2500)]);

    expect(totals.ready).toBe(7500);
  });

  it('returns every status with a zero for an empty set', () => {
    const totals = dollarsByStatus([]);

    expect(totals).toEqual({ awarded: 0, submitted: 0, ready: 0, waiting: 0, progress: 0 });
  });

  it('leaves the statuses nobody occupies at zero rather than absent', () => {
    const totals = dollarsByStatus([ready(1000)]);

    expect(totals.awarded).toBe(0);
    expect(totals.submitted).toBe(0);
  });

  it('counts dollars, not applications, so one large award outweighs several small ones', () => {
    const totals = dollarsByStatus([ready(6000), inProgress(1000), inProgress(1000)]);

    expect(totals.ready).toBeGreaterThan(totals.progress);
  });
});

describe('countsByStatus', () => {
  it('counts applications in each status', () => {
    const counts = countsByStatus([ready(1000), ready(2000), waiting(3000)]);

    expect(counts.ready).toBe(2);
    expect(counts.waiting).toBe(1);
  });

  it('returns every status with a zero for an empty set', () => {
    expect(countsByStatus([])).toEqual({
      awarded: 0,
      submitted: 0,
      ready: 0,
      waiting: 0,
      progress: 0,
    });
  });
});

describe('dollarsInPlay', () => {
  it('sums everything not yet decided', () => {
    expect(dollarsInPlay([ready(5000), waiting(3000)])).toBe(8000);
  });

  it('excludes awarded dollars, because that decision is already made', () => {
    const applications = [ready(5000), makeApplication({ amount: 1500, awarded: true })];

    expect(dollarsInPlay(applications)).toBe(5000);
  });

  it('is zero when nothing is left to play for', () => {
    expect(dollarsInPlay([])).toBe(0);
  });
});

describe('dollarsAwarded', () => {
  it('sums only the applications already won', () => {
    const applications = [ready(5000), makeApplication({ amount: 1500, awarded: true })];

    expect(dollarsAwarded(applications)).toBe(1500);
  });

  it('is zero before anything has been won', () => {
    expect(dollarsAwarded([ready(5000)])).toBe(0);
  });
});

describe('dollarsBlocked', () => {
  it('sums the applications held up by somebody else', () => {
    expect(dollarsBlocked([waiting(4000), ready(5000)])).toBe(4000);
  });

  it('is zero when every outstanding item is the student’s own', () => {
    expect(dollarsBlocked([inProgress(1000)])).toBe(0);
  });
});

describe('openApplicationCount', () => {
  it('counts applications neither sent nor decided', () => {
    const applications = [
      ready(1000),
      makeApplication({ submitted: true }),
      makeApplication({ awarded: true }),
    ];

    expect(openApplicationCount(applications)).toBe(1);
  });

  it('is zero when everything has been sent', () => {
    expect(openApplicationCount([makeApplication({ submitted: true })])).toBe(0);
  });
});

describe('percentagesByStatus', () => {
  it('converts dollars into a share of the whole', () => {
    const totals: DollarsByStatus = {
      awarded: 0,
      submitted: 0,
      ready: 7500,
      waiting: 2500,
      progress: 0,
    };

    const percentages = percentagesByStatus(totals);

    expect(percentages.ready).toBe(75);
    expect(percentages.waiting).toBe(25);
  });

  it('returns zero widths rather than dividing by zero on an empty board', () => {
    const totals: DollarsByStatus = {
      awarded: 0,
      submitted: 0,
      ready: 0,
      waiting: 0,
      progress: 0,
    };

    expect(percentagesByStatus(totals)).toEqual({
      awarded: 0,
      submitted: 0,
      ready: 0,
      waiting: 0,
      progress: 0,
    });
  });

  it('gives a single occupied status the whole bar', () => {
    const totals: DollarsByStatus = {
      awarded: 0,
      submitted: 0,
      ready: 4200,
      waiting: 0,
      progress: 0,
    };

    expect(percentagesByStatus(totals).ready).toBe(100);
  });
});
