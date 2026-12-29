---
description: For users of the starter exploring the project workflow.
title: The starter became a software factory
date: 2026-12-24T12:00:00Z
tag: architecture
summary: Karkas used to give you a React app with good checks. Now it gives your coding agent what it needs to keep building your own app.
link: /docs/setup/
linkLabel: Set up a project
---

Karkas began as a React starter with a demo app. You ran one command and got Reatom, Storybook tests and a linter that does not let state slip back into React hooks. After that you were on your own.

The checks turned out to be the useful part, because an agent can run them too. But checks only say that something broke. They do not say what the app is for, what you agreed last month or who decides when an old link may stop working. So we added the rest.

## What is new

- **Specs, a backlog and project rules.** They are files in your repository. The skills tell the agent which files to read before a change. [This is not spec-driven development](/docs/specs/#this-is-not-spec-driven-development), and one sentence from you is enough to start.
- **Skills.** They cover a change [from the request to a pull request](/skills/), with a separate review in between.
- **Your own repository.** Paste a few settings and ask your agent for [the setup](/docs/setup/). Ask it to keep your stack and commands. In an empty repository, ask for a [stack recommendation](/docs/stack/).

## What stayed

Karkas does not run agents. You work in the tool you already use, and you decide what to merge.

## If you already have a Karkas project

Nothing in it changes by itself. To add the skills, follow [the steps for an existing repository](/docs/adopt/). You need mise 2026.12.9 or newer. The React starter and its demo app are in the branch [`legacy`](https://github.com/apphane-dev/karkas/tree/legacy).
