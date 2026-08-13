import { describe, expect, it } from 'vitest';

import { formatMoney } from './money';

describe('formatMoney', () => {
  it('groups thousands and prefixes a dollar sign', () => {
    expect(formatMoney(5000)).toBe('$5,000');
  });
});
