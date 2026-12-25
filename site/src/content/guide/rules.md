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

## Direct skills with KARKAS.md

Use one section per decision. Link to the document that owns each rule. This example assumes a custom queue and a [local verification skill](/docs/addons/).

```md
# Project workflow

## Backlog

Read [the task format](work/README.md). Run `mise run queue`.
Check for duplicates before recording a finding.

## Specs

Use [the handbook](handbook/index.md) for product rules and scenarios.

## Verification

Follow `verify-app`. Run `mise run check` before submission.
Show that a saved note reopens in a second tab.
Evidence: PR artifacts on `OWNER/REPO`.

## Review

Use [the review rules](AGENTS.md#review) for severity and specialists.
```

The Evidence line names the [place for evidence](/docs/verification/#publish-the-evidence). The onboarding skill finds your platform and records it.

Each skill uses its defaults for omitted decisions. A missing document or verifier leaves that step open. The agent reports the gap and continues independent work. Workflow instructions cannot grant permission to publish, merge, delegate or delete data.
