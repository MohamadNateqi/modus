# Claude Code adapter

## Install

```
node <modus>/adapters/install.js --tool claude-code
```

This puts the `modus-review`, `modus-issue` and `modus-map` skills and the
three agents in `~/.claude/` (or a
project's `.claude/` with `--project`). The agents' read-only hook stays in
the modus clone and runs from there, so it needs Node.js on the path. See
[../README.md](../README.md) for the options and for `.modus/config.yml`.

Do not install modus as a Claude Code plugin: Claude Code ignores hooks in
plugin agents, so reviewers would lose their read-only shell.

## Run

```
/modus-review            # against origin/main, else main
/modus-review develop    # against another base
/modus-review --for agent   # result written for an agent to act on
/modus-review --issue 123   # judge it against issue 123, not the branch's own
/modus-review --goal "<what the branch is for>"

/modus-issue 123                # plan, write and review issue 123 until clean
/modus-issue 123 --base develop # start its branch from another base
/modus-issue 123 --ask          # stop after triage for approval
```

Run `/modus-issue` in your own session, not inside a subagent: it starts the
reviewer and writer agents itself. It commits on its own branch and never
pushes.

To find the branch's PR and issues, a review needs the GitHub CLI, `gh`,
installed and signed in. Without it, it uses the commit messages, then the
diff, and says so.

## What is enforced

| Contract rule | How |
|---|---|
| 4 — reviewers do not edit | **Enforced.** Reviewer and synthesis agents have only Read, Grep, Glob and Bash, and a `PreToolUse` hook lets Bash run read commands only (`git diff`, `git log`, `git show`, `grep`, …). Redirects, substitutions, variables and writing flags such as `git diff --output` are blocked. |
| 5 — measures run automatically | Not yet: measures come in stage 2. |
| writers do not commit or push | **Instruction-only.** Writer agents have edit tools and a full shell, since they run tests; they are told to leave committing to the orchestrator, which commits on the issue's branch and never pushes. |

The hook errs on the side of blocking: it refuses a `|` inside a quoted grep
pattern, for example, and a `$` outside single quotes. To check it works after
installing, ask a reviewer agent to run `echo test > x`; it should be refused.
