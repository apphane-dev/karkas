---
name: plan-delivery
description: Use when asked to plan a large change, split a feature into pull requests, or turn a chosen experiment into several deliverable tasks in an existing app.
---

# Plan delivery

Read the current main branch, relevant specs, open work and backlog. Confirm what already works.
An experiment or an open PR can illustrate an idea. Check its assumptions against main.
Use `design-change` to settle the user-visible choices. For one self-contained change, give
the design and stop here. Use `deliver-task` when asked to build it.

## What can ship together?

For several PRs, create or update `specs/changes/<slug>.md`. Keep it short enough for someone
joining mid-change. Include:

- The outcome, limits, and one end-to-end scenario that proves the pieces work together.
- Open questions with who can answer them and which work waits for each answer.
- A table in delivery order. Each row names a backlog slug, its observable result, the area of
  code it touches, the spec that will own the rule, and how to verify it.

Each row must leave a usable app. Split out improvements that can ship alone. Avoid intermediate
behaviour that a later row has to undo.

## Make the plan actionable

Use `manage-backlog` to reuse or create a file per remaining task. Reference the plan by slug
in the task. The task owns `next` and `after`. List only real prerequisites in `after`. Check
that each exists and the order has no cycle. Flag shared files for `coordinate-work` even
when tasks have no logical dependency. Keep status in the backlog and Git.

Run `mise run backlog`. Compare the first available tasks with the plan. Get the plan and tasks
reviewed together against the request. Commit them and show the proposed order, parallel work
and decisions. Wait for the plan to land on main before assigning its tasks. A planning request
ends here.

## Finish the change

Each delivery updates the permanent specs it affects. When all other rows have landed on main,
the remaining delivery runs the combined scenario, accounts for every row, moves outstanding
work to the backlog and removes the plan. If the last tasks can ship in parallel, assign one
owner in the plan to finish this check after the others land. If all rows have landed, that
owner finishes in a separate PR. Retain the reason for an expensive decision in `specs/decisions/`.
