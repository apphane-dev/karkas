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
  want and point them at the project with a `KARKAS.md`.
- **An empty repository.** The agent recommends a stack from the brief and waits for their choice. Then it
  creates the smallest app that runs.

In both, the agent adds the rules, specs guide, backlog format and scripts that the repository lacks. It never
replaces a file.

They work in a harness that they choose. We design for T3 Code, because it shows many threads side
by side and lets one vendor's model ask another's for a review.

## What it consists of

| Part | Owner | How it reaches a project |
| --- | --- | --- |
| Process skills in `skills/` | Karkas | mise installs and locks them. An upgrade is a reviewable lock change. |
| `AGENTS.md`, `KARKAS.md`, `specs/`, checks, `t3.json` | The project | The skill `onboard-project` carries [starting points and scripts](../skills/onboard-project/references/project) and copies the missing ones. The project owns its copy, and an upgrade of the skills does not change it. |
| [Stack](../docs/stack.md) and [Reatom](../docs/reatom.md) opinions | Karkas | As documents and in the guide |
| Guide and skill pages on the site | Karkas | In English and Russian |

## Rules

- A request is enough to start work. It needs no spec and no backlog entry.
  [Why](../docs/workflow.md#this-is-not-spec-driven-development).
- A request to build a change is a request to finish it. The agent takes it through checks, an independent
  review and, when the project permits, the pull request and CI. It reports what prevents that.
- A project's own rules take precedence over the skill defaults.
- The user decides whether to merge, publish or delete data.
- A project gets a change to the skills when it installs without a lockfile or upgrades. By the default of mise, the
  change must be a day old. A project can [override that](../docs/workflow.md#add-the-skills-to-a-repository).
- An opinion can change when practice shows a better one. Its reason is in
  [the workflow](../docs/workflow.md#defaults).

## Glossary

<!-- glossary -->

| Term | Meaning | ru | Avoid |
| --- | --- | --- | --- |
| Skill | Instructions for one kind of work that an agent loads when a request matches | Навык | |
| Harness | The program where a person runs and answers agents | Среда для агентов | runner |
| Request | What a person asks an agent to do. It starts the work | Запрос | ticket |
| Original prompt | The person's own words that started the work, with their later messages that changed the task | Исходный запрос | |
| Work journal | The private file in a worktree where an agent notes the request, its changes, who started the work and the merge decision | Журнал работы | |
| Transcript | The record of a thread, either its messages only or in full, with tool calls and reasoning | Транскрипт | |
| Brief | The description of a new app in the user's own words | Задание | |
| Spec | A record of what was agreed about an app | Спецификация | |
| Backlog | Work that was put off, with declined ideas whose reason still matters | Бэклог | queue, roadmap |
| Entry | One file in the backlog | Запись | ticket, issue |
| Evidence | What shows that a change was tested: results, screenshots, recordings and gaps | Подтверждения | proof |

## Not included

- **Running agents.** Karkas has no agent runner, scheduler or orchestrator. The harness does that.
- **Spec-driven development.** Nothing is generated from a spec, and a spec cannot block a change.
- **A component library or a design system.**
- **A demo app.** Demo apps belong in their own repositories.
- **A command that creates a project, and app templates.** An agent does the setup until a demo app
  [proves a template](backlog/command-creates-an-app-from-a-template.md).
