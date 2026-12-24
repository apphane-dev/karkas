---
name: plan-delivery
description: Use when asked to plan a large change, split a feature into pull requests, or deliver a chosen experiment in several parts in an existing app.
---

# Plan delivery

Read the project root's `KARKAS.md` if present. Follow **Specs** for plan format, location
and closure, **Backlog** for dependencies and write consent, **Verification** for acceptance
and **Review** for review requirements. Use the defaults below for unspecified decisions.
Report a missing source and pause the affected step.

Read the current main branch, relevant specs, open work and backlog. Confirm what already works.
An experiment or an open PR can illustrate an idea. Check its assumptions against main.
Use `design-change` to settle the user-visible choices. For one self-contained change, give
the design and stop here. Use `deliver-task` when asked to build it.

## What can ship together?

For several PRs, use the project plan. By default, create or update `specs/changes/<slug>.md`.
Keep it short enough for someone joining mid-change. Include:

- The outcome, limits, and one end-to-end scenario that proves the pieces work together.
- Open questions with who can answer them and which work waits for each answer.
- A table in delivery order. Each row names its observable result, the area of code it touches,
  the spec that will own the rule, and how to verify it. A deferred row also names its backlog slug.

Each row must leave a usable app. Split out improvements that can ship alone. Avoid intermediate
behaviour that a later row has to undo.

## Make the plan actionable

When the user asks to build now, start the first row at once with `deliver-task`. It needs no entry
and does not wait for the plan. Put the plan and the entries for the other rows in its pull request
and review them there. If they landed earlier, an entry that builds on the first row would look ready.

Use `manage-backlog` to reuse or add an entry for each row that nobody builds yet. In the
default format, link the plan by slug and set `next`. Use `after` only for another entry that
must land first. Check that each prerequisite exists and that the order has no cycle. Flag shared files for
`coordinate-work` even when rows have no logical dependency. Keep status out of the plan.

Use the project reader (default `mise run backlog`). Compare the entries with the plan. Show the
proposed order, parallel work and decisions. When the user asked only for a plan, follow the review
policy for the plan and entries together, commit them and stop.

## Finish the change

Each delivery updates the permanent specs it affects. When all other rows have landed on main,
run the combined scenario, account for every row, use `manage-backlog` for outstanding
work and close the plan. By default, remove the plan. If all rows have landed, finish
this check in a separate PR. Record costly decisions in the owning specs
(default `specs/decisions/`).
