# Implementation Plan: Create Post

**Goal:** Implement `createPost` with an in-memory `PostStore`, per
`issues.md` #1.

**Spec:** `prd.md`, `issues.md`

**Architecture:** One module, `examples/create-post-poc/src/createPost.js`,
exporting `createPost` and `createPostStore`. No framework, no persistence —
see `design.md` for why.

**Tech Stack:** Plain Node.js, `node:test` + `node:assert` (stdlib only).

> Note: this repo's CLAUDE.md defines the artifact path as
> `docs/plans/{PLAN_ID}/implementation-plan.md` (Jira-free POC convention),
> not the Bitcot wrapper's `docs/superpowers/specs/<feature>/implementation.md`
> path — following the POC's own convention since that's what this repo
> actually runs on.

## Ponytail pass

The original 3-task split (store / validation+creation / wiring) separated
things that are one seam, one file, and one commit. Splitting "write the
store" from "wire the store" is scaffolding for a change this small — ladder
rung 1 (does this need to exist as a separate step?) says no. Collapsed to
one task; nothing else on the ladder applies (no existing helper to reuse, no
stdlib/native feature replaces this logic, no dependency covers it, it's not
a one-liner).

## Tasks

- [x] **Task 1 — `createPostStore` + `createPost` (TDD).** Write the failing
      tests first (valid input, missing title, missing body, store
      composition, injected deps), then implement both `createPostStore()` —
      returning `{ add(post), all() }` — and `createPost(input, deps)` to
      make them pass. `createPost` stays pure (no storage side effect, per
      `design.md`); the caller composes storage: `store.add(createPost(...))`.
      Cites: `Post`, `PostStore`, `createPost` (`CONTEXT.md`), acceptance
      criteria in `issues.md` #1.

      **Revised after review:** the first implementation had `createPost`
      optionally call `deps.store.add(post)` internally. Both the spec
      reviewer and the code-quality reviewer independently flagged this as
      un-spec'd and a violation of the "pure function" design — fixed by
      moving storage composition to the call site. See `review.md`.

Tests run via `node --test` against
`examples/create-post-poc/src/createPost.test.js` — no new seams beyond the
one named in `design.md`.
