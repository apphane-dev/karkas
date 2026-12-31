---
description: For project owners choosing a request for the next task.
title: Daily work
order: 8
part: work
summary: Follow one example, a weekly planner, from a request to a tested change. Start at the step that matches the request.
---

## Compare options

“Show me two ways to send my plan for the week to a friend.”

[Experiment](/skills/experiment/) calls for isolated sample data. Try text and a file with the same plan. Check how a recipient reads the result. Look for observations and a recommendation. Choose a direction before requesting delivery.

## Ask the agent to test an idea

“Will caching the plan let me open it in under a second on my phone? Test it on a
sample week. Keep the app unchanged.”

Before the test, the agent should say what result would change its recommendation.
Compare how long it took before you could read the plan with and without caching under the same conditions.
Check which device it used. A desktop result leaves the phone question open.

## Ask for one result

“Deliver the export.”

You can start right here. No spec, plan or backlog entry has to exist first. Use a fresh thread and worktree from current main. If the request builds on specs or a plan that are not on main yet, start from their branch. [Design change](/skills/design-change/) asks the agent to identify who owns each fact, what people see while data loads and how they recover from errors. [Deliver task](/skills/deliver-task/) covers code, specs, checks and review. If the work was waiting in the backlog, the agent should remove its entry in the same change.

The agent should check each finding and fix confirmed defects in the export. If it disagrees, look for evidence. It must request another review if a finding blocked approval or the behaviour changed.

With permission to push and open a pull request, the agent should wait for CI and fix failures caused by the change. Look for the PR link and its status. Is it ready, waiting for someone or blocked? Who or what is holding it up?

## When a change needs several pull requests

“Add backup and restore.”

One pull request holds one change. Export can ship first. Import depends on its format. The agent could build the export and put the import in the backlog. After you merge, ask “What can start now?” Check the recommendation against the ready entries on current main. Request parallel work explicitly if needed.

## Limit a backlog sweep

For a list, run `mise run backlog`. To start [process-backlog](/skills/process-backlog/), use the prefix that opens your client's skill menu. Enter `/process-backlog map` or `$process-backlog map` to group entries without running checks.

Keep the same prefix for other modes. In a client that uses `/`, try these commands.

- `/process-backlog probe two printing issues` requests local checks without editing tracked files.
- `/process-backlog fix check up to three entries and fix one confirmed defect` allows one delivery.

The report should list unchecked entries so you can resume. Token use varies with each check and review.

## Review the result

When an agent takes work from the backlog, you may first see it in the final reply. Suppose a
coach sends one team's plan to its players. Hidden days belong to another team. The summary
should tell you what to review. “The export includes only visible days, so players get their
own schedule. Review the filter in the export commit.”

An investigation can leave the code unchanged. “All 12 PDF previews showed the full note.
We still need a paper copy to check whether the printer cuts it off.”

[Review change](/skills/review-change/) asks the reviewer to trace the affected paths and report consequences. Try the result yourself too. For the import, export the plan for a week and restore it into an empty planner. Compare the dates, order and content. The user decides when to merge.
