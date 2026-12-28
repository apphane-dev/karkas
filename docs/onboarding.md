---
type: Playbook
description: For maintainers configuring project rules and checks during setup.
---

# Set up a project

Installing skills from the repository requires mise 2026.12.9 or newer.
The [dependency guide](dependencies.md) covers both installation paths and the tools each step needs.

## Choose a starting point

**A repository with an app.** Keep its package manager, stack, checks and spec layout.
[Add the skills](workflow.md#add-the-skills-to-a-repository) with mise. Use the actual project
commands.

**An empty repository.** Add the skills in the same way and ask an agent to set up the project. Put a brief in
`specs/brief.md` if you have one. Write it the way you would explain the app to a colleague: who it is for, what
they do with it, how it should feel and what to leave out. [This one](briefs/weekly-planner.md) is a good size.
It becomes part of Git history, so remove private data first.
[Choose a stack](stack.md) yourself or let the agent recommend one.

## Set the rules

Ask the agent to inspect the checkout with [onboard-project](../skills/onboard-project/SKILL.md).
For example, “Set up this project. Keep the current build. Add a PR template and a
verification skill for saving and reopening a document.”

| Project file | Decision |
| --- | --- |
| README | Prerequisites, install, code generation, sample data, environment variable names, local servers and CI |
| AGENTS.md | Code boundaries, languages, writing rules, accessibility, compatibility decisions, delegation, whether agents may push and open pull requests, release authority, task format, owning documents, checks, review severity and specialists |
| mise.toml | Pinned tools, skills, tasks and project dependencies |
| .gitignore | `.var/` for [generated files](../skills/onboard-project/references/project/AGENTS.md#generated-files), and the links to skills |
| t3.json | Worktree mode and actions for setup, development, tests and checks |

Use `mise.local.toml` for machine-specific overrides. Check ignore rules before adding
local files. Keep secrets in the project's secret store.

### Publish evidence

Agents follow the [evidence rules](../skills/deliver-task/references/evidence.md) on every
platform. To publish on GitHub, install the
[PR artifacts extension](https://github.com/github/gh-pr-artifact) and use an account with
write access. Without them, the evidence goes in the pull request description. For another place, say
so in `AGENTS.md`.

## Select optional additions

- If you want a [PR template](../skills/onboard-project/references/pull-request-template.md),
  the agent checks existing templates and adapts the sections to your forge and review process.
- Ask for a local verification skill for real services, authentication or persistent data.
  The agent registers it with mise and links it from `AGENTS.md`. The skill uses sample accounts
  and isolated storage.
- Choose specialist reviews for the parts of the app that need them. A review request alone grants
  no permission to publish or merge.
- By default, review repeats until approval, up to three rounds in a row. Each round is at least one
  model run. For another limit, or a loop only on request, say so in `AGENTS.md`.
- Import the actions in T3 Code and check that new threads use Worktree mode. Review
  the checkout before running Prepare. In another harness, run the same project tasks.

## Verify the setup

Review the checkout before you let the agent run project commands. The agent runs the install,
preparation and CI commands. It checks the backlog and reports changes to lockfiles.
Check the report for failed or skipped checks. Make sure the setup commit includes any changes
to the package and mise lockfiles.

For an existing app, compare the backlog with the original and ask for a read-only review
before you start a change. For a new app, ask for the first part of the brief that someone can use.

The skill `onboard-project` [copies files into the project](../skills/onboard-project/references/installation.md)
that it lacks, and never replaces one. The copies belong to the project. To take a later fix from us, ask an agent to
compare them with the installed skill.

- `mise run backlog` lists the deferred work. It needs no Node in the project, because the task brings its own.
- `mise run check:specs` checks the [spec format](../skills/onboard-project/references/project/specs/README.md)
  and the [backlog rules](../skills/onboard-project/references/project/specs/backlog/README.md). It needs the
  packages `marked` and `github-slugger`, so the skill adds it only to a project with a `package.json`.

The project supplies `dev`, `test:run` and `validate` for its stack. The carried `AGENTS.md`
and `t3.json` call them by these names. The agent defines the tasks the project needs or adapts
the names to existing tasks. In a new app, it puts setup steps such as generated types and Git hooks in
`[deps]`, where `mise deps` runs them.
