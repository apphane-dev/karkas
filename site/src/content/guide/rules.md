---
description: For maintainers setting permissions and workflow rules.
title: Set project rules
order: 5
part: shape
summary: Keep setup, engineering rules and agent instructions close to the code they govern.
---

## Document a clean install

In the README, name the required tools, environment variables, code generation, sample data, startup, checks and cleanup. Document how to reset test data safely. Use a secret store for values. Check ignore rules before putting machine settings in `mise.local.toml`.

## Set boundaries in AGENTS.md

State the supported platforms, code boundaries, language, accessibility requirements and review policy. Say when an agent may delegate work. Keep publishing, merging and deleting stored data under explicit user control.

Say whether agents may push their own branches, open and update pull requests and publish evidence there. With permission, the agent stays with its pull request until CI finishes. Without a rule, it stops at a reviewed local branch and asks.

Decide compatibility for each affected contract. For example, an importer might read a single date as a one-day range and write only ranges. State which versions can read and write, how to migrate and how to recover. If no rule settles a choice that affects the implementation, the agent must ask before it makes that change.

## Point the skills at your documents

The rules in `AGENTS.md` take precedence over a skill. Link to the document that owns each rule and write down only the decisions you want to change. This example assumes a custom queue and a [local verification skill](/docs/addons/).

```md
## Process

Deferred work follows [the task format](work/README.md). `mise run queue` lists it.
Check for duplicates before recording a finding.

[The handbook](handbook/index.md) owns product rules and scenarios.

Follow `verify-app`. Run `mise run check` before a review.
Show that a saved note reopens in a second tab.

[The review rules](handbook/review.md) set severity and specialists.
```

Agents publish evidence in [the usual place for your platform](/docs/verification/#publish-the-evidence). For another place, add a line here.

If a tool, a skill or access is missing, the agent does what it can without it and says what was missing. No rule in a skill gives permission to publish, merge, delegate or delete data.
