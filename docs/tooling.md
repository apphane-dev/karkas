---
type: Reference
description: For contributors installing tools or changing checks and build tasks.
---

# Tooling

This repository uses Nub for dependency installation, mise for project workflows, Vite+ for
frontend tooling, and hk for fast file-scoped quality checks.

## Source map

| File                                      | Responsibility                                                        |
| ----------------------------------------- | --------------------------------------------------------------------- |
| `mise.toml`                               | Monorepo roots                                                        |
| `.config/mise/conf.d/_config.toml`        | Shared tools, environment, and automatic workspace installation       |
| `.config/mise/conf.d/tasks-*.toml`        | Root orchestration                                                    |
| `site/mise.toml`                          | Astro site tasks                                                      |
| `.config/hk.pkl`                          | hk check/fix and Git-hook orchestration                               |
| `.config/fallow.toml`                     | Dead-code, duplication, and complexity scope                          |
| `package.json`                            | Nub workspace and root scripts                                        |
| `pnpm-lock.yaml`                          | Workspace lockfile that Nub reads and writes                          |

mise discovers `site` as a namespaced config root. Use names such as `//site:test` to run its tasks
directly. Root tasks such as `build`, `format`, `lint`, `test`, `validate` and `ci` also cover the scripts
outside the site: the shared project scripts, `checks/` and `evals/`.

## Set up a clone

Use mise 2026.12.17 or newer. An older mise cannot read the configuration and reports `invalid skill source`.
`mise self-update 2026.12.17` installs that release.

The root mise config uses `[deps]`, so it needs the experimental setting:

```bash
git clone https://github.com/apphane-dev/karkas.git
cd karkas
mise settings experimental=true
mise trust
mise install
nub install
mise skills sync
nub exec --cwd site playwright install chromium
```

`nub install` also synchronizes Astro types and installs hk hooks.

## Common commands

```bash
nub install                 # install the workspace and run prepare
nub ci                      # frozen CI-equivalent install
mise run dev:site           # Astro site
mise run build              # build the site
mise run test               # every test
mise run //site:test        # site navigation and setup form
hk check                    # changed-file quality check
hk check --all              # repository-wide fast quality check
hk fix                      # format/lint fixes
mise run journal --help     # record work and export a snapshot or prompt
mise run backlog            # deferred work on Karkas
mise run check:specs        # links, glossary and backlog format in specs/
mise run validate           # full local pipeline with fixes
mise run ci                 # full non-mutating CI pipeline
mise run clean              # delete .var/ with builds, reports and caches
```

## Responsibility split

- **Nub** installs all workspaces from `pnpm-lock.yaml` and runs package lifecycle scripts.
- **mise** owns named workflows, code generation, builds, tests, and cross-project ordering.
- **Vite+** runs Vite, formatting and linting. The site declares it.
- **The Node test runner** runs `checks/` and the site tests.
- **hk** calls mise-backed format and lint steps plus root Fallow, skill and spec checks.
- **Fallow** checks dead code, duplicates, and complexity.

The root `prepare` task calls child preparation with `mise run --no-deps`. This prevents a
nested mise invocation from starting another automatic Nub install while Nub is already
running the workspace lifecycle.

## CI and deployment

`.github/workflows/test.yml` runs a Fallow audit and `mise run ci` on pushes and pull requests to `main`.
Then it fails if anything outside `.var/` changed, except the paths listed in the step. A cache inside `node_modules`
escapes this check. It runs only in CI, because a local checkout also holds personal files.

When that run passes on the newest commit of `main`, `.github/workflows/deploy.yml` builds the site and
publishes it. The workflow can also be started by hand.

## Vite engine

The root overrides `vite` with the Vite+ core package so that plugins do not install a second
Vite engine.

## Fallow

`hk check` runs Fallow's changed-file audit, matching the PR quality gate. Use
`mise run lint:fallow` for full dead-code, duplicate, and health output. The audit's
base is explicit: `FALLOW_AUDIT_BASE` overrides the GitHub PR target, then the
remote default branch is used, with `origin/main`, `origin/master`, and local
`main`/`master` as fallbacks. It never uses the feature branch's own upstream.
If no base is available, the audit fails with a fetch/configuration hint rather
than reporting a misleading empty pass. Run `mise run lint:fallow:audit` to see
the JSON report.

The root Fallow config covers `checks/` and `evals/`. It excludes the site and the shared project files.

## Specs and backlog

`mise run backlog`, `check:specs` and `verify` run the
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
- `fallow` comes from the installed npm package. `pnpm-lock.yaml` sets its version, and `mise.lock` does not
  list it.

After the package install, run `mise skills sync` at the root to link them all into `.agents/skills/` and
`.claude/skills/`. The first `mise run` also triggers this step through `deps.skills`, which waits for
`deps.nub`. Both directories are gitignored.

`mise run skills:update` updates the locked commits and refreshes the links. `mise run lint:skills` fails
when the lockfile is stale. It runs in `hk check`, before a push and in CI.
