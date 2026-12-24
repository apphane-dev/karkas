---
# For maintainers reducing what an agent reads to deliver one task.
worth: later
next: decision
added: 2026-12-25
---

# A full delivery loads fewer tokens

An agent that reads `deliver-task` and all its references loads 6679 tokens at `2c053c4`, against 6443 at
`377b500`. In the same range the mean `SKILL.md` fell from 1211.5 to 795.7. Moving procedures into references
saves tokens only for a task that skips them. Reproduce with `mise run context 377b500 2c053c4` and add up the
`deliver-task` rows. [Measure context](../../evals/context.md) explains the estimate.

Options, which can be combined:

- Shorten the rules themselves. Each cut can change what agents do, so it needs an [eval case](../../evals/README.md).
- Move deterministic steps into scripts, so that the agent reads a command and its result.

Decide first whether the saving is worth the trials, and which of the two comes first.
