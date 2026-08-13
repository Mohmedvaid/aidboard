import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { makeApplication, makeOwedRequirement, makeRequirement } from '@/domain/test-factory';
import type { RequirementTemplate } from '@/domain/reuse';
import { STUDENT, type Application, type ReuseCandidate } from '@/domain/types';

import { Dashboard } from './dashboard';

const TODAY = '2026-08-12';

const reuseCandidates: ReuseCandidate[] = [
  {
    id: 'devlin-civic-leadership',
    name: 'Devlin Civic Leadership Award',
    org: 'Devlin Foundation',
    amount: 3000,
    deadline: '2026-09-25',
  },
];

const reuseRequirements: RequirementTemplate[] = [
  { label: 'Community impact essay', owner: STUDENT, done: true },
  { label: 'Application form', owner: STUDENT, done: false },
];

function renderDashboard(applications: Application[]) {
  return render(
    <Dashboard
      applications={applications}
      reuseCandidates={reuseCandidates}
      reuseRequirements={reuseRequirements}
      today={TODAY}
    />,
  );
}

/** An application with one outstanding thing the student owns. */
const withStudentWork = () =>
  makeApplication({
    id: 'trades',
    name: 'Chicago Trades & Technology Grant',
    amount: 3500,
    deadline: '2026-08-14',
    requirements: [
      makeRequirement({ id: 'trades-goals', label: 'Short answer: career goals', done: false }),
      makeRequirement({ id: 'trades-proof', label: 'Proof of enrollment', done: true }),
    ],
  });

/** An application held up by a named person. */
const withBlocker = () =>
  makeApplication({
    id: 'rauner',
    name: 'Rauner First-Generation Award',
    amount: 5000,
    deadline: '2026-08-17',
    requirements: [
      makeOwedRequirement({
        id: 'rauner-letter',
        label: 'Letter of recommendation',
        owner: 'Prof. Ruiz',
        askedOn: '2026-08-01',
      }),
    ],
  });

describe('the hero figure', () => {
  it('states the award dollars still in play', () => {
    renderDashboard([withStudentWork(), withBlocker()]);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('$8,500');
  });

  it('says how much is sitting with someone else', () => {
    renderDashboard([withStudentWork(), withBlocker()]);

    expect(screen.getByText(/\$5,000 of it is sitting on someone else's desk/)).toBeInTheDocument();
  });

  it('omits the blocked sentence when nobody is holding the student up', () => {
    renderDashboard([withStudentWork()]);

    expect(screen.queryByText(/sitting on someone else's desk/)).not.toBeInTheDocument();
  });
});

describe('completing a requirement', () => {
  it('recomputes the derived state, moving the application to ready to send', async () => {
    const user = userEvent.setup();
    renderDashboard([withStudentWork()]);

    await user.click(screen.getByRole('button', { name: 'Mark done: Short answer: career goals' }));

    expect(screen.getByRole('button', { name: 'Ready to send (1)' })).toBeInTheDocument();
  });

  it('takes the finished item off the do-next list', async () => {
    const user = userEvent.setup();
    renderDashboard([withStudentWork()]);

    await user.click(screen.getByRole('button', { name: 'Mark done: Short answer: career goals' }));

    expect(
      screen.queryByRole('button', { name: 'Mark done: Short answer: career goals' }),
    ).not.toBeInTheDocument();
  });
});

describe('the do-next list', () => {
  it('shows only work the student owns, never work owed by others', () => {
    renderDashboard([withStudentWork(), withBlocker()]);

    expect(
      screen.getByRole('button', { name: 'Mark done: Short answer: career goals' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Mark done: Letter of recommendation' }),
    ).not.toBeInTheDocument();
  });

  it('says so plainly when there is nothing left on the student', () => {
    renderDashboard([withBlocker()]);

    expect(screen.getByText('Nothing on you right now.')).toBeInTheDocument();
  });
});

describe('reminding a recommender', () => {
  it('confirms the reminder and will not send a second one', async () => {
    const user = userEvent.setup();
    renderDashboard([withBlocker()]);

    await user.click(screen.getByRole('button', { name: 'Send Prof. Ruiz a reminder' }));

    expect(screen.getByRole('button', { name: 'Reminder sent today' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('leaves the confirmed button focusable, so the sender keeps their place', async () => {
    const user = userEvent.setup();
    renderDashboard([withBlocker()]);

    const remind = screen.getByRole('button', { name: 'Send Prof. Ruiz a reminder' });
    await user.click(remind);

    expect(screen.getByRole('button', { name: 'Reminder sent today' })).toHaveFocus();
  });

  it('says so plainly when nobody is holding the student up', () => {
    renderDashboard([withStudentWork()]);

    expect(screen.getByText('Nobody is holding you up.')).toBeInTheDocument();
  });
});

describe('the application table', () => {
  it('opens a row to show its requirements and reports the row as expanded', async () => {
    const user = userEvent.setup();
    renderDashboard([withStudentWork()]);

    const row = screen.getByRole('button', { name: /Chicago Trades & Technology Grant/ });
    await user.click(row);

    expect(row).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Proof of enrollment')).toBeInTheDocument();
  });

  it('names who is holding up an application that cannot be submitted', async () => {
    const user = userEvent.setup();
    renderDashboard([withBlocker()]);

    await user.click(screen.getByRole('button', { name: /Rauner First-Generation Award/ }));

    expect(screen.getByText(/Prof\. Ruiz still owes you something/)).toBeInTheDocument();
  });

  it('offers submission only once every requirement is done', async () => {
    const user = userEvent.setup();
    renderDashboard([withStudentWork()]);

    await user.click(screen.getByRole('button', { name: /Chicago Trades & Technology Grant/ }));
    expect(
      screen.queryByRole('button', { name: /^Submit Chicago Trades/ }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Mark done: Short answer: career goals' }));

    expect(screen.getByRole('button', { name: /^Submit Chicago Trades/ })).toBeInTheDocument();
  });

  it('moves an application to submitted once it is sent', async () => {
    const user = userEvent.setup();
    const ready = makeApplication({
      id: 'brennan',
      name: 'Brennan STEM Persistence Award',
      requirements: [makeRequirement({ done: true })],
    });
    renderDashboard([ready]);

    await user.click(screen.getByRole('button', { name: /Brennan STEM Persistence Award/ }));
    await user.click(screen.getByRole('button', { name: /^Submit Brennan/ }));

    expect(screen.getByRole('button', { name: 'Submitted (1)' })).toBeInTheDocument();
  });
});

describe('the status filters', () => {
  it('narrows the table to the chosen status', async () => {
    const user = userEvent.setup();
    renderDashboard([withStudentWork(), withBlocker()]);

    await user.click(screen.getByRole('button', { name: 'Waiting on others (1)' }));

    const table = screen.getByRole('region', { name: 'Your applications' });
    expect(within(table).getByText('Rauner First-Generation Award')).toBeInTheDocument();
    expect(
      within(table).queryByText('Chicago Trades & Technology Grant'),
    ).not.toBeInTheDocument();
  });

  it('reports the active chip as pressed', async () => {
    const user = userEvent.setup();
    renderDashboard([withBlocker()]);

    const chip = screen.getByRole('button', { name: 'Waiting on others (1)' });
    await user.click(chip);

    expect(chip).toHaveAttribute('aria-pressed', 'true');
  });

  it('offers another view rather than an empty table when a filter matches nothing', async () => {
    const user = userEvent.setup();
    renderDashboard([withBlocker()]);

    await user.click(screen.getByRole('button', { name: 'Waiting on others, $5,000' }));
    await user.click(screen.getByRole('button', { name: 'Waiting on others, $5,000' }));

    expect(screen.getByRole('button', { name: 'All applications (1)' })).toBeInTheDocument();
  });
});

describe('the money bar', () => {
  it('names each segment with its status and its dollars', () => {
    renderDashboard([withBlocker()]);

    expect(screen.getByRole('button', { name: 'Waiting on others, $5,000' })).toBeInTheDocument();
  });

  it('filters the table when a segment is clicked', async () => {
    const user = userEvent.setup();
    renderDashboard([withStudentWork(), withBlocker()]);

    await user.click(screen.getByRole('button', { name: 'Waiting on others, $5,000' }));

    const table = screen.getByRole('region', { name: 'Your applications' });
    expect(
      within(table).queryByText('Chicago Trades & Technology Grant'),
    ).not.toBeInTheDocument();
  });

  it('clears the filter when the active segment is clicked again', async () => {
    const user = userEvent.setup();
    renderDashboard([withStudentWork(), withBlocker()]);

    const segment = screen.getByRole('button', { name: 'Waiting on others, $5,000' });
    await user.click(segment);
    await user.click(segment);

    const table = screen.getByRole('region', { name: 'Your applications' });
    expect(within(table).getByText('Chicago Trades & Technology Grant')).toBeInTheDocument();
  });
});

describe('essay reuse', () => {
  it('adds the matching awards to the board and confirms it', async () => {
    const user = userEvent.setup();
    renderDashboard([withStudentWork()]);

    await user.click(screen.getByRole('button', { name: 'Start all 1 with this essay' }));

    const table = screen.getByRole('region', { name: 'Your applications' });
    expect(within(table).getByText('Devlin Civic Leadership Award')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Added to your list' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('brings the essay across as done, leaving only the form to do', async () => {
    const user = userEvent.setup();
    renderDashboard([withStudentWork()]);

    await user.click(screen.getByRole('button', { name: 'Start all 1 with this essay' }));

    expect(
      screen.getByRole('button', { name: 'Mark done: Application form' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Mark done: Community impact essay' }),
    ).not.toBeInTheDocument();
  });
});

describe('an application that lapsed unsubmitted', () => {
  it('drops out of the board entirely', () => {
    const lapsed = makeApplication({ name: 'Lapsed Award', deadline: '2026-08-01' });

    renderDashboard([lapsed]);

    expect(screen.queryByText('Lapsed Award')).not.toBeInTheDocument();
  });
});
