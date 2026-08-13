import { describe, expect, it } from 'vitest';

import { RELATIVE_DEADLINE_DAYS } from './constants';
import { deadlineLabel } from './deadlines';

const TODAY = '2026-08-12';

describe('deadlineLabel', () => {
  it('calls a deadline that has passed closed', () => {
    expect(deadlineLabel('2026-08-11', TODAY)).toEqual({ kind: 'closed' });
  });

  it('names the current day rather than counting zero days', () => {
    expect(deadlineLabel(TODAY, TODAY)).toEqual({ kind: 'today' });
  });

  it('names tomorrow rather than counting one day', () => {
    expect(deadlineLabel('2026-08-13', TODAY)).toEqual({ kind: 'tomorrow' });
  });

  it('counts down a deadline inside the relative window', () => {
    expect(deadlineLabel('2026-08-17', TODAY)).toEqual({ kind: 'inDays', days: 5 });
  });

  it('still counts down on the last day of the relative window', () => {
    expect(deadlineLabel('2026-09-02', TODAY)).toEqual({
      kind: 'inDays',
      days: RELATIVE_DEADLINE_DAYS,
    });
  });

  it('switches to an absolute date one day past the window', () => {
    expect(deadlineLabel('2026-09-03', TODAY)).toEqual({ kind: 'onDate', date: 'Sep 3' });
  });

  it('uses an absolute date for a deadline months away', () => {
    expect(deadlineLabel('2026-12-25', TODAY)).toEqual({ kind: 'onDate', date: 'Dec 25' });
  });
});
