---
description: For project owners choosing a request for the next task.
title: Daily work
order: 8
part: work
summary: Follow one example, a weekly planner, from a request to a tested change. Start at the step that matches the request.
---

## Compare options

“Show me two ways to send my plan for the week to a friend.”

[Experiment](/skills/experiment/) uses isolated sample data. Try text and a file with the same plan. Check how a recipient reads the result. A trial ends with observations and a recommendation. Choose a direction before requesting delivery.

## Ask the agent to test an idea

“Will caching the plan let me open it in under a second on my phone? Test it on a
sample week. Keep the app unchanged.”

The agent states what result would change its recommendation. It compares the time
until you can read the week with and without caching under the same conditions.
Check which device it used. A desktop result leaves the phone question open.

## Ask for one result

“Deliver the export.”

You can start right here. No spec, plan or backlog entry has to exist first. Use a fresh thread and worktree from current main. If the request builds on specs or a plan that are not on main yet, start from their branch. [Design change](/skills/design-change/) identifies who owns each fact, what people see while data loads and how they recover from errors. [Deliver task](/skills/deliver-task/) connects that design to code, specs, checks and review. If the work was waiting in the backlog, the agent removes its entry in the same change.

Asking for the export means asking for a finished export. The agent fixes what a reviewer finds and asks again. If your project lets agents push, it opens a pull request, waits for CI and repairs what its change broke. You get the link and one state: ready, waiting for a person, or blocked by a named problem.

## How the agent splits a large change

“Add backup and restore.”

One pull request holds one change. Export can ship first. Import depends on its format. The agent builds the export and puts the import in the backlog. After you merge, ask “What can start now?” It reads the backlog on current main and recommends an entry that is ready. Request parallel work explicitly if needed.

## Limit a backlog sweep

For a list, run `mise run backlog`. To start [process-backlog](/skills/process-backlog/), use the prefix that opens your client's skill menu. Enter `/process-backlog map` or `$process-backlog map` to group entries without running checks.

Keep the same prefix for other modes. In a client that uses `/`, try these commands.

- `/process-backlog probe two printing issues` runs local checks without editing tracked files.
- `/process-backlog fix check up to three entries and fix one confirmed defect` allows one delivery.

The report lists unchecked entries so you can resume. Token use varies with each check and review.

## Review the result

When an agent takes work from the backlog, you may first see it in the final reply. Suppose a
coach sends one team's plan to its players. Hidden days belong to another team. The summary
should tell you what to review. “The export includes only visible days, so players get their
own schedule. Review the filter in the export commit.”

An investigation can leave the code unchanged. “All 12 PDF previews showed the full note.
We still need a paper copy to check whether the printer cuts it off.”

[Review change](/skills/review-change/) traces the affected paths and reports consequences. Try the result yourself too. For the import, export the plan for a week and restore it into an empty planner. Compare the dates, order and content. The user decides when to merge.
