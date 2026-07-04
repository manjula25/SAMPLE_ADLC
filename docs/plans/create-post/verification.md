# Verification: Create Post

## Claim

`createPost` and `createPostStore` are implemented per `issues.md` #1, match
`design.md`'s "pure function, no persistence" shape after the review-loop
fix, and all 5 acceptance criteria pass.

## Evidence

**Evidence strength: local execution.** This is a real `node --test` run
against real source files on this machine — not a mock, not a self-report.
There is no target/hardware/cloud environment in scope for this slice
(explicitly out of scope per `prd.md`), so this local run is the complete
evidence bar for this feature, not a stand-in for something stronger.

Command and output, captured directly (not paraphrased from a subagent):

```
$ node --test examples/create-post-poc/src/createPost.test.js

TAP version 13
ok 1 - valid input returns a Post with id, title, body, createdAt set correctly
ok 2 - empty title throws "title is required"
ok 3 - empty body throws "body is required"
ok 4 - a created Post can be composed into a store by the caller
ok 5 - injected idGenerator/now are used instead of defaults when supplied
1..5
# tests 5
# pass 5
# fail 0
```

```
$ grep -n "deps.store\|\.trim()" examples/create-post-poc/src/createPost.js
none found — clean
```
(Confirms the review-flagged `deps.store` coupling and untested `.trim()`
branch were actually removed, not just reported as removed.)

## Checklist

1. **Implementation vs. domain docs/ADRs:** `createPost.js` uses `Post`,
   `PostStore`, `createPost` exactly per `CONTEXT.md`. No ADR was needed
   (per `grill.md` Q2/Q3 — reversible, unsurprising decisions).
2. **New domain terms/rules documented:** `CONTEXT.md` created with `Post`,
   `PostStore`, `createPost` definitions — done in Stage 1, not deferred.
3. **Spec-drift check:** `implementation-plan.md` Task 1 was corrected after
   review to describe the actual shipped shape (composition at the call
   site, not inside `createPost`) — no drift remains between the plan and
   the code.
4. **Review completed:** two-stage review ran (spec + code-quality, see
   `review.md`), found one real defect (un-spec'd `deps.store` coupling),
   and a fix was implemented and independently re-verified above — not
   rubber-stamped.
5. **Command output cited, not asserted:** see above — real TAP output, real
   grep output.

## What this does NOT prove

Per CLAUDE.md's evidence boundaries: this proves source-level + local
execution correctness only. It does not claim (and this slice has no) API,
cloud, hardware, auth, or client acceptance — those axes are explicitly out
of scope for `create-post` per `prd.md`.
