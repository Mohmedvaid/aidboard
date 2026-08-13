import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { EmptyState } from './empty-state';
import { Panel } from './panel';

describe('Panel', () => {
  it('renders its title as a heading and its children below it', () => {
    render(
      <Panel title="Do next">
        <p>A task</p>
      </Panel>,
    );

    expect(screen.getByRole('heading', { name: 'Do next' })).toBeInTheDocument();
    expect(screen.getByText('A task')).toBeInTheDocument();
  });

  it('shows the meta line when one is given', () => {
    render(
      <Panel title="Do next" meta="7 left, sorted by deadline">
        <p>A task</p>
      </Panel>,
    );

    expect(screen.getByText('7 left, sorted by deadline')).toBeInTheDocument();
  });

  it('omits the meta line when none is given', () => {
    render(
      <Panel title="Do next">
        <p>A task</p>
      </Panel>,
    );

    expect(screen.queryByText('7 left, sorted by deadline')).not.toBeInTheDocument();
  });
});

describe('EmptyState', () => {
  it('states the situation rather than reporting no results', () => {
    render(<EmptyState title="Nothing on you right now." body="Every open application is sent." />);

    expect(screen.getByText('Nothing on you right now.')).toBeInTheDocument();
    expect(screen.getByText(/Every open application is sent/)).toBeInTheDocument();
  });
});
