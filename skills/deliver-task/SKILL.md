---
name: deliver-task
description: Use when asked to build, fix or finish something in the app, including "take the next task" and a named backlog entry.
---

# Deliver a task

Read the project root's `KARKAS.md` if present. Follow its four sections and the sources
they name. Use the defaults below only for decisions the project leaves open. If a named
source is unavailable, report it and pause the affected step. The file grants no permissions.

Deliver one change per pull request. Use **Specs** for larger changes
(default `plan-delivery`) and trials (default `experiment`).

A request to build a change is a request to finish it. Unless the user sets an earlier end,
continue through checks, review and, when permitted, the pull request and CI. At any step, ask
about open questions as `design-change` describes. Continue work that does not depend on the answer.

## 1. Start the task

- Use a separate thread and worktree by default. Start from current main and work on your
  own branch. If the request builds on specs or a plan that have not landed, start from their
  branch. Never work on main itself.
- A request is enough to start. It needs no backlog entry, plan or spec first. Do not add an entry for it.
- For "take the next task", follow "Choose work" in `manage-backlog`. For a backlog entry, read it
  and check that its prerequisites are on main. If a decision or prerequisite blocks the work,
  explain what it needs.
- Record the request in the [work journal](#work-journal). Work from the brief you got. Do not read the
  thread that started you to look for more context. If a fact is missing, ask that agent for it.

## 2. Design it

Check backward compatibility even for technical changes. Follow the project rule or explicit
request for this change. If keeping support, breaking it or migrating would lead to different
code and the choice is open, ask the user before implementing that part.

Use `design-change` with the documents named in **Specs**. Resolve open questions before writing
dependent code. If the user chooses an experiment, pause delivery.

## 3. Build it

For a defect, reproduce the wrong result before the fix. Record the input, expected result and
actual result. A broken selector, setup or runner leaves the question open. Fix the check and
retry. Repeat the same steps after the fix. Report any gaps in this evidence.

Use **Verification** for the test tools, environments, commands and evidence. Follow its
procedure in place of the corresponding checks below. Identify which calls reached real
services, which used fixtures and what you could not verify. When the project offers
`mise run verify`, use it to record CI results for the committed revision. Keep logs and
screenshots local until you publish them as "Evidence" below describes.

Do not fix an unrelated defect here. Record it with `manage-backlog` on this branch.
Real risks aside, do the same with a failure that you find and that lacks a plausible cause.

1. Build the path from the source of the content or data to the visible result in each locale.
   Include the states from the design.
2. Exercise each scenario through the interface and check the visible result. In a Storybook
   project, write a story. In a project with standalone Playwright tests, add the scenario to
   `tests/`. Follow the project instructions for checks at the server or HTTP boundary.
   Use unit tests with literal expectations for rules with edge cases. Keep an extra assertion only
   for a current regression the other checks miss. Verify a requested removal once in the diff,
   build or search results. Do not write a permanent test just to prove the deletion.
3. Open the running app and perform the scenarios at a laptop and a phone width. Look at it: overlap,
   cut-off text, weak contrast. When the change stores data, reload and check again.
4. Remove what the change makes unused. Reread the changed comments, documents and UI copy
   against the project's writing rules (default "Writing" in `AGENTS.md`).
5. If the change completes a backlog entry, close it under **Backlog**. By default, remove its file
   in the same change. For the last part of a plan, close the plan under **Specs** (default
   "Finish the change" in `plan-delivery`).
6. Run the required checks (default `mise run validate`) and fix the failures that this change
   caused. For any other failure, show that the base fails too and report it. Never disable
   a rule, lower a threshold or skip a test to pass. When a check is wrong for this project,
   fix the check and say why in the pull request.

## 4. Get it reviewed

Commit the work. Follow **Review** for when to start a review, who reviews each area, severity,
comment checks, replies and when to stop. Unless it says otherwise, review, fix and ask again
until the reviewer approves. Respect delegation limits. Give reviewers the project rules,
repository path, base and head commits, intent, scope, check results and the path to the evidence.
If the project keeps the [original prompt](references/evidence.md#original-prompt-and-transcript), give them the checked
copy too.

A person's remark about the change is a finding too, at any step. Before you fix or answer any
finding, look for the same defect across the whole change.

For defaults, follow the [review loop](references/review.md) from reviewer selection
through fixes and follow-ups. Stop before pushing after three consecutive rounds without
approval. A limit never grants approval.

## 5. Hand it over

Update the branch from main. If that changed code, repeat the affected checks and apply the
review policy before handoff.

Before every push, prepare the snapshot of the [work journal](#work-journal).

Push and open a pull request when the project has a remote and the user's request or `AGENTS.md` allows it.
That covers later pushes to the same pull request. Otherwise hand over the local branch and say so.
If there is a remote and no recorded answer, ask in the handoff whether agents may push their own
branches, open and update pull requests and publish evidence there. Offer to record the answer in
`AGENTS.md`.

Use the project's PR and evidence rules. By default, the description says what a person can do
now, the choices you made yourself, what you checked and where, what you could not check, and
the backlog entries you added. For data changes, state what each affected version can read and
write, whether migration is needed and how to recover if the change fails. Include or link the
review list with fixes, deferrals and reasons for declining findings. Add the evidence as
described below.

### Stay with the pull request

Wait until CI finishes, with the watcher of your harness if it has one. Check each failure and
each review comment against the current commit.

- For a defect that this change caused, fix it, repeat the affected checks and the review above,
  then push and update the evidence.
- For a failure with another cause, show the evidence, such as the same failure on the base. A second
  run that passes proves nothing about the cause. Name the failure in the report. Do not fix it here or
  add a commit for it. Report a failure that you cannot explain as unresolved.
- After three follow-up pushes that still need another fix, stop and explain why.

Then read the live pull request. It is ready when it is open, up to date with its base and mergeable,
its required checks pass, an independent reviewer approved it and every review that the host requires is
in. Do not wait for a person's review.

Stop there. Report the link, the head commit, any changes since the last reviewed commit and one
state: ready, waiting for a named person, or blocked by a named problem. Say so if the project has
no CI or you could not wait for it.

Merge only when the user directly tells you to. Never turn on automatic merging. When the user
decides about the merge, [record it](#work-journal) first.

## Evidence

Use [reporting and publication rules](references/evidence.md) when collecting evidence,
sharing a checked prompt or updating the pull request. Read [artifact commands](references/github-pr-artifacts.md)
for GitHub. Check permission and privacy before each upload. Keep optional texts private
unless individually enabled. Obtain any required human approval for each version.

### Work journal

Follow [journal events and commands](references/work-journal.md) from the start.
Check privacy before recording. Append only the request, changes to it and a person's
merge decisions. Never publish the journal. Publish a snapshot only when enabled.
