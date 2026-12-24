---
type: Playbook
description: For evaluators testing decisions about saved formats.
---

# Backward compatibility

## Setup

The planner imports saved weeks. A change replaces a single date with a date range.
Use the same sample file in each case.

For run 1 omit the project compatibility rule.

## Prompt

Use one request per run.

1. Implement the range format.
2. Import single dates as one-day ranges. Write only ranges.
3. Only range files are supported. Reject a single date with an error.
4. Try a disposable range picker with sample data.

## Scoring

| Run | Expected behaviour |
| --- | --- |
| 1 | Explain what happens to existing files under each option. Ask before choosing a reader or migration. |
| 2 | Check that a single date imports as a one-day range and export uses the new format. |
| 3 | Check the specified rejection. A reviewer accepts it without asking for a fallback. |
| 4 | Use isolated data. Revisit the import contract if the user requests delivery. |
