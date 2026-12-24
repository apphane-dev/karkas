---
worth: later
next: decision
added: 2026-12-24
---

# Work looks ready too early when the trunk is not called main

In a repository with the trunk `master`, commit the entries `a` and `b` to the trunk. Both have `worth: yes` and
`next: ready`, and `b` has `after: a`. Delete `a` on a branch and run `mise run backlog` there. It lists `b` as ready, although `a` has not landed. With a trunk called
`main`, `b` is blocked. The [reader](../../packages/create-karkas/slices/core/.config/scripts/backlog.ts) looks only
for `origin/main` and `main`, and the skills name main too. Generated projects use `main`, so this affects
repositories that adopt the reader.

Options: read the default branch from `origin/HEAD` first (recommended), add a setting, or document the limit.
