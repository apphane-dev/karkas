---
title: Set up a project
summary: Pick a stack and copy two things, a command for your terminal and a request for your agent. This page runs nothing and saves nothing.
order: 1
part: start
---

## Prepare the project

Use Node 20.12 or later for the initializer, Git with a configured name and email, and mise 2026.12.9 or later. Replace `my-app` with a new directory name. If you include a brief, put `brief.md` in the directory where you run the initializer. Remove private data first.

Review the generated project and its mise configuration. In a checkout you trust, run these commands from the project root.

```sh
mise trust
mise install
mise run prepare
nub exec playwright install chromium
mise run backlog
mise run verify
```

Check the report under `.var/verification/`. Commit the package and mise lockfiles. For an [existing app](/docs/adopt/), run its own install and verification commands.

## Open the project

In T3 Code, import the actions from `t3.json`. Check that new threads use Worktree mode. Start a thread for setup. Review the checkout before running **Prepare**. Use **App** to start the server and open its printed URL. Other agent tools can run the same mise tasks.

Give the [onboarding skill](/skills/onboard-project/) your request. Include any local setup steps, platform requirements or [project rules](/docs/rules/). Check its report before starting product work.

## Start a feature

Say what you want, for example “People should be able to share a note.” The agent starts from that. For a new product with a brief, or to rethink the whole app, begin with “Shape the product from the brief.” Keep each new task in a fresh thread and worktree. See [daily work](/docs/workflow/) for a complete example.
