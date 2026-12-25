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

Run `mise install` and `mise skills sync`. Inspect the installed copy. Link the skill from **Verification** in `KARKAS.md`.

## Skills from npm packages

Some npm packages ship skills for agents. mise can link one from `node_modules`, so the skill matches the installed version of the package. Ask the onboarding skill which of your packages have one. Choose only what your work needs, because each linked skill can add to the context at the start of a thread.

```toml
[skills.fallow]
source = "node_modules:fallow"
```

This needs mise 2026.12.17 or later. An older version cannot read the project configuration, so everybody on the project and your CI must upgrade first. Then add the skill and raise `min_version` in `mise.toml`. In each new clone or worktree, run `mise skills sync` after you install the packages. This does not work with Yarn Plug'n'Play, which has no `node_modules`.

## Specialist reviews

Choose specialists for the areas that carry risk. A change to public summaries may need a privacy review. A dialog needs keyboard and focus checks. Record the trigger, scope, severity and when to follow up in **Review**. Check delegation permissions before starting another agent.

## Contribution process

Inspect the active PR template first. Merge the sections your team needs. For a new template, use the location your forge reads, such as `.github/pull_request_template.md`. Keep release policy in the contribution guide. The Evidence section links the report or contains it, depending on [your platform](/docs/verification/#publish-the-evidence).
