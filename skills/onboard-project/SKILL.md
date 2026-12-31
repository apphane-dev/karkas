---
name: onboard-project
description: Use to set up a new project or adopt Karkas in an existing repository, customize stack and workflow rules, or select optional tools and pull request templates.
---

# Onboard a project

The project's `AGENTS.md` takes precedence over this skill. If a tool, a skill or access is missing, do
what you can without it and say what was missing.

## Inspect the checkout

Read the request, brief, README, agent instructions, package
manifests, mise tasks, CI and contribution guides. Identify the app root, deployment
target, languages, render mode, data sources and existing checks. Inspect the active
package manager and lockfiles. Work in a separate thread and worktree.

For an existing app, keep its stack and build scripts unless the user requests changes.
Install only the requested skills. Use the project's installer and check the resulting
files against the pinned source. Keep custom settings in the project.

For an empty repository or a Reatom app, follow [stack setup](references/stack.md).
Agree on the stack before creating an app.

When asked to set up npm releases, keep the project's release process or recommend
[Changesets and staged publishing](https://github.com/apphane-dev/karkas/blob/main/docs/stack.md#release-npm-packages).
Record who approves publication and when an agent adds a release note. Keep publication with the user.

## Agree on rules

Use the user's explicit choices and existing project rules first. Bundle only unresolved
choices that affect the work. Write each question so the user can decide without reading
the chat. Put the goal, what you found, each option's result and cost, and your recommendation
with its reason in the question text. In a form, answer options name only the choices.
For a setup plan, stop with the proposed changes. For implementation, apply the agreed
choices. Omit optional additions until requested.

- Document custom prerequisites, install, code generation, test data, environment
  variable names, build, preview and cleanup in the README or its linked setup guide.
- For the Karkas template, edit the source named in the last module comment above the rule
  in `AGENTS.md`. Use the active project module for decisions. Keep disabled modules off unless requested.
  Edit handwritten instructions in place.
- Record project boundaries, language, supported platforms, delegation
  and publication permissions, and how to decide compatibility.
- Ask once whether agents may push their own branches, open and update pull requests and publish
  evidence there. Write the answer under "How a change lands". Say that review repeats
  until approval, up to three rounds in a row, and that each round is at least one more model run.
- Link the project's backlog format and reader, spec map, checks and review rules.
  Keep its severity, specialists and review loop triggers.
- If the project has its own backlog guide, check that it says when an agent adds an entry and when it
  only proposes one. If it does not, propose [Adding an entry](references/project/specs/backlog/README.md#adding-an-entry).
- For comments, prose and domain terms, link the project's style guide and glossary. If it has none,
  propose short rules and a glossary. Keep the format of an existing glossary.
- Check the project's existing agent instructions, including `AGENTS.md` and `CLAUDE.md`.
  Read [Independent changes](references/project/AGENTS.md#independent-changes). Check whether
  the project's rules let agents add unrelated items in separate files across all indexes
  and registries. Propose the missing guidance, even if a rule covers one file type.
- For an existing project, propose [Generated files](references/project/AGENTS.md#generated-files).
  List what its tools write elsewhere and what a move would affect, such as CI or deployment.
  Move present outputs and add the section only when the user agrees.
- For a custom stack, identify the real commands for each step. Point verification at
  the existing checks. Confirm the reader understands the project's task format.

## Set up previews

Check what CI builds and posts when a PR opens and on each push. Reuse working integrations.
Confirm publication, access, cost and cleanup before enabling any new publication.
Permission to push or attach evidence alone does not authorize publishing a build.

Configure CI once for both events. For each affected product, CI must build the PR head
and update one link or command on the PR without an agent or a manual edit. A working
command pasted by the author leaves setup incomplete. Connect the build to the PR.
Show the revision. Link to the changed screen with sample data or generate a package
or CLI command pinned to the commit. Keep writes away from production, isolate
incompatible backend changes and retire temporary resources as agreed.

For the Karkas template, edit "Previews" in the project source (`.config/agents/project.md` by default).
For handwritten instructions, edit "Previews" in `AGENTS.md`. Record how to try each product and check its revision.
If CI cannot build or post the result, add or update a backlog entry for that product. Name the
constraint and what would unblock setup. Test the simplest available local command.
Save the command and what to open under "Previews". Include both in the handoff with a
link to the entry. If local access also fails, say why.

## Add the project files

Use the [file and optional tool checklist](references/installation.md) for the agreed setup.
Copy missing files from `references/project/`. Never overwrite project files. Merge settings,
adapt links to installed skills and verify every named command.
For the Karkas template, run `mise dot apply "$PWD/AGENTS.md"` from the project root after editing
the rules. With a local launcher, use `./bin/mise` in place of `mise`. Check the diff for
the agreed rules, preview steps and any local fallback. Commit the generated file with its sources.

If the user requests a local verification skill, automate each check whose inputs and
rules determine the expected result. Reuse existing tests or add the missing ones. Tell the agent
when to run them and what still needs judgment.

## Verify the setup

Follow the link or run the command that CI put on the PR. Check the revision against
the PR head. Report any step that requires a live PR or additional access.

Run the trusted project's install, preparation and CI commands. For preparation, use
`mise run prepare` if the project has that task and `mise deps` otherwise. Install
Chromium if the project's browser tests need it. Check the backlog output and links to the owning
documents. A new backlog prints "The backlog is empty."
Compare the original and resulting task lists for an existing app. Report the stack,
commands run, evidence, changes to lockfiles and any unverified integrations.

Start product work only when requested, with `deliver-task`.
