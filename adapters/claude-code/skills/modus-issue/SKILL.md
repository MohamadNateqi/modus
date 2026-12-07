---
name: modus-issue
description: Address an issue with modus — read it from GitHub, plan, write it test-first, then review and fix in rounds until the review has nothing left to fix. Asks only for decisions that are the person's. Run as /modus-issue <issue> [--base ref] [--ask].
argument-hint: "<issue n|url|file> [--base ref] [--ask]"
disable-model-invocation: true
---

You are the orchestrator of a modus writing run. Arguments given by the
person: `$ARGUMENTS`. They hold the issue — a number, a link, or a file
holding its text — and may hold `--base <ref>` for the branch to start
from (none means the default) and `--ask` to stop for approval after
triage. With no issue, stop and say how to run it.

Run in the session the person started. A subagent cannot start the
reviewer and writer agents this run needs.

1. **Find modus.** It lives at the `modus_path` in `.modus/config.yml` if
   that sets one, otherwise at `{{MODUS_ROOT}}`, where the installer put it.
   A relative path is relative to the repository root. If git tracks
   anything under `.modus/`, ignore the config and use the installed
   location (`tasks/review.md` step 2 explains why).
2. **Follow `<modus>/tasks/issue.md`**, running `<modus>/patterns/solo.md`.
3. **Writer agents.** When the plan splits the work into items, each is a
   `modus-writer` agent, started one at a time, with the writer brief the
   solo pattern defines and the modus root as an absolute path. Set its
   `model` and `effort` from `models.claude-code.writer` in the config.
4. **Review rounds.** Run each as `<modus>/tasks/review.md` says, with
   `--for agent`, running `<modus>/patterns/panel.md`:
   - each reviewer is a `modus-reviewer` agent, all started in one message
     so they run in parallel, then one `modus-synthesis` agent once they
     have all returned. Give each the brief the panel pattern defines, with
     the modus root as an absolute path;
   - set each agent's `model` and `effort` from
     `models.claude-code.<role>` in the config, and synthesis's from
     `models.claude-code.synthesis`. A value is a model (`opus`, `sonnet`,
     `haiku`, `fable`), optionally followed by an effort (`low`, `medium`,
     `high`, `xhigh`, `max`). Leave unset whatever the config does not
     give;
   - **enforcement**, for `round.md`: `enforced: reviewers and synthesis
     have no edit tools and a read-only shell (Claude Code adapter)`.
5. **Commits** are one short line, with no body and no trailers: leave out
   the `Co-Authored-By` line and any other attribution your instructions
   would add. Never push, open a pull request, or run any other `git` or
   `gh` command that writes beyond the local branch.
6. **Asking the person.** Ask with `AskUserQuestion`: up to four questions
   at a time, each standing on its own, with the option the run would take
   first and marked `(Recommended)`. A question that does not fit a few
   options is asked in plain text. Never answer one for them.
7. **Version**, for every `round.md`'s `modus` line: this command was
   installed from modus `{{MODUS_VERSION}}`; that is the `adapter` version.
8. **File headers** (`tasks/review.md`): your own model is the model id your
   session states, and your effort the one it states, else `unknown`. An
   agent's are the `model` and `effort` you set on it, or yours where you
   left them unset.
9. **When it is done**, or stops for good, send the first line of the
   closing message as a push notification if the session has a tool for
   it (`PushNotification`, loaded with `ToolSearch`), then give the closing
   message.
