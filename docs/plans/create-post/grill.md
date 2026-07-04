# Grill: Create Post

> **Note:** This is a pipeline-wiring test (verifying the ADLC skill chain
> triggers end-to-end), not a real feature negotiation. The interview below
> is self-answered/hardcoded rather than a live back-and-forth with the user,
> per explicit instruction to keep this run minimal.

## Q1: What does "create a post" mean here — what's the minimal shape of a Post?

**Recommended answer:** A `Post` has exactly two required inputs — `title`
and `body`, both non-empty strings — plus two system-assigned fields: `id`
and `createdAt`. No author, no tags, no drafts. Anything beyond that is
scope creep for a wiring test.

**Decision:** Accepted as recommended.

## Q2: Where does state live — a real DB, or in-memory?

**Recommended answer:** In-memory. There's no persistence layer in this repo
and adding one would test infra plumbing, not the ADLC skill chain. An
in-memory `PostStore` (array + counter) is the highest seam available and the
fewest moving parts.

**Decision:** Accepted as recommended. Not an ADR — reversible, unsurprising,
no real trade-off (see domain-modeling's three-part ADR test).

## Q3: How is `id` and `createdAt` generated — real clock/counter, or injected?

**Recommended answer:** Inject both (`idGenerator`, `now`) as optional
dependencies defaulting to a real incrementing counter and `Date.now`. This
is the seam the tests hook into for determinism, without adding a mocking
framework.

**Decision:** Accepted as recommended.

## Q4: What does "created" mean for validation — is an empty title an error or a silent default?

**Recommended answer:** Error. Throw on missing/empty `title` or `body`.
Silent defaults hide bugs; validation at the one entry point is cheap.

**Decision:** Accepted as recommended.

## Q5: Is this exposed as an HTTP endpoint or a plain function?

**Recommended answer:** Plain function (`createPost`). Wrapping it in an HTTP
server adds a framework dependency and a test harness (supertest or
equivalent) that tests the framework, not the domain logic. Out of scope for
this slice — noted in the PRD's Out of Scope section.

**Decision:** Accepted as recommended.

## Resolved design

`createPost(input, deps)` — pure function, in-memory `PostStore`, injected
`idGenerator`/`now`, throws on invalid input. See `design.md`.
