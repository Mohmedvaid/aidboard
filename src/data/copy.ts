/**
 * Every string the interface renders.
 *
 * Kept out of the components so the wording can be reviewed as wording. The
 * entries that interpolate are functions rather than templates assembled at the
 * call site, so a sentence is never built out of fragments spread across files.
 */
export const COPY = {
  product: {
    name: 'AidBoard',
    /** The wordmark is set in two tones, so it is stored in two pieces. */
    wordmarkLead: 'Aid',
    wordmarkTail: 'Board',
    title: 'AidBoard — every scholarship application in one place',
    description:
      'One screen for a student holding scholarship applications across several institutions: what to do next, what is stuck with someone else, and how many award dollars are still in play.',
  },

  hero: {
    eyebrow: 'Money still in play',
    /**
     * One sentence, held in three pieces because the count in the middle is
     * set in ink against the rest of the line. The pieces are stored together
     * so the sentence still reads as a sentence when it is reviewed.
     */
    across: {
      lead: 'Across',
      count: (count: number): string => `${count} open application${count === 1 ? '' : 's'}`,
      trail: '.',
    },
    blocked: (amount: string): string => `${amount} of it is sitting on someone else's desk.`,
    awarded: (amount: string): string => `${amount} already awarded.`,
  },

  moneyBar: {
    label: 'Award dollars by status',
    segment: (status: string, amount: string): string => `${status}, ${amount}`,
  },

  status: {
    awarded: 'Awarded',
    submitted: 'Submitted',
    ready: 'Ready to send',
    waiting: 'Waiting on others',
    progress: 'In progress',
  },

  actions: {
    title: 'Do next',
    meta: (count: number): string => `${count} left, sorted by deadline`,
    markDone: (label: string): string => `Mark done: ${label}`,
    emptyTitle: 'Nothing on you right now.',
    emptyBody: 'Every open application is either sent or waiting on someone else.',
  },

  blockers: {
    title: 'Waiting on someone else',
    meta: (count: number): string => (count === 0 ? 'clear' : `${count} outstanding`),
    waitedFor: (days: number): string => `asked ${days}d ago`,
    remind: 'Send a reminder',
    reminded: 'Reminder sent today',
    remindLabel: (owner: string): string => `Send ${owner} a reminder`,
    emptyTitle: 'Nobody is holding you up.',
    emptyBody: 'Everything outstanding is yours to finish.',
  },

  reuse: {
    eyebrow: 'Essay you already wrote',
    heading: (count: number): string =>
      `Your "community impact" essay fits ${count} more open award${count === 1 ? '' : 's'}`,
    body: 'Same prompt, same word count. Nothing new to write.',
    start: (count: number): string => `Start all ${count} with this essay`,
    started: 'Added to your list',
  },

  filters: {
    all: 'All applications',
    label: (name: string, count: number): string => `${name} (${count})`,
    legend: 'Filter applications by status',
  },

  table: {
    label: 'Your applications',
    expand: (name: string): string => `Requirements for ${name}`,
    owedByYou: 'you',
    /** Marks beside each requirement. Decorative: the strike-through and the
        owner column carry the meaning for anyone who cannot see them. */
    requirementDone: '✓',
    requirementOutstanding: '○',
    submit: 'Submit application',
    submitLabel: (name: string): string => `Submit ${name}`,
    blocked: (owners: string): string => `Can't submit yet. ${owners} still owes you something.`,
    emptyTitle: 'No applications in this view.',
    emptyBody: 'Pick another filter above.',
  },

  deadline: {
    closed: 'Closed',
    today: 'Due today',
    tomorrow: 'Due tomorrow',
    inDays: (days: number): string => `Due in ${days} days`,
    onDate: (date: string): string => `Due ${date}`,
  },
} as const;
