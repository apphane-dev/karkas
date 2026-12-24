---
name: manage-backlog
description: Use when asked what to work on next, to record, triage or clean up backlog entries, when the user puts work off, or when work turns up a defect or idea that should not be done now.
---

# Manage the backlog

The backlog holds deferred work, including future plans and declined ideas whose reason still
matters. It is never a step before work. A request starts at once with `deliver-task`. Do not add
an entry for it.

Read **Backlog** in the project root's `KARKAS.md` if present. Follow the named rules for
listing, fields, duplicates, consent and retirement. Use the defaults below only
for decisions the project leaves open. If a named source is unavailable, report it and pause
the affected step. The default format lives in `specs/backlog/README.md`.

If the project has neither that file nor a task format of its own, offer to add the format and its
reader. "Add the project files" in `onboard-project` names them. Until the user agrees, give the text
of an entry in your answer. If that skill is not installed, say so.

## Choose work

Use this when the user leaves the choice to you. Fetch with `git fetch --prune` when there is a
remote. Run the project reader (default `mise run backlog`) in a clean checkout at current main
(`origin/main` after a fetch). If either command fails, resolve the error before recommending work.

Recommend one entry from "ready", or several that touch different parts of the app when the
user wants parallel work. Say why in a sentence each. Use `deliver-task` to build one and
`coordinate-work` to plan parallel work.

## Record an entry

Apply the project's write rules to additions, edits and deletions, including during triage. A
project can require consent for every entry. Preserve its fields. By default:

- On the branch of your own task, add the entry. Name it in your report and in the pull request.
- On someone else's branch, or in a read-only request such as a review or an audit, propose the
  entry and wait for the user's answer.

1. Look for a duplicate by slug, affected location and symptom. Reuse that entry.
2. Name the file after the defect or the outcome, not after the fix.
3. For a defect, write what a person sees, how to reproduce it, why it was put off and what would
   settle it. For a planned part, write what a person will be able to do. A few lines are enough.
4. In the default format, set `worth` and `next`. The user decides `worth`. Until then it is
   `later`. When they decline an idea that is likely to come up again, use `no` without
   `next` and give the reason. `next: ready` needs `worth: yes` and means that an agent can finish
   the work without a question. If it has an open
   choice, use `decision` and name the options. Use `probe` for a measurement or trial someone can
   run now and `signal` for a specific event to wait for.

## Triage

For each entry that is not `ready`, check whether its question is answered by now: read the code
it names and the specs. Apply the project's retention rules. By default, update the entry or
delete it when obsolete. Ask about several entries in one message, each with your recommendation.

An entry with `worth: no` stays only while its reason stops someone from raising it again.

For a periodic check, compare open entries with current main. Check cited files, completed
measurements, changed requirements and waiting events. Propose corrections with evidence.
When a signal occurs, put the choice in `decision` unless the entry already specifies the
outcome. Preserve `worth` and `added`. Leave decisions, removals and delivery to the user.
