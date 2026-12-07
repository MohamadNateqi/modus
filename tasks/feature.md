# Task: feature

New behaviour: something the code could not do before.

**Requires:**

- **Criteria and interfaces before code** (contract rule 3, 6.2). The plan
  states what counts as done, in terms a test can check, and the shape the
  new code exposes: signatures, routes, hooks, options, data shapes, errors.
- **Tests from the criteria**, in the pattern's testing mode, never shaped
  to the implementation. Each criterion has a test, or a reason it cannot
  have one and how it was checked instead.
- **Placement decided in the plan**, from where the code it belongs with
  lives (`principles/structure.md`), not wherever the first edit landed.
- **New public surface is deliberate.** Every route, hook, option or public
  method added is in the plan's interfaces; one that appears while writing
  goes back into the plan and the handoff.

**Done when:** every criterion is met and shown met by a test or a recorded
check, and the pattern's review has nothing left to fix.
