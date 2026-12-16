# Structure

Knowledge, not instructions. True whether you are placing new code or judging
where someone else put it.

## The question underneath all of it

**Would the next person look for this code here, and does it make the next
change easier or harder?** Structure is judged by the changes it makes cheap,
not by how it looks.

## The approach comes before the code

Code can be well placed and well written and still be the wrong way to solve
the problem. The same goal can often be reached with less code, less state or
less risk. What the wrong approach costs:

- **A fix at the symptom** leaves the cause in place. A guard where the bad
  value shows up, a retry around a failure nobody explained, a special case
  for the one input that was reported: the next caller, path or input hits
  the same cause, and now there are two behaviours to keep apart. A fix
  belongs where the bad state is first created.
- **Building what the platform already has** — a framework feature, the
  standard library, a dependency the project already uses — adds code to
  maintain that is usually less tested than what it replaces, and misses the
  cases the existing one already handles.
- **Machinery beyond the problem** — a queue, a cache, a new table, a
  configuration option where a direct call, a query or a constant would do —
  adds states and failure modes that the requirement never needed.
- **Working against the grain** of how the codebase or framework expects a
  thing to be done needs every later change to know the exception.

An alternative only counts when it reaches the same goal under the same
constraints. "It could have been done another way" says nothing; "this adds a
cache that must be invalidated on four writes, where the existing index makes
the query cheap" says what the approach costs.

## Placement

Code belongs next to what changes with it, for the same reason. Logic about
an object's data, written into one caller instead of onto the object, gets
written again by the next caller, and the copies drift.

The same holds where people meet the code: what controls one behaviour
belongs in one place. Split it across two, and people change one part
without finding the other.

## Finish the move

A change that moves something is finished only when nothing still reads or
writes the old place. One reader left behind means part of the behaviour
still comes from the old place. Callers of the old place are found by
searching for it, not by remembering them.

A move is finished by the problem it was for, not by the list of things it
moved: anything that still produces the problem from the old place keeps it
alive, including code the change never touched.

## The codebase's way first

A second way to do something the codebase already does — another HTTP client,
another error style, another way to read settings — doubles what everyone has
to know, and the two drift apart. Whichever way the next agent finds first is
the one it copies, so every way keeps gaining callers. Follow the existing way
unless it is the problem, and then change it on purpose: move the callers and
delete the old way in the same change, unless outside users still depend on
it. A new path kept "for now" beside the old one becomes permanent.

## Built in, not bolted on

If the requirement had been known from the start, would the code look like
this? A feature added as a special-case `if` in an unrelated flow, or a second
flag that must stay in sync with the first, is bolted on. Each one makes the
next change harder to place.

## One owner per piece of state

When two modules write the same state, or each keep their own copy, whoever
edits one writer cannot see the other, and their rules drift. Give each piece
of state one owner; everything else reads it or asks the owner to change it.

The same goes for lists: two places that list the same items, kept in step by
hand, will disagree. Keep one and derive the rest, or make the build fail when
they differ.

## Abstraction earns its place

An interface with one implementation, a base class with one child, an option
nobody sets: indirection paid for now, for a benefit that may never come.
Repetition is cheaper than the wrong abstraction. The second or third real
occurrence is usually when an abstraction starts paying.

A layer earns its place by hiding a decision. A method that forwards the same
arguments to another of the same shape, or an interface so wide that callers
must learn the implementation anyway, adds reading and hides nothing.

An internal detail — a storage format, a wire type, a framework object — that
shows up in several modules means changing it takes coordinated edits across
all of them. Keep it behind the one module that owns it.

## A workaround can mean a missing capability

When shared code cannot do what a caller needs, the caller works around it:
copies part of it, reaches into its internals, undoes its result, repeats its
query. Each workaround depends on how the shared code works today, so a
change there breaks callers nobody knew were tied to it, and the next caller
with the same need writes another.

Sometimes the shared code should grow instead, by the least that removes the
workaround: a parameter or a method before a public hook, which others come
to depend on. It pays when the need is shown by callers that exist, usually
two or more, or by one whose workaround already costs something definite. A
single harmless workaround is cheaper left alone, and an extension point
added for callers who might come is an abstraction that has not earned its
place. Code the project does not own cannot grow this way: a patched
dependency loses the patch at its next update.

## Dependencies point one way

A lower layer that reaches into a higher one, or two modules that depend on
each other, means a change on either side breaks the other. The direction is
usually visible in the imports.

## Public surface is a promise

Every public method, route, hook, event, option or config key is something
someone may come to depend on. Adding one is easy; removing it later is a
breaking change.

## One job per unit

A function or file doing several jobs is where unrelated changes collide, and
where a fix to one job breaks another.
