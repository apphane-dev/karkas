# Karkas

Karkas is an opinionated software factory for static sites and interactive apps.
Choose how to render pages and where to get data. Every project gets specs, a backlog,
agent skills and checks. Run the agents in [T3 Code](https://github.com/pingdotgg/t3code)
or your preferred harness.

[Adopt the skills in an existing project](docs/workflow.md#adopt-the-skills-in-an-existing-project)
with your own backlog, specs, checks and review rules. New projects include
[a workflow file](packages/create-karkas/slices/core/KARKAS.md) you can edit.

| Project | Options |
| --- | --- |
| Static Astro website | `--app astro` |
| Reatom SPA with React | `--app spa --view react` |
| Reatom SPA with native DOM bindings | `--app spa --view jsx` |
| Server-rendered React with Reatom | `--app ssr` |

For SPA and SSR, choose `--backend none`, `--backend rest-msw` or `--backend convex`.
[Choose the slices](docs/slices.md) for your brief. For example, start a native SPA
that reads an HTTP API.

```bash
npm create karkas@latest my-app -- --app spa --view jsx --backend rest-msw --brief brief.md
cd my-app
mise trust && mise install
mise run prepare
```

[Configure the project](docs/onboarding.md) for your stack and contribution rules.
Open the project in your harness and give the agent a request.

| You write                                | What happens                                                                             |
| ---------------------------------------- | ---------------------------------------------------------------------------------------- |
| "Set up this project with a PR template." | The agent checks the stack, local rules and commands, then adapts the template. |
| "Shape the product from specs/brief.md." | The agent asks what the brief leaves open, then writes short specs. The parts to build later go to the backlog |
| "Take the next task."                    | It designs the change, asks if a choice is yours, builds it, and gets it reviewed. The result is a reviewed branch or pull request |
| "People should be able to share a week." | The same. A request needs no spec or backlog entry first                                 |
| "Let me try two ways to share a week."   | It builds separate previews for the same task and waits for your choice                  |
| "Plan delivery of the file option."       | It splits the change into usable parts, with dependencies and acceptance checks         |
| "Check progress and suggest what's next." | It checks main, active branches and open PRs for work that can start together           |
| "What should I work on?"                 | It reads the backlog of deferred work and recommends                                     |
| "Test the app against the spec."         | It performs every scenario in a real browser and reports what fails                      |

Each thread gets its own worktree by default. Run `mise run backlog` to see deferred work
and its dependencies. Say "decide yourself" to delegate product choices. The agent lists them
with the result. You decide whether to merge. When a change needs a compatibility decision
and the project has no rule for it, the agent asks you first.

mise installs and locks the [process skills](skills) in your project. When our opinions change,
`mise skills upgrade` brings the change as a diff in `mise.lock`. The code rules
([`AGENTS.md`](packages/create-karkas/slices/core/AGENTS.md)) and the specs are yours to edit.
[How it works](docs/workflow.md) gives the reason for each opinion.

Without `--app`, `--view` or `--backend`, the initializer creates a React SPA with local data.

Every generated project has these checks and rules:

- **One command decides.** `mise run validate` checks specs, formatting, imports and types, then runs
  browser scenarios against the production build. Agents and people answer to the same command.
- **Tests use the app as a person does.** Playwright opens the built pages in Chromium. The project rules
  ask for locators by role and accessible name.
- **React hooks do not hold state.** An oxlint rule rejects named imports of `useState`, `useEffect`,
  `useMemo`, seven other React hooks, and `memo`. State lives in Reatom.
- **In a Reatom project, check [Reatom Reusables](https://reatom.github.io/reusables/) before writing a helper.**
  Compare the source and tests with local code and the installed core API. Check cleanup
  and browser requirements before copying a helper.

## Contents

- [Set up a project](#set-up-a-project)
- [Stack](#stack)
- [Working on this repository](#working-on-this-repository)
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

Commit `mise.lock` and the package lock after setup. Each worktree uses the same versions.

In T3 Code, import the actions of `t3.json` once under Settings → Projects → Actions.
Check that new threads use **Worktree** in the project settings. Start each task in a new thread.
Review the revision before running **Prepare** in a new worktree. It installs dependencies
and runs project code. Use **Test** to run browser scenarios.
You can also run them by hand:

```bash
mise run dev         # the app
mise run test:run    # browser scenarios
mise run preview     # the production build
mise run validate    # every check
mise run backlog     # deferred work
mise run check:specs # check local links, scenarios and task dependencies
mise run verify      # run CI and save local evidence
```

Open the address each server prints. Each worktree has its own starting ports. Use `-p <port>`
to request a fixed address.

The tests need Chromium once per machine:
`nub exec playwright install chromium`.

[`create-karkas`](packages/create-karkas/README.md) documents every option.

---

## Stack

[The slices](docs/slices.md) you choose decide which of these a project gets.

| Concern         | Tool                                                    |
| --------------- | ------------------------------------------------------- |
| Rendering       | Astro, React 19 or `@reatom/jsx`                        |
| State           | Reatom                                                  |
| Data            | Local values, REST with MSW or Convex                   |
| Build           | Vite                                                    |
| Tests           | Node test runner with Playwright                        |
| Quality         | oxfmt, oxlint and TypeScript                            |
| Package manager | Nub                                                     |
| Tasks and tools | mise                                                    |

---

## Working on this repository

This repository holds the skills, the project generator and the documentation site.

```text
packages/create-karkas/    npm initializer and the slices it combines
skills/                    Process skills that generated projects install
site/                      Astro documentation and landing site
specs/                     What Karkas is, and its backlog
evals/                     Trials of agent behaviour
.config/                   Monorepo-wide mise, hk, and Fallow configuration
docs/                      How the workflow, the slices and the tooling work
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
nub exec --cwd site playwright install chromium
```

`nub install` also synchronizes Astro types and installs hk hooks.

| Goal                     | Command                                   |
| ------------------------ | ----------------------------------------- |
| Test site navigation and setup | `mise run //site:test` |
| Run the site             | `mise run dev:site`                       |
| Build every project      | `mise run build`                          |
| Fast quality check       | `hk check`                                |
| Auto-fix format and lint | `hk fix`                                  |
| Full local validation    | `mise run validate`                       |
| Build the initializer    | `mise run //packages/create-karkas:build` |
| Test the initializer     | `mise run //packages/create-karkas:test`  |

mise exposes child-project tasks with names such as `//site:build`. Root tasks
orchestrate the whole repository.

---

## Documentation

- [Workflow](docs/workflow.md): the process, its reasons, and how to test a change to it
- [Tooling](docs/tooling.md): Vite+, mise, Nub, and hk responsibilities
- [Slices](docs/slices.md): which stacks exist and how the generator combines them
- [Reatom](docs/reatom.md): which extension to choose, and lifecycle traps
- [Set up a project](docs/onboarding.md): rules, evidence and optional additions
- [Evals](evals/README.md): how to compare revisions of a skill

---

## CI, deployment, and releases

`.github/workflows/test.yml` runs a Fallow audit and `mise run ci` on pushes and pull
requests to `main`. A second job generates a project for each of the ten slice combinations and
runs `mise run ci` in it.

Publishing starts by hand. `.github/workflows/deploy.yml` builds the site and publishes it.
`.github/workflows/release.yml` versions and publishes `create-karkas` with Changesets. npm
trusted publishing authenticates the workflow through GitHub OIDC, so it needs no `NPM_TOKEN`
secret, and every release carries npm provenance.
