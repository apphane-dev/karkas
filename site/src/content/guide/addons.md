---
description: For project owners selecting optional integrations.
title: Choose optional tools
order: 7
part: shape
summary: Add only the steps your team will use. Ask the onboarding skill to integrate them with the current contribution process.
---

## Worktree actions

T3 Code reads actions from `t3.json`. Map **Prepare**, **App**, **Test** and **Validate** to your tasks and import the actions. Set `defaultThreadEnvMode` to `worktree`. Keep Prepare manual so you can review each checkout first.

Give each worktree its own starting port, so that two servers can run at once. Use the URL that the server prints. Use separate browser profiles when tests need independent accounts.

## Local verification skill

Write `skills/verify-app/SKILL.md`. Describe the test environment, sample sign-in, steps, expected observations and cleanup. For a notes app, save a note in one tab and open it in a second tab. Name the values that must match.

```toml
[skills.verify-app]
source = "path:skills/verify-app"
```

Run `mise install` and `mise skills sync`. Inspect the installed copy. Link the skill from `AGENTS.md`.

## Decide who starts a skill

An agent can select a skill when the request already sets the goal and scope. For example, a request to fix one defect can start `deliver-task`. Require a named command if the skill can pick up a batch of independent tasks, spend a separate budget or start an action that needs its own authorization. Apply this choice to every mode of that skill.

“List the backlog” asks for the list. To group entries by user goal, start [process-backlog](/skills/process-backlog/) from the skill menu. Enter `/process-backlog map` if the menu opens with `/`, or `$process-backlog map` if it opens with `$`. The project's permissions still apply.

## Skills from npm packages

Some npm packages ship skills for agents. mise can link one from `node_modules`, so the skill matches the installed version of the package. Ask the onboarding skill which of your packages have one. Choose only what your work needs, because each linked skill can add to the context at the start of a thread.

```toml
[skills.fallow]
source = "node_modules:fallow"
```

In each new clone or worktree, run `mise skills sync` after you install the packages.

## Specialist reviews

Choose specialists for the areas that carry risk. A change to public summaries may need a privacy review. A dialog needs keyboard and focus checks. Record the trigger, scope, severity and when to follow up in `AGENTS.md`. Check delegation permissions before starting another agent.

## Contribution process

Inspect the active PR template first. Merge the sections your team needs. For a new template, use the location your forge reads, such as `.github/pull_request_template.md`. Keep release policy in the contribution guide. The Evidence section links the report or contains it, depending on [your platform](/docs/verification/#publish-the-evidence).
