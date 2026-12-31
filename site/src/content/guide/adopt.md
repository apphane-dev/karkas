---
description: For maintainers adding skills to an existing app.
title: Use an existing repository
order: 4
part: shape
summary: Keep your stack, package manager, commands and task format. Choose which skills to install.
---

## Install individual skills

Start with the [setup settings](/docs/setup/). For the full set, leave `[skills.karkas]` as it is. To install only [onboard-project](/skills/onboard-project/), rename that section to `[skills.onboard-project]` and change its `path` to `"skills/onboard-project"`. Keep `source` and `ref`.

For each additional [skill](/skills/), copy that section and change the name in both places. For individual tasks, select `design-change`, `deliver-task` and `review-change`. Return to the [installation steps](/docs/setup/#install-the-skills).

## Keep your commands

Ask the agent to [set up the project](/docs/setup/#ask-for-the-setup). Point it to your contribution guide and task list. If tasks live in `work/`, for example, the agent can keep your reader and link to `work/README.md` from the [project rules](/docs/rules/).

In a Git repository, the delivery skill requires `mise run linked-docs <base>`. The review skill requires this command only when the reviewed range ends at `HEAD`. During setup, the agent should add the [task and script](https://github.com/apphane-dev/karkas/blob/main/docs/tooling.md#linked-documents) if missing. If you skip onboarding, ask the agent to add them when you install either skill. For a custom report, ask the agent to adapt local copies of the skills and evidence rules.

Ask “What can start now?” Check the recommendation against the task list. Try a read-only review before you request a change.

## Update or replace a skill

Run `mise skills upgrade` and `mise skills sync`. Review the lockfile diff and try an affected [eval](/docs/evals/). Your project rules still take precedence.

For a local replacement, set `source = "path:skills/deliver-task"` under `[skills.deliver-task]`. Ask the agent to edit the project source. mise manages the installed links.
