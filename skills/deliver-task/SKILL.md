---
name: deliver-task
description: Use when asked to build, fix or finish something in the app, including "take the next task" and a named backlog entry.
---

# Deliver a task

The project's `AGENTS.md` takes precedence over this skill. If a tool, a skill or access is missing, do
what you can without it and say what was missing.

Deliver one change per pull request. If a request is too large for one, split it into parts that
each leave a usable app. Build the first and record the others in the backlog.

A request to build a change is a request to finish it. Continue through checks, review, the pull
request and CI. Ask about open questions as `design-change` describes, and continue work that does
not depend on the answer.

## 1. Start the task

- Work in a separate thread and worktree, on your own branch from current main. If the request builds
  on specs or a plan that have not landed, start from their branch.
- A request is enough to start. Do not add a backlog entry for it.
- For "take the next task", run `mise run backlog` on current main. Take one ready entry and say why
  you chose it. If a decision or a prerequisite blocks an entry, explain what it needs.
- For a `process-backlog` handoff, check the entry and its prerequisites on the actual starting
  commit before accepting. If you cannot confirm the same task is still eligible, decline
  without starting. Return the handoff ID, starting commit and decision to the coordinator.
  Explain any refusal.
- Work from the brief you got. Do not read the thread that started you. Ask that agent for a missing fact.

## 2. Design it

Use `design-change`. Resolve open questions before writing dependent code.

Check backward compatibility for technical changes too. If the change affects saved data, shared
links or an API and neither the request nor a project rule settles compatibility, ask the user before you write that part.

## 3. Build it

For a defect, reproduce the wrong result before the fix. Record the input, expected result and
actual result. A broken selector, setup or runner leaves the question open. Fix the check and
retry. Repeat the same steps after the fix. Report any gaps in this evidence.

Identify which calls reached real services, which used fixtures and what you could not verify.
For an affected goal, compare the outcome with the baseline and target under the same
conditions. Report the check and any missing evidence. Ask before spending a separate budget.

Do not fix an unrelated defect here. Record it in the backlog on this branch, as
`specs/backlog/README.md` describes. Real risks aside, do the same with a failure that you find and
that lacks a plausible cause.

1. Build the path from the source of the content or data to the visible result in each locale.
   Include the states from the design.
2. Exercise each scenario through the interface and check the visible result. In a Storybook
   project, write a story. In a project with standalone Playwright tests, add the scenario to
   `tests/`. Use unit tests with literal expectations for rules with edge cases. Each assertion
   catches a current regression that the other checks miss. Verify a requested removal once in the
   diff, build or search results, without a permanent test.
3. Open the running app and perform the scenarios at a laptop and a phone width. Look at it: overlap,
   cut-off text, weak contrast. When the change stores data, reload and check again.
4. Remove what the change makes unused. Reread the changed comments, documents and UI copy
   against the project's writing rules.
5. If the change completes a backlog entry, remove its file in the same change. For the last part of a
   plan, run its combined scenario and remove the plan.
6. Run `mise run validate` and fix the failures that this change caused. For any other failure, show
   that the base fails too and report it. Never disable a rule, lower a threshold or skip a test to pass.
   When a check is wrong for this project, fix the check and say why in the pull request.
7. If project problems slowed you down, record up to two that cost you the most time in the
   backlog, even if you found a workaround. Add evidence to a matching entry. Say what happened,
   how to reproduce it and what it cost, such as three retries. Never guess elapsed time.
   Keep reporting all unrelated defects. If you edit the backlog, rerun `mise run validate`.

For each product with an observable change, check that CI builds the preview and updates
its link or command when the PR opens and on each push. Automate missing steps within
the project's permissions. If blocked, add or update a backlog entry with the constraint
and what would unblock setup. Link it in **Try it**.
Test the simplest available path with sample data and give the steps to the reviewer.

## 4. Get it reviewed

Commit the work. Run `mise run linked-docs <base>` against the target branch. Read the listed
lines. Commit corrections and repeat for the new head before review.

Run the [review loop](references/review.md) until the reviewer approves.

A person's remark about the change is a finding too, at any step. Before you fix or answer any
finding, look for the same defect across the whole change.

### Weigh a fix that adds a mechanism

Before you build it, say who meets the defect, what must happen for that and what they lose. A test that
forces the defect shows that it is possible, not that anyone gets there.

- Build the fix when you can name what a person plausibly does that causes the defect.
- Build it for a rare case too when that is a real risk: loss of real data, security, accessibility, a
  result that cannot be undone, or something rare for one person but expected across many.
- Otherwise defer it. Record the reason and what would reopen the question in the backlog.

## 5. Hand it over

Write for someone who missed the request and the chat. Open with the user's goal and why it
matters. For delegated, scheduled or backlog work, name the source too. Answer each question
in the reply itself. Use links for details. Respect a request for just one fact.

For each change, explain the choice, reason and effect. Show how to try it and what to expect.
If the user needs to judge wording or behaviour, include a verified example in the reply.
Point to the decision to review and its commit or file, even for local work.
Report investigations separately. Give the question, evidence, conclusion, limits and
what would settle any open question.

Update the branch from main. If that changed code, repeat the affected checks and the review.

Check what a push or pull request publishes. Get permission for any automatic publication.
Push and open a pull request when the user's request or `AGENTS.md` allows it. That covers later pushes
to the same pull request. Otherwise hand over the local branch. If `AGENTS.md` records no answer, ask
whether agents may push, open pull requests and publish evidence there, and offer to record it.

The description says what a person can do now, the choices you made yourself, what you checked and
where, what you could not check, and the backlog entries you added. For data changes, state what each
affected version can read and write, whether migration is needed and how to recover if the change
fails. Include or link the review list with fixes, deferrals and reasons for declining findings.
Add the [evidence](#evidence).

### Let the user try it

Use **Try it** to explain what to try, the access and data needed and what to expect.
Point to the preview that CI maintains. Keep revision-specific commands out of the description.
For local work or blocked automation, give the tested local command and what to open
when available. Otherwise explain what prevented access.
For an internal change with nothing to try, explain why the checks suffice.

On opening the PR and after each push, wait for CI. Follow its link or run its command.
Check the served revision, installed package or local checkout against the current head.
Try the changed behaviour and report the result and verified revision in the handoff.
Report a missing, stale or unverified required preview as blocked.

### Stay with the pull request

Wait until CI finishes, with the watcher of your harness. Check each failure and
each review comment against the current commit. [Weigh a fix that adds a
mechanism](#weigh-a-fix-that-adds-a-mechanism) here too.

- For a defect that this change caused, commit the fix or the backlog entry on the task branch.
  In either case, repeat the affected checks and the review above. If you have permission to push,
  push the commit and update the evidence.
- For a failure with another cause, show the evidence, such as the same failure on the base. A second
  run that passes proves nothing about the cause. Name the failure in the report. Do not fix it here or
  add a commit for it. Report a failure that you cannot explain as unresolved.
- After three follow-up pushes that still need another fix, stop and explain why.

Then read the live pull request. It is ready when it is open, up to date with its base and mergeable,
its required checks pass, each required preview is verified, an independent reviewer approved it
and every review that the host requires is in. Do not wait for a person's review.

Stop there. Report the link, the head commit, any changes since the last reviewed commit and one
state: ready, waiting for a named person, or blocked by a named problem.

Merge only when the user directly tells you to. Never turn on automatic merging.

## Evidence

Publish a separate `linked-docs` artifact when the PR opens and after each push. Run the task
for the pushed commit against the PR base. Include the
[review results](references/evidence.md#linked-documents) even when the list is empty.

Collect and publish results as [the evidence rules](references/evidence.md) describe. On GitHub, use the
[artifact commands](references/github-pr-artifacts.md).
