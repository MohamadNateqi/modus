# Triage

How to decide how a job is run, before it starts: for a review, which
reviewer roles run on a change; for writing, which task, pattern and testing
mode the job gets.

## For a review

**Input:** the diff (`git diff --stat` and the diff itself), the intent
paragraph, the project's packs, and the history: every file in
`.modus/history/`, plus an older `.modus/history.md` if there is one.

**Output:** the roles to run, each with its reason, and each role left out
with its reason. Recorded in `round.md` and shown in the review's last line.

### Steps

1. **Read what the change touches.** Not to review it — to see which kinds of
   risk it carries. The file list and a skim of each hunk are enough.

2. **Match the signals.** Each role runs when one of its signals is present:

   | Role | Signals |
   |---|---|
   | **security** | an entry point or input handling; authentication, permissions or ownership; money; uploads, file paths or outbound requests; secrets, tokens or crypto; deserialisation; output escaping; a check loosened anywhere |
   | **correctness** | any change to behaviour — every code change except formatting, comments or renames with no effect |
   | **architect** | a new file, class or module; code moved between places; a new dependency or a changed import direction; new public surface — routes, hooks, options, public methods; a change spread across several areas; a bug fix; new behaviour beyond a few lines; a workaround, retry, special case, cache or flag added to get around something |

   Each pack the project turns on adds its own, in its `signals.md` — the
   WordPress pack's, for example, names AJAX handlers, REST routes and
   capability checks.

3. **Apply the history.** A role with no surviving finding in each of its
   last ten or more runs on this project (`failed` runs do not count) is
   left out — unless a signal from step 2 calls for it on this change.
   Security is never left out on history alone.

4. **When unsure, run it.** A reviewer that finds nothing costs one agent; a
   bug no reviewer looked for ships. A change with no signal for any role —
   documentation only, say — still gets correctness, and the review says so.

5. **Write the reasons in a few words** each, for the last line of the
   review:

   ```
   Ran: security (opus high), correctness (opus high) → synthesis (opus high)
   architect skipped: no structural change
   ```

### Overrides

- `--roles security,architect` runs exactly the roles named. Triage still
  runs, quietly: for each role it would have added, note it with its reason
  — `triage would also have run correctness: behaviour changed` — so a
  narrower review is a choice made knowingly. A name that is not a reviewer
  role stops the run with the list of valid ones.
- `--all` runs every reviewer role.

A **reviewer role** is a file in `roles/` whose **Returns** line says what
it returns reviewing. A role that only writes, such as the implementer, is
never a reviewer, whatever the flags name.
- `--ask` shows the choice before it runs, and waits (contract 5.9).

## For writing

**Input:** the issue and its comments, the code it points at, the project's
packs, and what checks the project has.

**Output:** the proposal (contract 6.1), saved as `triage.md` in the work
folder with the header, and shown to the person in one line:

```
Triage: bug fix · solo, test-first · new tests: export has none · checks: phpunit, phpcs · no measures yet
```

### Steps

1. **Name the task.** Feature, bug fix or refactor (`tasks/`), from what
   the issue asks, not from its label. An issue mixing them names each
   part's task; the bug in it is reproduced first.

2. **Assess the scope.** Skim the code the issue points at, and the code
   around it: which areas the work touches, and roughly how large it is.
   Not a plan yet; enough to see the risk.

3. **Find the checks** the project has: test runner, linters, static
   analysis, type checks, measure tools, CI. Record each, and each the work
   would need but is missing. Measure files come with contract stage 2;
   until then, say no measures apply.

4. **Match the signals** (contract 5.9) and propose:

   | Signal | Proposes |
   |---|---|
   | small, follows an existing pattern, one or two files | solo, test-first; nothing more |
   | touches input, auth or payments | security principles as a guard while writing; the security reviewer in every round |
   | new structure, or code with no obvious home | placement settled in the plan, citing the code it belongs with |
   | changes behaviour that no test pins | new tests, from the criteria |
   | refactors code that has no tests | characterisation tests before the change |
   | behaviour that is costly to get wrong: money, access, data loss | contract or black-box testing mode |
   | a check the job needs does not exist | the code run by hand to verify; setting up the tool proposed as its own task |

   Packs add their own signals in their `signals.md`.

   Solo is the only writing pattern built so far. When a signal calls for
   the contract or black-box mode, solo cannot give it: its tests come from
   the same agent as the code. Stop and ask the person (`tasks/issue.md`,
   **Asking the person**): go on in solo, test-first, with the review as the
   guard, or wait for the team pattern. Do not decide this for them.

5. **New tests or the existing suite.** The existing suite is enough when
   tests already pin the behaviour being changed — they would fail if it
   broke. New tests are needed when the work adds behaviour, or changes
   behaviour no test pins. Say which, and why.

6. **Cost**, roughly: the items the plan is likely to need, and the review
   rounds, each a panel of separate agents.

### Approval

`tasks/issue.md` runs **auto** by default: the proposal is written, shown
in its line, and the run goes on. `--ask`, or `approval: ask` in the
project's config, stops after the line and waits for the person to approve,
adjust or reject it. Either way, a decision reserved for a person — a
testing mode solo cannot give, a tool to install — waits for them.

**Re-triage.** When writing finds what triage did not see — the change
touches permissions, or stored data, or is far larger than it looked — the
writer stops, triage runs again on what is now known, and the new proposal
is written beside the first, never over it. It proceeds the same way the
first did.
