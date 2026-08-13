/**
 * Calendar-day arithmetic on ISO `YYYY-MM-DD` strings.
 *
 * Every function here takes the current date as an argument. Nothing in this
 * module reads a clock, which is what makes the boundaries — today, tomorrow,
 * yesterday — testable rather than dependent on when the suite happens to run.
 */

const MILLISECONDS_PER_DAY = 86_400_000;

/** Parses an ISO date as UTC midnight, so a timezone cannot shift the day. */
function atUtcMidnight(isoDate: string): number {
  return Date.parse(`${isoDate}T00:00:00Z`);
}

/**
 * Whole days from `today` to `isoDate`. Negative once the date has passed,
 * zero on the day itself.
 */
export function daysUntil(isoDate: string, today: string): number {
  return Math.round((atUtcMidnight(isoDate) - atUtcMidnight(today)) / MILLISECONDS_PER_DAY);
}

/**
 * Whole days since `isoDate`. Negative for a date in the future.
 *
 * Measured by swapping the arguments rather than negating the result: `-0` is
 * a real value in JavaScript and it would leak into anything that compares
 * against zero.
 */
export function daysSince(isoDate: string, today: string): number {
  return daysUntil(today, isoDate);
}

/** `12 Aug` style short form, used once a deadline is too far out to count. */
export function formatShortDate(isoDate: string): string {
  return new Date(atUtcMidnight(isoDate)).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
