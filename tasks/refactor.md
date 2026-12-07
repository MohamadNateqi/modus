# Task: refactor

Structure changed, behaviour kept.

**Requires:**

- **Behaviour must not change.** Anything a caller, user or stored record
  could observe stays as it was: output, errors, side effects, public
  names, data written. A change the issue does want in behaviour makes that
  part a feature or a bug fix, under its own task.
- **Pinned before it moves.** Where tests do not already pin the behaviour
  being moved — they would fail if it broke — write characterisation tests
  first, at the base, and label them as such (contract 5.7). They record
  what the code does, bugs included; a bug they pin is reported, not fixed
  on the way.
- **Finished moves.** Nothing still reads or writes the old place when the
  refactor is done: search for it, including code the plan did not mention.

**Done when:** the tests that pinned the behaviour pass unchanged, nothing
uses the old place, and the pattern's review has nothing left to fix.
