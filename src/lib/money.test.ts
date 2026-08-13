import { describe, expect, it } from 'vitest';

import { formatMoney } from './money';

describe('formatMoney', () => {
  it('groups thousands and prefixes a dollar sign', () => {
    expect(formatMoney(5000)).toBe('$5,000');
  });

  it('leaves amounts under a thousand ungrouped', () => {
    expect(formatMoney(750)).toBe('$750');
  });

  it('renders zero rather than an empty string, so a cleared total still reads', () => {
    expect(formatMoney(0)).toBe('$0');
  });

  it('groups every three digits in a large total', () => {
    expect(formatMoney(1_234_567)).toBe('$1,234,567');
  });

  it('rounds to whole dollars, because award amounts are never fractional', () => {
    expect(formatMoney(1499.6)).toBe('$1,500');
  });
});
