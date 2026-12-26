---
description: For authors and reviewers checking a proposed change.
title: Design and review
order: 11
part: check
summary: The reviewer checks what people can do, what callers receive and what happens on failure.
---

## How the agent selects interface guidance

Before changing HTML, CSS or web APIs, the agent consults `modern-web-guidance`. It checks support and fallbacks in the browsers your project targets.

The [mise settings for a project](https://github.com/apphane-dev/karkas/blob/main/skills/onboard-project/references/project/mise.toml) list this skill and the focused UX skills below. Install the ones that fit the interaction.

| Question                                                          | Skills                                                          |
| ----------------------------------------------------------------- | --------------------------------------------------------------- |
| Can people find the right view and see what their action affects? | `information-architecture`, `app-shell`, `ui-context-and-scope` |
| Which action stands out?                                          | `visual-emphasis-and-hierarchy`, `button-states`                |
| Can they enter and correct data?                                  | `form-design`, `notifications-and-recovery`                     |
| Does the screen stay usable while data arrives?                   | `loading-states-and-perceived-performance`, `scroll-areas`      |
| Do controls or the page move when someone clicks?                 | `micro-interactions`, `scroll-areas`                            |
| Can they complete the flow with the keyboard?                     | `wcag-accessibility`, `modal-and-overlay-patterns`              |

## How the reviewer follows an action

When your rules allow delegation, the author gives an independent reviewer the request, base, current revision, project rules and evidence. The reviewer follows the action beyond the diff. If undo restores the order after dragging, does it also work from the keyboard? Each finding gives the steps, expected and actual results, and consequence.

## How the reviewer checks writing

The reviewer reads each changed comment, document and interface string in every language. They check claims against code, commands or sources, compare terms with the glossary and look for synonyms to avoid. A finding quotes the text and suggests a correction.

When you point at one defect in a change, such as a bad comment, the agent looks for others like it before it answers.

A false claim or a misleading term needs a fix before approval. Wording that only reads badly is a minor finding.

## What a test protects

The agent verifies a requested deletion once. A permanent assertion that a removed export or label is absent explains nothing about a current requirement.

For a public summary, the agent supplies a record with a private note and checks the exact public result. A test of undo finds the item by role and name, deletes it, checks what remains and verifies the original order after undo.

The reviewer applies the project’s severity rules and rechecks open findings on the current revision. The author reports any missing review or service check. Review repeats until the reviewer approves. After three rounds in a row without approval, the agent stops before it pushes and gives you both positions. After an approval, a fix that leaves behaviour unchanged needs no new round, unless your project requires one. See the [review instructions](/skills/review-change/) for verdicts and follow-ups.
