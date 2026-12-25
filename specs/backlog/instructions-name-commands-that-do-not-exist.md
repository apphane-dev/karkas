---
worth: later
next: decision
added: 2026-12-25
---

# Instructions can name a command that does not exist

Write `mise run no-such-task` in `AGENTS.md`, then run
[the spec check](../../skills/onboard-project/references/project/.config/scripts/specs.mjs). It passes. The check
validates links, not command names. `onboard-project` verifies the commands once, at setup. After a task is
renamed, every new thread reads the wrong name.

Compare `mise run <task>` in `AGENTS.md` and `specs/` with `mise tasks`. A false alarm costs trust, so text that names
a task on purpose without having it needs a way through.

Options:

- Fail `check:specs` on an unknown task (recommended, a script can read it).
- Leave it to review.

Projects own their copy of the script, so only new setups get the check.
