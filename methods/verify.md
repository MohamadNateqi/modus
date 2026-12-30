# Verifying

How to show written work does what the plan says, by running things rather
than reading them. A review reads code and stops at `fairly sure`; this is
where the evidence that comes from running it is gathered.

## What to run

Find what the project has, once, and record it (contract 5.4): the test
runner and how it is invoked, linters, static analysis, type checks, and
what CI runs, from the project's config files, scripts and CI definitions.
Run what exists, the way the project runs it: its scripts, its config, its
versions. Do not install, configure or update a tool to make a check run;
that is the person's decision (contract 5.4).

1. **The tests for the item**, then the **whole suite** at the end of the
   work. A suite too slow to run whole is run on what the change can reach,
   and the result says which.
2. **Linters, static analysis and type checks** the project configures, on
   the files changed.
3. **The criteria, one by one.** Each is met, with the test or check that
   shows it, or not met. A criterion no test covers is checked by running
   the code where that is possible — the command, the request, the script
   — and recording what was run and what came back.

## Reading the results

- **Record them as they came out**: the command, and pass, fail or error
  with the relevant lines. No agent edits or ignores a result (contract
  rule 5).
- **A failure in your own work is fixed**, never waived. You may argue a
  check is wrong for this case; the argument goes to the decider, and the
  failure stays recorded until they rule on it.
- **A failure the change did not cause** — a test that fails at the base
  too — is recorded as pre-existing, with how that was established (the
  same test, run at the base in a separate worktree), and not fixed on the
  way.
- **Never report what did not run.** No tests, no linter, a check that
  could not start: say so plainly — "no tests ran: the project has none" —
  and say how the criterion was checked instead. Nothing is called passed,
  covered or verified when it was not.

## Output

A **Verified** block, for the handoff and the closing report:

```markdown
## Verified
- tests: `composer test` — 214 passed, 0 failed
- criteria: 1 met (ExportDateFilterTest::test_from_date), 2 met (ran
  `wp export --from=2026-01-01`, 3 rows), 3 not met — see below
- lint: `composer lint` — clean on changed files
- not checked: static analysis (none configured)
```
