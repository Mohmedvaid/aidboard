import { describe, expect, it } from 'vitest';

import { daysSince, daysUntil, formatShortDate } from './dates';

const TODAY = '2026-08-12';

describe('daysUntil', () => {
  it('returns zero on the day itself', () => {
    expect(daysUntil(TODAY, TODAY)).toBe(0);
  });

  it('returns one the day before the date', () => {
    expect(daysUntil('2026-08-13', TODAY)).toBe(1);
  });

  it('counts across a month boundary', () => {
    expect(daysUntil('2026-09-01', TODAY)).toBe(20);
  });

  it('goes negative once the date has passed', () => {
    expect(daysUntil('2026-07-30', TODAY)).toBe(-13);
  });

  it('is unaffected by daylight saving, counting whole calendar days', () => {
    expect(daysUntil('2026-11-05', '2026-10-29')).toBe(7);
  });

  it('counts across a leap day', () => {
    expect(daysUntil('2028-03-01', '2028-02-28')).toBe(2);
  });
});

describe('daysSince', () => {
  it('returns the age of a past date', () => {
    expect(daysSince('2026-08-01', TODAY)).toBe(11);
  });

  it('returns zero for the current day', () => {
    expect(daysSince(TODAY, TODAY)).toBe(0);
  });

  it('goes negative for a date still ahead', () => {
    expect(daysSince('2026-08-20', TODAY)).toBe(-8);
  });
});

describe('formatShortDate', () => {
  it('writes an abbreviated month and an unpadded day', () => {
    expect(formatShortDate('2026-09-01')).toBe('Sep 1');
  });

  it('holds the calendar day regardless of the local timezone', () => {
    expect(formatShortDate('2026-01-01')).toBe('Jan 1');
  });
});
