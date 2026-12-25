---
worth: later
next: decision
added: 2026-12-25
---

# Output of a setup step can end up in a journal export

In a project with our [`mise.toml`](../../skills/onboard-project/references/project/mise.toml), edit that file and run
`mise run journal prepare HEAD_SHA none > current.json`. mise first runs the stale `deps.skills`, and the lines that
it prints to stdout come before the JSON in the file. The [documented export](../../skills/deliver-task/references/work-journal.md#commands)
checks only that the file is not empty. Any `[deps]` step with `auto = true` that prints to stdout does the same.

Options:

- Write `mise run --no-deps journal` in the documented exports (recommended, it also covers projects that are already
  set up).
- Redirect the output of each step to stderr in the project's `mise.toml`. This repository does that, but every
  new step needs it too.
