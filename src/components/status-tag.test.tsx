import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StatusTag } from './status-tag';

describe('StatusTag', () => {
  it('says the status in words, so colour is never the only signal', () => {
    render(<StatusTag status="waiting" />);

    expect(screen.getByText('Waiting on others')).toBeInTheDocument();
  });

  it('labels a ready application', () => {
    render(<StatusTag status="ready" />);

    expect(screen.getByText('Ready to send')).toBeInTheDocument();
  });
});
