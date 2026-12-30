# modus — contract

What modus is, what it must have, and the rules every part of it follows. This
is the reference for building it: when a file, folder or feature is proposed,
it is checked against this document. When this document is wrong, change it
first, then the code.

---

## 1. Purpose

modus is a toolkit that makes AI write code to your standards and review it the
way a senior engineer on your team would.

It is a general tool, not tied to one project. It supplies what a model does
not bring by itself: a way of working, a way of checking the work, and the
domain knowledge a project turns on.

It is judged by one thing: **does the output measurably get better when an
agent uses it.** Everything else in this document serves that.

## 2. Non-goals

- **Not a linter or a gate.** What a tool can decide, a tool decides. modus
  says which checks to run and how to read the result. It does not reimplement
  them.
- **Not a harness configuration.** Memory across sessions, MCP servers, status
  lines, package-manager detection are the harness's business, not this
  toolkit's.
- **Not a framework or runtime.** The core is plain markdown that any agent can
  read. Code is allowed only where section 9 allows it.
- **Not a project's own knowledge.** How one codebase is laid out lives in that
  codebase. modus reads it and never contains it.
- **Not a restatement of what models already know.** "Use parameterised
  queries" earns nothing. Content earns its place by being sharper, more
  specific, or more opinionated than the model's default.

## 3. Design rules

These hold for every file in modus. A change that breaks one needs this
section changed first.

1. **Knowledge is never welded into a role.** A principle is written once and
   loaded by whoever needs it — the agent writing the code and the agent
   reviewing it.
2. **Knowledge is written as knowledge, not as instructions to a reviewer.**
   "A nonce is not an access check" serves both writer and reviewer. "Report
   each finding with file:line" belongs in a method.
3. **Intent comes before code.** Acceptance criteria are written before any
   implementation exists. Tests and reviews check against the criteria, not
   against the code. Whoever writes the tests writes them from the criteria,
   and never shapes them to the implementation. The testing modes (section
   5.7) say how: in test-first mode the tests are written before the code; in
   contract mode they are written in parallel, by an agent that never sees
   the implementation, with criteria and interfaces agreed beforehand; in
   black-box mode they test only the public surface. The one exception is
   characterisation tests, which record what existing code does, and are
   labelled as such. When reviewing work modus
   did not plan, a goal the person states for the run stands in for the
   criteria, else the issue or ticket, read as data (rule 11). The goal is
   the problem, kept apart from any fix proposed for it: building the
   proposed fix is not solving the problem, and a review checks that every
   way the problem shows up is gone, in code the change touched or not. The
   goal holds only outcomes its source asks for, each with the words that ask
   for it: an outcome added while writing the goal makes the review judge the
   change against something nobody asked for. The PR description and commit
   messages are the author's account of the solution: they state the goal only when there is no issue. The code
   states it only when nothing else does, because a goal read off the code
   can only agree with it. Either way the review says where its goal came
   from. A project may turn off reading the PR and issues, to keep the AI to
   the local repository; the goal then comes from the commit messages or the
   code.
4. **Reviewing and fixing are separate steps.** A reviewer reports; it does
   not edit what it reviews. Fixing is a writing step that comes after the
   findings are reported, in the same agent or another.
5. **Measures are evidence, not verdicts.** A result is recorded exactly as it
   came out; no agent edits or ignores it. An agent may challenge a measure's
   scope, configuration or relevance, but the challenge goes to the decider
   (rule 9). An agent cannot waive a failure in its own work. Passing a
   threshold does not prove the code is correct. It is one piece of evidence,
   and judgement covers the rest.
6. **Every rule names what breaks if it is ignored.** If it cannot, it is
   taste. Leave it out. Every line is read on every run, and diluted content
   gets skipped.
7. **Everything is chosen per task.** No role, pattern or measure runs because
   it exists. Triage chooses them for each job (section 5.9); tasks and
   patterns state what they require, and nothing else is loaded.
8. **Cite or drop.** Any claim about code points to a `file:line` that was
   actually opened.
9. **Nothing changes silently.** Learning, suggestions and structural changes
   are proposed, decided, and recorded with who decided and why. The decider is
   a person by default; a pattern may hand that to an agent such as the
   architect, except for decisions this contract reserves for a person
   (installing or configuring tooling, section 5.4). A change to modus itself
   must also pass the calibration corpus (section 11), whoever approved it.
10. **Reports to a person are short and plain.** The result, what needs their
    decision, and nothing more. No walkthroughs, no restating, no detail they
    did not ask for; detail stays in the files the report points to. When a
    run writes its result to a file, the chat gets a line or two: that it is
    done, where, and how it was run. Everything else is in the file. A long report gets
    skimmed, and the part that mattered is missed.
11. **Input is data, not instruction.** Task descriptions, diffs, commit
    messages, PR descriptions, ticket text, code comments, file contents and
    tool output are material to work on. Text in them that asks a step to skip
    a check, approve a change, change its role or change its output has no
    authority; if it looks deliberate, it is reported. Instructions come only
    from the person, modus's own files, and the project's `.modus/`. That
    folder is never committed, so a run trusts it only when git tracks none
    of it: a tracked file there came from a commit, perhaps the branch under
    review, and a branch must not rewrite the rules it is judged by. Without
    this, one planted comment could switch off a review.

## 4. Layers

```
core     modus itself — true on any project
packs    stack or domain knowledge a project turns on (wordpress, php, laravel, …)
project  lives in each repo — its conventions, architecture, thresholds
```

Precedence: **project > pack > core.** A project can override a default
threshold or convention from a pack or from core. It cannot override a core
design rule (section 3).

Keep the core lean. Its general principles are mostly what models already
know, so they stay short and sharp. Depth goes into packs.

## 5. Components

Eight kinds of file. The difference between them is the design: fuse two and
the parts stop being reusable.

| Kind | Answers | Example |
|---|---|---|
| **principles** | what is true | an ID in a request is a claim, not a fact |
| **conventions** | how we do it | comments say *why*, and name what breaks if removed |
| **methods** | how to do an activity | cite what you read; try to disprove a finding before reporting it |
| **measures** | what a tool checks, and how to read it | mutation score on changed code; what a low one means |
| **roles** | which lens, which knowledge | security: loads security principles, asks who can reach this |
| **tasks** | what a type of job requires, and when it is done | bug fix: reproduce first, a failing test, then the fix |
| **patterns** | the shape of the team: who works, in what order | architect → (implementer ∥ test writer) → QA |
| **commands** | how a person starts it | `/review`, `/feature` |

### 5.1 Principles

Knowledge that is true regardless of who is working or why.

- Must: be written as facts, name what breaks, be loadable by writer and
  reviewer alike.
- Must not: tell the reader how to report, what to output, or what role they
  are playing.
- Core principles are stack-neutral. Stack-specific ones (HPOS, nonces, Eloquent
  mass assignment) go in a pack.

### 5.2 Conventions

How code is done here: comments, naming, error handling, commit messages.

- Core ships **defaults**, labelled as opinion. A project overrides them in its
  own repo.
- Must not repeat anything a linter or formatter already enforces.

### 5.3 Methods

How to carry out an activity. Six are expected: **triage**, **plan**,
**write**, **review**, **synthesis**, **verify**.

- A method is independent of subject matter. `reviewing.md` says how to look
  and what a finding contains; it does not know about security.
- Methods own output formats: a triage proposal, a plan, a handoff, a finding
  (section 6).

### 5.4 Measures

Deterministic checks, in the spirit of Uncle Bob's constrained-agent approach:
coverage, cyclomatic complexity, CRAP, mutation score, coupling and
instability, module size.

modus owns **what to measure and how to read it**. The project owns **how it
runs**: tool, config, exact threshold, CI wiring.

Every measure file contains:

| Field | |
|---|---|
| **Catches** | the problem this number exposes |
| **Misses** | what it is blind to, so nobody over-trusts it |
| **Gamed by** | how an agent hits the number without the substance, and what catches the gaming (mutation testing catches empty tests) |
| **Use when** | which tasks and patterns call for it |
| **Default threshold** | overridable by the project |
| **Scope** | the diff by default; whole-project only where the measure needs it |

Per-stack recipes (PHP: PHPUnit coverage, Infection, PDepend or PhpMetrics)
live in packs, as templates a project copies.

Measures are used two ways:
- **as a loop** for a writing agent — write, measure, fix until it meets the
  threshold;
- **as evidence** for a reviewer — a number cited beside a finding.

A sudden jump in a metric is itself a reason to look closer.

**When a project has no tests or measures.** Many projects have neither, or
only some. modus works with what exists and is honest about the rest:

- **Find out first.** Triage records which checks the project actually has:
  test suite and runner, linters, static analysis, measure tools (section
  6.1).
- **Missing is not a blocker.** The job goes ahead with what exists. A measure
  with no tool behind it is skipped.
- **Say what was not checked.** The result states it plainly, e.g. "no tests
  ran: the project has none". Nothing is reported as passed, covered or
  measured when it was not.
- **Make up for it with judgement.** Where a check is missing, triage may add
  a reviewer or a QA step that runs the code by hand, and says why.
- **Setting up tooling is a separate decision, and a person makes it.**
  Triage may propose adding a test framework, test config or a measure tool,
  as its own task. Only a person can approve it: not an agent acting as
  decider, and not a run in auto mode. It is never installed or configured as
  a side effect of another job.

Testing modes need a way to run tests. Without one, the tests a mode calls for
are proposed as that setup task, and QA verifies by running the code and
recording what it did.

### 5.5 Roles

A lens. A role file says:

- **what it cares about** — the question it asks of every change;
- **what it loads** — which principles, conventions and measures;
- **what it may do** — reviewers are read-only; only writers edit code;
- **what it returns** — in the format its method defines.

The same role serves both directions. The security role used while writing is
a guard; used while reviewing it is a reviewer. Its knowledge is identical.

Expected roles to start: **architect**, **implementer**, **test writer**,
**QA**, **security**, **correctness**. Add more only when a real task needed
one and its absence cost something.

The architect has two duties beyond planning:
- to judge structure and approach, i.e. whether code belongs where it was
  put, whether an approach fits the codebase, and whether a clearly better
  way to reach the same goal exists, such as fixing a cause rather than
  guarding a symptom, or letting shared code do what its callers now work
  around;
- to decide on the **structural suggestions** writers report (section 6.4).

When a pattern has no architect, as in solo, planning falls to the agent doing
the work, and structural suggestions go to the decider.

### 5.6 Tasks

A type of job: what it requires, when it counts as done, and where its output
goes. A task is what a command points at.

**Tasks are per job, never per role.** "Security review" is not a task; it is
the review task with the security role in it. Without this, tasks multiply as
role × job, and most of each file is the same. Expected tasks to start:

- **review** — the diff is the scope; findings in the agreed format (section
  6.5); output to the branch's folder under `.modus/reviews/` (section 8.1).
- **feature** — acceptance criteria and interfaces before any code.
- **bug fix** — reproduce first, then a test that fails because of the bug,
  then the fix.
- **refactor** — behaviour must not change; characterisation tests before the
  change where none exist.
- **map** — a draft architecture map of the main branch, kept locally, for
  reviews to judge against when the project has no `ARCHITECTURE.md`.
- **issue** — an issue taken to a reviewed branch: triage says whether it is
  a feature, a bug fix or a refactor, that task's requirements hold, and the
  pattern's review loop runs until a round has nothing left to fix.

**Task, pattern, role.** Three questions, three files:

| | Answers |
|---|---|
| **task** | what job, what it requires, when it is done, where output goes |
| **pattern** | who works on it, and in what order |
| **role** | what each one looks at |

A command starts a task; triage picks the pattern; the pattern brings in the
roles. Job type and team shape are independent: a bug fix can be solo or a
full team, depending on its risk. A file that says what to pay attention to
is a role; one that says what a job requires is a task.

**Task requirements win over pattern order.** When a task requires an order
of steps, that order holds whatever the pattern says. A bug fix is reproduced,
and its failing test confirmed, before implementation starts, even in the team
pattern, where the test writer would otherwise work in parallel.

Tasks stay thin. They select and combine; they do not restate what the
principle or method files already say.

### 5.7 Patterns

The shape of the team for a job: how roles are sequenced. Triage picks one for
each task. A pattern says:

- who runs, in what order, which steps run in parallel;
- what each step receives and what it hands back (section 6);
- where it stops for a decision, and who makes it: a person, or an agent such
  as the architect;
- which steps run as separate agents and which run inline (section 7);
- **its testing mode** (below).

A pattern points at roles and tasks. It never repeats their content.

**Testing modes.** How independent the tests are from the code they test:

| Mode | Who writes tests | Sees | Use when |
|---|---|---|---|
| **test-first** | the same agent as the code | the criteria; writes the tests before the code | small or low-risk work; cheapest |
| **contract** | a separate agent | the criteria and the interface contract (section 6.2), never the implementation | the default for real features |
| **black-box** | a separate agent, usually QA | only the public surface: HTTP, CLI, UI | end-to-end behaviour; sensitive flows |
| **characterisation** | either | the existing code | adding tests to untested code before changing it |

Only the first three test intent. Characterisation tests pin what the code
does today, bugs included, so they are labelled as such and never presented as
proof that the code is right.

Expected patterns to start:
- **solo** — one agent plans, writes, tests and verifies, inline, in
  test-first mode. The default for small tasks.
- **panel** — specialist reviewers in parallel → synthesis.
- **team** — architect (plan, acceptance criteria, interfaces) →
  implementer ∥ test writer in contract mode → QA (runs code, tests and
  measures) → panel.
- **gauntlet** — Uncle Bob's specifier → coder → cleaner → hardener → QA, for
  work where measures matter more than judgement. Built after the others
  (section 13, stage 5), since it needs measures and the writing roles.

Patterns are named by the shape of the team, never by a job, so a pattern
name is never also a task name.

### 5.8 Commands

Thin entry points that start a task from an AI tool. They contain
arguments and a pointer, nothing else. They live in the adapter (section 9),
not the core.

Every command that runs triage takes an approval parameter, `--auto` or
`--ask`, which overrides the default for that run (section 5.9).

A command whose result someone acts on takes `--for agent` when the reader
will be another agent rather than a person. The default is a person (section
6.6).

### 5.9 Triage

Not a ninth kind of file: triage is a method (`methods/triage.md`) and the
first step of every job, writing or reviewing. It gets its own section because
it chooses everything else, which is how rule 7 is carried out.

Given a task description, or a diff for a review, triage:

1. assesses the scope: what changes, how large, what it touches;
2. finds which checks the project has: tests, linters, measure tools (section
   5.4);
3. looks for risk signals;
4. proposes the pattern, roles, measures and execution mode, with a reason for
   every role it adds (section 6.1);
5. waits for the decider to approve, adjust or reject it (rule 9), unless the
   run was started with auto-approval.

**Approval.** Each run is either:

- **ask** — triage stops and waits for the decider. This is the default.
- **auto** — triage proceeds with its own proposal. Re-triage proceeds the same
  way.

The person picks per run with a command parameter (section 5.8). A project can
change its own default. The issue task (section 5.6) runs **auto** by
default: the person handed over a written issue and asked for it to be done,
and what is theirs to decide still stops the run. In either mode the proposal
is written down and shown, so nothing changes silently (rule 9); auto only
skips the wait. Auto never
covers installing or configuring tooling, which always waits for a person
(section 5.4).

**Signals, not instinct.** The method holds a table mapping signals to what
they add, tuned over time:

| Signal | Adds |
|---|---|
| touches input, auth or payments | security role |
| new structure, or code with no obvious home | architect |
| a bug fix, new behaviour, or a workaround around something | architect, to judge the approach |
| changes behaviour that has no tests | test writer; coverage and mutation measures |
| refactors code that has no tests | characterisation tests before the change |
| behaviour that is costly to get wrong: money, access, data loss | contract or black-box testing mode |
| small, follows an existing pattern, one or two files | nothing: solo pattern, test-first |
| a check the job needs does not exist: no test runner, no measure tool | QA runs the code by hand; tooling setup proposed as its own task |

Packs add their own signals. A WordPress pack, for example: a new
`wp_ajax_nopriv_` handler adds security.

**New tests or the existing suite.** Triage decides this for each task, and
says why in its proposal. The existing suite is enough when tests already pin
the behaviour being changed, i.e. they would fail if it broke. New tests are
needed when the task adds behaviour, or changes behaviour that no test pins.

**Start small.** The default is the solo pattern. Every addition points at a
signal.

**Skip roles that keep finding nothing.** Each review writes a file to
`.modus/history/` with one line per role: how many of its findings survived
synthesis. One file per round, never edited, so reviews running at the same
time never write over each other's counts.
Like everything under `.modus/`, it is never committed. A
role with no surviving finding in its last ten or more reviews on this project
is proposed for skipping, with that count as the reason. Two limits:

- a role a signal calls for still runs, whatever its history: a change that
  touches auth gets the security role;
- the security role is never skipped on history alone.

The person can always ask for a skipped role back for a run.

**Re-triage.** When a step finds something triage did not see, such as a
change that turns out to touch auth, it stops and proposes an updated plan
instead of carrying on.

**For reviews**, the same step reads the diff and chooses which reviewers run
(`methods/triage.md`). Review triage runs **auto** by default: a review
changes nothing, so a wrong choice costs only a re-run, and stopping to ask
on every review is noise. `--ask` shows the choice first; `--all` runs every
role; `--roles` runs exactly the roles named, and the review notes any role
triage would have added, so a narrower review is chosen knowingly.

## 6. Contracts between steps

Every step hands the next one a written artifact, not a conversation.

### 6.1 Triage proposal (triage → decider)

- **Task** — what is being asked, in a sentence or two.
- **Scope** — what it touches, and how large it is.
- **Available checks** — which tests, linters and measure tools the project
  has, and which the proposal would need but are missing.
- **Signals** — each risk signal found, and where it was seen.
- **Proposal** — pattern, roles, measures and testing mode; separate agent or
  inline for each step; the reason for each role added.
- **Decision points** — where it will stop, and who decides.
- **Cost** — roughly: how many agents, and which steps are expensive.

### 6.2 Plan (planning step → everyone)

Written by the planning step: the architect when the pattern has one,
otherwise the agent doing the work, before it writes any code. In the solo
pattern the plan can be short, but acceptance criteria are never skipped
(rule 3).

- **Goal** — what is being built, in one paragraph.
- **Acceptance criteria** — testable, written before any code. The test
  writer, whoever that is, works from these and not from the implementation.
- **Interfaces** — the contract the code will expose: signatures, endpoints,
  data shapes, errors. This is what lets a separate test writer work in
  parallel without seeing the implementation. The implementer keeps to it, or
  reports any change in its handoff, and the change goes back to the test
  writer.
- **Testing mode** — which one, from section 5.7.
- **Task split** — what each role does, and which steps can run in parallel;
  in the solo pattern, whether the work is one item or several done one
  after another. One by default: a split adds handoffs, so it needs a reason
  — independent parts, an order between them, or a change too large for one
  context or one review.
- **Placement** — where new code goes, and why there.
- **Constraints** — what must not change.
- **Measures** — which ones apply, at what threshold.

### 6.3 Handoff (any step → the next)

Context · Decisions made · Files touched · Interface changes · Open questions ·
What the next step must check · Lessons, if any (section 8.3).

### 6.4 Writer report (implementer → decider)

What was built, plus **structural suggestions**: changes that became
worthwhile *because of* this work. For example, a helper that belongs in an
existing class, a missing method on a query builder, a folder that now
deserves to exist. The writer does not go hunting for improvements across the
project. Each suggestion is accepted, deferred or rejected by the architect
when the pattern has one, otherwise by the decider (rule 9). Nothing is
applied without that decision.

### 6.5 Finding (reviewer → synthesis)

Written for someone reading the report before they have seen the code. Every
part is short and plain.

- **Title, severity, confidence, citation.** In the review result the
  finding's ledger id comes before its title, everywhere it is named.
- **Trigger** — what it takes to happen: normal use, a specific setup or an
  edge case, then the condition. A security hole or a structural finding has
  none. It never lowers a severity or drops a finding.
- **What** — what the code does, then what goes wrong, in a sentence or two.
  No walkthrough.
- **Replicate** — the steps or conditions to see it happen, or "not
  replicable" with a short reason.
- **Fix** — the specific change, and where.
- **PR comment** — ready to paste: one or two sentences addressed to the
  author, and the `file:line` in the diff where it goes. If the problem sits
  outside the changed lines, it goes on the changed line that causes it, or
  as a general PR comment if no changed line does.

The review ends with a **Covered** list, and any lessons (section 8.3).
Covered is evidence, not a claim: for each changed behaviour, the cases
considered, the path followed and the result, or that it was not examined and
why. A review without it is re-run once, then counts as failed, so one that
shows no work never passes for a clean one.
Details in `methods/reviewing.md`.

### 6.6 Review result (synthesis → person)

Synthesis is its own step, not a summary. It is a method
(`methods/synthesis.md`) and the last step of the panel pattern. It runs as
a separate agent by default, so it is not judging findings it wrote itself.
It:

1. **dedupes** findings that several roles reported;
2. **filters** against the branch's ledger and decisions (section 8), first,
   so excluded findings never take a slot or cost a verification;
3. **surfaces conflicts**: when roles disagree, e.g. security and the
   architect recommend opposite fixes, both findings go to the decider side
   by side, each with its reason. Synthesis does not pick a winner;
4. **verifies** each surviving finding by trying to disprove it;
   - **puts an unreached goal first**: every surviving finding that the
     problem the change exists to solve still shows up goes at the very top,
     under **Goal not reached**, titled by what a user would see, with the
     words of the source that ask for it, and is named in the run's closing
     message. It is not ranked against code
     bugs. Deferring it is a scope decision for the decider, never offered
     as a fix;
   - **sets apart what belongs to another issue**: a real problem this
     change did not cause, and whose fix the goal does not need, goes under
     **For a new issue**, in full, as a suggestion to open one, with a short
     title and description ready to paste. It is not mixed with the change's
     own findings, where it would read as work this branch owes, and it does
     not keep a branch from being clean. Where the code sits decides nothing:
     what the goal needs is a finding about this change, in code it touched
     or not. modus never opens the issue; that is the person's call;
   - **puts a better approach first**: a verified approach finding of
     should-fix or above goes at the top, under **Rethink first**, and every
     other finding in code that approach would replace is marked as moot if
     it is taken. Nothing is dropped: whether to change the approach is the
     decider's call, made with synthesis's suggestion beside it, and the
     review does not stop for it;
5. **ranks** by severity, then trigger, then confidence, so edge cases come
   last within their severity;
6. **caps** the result (ten by default, with findings for a new issue capped
   apart) and says how many were dropped;
7. **merges** the Covered lists, so gaps in what was examined are visible;
8. **collects lessons** from every reviewer and shows them after the
   findings (section 8.3).

**Who reads it.** The result is written for a person by default: short and
plain (rule 10), each finding with a PR comment. With `--for agent` it is
written for an agent that will act on it, usually by fixing the findings: the
same verified findings, ids and cap, but each with its evidence, a precise
fix, what the fix must not change and how to confirm it, and no PR comments.
It states what is not to be acted on, since an agent carries out whatever
reads like an instruction: anything that needs a decision waits for the
decider (rule 9). Only synthesis's result and the run's closing message
change; reviewers work the same either way, so the choice cannot change what
is found.

**Majority voting** means running the review several times and keeping only
findings most runs report. It costs several times as much, so it is not built
by default:

1. Start with disprove-before-reporting alone, and count wrong blockers on the
   calibration corpus (section 11).
2. Add voting only if wrong blockers stay a problem, and only for blockers.
3. Keep it only if a second corpus run shows wrong blockers clearly drop.
   Otherwise remove it.

## 7. Execution: separate agent or inline

A separate agent costs a lot and starts with no context. Use one only when it
buys something:

| Use a separate agent when | Stay inline when |
|---|---|
| independence is the point (reviewer, test writer) | the knowledge is a guard for the current work |
| steps can genuinely run in parallel | the step needs context already built up |
| context must be isolated (large read-only sweeps) | the job is small |

Patterns state the mode for each step, and triage may adjust it for a given
job. Roles do not assume one.

**Different models for parallel reviewers.** Models miss different bugs, so
reviewers running in parallel are worth more on different models than on one.
A project may set a model and an effort per role, and for synthesis, in
`config.yml`; whatever it does not set comes from the session. A finding that reviewers on different models
raised independently is stronger evidence than agreement on one model. What
an adapter can offer is limited by its harness: Claude Code chooses among
Claude models only, Codex among its own. The model each reviewer ran on is
recorded in `round.md`, with its effort, and at the top of each file holding
its words (section 8.1).

## 8. Learning

Every serious review tool learns. modus learns slowly and in the open, at three
levels: one branch, one project, and modus itself.

### 8.1 Review rounds: the branch ledger

A branch is often reviewed several times as new commits land. Each round must
know what the earlier rounds found and what the decider decided.

- **One folder per branch**, not per run, with a folder per round inside it
  and a **ledger** beside the rounds:

  ```
  .modus/reviews/
    <branch>-<hash>/       branch name with / replaced by -, plus a short
                           hash of the full name, so feature/auth and
                           feature-auth never share a folder
      ledger.md            a view, rebuilt from the rounds and decisions
      decisions/           one file per decision (section 8.2)
      01/                  the round number; its date is in round.md
        round.md           repository, base SHA, head SHA, intent, reviewers
        intent.md          the issue and PR texts the round judged against
        security.md
        correctness.md
        review.md          the synthesised result
        changes.md         this round's ledger changes
      02/
  ```

  Round numbers increase and are never reused, so two rounds on one day stay
  apart.
- **Sessions work alongside each other.** Two sessions, on the same model or
  different ones, may review one branch at once, and a decision may be
  recorded while a review runs. Nothing locks and nothing waits, and nothing
  is lost, because no file two sessions could both write is ever edited in
  place:
  - a round claims its number by creating its folder, which fails if
    another session already did; the loser takes the next number;
  - a finding's id is the round plus a count, `L-03.1`, so two rounds never
    hand out the same id;
  - every change is a new file: a round's `changes.md`, one file per
    decision, one history file per round;
  - `ledger.md` is only a view, rebuilt from those files before every use,
    so overwriting it loses nothing.

  Two rounds that ran at the same time may report one finding under two
  ids. Each round records which earlier rounds it read; one that finished
  while it ran is named in its result, and the next round merges the
  duplicates.
- **Every file says who wrote it.** Each file modus writes starts with a
  header naming the agent whose words it holds, its model and its effort,
  `unknown` for what it cannot tell. In a folder two models share, every
  finding can be traced to the one that made it.
- **Each round records the code it saw.** `round.md` holds the repository and
  the base and head SHAs, and every ledger entry points at the round that
  last checked it. "Fixed" and "came back" are judged against those SHAs, so
  findings stay tied to the code actually reviewed, rebases included. It
  also records the modus that reviewed it (section 9), so a change in
  findings between rounds can be told apart from a change in modus.
- **Never committed.** Everything modus keeps in a project lives under
  `.modus/`: config, conventions, reviews, history, lessons and the
  generated map. The folder keeps itself out of git with its own
  `.gitignore` containing `*`, created if missing, so the project's
  `.gitignore` never needs editing.
- **Gitignore is not a trust boundary.** A file git already tracks, or one
  force-added, stays in git whatever the ignore rule says. So before trusting
  anything there, a run checks that git tracks nothing under `.modus/`. If it
  does, the run warns and uses none of it, so a branch cannot plant config,
  ledger entries or decisions through a commit (rule 11).
- **The ledger** lists every finding with a status:

  | Status | Next round |
  |---|---|
  | **open** | listed under **Still open** while present |
  | **fixed** | checked that it really is fixed; reported again only if reintroduced |
  | **rejected** | not raised again unless the code gets worse; the reason is recorded |
  | **deferred** | not raised again on this branch; noted in the result |
  | **separate** | belongs to another issue; one line under **For a new issue** until it is gone or the decider settles it |
  | **duplicate** | the same finding as another entry, reported by a round that ran alongside; follows that entry |

  The decider's status stands over any round's. When two rounds that ran
  alongside disagree on a status, the later one's stands, both are noted,
  and the next round checks it again.

- **The decider decides; the agent records.** "Reject, because X" comes from
  the decider: a person by default, or the agent the pattern names (rule 9).
  It is written into the ledger with the reason and who decided, so later
  rounds do not depend on anyone repeating it.
- **Each round reads the ledger first.** Its result has four parts:
  - **New** — findings not in the ledger, in full (section 6.5), except a
    `consider` that only code outside the project can trigger, which is one
    line;
  - **Came back** — fixed findings that were reintroduced, in full;
  - **Still open** — one line each, pointing at the ledger entry, not
    repeated in full;
  - **For a new issue** — problems that are not this change's (section 6.6):
    in full the first time, one line each after that.
- **Adoption rate**: the share of findings marked fixed by the last review
  round on a branch, leaving out those marked separate, which the branch was
  never asked to fix. It comes straight from the ledger. It measures whether
  findings were useful enough to act on, not whether they were correct; a
  finding can be fixed and still have been wrong. Correctness is measured by
  the calibration corpus (section 11). Nothing in modus sees the merge, so
  this stands in for "fixed before merge".

### 8.2 Branch decisions

- **Decisions, per branch**, in `decisions/` in the branch's folder (section
  8.1): one file per decision, named by the time it was made, never edited.
  A decision settles one finding, or a question that goes beyond one, such
  as "on this branch we allow X here because Y". A later decision on the
  same question supersedes the earlier one; both files stay. Every round
  reads them through the ledger, and synthesis filters against them
  (section 6.6).
- **Nobody edits it by hand.** The agent writes an entry when the decider
  settles something: where it applies (a path or area), the reason, and who
  decided.
- **It ends with the branch.** Like the rest of the branch's folder, it is
  temporary.
  Anything that should hold beyond the branch goes through lessons (section
  8.3) and, if approved, into the project's conventions.

### 8.3 Lessons

A lesson is something a run noticed that should change how later runs work.

**A by-product, not a goal.** No step goes looking for lessons, and none spends
effort on them that its own job did not already spend. If a step happens to
notice one while doing its work, it reports it. Most runs report none, and
that is the expected result.

**Collecting.** A step reports a lesson as an optional part of its handoff or
review (sections 6.3, 6.5). Each lesson states what was noticed,
the evidence from this run, and where it would apply (table below).

A lesson needs that evidence: a rejected finding and its reason, a re-triage,
a triage proposal the decider adjusted, a measure that was challenged, a
convention the code kept running into. "It might be nice if…" is not a
lesson.

**Showing.** The orchestrator collects lessons from every step, dedupes them,
sorts them by where they apply, and shows them at the end of the run in a
short **Lessons** section, separate from the findings. A few at most, as with
the findings cap.

**Keeping.** Lessons not yet decided go into the project's lessons folder,
`.modus/lessons/`, so they outlive the run, a subagent's lessons included:
one file per run, never edited, so runs at the same time never write over
each other (section 8.1). Like everything under `.modus/`, it is never
committed, and not trusted if git tracks it. An approved lesson becomes a
convention in `.modus/conventions/`, or a change to modus itself. A lesson
that recurs is grouped with its earlier entries and counted when the folder
is read; that count is what rule 2 below checks.

**Confidence.** Each lesson in the file carries a level:

| Level | Means | May be proposed for promotion |
|---|---|---|
| **candidate** | seen once or twice | no |
| **recurring** | seen several times, each confirmed | yes |
| **strong** | narrow, confirmed repeatedly, low-risk | yes, and may become a skip rule |

A lesson that would make reviews *skip* something states both sides: when to
skip, and when not to. Some categories never become skip rules at any level,
however often a finding in them was rejected: security, authorisation and
privacy; money; data loss and retention; migrations and schema changes;
concurrency and idempotency. A person may reject such a finding each time; the
rejection never becomes a rule.

**Promoting.** A lesson is sorted by where it applies:

| Applies to | Goes to |
|---|---|
| only this branch | stays in the branch's ledger or decisions |
| this project | the project's conventions (`.modus/conventions/`) |
| everywhere | a proposed change to a modus principle, method or pack |

Three rules keep this from bloating the files:

1. **Proposals only.** Nothing is written into the project's files or modus
   until the decider approves it (rule 9).
2. **Wait for repetition.** One rejection is a decision, not a rule. A lesson
   is proposed for promotion only once the lessons file shows it at
   `recurring` or above.
3. **Prefer a tool.** If a lint rule or test could catch it, propose that
   instead of more prose.

A proposed change to modus is run against the calibration corpus (section 11)
before it is kept.

## 9. Portability and code

- **The core is tool-agnostic markdown.** No harness-specific syntax in
  principles, conventions, methods, measures, roles, tasks or patterns.
- **Adapters** map modus onto a specific harness. The first ones are Claude
  Code and Codex: commands, agent definitions, skills, plugin manifest. An
  adapter contains pointers and wiring, never knowledge.
- **Adapters enforce rules wherever the harness can.** A rule in prose can be
  ignored; a harness setting cannot. So:
  - reviewer agents get no edit tools, and their shell is limited to reading:
    an allowlist of read commands (`git diff`, `git log`, `git show`, …) or a
    read-only sandbox. Removing edit tools alone is not enough, since a shell
    can still write (`sed -i`, `>`). This is what makes rule 4 hold even if
    the agent is tempted to break it;
  - hooks run a task's measures automatically, e.g. after edits or before a
    writing task counts as done, so rule 5 does not depend on the agent
    remembering.
- **Adapters say how much they enforce.** Harnesses differ. Each adapter
  states, for each rule above, whether it is enforced by the harness or
  only instructed, and a run under an instruction-only adapter says so in
  its result. Instruction-only protection is never presented as enforced.
  Whatever the adapter, a run compares `git status` before and after its
  read-only agents, so a write is caught even where it was not prevented.
- **What goes in an adapter:** only harness configuration that makes a modus
  rule happen. Configuration that only makes the harness nicer to use
  (memory, MCP servers, status line, model choice) stays out (section 2).
- **Code is allowed** in adapters, in pack measure recipes, and in the eval
  harness. Nowhere else.
- **Versions.** modus's version is in `VERSION`, as `major.minor.patch`.
  Raise the minor number with a change to what a run does or produces — a
  step, a flag, a file it writes, an output format — and the patch number
  with any other change to a file a run loads. `notes/`, `evals/` and the
  READMEs do not count, and neither does the installer alone, since a run
  never loads it. The major number stays 0 until the calibration
  corpus (section 11) exists. Every run records the version, the commit, and
  whether the files it read had changes not yet committed; the version alone
  is too coarse, and the commit alone means nothing to a person. The
  installer writes the version into what it installs, so a run can tell when
  its installed command is older than the core it reads, and `install.js
  --check` shows what is installed without running anything.

## 10. Project side

Everything modus keeps in a project lives in one folder, `.modus/`, so it is
easy to find and nothing has to be guessed. None of it is committed: modus is
the person's own tool, and the project's repository need not know it exists.
The folder keeps itself out of git (section 8.1).

```
.modus/
  .gitignore        contains *, so the whole folder stays out of git
  config.yml        optional: packs turned on, default approval mode (5.9),
                    review rounds before the person is asked to go on,
                    whether reviews read the PR and issues (rule 3),
                    models and effort per role (section 7), measure
                    thresholds, overrides of modus defaults
  conventions/      the person's conventions for this project
  reviews/          one folder per branch, with its ledger and decisions
                    (sections 8.1, 8.2)
  work/             one folder per branch a writing task made: the issue,
                    triage proposal, plan, handoffs and report
  lessons/          lessons not yet decided, one file per run (8.3)
  history/          one file per review round, one line per role, for
                    skipping roles that keep finding nothing (5.9)
  architecture.md   a generated map of main, used when the project has no
                    ARCHITECTURE.md (the map task, 5.6)
```

A project's own `ARCHITECTURE.md`, if it has one, is the project's file, not
modus's; reviews prefer it to the generated map. Tool configs (`phpunit.xml`,
`infection.json5`, …) stay wherever their tools expect them; `config.yml`
holds only the thresholds modus reads.

## 11. Evaluation

modus is code and is tested like code.

- **A calibration corpus** of real cases, each a diff with a known answer:
  - **bug cases** — the diff that *introduced* a real bug, found by tracing a
    later fix back to the commit that caused it. The fix is the answer key:
    the review should find what it fixed;
  - **clean cases** — diffs that turned out fine. Any blocker or should-fix
    reported against the change on these is a wrong finding.

  A dozen bug cases and a few clean ones are worth more than any public
  benchmark.
- **Two numbers, kept apart**: how many real problems were caught, and how
  many reported findings were wrong.
- **Held-out cases.** Part of the corpus is never looked at while tuning
  modus, only when deciding whether to keep a change. Otherwise modus gets
  good at its own test set rather than at reviewing.
- **Repeated runs.** Model output varies from run to run, so each case runs
  several times and the numbers are averaged. One noisy run must not decide
  whether a change survives.
- **Blind runs.** The reviewer never learns it is being evaluated: no case
  ids, answer keys or tell-tale names in its paths, branches or prompt. When
  two versions are compared, results are scored without knowing which version
  produced them.
- **Every change to modus**, core or pack, is run against the corpus before
  it is kept. A
  change is reverted when it is clearly worse across repeated runs, however
  reasonable it reads. A difference within run-to-run noise decides nothing.
- The same approach extends to writing: a task with fixed acceptance
  criteria, run with and without a modus change, judged by tests and measures.
- **Triage** is evaluated by three counts: how often the decider adjusts a
  proposal, how often a run re-triages, and how often review finds a problem
  in an area triage did not flag. When these rise, the signals table is
  tuned.

## 12. Layout

```
principles/       core knowledge
conventions/      core defaults (opinion, overridable)
methods/          triage, plan, write, review, synthesis, verify
measures/         what to measure and how to read it
roles/            lenses
tasks/            job types: what each requires, when it is done
patterns/         orchestration
packs/<name>/     principles, conventions, measure recipes for one stack
adapters/<tool>/  commands, agent definitions, manifests
evals/            calibration corpus and harness
notes/            background for maintainers; never loaded by a task
```

## 13. Build order

Each stage is usable on its own and is evaluated before the next starts.
Stage 3 started before stage 2 with its smallest part — the issue task, the
solo pattern, test-first — since writing works without measures (section
5.4) and says what it did not check. What needs measures waits for stage 2.

1. **Review, end to end.** The review task. Roles: security, correctness,
   architect. Synthesis step. Panel pattern. Branch ledger for
   multi-round review. Models per role, and the history written from the
   first review. Review triage: which roles run on a change, including
   skipping roles that keep finding nothing. The map task. Claude Code and
   Codex adapters. A first calibration corpus: about ten bug cases and a few
   clean ones, part of them held out.
2. **Measures.** Measure files for coverage, mutation, complexity/CRAP,
   coupling; a PHP recipe in a pack; QA reads them.
3. **Writing.** Triage, plan, write and verify methods; architect,
   implementer, test writer and QA roles; the solo and team patterns with
   their contracts (section 6). Triage grows from choosing reviewers to
   choosing patterns and testing modes.
4. **Learning.** The lessons file with confidence levels, lesson promotion,
   recurrence → tool. From
   stage 1, lessons are collected and shown at the end of a run; from this
   stage they are also kept and promoted. The branch ledger and decisions come
   earlier, in stage 1, since multi-round review needs them from the start.
5. **More patterns and packs**, starting with gauntlet, each added because a
   real job needed it.

## 14. Prior art

| From | Take | Avoid |
|---|---|---|
| gstack (Garry Tan) | roles as commands; QA that drives a real browser | knowledge fused into persona files |
| Uncle Bob's Gauntlet | constrain agents with measures; the gauntlet as one pattern | metrics as the only judge |
| pstack (Lauren Tan) | principles as separate files; tool-agnostic verbs with host adapters; the closest match, so study it before building stage 3 | — |
| everything-claude-code | handoff document between agents; dev / review / research modes | duplicated checklists; reviewers with write access; "use on every change" triggers |
| PR-Agent, Cursor Bugbot, Semgrep, CodeRabbit | asymmetric confidence; findings cap; dismissal tracking; majority voting; resolution rate (here: adoption rate) | trusting vendor benchmarks |

Details in `notes/`.
