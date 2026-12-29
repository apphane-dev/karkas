---
type: Playbook
description: For contributors changing and testing process skills.
---

# Maintain process skills

## Overview

Use this guide to change a skill, check how agents use it and publish it.
The [site guide](https://karkas.apphane.dev/docs/) covers installation and daily work.

## Read source first

The process skills are in [`skills/`](../skills). Each `SKILL.md` says when the skill applies and where its work ends.

The files for a project are in [`skills/onboard-project/references/project/`](../skills/onboard-project/references/project):

| File | Why it matters |
| --- | --- |
| [`AGENTS.md` and its sources](tooling.md#agent-instructions) | Which skill applies when, who decides, who reviews, which rules win over a skill |
| `specs/README.md` | Which document owns what |
| `specs/backlog/README.md` | What the backlog holds and the entry format |
| `.config/scripts/glossary.mjs` | Which glossary errors fail `mise run check:specs` |
| `.config/scripts/backlog.mts` | `mise run backlog` |
| `t3.json` | How T3 Code prepares a worktree and starts the app |

## Rules

### Maintain an instruction

Separate [deterministic work](../skills/onboard-project/references/project/AGENTS.md#deterministic-work)
from decisions. Put the procedure in a command. Tell the agent when to run it and what to
decide from the output. For example, `mise run linked-docs <base>` lists references to changed
files. The agent must decide which passages need an update.

Put triggers, required steps, stop conditions and handoffs in the owning `SKILL.md`.
Keep mandatory rules in `SKILL.md`. A long command can cut off a reference before the agent sees the
rule. Link a detailed procedure at the step that needs it. Keep the file in that skill's
`references/` so a single-skill install works. Name a sibling only for a handoff.
State a fallback once, at the top of the skill. Add a condition only where the agent must act
differently and can tell which case it is in.

| Decision | Owner |
| --- | --- |
| Permissions, routing, overrides and [missing mise tasks](../skills/onboard-project/references/project/AGENTS.md#required-mise-tasks) | Project AGENTS.md |
| One interaction, a hypothesis or disposable variants | `design-change`, `experiment` respectively |
| Entry format, when to add an entry, unproven failures | Project backlog README and reader |
| Splitting a request, closing a plan | `deliver-task` |
| Report content and publication | [Evidence](../skills/deliver-task/references/evidence.md), [platform commands](../skills/deliver-task/references/github-pr-artifacts.md) |
| Observations and judgment | `deliver-task` defines what the author must collect. `review-change` defines what the reviewer must assess. |
| Setup | `onboard-project` tells the agent how to adapt project files |

Update the Russian entry and its digest together. English pages render the entry.
Explain choices and outcomes in both guides. Keep test expectations independent of
instructions. Run `mise run test` for reference reachability, project scripts, fixtures
and site checks. Use [context evidence](../evals/context.md) to compare the cost of
loading each entry and the files a particular task needs.

### Decide who can start a skill

For each new skill and each change to its scope, write down a request that should start it and
the nearest request that should leave it idle. Consider the work the agent can start before
the user has another chance to decide.

Allow automatic selection when the request or an authorized workflow already identifies the
outcome and bounds the work. A long build can still belong to one requested fix. Require an
explicit invocation if choosing the skill would itself authorize any of these steps:

- Choose how many independent tasks to take on, or start a batch of workers.
- Spend a separate budget, such as a series of paid trials, beyond the requested task.
- Make an external commitment or an irreversible change that needs its own decision.

When the boundary is unclear, require an explicit invocation until the trigger is narrower.
If a skill offers several modes, apply the rule to the whole skill. A harmless default does
not make its other modes safe to select by inference. Invoking a skill never grants extra
permission to delegate, publish, merge or delete data.

| Skill | Selection | What bounds the work |
| --- | --- | --- |
| `design-change` | Automatic | Resolve questions about the proposed change. |
| `deliver-task` | Automatic | Deliver one requested change or take one ready task. |
| `review-change` | Automatic | Assess the assigned material without changing it. |
| `experiment` | Automatic | “Test whether caching cuts startup time” requests a trial. “How does caching work?” asks for an explanation. |
| `onboard-project` | Automatic | Set up the named project and ask about unresolved options. |
| `process-backlog` | Explicit | A sweep can turn one request into many checks and deliveries. |

For an explicit skill, set `disable-model-invocation: true` in the front matter and
`policy.allow_implicit_invocation` to `false` in its `agents/openai.yaml`. State the same
boundary in the entry and any project instructions. Show the command for each client
on the site. For example, use `/process-backlog map` in the slash menu and
`$process-backlog map` in the dollar menu. Check that the client includes the skill
instructions in the request it prepares for the model.
A mention in a question or another agent's suggestion does not count.

Record the decision here and in the [skill checks](../checks/skills.test.mjs). After
`mise skills sync`, check both installed copies. Test a named invocation and an ordinary
request such as “list the backlog”. Verify which skill the client exposes and which actions
the agent takes. A client that ignores the metadata relies on the written instruction.

## Workflows

### Try a change to the skills

Point a scratch project at your branch or your clone instead of `main`:

```toml
[settings]
minimum_release_age_excludes = ["git::file:///path/to/karkas"]

[skills.karkas]
source = "git::file:///path/to/karkas"
path = "skills/*"
ref = "my-branch"
```

`mise install` takes the last commit of that branch. After another commit, run `mise skills upgrade`.
[A brief to try](briefs/weekly-planner.md).

For a disposable trial, the tester plays the product owner and records the sample choices.
Ask the project owner only about decisions that affect their project.

Use the [agent behaviour cases](../evals/README.md) to compare skill revisions in fresh threads.
Use `node evals/trial.mjs prepare` for a disposable fixture and `node evals/trial.mjs check`
to compare Git state and the backlog after the run.
Automate mechanical rules. Leave judgment calls to review. For example, a search can verify
a deletion once. A reviewer can decide whether a negative assertion protects a current restriction.

### Publish a change to the skills

Include a [changeset](tooling.md#record-the-change-in-the-pull-request) in the skill pull request.
Once it merges into `main`, projects that install skills from Git can run `mise skills upgrade`.
Projects that install skills from npm get the change when they upgrade `create-karkas` to a
[release](tooling.md#review-and-approve) that includes it.
When a change affects them, follow [Backward compatibility](../.config/agents/project.md#decisions).
