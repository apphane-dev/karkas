---
description: For project owners choosing a request for the next task.
title: Daily work
order: 8
part: work
summary: Follow one example, a weekly planner, from a request to a tested change. Start at the step that matches the request.
---

## Shape the product

“Build a weekly planner that keeps my work on this device.”

[Shape product](/skills/shape-product/) turns a brief into a glossary, rules, scenarios and design. The parts that nobody builds yet go into the backlog. The agent groups open choices that change the approach. If you ask it to decide, check its assumptions. Keep the original brief intact.

## Compare options

“Show me two ways to send my plan for the week to a friend.”

[Experiment](/skills/experiment/) uses isolated sample data. Try text and a file with the same plan. Check how a recipient reads the result. A trial ends with observations and a recommendation. Choose a direction before requesting delivery.

## Split work that needs several changes

“Plan backup and restore in separate pull requests.”

[Plan delivery](/skills/plan-delivery/) records the order and combined acceptance scenario. Export can ship first. Import depends on the format. If you say “build the export now”, the work starts at once and only the import waits in the backlog. A single pull request needs no plan. [Manage backlog](/skills/manage-backlog/) keeps the backlog current. [Coordinate work](/skills/coordinate-work/) checks dependencies, active branches and shared files. It recommends work. Request parallel work explicitly if needed.

## Deliver one result

“Deliver the export.”

You can start right here. No spec, plan or backlog entry has to exist first. Use a fresh thread and worktree from current main. If the request builds on specs or a plan that are not on main yet, start from their branch. [Design change](/skills/design-change/) identifies who owns each fact, what people see while data loads and how they recover from errors. [Deliver task](/skills/deliver-task/) connects that design to code, specs, checks and review. If the work was waiting in the backlog, the same change removes its entry.

Asking for the export means asking for a finished export. The agent fixes what a reviewer finds and asks again. If your project lets agents push, it opens a pull request, waits for CI and repairs what its change broke. You get the link and one state: ready, waiting for a person, or blocked by a named problem.

## Review and accept

[Review change](/skills/review-change/) traces the affected paths and reports consequences. [Accept app](/skills/accept-app/) runs the product scenarios against the built app. For the final import task, export the plan for a week and restore it into an empty planner. Compare the dates, order and content. Close the plan with the final change. The user decides when to merge.

## Maintain the project

Ask [audit product](/skills/audit-product/) to check a class of defects across screens. For example, look for controls that move when data arrives. Use [improve process](/skills/improve-process/) when the same mistake recurs. Try the proposed rule on the original task and an unrelated control.
