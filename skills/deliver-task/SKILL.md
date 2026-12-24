---
name: deliver-task
description: Use when asked to build, fix or finish something in the app through to a reviewed branch or pull request, including "take the next task" and a named backlog task.
---

# Deliver a task

One task, one branch, one pull request. For a request that needs several PRs, use `plan-delivery`
first. A request to try alternatives belongs to `experiment`.

## 1. Take it

- Work in your own worktree or branch, up to date with the main branch. Never on the main branch.
- For a backlog task, follow "Choose work" in `manage-backlog` to check current main. Take the
  named task or the best one from "ready". When the named task is unavailable, explain why
  and settle that with the user first. Check its plan and prerequisites on main.
- Before design or code, save the task text and commit just the deletion of its file on your
  branch. Other worktrees in this clone now see the claim. For separate clones, push the
  claim when authorized or tell the coordinator before anyone selects more work.
  Recheck claims from current main. Resolve competing claims with the owners before continuing.
- When resuming your own parked task, verify the claim on main and continue on the claiming
  branch. Skip the ready check and deletion only for that claim.
- A request that is not in the backlog needs no task file.

## 2. Design it

Use `design-change`. Resolve open questions before writing dependent code. If the user
chooses an experiment, leave the delivery branch parked and tell the coordinator who holds it.

## 3. Build it

1. Build the whole path: storage, state, interface, texts in every locale, and the states from the
   design.
2. Cover each scenario with a story test that does what the person does and checks what they see. Put
   rules with edge cases in unit tests with literal expected values. For a defect, see the test fail
   first.
3. Open the running app and perform the scenarios at a laptop and a phone width. Look at it: overlap,
   cut-off text, weak contrast. When the change stores data, reload and check again.
4. Remove what the change makes unused.
5. If this is the last task of a plan, follow "Finish the change" in `plan-delivery`.
6. Run `mise run validate` and fix what it reports. Never disable a rule, lower a threshold or skip a
   test to pass. When a check is wrong for this project, fix the check and say why in the pull request.

## 4. Get it reviewed

Commit, then ask for a review as `AGENTS.md` describes. Give each reviewer the repository path,
base and head commits, intent, scope and check results. Do not argue your case in the brief.

Use one general `review-change` reviewer. On the first pass add a focused review for each
affected area below, within the project's delegation rules and budget:

- Changes to reactive state, persistence or actions: use `reatom-review` when installed.
- Visible changes, interaction or text: use the interface rules and the relevant scenarios.
- Other areas: use specialists the project names for the affected code.

Run reviews sequentially unless parallel work is authorized. If a specialist is unavailable,
give the general reviewer those checks and report the gap. A specialist checks only its area.

Keep one list across reviewers. Record the reviewed head, reviewer, severity, location and
outcome of each finding. Verify each finding and check for the same defect across the diff.

- It is real: make the smallest fix. Prefer deleting to adding.
- It is wrong: answer with a file and line, a test or a command output.
- It is real but does not belong here: record it with `manage-backlog`.

Ask again only when a blocker or a `should` was open or behaviour changed. Include the general
review and only the specialists with open findings or changed code in their area. Give them the
open findings and the new changes. After three rounds without approval, stop and give the user
both sides.

## 5. Hand it over

Update the branch from the main branch. If that changed code, repeat checks and review the
affected changes before handoff. When another branch is
in progress, check it with `git merge-tree --write-tree --name-only HEAD <branch>`, which changes nothing. Name the
files that conflict and the merge order you recommend.

Push and open a pull request when the project has a remote and the user's request or `AGENTS.md` allows it.
Otherwise leave the branch and say so.

The description says what a person can do now, the choices you made yourself, what you checked and
where, what you could not check, and the backlog tasks you added. Include or link the review
list with fixes, deferrals and reasons for declining findings. Attach screenshots of a visible change
at both widths.

The user merges, unless they told you to.
