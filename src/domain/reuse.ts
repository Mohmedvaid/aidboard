import type { Application, Requirement, ReuseCandidate } from './types';

/** A requirement before it belongs to an application and has an id. */
export type RequirementTemplate = Omit<Requirement, 'id'>;

/**
 * Turns an open award the student's existing essay already fits into a real
 * application on their board.
 *
 * The essay arrives already done — that is the whole point of the panel. What
 * is left is the form, which is a genuinely new task and appears in "do next"
 * the moment the candidate is adopted.
 *
 * Ids are derived from the candidate rather than generated, so adopting the
 * same set twice cannot produce two applications the student cannot tell apart.
 */
export function applicationFromCandidate(
  candidate: ReuseCandidate,
  requirements: readonly RequirementTemplate[],
): Application {
  return {
    id: candidate.id,
    name: candidate.name,
    org: candidate.org,
    amount: candidate.amount,
    deadline: candidate.deadline,
    submitted: false,
    awarded: false,
    requirements: requirements.map((requirement, index) => ({
      ...requirement,
      id: `${candidate.id}-${index}`,
    })),
  };
}
