---
type: Reference
description: For teams checking what they need to install Karkas and run each part of the workflow.
---

# Karkas dependencies

## Overview

You can add Karkas skills to a Git repository or use the npm initializer to create a project
in an empty directory. In either case, mise links the skills so your agent can read them.

You can create the project files and run the checks outside T3 Code.
The [agent workflow](../specs/product.md#who-it-is-for) assumes T3 Code for threads, worktrees
and review. The specs, backlog entries and skills are Markdown files.

## Read source first

| What to check | Source |
| --- | --- |
| Which files and tools the agent adds to an existing project | [Installation checklist](../skills/onboard-project/references/installation.md) and [mise settings](../skills/onboard-project/references/project/mise.toml) |
| What an empty directory gets | [Initializer](../cli/create.mjs) and [generated tasks](../cli/mise.toml) |
| What the agent expects in each checkout | [Project rules](../skills/onboard-project/references/project/AGENTS.md) and [T3 Code actions](../skills/onboard-project/references/project/t3.json) |

## Rules

| Setup path | What you need | What mise does |
| --- | --- | --- |
| [Add skills to a repository](workflow.md#add-the-skills-to-a-repository) | Git, mise 2026.12.9 or later and access to the skill source | Fetches the skills, records their revisions in `mise.lock` and links them. An existing app keeps its package manager. |
| [Create a project with npm](../cli/README.md) | Node.js 24 or later, npm, an empty directory and access to the package registry. The generated project's setup command, `mise run init`, needs mise 2026.12.17 or later. | Installs Node and the Nub package manager, runs `nub install` and links the skills from `node_modules`. Commit `nub.lock`. |

Review the checkout before trusting its configuration. The experimental skills feature in mise
creates links in `.agents/skills/` and `.claude/skills/`. Keep those links out of Git.
Your agent needs to read the project rules and follow the links in at least one of these directories.

In a new clone or worktree that you trust, the agent follows the project's setup instructions.
If `.agents/skills/` is missing, the [default rules](../skills/onboard-project/references/project/AGENTS.md#process)
tell the agent to run `mise install && mise deps` and then read the skill.

The [project rules](../skills/onboard-project/references/project/AGENTS.md#required-mise-tasks)
use mise for tasks. In a project created with npm, `init` is an alias for `validate`.
Before the project has an app, `validate` checks only the specs and backlog.
When the agent [adds an app](../skills/onboard-project/references/stack.md),
it defines `dev`, `test:run`, `validate` and `ci` for the chosen stack.

## Workflows

| Step | What it depends on |
| --- | --- |
| Start a task | The agent works in a separate thread and Git worktree. In T3 Code, you can use the optional [Prepare action](onboarding.md#select-optional-additions) to install tools and link skills. The agent can run the same project commands in another tool. |
| Read the backlog | When the agent copies the backlog script into a project, the [backlog task](../skills/onboard-project/references/project/mise.toml) supplies Node 24 to run it. The script consults Git for missing prerequisites. |
| Check specs | The [checker](../skills/onboard-project/references/project/.config/scripts/specs.mjs) imports `marked` and `github-slugger`. The [npm initializer package](../cli/pack.mjs) includes them as dependencies. A project that copies the checker installs them as development dependencies. |
| Check document references | The [linked-docs task](tooling.md#linked-documents) needs Node, Git and enough history to find the merge base. The bundled pre-push hook uses hk. The task runs without the hook. |
| Review a change | The [reviewer](../skills/onboard-project/references/project/AGENTS.md#process) must be independent. In T3 Code the agent selects a model through `orchestrator_capabilities` and calls `delegate_task`. Elsewhere it needs a subagent with a fresh context. |
| Check a visible change | The agent needs a running app and a browser at phone and laptop widths. [Evidence](../skills/deliver-task/references/evidence.md) requires screenshots and, for motion or several steps, a recording. |
| Deliver a pull request | [Delivery](../skills/deliver-task/SKILL.md#stay-with-the-pull-request) needs push permission, access to the pull request and a CI watcher. Without permission the agent hands over a local branch. [Artifact uploads](onboarding.md#publish-evidence) need `gh pr-artifact` and write access. The report can go in the pull request description. |
| Process a batch of fixes | [Batch processing](../skills/process-backlog/SKILL.md#track-each-fix) needs a persistent log or thread to match handoffs to replies and active runs. A hard token limit needs support from the agent tool. |

For work on Karkas itself, use the [contributor setup](tooling.md#set-up-a-clone). This repository
also uses Vite+, hk, Arbitre and ShellCheck. Site tests use Playwright and Chromium.

## Edge cases

- The initializer leaves Git setup to you. Create a repository and commit the project files
  before starting a worktree.
- The [backlog reader](../skills/onboard-project/references/project/.config/scripts/backlog.mts)
  checks `origin/main`, then `main`. If neither exists, a prerequisite removed from the working
  tree can appear complete even while it remains on the default branch.
- [Local mise](../cli/README.md#local-mise) needs macOS or Linux, Bash and curl. The launcher
  downloads mise on first use and trusts the project directory. Git ignores the launcher and
  its tools, so a new clone needs its own mise installation.
- By default, mise selects [skill revisions](workflow.md#add-the-skills-to-a-repository) at least
  24 hours old. A limit on anonymous requests can also delay installation.
