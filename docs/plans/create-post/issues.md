# Issues: Create Post

> Published locally only (`docs/plans/create-post/issues.md`) — no GitHub
> issue created, per the "local files only" decision for this pipeline-wiring
> test. One slice; granularity check skipped since there's nothing to split.

## Issue 1: Implement createPost

### What to build

A `createPost(input, deps)` function backed by an in-memory `PostStore`.
Given `{ title, body }`, it validates both are present, builds a `Post`
(`{ id, title, body, createdAt }` using injectable `idGenerator`/`now`), adds
it to the store, and returns it. Missing/empty `title` or `body` throws.

### Acceptance criteria

- [ ] `createPost({ title, body })` returns a `Post` with `id`, `title`,
      `body`, `createdAt` set correctly.
- [ ] `createPost({ title: '', body: '...' })` throws `'title is required'`.
- [ ] `createPost({ title: '...', body: '' })` throws `'body is required'`.
- [ ] The created `Post` is added to the `PostStore` (`store.all()` includes
      it).
- [ ] Injected `idGenerator`/`now` are used instead of the real defaults
      when supplied, proving the determinism seam works.

### Blocked by

None - can start immediately.
