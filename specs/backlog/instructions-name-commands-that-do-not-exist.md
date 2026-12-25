---
worth: later
next: decision
added: 2026-12-25
---

# Instructions can name a command or a file that does not exist

Write `mise run no-such-task` and a link to a missing file in `AGENTS.md`, then run
[the spec check](../../skills/onboard-project/references/project/.config/scripts/specs.mjs). It passes. The check
validates the links from `specs/` and `KARKAS.md`. It skips the links from `AGENTS.md` and all command names.
`onboard-project` verifies the commands once, at setup. After a task is renamed, every new thread reads the wrong name.

Compare `mise run <task>` in `AGENTS.md`, `KARKAS.md` and `specs/` with `mise tasks`, and check the links in `AGENTS.md`.
A false alarm costs trust, so text that names a task on purpose without having it needs a way through.

Options:

- Fail `check:specs` on both (recommended, both are facts that a script can read).
- Check only the links in `AGENTS.md`. It needs no list of tasks.
- Leave it to review.

Projects own their copy of the script, so only new setups get the check.
