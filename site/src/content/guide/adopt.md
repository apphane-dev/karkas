---
description: For maintainers adding skills to an existing app.
title: Use an existing repository
order: 4
part: shape
summary: Keep your stack, package manager, specs and task format. Install the skills you need and point them at your project.
---

## Record a baseline

Open a clean worktree. Run the existing task reader and project checks. Save the output. Locate the contribution guide, test accounts, development servers and CI jobs. Check whether setup needs generated code or sample data.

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

Add an entry per [skill](/skills/) you want. For a team with its own planning process, try `manage-backlog`, `design-change`, `deliver-task` and `review-change`. Use the same name in the table and the path.

```sh
mise install
mise skills sync
```

mise links each skill to a path on your machine. Add `.agents/skills/` and `.claude/skills/` to `.gitignore`, or only the links and `.mise-skills.json` if you keep your own skills there. Run both commands again in every new clone and worktree. The setup page explains [the 24-hour wait and a `403` error](/docs/setup/#install-the-skills).

Check the installed files against the pinned source. Commit `.gitignore`, `mise.toml` and `mise.lock`. Keep local paths and credentials out of Git.

## Map your commands

Write [project rules](/docs/rules/) that name the actual task reader and verification steps. For example, an app that uses `work/` can keep its own reader and link to `work/README.md`.

If you have no task format, [onboard-project](/skills/onboard-project/) adds ours, together with the command `mise run backlog`. It works in a repository without Node too.

Run the reader again. Compare the output with the baseline. Ask “What can start now?” Check the recommendation and the working tree. Try a read-only review before you request delivery.

## Update or replace a skill

Run `mise skills upgrade`, then `mise skills sync`. Review the lockfile diff and try an affected [eval](/docs/evals/). An upgrade leaves your `AGENTS.md` and `KARKAS.md` as they are, and their rules win over the new defaults. For example, if `KARKAS.md` allows a review loop only on request, the agent keeps to that. For a local replacement, declare the skill by name with `source = "path:skills/deliver-task"` under `[skills.deliver-task]`. Edit the source file in the project. Let mise manage the installed links.
