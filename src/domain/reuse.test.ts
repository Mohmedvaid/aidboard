import { describe, expect, it } from 'vitest';

import { applicationFromCandidate, type RequirementTemplate } from './reuse';
import { applicationStatus } from './status';
import { STUDENT, type ReuseCandidate } from './types';

const candidate: ReuseCandidate = {
  id: 'devlin-civic-leadership',
  name: 'Devlin Civic Leadership Award',
  org: 'Devlin Foundation',
  amount: 3000,
  deadline: '2026-09-25',
};

const requirements: RequirementTemplate[] = [
  { label: 'Community impact essay', owner: STUDENT, done: true },
  { label: 'Application form', owner: STUDENT, done: false },
];

describe('applicationFromCandidate', () => {
  it('carries the award’s name, organisation, amount, and deadline across', () => {
    const application = applicationFromCandidate(candidate, requirements);

    expect(application).toMatchObject({
      name: 'Devlin Civic Leadership Award',
      org: 'Devlin Foundation',
      amount: 3000,
      deadline: '2026-09-25',
    });
  });

  it('starts the application neither submitted nor awarded', () => {
    const application = applicationFromCandidate(candidate, requirements);

    expect(application.submitted).toBe(false);
    expect(application.awarded).toBe(false);
  });

  it('brings the already-written essay across as done', () => {
    const application = applicationFromCandidate(candidate, requirements);

    expect(application.requirements[0]).toMatchObject({
      label: 'Community impact essay',
      done: true,
    });
  });

  it('leaves the form outstanding, so it appears as work to do', () => {
    const application = applicationFromCandidate(candidate, requirements);

    expect(applicationStatus(application)).toBe('progress');
  });

  it('derives ids from the candidate, so adopting twice cannot collide', () => {
    const first = applicationFromCandidate(candidate, requirements);
    const second = applicationFromCandidate(candidate, requirements);

    expect(first.id).toBe(second.id);
    expect(first.requirements.map((requirement) => requirement.id)).toEqual(
      second.requirements.map((requirement) => requirement.id),
    );
  });

  it('gives each requirement a distinct id', () => {
    const application = applicationFromCandidate(candidate, requirements);

    const ids = application.requirements.map((requirement) => requirement.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('produces a ready application when the template has nothing outstanding', () => {
    const application = applicationFromCandidate(candidate, [
      { label: 'Community impact essay', owner: STUDENT, done: true },
    ]);

    expect(applicationStatus(application)).toBe('ready');
  });
});
