---
description: For project owners selecting optional integrations.
title: Choose optional tools
order: 7
part: shape
summary: Add only the steps your team will use. Ask the agent to fit them into your contribution process.
---

## Worktree actions

Import the actions in T3 Code. Review each checkout before you run **Prepare**. The agent connects the actions in [`t3.json`](https://github.com/apphane-dev/karkas/blob/main/skills/onboard-project/references/project/t3.json) to your commands. Tell it if your project uses other names for `dev`, `test:run` or `validate`. For preparation steps such as generating types, the agent can use `[deps]` in mise.

The agent assigns each worktree a starting port so two servers can run at once. Open the URL the server prints. For tests with independent accounts, the agent uses separate browser profiles.

## Local verification skill

This example is for a notes app. Replace the steps in the request with the steps for a task in your app.

“Create a `verify-app` skill. Use a browser test to save a note in one tab, open it in another and compare the title and text. Use a test account and isolated storage.”

The agent reuses a test or adds one. In `skills/verify-app/SKILL.md`, it records when to run the test, which mise command to use and what still needs judgment. For example, can someone tell which version of the note they opened? The agent registers the skill with mise and links to it from `AGENTS.md`.

## Decide who starts a skill

An agent can select a skill when the request already sets the goal and scope. For example, a request to fix one defect can start `deliver-task`. Require a named command if the skill can pick up a batch of independent tasks, spend a separate budget or start an action that needs its own authorization. This rule applies to every mode of the skill.

“List the backlog” asks for the list. To group entries by user goal, start [process-backlog](/skills/process-backlog/) from the skill menu. Enter `/process-backlog map` if the menu opens with `/`, or `$process-backlog map` if it opens with `$`. The project's permissions still apply.

## Skills from npm packages

Some npm packages ship skills for agents. mise can link one from `node_modules`, so the skill matches the installed version of the package. Choose only what your work needs, because each linked skill can add to the context at the start of a thread.

“List the skills in the installed packages. Give an example task from this project for each one. Wait for my choice.”

This option requires mise 2026.12.17 or later for everyone on the project and in CI. The agent configures mise to run `mise skills sync` after package installation or documents that order in the project setup instructions. It checks the skill links in a fresh clone.

## Specialist reviews

Choose specialists according to risk. A public summary may need a privacy review. A dialog needs keyboard and focus checks. The agent records the scope, severity and triggers for review and follow-up in `AGENTS.md`. It checks permission before involving another agent.

## Publish an npm package

If you already publish to npm, the agent keeps your release process and CI permissions. For a first release, we recommend [Changesets](https://github.com/apphane-dev/karkas/blob/main/docs/stack.md#release-npm-packages) and [staged publishing](https://docs.npmjs.com/staged-publishing/).

If you choose this process, ask the agent to set up Changesets with [onboard-project](/skills/onboard-project/). Give CI permission only to stage packages for your approval.

In each pull request that affects the package, the agent describes what changes for users. Changesets collects these notes in a release pull request. Check the version and upgrade instructions before you merge it.

After the merge, CI tests the package and sends it to npm for review. Check the version and source in npm. Approve with two-factor authentication to publish.

## Contribution process

The agent adds the sections you need to the active PR template. For a new template it uses the path your platform reads, such as `.github/pull_request_template.md`. Release policy stays in the contribution guide. The Evidence section links to the report or contains it, depending on [your platform](/docs/verification/#where-the-agent-publishes-evidence).
