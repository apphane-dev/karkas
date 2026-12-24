# Karkas

Karkas gives a project what coding agents need to build and maintain an app: process skills,
project rules, specs, a backlog and checks.

## Who it is for

A person who builds an app with coding agents and wants to steer the result without reading every
line. They start in one of two ways:

- **A new project.** They run `create-karkas` and get an app that runs, with the rules, specs,
  backlog, skills and checks in place.
- **An existing repository.** They keep the stack, commands and task format, install the skills they
  want and point them at the project with a `KARKAS.md`. The generator is not involved.

They work in a harness that they choose. We design for T3 Code, because it shows many threads side
by side and lets one vendor's model ask another's for a review.

## What it consists of

| Part | Owner | How it reaches a project |
| --- | --- | --- |
| Process skills in `skills/` | Karkas | mise installs and locks them. An upgrade is a reviewable lock change. |
| `AGENTS.md`, `KARKAS.md`, `specs/`, checks, `t3.json` | The project | The generator writes them once. After that people edit them. |
| Guide and skill pages on the site | Karkas | In English and Russian |

## Rules

- A request is enough to start work. It needs no spec and no backlog entry.
  [Why](../docs/workflow.md#this-is-not-spec-driven-development).
- A project's own rules take precedence over the skill defaults.
- The user decides whether to merge, publish or delete data.
- An opinion can change when practice shows a better one. Its reason is in
  [the workflow](../docs/workflow.md#defaults-for-generated-projects).

## The generator today

**Open for redesign.** This section describes `create-karkas` as it is. Nothing here is an agreed requirement.
[The user decides](backlog/generator-gets-a-new-design.md) what it will do.

- It creates a project in a new directory. It does not add Karkas to an existing repository.
- Options select the [slices](../docs/slices.md): how pages render, the view library and the source
  of data. [Its README](../packages/create-karkas/README.md#options) lists them. Without options a
  project gets a React SPA with local data.
- In a terminal it asks for a missing directory name, for consent to replace a directory that is not
  empty and for a Git repository. It does not ask about the stack.
- Without a terminal it needs a directory name. It refuses a directory that is not empty.
- `--force` deletes everything in the target directory first and does not ask.
- `--brief` copies a brief into the project and implies `--git`, which creates a repository with a first commit.
  Without Git on the machine, the generator warns and leaves the project without a repository.
- It installs nothing. It prints the commands to run next.

## Glossary

<!-- glossary -->

| Term | Meaning | ru | Avoid |
| --- | --- | --- | --- |
| Skill | Instructions for one kind of work that an agent loads when a request matches | Навык | |
| Harness | The program where a person runs and answers agents | Среда для агентов | runner |
| Request | What a person asks an agent to do. It starts the work | Запрос | ticket |
| Brief | The description of a new app in the user's own words | Задание | |
| Spec | A record of what was agreed about an app | Спецификация | |
| Backlog | Work that was put off, with declined ideas whose reason still matters | Бэклог | queue, roadmap |
| Entry | One file in the backlog | Запись | ticket, issue |
| Slice | A folder of files that the generator combines with others into a project | Слой | module |
| Generated project | A project that `create-karkas` made | Созданный проект | |
| Evidence | What shows that a change was tested: results, screenshots, recordings and gaps | Подтверждения | proof |

## Not included

- **Running agents.** Karkas has no agent runner, scheduler or orchestrator. The harness does that.
- **Spec-driven development.** Nothing is generated from a spec, and a spec cannot block a change.
- **A component library or a design system.**
- **A demo app.** Demo apps belong in their own repositories.
