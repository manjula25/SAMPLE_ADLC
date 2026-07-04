# Issue tracker

> **ACTIVE TRACKER: `github`**  ← change to `bitbucket` once the POC host is decided,
> then delete the section for the tracker you are *not* using. Skills
> (`code-review`, `to-issues`, `to-prd`, `wayfinder`) read this file to know
> where issues live and how to operate on them.

Issues and PRDs for this repo live in the active tracker named above.

---

## GitHub

Use the `gh` CLI for all operations. Infer the repo from `git remote -v` — `gh`
does this automatically when run inside a clone.

### Conventions

- **Create an issue**: `gh issue create --title "..." --body "..."` (heredoc for multi-line bodies).
- **Read an issue**: `gh issue view <number> --comments`.
- **List issues**: `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'` with `--label` / `--state` filters as needed.
- **Comment**: `gh issue comment <number> --body "..."`
- **Labels**: `gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **Close**: `gh issue close <number> --comment "..."`

**PRs as a request surface: no.** _(Set to `yes` if this repo treats external PRs as feature requests; `/triage` reads this flag.)_ When `yes`, use the `gh pr` equivalents (`gh pr view`, `gh pr list`, `gh pr comment`, `gh pr edit --add-label`, `gh pr close`). GitHub shares one number space across issues and PRs, so a bare `#42` may be either — resolve with `gh pr view 42`, fall back to `gh issue view 42`.

### When a skill says "publish to the issue tracker"
Create a GitHub issue.

### When a skill says "fetch the relevant ticket"
Run `gh issue view <number> --comments`.

### Wayfinding operations (used by `/wayfinder`)
The **map** is a single issue with **child** issues as tickets.

- **Map**: one issue labelled `wayfinder:map`, holding the Notes / Decisions-so-far / Fog body. `gh issue create --label wayfinder:map`.
- **Child ticket**: an issue linked to the map as a GitHub sub-issue (`gh api` on the sub-issues endpoint). Where sub-issues aren't enabled, add the child to a task list in the map body and put `Part of #<map>` at the top of the child body. Labels: `wayfinder:<type>` (`research`/`prototype`/`grilling`/`task`), plus `wayfinder:claimed` once claimed.
- **Blocking**: native issue relationships where available; otherwise a `Blocked by: #<n>, #<n>` line at the top of the child body. Unblocked when every listed issue is closed.
- **Frontier query**: list the map's open children (`gh issue list --state open`, scoped to sub-issues / task list), drop any with an open `Blocked by` or the `wayfinder:claimed` label; first in map order wins.
- **Claim**: `gh issue edit <n> --add-label wayfinder:claimed`.
- **Resolve**: `gh issue comment <n> --body "<answer>"`, then `gh issue close <n>`, then append a context pointer to the map's Decisions-so-far.

---

## Bitbucket

Bitbucket has no official issues CLI, so use the **REST API v2.0** via `curl`.
Bitbucket Cloud's native issue tracker must be **enabled** per repo
(Repository settings → Issue tracker). Authenticate with an **API token** (or
app password) in an env var — never hard-code it.

```sh
# Set once per shell (do not commit these):
export BB_AUTH="your-username:your-api-token"     # or app password
export BB_REPO="workspace/repo-slug"              # e.g. bitcot/magvation-poc
BB="https://api.bitbucket.org/2.0/repositories/$BB_REPO"
```

### Conventions

- **Create an issue**: `curl -s -u "$BB_AUTH" -X POST "$BB/issues" -H 'Content-Type: application/json' -d '{"title":"...","content":{"raw":"..."},"kind":"task","priority":"major"}'`
- **Read an issue**: `curl -s -u "$BB_AUTH" "$BB/issues/<id>"` and comments via `"$BB/issues/<id>/comments"`.
- **List open issues**: `curl -s -u "$BB_AUTH" "$BB/issues?q=state=\"new\"+OR+state=\"open\""`
- **Comment**: `curl -s -u "$BB_AUTH" -X POST "$BB/issues/<id>/comments" -H 'Content-Type: application/json' -d '{"content":{"raw":"..."}}'`
- **Change state**: `curl -s -u "$BB_AUTH" -X PUT "$BB/issues/<id>" -H 'Content-Type: application/json' -d '{"state":"resolved"}'` (states: `new`, `open`, `resolved`, `closed`, `on hold`, `invalid`, `duplicate`, `wontfix`).

> Bitbucket issues have **no free-form labels** — they use `kind`
> (`bug`/`enhancement`/`proposal`/`task`), `priority`, `component`, `milestone`,
> and `version`. Where the GitHub flow below asks for a label, encode it as a
> **title prefix** (e.g. `[wayfinder:map]`) or a `component` instead.

**PRs as a request surface: no.** _(If `yes`, use `"$BB/pullrequests"` — `GET` to list/read, `POST .../comments` to comment, `POST .../decline` to close.)_

### When a skill says "publish to the issue tracker"
`POST` a new Bitbucket issue (see Create above).

### When a skill says "fetch the relevant ticket"
`GET "$BB/issues/<id>"` plus its `/comments`.

### Wayfinding operations (used by `/wayfinder`)
Bitbucket has no sub-issues, so use **body-text conventions** instead of native links/labels.

- **Map**: one issue with title prefix `[wayfinder:map]`, holding the Notes / Decisions-so-far / Fog body.
- **Child ticket**: a normal issue with `Part of #<map-id>` as the first body line and a `[wayfinder:<type>]` title prefix (`research`/`prototype`/`grilling`/`task`). Mark claimed by appending ` [claimed]` to the title.
- **Blocking**: a `Blocked by: #<n>, #<n>` line at the top of the child body. Unblocked when every listed issue is `resolved`/`closed`.
- **Frontier query**: list open issues whose body contains `Part of #<map-id>`, drop any with an unresolved `Blocked by` or a `[claimed]` title; first in creation order wins.
- **Claim**: `PUT` the issue title to add ` [claimed]` — the session's first write.
- **Resolve**: `POST` a comment with the answer, `PUT` state to `resolved`, then append a context pointer to the map's Decisions-so-far.
