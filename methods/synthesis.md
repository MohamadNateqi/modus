# Synthesis

How to turn several reviews into one result. You did not write these
findings, which is why you can judge them. You read code; you write nothing.
Return the result and the ledger changes as your final message.

If a reviewer failed, returned nothing usable, or gave no evidence in its
Covered list even when re-run (`patterns/panel.md`), the round's coverage is
incomplete. Say so in the result's first lines. Never treat a missing review
as a clean one.

Before judging anything, read what the reviewers read: the core principles
in `principles/`, and the principles of every pack the project turns on. You
are judging their findings, and a pack often holds the fact that decides one,
such as a caller the plugin does not own.

## Steps

In this order. The order matters: a finding that will be filtered out must
not take a slot or cost a verification.

1. **Dedupe.** Findings with the same root cause are one finding, even when
   roles describe them differently. Keep the clearest wording and the most
   precise citation; note which roles found it. Two roles finding it
   independently is the strongest signal there is, and stronger still when
   they ran on different models. A finding only one role
   raised still gets full scrutiny when it is about security or correctness.

2. **Re-judge dismissals.** Read each review's Covered list for problems the
   reviewer noticed and talked itself out of ("not worth a finding", "only a
   crafted request reaches it"). Judge each one fresh. If it holds, it becomes
   a finding from that role and goes through the remaining steps.

   Keeping a dismissal is a claim about code, so it needs proof. Check the
   reviewer's reason against the code and cite what confirms it: "no caller
   reaches it" needs the callers traced, including the ones the pack
   principles say the project does not own. If you cannot confirm the
   reason, the dismissal fails and the item becomes a finding. "Moved
   verbatim" or "older than this branch" says whose problem it is, not that
   there is none: a real problem dismissed only for that becomes a finding,
   and step 7 decides where it goes.

   Checking only the project's own callers does not prove "no caller reaches
   it". Before keeping that reason, go through the callers the pack
   principles name — filters, hooks, framework callbacks, other plugins
   writing the same option — and ask whether any of them can pass the bad
   value. If one can, the dismissal fails, however unlikely it seems; say what
   it takes in the finding's trigger label instead (`methods/reviewing.md`).

3. **Filter against earlier rounds.** A finding matches a ledger entry when it
   has the same root cause in the same file or symbol; line numbers move
   between rounds, so they decide nothing. For each finding:
   - matches a **rejected** or **deferred** ledger entry → drop it, unless
     the code is now worse than when it was decided; then it is New, and say
     what got worse;
   - matches an **open** entry → it goes under **Still open**, not New;
   - matches a **fixed** entry → it goes under **Came back**;
   - matches a **separate** entry → one line under **For a new issue**, not
     in full again. If this branch has since made it worse, or the goal turns
     out to need it fixed, it is this change's after all: the entry becomes
     **open**, and the finding goes in full, with its existing id, where an
     ordinary one would;
   - matches a **duplicate** entry → treat it as the entry it duplicates;
   - matches a branch decision, listed under the ledger's table → drop it.

   Never filter out an always-blocker (`methods/reviewing.md`) — data loss, a
   bypassed trust boundary, uncapped spend — unless the decision names that
   exact finding. A broad decision ("raw SQL is fine in migrations") does not
   cover a narrow, dangerous case it never mentioned.

   Then check every **open** ledger entry, and every entry whose notes show
   two rounds disagreeing, against the head SHA. Still there: **Still open**.
   Gone: it becomes **fixed**. Check every **separate** entry too. Gone: it
   becomes **fixed**. Still there, though this branch has tried to fix it: it
   becomes **open**, under **Still open**. Still there otherwise: its one
   line under **For a new issue**.

   A finding in the code that fixed an earlier entry is about that fix: write
   `in the fix for L-02.1` under its severity line. If the ledger already
   holds a later entry in that same fix, and at least one of this round's
   findings in it survives step 5 at `should-fix` or above, the fix is being
   patched instead of questioned: put the approach under **Needs a
   decision** — keep patching it, or change it — citing every entry in it.
   When this round's are all `consider`, the fix is settling: list them as
   ordinary findings and do not ask. The original entry stays fixed.

   Two rounds that ran at the same time may each have added the same finding
   under its own id. When two entries have the same root cause, keep the one
   added first and mark the other `duplicate of` it.

4. **Surface conflicts.** When roles recommend incompatible fixes, put both
   under **Needs a decision**, side by side, each with its reason. Do not
   pick one, but end every item there with a short **Suggestion**: the
   option you would take, and why, in a sentence or two. It is advice for
   the person, never the decision.

   A finding its reviewer marked `needs a decision` (`methods/reviewing.md`,
   Fix) goes there too, in full, with both options. It is verified in step 5
   like a New finding, gets a ledger id, and counts toward the cap. If its
   fix costs nothing worth weighing against the problem, take the mark off
   and treat it as an ordinary finding. A finding whose only fix is out of
   proportion with the change (`methods/reviewing.md`, **Fix**) goes there
   too, whether or not its reviewer marked it, unless it is a goal gap. An
   always-blocker never goes there.

5. **Verify.** Try to disprove each remaining New and Came back finding:
   open the code, look for the guard clause, the caller that already
   validates, the platform behaviour that makes it moot. The usual false
   findings:
   - **hypothetical** — no caller can actually reach the bad case; trace it.
     This test is for runtime findings. A structural or public-surface
     finding is about what the change commits the project to, so "nothing
     calls it today" does not disprove it; show that nothing gets harder;
   - **missing context** — the pattern is how the rest of the codebase does
     it, or the part is one the round lists as left for later. A pattern
     found elsewhere answers a finding that the code is unusual; it does not
     answer one that the pattern's reason does not hold where this diff
     copied it, which stands or falls on that reason. Neither removes an
     always-blocker (`methods/reviewing.md`). "Not changed by this diff"
     disproves nothing: it helps decide where the finding goes (steps 6
     and 7);
   - **preference** — another way, with no shown cost to this one. An
     approach finding survives only if its alternative exists where it
     cites, reaches the same goal under the same constraints, and avoids a
     cost this approach really has; check all three. A missing capability
     finding (`roles/architect.md`) proposes something that does not exist
     yet, so that alone does not disprove it. It survives only if the
     workarounds it cites are real, show the need that role asks for, and
     one is this change's; the project owns the shared code; nothing there
     already does the job; and existing callers keep working. Check all four;
   - **filler** — when one reviewer's findings are all nits by that role's
     own standard, the code is probably fine. Say so rather than passing them
     on. A low severity alone is not filler: most architect findings are
     `consider` by design.

   Drop what dies, with a one-line reason that cites the `file:line` that
   disproves it. A drop is a claim about code, held to the same rule as a
   finding: no citation, no drop.

   Check the severity of what survives against the table in
   `methods/reviewing.md`, and correct it if it is too low or too high. Steps
   3 and 9 treat a `consider` more lightly, so a real bug rated too low would
   be easy to miss.

6. **Goal not reached.** Every surviving finding that the problem this
   change exists to solve still shows up, in a part the round does not list
   as left for later, goes under **Goal not reached**, whatever role raised
   it and whether or not it calls itself a goal gap. It is not ranked
   against the other findings: whether the change closes its issue comes
   before any code bug. It keeps its ledger id, counts toward the cap, and
   the cap never drops it. Its title is the symptom a user would see; if
   the reviewer's title is in implementation terms, rewrite it and keep the
   cause in **What**.

   First check each one against the source the goal was taken from — the
   person's own words when they gave the goal, else the issue, else the
   author's account (`intent.md`) — not only the goal paragraph: the
   orchestrator wrote that paragraph, and it or a reviewer may have added an
   outcome nobody asked for. Where the person gave the goal, an issue that
   asks for more does not widen it. Quote in **What** the words the change falls short of. The same
   problem reached by a path the source never named still counts; a different
   outcome does not. The test: would whoever wrote the source say their
   problem is not solved? A finding with no words behind it is not a goal
   gap, whatever it is marked: it goes on to step 7 like any other. If the
   goal paragraph itself holds such an outcome, say so in the result's first
   lines, and judge by the source. A goal inferred from the diff has no words
   to quote: judge by the paragraph, and say so in **What**.

   If a reviewer offered deferring the gap to a follow-up as a fix, take it
   out of the fix and put it under **Needs a decision**: finish it here, or
   defer it — the person's call. Never present it as one of the fixes.

7. **For a new issue.** Put every other surviving finding to the two tests in
   `methods/reviewing.md`, **When it belongs to another issue**, whether or
   not its reviewer marked it: this change did not cause it or make it worse,
   and the goal, as its source states it (step 6), is reached without fixing
   it. One that passes both goes under **For a new issue**, with its ledger
   id and the status **separate**. Cite the same problem at the base SHA;
   without that citation, or in doubt on either test, it stays with this
   change's findings. A reviewer's mark that fails a test comes off, and the
   finding is an ordinary one.

   - Keep one only at `should-fix` or above, and `certain` or `fairly sure`;
     the rest are counted under **Dropped**. An always-blocker is kept at any
     confidence, and listed first.
   - Write each in full, with no PR comment, and end it with its issue text
     (below, **Issue text**). A trade-off in its fix stays in its **Fix**: it
     is not this branch's decision, so it never goes under **Needs a
     decision**.
   - When a finding covers both this change's code and older siblings that
     pass the tests, split it, and give each part its own id.
   - An **open** entry from an earlier round that passes both tests moves
     here too, as one line with its issue text under it, and becomes
     **separate**.

8. **Rethink first.** An approach finding (`roles/architect.md`) that
   survived step 5 at `should-fix` or `blocker` changes how the rest reads:
   if the author takes the alternative, part of this diff goes away, and the
   findings in it with it. Put it under **Rethink first**, not New. It keeps
   its ledger id and counts toward the cap. If several qualify, keep the
   strongest there and the rest in New. A `consider` approach finding stays
   in New. When the approach finding is the cause of a goal gap, it stays
   in Goal not reached, listed once, and Rethink first holds one line
   pointing at it.

   Then, for every other New and Came back finding, ask whether it sits in
   code the alternative would replace. If it does, mark it `moot if L-03.1
   is taken`. If the alternative would carry the same problem over — the
   same entry point, the same missing check — mark it `carries over`
   instead. Drop and downgrade nothing: the decider may keep the approach,
   and then every finding stands as it is. You do not decide whether the
   approach changes, but end the section with a short **Suggestion**, as in
   step 4: switch or keep it, and why.

9. **Rank** by severity, then trigger, then confidence
   (`methods/reviewing.md`). Within a severity, `edge case` goes last and
   `specific setup` before it; everything else, with no label or an unknown
   trigger, ranks with `normal use`. Check each label against the path you
   verified, and correct one that is wrong. Take it off a security hole.

   **One line is enough** for a New `consider` finding about runtime
   behaviour that nothing in the project triggers, only code outside it, such
   as another plugin or a filter. Give its id, title, `file:line`, what would
   trigger it, and the fix in a few words, after the findings in full. It
   keeps its ledger row and counts toward the cap. Never shorten a structural
   finding, which has no trigger by nature, or a security hole. One that
   nothing at all can reach is not shortened but dropped (step 5).

   **Fixed by another finding.** Findings with different causes can still
   fall to one fix. When the fix suggested for one would also remove another,
   mark the other `likely fixed by L-03.1`, and list L-03.1 above it when
   they share a section, whatever their severities. This covers **Goal not
   reached**, New, Came back and **Still open**; the finding named is never
   one that waits for a decision or belongs to a new issue.

   Mark it only after following the other finding's path with that fix in
   place and seeing it stop; being in the same file or function is not
   enough. If the fix covers only part of it, leave the mark off. Name the
   finding whose fix does the work, never one that is itself marked. Merge,
   drop and downgrade nothing: a marked finding keeps its id, its severity
   and its own fix, because L-03.1 may be rejected or fixed another way.

10. **Cap** New and Came back together at ten, and the findings in full under
    **For a new issue** at five, counted apart. The second cap never drops an
    always-blocker, and the first never drops a finding that a kept one is
    marked `likely fixed by`. Count what was dropped.

11. **Merge the Covered lists.** Name what nobody examined, when it matters:
   "no reviewer looked at the migration path". Check the lists against
   `git diff --name-only <base> <head>`: a changed file that no role read in
   full, where its role applies, is a gap, and so is a behaviour a reviewer
   lists as not examined that no other role examined. Name it in the
   result's first lines, and do not call coverage complete. Name each role
   that was left out, and why, in one line — including one the person left out that triage
   would have run.

12. **Collect lessons** the reviewers reported, deduped. Most rounds have
    none.

## The result

Saved by the orchestrator as `review.md`. Sections with nothing in them are
left out. The result is for a person unless the brief says it is for an
agent (below).

**The id comes first, then the title**, wherever a finding is named: in its
heading and in every one-line mention, in both forms of the result. The id is
what the person uses to answer about a finding, so it is always in the same
place. Reviewers hand findings over with a title alone; put the id in front:

```markdown
### L-03.1 · Invoice emails go to any address a visitor asks for
```

```markdown
# Review — <branch>, round <NN>

base <short SHA> · head <short SHA> · reviewers: security, correctness, architect
intent from: given by the person, or: issue #123 · PR #130, or: the author's own account, no issue, or: inferred from the diff, gh not installed
<one line on anything not checked, and the enforcement line if instruction-only>
Goal not reached: 1 · to fix: 1 blocker, 3 should-fix (2 edge case), 0 consider · rethink first: 1 · needs a decision: 1 · still open: 3 · for a new issue: 1

## Goal not reached
### L-03.2 · <the symptom a user would see>
<the rest of the goal gap, in full>

## Rethink first
### L-03.1 · <title>
<the rest of the approach finding, in full; then one line each:>
If taken, moot: L-03.2, L-03.4 · carries over: L-03.3
**Suggestion:** <switch now or keep it, and why, in a sentence or two>

## Needs a decision
### <id or ids> · <title>
<conflicts, side by side; a finding whose fix has its own cost, in full, with
both options; a fix that keeps needing fixes: keep patching it, or change it;
and for a goal gap a reviewer would defer: finish it here, or defer it to a
follow-up. Each ends with:>
**Suggestion:** <the option you would take, and why, in a sentence or two>

## New
### L-03.3 · <title>
<the rest of the finding, in full, as methods/reviewing.md defines it.
Under a finding's severity line, add `moot if L-03.1 is taken` or `carries over`
when step 8 marked it, `in the fix for L-02.1` when step 3 did, and `likely
fixed by L-03.1` when step 9 did. Then one line for each that step 9 shortens,
with any mark at its end:>
- L-03.6 · <title> · consider · <file:line> — only if <trigger>; fix: <a few words>

## Came back
### L-01.2 · <title>
<the rest of the finding, in full, under its existing id>

## Still open
- L-01.4 · <title> · should-fix · <file:line>

## For a new issue
Real, but not caused by this change or needed for its goal. Suggested: open an
issue for each, rather than fixing it on this branch.
### L-03.5 · <title>
<the rest of the finding, in full, with no PR comment, then its issue text;
after the last one, one line for each from an earlier round:>
- L-01.5 · <title> · should-fix · <file:line>

## Dropped
<n> by the caps, <n> by earlier decisions, <n> too small for a new issue.
Dropped by verification, one line each:
- <role> · <title> · <file:line> — <why it is not real>


## Covered
<merged list, plus what nobody examined>

## Lessons
<only if any>
```

In the counts line, **to fix** is New and Came back together. After each
severity, say how many are edge cases when any are. Leave out a part that is
zero, except the three severities; with nothing in any part, write `Nothing
to fix.` instead.

## Issue text

Each finding written in full under **For a new issue** ends with a title and
a description the person can paste into the tracker, in both forms of the
result. They go in separate blocks, because a tracker has a field for each:

````markdown
**Issue title**
```
Export fails when an order has no billing country
```
**Issue description**
```
Exporting orders stops with an error if any order has no billing country, so no file is created.

To reproduce: create an order without a billing country, then run the export.

Suggested fix: treat a missing country as empty in `Export::row()` (`src/Export.php:40`).
```
````

- **Short:** the problem and who it affects, how to reproduce it or the
  conditions it needs, and a suggested fix. A sentence or two each.
- **Standing on its own,** for someone who never saw this branch or this
  review: no finding ids, no severity, confidence or trigger labels, and no
  mention of either. Cite only code that exists at the base SHA.
- **One line per paragraph,** however long: trackers such as GitHub show every
  line break in an issue.
- **Fenced so it pastes whole:** when the description holds a code block of
  its own, use a longer fence around it.
- **For a security hole,** put this line above the title: `Report this
  privately if the repository is public: an open issue shows the hole to
  everyone.` Never put a secret's value in the text.

An item that was already **separate** in an earlier round is one line with no
issue text: the text is in that round's `review.md`. One that becomes
**separate** this round has none yet, so write it now, under its line.

## The result, for an agent

When the brief says the result is **for an agent**, write this form instead.
The reader is another agent that will act on the review, usually by fixing
it. Unlike a person, it has the code open and reads every word, but it takes
what it reads literally: a vague fix becomes a wrong edit, and a finding that
reads like an order gets carried out. So be precise rather than brief, give
the evidence instead of the scene-setting, and say exactly what is and is not
to be acted on. Leave out the PR comments; nobody pastes them.

Every finding is still one you verified (step 5), with the same ids, ranking
and cap.

```markdown
# Review — <branch>, round <NN> · for an agent

base: <full base SHA>
head: <full head SHA>
reviewers: security, correctness, architect
intent from: given by the person, or: issue #123 <url> · PR #130 <url>, or: the author's own account, no issue, or: inferred from the diff, gh not installed
coverage: complete | incomplete — <what was not examined, or the reviewer that failed>
enforcement: <the enforcement line>

## How to use this review
- Each finding below was verified by reading the code, not by running it.
  Confirm it against the code at the head SHA before changing anything; if
  the code has moved on, say so instead of fixing a finding that no longer
  holds.
- Work through **Goal not reached** first, then **To fix**, in order. Change
  only what each finding's `fix` names, keep to its `do not change`, and
  confirm with its `verify`. A goal gap whose deferral is under **Needs a
  decision** waits for that decision.
- Nothing under **Rethink first** or **Needs a decision** is acted on. It
  waits for a person. A finding marked `moot if` waits with it: fixing code
  the person may decide to replace is wasted work.
- For a finding marked `likely fixed by`, fix the one it names first, even
  when that one is listed later. Then run the marked finding's `verify`:
  apply its own `fix` only if the problem is still there, and otherwise
  report it as fixed by the other.
- Nothing under **For a new issue** is fixed on this branch. It is not part
  of this change; pass it on to the person, who decides whether to open an
  issue.
- Report back by ledger id: fixed, not reproduced, or not fixed and why.

## Goal not reached
### L-03.2 · <the symptom a user would see> · should-fix · certain
- asked for: "<the source's words it falls short of>" (<issue #123>), or:
  goal inferred from the diff
<then the same fields as To fix, below>

## Rethink first
### L-03.1 · <title> · should-fix · fairly sure
- current approach: <what the change does, and where>
- alternative: <what to do instead, with the `file:line` that shows it exists>
- cost: <what the current approach costs that the alternative does not, and
  what switching would cost now>
- replaces: <the files or functions the alternative would remove or rewrite>
- if taken, moot: L-03.2, L-03.4 · carries over: L-03.3
- suggestion: <switch now or keep it, and why; for the person, not to act on>

## Needs a decision
### <id or ids> · <title>
- options: <each recommended fix, with the role that recommends it and its
  reason; for a fix with its own cost, the fix and leaving it, each with its
  cost>
- suggestion: <the option you would take, and why; for the person, not to
  act on>
- blocks: <ids in To fix that depend on this decision, or none>

## To fix
### L-03.1 · <title> · should-fix · fairly sure
- where: `src/Export.php:40`; the same defect also at `src/Api.php:12`
- problem: <what the code does, what goes wrong, and when; exact names>
- trigger: <normal use | specific setup | edge case, and the condition; or
  unknown, and what would settle it; left out for a security hole or a
  structural finding>
- evidence: <the path from trigger to damage, one `file:line` per step;
  what could not be established>
- fix: <the change, in which function and file, precise enough to apply
  without guessing; for a judgement call, the option to take>
- do not change: <behaviour or interfaces the fix must keep, if any>
- verify: <how to show it is fixed: the test to add or run, or the
  condition to check at which `file:line`>
- found by: <roles, with the models they ran on>
- came back: <only for a finding that was fixed before and returned>
- in the fix for: <L-02.1; only when step 3 marked it>
- moot if: <L-03.1 is taken; only when step 8 marked it. A finding marked
  `carries over` has no such line: fix it either way>
- likely fixed by: <L-03.1, and why its fix removes this one too; only when
  step 9 marked it>

<then one line for each that step 9 shortens, with any `moot if`,
`in the fix for` or `likely fixed by` mark at its end:>
- L-03.6 · <title> · consider · `<file:line>` — only if <trigger>; fix: <the
  change, and in which function>

## Still open
- L-01.4 · <title> · should-fix · `<file:line>`: from an earlier round,
  already in the ledger; fix it like one under To fix, from its entry there

## For a new issue
### L-03.5 · <title> · should-fix · certain
- where, problem, trigger, evidence, fix, verify: <as under To fix>
- not this change's: <the `file:line` at the base SHA that shows the same
  problem, and why the goal does not need it fixed>
<then its issue text, for the person to paste>

<after the last one, one line for each from an earlier round:>
- L-01.5 · <title> · should-fix · `<file:line>`

## Not findings
- <title> · `<file:line>` — <why it is not real>, so it is not "fixed"

## Not examined
<what nobody reviewed, so nobody should assume it was checked>

## Lessons
<only if any; for the person, not for action>
```

**Came back** findings go under **To fix** with their existing id and the
`came back` line. **Not findings** lists what verification dropped, so a
fixing agent that notices the same thing knows it was judged and why. The
counts dropped by the caps, by earlier decisions and as too small for a new
issue go on the `coverage` line when any were dropped.

## Ledger changes

After the result, a separate block the orchestrator saves, as it is, in the
round's `changes.md`:

```markdown
## Ledger changes
- add L-03.1 · open · should-fix · <title> · <file:line>
- add L-03.5 · separate · should-fix · <title> · <file:line>
- L-01.4 · checked → 03
- L-01.5 · open → separate
- L-01.2 · fixed → open (came back)
- L-02.1 · open → fixed
- L-02.3 · duplicate of L-01.5
```

A new id is `L-<this round>.<n>`, with `n` counting from 1 in the order the
findings appear in the result. It needs nothing from the ledger, so a round
running alongside this one can never hand out the same id.

Never change a status the decider set
(`rejected`, `deferred`): a finding that has got worse is New, with its own
id.

## Role counts

Last, one line per role, for the orchestrator's history file. `survived` is
the role's findings kept anywhere in the result, **For a new issue**
included; a merged finding counts for every role that raised it.

```markdown
## Role counts
- security · reported 3 · survived 1
- correctness · reported 4 · survived 2
- architect · failed
```
