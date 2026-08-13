import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { COPY } from '@/data/copy';

import { bodyFont, displayFont } from './fonts';
import './globals.css';

/**
 * Deployment origin. Next needs an absolute base to resolve the canonical link
 * and the Open Graph URL; on Vercel it is supplied at build time, and the
 * localhost fallback keeps `next build` honest on a machine without it.
 */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // Deliberately not the same string as the <h1>. The heading is the figure
  // itself; the title has to say what the page is to somebody reading a tab or
  // a search result with no screen in front of them.
  title: COPY.product.title,
  description: COPY.product.description,
  applicationName: COPY.product.name,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: COPY.product.name,
    title: COPY.product.title,
    description: COPY.product.description,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: COPY.product.title,
    description: COPY.product.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f7f6f1',
};

export default function RootLayout({ children }: { children: ReactNode }): ReactNode {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}
