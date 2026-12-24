---
name: manage-backlog
description: Use when asked what to work on next, to record, triage or clean up backlog tasks, or when work turns up a defect or idea that should not be done now.
---

# Manage the backlog

`specs/backlog/README.md` owns the task format and the meaning of each field. `mise run backlog` lists
the tasks: what can start, what a branch already has, and what waits for whom.

## Choose work

Fetch with `git fetch --prune` when there is a remote. Run `mise run backlog` in a clean checkout
at current main (`origin/main` after a fetch). The command reads task files from the checkout.
If either command fails, resolve the error before recommending work.

Recommend one task from "ready", or several that touch different parts of the app when the
user wants parallel work. Say why in a sentence each. Use `deliver-task` to build one and
`coordinate-work` to organize parallel assignments.

## Record a task

1. Look for a duplicate by file name and by the words of the symptom. Add to that task instead.
2. Name the file after the defect or the outcome, not after the fix.
3. Write what a person sees or cannot do, how to reproduce it, and what is known about the cause. Two
   lines are enough.
4. Set `worth` and `next`. `next: ready` means that an agent can finish the task without a question. If
   it has an open choice, it is `decision`, and the task names the options. Use `probe` for
   a measurement or trial someone can run now and `signal` for a specific event to wait for.

Record a finding on the branch where you found it. Tell the user about each task you add.

## Triage

For each task that is not `ready`, check whether its question is answered by now: read the code it
names and the specs. Then change the task, or delete it when the code made it pointless. The user
decides `worth`. Ask about several tasks in one message, each with your recommendation.

A task with `worth: no` stays only while its reason stops someone from raising it again.

For a periodic check, compare open entries with current main. Check cited files, completed
measurements, changed requirements and waiting events. Propose corrections with evidence.
When a signal occurs, put the choice in `decision` unless the task already specifies the
outcome. Preserve `worth` and `added`. Leave decisions, removals and delivery to the user.
