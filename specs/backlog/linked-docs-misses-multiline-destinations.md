---
worth: later
next: probe
added: 2026-12-29
---

# The linked-docs report misses link destinations on the next line

Reviewers can miss a passage that needs an update when a Markdown link spans several lines.
Commit `target.md` and a guide with these links. Change only `target.md` in the next commit.

```md
[Inline](target.md)

[Wrapped](
target.md
)

[Reference][example]

[example]:
  target.md
```

All three links open the same file. `mise run linked-docs HEAD~1` lists only the inline link.
The [manual search](../../docs/tooling.md#linked-documents) covers the gap for now.

Try a change to the [report script](../../skills/onboard-project/references/project/.config/scripts/linked-docs.mjs)
that lists the wrapped link and the reference definition with their line numbers.
Check the result on a guide with links to other files too. The reviewer still decides
which passages need edits.
