# Karkas

Karkas is an opinionated software factory for static sites and interactive apps. It gives a repository
specs, a backlog, project rules, checks and twelve skills for coding agents. Run the agents in
[T3 Code](https://github.com/pingdotgg/t3code) or your preferred harness.

The branch [`legacy`](https://github.com/apphane-dev/karkas/tree/legacy) has the earlier React starter with its
demo app. `create-karkas` 0.1.0 on npm creates that starter.

Start in a repository with an app or in an empty one. Merge these settings into `mise.toml`:

```toml
[settings]
experimental = true
lockfile = true

[settings.skills]
dirs = [".agents/skills", ".claude/skills"]

[skills.karkas]
source = "github:apphane-dev/karkas"
path = "skills/*"
ref = "main"
```

Then install the skills:

```bash
mise trust
mise install
mise skills sync
```

Open the repository in your harness and ask: "Use onboard-project to set up this repository."
[Set up a project](docs/onboarding.md) describes the choices. An app that you already have keeps its stack,
commands, specs and task format.

| You write                                | What happens                                                                             |
| ---------------------------------------- | ---------------------------------------------------------------------------------------- |
| "Set up this project with a PR template." | The agent checks the stack, local rules and commands, then adapts the template. |
| "Shape the product from the brief." | The agent asks what the brief leaves open, then writes short specs. The parts to build later go to the backlog |
| "Take the next task."                    | It designs the change, asks if a choice is yours, builds it, and gets it reviewed. The result is a reviewed branch or pull request |
| "People should be able to share a week." | The same. A request needs no spec or backlog entry first                                 |
| "Let me try two ways to share a week."   | It builds separate previews for the same task and waits for your choice                  |
| "Plan delivery of the file option."       | It splits the change into usable parts, with dependencies and acceptance checks         |
| "Check progress and suggest what's next." | It checks main, active branches and open PRs for work that can start together           |
| "What should I work on?"                 | It reads the backlog of deferred work and recommends                                     |
| "Test the app against the spec."         | It performs every scenario in a real browser and reports what fails                      |

Each thread gets its own worktree by default. Say "decide yourself" to delegate product choices. The agent lists them
with the result. You decide whether to merge. When a change needs a compatibility decision
and the project has no rule for it, the agent asks you first.

mise installs and locks the [process skills](skills) in your project. When our opinions change,
`mise skills upgrade` brings the change as a diff in `mise.lock`. The code rules and the specs are yours to edit.
[How it works](docs/workflow.md) gives the reason for each opinion.

We also have opinions on the code:

- **Checks decide first.** Agents and people run the same commands before anyone reviews.
- **Tests use the app as a person does.** They find elements by role and accessible name.
- **React hooks do not hold state.** [An oxlint rule](skills/onboard-project/references/project/.oxlintrc.json) rejects
  named imports of `useState`, `useEffect`, `useMemo`, seven other React hooks, and `memo`. State lives in Reatom.
- **In a Reatom project, check [Reatom Reusables](https://reatom.github.io/reusables/) before writing a helper.**
  Compare the source and tests with local code and the installed core API. Check cleanup
  and browser requirements before copying a helper.

[Choose a stack](docs/stack.md) says when we use Astro, a Reatom app or server rendering, and where the data
comes from. [Reatom](docs/reatom.md) has the code rules.

## Contents

- [What you need](#what-you-need)
- [Working on this repository](#working-on-this-repository)
- [Documentation](#documentation)
- [CI and deployment](#ci-and-deployment)

---

## What you need

- [mise](https://mise.jdx.dev/getting-started.html) 2026.12.9 or newer, activated in your shell. It installs
  the agent skills.
- An agent harness. A second model from another vendor makes the reviews better.
- For a new app, a brief. Write it the way you would explain the app to a colleague: who it is for, what they do
  with it, how it should feel, what to leave out. [This one](docs/briefs/weekly-planner.md) is a good size. You can
  also start from a conversation.

Review a checkout before you trust it. Commit `mise.toml` and `mise.lock`. Keep the links that mise creates out of
Git, and run `mise install` and `mise skills sync` in every clone and worktree.

---

## Working on this repository

This repository holds the skills and the documentation site.

```text
skills/                    Process skills, and the rules, formats and scripts for a project
site/                      Astro documentation and landing site
specs/                     What Karkas is, and its backlog
evals/                     Trials of agent behaviour
checks/                    Tests of the project scripts and tooling
.config/                   Monorepo-wide mise, hk, and Fallow configuration
docs/                      How the workflow and the tooling work, and our opinions on stacks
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
| Run every test           | `mise run test`                           |
| Build the site           | `mise run build`                          |
| Fast quality check       | `hk check`                                |
| Auto-fix format and lint | `hk fix`                                  |
| Full local validation    | `mise run validate`                       |

mise exposes child-project tasks with names such as `//site:build`. Root tasks
orchestrate the whole repository.

---

## Documentation

- [Workflow](docs/workflow.md): the process, its reasons, and how to test a change to it
- [Tooling](docs/tooling.md): Vite+, mise, Nub, and hk responsibilities
- [Choose a stack](docs/stack.md): rendering, data sources and the rules for each
- [Reatom](docs/reatom.md): code rules, views, extensions and lifecycle traps
- [Set up a project](docs/onboarding.md): rules, evidence and optional additions
- [Evals](evals/README.md): how to compare revisions of a skill

---

## CI and deployment

`.github/workflows/test.yml` runs a Fallow audit and `mise run ci` on pushes and pull
requests to `main`.

Publishing starts by hand. `.github/workflows/deploy.yml` builds the site and publishes it.
