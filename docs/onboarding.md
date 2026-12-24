# Set up a project

## Choose a starting point

For a new project, choose the [rendering and data slices](slices.md). Use Node 20.12
or newer to launch the initializer and mise 2026.12.9 or newer to install project tools.
Use a new directory. A brief becomes part of Git history.

```sh
npm create karkas@latest planner -- --app spa --view react --backend none --brief brief.md
cd planner
```

For an existing repository, [install selected skills](workflow.md#adopt-the-skills-in-an-existing-project)
with mise. Keep the app's package manager, stack, checks and spec layout. For a custom
stack, use the actual project commands in the verification section. The skills can
work independently of the starter.

## Set the rules

Ask the [onboarding skill](../skills/onboard-project/SKILL.md) to inspect the checkout.
For example, “Set up this project. Keep the current build. Add a PR template and a
verification skill for saving and reopening a document.”

| Project file | Decision |
| --- | --- |
| README | Prerequisites, install, code generation, sample data, environment variable names, local servers and CI |
| AGENTS.md | Code boundaries, languages, writing rules, accessibility, compatibility decisions, delegation and release authority |
| KARKAS.md | Task reader and format, owning documents, verification commands, place for evidence, review severity and specialists |
| mise.toml | Pinned tools, skills, tasks and project dependencies |
| t3.json | Worktree mode and actions for setup, development, tests and checks |

Use `mise.local.toml` for machine-specific overrides. Check ignore rules before adding
local files. Keep secrets in the project's secret store.

### Choose the place for evidence

The skill finds the platform that hosts your pull requests and records one line under
**Verification** in `KARKAS.md`. For example, `Evidence: PR artifacts on OWNER/REPO` or
`Evidence: the merge request description, with media as attachments`. A generated project
starts with a line that says the place is not recorded.

Agents follow the [evidence rules](../skills/deliver-task/SKILL.md#evidence) on every
platform. To publish on GitHub, install the
[PR artifacts extension](https://github.com/github/gh-pr-artifact) and use an account with
write access. Without them, the evidence goes in the pull request description.

## Select optional additions

- Adapt the [PR template](../skills/onboard-project/references/pull-request-template.md)
  to your forge and review process. Check existing templates first.
- Add a local verification skill for real services, authentication or persistent data.
  Register it with mise and link it from the workflow. Use sample accounts and isolated storage.
- Choose specialist reviews for the parts of the app that need them. Decide when to run
  a review loop. A review request alone grants no permission to publish or merge.
- Import the actions in T3 Code and check that new threads use Worktree mode. Review
  the checkout before running Prepare. In another harness, run the same project tasks.

## Verify a generated project

After reviewing the checkout, run these steps in its root.

```sh
mise trust && mise install
mise run prepare
nub exec playwright install chromium
mise run backlog
mise run verify
```

Commit the package and mise lockfiles. Run `mise run check:specs` for the
[spec format](../packages/create-karkas/slices/core/specs/README.md) and
[backlog rules](../packages/create-karkas/slices/core/specs/backlog/README.md).
`mise run verify` runs `mise run ci` and returns its exit status. Check the printed
directory under `.var/verification/`. Each run records the command, timestamps,
revision and dirty state before and after the checks, log and artifact list.
A missing Git revision is recorded as `null`. A dirty checkout needs a diff to explain
what the checks covered. The browser tests capture the final rendered page. Agents check logs and images before they publish them as
[evidence](../skills/deliver-task/SKILL.md#evidence).

For a new app, ask the agent to shape the brief. For an existing app, compare the
backlog with the original and try a read-only review before starting a change.
