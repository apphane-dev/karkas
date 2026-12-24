---
title: Set up a project
summary: Copy two things, settings for mise and a request for your agent. This page runs nothing and saves nothing.
order: 1
part: start
---

## Install the skills

Use mise 2026.12.9 or later. Start in a repository with an app or in an empty one. For a new app, create the repository with `git init -b main`. Merge the settings into `mise.toml`. Review the checkout. If you trust it, run these commands from its root.

```sh
mise trust
mise install
mise skills sync
```

mise links each skill to a path on your machine. Add `.agents/skills/` and `.claude/skills/` to `.gitignore`. The chapter on an [existing repository](/docs/adopt/) shows how to install single skills and keep your own commands.

mise takes only commits that are at least 24 hours old, which leaves time to find a bad change. To get our changes at once, add `minimum_release_age_excludes = ["github:apphane-dev/karkas"]` under `[settings]`. If the install fails with `403` from `api.github.com`, the hourly limit for anonymous requests from your address is used up. Set `GITHUB_TOKEN` or wait an hour.

## Ask for the setup

For a new app, put a brief in `specs/brief.md` if you have one. Say who the app is for, what they do with it and what to leave out. Remove private data first. The agent recommends a [stack](/docs/stack/) and waits for your choice.

Commit `.gitignore`, `mise.toml`, `mise.lock` and the brief. A new worktree has only committed files.

Open the repository in your agent tool. In T3 Code, check that new threads use Worktree mode, and start a thread. The new worktree does not have the skills yet. Run the three commands above in it, then paste the request.

The request starts the [onboarding skill](/skills/onboard-project/). Include any local setup steps, platform requirements or [project rules](/docs/rules/). Check its report before starting product work.

The agent asks once whether agents may push their branches and open pull requests, and writes your answer in `AGENTS.md`. If you say no, finished work waits for you in a local branch.

The agent adds only what your repository lacks. The files are copies that you own and edit.

| It adds                                             | Unless you already have                          |
| --------------------------------------------------- | ------------------------------------------------ |
| `KARKAS.md` with links to your rules and checks     | That file                                        |
| `AGENTS.md` with rules for agents                   | Agent instructions. Then it adds a link to yours |
| `specs/backlog/` and the command `mise run backlog` | A task format                                    |
| `specs/README.md`, which says what goes where       | A place for product rules                        |

With `deliver-task`, the agent adds `mise run journal` if the name is free. The task supplies Node. Run `mise run journal --help` for examples.

In a new app, builds, reports and caches go to `.var/`, a folder that Git ignores. In an existing one the agent proposes this and moves nothing until you agree. If it adds `mise run verify`, it ignores `.var/` too, because the reports of that command go there.

The agent asks three separate questions about what to keep with each pull request. Without a yes, it does not publish that item.

- **Original prompt.** We recommend yes. A reviewer can compare the result with your own words. It includes each later message in which you change the task.
- **Transcript.** We recommend no. If you want one, choose messages only. It holds what you and the agents wrote, without tool calls and reasoning. A transcript in full has those too, and long tool output makes secrets easy to miss. A transcript can contain your prompt, but it does not replace it. If an agent wrote the brief, your words can be in another thread.
- **Journal snapshot.** We recommend no unless you want to share who started the work, your merge decision and any standing merge permission. A yes includes a summary in the description.

For the prompt and transcript, choose whether you must approve the text first. The agent then shows you the checked text and waits for your answer before each upload. We recommend this for a public repository. If you require approval for the prompt, the agent also asks before uploading a transcript because it can contain the prompt.

Everyone who can read the pull request can read these texts, and older versions can stay visible after an update. The agent checks them for secrets and private data first and [marks what it removes](/skills/deliver-task/#original-prompt-and-transcript). `KARKAS.md` holds your answers, so you can change them later.

To check the result, go to the worktree where the agent worked. Run the command of your own task list, or `mise run backlog` if the agent added ours. A new backlog prints "The backlog is empty."

## Start a feature

Say what you want, for example “People should be able to share a note.” The agent starts from that. For a new product with a brief, or to rethink the whole app, begin with “Shape the product from the brief.” Keep each new task in a fresh thread and worktree. See [daily work](/docs/workflow/) for a complete example.
