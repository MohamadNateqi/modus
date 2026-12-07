# Task: bug fix

Behaviour that is wrong, made right.

**Requires, in this order**, whatever the pattern says (contract 5.6):

1. **Reproduce it** from the report: the input, state or sequence that
   shows the symptom, at the base. A bug that cannot be reproduced is not
   fixed by guessing: say what was tried, and ask the person whether to go
   on, and on what evidence.
2. **A test that fails because of the bug**, run and seen failing for that
   reason, not for a missing fixture or a typo. Where the project has no way
   to run tests, record the reproduction instead, and run it again after
   the fix.
3. **Find where the bad state is created**, and fix it there
   (`principles/structure.md`): a guard where the symptom shows up leaves
   the cause for the next caller. Search for every other path to the same
   cause, and fix or list each one; they are part of the bug.
4. **The fix**, and the test seen passing.

**Done when:** the failing test passes, every path to the cause is fixed or
recorded as left for later with the person's agreement, and the pattern's
review has nothing left to fix.
