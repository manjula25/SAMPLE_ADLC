# PRD: Create Post

> Published locally only (`docs/plans/create-post/prd.md`) — no GitHub issue
> created, per the "local files only" decision for this pipeline-wiring test.

## Problem Statement

As someone verifying the ADLC skill chain, I need one real, working feature
slice that moves through every stage — design, PRD, issues, plan,
implementation, verification, review, finish — so I can confirm each skill's
`## Next step` pointer actually leads somewhere real, not just reads well.

## Solution

Build the smallest possible real vertical slice — creating a `Post` — with
just enough substance (validation, a store, tests) to give every downstream
stage something genuine to operate on: code to plan, a diff to review, tests
to run.

## User Stories

1. As a caller, I want to create a Post with a title and body, so that the
   system has a record of it.
2. As a caller, I want an error when title or body is missing, so that I
   never end up with a half-formed Post.
3. As a caller, I want each created Post to get a unique id and creation
   timestamp, so that Posts are individually addressable and orderable.

## Implementation Decisions

- Module: `createPost.js` exporting `createPost(input, deps)` and a
  `createPostStore` factory.
- `createPostStore` returns an in-memory `PostStore`: `{ add(post), all() }`
  backed by an array — the single seam between the domain function and
  storage.
- `createPost` throws `Error('title is required')` /
  `Error('body is required')` on missing/empty fields; otherwise builds and
  returns `{ id, title, body, createdAt }`. `createPost` stays pure and has
  no storage side effect — the caller composes storage explicitly:
  `store.add(createPost(input, deps))`. (Revised mid-implementation: the
  first draft had `createPost` optionally call `deps.store.add(post)`
  internally; code-review flagged this as violating the pure-function
  design, so it moved to the call site. See `review.md`.)
- `deps.idGenerator` (default: incrementing counter) and `deps.now` (default:
  `Date.now`) are injectable for deterministic tests — no mocking library.
- No HTTP layer, no persistence, no auth — see Out of Scope.

## Testing Decisions

- Test only external behavior: given input, assert the returned `Post`
  shape and the store's contents — not internal counter state.
- Modules tested: `createPost.js` only (the one module in this slice).
- Uses Node's built-in `node:test` + `node:assert` — no test framework
  dependency, matching this repo's zero-dependency stdlib-first convention
  established in `design.md`.

## Out of Scope

- HTTP endpoint / API layer.
- Persistence (database, file storage).
- Auth, permissions, multi-tenancy.
- Listing, updating, or deleting Posts.
- Any UI.

## Further Notes

This PRD exists to exercise the ADLC pipeline itself, not to ship a real
feature — see `grill.md` for the (self-answered) interview that produced
these decisions.
