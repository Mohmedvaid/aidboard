# Rationale

The five bullets requested with the submission.

---

**Workflow: applying to scholarships, from the student's side.**
It is your domain, but the half the platform does not own. The product is built for administrators, donors, and reviewers, and it serves them well. The student sees a portal per institution. Someone holding eight applications across five schools has no single view of their own process, and there is no obvious place for one to live except here.

**Surfaced first: how much money is still available, and how much of it is stuck behind someone else.**
Every dashboard I have seen for this workflow measures progress in applications completed. That treats a $1,200 award and a $6,000 award as equal units, so a student who finished the small ones and stalled on the large ones sees a healthy progress bar and has a bad situation. Denominating everything in award dollars fixes that, and it changes what the screen recommends: the ranked task list sorts by deadline first, then by dollars at stake.

**The second decision was separating work I own from work someone else owes me.**
The failure mode in this workflow is almost never the form. It is the professor who has not sent the letter. Every tool buries that in the same checklist as items the student controls. Pulling it into its own panel makes the task list genuinely actionable, makes blocked dollars measurable, and gives the student something to do about a blocker they do not control.

**Left out, deliberately: authentication, persistence, a real matching engine, and an essay editor.**
The essay-reuse suggestions are seeded rather than scored, and reload resets state. You said to cut scope rather than quality, so those are cut and written down in `docs/BACKLOG.md` with reasoning for each, rather than half-built. What did ship is complete: five working interactions and a screen that holds together.

**Next, with more time: real essay-to-award matching.**
Scoring prompt similarity and word-count compatibility across open awards turns the reuse panel from a demo into the most valuable thing on the screen, and it is the same matching problem you already solve for administrators, pointed the other way. After that: recommender status derived from actual signal instead of a manual reminder, and ranking by expected value rather than deadline.

---

**On the repo.** The dashboard is the exercise. The repository around it is not scope creep on it: your posting says you hire for fluency in agentic development and that nearly all of your product code is AI-generated, so I would rather show you how I work than describe it. The standards in `CLAUDE.md` and the commit history are the artifact there.
