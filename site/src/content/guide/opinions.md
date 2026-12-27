---
description: For project owners deciding which defaults to keep.
title: Strong opinions
order: 6
part: shape
summary: Karkas gives agents defaults for design, delivery and review. Your repository decides which rules apply.
---

## How work starts

- **Decisions stay in the repository.** The agent links to the original request in the brief, rules and scenarios in the product specs, and screens, states and storage in the design.
- **Let the request drive, not the spec.** This is [not spec-driven development](/docs/specs/#this-is-not-spec-driven-development). Ask for the change you want. No spec or backlog entry has to exist first. The agent updates the spec in the same pull request as the code.
- **Work in T3 Code.** Karkas is built for it and may depend on its threads, worktrees and reviews. In another tool some steps may not work.
- **Start each task in a fresh thread and worktree.** Ask for parallel tasks when you need them.
- **You decide what changes the result.** You can answer each question without reading the chat. The question explains the goal, what the agent found, what each option gives you and what it costs. The agent says which option it recommends and why. The buttons name only the choices. The agent handles routine details and lists the choices you delegated.
- **Compatibility needs a decision.** For saved data, shared links and APIs, the agent follows the project rule. If the choice affects the code and the rule leaves it open, the agent asks you first.
- **Experiments stay separate.** The agent compares alternatives on the same sample data. You choose a result before the agent changes the product contract.

- **The agent sees the work through.** A request for a change covers checks, review and, when permitted, the pull request and CI. The agent asks about open questions and continues work that does not depend on the answers. It stops earlier for a missing permission, or for a review or check that it cannot settle.

## What ships together

- **One usable outcome per pull request.** For several PRs, the agent records dependencies and a combined acceptance scenario. For backup and restore, it checks that the restored notes have the same dates, order and text.
- **Specs change with the code.** The agent removes the backlog entry when it delivers the work and closes the plan after the final acceptance check. Git keeps the history.
- **Generated files go in `.var/`.** Builds, reports, screenshots and caches go to one folder that Git ignores and anyone may delete. Whoever adds a tool points its output there in the same change. [The rule](https://github.com/apphane-dev/karkas/blob/main/skills/onboard-project/references/project/AGENTS.md#generated-files) names the exceptions, such as `node_modules`.
- **Recovery is part of the design.** Before coding, the agent describes what people see with no data, during loading and on failure. Controls stay in place as data arrives. People can undo a destructive action or must confirm it first.
- **Every action works on a phone and with a keyboard.** The agent checks browser support and fallback options. It prefers native controls and picks a component library to suit the interaction.

## How agents write application code

The [stack](/docs/stack/) determines which rules apply.

- **Static sites deliver readable HTML.** The agent builds content and navigation for each language, checks the main path with scripts off and adds client code only for interactions that need it.
- **Pages own local state.** In Reatom apps, routes, forms and filters belong to the page. The agent extracts a widget when several pages use it. Entities own domain rules and data. Shared code stays independent of the domain.
- **Each derived value has one definition.** The agent uses a computed value for a derived fact and a named action for an intent. Reactive objects survive renders. Each effect has a trigger, an owner and a cleanup point.
- **Views display the model.** React renders the Reatom model. Native JSX binds it to DOM nodes. The agent checks that edits preserve focus and node identity. For SSR, each request gets a separate frame and only public state reaches the browser.
- **Validation happens at entry.** The agent parses files, URLs and responses once, uses types that exclude invalid combinations and tests REST fixtures through the real client. The server enforces access rules.
- **Existing helpers come first.** Before writing a helper, the agent checks [Reatom Reusables](/docs/stack/#reatom-reusables), reads the source and tests, and checks the core version and cleanup requirements. It takes only what the scenario needs.
- **New abstractions need a reason.** Before adding a helper, dependency or option, the agent names the requirement and checks the project code and library API.

## How we write

These rules apply to every stack. They live in the Writing section of `AGENTS.md`.

- **Each message stands on its own.** You can return after a week and see what the work is for. In an update the agent explains what it learned and what comes next. In the final reply it shows how to check the result. If you asked for a change to the wording, you can read an example right there.
- **No comment by default.** The agent comments only on a fact a reader needs and cannot infer from the code, its history, an error message or a document.
- **Prose states checked facts.** The agent starts with what the reader needs, cites sources for numbers and marks assumptions. It cuts generic praise and repetitive summaries.
- **Each text has a reader.** UI copy tells people what they can do or what happened. Contributor documents name files and commands. The agent writes each version for its readers.
- **One word has one meaning.** The project owns a [glossary](/docs/specs/#how-the-agent-maintains-the-glossary) with definitions, preferred translations and synonyms to avoid. Specs, UI copy and code use its terms.

A command checks the structure of the glossary. A reviewer judges the writing. See [who checks what](/docs/verification/#writing-rules).

## What reviewers block

- **A fix needs a reproduction.** The agent records the input, expected and actual results, then repeats the steps after the fix. It diagnoses broken selectors and setup failures separately.
- **Each assertion protects a current requirement.** The agent verifies a requested deletion once. A permanent check for a removed export alone blocks approval by default. For privacy, the agent tests the exact public result with a record that contains private data.
- **Transitions matter.** A deletion test finds the item first, waits for a visible change and checks what remains and what undo restores.
- **Review extends beyond the diff.** If undo restores order after a drag, the reviewer checks the keyboard path too. A reachable blocker keeps its severity in unchanged code.
- **Review is independent.** When permitted, the agent asks another agent for review. The reviewer names the location and consequence of each issue, rechecks open findings on the current revision and reports gaps. You control publication and merging.

## Set your own rules

You set the engineering rules. The agent records them in [AGENTS.md](/docs/rules/) with links to the task reader, specs, checks and review policy. For a [CI check](/docs/verification/) to change, the agent also updates the task or configuration that runs it.
