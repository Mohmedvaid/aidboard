import { describe, expect, it } from 'vitest';

import { deadlineText } from './deadline-text';

describe('deadlineText', () => {
  it('words a deadline that has passed', () => {
    expect(deadlineText({ kind: 'closed' })).toBe('Closed');
  });

  it('words a deadline falling today', () => {
    expect(deadlineText({ kind: 'today' })).toBe('Due today');
  });

  it('words a deadline falling tomorrow', () => {
    expect(deadlineText({ kind: 'tomorrow' })).toBe('Due tomorrow');
  });

  it('counts down a deadline inside the relative window', () => {
    expect(deadlineText({ kind: 'inDays', days: 9 })).toBe('Due in 9 days');
  });

  it('names the date for a deadline past the relative window', () => {
    expect(deadlineText({ kind: 'onDate', date: 'Oct 3' })).toBe('Due Oct 3');
  });
});
