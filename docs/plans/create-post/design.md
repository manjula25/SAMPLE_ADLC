# Design: Create Post

## Problem

We need one real, working vertical slice to run through the full ADLC skill
chain and prove the `## Next step` wiring actually triggers stage-to-stage —
grill-with-docs → to-prd → to-issues → writing-plans → ponytail →
subagent-driven-development → verification-before-completion → code-review →
finishing-a-development-branch → handoff.

## Chosen design

A single pure function, no framework, no persistence:

```
createPost(input: { title: string, body: string }, deps?: { idGenerator?, now? }): Post

Post = { id: string, title: string, body: string, createdAt: number }
```

- **Store:** in-memory `PostStore` — an array plus an auto-incrementing
  counter, wrapped so `createPost` never touches the array directly (single
  seam: `PostStore.add(post)`).
- **Validation:** throws `Error('title is required')` /
  `Error('body is required')` on empty/missing fields. No other validation.
- **Determinism seam:** `deps.idGenerator` and `deps.now` default to a real
  counter and `Date.now`; tests inject fixed values.
- **Out of scope:** HTTP layer, persistence, auth, pagination, listing posts.
  "Create" only.

## Why this shape

- Fewest seams: one function, one store, one validation path — matches
  to-prd's "the ideal number of seams is one."
- No new dependency: stdlib (`node:test`, `node:assert`) covers testing;
  no Express/supertest needed since there's no HTTP layer.
- Deterministic without a mocking library — dependency injection on
  `idGenerator`/`now` is enough.

See `grill.md` for the interview that produced these decisions.
