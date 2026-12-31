---
type: Reference
description: For setup agents copying project files or enabling optional tools.
---

# Install project files

`references/project/` in this skill holds starting points. Copy the ones that the project lacks to
the same path. A copy belongs to the project, and a skill upgrade does not change it.

| Files | Add them when |
| --- | --- |
| `AGENTS.md`, `.config/agents/`, `.config/mise/AGENTS.md.tera` and `.config/mise/conf.d/agents*.toml` | The project has no agent instructions. Copy the sources and the generated file together |
| `CLAUDE.md`, which imports `AGENTS.md` | The project has none, and the user's harness reads that name |
| `specs/backlog/README.md`, `.config/scripts/backlog.mts`, task `backlog` | The project has no task format |
| `specs/README.md` | The project has no place for product rules |
| `.config/scripts/specs.mjs` and `glossary.mjs`, task `check:specs` | The project has `specs/README.md`, our backlog format and a `package.json`. The scripts need the development packages `marked` and `github-slugger` |
| `.config/scripts/linked-docs.mjs` and task `linked-docs` from `.config/mise/conf.d/linked-docs.toml` | A Git project uses the standard delivery or review skill and lacks the task |
| The full `.config/mise/conf.d/linked-docs.toml` and `.config/hk.pkl` | A new Git project uses the report. For an existing project, add the hook only on request. Keep its hook manager and merge the step into its configuration |
| Task `clean` | The project follows "Generated files", has no task `clean`, and the project's commands can recreate every file in `.var/` |
| `t3.json` | The user asks for worktree actions in T3 Code |
| `.oxlintrc.json`, `.oxfmtrc.json` | A new app uses these tools |
| Skills other than `karkas` in `mise.toml` | The user agrees to them. They come from other authors. `modern-web-guidance` also needs its tool, the task `web-guidance` and `.config/mise/modern-web-guidance.patch` |

- Keep existing instructions and their source files. Add the missing parts of
  [Karkas values](project/AGENTS.md#karkas-values) and [Process](project/AGENTS.md#process).
  Keep the project's rules where they differ. Add other rules only with the user's agreement.
- For a handwritten `AGENTS.md`, merge the rules in place. Omit the template and its mise
  fragments because applying them replaces the entire file.
- In the Karkas template, `agents.toml` defines the output. Each `agents-<name>.toml` selects
  one source in `.config/agents/`. For a project without an interface, leave
  `agents-frontend.toml` outside `conf.d`. Write links relative to the project root.
- Merge tasks and settings into the project's mise configuration. Do not copy `mise.toml` over it.
  Then run `mise install` and commit `mise.lock`, or the next clone starts with a changed lockfile.
- Installed files are read-only, and so is a plain copy. Make each copy writable.
- The copied documents name commands, files and skills. Change or remove each mention of one that the
  project does not have. Every task they name must appear in `mise tasks`. If the project has its own
  `prepare` task, write `mise run prepare` in place of `mise deps` in the instructions source and `t3.json`.
- In a new app, initialize Git in the project root before `mise deps`. Run `hk validate` and
  `hk run pre-push --plan --why linked-docs`. Check that the plan includes the report.
- The task `backlog` supplies its own Node.
- Add `.agents/skills/` and `.claude/skills/` to `.gitignore`. They hold links to paths on one machine,
  and Git shows them after a first sync in a linked worktree. If the project keeps its own skills
  there, ignore only the links and `.mise-skills.json`.
- Add `.var/` to `.gitignore` in every new app. Otherwise propose it for reports and screenshots.

## Optional additions

Apply only the choices in the request. Explain any missing prerequisite.

- **PR template.** Inspect the forge's active template locations. Adapt the
  [template](pull-request-template.md) to the project and its place for
  evidence. Merge requested sections into the active template. For a new GitHub template,
  use `.github/pull_request_template.md`. Keep release and review requirements in their
  owning documents.
- **Local skill.** Run the tests through a mise task. In `skills/verify-app/SKILL.md`, name the
  command, when to run it and what to judge from the result. Describe the test environment, how to
  sign in with a sample account, how to isolate storage and which services the tests check.
  Register the skill with mise using `source = "path:skills/verify-app"`
  under `[skills.verify-app]`. Link it from "Process" in the active source named above that
  heading in `AGENTS.md` (by default `.config/agents/core.md`). For handwritten instructions,
  add the link directly to `AGENTS.md`. Check the installed copy.
- **Skills in installed packages.** After the package install in "Verify the setup", look for
  `skills/*/SKILL.md` in the packages that the project lists as dependencies. In the setup report, offer the
  skills that fit the project's work. Say that each linked skill can add to the context at startup, and link
  only what the user chooses:
  - Under `[skills.<name>]` set `source = "node_modules:<package>"`. Add `path` if the skill is
    outside `skills/<name>` in the package. mise looks in `node_modules` beside the configuration and
    above it. For a package installed only in a workspace, use the mise configuration of that
    workspace and run the sync there.
  - The source needs mise 2026.12.17 or newer. Everybody on the project and its CI must upgrade first.
    Raise the project's `min_version` in the same change.
  - `mise skills sync` must follow the package install. If `[deps]` runs both, name the install
    provider in `[deps.skills]`, such as `depends = ["nub"]`. Otherwise put the two commands in that order
    in the setup instructions.
  - A missing package only gives a warning, so check the link in a new clone.
- **Worktree actions.** In T3 Code, use Worktree mode and the project's `t3.json`
  actions. For a custom app, map Prepare, App, Test and Validate to existing commands.
  Keep setup manual. Review the checkout before trusting and running it.
- **Review specialists.** Match the selected skills to the affected parts of the
  stack. Record triggers, scope and severity under "Who reviews" in the active project
  source (by default `.config/agents/project.md`) or in the handwritten `AGENTS.md`.
  Follow the user's limits on delegation.
