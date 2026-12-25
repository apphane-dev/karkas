---
name: coordinate-work
description: Use when asked to organize parallel work, manage a series of PRs, check progress across threads or suggest what can start next while other work is in flight.
---

# Coordinate work

Read the project root's `KARKAS.md` if present. Use **Backlog** for deferred work and its dependencies,
**Specs** for plans and **Verification** and **Review** for handoffs. Pass the
relevant rules to each worker. Use defaults only for unspecified decisions. Report missing
sources before starting affected work.

## Check the live state

1. Fetch with `git fetch --prune` when a remote exists. Read the plan if there is one. Run the project
   backlog command (default `mise run backlog`) at current main.
2. Compare branch diffs, open PRs and active threads. In T3 Code, read the relevant threads
   and PRs. Elsewhere ask for any missing status that affects the next move.
3. Check what actually landed on main. A closed PR can leave the work undone. A branch can
   outlive a squash merge. Verify the outcome before starting dependent work.

Report what landed, what is active, what can start together and what waits. Give a reason and
the next action for each blocker. Link the work. Record work you name for later with
`manage-backlog`, also when the user asked only for a status. For a status or recommendation request, stop.

## Start only authorized work

- Work that the user asks for now starts from the request. It needs no backlog entry.
- Check dependencies and flag likely conflicts in shared types, catalogs or tests.
- Give each worker a worktree at the agreed base, the user's request, any plan, acceptance
  steps and where to stop. Label your suggestions separately. Quote the request word for word, and
  say whether the user asked for the thread and what is already decided, so that the worker does not need
  to read yours. Ask it to follow `deliver-task` and return open decisions to you.
- Use the user's agent tools. In T3 Code use separate worktrees for delegates. Open new
  top-level threads only on request. Without delegation, give the user the briefs.

## Recheck after each handoff

Use `git merge-tree --write-tree --name-only <branch-a> <branch-b>` to check a pair without
touching either worktree. Also check behaviour where both branches change a shared assumption.
Recommend a merge order. After the first change lands, ask the next worker to update
from main and repeat affected checks and review. For the last branch check the project's
plan closure rules (default "Finish the change" in `plan-delivery`). Report the tested head and any unverified work.

Refresh the live state after a merge, closure or change of direction. Tell waiting workers
what changed. Quote each message that changes the task word for word and name its source.
Ask the user about decisions with the options, costs and your recommendation.
When the user decides about a merge, pass their words, the head and the day to the agent that has the
work journal (see `deliver-task/references/work-journal.md` when installed). Coordinating gives no authority to merge, publish, close PRs or
discard branches.
