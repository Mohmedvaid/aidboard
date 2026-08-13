import type { ReactNode } from 'react';

export default function Page(): ReactNode {
  return (
    <main className="mx-auto max-w-shell px-5xl pt-6xl pb-9xl">
      <p className="font-display text-figure tracking-figure text-indigo">$24,300</p>
      <p className="mt-md text-xs tracking-caps text-soft uppercase">token check</p>
      <div className="mt-3xl grid grid-single md:grid-split gap-3xl">
        <div className="rounded-xl border border-rule bg-card p-4xl transition-quick">a</div>
        <div className="rounded-xl border border-rule bg-card p-4xl">b</div>
      </div>
    </main>
  );
}
