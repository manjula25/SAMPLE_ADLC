# Code Review: Create Post

Diff: `git diff main...HEAD` on `test/create-post-pipeline`
Commits: `git log main..HEAD --oneline`

## Standards

No hard violations. The only applicable rule is CLAUDE.md's "don't invent
abstractions beyond what the plan calls for," and this diff passes —
`createPost`, `createPostStore`, and the `deps.idGenerator`/`deps.now` seam
are all explicitly spec'd in `design.md`/`prd.md`/`issues.md`, nothing
unrequested shipped.

Two judgement-call smells, neither a fix-now item:

- **Middle Man (mild, defensible):** `createPostStore()`'s `{add, all}`
  wrapper is thin, but it's the single seam `design.md` explicitly calls
  for — intentional API surface, not incidental.
- **Global/mutable default state:** `let counter = 1` backing the default
  `idGenerator` is module-level mutable state. Scope is intentionally
  narrow (real callers inject `idGenerator`); worth a mental note if this
  module ever grows multiple entry points.

One drift flagged and since fixed: `prd.md`'s Implementation Decisions
still described the pre-review-fix behavior (`createPost` adding to the
store internally). Corrected in this same pass — see Spec section below.

## Spec

**Net finding:** the spec docs (`prd.md`, `issues.md` AC4, `CONTEXT.md`)
were never reconciled after the mid-implementation design pivot — they
still said `createPost` adds to the store internally, while the shipped
code (correctly, per the code-quality review that drove the pivot) makes
`createPost` pure and composes storage at the call site. This is exactly
the kind of drift the two-axis split exists to catch: the code was right,
the docs were stale.

**Fixed in this review pass:**
- `prd.md` Implementation Decisions — updated to describe the pure
  `createPost` + caller-composed storage, with a note on why it changed.
- `issues.md` AC4 — reworded from "createPost adds to the store" to
  "caller composes storage via `store.add(createPost(...))`".
- `CONTEXT.md`'s `createPost` glossary entry — updated to say "pure, no
  storage side effect" instead of "adds a new Post to the PostStore".

**Other findings:**
- Minor naming deviation (already resolved as part of the fix above):
  `prd.md` originally said "a `PostStore` factory"; the shipped export is
  named `createPostStore`. Now consistent after the edit above.
- No scope creep: nothing beyond `prd.md`'s Out of Scope list (no HTTP,
  persistence, auth, CRUD-beyond-create, or UI code in the diff). One
  harmless unspecified detail: `store.all()` returns a defensive copy
  rather than the raw array — not spec-violating.

## Summary

- **Standards:** 0 hard violations, 2 judgement-call smells (both
  defensible, no action needed).
- **Spec:** 1 substantive finding (spec-doc drift after a mid-implementation
  design pivot) — fixed in this pass, not deferred.

Worst issue overall: the spec-doc drift on the Spec axis — real, but
already resolved before this review.md was committed.
