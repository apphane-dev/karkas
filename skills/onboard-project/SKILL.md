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

For an empty repository, recommend a stack from the brief or the request and wait for the
user's choice. [Our options](https://github.com/apphane-dev/karkas/blob/main/docs/stack.md) are Astro
for static pages, a Reatom app for browser state, and server rendering for request-specific HTML.
Then create the smallest app that runs: one page and one browser test of what a person sees there.
Ignore `.var/` in the first commit, and point the build, test results, reports and caches there as
"Generated files" in our `AGENTS.md` says.
Define the tasks `prepare`, `dev`, `test:run`, `validate` and `ci` for it. Use the package manager
that the user names, or Nub as in our `mise.toml`. Record the choices and their reasons in the
project README. Keep development credentials out of Git.

For a Reatom project, offer the skills `reatom`, `reatom-async` and `reatom-review` from
`github:reatom/reatom`, at the ref of the installed major version. Point agents to
[Reatom Reusables](https://reatom.github.io/reusables/) before they write a helper. Check how the project manages editable source, with jsrepo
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
- Ask once whether agents may push their own branches, open and update pull requests and publish
  evidence there. Write the answer under "How a change lands" in `AGENTS.md`. With permission, an
  agent stays with its pull request until CI finishes. Without it, the agent stops at a reviewed
  local branch. Say that review repeats until approval, up to three rounds in a row, and that each
  round is at least one more model run.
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
- Ask three separate questions about what else agents publish with a pull request. Say who can read the
  repository, and that older versions can stay visible after an update.
  - **Original prompt.** Recommend yes. A reviewer can compare the result with the person's own words
    and not with an agent's summary. Say that it includes each later message that changes the task.
  - **Transcript.** Recommend no. Long tool output makes secrets easy to miss. If the user wants one,
    recommend "messages only", which leaves out tool calls and reasoning. The other mode is "in full".
    Say that both can contain the prompt too, but do not replace it. If an agent wrote the brief, the
    person's words can be in another thread.
  - **Journal snapshot.** Recommend no unless the project wants to share the origin, the human merge
    decision and standing merge permission. A yes includes a summary in the description. Record
    "Journal snapshot: publish" or "Journal snapshot: do not publish".

  For each text the project wants to publish, ask whether a person must approve it before upload.
  Recommend approval for a public repository. Record each answer as its own line in **Verification**, such as "Original prompt:
  publish", "Transcript: publish messages only, after approval" and "Transcript: do not publish".
  Each item needs its own yes. Explain that requiring approval for the prompt also requires approval
  for any transcript, because it can contain the prompt.
- For comments, prose and domain terms, link the project's style guide and glossary from
  **Review** and **Specs**. If it has none, propose short rules and a glossary. Keep the format of
  an existing glossary.
- For an existing project, propose "Generated files" from our `AGENTS.md`. List what its tools write
  elsewhere and what a move would affect, such as CI or deployment. Move present outputs only when
  the user agrees. Without agreement, leave that section out of the files you add.
- For a custom stack, identify the real commands for each step. Point verification at
  the existing checks. Confirm the reader understands the project's task format.

## Add the project files

`references/project/` in this skill holds starting points. Copy the ones that the project lacks to
the same path. A copy belongs to the project, and a skill upgrade does not change it.

| Files | Add them when |
| --- | --- |
| `KARKAS.md` | The project has none |
| `AGENTS.md` | The project has no agent instructions |
| `CLAUDE.md`, which imports `AGENTS.md` | The project has none, and the user's harness reads that name |
| `specs/backlog/README.md`, `.config/scripts/backlog.mts`, task `backlog` | The project has no task format |
| `specs/README.md` | The project has no place for product rules |
| `.config/scripts/specs.mjs` and `glossary.mjs`, task `check:specs` | The project has `specs/README.md`, our backlog format and a `package.json`. The scripts need the development packages `marked` and `github-slugger` |
| `.config/scripts/verify.mjs`, task `verify` | The project has Node and a task `ci` |
| Task `journal` | The project has `deliver-task` and no task named `journal` |
| Task `clean` | The project follows "Generated files", has no task `clean` and keeps nothing in `.var/` that a command cannot make again |
| `t3.json` | The user asks for worktree actions in T3 Code |
| `.oxlintrc.json`, `.oxfmtrc.json` | A new app uses these tools |
| Skills other than `karkas` in `mise.toml` | The user agrees to them. They come from other authors. `modern-web-guidance` also needs its tool, the task `web-guidance` and `.config/mise/modern-web-guidance.patch` |

- Never replace a file that the project has. Add to an existing `AGENTS.md` a link to `KARKAS.md` and
  the rules that the user agreed to.
- `KARKAS.md` links to the sections "Process" and "Writing" of our `AGENTS.md`. In a project with its
  own `AGENTS.md`, link to the project's rules there, or add those sections if the user agrees.
- Merge tasks and settings into the project's mise configuration. Do not copy `mise.toml` over it.
  Then run `mise install` and commit `mise.lock`, or the next clone starts with a changed lockfile.
- Installed files are read-only, and so is a plain copy. Make each copy writable.
- The copied documents name commands, files and skills. Change or remove each mention of one that the
  project does not have. Every task they name must appear in `mise tasks`.
- `backlog` and `journal` supply their own Node. Point the `file` of `journal` at
  `scripts/pr-journal.mjs` in the installed `deliver-task` directory. Check `mise run journal --help`.
  If another task uses that name, keep it and run the journal by path as `deliver-task` describes.
- Add `.agents/skills/` and `.claude/skills/` to `.gitignore`. They hold links to paths on one machine,
  and Git shows them after a first sync in a linked worktree. If the project keeps its own skills
  there, ignore only the links and `.mise-skills.json`.
- Add `.var/` to `.gitignore` in every new app and whenever you install `verify`. Otherwise propose
  it for the work journal of `deliver-task`.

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

Run the trusted project's install, preparation and CI commands. If the project
defines them, use `mise run prepare` and `mise run verify`. Install Chromium if its browser tests
need it. Check the backlog output and links to the owning documents. A new backlog prints
"The backlog is empty."
Compare the original and resulting task lists for an existing app. Report the stack,
commands run, evidence, changes to lockfiles and any unverified integrations.

Start product work only when requested. Use `shape-product` for a new brief and
`deliver-task` for an implementation request.
