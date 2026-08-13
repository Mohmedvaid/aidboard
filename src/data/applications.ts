import { type Application, type Requirement, type ReuseCandidate, STUDENT } from '@/domain/types';

/**
 * One student, mid-cycle: eight applications across six institutions, in the
 * state the brief describes — some finished, some waiting on a professor, one
 * already won, one sent and undecided.
 *
 * Dates are fixed rather than relative to now. The seed is a scenario, and a
 * scenario that shifts under the reader is not reproducible.
 */
export const SEED_TODAY = '2026-08-12';

export const STUDENT_NAME = 'Maya Okonkwo';

export const AID_CYCLE = '2027–28 aid cycle';

export const SEED_APPLICATIONS: Application[] = [
  {
    id: 'rauner-first-generation',
    name: 'Rauner First-Generation Award',
    org: 'Illinois Community College Foundation',
    amount: 5000,
    deadline: '2026-08-17',
    submitted: false,
    awarded: false,
    requirements: [
      {
        id: 'rauner-statement',
        label: 'Personal statement (500 words)',
        owner: STUDENT,
        done: true,
      },
      {
        id: 'rauner-recommendation',
        label: 'Letter of recommendation',
        owner: 'Prof. Ruiz',
        done: false,
        askedOn: '2026-07-26',
      },
      { id: 'rauner-transcript', label: 'Official transcript', owner: STUDENT, done: true },
      { id: 'rauner-fafsa', label: 'FAFSA submission summary', owner: STUDENT, done: false },
    ],
  },
  {
    id: 'chicago-trades-technology',
    name: 'Chicago Trades & Technology Grant',
    org: 'City Colleges Foundation',
    amount: 3500,
    deadline: '2026-08-14',
    submitted: false,
    awarded: false,
    requirements: [
      { id: 'trades-program', label: 'Program of study confirmation', owner: STUDENT, done: true },
      { id: 'trades-goals', label: 'Short answer: career goals', owner: STUDENT, done: false },
      { id: 'trades-enrolment', label: 'Proof of enrollment', owner: STUDENT, done: true },
    ],
  },
  {
    id: 'okonkwo-family-endowed',
    name: 'Okonkwo Family Endowed Scholarship',
    org: 'Northern Illinois University',
    amount: 4000,
    deadline: '2026-09-01',
    submitted: false,
    awarded: false,
    requirements: [
      { id: 'okonkwo-essay', label: 'Community impact essay', owner: STUDENT, done: true },
      {
        id: 'okonkwo-endorsement',
        label: 'Advisor endorsement',
        owner: 'Dean Whitfield',
        done: false,
        askedOn: '2026-08-08',
      },
      { id: 'okonkwo-resume', label: 'Resume', owner: STUDENT, done: true },
    ],
  },
  {
    id: 'brennan-stem-persistence',
    name: 'Brennan STEM Persistence Award',
    org: 'Brennan Family Foundation',
    amount: 2500,
    deadline: '2026-08-28',
    submitted: false,
    awarded: false,
    requirements: [
      { id: 'brennan-essay', label: 'Community impact essay', owner: STUDENT, done: true },
      { id: 'brennan-transcript', label: 'Unofficial transcript', owner: STUDENT, done: true },
      { id: 'brennan-budget', label: 'Budget worksheet', owner: STUDENT, done: true },
    ],
  },
  {
    id: 'lakeview-nursing-pathway',
    name: 'Lakeview Nursing Pathway Scholarship',
    org: 'Lakeview Health System',
    amount: 6000,
    deadline: '2026-10-03',
    submitted: false,
    awarded: false,
    requirements: [
      { id: 'lakeview-hours', label: 'Clinical hours log', owner: STUDENT, done: false },
      {
        id: 'lakeview-statement',
        label: 'Personal statement (750 words)',
        owner: STUDENT,
        done: false,
      },
      {
        id: 'lakeview-reference',
        label: 'Supervisor reference',
        owner: 'Nurse Manager Diaz',
        done: false,
        askedOn: '2026-08-11',
      },
    ],
  },
  {
    id: 'illinois-map-supplement',
    name: 'Illinois MAP Grant supplement',
    org: 'ISAC',
    amount: 1800,
    deadline: '2026-09-19',
    submitted: false,
    awarded: false,
    requirements: [
      { id: 'map-fafsa', label: 'Verify FAFSA on file', owner: STUDENT, done: false },
      { id: 'map-residency', label: 'Residency documentation', owner: STUDENT, done: false },
    ],
  },
  {
    id: 'rotary-district-6450',
    name: 'Rotary District 6450 Scholarship',
    org: 'Rotary International',
    amount: 2000,
    deadline: '2026-07-30',
    submitted: true,
    awarded: false,
    requirements: [
      { id: 'rotary-form', label: 'Application form', owner: STUDENT, done: true },
      { id: 'rotary-references', label: 'Two references', owner: STUDENT, done: true },
    ],
  },
  {
    id: 'kaplan-returning-student',
    name: 'Kaplan Returning Student Award',
    org: 'Kaplan Educational Trust',
    amount: 1500,
    deadline: '2026-07-11',
    submitted: true,
    awarded: true,
    requirements: [{ id: 'kaplan-form', label: 'Application form', owner: STUDENT, done: true }],
  },
];

/**
 * Open awards the student's existing community-impact essay already satisfies.
 *
 * Seeded rather than scored. Real prompt-similarity matching is C-1 in
 * docs/BACKLOG.md and is the highest-leverage thing past this exercise.
 */
export const REUSE_CANDIDATES: ReuseCandidate[] = [
  {
    id: 'devlin-civic-leadership',
    name: 'Devlin Civic Leadership Award',
    org: 'Devlin Foundation',
    amount: 3000,
    deadline: '2026-09-25',
  },
  {
    id: 'neighborhood-futures',
    name: 'Neighborhood Futures Scholarship',
    org: 'Evanston Community Fund',
    amount: 2500,
    deadline: '2026-10-10',
  },
  {
    id: 'ward-49-service',
    name: 'Ward 49 Service Grant',
    org: 'Chicago Ward 49 Office',
    amount: 1200,
    deadline: '2026-09-08',
  },
];

/**
 * What an adopted reuse candidate starts with. The essay is already written —
 * that is the entire premise of the panel — so what remains is the form, which
 * appears in "do next" the moment the candidate is adopted.
 */
export const REUSE_REQUIREMENTS: Omit<Requirement, 'id'>[] = [
  { label: 'Community impact essay', owner: STUDENT, done: true },
  { label: 'Application form', owner: STUDENT, done: false },
];
