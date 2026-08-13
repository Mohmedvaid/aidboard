import type { ReactNode } from 'react';

/**
 * The two glyphs the screen uses, inlined.
 *
 * An icon package would be several kilobytes and a build step for a tick and a
 * chevron. Both are decorative — every control that carries one also carries an
 * accessible name — so both are hidden from assistive technology.
 */

export function TickIcon(): ReactNode {
  return (
    <svg
      viewBox="0 0 11 9"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="h-auto w-xl"
    >
      <path
        d="M1 4.5L4 7.5L10 1.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CaretIcon(): ReactNode {
  return (
    <svg
      viewBox="0 0 7 11"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="h-xl w-auto"
    >
      <path
        d="M1.5 1L5.5 5.5L1.5 10"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
