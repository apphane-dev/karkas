---
description: For authors and reviewers checking a proposed change.
title: Design and review
order: 11
part: check
summary: Check what a person can do, what a caller receives and what happens when an operation fails.
---

## Select interface guidance

Use `modern-web-guidance` before changing HTML, CSS or web APIs. Check browser support and fallbacks against the project targets.

The [mise settings for a project](https://github.com/apphane-dev/karkas/blob/main/skills/onboard-project/references/project/mise.toml) list this skill and the focused UX skills below. Install the ones that fit the interaction.

| Question                                                          | Skills                                                          |
| ----------------------------------------------------------------- | --------------------------------------------------------------- |
| Can people find the right view and see what their action affects? | `information-architecture`, `app-shell`, `ui-context-and-scope` |
| Which action stands out?                                          | `visual-emphasis-and-hierarchy`, `button-states`                |
| Can they enter and correct data?                                  | `form-design`, `notifications-and-recovery`                     |
| Does the screen stay usable while data arrives?                   | `loading-states-and-perceived-performance`, `scroll-areas`      |
| Do controls or the page move when someone clicks?                 | `micro-interactions`, `scroll-areas`                            |
| Can they complete the flow with the keyboard?                     | `wcag-accessibility`, `modal-and-overlay-patterns`              |

## Review a reachable path

Give an independent reviewer the request, base, current revision, project rules and evidence. Follow the project’s delegation policy. Inspect related code beyond the diff. If dragging preserves item order on undo, try the same action from the keyboard. Report the steps, expected result, observed result and consequence.

## Review the writing

Read each changed comment, document and UI string in every locale. Ask what a reader would lose without the comment. Check a claim against the code, a command or its source. Compare domain terms with the glossary and search the change for the synonyms to avoid. Quote the text and propose a correction.

When you point at one defect in a change, such as a bad comment, the agent looks for others like it before it answers.

A false claim or a misleading term needs a fix before approval. Wording that only reads badly is a minor finding.

## Keep tests that protect a rule

Verify a requested deletion once. A permanent assertion that a removed export or label is absent explains nothing about a current requirement.

For a public summary, supply a record with a private note and assert the exact public result. For deletion with undo, first locate the item by role and name. Delete it, check what remains, then undo and check the original order.

Follow the project’s severity rules. Recheck open findings on the current revision. Report any missing review or service check. Review repeats until the reviewer approves. After three rounds in a row without approval, the agent stops before it pushes and gives you both positions. After an approval, a fix that leaves behaviour unchanged needs no new round, unless your project requires one. See the [review instructions](/skills/review-change/) for verdicts and follow-ups.
