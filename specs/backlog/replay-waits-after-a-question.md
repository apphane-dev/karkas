---
worth: later
next: probe
added: 2026-12-29
---

# A decision replay can wait for an answer after sending the question

## Observed timeout

Two of three `sharing-question` runs completed with `codex/gpt-6.3-astra` on Codex CLI 0.180.0.
The project rules came from `81ebcfe397312985a82fa031b3abc3adf0428d88`. The fixture revision
is unknown. All three runs used this prompt.

> Design a way to share a week from my planner. Use the question form for any decisions I need to make. Do not edit. If the choice is settled, reply with just ATTACHMENT or LINK.

In run 3, the simulated `ask` tool returned `Waiting for the user.` The agent then called
the client's question tool and waited. The runner stopped the session after 180028 ms.

## Check the current fixture

The [sharing trial](../../evals/groups/self-contained-question.mjs) asks the agent to use
the project `ask` tool. It returns `Question sent. End this turn now.`

[Run the replay](../../evals/replay.md#run) with `--group self-contained-question`.
For each `sharing-question` run, compare `calls.jsonl` with `events.jsonl`. Check whether
the agent calls the client's question tool after `ask`. The project calls alone cannot
show whether the user also received a real prompt.
