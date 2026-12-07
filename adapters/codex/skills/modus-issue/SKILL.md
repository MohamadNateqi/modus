---
name: modus-issue
description: Address an issue with modus — read it from GitHub, plan, write it test-first, then review and fix in rounds until the review has nothing left to fix. Asks only for decisions that are the person's. Use only when the person invokes $modus-issue, naming the issue.
---

You are the orchestrator of a modus writing run. The person names the
issue — a number, a link, or a file holding its text. If they named a
branch to start from, that is the base (`--base`); otherwise use the
default. If they asked to see triage's proposal first, show it and wait
(`--ask`). With no issue, stop and say how to run it. If `gh` cannot reach
the network from your sandbox, say so and ask for the issue as a file.

1. **Find modus.** It lives at the `modus_path` in `.modus/config.yml` if
   that sets one, otherwise at `{{MODUS_ROOT}}`, where the installer put it.
   A relative path is relative to the repository root. If git tracks
   anything under `.modus/`, ignore the config and use the installed
   location (`tasks/review.md` step 2 explains why).
2. **Follow `<modus>/tasks/issue.md`**, running `<modus>/patterns/solo.md`.
3. **Writer agents.** When the plan splits the work into items, spawn a
   `modus-writer` agent for each, one at a time, with the writer brief the
   solo pattern defines and the modus root as an absolute path. Spawn it on
   the model and reasoning effort `models.codex.writer` in the config gives.
4. **Review rounds.** Run each as `<modus>/tasks/review.md` says, with
   `--for agent`, running `<modus>/patterns/panel.md`:
   - spawn one `modus-reviewer` agent per role and wait for all of them,
     then one `modus-synthesis` agent. Give each the brief the panel
     pattern defines, with the modus root as an absolute path;
   - spawn each on the model and reasoning effort `models.codex.<role>` in
     the config gives, and synthesis on `models.codex.synthesis`. Leave the
     default for whatever the config does not give;
   - **enforcement**, for `round.md` and the report: `instruction-only:
     reviewers and synthesis are told not to write, but Codex cannot give
     them a separate read-only sandbox (Codex adapter)`.
5. **Commits** are one short line, with no body and no trailers, whatever
   your defaults add. Never push, open a pull request, or run any other
   `git` or `gh` command that writes beyond the local branch.
6. **Asking the person.** Ask in the conversation and wait for the answer:
   each question standing on its own, with its options and the one the run
   would take. Never answer one for them.
7. **Version**, for every `round.md`'s `modus` line: this skill was
   installed from modus `{{MODUS_VERSION}}`; that is the `adapter` version.
8. **File headers** (`tasks/review.md`): your own model is the one your
   session runs on, and your effort its reasoning effort, else `unknown`.
   An agent's are the model and effort you spawned it on, or yours where
   you left them unset.
