# Karkas

Karkas is an opinionated software factory for React apps. It is not a program that runs agents. It is what
makes agents work well in your project: specs, a backlog, process skills, code rules, and checks that say
no. You keep using your own agent harness. We design for [T3 Code](https://github.com/pingdotgg/t3code), and
nothing in the project depends on it.

```bash
npm create karkas@latest my-app -- --brief brief.md
cd my-app
mise trust && mise install
```

Open the project in your harness and talk to it:

| You write                                | What happens                                                                             |
| ---------------------------------------- | ---------------------------------------------------------------------------------------- |
| "Shape the product from specs/brief.md." | The agent asks what the brief leaves open, then writes the specs and a backlog of tasks  |
| "Take the next task."                    | It designs the change, asks if a choice is yours, builds it, and gets it reviewed. The result is a reviewed branch or pull request |
| "People should be able to share a week." | The same, for something that was never in the backlog                                    |
| "Let me try two ways to share a week."   | It builds separate previews for the same task and waits for your choice                  |
| "Plan delivery of the file option."       | It splits the change into usable parts, with dependencies and acceptance checks         |
| "Check progress and suggest what's next." | It checks main, active branches and open PRs for work that can start together           |
| "What should I work on?"                 | It reads the backlog and recommends                                                      |
| "Test the app against the spec."         | It performs every scenario in a real browser and records what fails                      |

Start several threads to build independent tasks at the same time. Each has its own worktree, and
`mise run backlog` shows what a branch has already taken. Say "decide yourself" when you do not want
questions: the agent then lists its choices with the result. Merging stays with you.

mise installs and locks the [process skills](skills) in your project. When our opinions change,
`mise skills upgrade` brings the change as a diff in `mise.lock`. The code rules
([`AGENTS.md`](packages/create-karkas/template/AGENTS.md)) and the specs are yours to edit.
[How it works](docs/workflow.md) gives the reason for each opinion.

The generated project is also a normal React starter. People and agents follow the same rules:

- **State lives in Reatom.** Atoms, actions, forms, persistence, async loaders, and routes
  share one reactive model. An oxlint rule rejects named imports of `useState`,
  `useEffect`, `useMemo`, seven other React hooks, and `memo`.
- **Stories are the tests.** Vitest runs Storybook stories in Chromium through Playwright.
  They find elements by role and accessible name.
- **Steiger and Fallow check the structure.** Steiger checks Feature-Sliced Design layers and
  imports. Fallow reports dead code, duplication, and complexity weighted by test coverage.
- **Every text is localized.** ParaglideJS compiles the message catalogs, and a build check
  fails if a canary message the app never imports ends up in the bundle.
- **One command decides.** `mise run validate` formats, lints, tests with coverage thresholds,
  typechecks, and runs Steiger and Fallow. Agents and people answer to the same command.

The component library is not one of the opinions. The template starts with Park UI components on
Ark UI so the first screen has buttons, and the design of your app may replace them.

The [live demo](https://karkas.apphane.dev/demo/) and its
[Storybook](https://karkas.apphane.dev/storybook/) show the rules in a larger app that people
wrote.

## Contents

- [Set up a project](#set-up-a-project)
- [Stack](#stack)
- [Working on this repository](#working-on-this-repository)
- [Demo architecture](#demo-architecture)
- [Documentation](#documentation)
- [CI, deployment, and releases](#ci-deployment-and-releases)

---

## Set up a project

You need:

- [mise](https://mise.jdx.dev/getting-started.html) 2026.12.9 or newer, activated in your shell. It installs
  everything else, the agent skills included.
- Node.js 20.12 or newer to run the initializer.
- An agent harness. A second model from another vendor makes the reviews better.

Write the brief the way you would explain the app to a colleague: who it is for, what they do with it, how it
should feel, what to leave out. [This one](docs/briefs/weekly-planner.md) is a good size. Without `--brief` you
get the same project and can start from a conversation.

`mise install` writes `mise.lock`. Commit it: it pins the tools and the skills.

In T3 Code, import the actions of `t3.json` once under Settings → Projects → Actions.
Review the revision before running **Prepare** in a new worktree. It installs dependencies
and runs project code. The other actions start the app, Storybook, the checks and the backlog.
You can also run them by hand:

```bash
mise run dev         # the app on http://localhost:5173
mise run storybook   # Storybook on port 6006
mise run validate    # every check
mise run backlog     # what is left to do
```

The login form of the sample app comes pre-filled with the mock account. The tests need Chromium once per machine:
`nub exec playwright install chromium`.

[`create-karkas`](packages/create-karkas/README.md) documents every option.

---

## Stack

| Concern           | Tool                                               |
| ----------------- | -------------------------------------------------- |
| Framework         | React 19                                           |
| State and routing | Reatom                                             |
| Architecture      | Feature-Sliced Design, checked by Steiger          |
| Styling           | Panda CSS                                          |
| Localization      | ParaglideJS                                        |
| UI development    | Storybook                                          |
| Testing           | Vitest browser mode with Playwright and Kahraman   |
| Mocking           | MSW                                                |
| Build tooling     | Vite+                                              |
| Package manager   | Nub                                                |
| Task workflows    | mise                                               |
| Quality           | oxfmt, oxlint, TypeScript, hk, and Fallow          |

---

## Working on this repository

This repository holds the skills, the project template, the demo app, and the documentation site.

```text
apps/demo/                 Reference React application
packages/create-karkas/    npm initializer and project template
skills/                    Process skills that generated projects install
site/                      Astro documentation and landing site
.config/                   Monorepo-wide mise, hk, and Fallow configuration
docs/                      Source-first stack documentation
```

Set up a clone. The root mise config also uses `[deps]`, so it needs the same experimental
setting:

```bash
git clone https://github.com/apphane-dev/karkas.git
cd karkas
mise settings experimental=true
mise trust
mise install
mise skills sync
nub install
nub exec --cwd apps/demo playwright install chromium
```

`nub install` generates Panda's styled system, compiles ParaglideJS messages, generates and
verifies the MSW worker, synchronizes Astro types, and installs hk hooks.

| Goal                     | Command                                   |
| ------------------------ | ----------------------------------------- |
| Run the demo             | `mise run dev`                            |
| Run Storybook            | `mise run storybook`                      |
| Run the site             | `mise run dev:site`                       |
| Build every project      | `mise run build`                          |
| Fast quality check       | `hk check`                                |
| Auto-fix format and lint | `hk fix`                                  |
| Full local validation    | `mise run validate`                       |
| Build the initializer    | `mise run //packages/create-karkas:build` |
| Test the initializer     | `mise run //packages/create-karkas:test`  |

mise exposes child-project tasks with names such as `//apps/demo:build`. Root tasks
orchestrate the whole repository.

---

## Demo architecture

The demo follows Feature-Sliced Design under `apps/demo/src/`:

| Layer        | Responsibility                                                                 |
| ------------ | ------------------------------------------------------------------------------ |
| `app/`       | Application shell, global composition, integration stories, MSW browser setup |
| `pages/`     | Route-level composition, navigation, loading, and error states                 |
| `widgets/`   | Compositional blocks combining entities and shared UI                          |
| `entities/`  | Domain models, API calls, types, mocks, and Reatom atoms                       |
| `shared/`    | API, router, models, Kahraman extensions, mocks, and UI components             |
| `paraglide/` | Generated ParaglideJS output                                                   |

Each entity keeps its `api/`, `model/`, and `mocks/` behind an `index.ts` public API.
User-observable integration tests live in `apps/demo/src/app/integration/*.stories.tsx`.

---

## Documentation

- [Workflow](docs/workflow.md): the process, its reasons, and how to test a change to it
- [Tooling](docs/tooling.md): Vite+, mise, Nub, and hk responsibilities
- [Testing](docs/testing.md): Storybook integration stories, Kahraman, and coverage
- [Localization](docs/localization.md): ParaglideJS and message catalogs
- [Reatom patterns](docs/reatom-patterns.md): application state conventions
- [Reatom extensions](docs/reatom-extensions.md): reusable Reatom helpers

---

## CI, deployment, and releases

`.github/workflows/test.yml` runs a Fallow audit and `mise run ci` on pushes and pull
requests to `main`. A second job scaffolds a project from the template and runs that project's
own `mise run ci`. `.github/workflows/deploy.yml` assembles the landing site, demo, and
Storybook into one Cloudflare Pages artifact.

`.github/workflows/release.yml` versions and publishes `create-karkas` with Changesets. npm
trusted publishing authenticates the workflow through GitHub OIDC, so it needs no `NPM_TOKEN`
secret, and every release carries npm provenance.
