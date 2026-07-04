# ADLC Skills POC

Domain glossary for the ADLC pipeline wiring test (`create-post` slice).

## Language

**Post**:
A record with a `title` and `body`, plus a system-assigned `id` and
`createdAt`. The only content type this slice deals with.
_Avoid_: Article, entry.

**PostStore**:
The in-memory collection `Post`s are added to. The single seam between
`createPost` and storage.
_Avoid_: Database, repository (implies persistence this slice doesn't have).

**createPost**:
The operation that validates input and builds a new `Post`. Pure — has no
storage side effect; callers compose storage themselves
(`store.add(createPost(...))`).
_Avoid_: addPost, savePost.
