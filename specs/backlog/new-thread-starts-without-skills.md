---
# For maintainers investigating skill discovery in a fresh worktree.
worth: later
next: decision
added: 2026-12-24
---

# A thread in a new worktree starts without the skills

The links to the skills are not in Git. A thread in a new worktree starts with no Karkas skill until someone runs
**Prepare**, and `t3.json` leaves that to a person, here and in
[the copy for projects](../../skills/onboard-project/references/project/t3.json). The agent has to notice the
gap from `AGENTS.md`. Automatic setup would run project code from a revision that nobody has reviewed, such as
a contributor's branch.

Options: keep it manual, set `runOnWorktreeCreate: true` with `async: false` in this repository only
(recommended, its threads start from our own branches), or do the same in the copy for projects.
