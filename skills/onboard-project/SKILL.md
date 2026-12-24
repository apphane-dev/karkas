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

For a new project, use an empty directory. Choose Astro for static pages, a Reatom SPA
for browser state or SSR for request-specific HTML. SPA supports React and native JSX.
SSR uses React. Choose local data, REST with MSW or Convex for SPA or SSR.
Record the choice and the reason in the project README. Keep development credentials out of Git.

For a Reatom project, point agents to [Reatom Reusables](https://reatom.github.io/reusables/)
before they write a helper. Check how the project manages editable source, with jsrepo
or by copying from a pinned revision. Leave installation to the task that needs the code.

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
- In `KARKAS.md`, link the backlog format and reader, spec map, verification procedure
  and review rules. Keep the project's severity, specialist and review loop triggers.
  Use the shared defaults only for omitted decisions.
- In **Verification**, record where pull requests get their evidence. Read `git remote -v`
  and find the platform that hosts the pull requests. If the remotes point to several, ask. Apply
  "Where to publish" in `deliver-task` and write the result as one line. For example, write
  "Evidence: PR artifacts on `OWNER/REPO`", "Evidence: the merge request description, with
  media as attachments" or "Evidence: local files until the project has a remote". For PR
  artifacts, check that `gh pr-artifact --help` works and that the account can write to the
  repository. Report what is missing. Install the extension only with the user's consent.
- For comments, prose and domain terms, link the project's style guide and glossary from
  **Review** and **Specs**. If it has none, propose short rules and a glossary. Keep the format of
  an existing glossary.
- For a custom stack, identify the real commands for each step. Point verification at
  the existing checks. Confirm the reader understands the project's task format.

## Optional additions

Apply only the choices in the request. Explain any missing prerequisite.

- **PR template.** Inspect the forge's active template locations. Adapt the
  template in `references/pull-request-template.md` to the project and its place for
  evidence. Merge requested sections into the active template. For a new GitHub template,
  use `.github/pull_request_template.md`. Keep release and review requirements in their
  owning documents.
- **Local skill.** Put project verification steps in `skills/verify-app/SKILL.md`.
  Include the environments, sign-in with sample data, storage and service checks, and
  expected observations. Register it with mise using `source = "path:skills/verify-app"`
  under `[skills.verify-app]`. Link it from **Verification**. Check the installed copy.
- **Worktree actions.** In T3 Code, use Worktree mode and the project's `t3.json`
  actions. For a custom app, map Prepare, App, Test and Validate to existing commands.
  Keep setup manual. Review the checkout before trusting and running it.
- **Review specialists.** Match the selected skills to the affected parts of the
  stack. Document the triggers, scope and severity rules in **Review**. Follow the
  user's limits on delegation.

## Verify the setup

Run the trusted project's install, preparation and CI commands. With the Karkas
tasks, use `mise install`, `mise run prepare`, `nub exec playwright install chromium` and
`mise run verify`. Check the backlog output and links to the owning documents.
Compare the original and resulting task lists for an existing app. Report the stack,
commands run, evidence, changes to lockfiles and any unverified integrations.

Start product work only when requested. Use `shape-product` for a new brief and
`deliver-task` for an implementation request.
