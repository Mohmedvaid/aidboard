# CLAUDE.md

Operating instructions for agentic work in this repository. Read before writing code. If a request conflicts with something here, say so before proceeding.

---

## The project

A one-page student scholarship dashboard, deliberately small. The product argument is in `README.md`; the cuts are in `docs/BACKLOG.md` with reasoning. Most "obvious improvements" were already considered and rejected.

**Do not add anything the current branch's ticket did not ask for.** If you notice something worth building, append it to `docs/BACKLOG.md` and keep going.

`student-dashboard.html` at the repo root is the working prototype. It is the settled reference for layout, interaction behaviour, and copy. Reimplement it against the token system and the domain layer. Do not redesign it.

---

## Non-negotiables

1. **Nothing is committed to `main`.** Branch, then merge `--no-ff`.
2. **No hardcoded design values.** No hex, no `px` sizes, no magic spacing in components. Everything resolves to a token in `@theme`. Tailwind's own scales are cleared, so an undeclared value will not compile.
3. **No hardcoded content.** Copy and seed data live in `src/data/`.
4. **No magic numbers in logic.** Thresholds are named constants in `src/domain/constants.ts` with a comment justifying the value.
5. **80% coverage floor**, enforced in `vitest.config.ts`. `src/domain/` should sit at 100%.
6. **TypeScript `strict`.** No `any`, no `@ts-ignore` without a named reason.
7. **Domain logic is pure.** Data in, data out. No React, no DOM, no ambient clock.

---

## Architecture

```
app/  →  components/  →  domain/  →  data/
                      ↘  lib/
```

One direction, enforced by lint. `domain/` importing from `components/` is both a lint error and a design error. `data/` may import types from `domain/types.ts` only.

**Server vs client.** Default to server components. `"use client"` goes on the interactive subtree only, so the shell ships no JavaScript and the first paint is real content.

**State.** One `useReducer`, typed and exhaustive. No `localStorage`, no persistence; state resets on reload and that is intended. Derived values come from domain functions via `useMemo`, never stored in state.

**Time.** Never `new Date()` or `Date.now()` inside domain logic. The current date is a parameter, read once at the app boundary.

---

## Code standards

- Functions are verbs (`applicationStatus`, `rankActions`), booleans read as assertions (`isBlocked`, `canSubmit`), types are singular nouns (`Application`).
- One reason to exist per function. Early return over nesting. Explicit return types on exports.
- **Comment *why*, never *what*.** If a comment restates the line below it, delete it. Every non-obvious constant gets a one-line justification. Exported domain functions get a short TSDoc block, not an essay.
- Props typed with an exported interface. No component over ~120 lines. Presentational components take data and callbacks; they do not compute status.
- Every interactive element is a real `<button>` or `<a>`. Never `onClick` on a `div`.

---

## Accessibility, treated as correctness

- One `<main>`, headings in order, none skipped.
- Every control has an accessible name; icon-only buttons get `aria-label`.
- Expandable rows set `aria-expanded`.
- Visible focus everywhere. Never `outline: none` without a replacement.
- **Colour never carries meaning alone.** Status is always also a word.
- Honour `prefers-reduced-motion`.
- WCAG AA for text, 3:1 for UI boundaries. Note that some status fills clear 3:1 as fills but not 4.5:1 as text, so status tags use soft backgrounds with `--color-ink` labels, never coloured text on surface.

---

## SEO and performance

- Metadata via the Next `metadata` export: title, description, canonical, Open Graph, Twitter.
- One `<h1>`. `<title>` not identical to it.
- Fonts via `next/font`, preloaded, `display: swap`. No layout shift.
- No chart library, no icon package. Inline the handful of SVGs.
- No client-side fetching on first paint.
- Target Lighthouse 95+ across all four categories.

---

## Testing

**Exhaustive on `src/domain/` and `src/lib/`:** every status branch including precedence conflicts, aggregation including empty and single-status sets, ranking including tie-breaks, date boundaries (today, tomorrow, past, far future), every reducer action plus the unknown-action case.

**Smoke on `src/components/`:** renders with representative props, primary interaction fires the expected callback, empty states render.

**How:** arrange / act / assert with blank lines between. Test names read as sentences (`blocks submission when a recommender requirement is outstanding`). Fixtures come from a factory (`makeApplication(overrides)`), never copied literals. Test behaviour through the public API. **No snapshot tests.**

---

## Git

- Branches: `feat/`, `fix/`, `test/`, `docs/`, `chore/`, `refactor/`, kebab-case.
- Conventional Commits: `type(scope): subject`, imperative, lowercase, no trailing period, under 72 chars. Body explains *why* when it is not obvious.
- **Three to six commits per branch**, each a reviewable step. One giant commit is a failure, not efficiency.
- Every commit compiles and passes tests.
- Merge `--no-ff`, delete the branch. **Never squash** — the sequence is the deliverable.

---

## Definition of done

- [ ] Ticket's acceptance criteria met
- [ ] `pnpm lint`, `pnpm build`, `pnpm test:cov` all clean, coverage ≥80%
- [ ] No hardcoded colours, fonts, spacing, copy, or thresholds
- [ ] Keyboard navigable, every control named
- [ ] Holds at 375 / 768 / 1440
- [ ] Comments say why; nothing shipped that the ticket did not ask for

---

## Things that would be wrong here

The tempting defaults, listed because they are tempting:

- A chart library for one bar. It is five divs.
- A state manager. One reducer is enough.
- Routing, for a single-page exercise.
- A settings screen or dark-mode toggle that goes nowhere. Links out may dead-end; the dashboard itself may not.
- Tests written against the seed data instead of factories.
- A `utils.ts` grab-bag. Name modules for what they do.
