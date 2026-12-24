# Tooling

This repository uses Nub for dependency installation, mise for project workflows, Vite+ for
frontend tooling, and hk for fast file-scoped quality checks.

## Source map

| File                                      | Responsibility                                                        |
| ----------------------------------------- | --------------------------------------------------------------------- |
| `mise.toml`                               | Monorepo roots                                                        |
| `.config/mise/conf.d/_config.toml`        | Shared tools, environment, and automatic workspace installation       |
| `.config/mise/conf.d/tasks-*.toml`        | Root orchestration                                                    |
| `packages/create-karkas/mise.toml`        | Initializer build and quality tasks                                   |
| `site/mise.toml`                          | Astro site tasks                                                      |
| `.config/hk.pkl`                          | hk check/fix and Git-hook orchestration                               |
| `.config/fallow.toml`                     | Dead-code, duplication, and complexity scope                          |
| `package.json`                            | Nub workspace and root scripts                                        |
| `pnpm-lock.yaml`                          | Workspace lockfile (pnpm name is a changesets marker, see below)      |

mise discovers `packages/create-karkas` and `site` as namespaced config roots.
Use names such as `//site:test` when invoking one project directly. Root tasks such
as `build`, `format`, `lint`, `typecheck`, `validate`, and `ci` orchestrate every applicable
project.

## Common commands

```bash
nub install                 # install the workspace and run prepare
nub ci                      # frozen CI-equivalent install
mise run dev:site           # Astro site
hk check                    # changed-file quality check
hk check --all              # repository-wide fast quality check
hk fix                      # format/lint fixes
mise run backlog            # deferred work on Karkas
mise run check:specs        # links, glossary and backlog format in specs/
mise run validate           # full local pipeline with fixes
mise run ci                 # full non-mutating CI pipeline
```

## Responsibility split

- **Nub** installs all workspaces from `pnpm-lock.yaml` and runs package lifecycle scripts.
- The lockfile keeps its **pnpm name**, and `pnpm-workspace.yaml` mirrors the package.json
  workspaces globs, because changesets resolves workspaces through `@manypkg/get-packages`,
  which detects the package manager by marker file (`pnpm-workspace.yaml`, `package-lock.json`,
  …). `nub.lock` matches nothing, so detection falls back to RootTool and package-scoped
  changesets fail with "not in the workspace". Nub reads both files fine under pnpm incumbency
  and takes its identity from `packageManager` in the manifest; it does not read the workspace
  globs from `pnpm-workspace.yaml`.
- **mise** owns named workflows, code generation, builds, tests, and cross-project ordering.
- **Vite+** runs Vite, formatting, linting, and Vitest for the projects that declare it.
- **hk** calls mise-backed format, lint, and typecheck steps plus root Fallow, skill and spec checks.
- **Fallow** checks dead code, duplicates, and complexity.

The root `prepare` task calls child preparation with `mise run --no-deps`. This prevents a
nested mise invocation from starting another automatic Nub install while Nub is already
running the workspace lifecycle.

## Vite+ and TypeScript versions

`packages/create-karkas/package.json` pins `vitest` to the upstream version that Vite+ bundles, and
`vp test` stays the task entry point. The root overrides `vite` with the Vite+ core package so
that plugins do not install a second Vite engine.

The initializer's `typescript` alias is TypeScript 6. The typecheck task calls its `tsc6` binary.

## Fallow

`hk check` runs Fallow's changed-file audit, matching the PR quality gate. Use
`mise run lint:fallow` for full dead-code, duplicate, and health output. The audit's
base is explicit: `FALLOW_AUDIT_BASE` overrides the GitHub PR target, then the
remote default branch is used, with `origin/main`, `origin/master`, and local
`main`/`master` as fallbacks. It never uses the feature branch's own upstream.
If no base is available, the audit fails with a fetch/configuration hint rather
than reporting a misleading empty pass. Run `mise run lint:fallow:audit` to see
the JSON report.

The root Fallow config covers the package source and excludes the slices and the site.

## Specs and backlog

`mise run backlog`, `check:specs` and `verify` run the
[scripts that generated projects get](../packages/create-karkas/slices/core/.config/scripts), from the
root. Node resolves `marked` and `github-slugger` for them from the root `package.json`. Keep those
versions equal to the ones in `packages/create-karkas/slices/web/package.json`.

## Dependency build scripts

Nub denies dependency install/build scripts unless `package.json#allowScripts` records a
decision.

- `esbuild`: allowed; Vite and related tooling require its platform binary setup.
- `sharp`: denied; no current workflow requires its native install path.

Review newly requested scripts with `nub ignored-builds` before changing these decisions.

## Agent skills

The [core slice](../packages/create-karkas/slices/core/mise.toml) declares the UX skills for every project. Each description
names the interaction that should trigger the skill. The explicit list keeps new upstream
skills out of a routine update until someone reviews their scope.

Keep the `modern-web-guidance` tag and npm tool on the same release. The patch in
`.config/mise/modern-web-guidance.patch` routes examples through `mise run web-guidance`
and leaves framework choices to the project. The task searches the installed guides
with telemetry disabled. When upgrading, check the patched instructions and run the
search and retrieval commands from [the test workflow](../.github/workflows/test.yml) in a generated project.

`skills/` holds the Karkas process skills. Generated projects install them from this repository's `main`
branch, so a merge publishes them. See [Workflow](workflow.md).

`.config/mise/conf.d/skills.toml` declares the skills for working on this repository:

- The process skills come from `skills/` in the same checkout. An edit applies at once, and `mise.lock`
  does not list them.
- `mise install` fetches the third-party skills and locks their commits in `mise.lock`.

Run `mise skills sync` at the root to link both kinds into `.agents/skills/` and `.claude/skills/`. The
first `mise run` also triggers this step through `deps.skills`. Both directories are gitignored.

`mise run skills:update` updates the locked commits and refreshes the links. `mise run lint:skills` fails
when the lockfile is stale. It runs in `hk check`, before a push and in CI.
