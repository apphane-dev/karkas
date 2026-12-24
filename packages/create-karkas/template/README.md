# {{project-title}}

A production-ready React application built on the [Karkas](https://github.com/apphane-dev/karkas) stack.

## Stack

- Package Manager: Nub
- Framework: React 19
- State Management & Routing: Reatom
- Styling: Panda CSS
- Internationalization: ParaglideJS
- UI Development & Testing: Storybook with Vitest integration
- Testing: Vitest browser mode with Playwright, written as Storybook stories
- Mocking: MSW (Mock Service Worker)
- Code Quality: oxfmt, oxlint, Fallow, TypeScript 7
- Build Tooling: Vite+ (`vite-plus`)
- Git Hooks & Quality Orchestration: `hk`
- Task Workflows: `mise`

## Working with agents

[`AGENTS.md`](AGENTS.md) has the process and the code rules, [`specs/`](specs/README.md) what the app must do,
and `mise run backlog` what is left. `mise install` gives agents their skills. `mise skills upgrade` updates them.

Ask for an experiment to try different approaches. Once you choose one, ask for a delivery plan.
For a change that spans several pull requests, the agent puts the plan in `specs/changes/`.
Ask "What can start in parallel?" to check the plan against current branches.

## Architecture

The app follows a Feature-Sliced Design (FSD) layout under `src/`:

| Layer        | Responsibility                                                                |
| ------------ | ----------------------------------------------------------------------------- |
| `app/`       | Application shell, global composition, integration stories, MSW browser setup |
| `pages/`     | Route-level compositions and per-page UI, navigation, loading/error states    |
| `widgets/`   | Compositional blocks combining entities and shared UI (e.g. `AppShell`)       |
| `entities/`  | Domain models: API client calls, types, mocks, and Reatom atoms               |
| `shared/`    | Cross-cutting infra: API client, router, kahraman test extensions, components |
| `paraglide/` | Generated ParaglideJS output (do not edit)                                    |

## Setup

Review the revision before running project commands. In T3 Code, run **Prepare** manually
in each trusted worktree. It installs dependencies and runs project code.

```bash
mise trust && mise install
mise run prepare
nub exec playwright install chromium # once per machine, for the tests
```

The first command installs the tools and the agent skills and writes `mise.lock`, which belongs in Git. The second
one installs the packages, generates Panda CSS, the ParaglideJS messages and the MSW worker, and installs the `hk`
Git hooks.

## Development

Start the Vite dev server:

```bash
mise run dev
```

Start Storybook:

```bash
mise run storybook
```

## Validation

Run the full local quality pipeline (format, lint, typecheck, tests with
coverage, architecture, Fallow, build, tree-shaking):

```bash
mise run validate
```

For fast feedback on staged files, prefer `hk check` / `hk fix`.
