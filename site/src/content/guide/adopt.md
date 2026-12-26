---
description: For maintainers adding skills to an existing app.
title: Use an existing repository
order: 4
part: shape
summary: Install the skills you need. The agent adapts them to your stack, package manager, specs and task format.
---

## What the agent checks before setup

When you ask for setup in a clean worktree, the agent saves the task list and check results for comparison. It locates the contribution guide, test accounts, development servers and CI jobs. It checks whether setup needs generated code or sample data.

## Install the skills

Use mise 2026.12.9 or later. Merge these keys into `mise.toml`. Keep your active skill directories and sync settings. For the full set, copy the settings from [the setup page](/docs/setup/).

```toml
[settings]
experimental = true
lockfile = true

[settings.skills]
dirs = [".agents/skills", ".claude/skills"]

[skills.onboard-project]
source = "github:apphane-dev/karkas"
path = "skills/onboard-project"
ref = "main"
```

Add an entry per [skill](/skills/) you want. To deliver single tasks, try `design-change`, `deliver-task` and `review-change`. Use the same name in the table and the path.

```sh
mise install
mise skills sync
```

mise links each skill to a path on your machine. Add `.agents/skills/` and `.claude/skills/` to `.gitignore`, or only the links and `.mise-skills.json` if you keep your own skills there. Run both commands again in every new clone and worktree. The setup page explains [the 24-hour wait and a `403` error](/docs/setup/#install-the-skills).

Check the installed files against the pinned source. Commit `.gitignore`, `mise.toml` and `mise.lock`. Keep local paths and credentials out of Git.

## How the agent connects your commands

Ask the agent to [set up the project](/docs/setup/#ask-for-the-setup). It records the task reader and verification steps in the [project rules](/docs/rules/). For example, an app that uses `work/` can keep its own reader and link to `work/README.md`.

If you have no task format, [onboard-project](/skills/onboard-project/) adds ours, together with the command `mise run backlog`. It works in a repository without Node too.

The agent runs the reader again and compares the lists. Ask “What can start now?” Check the recommendation and the working tree. Try a read-only review before you request delivery.

## Update or replace a skill

Run `mise skills upgrade`, then `mise skills sync`. Review the lockfile diff and try an affected [eval](/docs/evals/). An upgrade leaves your `AGENTS.md` as it is, and its rules win over a skill. For example, if it allows a review loop only on request, the agent keeps to that. For a local replacement, declare the skill by name with `source = "path:skills/deliver-task"` under `[skills.deliver-task]`. The agent edits the project source. mise manages the installed links.
