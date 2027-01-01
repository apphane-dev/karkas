---
description: For project owners selecting optional integrations.
title: Choose optional tools
order: 7
part: shape
summary: Add only the steps your team will use. Ask the agent to fit them into your contribution process.
---

## Worktree actions

Import the actions in T3 Code. Review each checkout before you run **Prepare**. Ask the agent to connect the actions in [`t3.json`](https://github.com/apphane-dev/karkas/blob/main/skills/onboard-project/references/project/t3.json) to your commands. Tell it if your project uses other names for `dev`, `test:run` or `validate`. For preparation steps such as generating types, the agent can use `[deps]` in mise.

Ask for a different starting port in each worktree so two servers can run at once. Open the URL the server prints. Tests with independent accounts need separate browser profiles.

## Local verification skill

This example is for a notes app. Replace the steps in the request with the steps for a task in your app.

“Create a `verify-app` skill. Use a browser test to save a note in one tab, open it in another and compare the title and text. Use a test account and isolated storage.”

The agent should reuse a test or add one. Look in `skills/verify-app/SKILL.md` for when to run the test, which mise command to use and what the agent still needs to judge. For example, can someone tell which version of the note they opened? Check that the agent registered the skill with mise and linked it from `AGENTS.md`.

## Decide who starts a skill

An agent can select a skill when the request already sets the goal and scope. For example, a request to fix one defect can start `deliver-task`. Require a named command if the skill can pick up a batch of independent tasks, spend a separate budget or start an action that needs its own authorization. This rule applies to every mode of the skill.

“List the backlog” asks for the list. To group entries by user goal, start [process-backlog](/skills/process-backlog/) from the skill menu. Enter `/process-backlog map` if the menu opens with `/`, or `$process-backlog map` if it opens with `$`. The project's permissions still apply.

## Skills from npm packages

Some npm packages ship skills for agents. mise can link one from `node_modules`, so the skill matches the installed version of the package. Choose only what your work needs, because each linked skill can add to the context at the start of a thread.

“List the skills in the installed packages. Give an example task from this project for each one. Wait for my choice.”

This option requires mise 2026.12.17 or later for everyone on the project and in CI. Ask the agent to configure mise to run `mise skills sync` after package installation or document that order in the setup instructions. Ask for the results of checking the links in a fresh clone.

## Specialist reviews

Choose specialists according to risk. A public summary may need a privacy review. A dialog needs keyboard and focus checks. Ask the agent to record which changes need a specialist, what to review, how to rate findings and when to repeat the review.

If mise generates `AGENTS.md`, ask the agent to save the review rules in the [agreed active source](/docs/rules/). The agent should move any custom rules found only in `AGENTS.md` to that source, then rebuild the file. For handwritten instructions, it should edit the file in place. Check those rules in `AGENTS.md`. Delegation requires permission.

## Publish an npm package

If you already publish to npm, ask the agent to keep your release process and CI permissions. For a first release, we recommend [Changesets](https://github.com/apphane-dev/karkas/blob/main/docs/stack.md#release-npm-packages) and [staged publishing](https://docs.npmjs.com/staged-publishing/).

If you choose this process, ask the agent to set up Changesets with [onboard-project](/skills/onboard-project/). Give CI permission only to stage packages for your approval.

In each pull request that affects the package, look for a note about the effect on users. Changesets collects these notes in a release pull request. Check the version and upgrade instructions before you merge it.

In this workflow, CI should test the package after the merge and send it to npm for review. Check the version and source in npm. Approve with two-factor authentication to publish.

## Contribution process

Ask the agent to add the sections you need to the active PR template. A new template belongs at the path your platform reads, such as `.github/pull_request_template.md`. Release policy stays in the contribution guide. The Evidence section should link to the report or contain it, depending on [your platform](/docs/verification/#where-the-agent-publishes-evidence).
