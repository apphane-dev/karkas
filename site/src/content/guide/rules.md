---
description: For maintainers setting permissions and workflow rules.
title: Set project rules
order: 5
part: shape
summary: You set permissions and requirements. The agent records them alongside the code.
---

## What the README covers

The agent documents tools, environment variables, code generation, sample data, startup, checks, cleanup and safe test data resets. Secret values belong in a secret store. Before using `mise.local.toml` for machine settings, the agent checks that Git ignores it.

## Who sets the rules in AGENTS.md

Tell the agent which platforms, code boundaries, language, accessibility requirements and review policy apply. You decide when agents may delegate. Publishing, merging and deleting stored data need your explicit permission.

Say whether agents may push their own branches, open and update pull requests and publish evidence there. With permission, the agent stays with its pull request until CI finishes. Without a rule, it stops at a reviewed local branch and asks.

Decide compatibility for each affected contract. For example, an importer might read a single date as a one-day range and write only ranges. The agent documents which versions can read and write, how to migrate and how to recover. If no rule settles a choice that affects the implementation, the agent must ask before it makes that change.

## When agents work in parallel

New projects include the "Independent changes" rule. It asks agents to check every index and registry during design and review. Can two agents add unrelated items without editing the same file?

Suppose one agent adds a help page about printing and another adds one about sharing. If the site builds its index from page titles, each agent writes just one page. If you choose the order in which people read the pages, a shared list can record that choice.

A skill upgrade leaves your project rules intact. To adopt this rule, ask the agent to add "Independent changes" from the [`onboard-project`](/skills/onboard-project/) template to your agent instructions.

## Choose who can try a change

You decide which builds the agent may publish, who can open them, how much they may cost and when to remove them. The agent records these choices in `AGENTS.md` and configures continuous integration (CI) once.

When a pull request opens and on each push, CI builds each affected product and updates a link or command on the pull request. You can [try the change](/docs/verification/#try-a-change-before-merge) even when you open the pull request yourself without an agent. If you already use Karkas, ask the agent to check that CI handles both steps.

| Product           | What you get in the pull request                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------ |
| Web app           | A link to the changed page with sample data. The agent isolates the backend if the change requires it. |
| Component library | A link to the changed component in the story that shows the new behaviour.                             |
| Package or CLI    | An install or run command for the exact commit and a sample input.                                     |
| API               | A request you can run against a test endpoint and the expected response.                               |
| Mobile app        | A link to install the test build and steps to reach the changed screen.                                |

If the agent cannot automate a preview, it records the constraint and what would unblock setup in the backlog. You get a link to the entry and a tested local command when possible.

## Where agents look for rules

The rules in `AGENTS.md` take precedence over a skill. The agent links to the source of each rule and records your exceptions. This example assumes a custom queue and a [local verification skill](/docs/addons/).

```md
## Process

Deferred work follows [the task format](work/README.md). `mise run queue` lists it.
Check for duplicates before recording a finding.

[The handbook](handbook/index.md) owns product rules and scenarios.

Follow `verify-app`. Run `mise run check` before a review.
Show that a saved note reopens in a second tab.

[The review rules](handbook/review.md) set severity and specialists.
```

Agents publish evidence in [the usual place for your platform](/docs/verification/#where-the-agent-publishes-evidence). If you choose another location, the agent records it here.

If a tool, a skill or access is missing, the agent does what it can without it and says what was missing. No rule in a skill gives permission to publish, merge, delegate or delete data.
