---
name: onboard-project
description: Use to set up a new project or adopt Karkas in an existing repository, customize stack and workflow rules, or select optional tools and pull request templates.
---

# Onboard a project

## Inspect the checkout

Read the request, brief, README, agent instructions, `KARKAS.md` if present, package
manifests, mise tasks, CI and contribution guides. Identify the app root, deployment
target, languages, render mode, data sources and existing checks. Inspect the active
package manager and lockfiles. Work in a separate thread and worktree by default.

For an existing app, keep its stack and build scripts unless the user requests changes.
Install only the requested skills. Use the project's installer and check the resulting
files against the pinned source. Keep custom settings in the project.

For an empty repository or a Reatom app, follow [stack setup](references/stack.md).
Agree on the stack before creating an app.

## Agree on rules

Use the user's explicit choices and existing project rules first. Bundle only unresolved
choices that affect the work. Give the consequence and a recommendation for each.
For a setup plan, stop with the proposed changes. For implementation, apply the agreed
choices. Omit optional additions until requested.

- Document custom prerequisites, install, code generation, test data, environment
  variable names, build, preview and cleanup in the README or its linked setup guide.
- In `AGENTS.md`, record project boundaries, language, supported platforms, delegation
  and publication permissions. Compatibility needs a project rule or user decision
  when it affects the implementation.
- Ask once whether agents may push their own branches, open and update pull requests and publish
  evidence there. Write the answer under "How a change lands" in `AGENTS.md`. With permission, an
  agent stays with its pull request until CI finishes. Without it, the agent stops at a reviewed
  local branch. Say that review repeats until approval, up to three rounds in a row, and that each
  round is at least one more model run.
- In `KARKAS.md`, link the backlog format and reader, spec map, verification procedure
  and review rules. Keep the project's severity, specialist and review loop triggers.
  Use the shared defaults only for omitted decisions.
- If the project has its own backlog guide, check that it says when an agent adds an entry and when it
  only proposes one. If it does not, propose "Adding an entry" from our `specs/backlog/README.md`.
- In **Verification**, record where pull requests get their evidence. Read `git remote -v`
  and find the platform that hosts the pull requests. If the remotes point to several, ask. Apply
  "Where to publish" in `deliver-task/references/evidence.md` when installed. Otherwise
  record the project's choice or leave the destination open and report the missing skill.
  For PR artifacts, check `gh pr-artifact --help` and write access. Report missing prerequisites.
  Install the extension only with consent.

- For comments, prose and domain terms, link the project's style guide and glossary from
  **Review** and **Specs**. If it has none, propose short rules and a glossary. Keep the format of
  an existing glossary.
- For an existing project, propose "Generated files" from our `AGENTS.md`. List what its tools write
  elsewhere and what a move would affect, such as CI or deployment. Move present outputs only when
  the user agrees. Without agreement, leave that section out of the files you add.
- For a custom stack, identify the real commands for each step. Point verification at
  the existing checks. Confirm the reader understands the project's task format.

## Add the project files

Use the [file and optional tool checklist](references/installation.md) for the agreed setup.
Copy missing files from `references/project/`. Never overwrite project files. Merge settings,
adapt links to installed skills and verify every named command.

## Verify the setup

Run the trusted project's install, preparation and CI commands. For preparation, use
`mise run prepare` if the project has that task and `mise deps` otherwise. Install
Chromium if the project's browser tests need it. Check the backlog output and links to the owning documents. A new backlog prints "The backlog is empty."
Compare the original and resulting task lists for an existing app. Report the stack,
commands run, evidence, changes to lockfiles and any unverified integrations.

In the setup report, mention once that the user can enable the transcript
for pull requests under **Verification** in `KARKAS.md`. Do not ask for a decision. It is off by
default. Keep an existing setting unless the user requests a change.

Start product work only when requested, with `deliver-task`.
