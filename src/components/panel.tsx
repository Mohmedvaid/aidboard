import type { ReactNode } from 'react';

export interface PanelProps {
  title: string;
  /** Right-aligned count or state, sitting on the title's baseline. */
  meta?: string;
  children: ReactNode;
}

/** A titled card. Carries no rules of its own; it is a frame. */
export function Panel({ title, meta, children }: PanelProps): ReactNode {
  return (
    <section className="rounded-xl border border-rule bg-card">
      <div className="flex items-baseline justify-between gap-lg border-b border-rule px-4xl pt-3xl pb-xl">
        <h2 className="font-display text-base font-semibold tracking-snug">{title}</h2>
        {meta !== undefined && <p className="text-xs text-faint">{meta}</p>}
      </div>
      <div className="px-4xl pt-sm pb-3xl">{children}</div>
    </section>
  );
}
