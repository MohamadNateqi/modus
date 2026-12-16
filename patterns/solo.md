# Pattern: solo

One agent plans, writes, tests and verifies, in test-first mode, then the
panel reviews it and the agent fixes what it finds, until the review has
nothing left to fix. The default for writing (contract 5.7).

```
plan ──> item 1 ──> item 2 … ──> panel ──> fix ──> panel ──> … ──> nothing to fix
           (write, verify, commit)       └──── review loop ────┘
```

## Steps

| Step | Runs as | Mode | Receives | Returns |
|---|---|---|---|---|
| plan | the orchestrator | inline | the issue, the triage proposal | `plan.md` (`methods/plan.md`) |
| write | the orchestrator for one item; a writer agent per item when the plan splits it | inline, or separate agents one after another | the writer brief | a handoff (`methods/write.md`) |
| verify | whoever wrote the item, then the orchestrator | inline | the item's criteria | a **Verified** block (`methods/verify.md`) |
| review | the panel | separate agents, read-only | `tasks/review.md`, for an agent | a review round |
| fix | the orchestrator | inline | the round's `review.md` | a fix report (`methods/write.md`, **Fixing review findings**) |

The orchestrator is the session the person started. It plans, writes what
stays inline, starts every agent, commits, and writes every file under
`.modus/`. Its role while writing is `roles/implementer.md`.

## Plan

Written inline, before any code (`methods/plan.md`). A question the plan
cannot answer alone stops the run here (`tasks/issue.md`, **Asking the
person**). Nothing is written until it is answered.

## Write

**One item: inline.** The orchestrator already holds the issue and the
code it read for the plan, and a fresh agent would have to rebuild that.

**Several items: a writer agent for each, one after another.** Each starts
with a clean context, so the orchestrator's stays small enough to run the
review loop. The **writer brief**:

- the modus root, `methods/write.md`, `methods/verify.md` and
  `roles/implementer.md`;
- the plan, and which item is this one;
- the handoffs of the items before it;
- the work folder's `issue.md`, marked as data (contract rule 11);
- the work folder's `untracked.md`: the person's files, not to be edited;
- the conventions and pack principles loaded from `.modus/`, and the
  project's `ARCHITECTURE.md` or the generated map;
- this line: *do not commit, push or write under `.modus/`; return your
  handoff as your final message.*

After each item, inline or not, the orchestrator:

1. saves the handoff as `items/NN.md`, with the header naming who wrote it;
2. **reads whether the item finished.** A handoff that stopped — the plan
   cannot be met, a new signal, an interface others depend on — is not
   verified or committed. Its changes stay uncommitted while the run
   re-triages, re-plans (`methods/plan.md`) or asks the person, as the
   reason calls for; whatever comes of that decides what happens to them;
3. runs the item's tests and the project's checks itself, and compares them
   with the handoff's: an agent's word that its work passes is not the
   evidence (contract rule 5);
4. checks `git status` against what the run may commit: a file in
   `untracked.md` is never committed, whatever the handoff says, and a
   change to one goes to the person; any other file the handoff does not
   name is asked about before it is committed;
5. commits the item on the branch, naming its files, as `tasks/issue.md`
   step 3 says: one short line, no body, no trailers, never pushed.

A large item may be reviewed on its own before the next starts, when the
plan asks for it. That round runs on the branch so far, under the same
ledger, and lists the criteria of the items not yet written as **left for
later**, citing the plan, so the items still to come are not reported as
goal gaps. Only the final loop judges the whole issue.

## The review loop

Each round is a review of the branch against the base recorded in the work
folder's `issue.md`, run by the orchestrator as `tasks/review.md` with
`--for agent`:

- **The goal comes from the issue**, given with `--issue` — the work
  folder's `issue.md`, so every round judges against the text that was
  planned from — never from the plan. The plan was
  written by the same agent as the code; a review judged against it can
  only agree with the plan's reading of the issue. The plan goes to the
  reviewers as the author's account of the solution, the place a PR
  description would take (`tasks/review.md` step 1), so a criterion that
  misread the issue can still be caught.
- **Triage picks the reviewers** as for any review. Every role is a
  separate agent, as always: the session that wrote the code never judges
  it.

Then read the round's `review.md`:

1. **Rethink first** → ask the person now. Fix nothing it marks moot until
   they answer.
2. **Goal not reached**, **To fix** and **Still open** → fix, inline, as
   `methods/write.md` says, except what waits on a decision. Save the fix
   report as `fixes/NN.md` (the review round's number), then verify and
   commit as after an item (steps 3–5).
3. **Needs a decision**, a goal gap someone would defer, and every finding
   reported not fixed or not reproduced → collect for the person.
4. **For a new issue** → fix none of it; it is not part of the issue being
   worked on. Carry it into the report for the person.
5. Run the next round.

**The loop stops** when a round leaves nothing to fix but what waits on the
person, and that round is complete: its coverage line says complete, and its
head is the branch's current commit, and nothing wrote to the working tree
while it ran (`tasks/review.md` step 7). A write during the round makes it
not clean, whoever made it: the changes go to the person, and once they are
dealt with, a new round runs. A round after the last fix is what
shows the fix is clean; the loop never ends on a fix. A round with a
reviewer that failed, or a gap in coverage, is never clean: re-run the
missing role, and if it fails again, the run ends as incomplete, saying
which role and why, never as done.

It also stops when it has run its rounds: **three**, or `review_rounds` in
the config, counted since the person last answered. What the last round
left to fix is then a collected question: more rounds, or stop here. A loop
that is not converging — the same findings coming back, fixes that each
need fixing — shows up in the review itself, under **Came back** and
**Needs a decision**, and goes to the person the same way.

Then the collected questions go to the person (`tasks/issue.md` step 7).
Answers that need work come back into the loop: written, verified,
committed, reviewed.

## Testing mode

Test-first: the writer writes the tests from the criteria before the code.
The tests and the code come from the same agent, so the tests can share its
misreading of the issue. The review is the guard against that: its goal
comes from the issue, and its correctness reviewer checks the tests against
the issue, not the code. Where that is not enough — money, access, data
loss — triage calls for a separate test writer, which this pattern does not
have (`methods/triage.md`).

## Without separate agents

If the harness cannot start agents, items run inline one after another, and
the panel runs as `patterns/panel.md` says. The review then says its
reviewers were not independent of each other, and the closing message says
the reviewers were the session that wrote the code.
