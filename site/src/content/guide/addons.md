---
description: For project owners selecting optional integrations.
title: Choose optional tools
order: 7
part: shape
summary: Add only the steps your team will use. Ask the onboarding skill to integrate them with the current contribution process.
---

## Worktree actions

Import the actions in T3 Code. Review each checkout before you run **Prepare**. The agent connects the actions in [`t3.json`](https://github.com/apphane-dev/karkas/blob/main/skills/onboard-project/references/project/t3.json) to your commands. Tell it if your project uses other names for `dev`, `test:run` or `validate`. For preparation steps such as generating types, the agent can use `[deps]` in mise.

The agent assigns each worktree a starting port so two servers can run at once. Open the URL the server prints. For tests with independent accounts, the agent uses separate browser profiles.

## Local verification skill

In `skills/verify-app/SKILL.md` the agent describes the test environment, sample sign-in, steps, expected results and cleanup. For a notes app, the skill tells the tester to save a note in one tab and open it in another. It names the values that must match.

```toml
[skills.verify-app]
source = "path:skills/verify-app"
```

The agent runs `mise install` and `mise skills sync`, checks the installed copy and links to the skill from `AGENTS.md`.

## Decide who starts a skill

An agent can select a skill when the request already sets the goal and scope. For example, a request to fix one defect can start `deliver-task`. Require a named command if the skill can pick up a batch of independent tasks, spend a separate budget or start an action that needs its own authorization. This rule applies to every mode of the skill.

“List the backlog” asks for the list. To group entries by user goal, start [process-backlog](/skills/process-backlog/) from the skill menu. Enter `/process-backlog map` if the menu opens with `/`, or `$process-backlog map` if it opens with `$`. The project's permissions still apply.

## Skills from npm packages

Some npm packages ship skills for agents. mise can link one from `node_modules`, so the skill matches the installed version of the package. Ask the onboarding skill which of your packages have one. Choose only what your work needs, because each linked skill can add to the context at the start of a thread.

```toml
[skills.fallow]
source = "node_modules:fallow"
```

This option requires mise 2026.12.17 or later for everyone on the project and in CI. In each new clone or worktree, run `mise skills sync` after installing the packages.

## Specialist reviews

Choose specialists according to risk. A public summary may need a privacy review. A dialog needs keyboard and focus checks. The agent records the scope, severity and triggers for review and follow-up in `AGENTS.md`. It checks permission before involving another agent.

## Contribution process

The agent adds the sections you need to the active PR template. For a new template it uses the path your platform reads, such as `.github/pull_request_template.md`. Release policy stays in the contribution guide. The Evidence section links to the report or contains it, depending on [your platform](/docs/verification/#where-the-agent-publishes-evidence).
