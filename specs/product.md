---
type: Reference
description: For contributors checking the scope or terminology of a Karkas change.
---

# Karkas

Karkas gives a project what coding agents need to build and maintain an app: process skills,
project rules, specs, a backlog and checks.

## Who it is for

A person who builds an app with coding agents and wants to steer the result without reading every
line. They paste a few settings into `mise.toml` to install the skills and ask an agent to do the
setup. They start in one of two places:

- **A repository with an app.** They keep the stack, commands and task format, install the skills they
  want and tell the setup agent where their rules differ.
- **An empty repository.** The owner can ask for a stack recommendation based on the brief.
  The agent must wait for the owner's choice before building the smallest app that runs.

In both cases, [onboard-project](../skills/onboard-project/SKILL.md) tells the agent to add
missing rules, a specs guide, a backlog format and scripts. It forbids replacing existing files.

They work in T3 Code. It shows many threads side by side, gives each task a worktree and lets one
vendor's model ask another's for a review. Karkas may depend on these features and on what T3 Code
records about a thread. In another harness the skills are plain files that an agent can read. We do
not promise that every step works there.

## What it consists of

| Part | Owner | How it reaches a project |
| --- | --- | --- |
| Process skills in `skills/` | Karkas | mise installs them from Git or links them from the installed `create-karkas` package. Review upgrades in the corresponding lockfile. |
| `AGENTS.md`, `specs/`, checks, `t3.json` | The project | `onboard-project` tells the agent which missing files to copy from the [templates and scripts](../skills/onboard-project/references/project). The project owns its copy, and an upgrade of the skills does not change it. |
| [Stack](../docs/stack.md) and [Reatom](../docs/reatom.md) opinions | Karkas | Technical references linked from the guide |
| Guide and skill pages on the site | Karkas | In English and Russian |

## Rules

- A request is enough to start work. It needs no spec and no backlog entry.
  The agent must update the spec with the change so it records decisions the team has made.
  Before implementation, a detailed spec can make guesses look like decisions.
- A request to build a change is a request to finish it. The agent must take it through checks, an independent
  review and, when the project permits, the pull request and CI. It must report any blockers.
- When a pull request opens and on each push, CI must build each affected product and update
  a link or command on the PR for that revision. This must work even when a person opens the PR
  without an agent. The agent must verify the result and explain what to try. If the project
  cannot automate the build or the PR update, the agent must record the constraint and what would
  unblock it in the project's backlog.
- A project's `AGENTS.md` takes precedence over a skill.
- The [default project rules](../skills/onboard-project/references/project/AGENTS.md#independent-changes)
  favour separate files for independent changes. This applies to every index and registry.
  If a project has its own agent instructions, `onboard-project` tells the agent to propose any missing part of the rule.
- The user decides whether to merge, publish or delete data.
- Projects that install skills from Git get changes on a fresh install without a lockfile or an upgrade.
  By default, mise waits a day before it accepts a commit. A project can
  [override that](../site/src/content/guide/setup.md#install-the-skills).
  Projects that use npm get the skills in the [version of `create-karkas` they install](../docs/workflow.md#publish-a-change-to-the-skills).
- We recommend defaults where experience guides a choice. The project chooses its models,
  component library and [data source](../docs/stack.md#choose-a-data-source).

## Principles and goals

A project owner can confirm a principle that settles a recurring trade-off or set
a measurable goal for the product or one part. The project keeps both in its
[product spec](../skills/onboard-project/references/project/specs/README.md#principles-and-goals).
A request can start without them. The agent can propose a principle from earlier
choices. Only the owner can make it a project rule.

In Karkas, the agent should ask once when an open choice changes the outcome.
The agent should skip the question if the owner has decided or the result is the same either way.
Repeating the necessary context makes the question longer, but the owner can
decide without opening the chat. In the [sharing trial](../evals/groups/self-contained-question.mjs),
the question should explain who can open the plan and how updates reach them.
[Trial evidence](https://github.com/apphane-dev/karkas/pull/100/artifacts/1).

## Glossary

<!-- glossary -->

| Term | Meaning | ru | Avoid |
| --- | --- | --- | --- |
| Skill | Instructions for one kind of work and when to use them | Навык | |
| Harness | The program where a person runs and answers agents | Среда для агентов | runner |
| Request | What a person asks an agent to do. It starts the work | Запрос | ticket |
| Brief | The description of a new app in the user's own words | Задание | |
| Spec | A record of what was agreed about an app | Спецификация | |
| Principle | A trade-off the owner has agreed to apply in similar situations | Принцип | |
| Goal | A measurable outcome for the product or one of its parts | Цель | |
| Backlog | Work that was put off, with declined ideas whose reason still matters | Бэклог | queue, roadmap |
| Entry | One file in the backlog | Запись | ticket, issue |
| Preview | A build the user can try before merge through a link or command | Предпросмотр | |
| Evidence | What shows that a change was tested: results, screenshots, recordings and gaps | Подтверждения | proof |

## Not included

- **Running agents.** Karkas has no agent runner, scheduler or orchestrator. The harness does that.
- **Spec-driven development.** Nothing is generated from a spec, and a spec cannot block a change.
- **A component library or a design system.**
- **A demo app.** Demo apps belong in their own repositories.
- **Application templates.** Owners can ask an agent to set up the app until a demo app
  [proves a template](backlog/command-creates-an-app-from-a-template.md).

## Project initializer

A person runs the initializer in an empty directory or supplies a destination path.
The initializer creates missing directories and refuses a nonempty destination, including
one with only hidden files. It writes the agent rules, spec map, backlog guide, ignore rules,
package manifest and mise configuration. It names the files to review and prints the command to run if the owner trusts the setup.

Karkas and the projects it creates use the same [template](../skills/onboard-project/references/project/.config/mise/AGENTS.md.tera).
Each active `agents-<name>.toml` fragment selects one Markdown source. Its comment in
`AGENTS.md` covers every heading up to the next source comment or the end of the file.
The project owns the sources. The default project module stores decisions in
`.config/agents/project.md`. If that module is off, the setup agent must use an agreed
active source or ask the owner where to record decisions. From the project root,
`mise dot apply "$PWD/AGENTS.md"` rebuilds the file with only the active modules.
The setup agent should commit the result with its sources so agents can read it before setup.

The project has one development dependency for the commands and process skills.
A release pins the exact registry version. A preview pins the commit URL. A local build
uses its own archive. A release pull request groups changes to the package, including its skills.
CI [stages the archive](../docs/tooling.md#release-create-karkas) from `main`.
A maintainer approves it in npm to publish it.
Before `mise run` or `mise exec`, mise runs Nub when dependencies change and syncs the skill links.
`mise run backlog` lists tasks.
`mise run check:specs` checks the documents and the backlog.
In a Git repository, `mise run linked-docs <base>` lists references to changed files.
The project owns the task
definitions. The person chooses an application stack with `onboard-project`.
