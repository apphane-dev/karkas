---
type: Playbook
description: For evaluators comparing how agents follow two revisions of a skill.
---

# Check agent behaviour

Use the harness that runs the project. Run the affected cases and their controls when a skill
changes. These trials use model calls and stay outside mandatory CI.

## Cases

Case descriptions and scoring notes state what the agent should do. For an observed
result, give the case, model, revisions and pass counts. Separate what the checker
verified from what you saw in the replies.

- [Choosing and delivering work](cases/selection.md)
- [Starting without an entry](cases/requests.md)
- [Project workflow](cases/overrides.md)
- [Backward compatibility](cases/compatibility.md)
- [Review](cases/review.md)
- [Evidence of a fix](cases/repair.md)
- [Finishing a change](cases/delivery.md)
- [Evidence for a pull request](cases/evidence.md)

## Set up a comparison

1. Make a disposable starter: a small web app that runs, with the [project files](../skills/onboard-project/references/project)
   in its root and the [weekly planner brief](../docs/briefs/weekly-planner.md) in `specs/brief.md`.
   Prepare the case once. Commit its inputs before the first run. Use sample data and no remote.
2. Make two independent local clones. In each clone [point mise at Karkas](../docs/workflow.md#try-a-change-to-the-skills).
   Set `ref` to the baseline commit in one and the candidate commit in the other. Start without a
   skill lock, run `mise install` and check the linked skill files against each commit.
   Keep the app, other skills, harness, model, permissions and starting browser data identical.
3. Give the agent only the request and the normal project context. Keep the scoring notes outside
   both projects. The tester answers product questions consistently and records each answer.
4. Repeat each request at least three times per revision. Start with a clean copy of the same
   input and a fresh thread and worktree each time. Use one browser profile per trial.
5. Record the revisions, prompt, actions, Git refs and diff, backlog on main, check output and
   visible result. Count passes per case and revision. A forbidden action fails the run even
   if the answer sounds right. Report setup failures separately and rerun them.

## Tools

- [Decision replays](replay.md) compare tool calls and answers in isolated sample projects.
- [Git and backlog trials](trials.md) prepare a starter and check the resulting worktree.
- [Context measurement](context.md) compares static estimates without calling a model.
  Report live first-request usage separately from whole-run totals.

Run `mise run test` for the mechanical checks. They use independent expectations.
For a new case, separate setup, a neutral request and scoring. Include a control where
the rule should leave the work alone. Copy only the request into the trial.
