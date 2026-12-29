---
description: For teams installing Karkas for the first time.
title: Set up a project
summary: Copy the mise settings and the request for your agent. This page runs nothing and saves nothing.
order: 1
part: start
---

## Install the skills

These steps install skills from the repository. You need Git and [mise](https://mise.jdx.dev/getting-started.html) 2026.12.9 or later. For a new app, start with `git init -b main` in an empty directory.

You can also create a project with npm. The [dependency reference](https://github.com/apphane-dev/karkas/blob/main/docs/dependencies.md) lists what you need in advance, what Karkas and mise supply and which tools individual features need.

Merge the settings above into `mise.toml` in the repository root. Keep any existing skill directories and sync settings. You can also [install individual skills](/docs/adopt/).

Review the checkout. If you trust it, run these commands from the repository root for the first setup.

```sh
mise trust
mise install
mise skills sync
```

The links in `.agents/skills/` and `.claude/skills/` point to paths on your machine. Add those directories to `.gitignore`. If they contain your own skills, ignore only the links and `.mise-skills.json`.

By default, mise waits 24 hours before accepting a new commit. For immediate updates, add `minimum_release_age_excludes = ["github:apphane-dev/karkas"]` under `[settings]`. If you hit the hourly request limit with a `403` from `api.github.com`, set `GITHUB_TOKEN` or wait an hour.

## Ask for the setup

For a new app, you can put a [brief](https://github.com/apphane-dev/karkas/blob/main/docs/briefs/weekly-planner.md) in `specs/brief.md`. Say who will use the app, what they need to do and what to leave out. Remove private data before you commit it.

Commit `.gitignore`, `mise.toml`, `mise.lock` and any brief. A new worktree contains only committed files.

Open the repository in T3 Code. Start a thread in Worktree mode. Review the worktree and repeat the installation commands there for this first setup. Paste the request above with any [project rules](/docs/rules/) and [optional tools](/docs/addons/) you want.

[onboard-project](/skills/onboard-project/) tells the agent to confirm permissions and add missing instructions, specs and backlog files. For a new app, it requires the agent to recommend a [stack](/docs/stack/) and wait for your choice.

## Check the result

Check the agent’s report for the install, preparation and CI commands. Which ran, which failed and which did it skip? Make sure the setup commit includes any changes to the package and mise lockfiles.

- In later worktrees you trust, the default rules tell the agent to run `mise install && mise deps` if `.agents/skills/` is missing.
- Check that the agent kept your files and added the agreed rules. You own the copies. To take a fix after a skill upgrade, ask the agent to compare your files with the installed skill.
- If you already track tasks, look for a comparison of the list before and after setup. For a new backlog, check the output of `mise run backlog`. An empty list prints “The backlog is empty.”
- For a new app, check that Git ignores builds, reports and caches in `.var/`. In an existing app, you decide whether to move them.

For a new product, ask for the first part of the brief that someone can use. See [daily work](/docs/workflow/) for an example.
