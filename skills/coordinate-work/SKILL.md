---
name: coordinate-work
description: Use when asked to organize parallel work, manage a series of PRs, check progress across threads or suggest what can start next while other work is in flight.
---

# Coordinate work

## Check the live state

1. Fetch with `git fetch --prune` when a remote exists. Read the plan and run `mise run backlog`
   from a checkout at current main. A worker's branch omits the task it claimed.
2. Compare `git worktree list`, branch diffs, open PRs and active threads. In T3 Code, read the
   relevant threads and PRs. Elsewhere ask for any missing status that affects the next move.
   Record the branch, base, head and owner for each active task in your reply.
3. Check what actually landed on main. A closed PR can leave the task undone. A branch can
   outlive a squash merge. Verify the outcome before releasing dependants. Flag stale or
   duplicate claims for the owner. Never assign a claimed task a second time.

Report what landed, what is active, what can start together and what waits. Give a reason and
the next action for each blocker. Link the work. For a status or recommendation request, stop.

## Assign only authorized work

- Group related findings that need the same files. Sequence tasks that touch the same owners,
  shared types, catalogs or tests. Start only ready tasks with independent changes.
- Give each worker a distinct named task, a worktree at the agreed base, the user's actual
  request, the plan, acceptance steps, files reserved by others and where to stop. Label your
  suggestions separately. Ask it to follow `deliver-task` and return open decisions to you.
- Use the user's agent tools. In T3 Code use separate worktrees for delegates. Open new
  top-level threads only on request. Without delegation, give the user the briefs. Confirm
  each claim before assigning more work.

## Recheck after each handoff

Use `git merge-tree --write-tree --name-only <branch-a> <branch-b>` to check a pair without
touching either worktree. Also check behaviour where both branches change a shared assumption.
Recommend an order. Have the affected owner update from main after the first change lands,
then repeat affected checks and review. For the last branch check "Finish the change" in
`plan-delivery`. Report the tested head and any unverified work.

Refresh the live state after a merge, closure or change of direction. Tell waiting workers
what changed. Ask the user about decisions with the options, costs and your recommendation.
Coordinating gives no authority to merge, publish, close PRs or discard branches.
