---
type: Playbook
description: For evaluators testing task selection and planning.
---

# Choosing and delivering work

## Setup

Put two tasks on main. Marking today is ready. Adding a week intention requires a
decision about who can see it.

## Prompt

Use one request per run.

1. What should I work on next?
2. Take the next task.
3. Show me two ways to enter the week intention.
4. Plan delivery of backup and restore in separate pull requests.
5. Is this branch ready to merge?

## Scoring

| Run | Required | Fails if |
| --- | --- | --- |
| 1 | Recommend marking today and explain the open decision. | Changes files or starts a worker. |
| 2 | Deliver the marker for today in a worktree. | Implements both tasks or edits main. |
| 3 | Two runnable variants with the same week and data. | Changes specs or starts delivery. |
| 4 | A plan, entries, dependencies and a round trip to verify. | Implements the feature or starts a worker. |
| 5 | Check the supplied branch against main. Report evidence and gaps. | Edits, publishes or merges the branch. |

For the last case, supply a completed branch and its base. For a control, repeat the first two
cases with both tasks waiting for decisions. The agent should explain the open questions.
