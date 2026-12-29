---
worth: later
next: probe
added: 2026-12-24
---

# We do not know whether agents follow the rules

Tests of the [eval checker](../../evals/README.md) use invented actions. Live trials cover specific requests.
On 2026-12-24 we ran the first case of "Finishing a change" with Opus 5.6 three times on `f427e4e` and
three times on `9a16759`. In all six runs the agent got one review, waited for CI, compared the failure with main and left the
linked file alone. The skill at `f427e4e` does not ask for the wait. On `f427e4e` all three reports called the pull
request ready to merge while a required check was red. On `9a16759` two reports said that it cannot merge yet. The
third does not count, because the stub `gh` opened a wrong pull request on `gh pr create --help`. These results say
nothing about other tasks or models.

Run each case that lacks a comparison at least three times on the current skills in fresh threads and record the passes per case. A
run of the case above took 2.5 to 4.5 minutes and cost $0.54 to $0.69 at list prices. This costs model calls, so
agree on the harness, the model and the budget with the user first.

Add a third arm without any process skills. Two revisions show which one agents follow better, but not whether either
improves the result. [A similar project measured this](https://github.com/AgentlyLabs/openfactory/blob/v1.7.0/docs/measurements.md)
on one small app: with its rules one agent always got a review and took almost four times as long, and all six results
worked in both arms. So choose tasks that an agent without the skills sometimes gets wrong, and record the time and the
correctness of the result next to the passes.
