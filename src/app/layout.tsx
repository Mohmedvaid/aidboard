import type { ReactNode } from 'react';

import { bodyFont, displayFont } from './fonts';
import './globals.css';

export default function RootLayout({ children }: { children: ReactNode }): ReactNode {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}
