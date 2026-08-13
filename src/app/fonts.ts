import { Instrument_Sans, Inter } from 'next/font/google';

/**
 * Display face. Carries the hero figure, panel titles, and every award amount,
 * so only the weights those three uses need are loaded.
 */
export const displayFont = Instrument_Sans({
  subsets: ['latin'],
  weight: ['600', '700'],
  display: 'swap',
  variable: '--font-instrument-sans',
});

/** Body face for everything else. */
export const bodyFont = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-inter',
});
