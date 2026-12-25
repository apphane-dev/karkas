---
description: For project owners deciding which defaults to keep.
title: Strong opinions
order: 6
part: shape
summary: Karkas gives agents defaults for design, delivery and review. Your repository decides which rules apply.
---

## How work starts

- **Keep decisions in the repository.** The brief preserves the original request. Product specs own the rules and scenarios. Design owns screens, states and storage. Link to the document that owns each fact.
- **Let the request drive, not the spec.** This is [not spec-driven development](/docs/specs/#this-is-not-spec-driven-development). Ask for the change you want. No spec or backlog entry has to exist first. The agent updates the spec in the same pull request as the code.
- **Work in T3 Code.** Karkas is built for it and may depend on its threads, worktrees and reviews. In another tool some steps may not work.
- **Start each task in a fresh thread and worktree.** T3 Code runs the work. Ask for parallel tasks when you need them.
- **Ask about decisions that change the implementation.** Explain the consequences and recommend an option. Handle routine details independently. Report choices the user delegated.
- **Decide compatibility explicitly.** For saved data, shared links and APIs, follow the project rule or the user's decision. If the choice affects the code and remains open, ask before implementing that part.
- **Keep experiments disposable.** Compare alternatives with the same sample data. Agree on the result before changing the product contract.

- **Finish what was asked.** A request for a change covers checks, review and, when permitted, the pull request and CI. The agent asks about open questions and continues work that does not depend on the answers. It stops earlier for a missing permission, or for a review or check that it cannot settle.

## What ships together

- **Deliver one usable outcome per pull request.** For several PRs, record dependencies and a combined acceptance scenario. For backup and restore, check that the restored notes have the same dates, order and text.
- **Keep specs and code in the same change.** If the work was waiting in the backlog, remove its entry too. Close a plan after its final acceptance check. Git preserves the history.
- **Keep generated files in `.var/`.** Builds, reports, screenshots and caches go to one folder that Git ignores and anyone may delete. Whoever adds a tool points its output there in the same change. [The rule](https://github.com/apphane-dev/karkas/blob/main/skills/onboard-project/references/project/AGENTS.md#generated-files) names the exceptions, such as `node_modules`.
- **Design failure and recovery before coding.** Specify the empty, loading and failed states. Keep controls steady as data arrives. Give people an undo action or ask before an action loses data.
- **Make every action work on a phone and with a keyboard.** Use native controls where possible. Check browser support and fallbacks. Choose the component library for the interaction.

## How we write application code

The [stack](/docs/stack/) determines which rules apply.

- **Static sites deliver readable HTML.** Build content and navigation for each locale. Check the main path with scripts off. Add client code only where an interaction needs it.
- **Start in the page.** In Reatom apps, the page owns route state, forms and filters. Move a block to a widget when several pages use it. Entities own domain rules and data. Shared code stays independent of the domain.
- **Derive state once.** Use a computed value for a derived fact and a named action for an intent. An effect needs a trigger, an owner and a cleanup point. Keep reactive objects stable across renders.
- **Give views a narrow job.** React renders the Reatom model. Native JSX binds it to DOM nodes. Keep focus and node identity during edits. For SSR, give each request its own frame and send only public state to the browser.
- **Validate data where it enters the system.** Parse files, URLs and responses once. Use types that exclude invalid combinations. Exercise REST fixtures through the real client. Enforce access rules on the server.
- **Check [Reatom Reusables](/docs/stack/#reatom-reusables) before writing a helper.** Read the source and tests for a matching pattern. Check the installed core version and cleanup requirements. Adopt only the code your scenario needs.
- **Justify new abstractions.** Name the requirement and check the existing code and library API before adding a helper, dependency or option.

## How we write

These rules apply to every stack. They live in the Writing section of `AGENTS.md`.

- **No comment by default.** Write one only for a fact that a reader needs and cannot work out from the code, its history, an error message or a document. A needless comment does more harm than a missing one.
- **Prose states checked facts.** Start with what the reader needs. Give a number its source and mark an assumption. Cut praise that would fit any product and closing summaries that repeat the text.
- **Each text has a reader.** UI copy tells people what they can do or what happened. Contributor documents name files and commands. Write each language directly.
- **One word has one meaning.** The project owns a [glossary](/docs/specs/#keep-a-glossary) with definitions, preferred translations and synonyms to avoid. Specs, UI copy and code use its terms.

A command checks the structure of the glossary. A reviewer judges the writing. See [who checks what](/docs/verification/#writing-rules).

## What reviewers block

- **Reproduce the defect.** Record the input, expected result and actual result. Repeat the same steps after the fix. Diagnose a broken selector or failed setup separately.
- **Every assertion must catch a current regression.** Verify a requested deletion once. An assertion that only proves a retired export is gone blocks approval by default. For a privacy rule, give the export a private record and check the exact public result.
- **Check the transition.** Locate the item before deleting it. Check which items remain and what undo restores. Wait for a visible result.
- **Follow the behaviour beyond the diff.** If drag and drop preserves order on undo, try the keyboard path too. A reachable blocker keeps its severity in unchanged code.
- **Use an independent reviewer when permitted.** Give each finding a location and a consequence. Recheck open findings on the current revision. Report gaps in review and evidence. The user controls publication and merging.

## Set your own rules

Put engineering boundaries in `AGENTS.md`. Use [KARKAS.md](/docs/rules/) to point skills to your task reader, specs, verification and review policy. Change the corresponding task or configuration when you change a [CI check](/docs/verification/). Editing an instruction alone leaves the automated check in place.
