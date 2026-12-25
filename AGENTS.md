<!-- For agents working on Karkas. -->

# Agent instructions

This repository makes Karkas: the process skills, the files they carry for a project and the site.
[The product spec](specs/product.md) says what Karkas is and which words we use.
Read [KARKAS.md](KARKAS.md) before you use a process skill. Its rules take precedence over the
skill defaults.

## Which instructions apply

Much of this repository is instructions for other projects. Follow this file, `KARKAS.md` and
the documents they link.

The files in [`skills/onboard-project/references/project/`](skills/onboard-project/references/project) are product source.
Their `AGENTS.md`, `CLAUDE.md`, `KARKAS.md` and `specs/` instruct agents in other
projects. Your harness may load them when you open a file there. Here they are text to edit.
Only the sections linked under [Shared rules](#shared-rules) also bind you.

`skills/` is both. mise links the skills from this checkout, so an edit changes your own process at
once. A merge to `main` publishes it to every project that upgrades.

## Boundaries

| Path | What it is | Read first | When you change it |
| --- | --- | --- | --- |
| `skills/` | Process skills | [Workflow](docs/workflow.md) | Update `site/src/content/ru/skills/<name>.md` and its `sourceSha256`. The site test prints the hash. |
| `skills/onboard-project/references/project/` | Rules, formats and scripts for a project | [Workflow](docs/workflow.md) | Run `mise run test`. This repository runs the scripts too. |
| `docs/stack.md`, `docs/reatom.md` | Our opinions on stacks and Reatom | [Docs](docs/README.md) | Update the matching guide chapters on the site. |
| `site/` | Public site and guide | [Site tasks](site/mise.toml) | Change English and Russian together. |
| `evals/` | Trials of agent behaviour | [Evals](evals/README.md) | They call models, so they stay outside CI. |
| `.config/`, `mise.toml` | Shared tools and tasks | [Tooling](docs/tooling.md) | Child projects are mise config roots, such as `//site:test`. |

## Decisions

**Who decides.** The user decides questions whose answers lead to different results. Ask early, all
at once, with a recommendation. Decide details yourself and list delegated choices in the result.

**How a change lands.** A change reaches `main` through a pull request with a formal APPROVE and green
CI. After the [review](KARKAS.md#review), the agent that made the change pushes its branch, opens the
pull request and waits for CI. It does not merge. Only the user, or an orchestrator that the user
authorised, merges, publishes or deletes data.
Ignore the automated review bot when it is unavailable or out of quota: do not wait for it, retry it or
report it. When it does leave findings, check them like any other review comment.

**Delegation.** You may delegate the review that [KARKAS.md](KARKAS.md#review) requires. Start other
agents only when the user asks for them.

**Publication.** The GitHub workflow that publishes the site is switched off.
Turn it on, run it or publish by hand only when the user explicitly asks for that publication.

**Backward compatibility.** Skills also run in projects that installed an earlier version, so follow
[the publishing rule](docs/workflow.md#publish-a-change-to-the-skills). For anything else, ask
before you write code that depends on the answer.

**Scope of the product.** Karkas does not run agents. Design for a person who works in T3 Code and
keep the skills usable in other harnesses. Some choices are deliberately
[not opinions](docs/workflow.md#not-opinions). Demo apps belong in their own repositories.

**Public text.** Documents, site copy, commits and pull requests never name the user's other
projects or a specific service provider. Say what the service does.

## Worktrees

Start each change in its own thread and worktree, from `main`. Run project commands only on a revision the user
trusts. If mise asks for trust, leave that decision to the user. In a trusted worktree without
`.agents/skills`, run this and read the skills there:

```sh
mise install && mise run prepare
```

If your harness does not list a skill after that, read `.agents/skills/<name>/SKILL.md`. Edit
`skills/<name>/`, never the links.

When an agent runs `mise run dev:site`, Astro detaches the server. Stop yours with
`nub exec --cwd site astro dev stop`.

The site tests need Chromium once per machine: `nub exec --cwd site playwright install chromium`.

## Shared rules

Follow the [Writing](skills/onboard-project/references/project/AGENTS.md#writing),
[Tests](skills/onboard-project/references/project/AGENTS.md#tests) and
[Generated files](skills/onboard-project/references/project/AGENTS.md#generated-files) sections that we ship. The glossary they
mention is [ours](specs/product.md#glossary). The structure of `docs/` has
[its own rules](docs/README.md). Write documents, comments and commits in English.
[Identify the reader](docs/README.md#identify-the-reader) at the top of each Markdown file.
