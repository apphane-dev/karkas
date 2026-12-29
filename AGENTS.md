<!-- For agents working on Karkas. -->

# Agent instructions

This repository makes Karkas: the process skills, the files they carry for a project and the site.
[The product spec](specs/product.md) says what Karkas is and which words we use.
These rules take precedence over what a skill says.

## Which instructions apply

Much of this repository is instructions for other projects. Follow this file and
the documents it links.

The files in [`skills/onboard-project/references/project/`](skills/onboard-project/references/project) are product source.
Their `AGENTS.md`, `CLAUDE.md` and `specs/` instruct agents in other
projects. Your harness may load them when you open a file there. Here they are text to edit.
Only the sections linked under [Shared rules](#shared-rules) also bind you.

`skills/` is both. mise links the skills from this checkout, so an edit changes your own process at
once. Projects can upgrade from Git after a merge to `main` and from npm after a
[`create-karkas` release](docs/workflow.md#publish-a-change-to-the-skills).

## Boundaries

| Path | What it is | Read first | When you change it |
| --- | --- | --- | --- |
| `skills/` | Process skills | [Workflow](docs/workflow.md) | Update `site/src/content/ru/skills/<name>.md` and its `sourceSha256`. The site test prints the hash. |
| `skills/onboard-project/references/project/` | Rules, formats and scripts for a project | [Workflow](docs/workflow.md) | Run `mise run test`. This repository runs the scripts too. |
| `docs/stack.md`, `docs/reatom.md` | Our opinions on stacks and Reatom | [Docs](docs/README.md) | Update the guide if the choice for a new app changes. |
| `site/` | Public site and guide | [Site tasks](site/mise.toml) | Follow [Docs](docs/README.md). Change English and Russian together. |
| `evals/` | Trials of agent behaviour | [Evals](evals/README.md) | They call models, so they stay outside CI. |
| `.config/`, `mise.toml` | Shared tools and tasks | [Tooling](docs/tooling.md) | Child projects are mise config roots, such as `//site:test`. |

[The spec map](specs/README.md) names the owner of each fact. [The backlog](specs/backlog/README.md)
holds deferred work. `mise run backlog` lists the entries.
Before proposing a change, search `specs/decisions/` for the affected feature or tool and read matching records.

## Decisions

**Who decides.** The user decides questions whose answers lead to different results. Ask early, all
at once. Write each question so the user can decide without reading the chat. Put the goal,
what you found, each option's result and cost, and your recommendation with its reason in the
question field. Answer options name only the choices. Decide details yourself and list delegated
choices in the result.

**How a change lands.** A change reaches `main` through a pull request with a formal APPROVE and green
CI. After the [review](#review), the agent that made the change pushes its branch, opens the
pull request and waits for CI. It does not merge. Only the user, or an orchestrator that the user
authorised, merges, publishes or deletes data.
Ignore the automated review bot when it is unavailable or out of quota: do not wait for it, retry it or
report it. When it does leave findings, check them like any other review comment.

**Delegation.** You may delegate the [review](#review). Start other
agents only when the user asks for them.

**Publication.** The site publishes itself from `main` after the tests pass, so a merge also publishes it.
Publish by hand or from another branch only when the user explicitly asks for that publication.

**Previews.** CI posts and checks the [package command](docs/tooling.md#package-preview)
on each PR. Use **Try it** to describe what to try and what to expect. Refer to the CI
comment without copying the command into the description. For the local site, give the
Site action in T3 Code (`mise run dev:site`) and the changed routes in both languages.
Verify the scenario on the current revision after each push.

**Backward compatibility.** Until the user says that others use Karkas, assume that only the user does.
Change formats, names and commands without compatibility code or migration. Say in the pull request
what to do in a project that already uses them.

**Scope of the product.** Karkas does not run agents. Design for a person who works in T3 Code. A
skill may depend on it. Name the dependency where the step needs it.
See [which choices belong to the project](specs/product.md#rules). Demo apps belong in their own repositories.

**Public text.** Documents, site copy, commits and pull requests never name the user's other
projects or a specific service provider. Say what the service does.

**Readers.** Apply [Writing](skills/onboard-project/references/project/AGENTS.md#writing) to all prose.
Use the document's description to identify its readers. People use the site to direct agents.
Address them when they choose, install, ask or inspect a result. For work an agent does, say
what it does, when and why. Skills, sample prompts and other quoted instructions keep their own audience.

## Checks

`hk check --all` runs formatting, lint, the skill lock and the spec checks.
Run it for every change, with the tests of the parts you touched:

| Change | Also run |
| --- | --- |
| `skills/` | `mise run //site:test`. When behaviour changes, compare revisions with the [evals](evals/README.md). |
| `skills/onboard-project/references/project/`, `checks/` or `evals/` | `mise run test` |
| `site/` | `mise run //site:test`. Look at both languages at phone and laptop widths. |

`mise run ci` is the full pipeline.

For changes to skills, templates, agent instructions or context measurement, include the
[context comparison](evals/context.md) in Evidence. Check both SHAs. Summarize startup and
entry costs, link the per-skill report and distinguish estimates from observed requests.

Publish evidence as PR artifacts on `apphane-dev/karkas`.

For changes to `cli/`, `skills/`, the license or packaged dependencies, add a
[changeset](docs/tooling.md#release-create-karkas) in the same pull request. Check the effect on
users and the version bump during review. Run `mise run check:changeset origin/main` after committing.

## Review

Every change needs a formal APPROVE before it goes to `main`, on the exact version you hand over,
the last fix included. The reviewer did not write the change. Run a review loop with Astra 6.3, with the
`sol-loop` skill if your harness has it. If Astra is unavailable, say so and leave the change
unapproved. Do not substitute a model.

Stop after three rounds in a row without approval. The change stays unapproved, and the user decides
what happens next. After an approval, any further fix needs a new round. This is stricter than
`deliver-task`. Check text against [Shared rules](#shared-rules).

For prose changes, include the reader rule in the review brief. Check each changed heading,
list item, table row and passage in every language against the workflow. Who reads it and who does the work?
If it assigns work to the wrong person, block approval, quote the line and name the actual actor.

## Worktrees

Start each change in its own thread and worktree, from `main`. Run project commands only on a revision the user
trusts. If mise asks for trust, leave that decision to the user. In a trusted worktree without
`.agents/skills`, run this and read the skills there:

```sh
mise install && mise deps
```

If your harness does not list a skill after that, read `.agents/skills/<name>/SKILL.md`. Edit
`skills/<name>/`, never the links.

When an agent runs `mise run dev:site`, Astro detaches the server. Stop yours with
`nub exec --cwd site astro dev stop`.

The site tests need Chromium once per machine: `nub exec --cwd site playwright install chromium`.

## Shared rules

Follow the [Karkas values](skills/onboard-project/references/project/AGENTS.md#karkas-values),
[Deterministic work](skills/onboard-project/references/project/AGENTS.md#deterministic-work),
[Independent changes](skills/onboard-project/references/project/AGENTS.md#independent-changes),
[Required mise tasks](skills/onboard-project/references/project/AGENTS.md#required-mise-tasks),
[Writing](skills/onboard-project/references/project/AGENTS.md#writing),
[Tests](skills/onboard-project/references/project/AGENTS.md#tests) and
[Generated files](skills/onboard-project/references/project/AGENTS.md#generated-files) sections that we ship. The glossary they
mention is [ours](specs/product.md#glossary). The structure of `docs/` has
[its own rules](docs/README.md). Write documents, comments and commits in English.
