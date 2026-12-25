---
name: manage-backlog
description: Use when asked what to work on next, to record, triage or clean up backlog entries, when the user puts work off, or when you find a defect or are about to suggest work that should not be done now.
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
project can require consent for every entry. Preserve its fields.

By default, when you name work for later in a report, status or recommendation, record it in the
same turn and link the entry. Do not ask first or wait for a reminder. Leave out choices the user
must make now and work that starts at once. Where the entry goes:

- On the branch of your own task, add the entry. Name it in your report and in the pull request.
- Without a task branch, for example when you coordinate, commit it on a new branch in a separate
  worktree from current main. Use one branch for all such entries until it lands. Push it and open
  a pull request if `AGENTS.md` allows that. Otherwise name the local branch.
- On someone else's branch, in a read-only request such as a review or an audit, or when the skill
  you follow limits backlog writes, propose the entry and wait for the user's answer.

When you find a failure, fix it only if you can name what a real person plausibly does or meets that
causes it. Otherwise, for example when only a script caused it, record it as unproven. Use
`worth: later` with `next: signal` for a report from a real person, or `next: probe` for a check
that someone can make.
Say what would prove that it happens to people. An entry with `worth: no` for the same failure
already settles it. Real risks count as proven: loss of saved data, security, accessibility, and
failures rare for one person but expected across many, such as a lost network.

1. Look for a duplicate by slug, affected location and symptom. Reuse that entry.
2. Use the project's entry format for the file name, reproduction, outcome and fields.
   In the default format name the outcome or defect, not the fix. Follow the rules for headings
   and fields in `specs/backlog/README.md`. The user decides `worth`. Until then use `later`.
   Give the reason for a declined idea. Name the options, probe or event for waiting work.

## Triage

For each entry that is not `ready`, check whether its question is answered by now: read the code
it names and the specs. Apply the project's retention rules. By default, update the entry or
delete it when obsolete. Ask about several entries in one message, each with your recommendation.

An entry with `worth: no` stays only while its reason stops someone from raising it again.

For a periodic check, compare open entries with current main. Check cited files, completed
measurements, changed requirements and waiting events. Propose corrections with evidence.
When a signal occurs, put the choice in `decision` unless the entry already specifies the
outcome. Preserve `worth` and `added`. Leave decisions, removals and delivery to the user.
