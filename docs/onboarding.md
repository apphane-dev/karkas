# Set up a project

Karkas requires mise 2026.12.9 or newer.

## Choose a starting point

**A repository with an app.** Keep its package manager, stack, checks and spec layout.
[Add the skills](workflow.md#add-the-skills-to-a-repository) with mise. Use the actual project
commands in the verification section.

**An empty repository.** Add the skills in the same way and ask an agent to set up the project. Put a brief in
`specs/brief.md` if you have one. Write it the way you would explain the app to a colleague: who it is for, what
they do with it, how it should feel and what to leave out. [This one](briefs/weekly-planner.md) is a good size.
It becomes part of Git history, so remove private data first.
[Choose a stack](stack.md) yourself or let the agent recommend one.

## Set the rules

Ask the [onboarding skill](../skills/onboard-project/SKILL.md) to inspect the checkout.
For example, “Set up this project. Keep the current build. Add a PR template and a
verification skill for saving and reopening a document.”

| Project file | Decision |
| --- | --- |
| README | Prerequisites, install, code generation, sample data, environment variable names, local servers and CI |
| AGENTS.md | Code boundaries, languages, writing rules, accessibility, compatibility decisions, delegation, whether agents may push and open pull requests, release authority |
| KARKAS.md | Task reader and format, owning documents, verification commands, place for evidence, review severity and specialists |
| mise.toml | Pinned tools, skills, tasks and project dependencies |
| .gitignore | `.var/` for [generated files](../skills/onboard-project/references/project/AGENTS.md#generated-files), and the links to skills |
| t3.json | Worktree mode and actions for setup, development, tests and checks |

Use `mise.local.toml` for machine-specific overrides. Check ignore rules before adding
local files. Keep secrets in the project's secret store.

### Choose the place for evidence

The skill finds the platform that hosts your pull requests and records one line under
**Verification** in `KARKAS.md`. For example, `Evidence: PR artifacts on OWNER/REPO` or
`Evidence: the merge request description, with media as attachments`. The
[starting point](../skills/onboard-project/references/project/KARKAS.md) has a line that says the place is not recorded.

Agents follow the [evidence rules](../skills/deliver-task/SKILL.md#evidence) on every
platform. To publish on GitHub, install the
[PR artifacts extension](https://github.com/github/gh-pr-artifact) and use an account with
write access. Without them, the evidence goes in the pull request description.

### Choose what else to keep with a pull request

The skill asks three separate questions and records each answer under **Verification**. Without a yes,
agents keep that item private.

| Item | We recommend | Why |
| --- | --- | --- |
| Original prompt | Yes | A reviewer can compare the result with your words and not with an agent's summary. It includes each later message in which you change the task |
| Transcript, messages only | No, but choose this mode if you want a transcript | It leaves out tool calls and reasoning, but holds everything you wrote in the thread |
| Transcript, in full | No | Long tool output makes secrets easy to miss |
| Journal snapshot | No | It shares who started the work, the merge decision and standing merge permission. It includes a summary in the description |

To opt in to the snapshot, set `Journal snapshot: publish`. A missing setting keeps it private.

A transcript can contain the prompt, but does not replace it. If an agent wrote the brief, your words can be in
another thread.

For the prompt or transcript, add "after approval" to a yes, and the agent shows you the checked text and waits for your answer
before each upload. We recommend that for a public repository. For example,
`Transcript: publish messages only, after approval`. If you require approval for the prompt,
the agent also asks before uploading a transcript because it can contain the prompt.

Everyone who can read the pull request can read them. Agents check the text first and
[mark what they remove](../skills/deliver-task/SKILL.md#original-prompt-and-transcript).

## Select optional additions

- Adapt the [PR template](../skills/onboard-project/references/pull-request-template.md)
  to your forge and review process. Check existing templates first.
- Add a local verification skill for real services, authentication or persistent data.
  Register it with mise and link it from the workflow. Use sample accounts and isolated storage.
- Choose specialist reviews for the parts of the app that need them. A review request alone grants
  no permission to publish or merge.
- By default, review repeats until approval, up to three rounds in a row. Each round is at least one
  model run. For another limit, or a loop only on request, say so under **Review** in `KARKAS.md`.
- Import the actions in T3 Code and check that new threads use Worktree mode. Review
  the checkout before running Prepare. In another harness, run the same project tasks.

## Verify the setup

After you review the checkout, run its install, preparation and CI commands. Commit the package and mise
lockfiles. For an existing app, compare the backlog with the original and try a read-only review
before you start a change. For a new app, ask the agent to shape the brief.

The skill `onboard-project` [copies files into the project](../skills/onboard-project/SKILL.md#add-the-project-files)
that it lacks, and never replaces one. The copies belong to the project. To take a later fix from us, ask an agent to
compare them with the installed skill.

- If setup added the journal task, `mise run journal --help` shows examples. If the task is missing
  or the name belongs to another task, [run the installed file by path](../skills/deliver-task/references/work-journal.md#commands).
  Both forms supply Node.
- `mise run backlog` lists the deferred work. It needs no Node in the project, because the task brings its own.
- `mise run check:specs` checks the [spec format](../skills/onboard-project/references/project/specs/README.md)
  and the [backlog rules](../skills/onboard-project/references/project/specs/backlog/README.md). It needs the
  packages `marked` and `github-slugger`, so the skill adds it only to a project with a `package.json`.
- `mise run verify` runs `mise run ci` and returns its exit status. It prints a directory under
  `.var/verification/`. Each run records the command, timestamps, revision and dirty state before and after the
  checks, the log and a list of files.

The project supplies `prepare`, `dev`, `test:run`, `validate` and `ci` for its stack. The carried `KARKAS.md`,
`t3.json` and `verify` call them by these names. Define the ones you use or change the names there.

A missing Git revision is recorded as `null`. A dirty checkout needs a diff to explain
what the checks covered. `KARKAS_EVIDENCE` holds the path of the directory during the run, so a browser test can save
its last page there. Agents check logs and images before they publish them as
[evidence](../skills/deliver-task/SKILL.md#evidence).
