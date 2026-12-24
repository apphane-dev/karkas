---
# For evaluators running several trials on one machine.
worth: later
next: decision
added: 2026-12-25
---

# Trials that run at the same time change each other's work

Start several trials of one request on one machine. On 2026-12-25 two of six agents wrote different scripts to
`/tmp/edit.py` in the same second. One ran the other's script in its own checkout and then read part of that
solution, so its run no longer counts as blind. A third agent stopped its slow script with a `pkill` pattern that also
matches scripts in the other worktrees. The [setup](../../evals/README.md#set-up-a-comparison) separates clones, worktrees and browser
profiles. It says nothing about temporary files, ports or processes.

Options:

- Run each trial in a container with its own `/tmp`, processes and ports (recommended). It also hides the
  other solutions and the scoring notes. The harness must be able to start an agent there.
- Run trials one after another. This needs no tools, takes longer and leaves files from earlier runs readable.
- Give each trial its own `TMPDIR`. This does not stop an agent that writes to `/tmp` by name.
