---
description: For authors and reviewers checking a proposed change.
title: Design and review
order: 11
part: check
summary: A review should cover what people can do, what callers receive and what happens on failure.
---

## Which skills apply to an interface change?

Before changing HTML, CSS or web APIs, the agent should check support and fallbacks in the browsers your project targets. If `modern-web-guidance` is installed, the agent should use it for this check. If it is missing, the agent should report that and run the checks it can.

The [mise settings for a project](https://github.com/apphane-dev/karkas/blob/main/skills/onboard-project/references/project/mise.toml) list this skill and the focused UX skills below. Install the ones that fit the interaction.

| Question                                                          | Skills                                                          |
| ----------------------------------------------------------------- | --------------------------------------------------------------- |
| Can people find the right view and see what their action affects? | `information-architecture`, `app-shell`, `ui-context-and-scope` |
| Which action stands out?                                          | `visual-emphasis-and-hierarchy`, `button-states`                |
| Can they enter and correct data?                                  | `form-design`, `notifications-and-recovery`                     |
| Does the screen stay usable while data arrives?                   | `loading-states-and-perceived-performance`, `scroll-areas`      |
| Do controls or the page move when someone clicks?                 | `micro-interactions`, `scroll-areas`                            |
| Can they complete the flow with the keyboard?                     | `wcag-accessibility`, `modal-and-overlay-patterns`              |

## What to check beyond the diff

When your rules allow delegation, the author should give an independent reviewer the request, base, current revision, project rules and evidence. The reviewer should trace the whole action. If undo restores the order after dragging, does it also work from the keyboard? Each finding should give the steps, expected and actual results, and consequence.

## What to check in the text

The reviewer should read each changed comment, document and interface string in every language. Claims need support from code, commands or sources. A skill can require a review. To verify that review, check the verdict and commit. The reviewer should compare terms with the glossary, including synonyms to avoid. Each finding should quote the text and suggest a correction.

When you point at one defect in a change, such as a bad comment, the agent should look for others like it before it answers.

A false claim or a misleading term needs a fix before approval. Wording that only reads badly is a minor finding.

## What a test protects

The agent should verify a requested deletion once. A permanent assertion that a removed export or label is absent explains nothing about a current requirement.

For a public summary, a useful test supplies a record with a private note and checks the exact public result. A test of undo finds the item by role and name, deletes it, checks what remains and verifies the original order after undo.

## When review stops

Each round takes at least one model run. By default, after three rounds in a row without approval, the agent must stop before pushing and show you both positions. You can set a different limit or require review loops only on request in [your project rules](/docs/rules/). See [review-change](/skills/review-change/) for verdicts and follow-ups.
