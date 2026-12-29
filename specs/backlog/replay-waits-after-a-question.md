---
worth: later
next: probe
added: 2026-12-29
---

# A decision replay can wait for an answer after sending the question

In the [sharing trial](../../evals/groups/self-contained-question.mjs), one of three
sessions on Codex CLI 0.180.0 sent the simulated question, then called the client's
question tool and waited. The runner stopped it after 180 seconds. That comparison
had one incomplete sample.

The project tool tells the agent to end its turn after asking. Run the
[self-contained-question group](../../evals/replay.md#run) and compare the project calls
with the CLI events. Check whether a session can still reach a second question tool.
A project trace alone cannot show whether the user also received a real prompt.
