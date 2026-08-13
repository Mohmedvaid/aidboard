# Backlog

MoSCoW, with reasoning. **Must** is the one-hour scope. Everything below it is written down precisely so it does not get half-built.

The brief said scope management is part of the job. This is where that judgement is visible.

---

## Must — shipped

| ID | Item |
| --- | --- |
| AB-1 | Hero figure: award dollars still in play |
| AB-2 | Money bar segmented by dollars, clickable to filter |
| AB-3 | Ranked "do next" list, student-owned work only, deadline then amount |
| AB-4 | Complete a requirement inline, with derived state recomputing |
| AB-5 | "Waiting on someone else" panel |
| AB-6 | Send a reminder to a recommender |
| AB-7 | Essay reuse: add matching open awards |
| AB-8 | Application list with expandable requirement detail |
| AB-9 | Submit an application whose requirements are complete |
| AB-10 | Status filter chips with counts |
| AB-11 | Domain layer at 100%, overall floor 80% |
| AB-12 | Metadata, semantic structure, keyboard and contrast pass |

---

## Should — next

**S-1 · Persist session state.** Reload resets everything. `localStorage` fixes it in fifteen minutes. Cut because persistence without auth is a half-answer, and the exercise is about product judgement rather than plumbing.

**S-2 · Undo on completion.** Marking a requirement done is irreversible in-session. Cheap with a reducer that keeps prior state. Cut because it adds a control to a dense screen for a low-stakes action.

**S-3 · Urgency in the money bar.** The bar shows status. It does not show that $6,000 of "waiting" closes in five days. Cut because encoding two variables in one element risks confusing both.

**S-4 · Missed-deadline surfacing.** Applications that lapse unsubmitted currently drop out of the totals silently. A student needs to know that happened, even though the money is gone.

**S-5 · Zero state.** The brief specified a student mid-process, which is what this is designed for. A genuine first-run state is an onboarding screen, a different design problem.

---

## Could — real product, not this exercise

**C-1 · Real essay-to-award matching.** The reuse panel is seeded, not scored. Scoring prompt similarity and word-count compatibility across open awards is the highest-leverage item here, and it is the same matching the platform already performs for administrators, pointed at the student.

**C-2 · Recommender status from real signal.** "Asked eleven days ago" is a stored field. Deriving it from sent mail or portal state turns a manual nudge into a system that knows whether the letter arrived.

**C-3 · Ranking by expected value.** Currently deadline then amount. Better: amount × probability of award × effort remaining. Needs historical data this exercise does not have.

**C-4 · Document locker.** Transcripts, FAFSA summaries, and resumes get re-uploaded per portal. One store per student, referenced by each application.

**C-5 · Deadline reminders.** Email or push at meaningful intervals. Straightforward, and outside a single-screen exercise.

**C-6 · Disbursement tracking.** Awarded is not the end. Disbursement, renewal conditions, and GPA requirements follow. A separate surface.

---

## Won't

**W-1 · Authentication.** Real requirement, zero evaluative value here, an hour of work.

**W-2 · Administrator or reviewer views.** Already the platform's strength. Building a worse version would show poor judgement about where the gap is.

**W-3 · Essay editor.** Writing tools are their own product. This tracks written work; it does not host it.

**W-4 · SIS, FAFSA, and transcript integrations.** Platform infrastructure, not screen-level.

**W-5 · Native mobile.** Responsive covers the exercise.

**W-6 · Gamification.** Streaks, badges, completion confetti. Students are not completing a checklist, they are paying for school. Score the money, not the behaviour.

---

## Discovered during build

Recorded rather than acted on.

| ID | Item |
| --- | --- |
| D-1 | Deadline text flips relative → absolute at a threshold; the right value is a research question, not a guess |
| D-2 | Reminders are session-scoped; real behaviour needs a per-recommender cooldown |
| D-3 | Adjacent money-bar segments cannot all sit 3:1 apart in luminance without breaking the palette's semantics. Resolved with a surface-coloured hairline between segments, so each fill is measured against the separator. |
| D-4 | Two status fills clear 3:1 as fills but not 4.5:1 as text. Status tags therefore use soft backgrounds with ink labels. |
| D-5 | No single label colour clears 4.5:1 across all five bar fills — white fails on the light ones, ink on the dark ones. The fills carry quantity; the legend beneath carries the figures in ink, and each segment names itself to a screen reader. |
| D-6 | `--faint` and `--slate` were a shade light for AA (3.15:1 and 2.56:1). Darkened to #6F707E and #8E91A2. The hue is unchanged; only lightness moved. |
| D-7 | Below 720px the table hides deadline, status, and caret, which removes them from the accessibility tree as well as the layout. A narrow-viewport reader loses status entirely. The fix is a stacked row rather than hidden columns, which is a layout decision the prototype has not made. |
