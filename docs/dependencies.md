---
type: Reference
description: For teams checking what to install before setup, what Karkas supplies and what individual features need.
---

# Karkas dependencies

You can add Karkas skills to a Git repository or create a project in an empty directory with npm.
Both options use mise to link the skills. You can install them and run the Karkas checks
without T3 Code.

## What you need before setup

| Starting point | Prerequisites |
| --- | --- |
| Add skills to a repository | Git, mise 2026.12.9 or later and access to the skill source. An existing app keeps its package manager. |
| [Create a project with npm](../cli/README.md) | Node.js 24 or later, npm, an empty directory and access to the package registry. The initializer writes the files. To run the generated project's setup command, `mise run init`, you also need mise 2026.12.17 or later. |

The first install needs network access to download any missing tools and packages.
On macOS and Linux, the npm initializer offers [`--local-mise`](../cli/README.md#local-mise).
With Bash and curl available, the launcher downloads mise on first use. Git ignores the
launcher and its tools, so each clone needs its own copy or a system installation of mise.

## What Karkas and mise supply

| Setup | What you get |
| --- | --- |
| [Skills from the repository](../skills/onboard-project/references/project/mise.toml) | mise fetches the skills and records their revisions in `mise.lock`. |
| [Project created with npm](../cli/create.mjs) | The initializer copies agent instructions, spec and backlog guides and a mise configuration. During [project setup](../cli/mise.toml), mise installs Node LTS and the Nub package manager by default. Nub installs the [Karkas package](../cli/pack.mjs) with the skills, check scripts and their dependencies. |

The npm initializer runs on the Node installation you already have. The project uses
the Node version that mise manages.

The experimental skills feature in mise creates local links in `.agents/skills/` and
`.claude/skills/`. Each checkout needs its own links. An agent needs to read the project
instructions and follow links in at least one of these directories.

## What individual features need

| Feature | Technical dependency |
| --- | --- |
| [Backlog](../skills/onboard-project/references/project/.config/scripts/backlog.mts) | When the agent copies the backlog script into a project, its mise task supplies Node 24. The script checks missing prerequisites against `origin/main`, then `main` if needed. If neither branch exists, a task can appear ready too soon. |
| [Spec checks](../skills/onboard-project/references/installation.md) | The npm package pulls in `marked` and `github-slugger`. Projects that copy the checker need Node and install these two packages as development dependencies. |
| [Skills from installed packages](../skills/onboard-project/references/installation.md#optional-additions) | Linking skills from `node_modules` requires mise 2026.12.17 or later and the package on disk. |
| [Document references](tooling.md#linked-documents) | The report needs Node, Git and enough history to find the merge base. The [optional pre-push hook](../skills/onboard-project/references/project/.config/mise/conf.d/linked-docs.toml) uses hk, which mise installs. |
| [Agent workspaces](../specs/product.md#who-it-is-for) | The workflow assumes T3 Code threads and Git worktrees. The initializer leaves Git setup to you. The optional [worktree actions](../skills/onboard-project/references/project/t3.json) use T3 Code to run mise tasks. |
| [Independent review](../skills/onboard-project/references/project/AGENTS.md#process) | T3 Code provides `orchestrator_capabilities` and `delegate_task`. Other agent tools need a subagent with a fresh context. |
| [Interface checks](../skills/deliver-task/references/evidence.md) | A running app, a browser with adjustable viewport sizes and tools to capture screenshots and recordings. |
| [Pull request checks](../skills/deliver-task/SKILL.md#stay-with-the-pull-request) | The agent tool needs access to the pull request and a watcher for continuous integration checks. |
| [Pull request artifacts](../skills/deliver-task/references/github-pr-artifacts.md) | The `gh` CLI and its `pr-artifact` extension. Media uploads need an account with write access to the repository. |
| [Batch processing](../skills/process-backlog/SKILL.md#track-each-fix) | A persistent log or thread for tracking fixes. Hard token limits need support from the agent tool. |

The [project rules](../skills/onboard-project/references/project/AGENTS.md#process) and
[delivery skill](../skills/deliver-task/SKILL.md#5-hand-it-over) define which actions the agent may take.

## Developing Karkas itself

The [repository tasks](../.config/mise/conf.d/tasks-quality.toml) use Vite+ for formatting
and linting. The [site](../site/package.json) declares `vite-plus`. You do not need Vite+
to install Karkas in your project. See the [contributor setup](tooling.md#set-up-a-clone)
for the repository tools and browser tests.
