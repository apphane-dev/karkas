---
description: For project owners deciding which defaults to keep.
title: Strong opinions
order: 6
part: shape
summary: Karkas gives agents defaults for design, delivery and review. Your repository decides which rules apply.
---

## Which decisions are yours?

Suppose you ask for a shared calendar. Sending a copy and editing together need different permissions. The agent should ask which you mean and explain what each costs. You can [try both](/docs/workflow/) or delegate the choice. If you delegate it, look for the decision in the result.

Tell the agent which [project rules](/docs/rules/) apply. You choose the models, component library and [data source](/docs/stack/). For example, “Keep our date picker. The import must still read last year's files.”

## What ships together?

Each pull request should deliver one usable result. For a calendar export, the [spec](/docs/specs/) says which dates belong in the file. The change should include the code and a way to check those dates. If import follows separately, ask how the agent will check that the round trip preserves the original plan.

## What should block approval?

- **A private event appears in the export.** Even if the export button works, the result breaks the access rule. The reviewer should follow the data into the file.
- **A test checks only the button.** It would pass with an empty file. Ask which test checks the actual dates and excludes private events.
- **The report promises more than the agent checked.** If the agent tested only a simulated service, the report must leave live access unverified.

[Review findings](/docs/review/) should explain who encounters the problem and how. Look for the [evidence](/docs/verification/) before you decide whether to merge.
