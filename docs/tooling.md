---
type: Reference
description: For contributors installing tools or changing checks and build tasks.
---

# Tooling

Define and run project tasks with mise. The mise configuration is the source of truth for
which tasks exist and what they run. Use `mise tasks --all` to list tasks across the monorepo.

The `scripts` in `package.json` are optional shortcuts for people who prefer `npm run`.
They need not cover every task. For example, `npm run dev` at the root calls
`mise run dev:site`, while `mise run backlog` has no npm shortcut.

## Source map

| File                                      | Responsibility                                                        |
| ----------------------------------------- | --------------------------------------------------------------------- |
| `mise.toml`                               | Monorepo roots                                                        |
| `.config/mise/conf.d/_config.toml`        | Shared tools, environment and the steps of `mise deps`                |
| `.config/mise/conf.d/tasks-*.toml`        | Root orchestration                                                    |
| `site/mise.toml`                          | Astro site tasks                                                      |
| `.config/hk.pkl`                          | hk check/fix and Git-hook orchestration                               |
| `package.json`                            | Nub workspace and npm shortcuts                                       |
| `pnpm-lock.yaml`                          | Workspace lockfile that Nub reads and writes                          |

mise discovers `site` as a namespaced config root. Use names such as `//site:test` to run its tasks
directly. Root tasks such as `build`, `format`, `lint`, `test`, `validate` and `ci` also cover the scripts
outside the site: the shared project scripts, `checks/` and `evals/`.

## Set up a clone

`min_version` in `mise.toml` names the oldest mise that can read the configuration.

```bash
git clone https://github.com/apphane-dev/karkas.git
cd karkas
mise trust
mise install
mise deps
nub exec --cwd site playwright install chromium
```

`mise deps` installs the packages, links the skills, writes the Astro types and installs the Git hooks.
`mise run` from the root first repeats the steps whose files changed.

## Common commands

```bash
mise deps                   # packages, skills, Astro types and Git hooks
nub ci                      # frozen CI-equivalent install
mise run dev:site           # Astro site
mise run build              # build the site
mise run test               # every test
mise run //site:test        # site navigation and setup form
hk check                    # changed-file quality check
hk check --all              # repository-wide fast quality check
hk fix                      # format/lint fixes
mise run backlog            # deferred work on Karkas
mise run check:specs        # links, glossary and backlog format in specs/
mise run validate           # full local pipeline with fixes
mise run ci                 # full non-mutating CI pipeline
mise run clean              # delete .var/ with builds, reports and caches
```

## Responsibility split

- **Nub** installs all workspaces from `pnpm-lock.yaml`. See [why we use Nub](../specs/decisions/package-manager.md).
- **mise** owns checkout setup, named workflows, code generation, builds, tests, and cross-project ordering.
- **Vite+** runs Vite, formatting and linting. The site declares it.
- **The Node test runner** runs `checks/` and the site tests.
- **hk** calls mise-backed format and lint steps plus the skill and spec checks.
- **Arbitre** checks workflows and calls ShellCheck for shell steps. The Git hooks check changed
  workflows. Run `mise run lint` to check the whole repository. Use `arbitre --diff` to preview
  the workflow fixes that `mise run lint:fix` applies.

## CI and deployment

`.github/workflows/test.yml` runs `mise run ci` on pushes and pull requests to `main`.
Arbitre marks workflow errors on the lines that caused them.
The last step fails if tools write outside `.var/`, except for the paths it lists. A cache inside
`node_modules` escapes this check. The step runs only in CI because a local checkout also holds personal files.

When that run passes on the newest commit of `main`, `.github/workflows/deploy.yml` builds the site and
publishes it. The workflow can also be started by hand.

## Vite engine

The root overrides `vite` with the Vite+ core package so that plugins do not install a second
Vite engine.

## Linked documents

After committing, run `mise run linked-docs origin/main` with the target branch of your change.
For each file changed since the merge base, the report lists the Markdown files and line numbers
to reread in `HEAD`. It includes changed documents, both paths of a move and paths of deleted files.

The script looks for single-line Markdown links, link definitions and repository paths in backticks.
It handles escaped punctuation, numeric character references and common names such as `&amp;`.
Check multiline links and other named references by hand. Examples can also match.
Matches leave the exit status at zero.

The `hk` pre-push hook prints a local report for each distinct commit that Git pushes as a branch or tag tip.
It skips deletions and tries
`origin/HEAD`, `origin/main`, then `main`. For another target, run
`LINKED_DOCS_BASE=origin/release git push`. A report failure prints a warning and lets
the push continue. The other checks can still block it.

For a new Git app, copy `.config/hk.pkl`, `.config/mise/conf.d/linked-docs.toml` and
`.config/scripts/linked-docs.mjs` from the [project files](../skills/onboard-project/references/project).
Run `mise install` and `mise deps`. In an existing app, merge the step with its hook configuration.
The delivery agent publishes the reviewed lines in the PR's `linked-docs` artifact.

## Specs and backlog

`mise run backlog` and `check:specs` run the
[scripts that `onboard-project` carries](../skills/onboard-project/references/project/.config/scripts), from the
root. Node resolves `marked` and `github-slugger` for them from the root `package.json`. `checks/` tests them.

Root `format` and `lint` also use the [formatter](../skills/onboard-project/references/project/.oxfmtrc.json) and
[linter](../skills/onboard-project/references/project/.oxlintrc.json) settings from that folder.

## Dependency build scripts

Nub denies dependency install/build scripts unless `package.json#allowScripts` records a
decision.

- `esbuild`: allowed; Vite and related tooling require its platform binary setup.
- `sharp`: denied; no current workflow requires its native install path.

Review newly requested scripts with `nub ignored-builds` before changing these decisions.

## Agent skills

The [mise configuration for a project](../skills/onboard-project/references/project/mise.toml) declares the UX skills. Each description
names the interaction that should trigger the skill. The explicit list keeps new upstream
skills out of a routine update until someone reviews their scope.

In the same file, keep the `modern-web-guidance` tag and npm tool on the same release. The patch in
`.config/mise/modern-web-guidance.patch` next to it routes examples through `mise run web-guidance`
and leaves framework choices to the project. The task searches the installed guides
with telemetry disabled. When upgrading, check the patched instructions and run the
search and retrieval in a project:

```bash
mise run web-guidance search "sign in form"
mise run web-guidance retrieve autofill-sign-in-form
```

`skills/` holds the Karkas process skills. Projects install them from this repository's `main`
branch, so a merge publishes them. See [Workflow](workflow.md).

`.config/mise/conf.d/skills.toml` declares the skills for working on this repository:

- The process skills come from `skills/` in the same checkout. An edit applies at once, and `mise.lock`
  does not list them.
- `mise install` fetches the skills from other repositories and locks their commits in `mise.lock`.

`mise install` links them into `.agents/skills/` and `.claude/skills/`.
Both directories are gitignored.

`mise run skills:update` updates the locked commits and refreshes the links. `mise run lint:skills` fails
when the lockfile is stale. It runs in `hk check`, before a push and in CI.

## Test the project initializer

Each local build prints a unique archive path. The archive contains both executables, the
process skills and their project files. Use an empty directory outside this checkout.

```bash
archive="$(mise run build:package)"
cd "$(mktemp -d)"
npx --yes --package "$archive" create-karkas .
```

Review `.config/mise/config.toml`. If you trust it, run `mise run init` in the project directory.
By default, mise trusts the configuration when you run the task. It installs missing tools,
runs `nub install`, links the skills and checks the specs. `init` is an alias for `validate`.

If paranoid mode requires explicit trust, run `mise trust` first. If you disabled automatic tool
installation, run `mise install` before `mise run init`.

With mise active in your shell, use `mr` to list project tasks or `mr validate` to run one.
The alias runs `mise run --no-global`. Use `mise run` to include global tasks.

Put builds in `.var/dist/` and other generated files in `.var/<tool>/` as needed.
Run `mr clean` in the generated project to delete its `.var/` directory.

Keep the archive in place for reinstalls. `mise run clean` removes local builds.
If a write fails during setup, inspect the files in the destination. Fix the cause and retry
in an empty directory. The initializer leaves partial files in place.

The [package preview workflow](../.github/workflows/preview.yml) runs in parallel with the tests.
A new push to the pull request cancels its pending and running tests and previews.
Give the [package preview app](https://github.com/apps/pkg-pr-new) access to this repository
before opening the pull request. If you grant access later, push the next change so the app
receives the pull request number. A rerun alone can publish a commit without a pull request alias.

To test a specific build, copy the full commit SHA from the successful preview run.
Replace `<sha>` in the command below and choose an empty destination.

```bash
npx "https://pkg.pr.new/apphane-dev/karkas/create-karkas@<sha>" my-project
```

### Use a local mise

Add `--local-mise` to the initializer command to use a private installation on macOS or Linux.
You need Node.js 24 or later, Bash and curl. Review `bin/mise` and `.config/mise/config.toml`
before the first run. The launcher trusts the project directory.

```bash
npx "https://pkg.pr.new/apphane-dev/karkas/create-karkas@<sha>" --local-mise my-project
cd my-project
./bin/mise run init
./bin/mise run backlog
```

The launcher downloads mise 2026.12.19 on first use. It stops the search for tasks and
configuration at the project root. It keeps tools, settings and caches under
`.var/mise/`. Git ignores the launcher and its data. After `./bin/mise run clean`, the next run
downloads the tools again.

For an interactive shell on Linux, run `eval "$(./bin/mise activate zsh)"` in Zsh,
`eval "$(./bin/mise activate bash)"` in Bash or `./bin/mise activate fish | source` in Fish.
Use `mr backlog` to check the setup. Run `mise deactivate` to end the session.

### Share the preview

The agent starts the PR description with **Try it**. For the standard setup, it lists
Node.js 24 or later and mise 2026.12.17 or later. It gives you the `npx` command without
`--local-mise`. The command includes the full PR head SHA and names an empty directory.
The agent includes the setup steps, a sample request for the skill and the expected result.

After each push, the agent runs that command, reviews the generated configuration and
runs `mise run init` in the new directory. It checks that the installed skill matches
the file at the PR head.

The generated project pins the preview URL to the pull request head. Commit `nub.lock`
to share that version of the commands and skills. To customize a command, edit its task in
the project's `.config/mise/config.toml`.

## Release create-karkas

Set the release version in [cli/manifest.json](../cli/manifest.json) in a pull request.
The initializer pins that exact version in each new project. Build and inspect the archive locally.

```bash
archive="$(mise run build:release)"
tar -xOf "$archive" package/package.json
tar -xOf "$archive" package/dependency.json
```

Before the first release, check the trusted publisher for `create-karkas` in npm.
It must allow the repository `apphane-dev/karkas` and workflow filename `release.yml`.
The publish job uses OIDC and needs no npm token.

After merge, open [Release create-karkas](../.github/workflows/release.yml) in Actions.
Choose **Run workflow** on `main`. Enter the version from the manifest without a leading `v`.
The workflow runs the test suite. It compares the version in the archive with your input
before publishing the package with provenance and the `latest` tag.
Each version can be published only once.

Check `npm view create-karkas version` after publication. In an empty parent directory,
run `npm create karkas@latest my-project`. Check the generated dependency and follow the
[package instructions](../cli/README.md) to initialize the project.
