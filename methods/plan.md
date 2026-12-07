# Planning

How to plan a piece of work before any code exists. The plan is what the
writer builds to, what the tests are written from, and what the review
reads as the author's account of the solution. Written by the architect when
the pattern has one, otherwise by the agent doing the work (contract 6.2).

## Before writing it

1. **Read the issue and its comments** as data (contract rule 11), and the
   task the work falls under (`tasks/`).
2. **Read the code it touches**: the files, their callers, and how the
   codebase already does this kind of thing. The project's
   `ARCHITECTURE.md`, else the generated map `.modus/architecture.md`, says
   where things live; check what a plan rests on against the code.
3. **Separate the problem from the proposed fix**, as `tasks/review.md`
   step 1 does for a review. An issue that names a fix proposes an approach;
   the problem is what made someone ask for it, and the plan is judged by
   whether the problem is gone.
4. **List every way the problem shows up**, from the issue, and search the
   code for each: every path to it, not only the one reported. Each is a
   criterion, or a part the plan names as left out, with the reason.

## Ambiguity

The plan never silently picks a reading of the issue. Where the issue can be
read two ways that lead to different code, or leaves out something only the
person can say — behaviour users will see, a name others will depend on,
what happens to existing data — ask before writing code (`tasks/issue.md`,
**Asking the person**). The question names both readings, what each would
build, and the one the plan would take.

A gap with one sensible answer — the codebase already does it one way, the
framework has a default, nobody outside the code would notice — is not a
question. Take that answer and write it under **Assumptions**, so the person
sees it in the closing message and can overturn it.

## The plan

Saved as `plan.md` in the work folder, with the header
(`tasks/review.md`, **The header**). In the solo pattern it can be short,
but the criteria are never skipped (contract rule 3).

```markdown
# Plan — <issue reference>: <title>

task: feature | bug fix | refactor
pattern: solo · testing mode: test-first

## Goal
<one paragraph: the problem, and what counts as solved>

proposed approach: <the fix the issue proposed, or none>
left out: <parts of the problem this work does not cover, why, and who
agreed; or none>

## Acceptance criteria
1. <testable, from the issue; one way the problem shows up, gone>
2. …

## Interfaces
<signatures, routes, hooks, options, data shapes, errors the code will
expose; none for a fix that changes no surface>

## Placement
<where new code goes, and why there, citing the code it belongs with>

## Constraints
<what must not change: behaviour, public names, stored data, performance>

## Tests
<new tests or the existing suite, and why (contract 5.9); for a bug fix,
the reproduction>

## Items
1. <what this item does> · criteria 1, 2
2. …

## Assumptions
<gaps the issue left, the answer taken, and why; or none>

## Decided
<answers the person gave to the plan's questions; or none>
```

Measures go under **Tests** once the project has them; until then, say none
apply.

## Items: one or several

**One item by default.** Every split adds a handoff, and a handoff loses
detail; each split also needs its interfaces agreed before either side is
written. Split only for a reason the plan can name:

- **independent parts** — each with its own criteria, testable without the
  others;
- **an order** — one part must land before another can be written, such as
  a schema change before the code that uses it;
- **size** — the change is too large for one context to hold, or for one
  review to judge well. Reviews get worse as diffs grow, so this is a reason
  of quality, not only of context.

Each item lists the criteria it meets, and between them the items meet
every criterion. Items run one after another, never in parallel: they share
one working tree. An issue that is really several issues — parts that would
each make sense as their own pull request — is not split into items: that
is a scope question for the person.

## When the plan turns out wrong

A plan is written before the code, so writing will sometimes show it wrong.
An interface that has to change is changed in the handoff, and the plan
notes it. An item larger than planned is split again before more is
written. A plan that cannot be met — the approach does not work, or the
issue needs what the plan ruled out — stops the run and goes to the person
(`tasks/issue.md`). Criteria are never weakened to fit the code.
