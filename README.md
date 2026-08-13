# AidBoard

[![CI](https://github.com/Mohmedvaid/aidboard/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Mohmedvaid/aidboard/actions/workflows/ci.yml)

A one-page dashboard for students managing scholarship applications across multiple institutions.

Take-home exercise, August 2026.

**Live:** [aidboard.vercel.app](https://aidboard.vercel.app)

---

## The problem

Scholarship platforms are administrator tools. They are built around the financial aid officer reviewing applicants, the foundation tracking fund utilisation, the donor seeing impact. That is the paying customer and the tooling reflects it.

The student experiences the same system as a series of disconnected portals. Someone holding eight applications across five institutions logs into five systems, each with its own status vocabulary and its own deadline. Nobody owns the student's view of their own process.

The consequence is not inconvenience. It is that money goes unclaimed: applications lapse because a recommendation letter never arrived and nobody was tracking it, and students skip awards they would qualify for because the marginal effort looks higher than it is, when they already wrote the essay.

## What the screen answers

| Question | How |
| --- | --- |
| What do I do next? | One ranked list, deadline first then dollars, containing only work the student personally owns |
| Where do I stand? | A segmented bar sized by **award dollars**, not application count |
| What can I act on now? | Complete a requirement, remind a recommender, or submit a finished application, all inline |

## Three decisions worth defending

**Dollars are the unit, not percent complete.**
"3 of 8 complete" treats a $1,200 award and a $6,000 award as equal units of progress. A student who finished the small ones and stalled on the large ones gets a healthy-looking bar and a bad situation. Every aggregate, every sort, and the hero figure are denominated in award dollars. The cost is a fractionally higher cognitive load on first read. The benefit is that the display stops lying.

**Work owned by other people is separated from work owned by the student.**
The failure mode here is almost never the form. It is the professor who has not sent the letter and the registrar who has not released the transcript. Every tool buries those in the same checklist as items the student controls. Splitting them makes the task list genuinely actionable, makes blocked dollars measurable, and gives the student an action against a blocker they do not control.

**Written work is an asset, not a one-off.**
Students write the same community-impact essay six times. Surfacing "this essay already fits three more open awards, worth $6,700" converts sunk effort into new applications. It is also the same matching problem the platform already solves for administrators, pointed the other way.

## Scope

Built to a one-hour scope on purpose. Everything past it is written down in [`docs/BACKLOG.md`](docs/BACKLOG.md) with reasoning, rather than half-built.

**In:** the dashboard, five working interactions, typed seed data, domain logic under test.
**Out:** auth, persistence, a real matching engine, an essay editor, notifications, integrations.

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 15, App Router | Server shell, one client island. First paint is real content. |
| Language | TypeScript, `strict` | The domain model *is* the product argument, so it should be typed |
| Styling | Tailwind v4 `@theme` tokens | Every colour, size, and space step is a token. Tailwind's own scales are cleared, so an undeclared value cannot compile. |
| Testing | Vitest + Testing Library | 80% floor enforced in config. Domain layer at 100%. |
| Hosting | Vercel | Zero-config for this stack. A static export would work but would lose the server/client split. |

No database, no API routes, no auth. Data is a typed seed module.

## Architecture

```
src/
  app/          Route shell, metadata, fonts, tokens. Server components.
  components/   Presentational. Token-driven. No business rules.
  domain/       Pure functions and the reducer. All product logic.
  data/         Typed seed data
  lib/          Generic formatters
```

Dependencies point one way: `app → components → domain → data`, with `lib` open to all. Enforced by lint, not convention, because a rule leaking from `domain/` into a component is a design error and not just a style one.

Two things follow from that:

- **Status is derived in one place.** An application can satisfy several conditions at once, so precedence is ordered: `awarded → submitted → lapsed → ready → blocked → in progress`. First match wins.
- **The clock is injected, never read ambiently.** No `new Date()` below `src/app/`, enforced by lint. It is what makes date logic testable at its boundaries and keeps seed data from rotting.

The date the route injects is the seed's own (`2026-08-12`), not the wall clock. The seed is a fixed scenario built around one specific day; reading the real clock would lapse its deadlines one at a time until the screen no longer showed what it was built to show. Injection is what makes that a one-line choice at the boundary rather than a rewrite.

## Running it

```bash
pnpm install
pnpm dev
pnpm test
pnpm test:cov     # fails under 80%
pnpm lint
pnpm build
```

`NEXT_PUBLIC_SITE_URL` is the deployed origin that the canonical link and the Open Graph URL resolve against. It is set for Vercel builds in [`vercel.json`](vercel.json), so it lives in version control and moves with the branch rather than sitting in a dashboard nobody reviews. Local builds fall back to `http://localhost:3000`.

Point it at a custom domain by editing that one value. Preview deployments inherit the production origin deliberately: a preview should not advertise itself as the canonical copy, and Vercel already serves previews with `X-Robots-Tag: noindex`.

## What is enforced, and where

The standards in [`CLAUDE.md`](CLAUDE.md) are not honour-system. Each one fails something:

| Standard | Enforced by |
| --- | --- |
| No hardcoded colours, sizes, or spacing | Tailwind's own scales are cleared in `@theme`, so `p-4` and `bg-blue-500` compile to nothing |
| No arbitrary values as an escape hatch | ESLint rejects a bracketed value in any `className` |
| No ambient clock below `src/app` | ESLint rejects `new Date()` and `Date.now()` outside the route boundary |
| One-directional layer boundaries | ESLint rejects an import pointing back up the stack |
| 80% coverage, 100% on `domain` and `lib` | Vitest exits non-zero on a threshold miss, failing CI |
| Formatting | Prettier via a lint-staged pre-commit hook, staged files only |
| Conventional Commits under 72 characters | commitlint via a commit-msg hook |

[CI](.github/workflows/ci.yml) runs lint, build, and coverage on every push to `main` and every pull request.

## How this was built

Written through agentic tooling (Claude Code) against the standards in [`CLAUDE.md`](CLAUDE.md), working off branches with conventional commits. The history shows the sequence of decisions, not just the result.
