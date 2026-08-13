import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TopBar } from './top-bar';

describe('TopBar', () => {
  it('names the student, the aid cycle, and the day being shown', () => {
    render(<TopBar studentName="Maya Okonkwo" aidCycle="2027–28 aid cycle" todayLabel="12 Aug" />);

    expect(screen.getByText(/Maya Okonkwo/)).toBeInTheDocument();
    expect(screen.getByText(/2027–28 aid cycle/)).toBeInTheDocument();
    expect(screen.getByText(/12 Aug/)).toBeInTheDocument();
  });

  it('reads as one word despite being set in two tones', () => {
    render(<TopBar studentName="Maya Okonkwo" aidCycle="2027–28 aid cycle" todayLabel="12 Aug" />);

    expect(screen.getByRole('banner')).toHaveTextContent('AidBoard');
  });
});
