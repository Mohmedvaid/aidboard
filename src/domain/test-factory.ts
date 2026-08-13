import type { Application, Requirement } from './types';
import { STUDENT } from './types';

/**
 * Fixtures for the suite. Tests build the case they are describing rather than
 * copying seed records, so a change to the seed data cannot quietly change what
 * a test asserts — and so each test states only the fields it depends on.
 */

let sequence = 0;
const nextId = (prefix: string): string => `${prefix}-${(sequence += 1)}`;

export function makeRequirement(overrides: Partial<Requirement> = {}): Requirement {
  return {
    id: nextId('req'),
    label: 'A requirement',
    owner: STUDENT,
    done: false,
    ...overrides,
  };
}

/** A requirement owed by somebody else, asked for on a given date. */
export function makeOwedRequirement(overrides: Partial<Requirement> = {}): Requirement {
  return makeRequirement({
    owner: 'Prof. Ruiz',
    askedOn: '2026-08-01',
    ...overrides,
  });
}

export function makeApplication(overrides: Partial<Application> = {}): Application {
  return {
    id: nextId('app'),
    name: 'An award',
    org: 'An institution',
    amount: 1000,
    deadline: '2026-09-01',
    submitted: false,
    awarded: false,
    requirements: [makeRequirement({ done: true })],
    ...overrides,
  };
}
