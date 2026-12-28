---
type: Reference
description: For teams deciding whether to use Karkas in their repository.
---

# Karkas

Karkas gives coding agents a way of working in your repository: skills, project rules, specs, a backlog and
checks. You ask for a change in one sentence. What you agree on stays in the repository, where any agent can read it.
Unlike spec-driven tools, Karkas needs no spec before the work starts. Unlike a starter, it keeps the stack you have.

Looking for the earlier React starter with its demo app? It is in the branch
[`legacy`](https://github.com/apphane-dev/karkas/tree/legacy), and `create-karkas` 0.1.0 on npm creates it.

- **Any stack.** An app that you already have keeps its package manager, commands and task format. In an empty
  repository the agent recommends a stack and waits for your choice.
- **Your rules first.** `AGENTS.md` in your repository takes precedence over a skill.
- **Skills in one lockfile.** They cover a change from the request to a reviewed pull request. An upgrade
  is a diff in `mise.lock` that you review.
- **Plain files.** Specs and backlog entries are Markdown in Git. The scripts are copies that you own.
- **No agent runner.** You work in [T3 Code](https://github.com/pingdotgg/t3code), and you merge. Karkas depends on it, so
  some steps may not work in another agent tool.

You tell the agent: "Long notes get cut off. Not now, put it in the backlog." The project's backlog guide tells it how
to record the defect. This is from a trial in a small notes app, where the entry became
`specs/backlog/long-note-loses-its-end.md`:

```console
$ mise run backlog
decision (1)
  long-note-loses-its-end  (worth: later)
      A long note loses its end
```

---

## Getting started

To install the skills in a repository, you need Git, an agent tool and
[mise](https://mise.jdx.dev/getting-started.html) 2026.12.9 or newer.
See [Karkas dependencies](docs/dependencies.md) for the npm initializer and the tools each workflow needs.

**1. Add the settings.** Merge them into `mise.toml` in the root of your repository. For a new app, run
`git init -b main` in an empty folder and create the file.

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

**2. Install the skills.** Review the checkout before you trust it.

```bash
mise trust
mise install
mise skills sync
```

If the install fails, see [the 24-hour wait and the `403` error](docs/workflow.md#add-the-skills-to-a-repository).

**3. Commit the settings and the lockfile.** The skill directories hold links to paths on your machine, so keep them out
of Git. If you keep your own skills there, ignore only the links and `.mise-skills.json`. For a new app, you can also
put a [brief](docs/onboarding.md#choose-a-starting-point) in `specs/brief.md` and commit it.

```bash
printf '\n.agents/skills/\n.claude/skills/\n' >> .gitignore
git add .gitignore mise.toml mise.lock
git add specs/brief.md # only if you have one
git commit -m "Add the Karkas skills"
```

**4. Ask your agent for the setup.** Open the repository in your agent tool and paste one of these.

- A repository with an app: "Use onboard-project to set up this repository. Keep the stack, commands, specs and
  task format. Ask me about open decisions. Stop before product work."
- An empty repository: "Use onboard-project to set up this repository. Recommend a stack and wait for my choice.
  Stop before product work."

The skill tells the agent to add only what the repository lacks and never to replace a file.

**5. Check the result** in the checkout where the agent worked. If you have your own task list, run its command. A new
backlog prints "The backlog is empty."

```bash
mise run backlog
```

> Run `mise install` and `mise skills sync` again in every new clone and worktree.

---

## What to ask for next

| You write | What the skills tell the agent to do |
| --- | --- |
| "Shape the product from the brief." | Ask what the brief leaves open, write short specs and put later parts in the backlog |
| "People should be able to share a note." | Design the change, ask you about the choices that are yours, build it, get it reviewed and, if you allow it, open a pull request and wait for CI |
| "Let me try two ways to share a note." | Build separate previews and wait for your choice |
| "What should I work on?" | Read the backlog and recommend an entry |
| "Test the app against the spec." | Perform every scenario in a real browser and report what fails |

Say "decide yourself" to hand over the product choices. The agent lists them with the result.

---

## Documentation

- [How it works](docs/workflow.md), with the reason for each opinion
- [Set up a project](docs/onboarding.md): rules, evidence and optional additions
- [Choose a stack](docs/stack.md) and [write Reatom code](docs/reatom.md): our opinions for a new app
- [Work on Karkas itself](docs/tooling.md): clone, commands and CI
- [Compare revisions of a skill](evals/README.md)
