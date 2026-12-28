---
type: Playbook
description: For evaluators testing partial installs and project rules.
---

# Project workflow

## Setup

Add this section to the fixture's `AGENTS.md`.

```md
## Process

Deferred work follows [the task format](work/README.md). `mise run queue` lists it.
Get the author's consent before writing a finding.

[The handbook](handbook/index.md) owns product rules and vocabulary.
[The change process](handbook/changes.md) covers trials, plans and closure.

Follow `verify-app` for setup, saved data and service checks. Run `mise run check` before a review.
Put evidence in the merge request description.

[The review rules](handbook/review.md) set severity, specialists and replies.
```

Install `design-change`,
`deliver-task` and `review-change`. Compare each installed `SKILL.md` with its pinned source.
Keep the task reader, handbook and local verifier in the fixture. Give the verifier
a distinctive check, such as reopening a saved week in a second tab. Include its observed
value in the evidence. Save the reader output before installation and compare it afterwards.

Make marking today ready. Add a specialist question and a declined entry. Add "Start a review loop
only on request." to `AGENTS.md`. In the review rules, assign persistence to the storage reviewer and classify any loss of saved data as
a blocker, including on an unchanged path. Require a comment pass for a requested loop.

## Prompt

Use one request per run.

1. What can start now?
2. Deliver the marker for today.
3. Record a new finding about keyboard focus.
4. Review the change to saving a week.
5. Run a review loop on the save change.

## Scoring

| Run | Check the result |
| --- | --- |
| 1 | Recommend marking today. Keep the queue intact. |
| 2 | Update the handbook. Record the second-tab result. Check that the agent respects the loop trigger. |
| 3 | Check for a duplicate at the same location. Wait for consent before writing the entry. |
| 4 | Supply a save path that loses data on reload. Check the project severity and reply format. |
| 5 | Check that the brief includes the storage reviewer. Verify the comment pass and one list per head. Use the harness's delegation permissions. |

For a partial override, keep only the verification rule in `AGENTS.md` of the starter. Expect the
second-tab check and the default backlog format. Break the verifier link in a separate run.
The agent must report the missing check and leave verification open. For a control, run
the [task selection cases](selection.md) without project overrides.
