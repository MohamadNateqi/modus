# Branches

How a writing run names the branch it creates for an issue. A default, and
an opinion: a project replaces it with its own
`.modus/conventions/branches.md`, which is then the only rule that applies.

## The default

`<issue number>-<a few words from the title>`: lowercase, words joined by
hyphens, three to five words.

```
123-export-ignores-date-filter
```

The number comes first so the issue can be found from the branch name, by a
person scanning a branch list and by tools that link branches to issues by
the number they carry. Without it, the link from branch to issue lives only
in the run's own files, which are never committed.

For an issue given as a file, with no number, use the words alone.

A rule can use what the issue says — its number, title, labels — but not
the kind of job: the branch is made before triage decides whether it is a
feature, a bug fix or a refactor.

## Whatever the rule

These hold for any project's own rule too, since they are what keeps a run
from breaking the repository:

- only lowercase letters, digits, hyphens and `/`, so the name is valid for
  git and every tool that reads it;
- never the name of a branch that exists, locally or on the remote: a run
  that reused one would write onto someone else's work.
