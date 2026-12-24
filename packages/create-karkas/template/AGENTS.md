# Agent instructions

`specs/` says what the app must do and what is left to do. Start with [its map](specs/README.md).

## Process

| When                                                     | Skill             |
| -------------------------------------------------------- | ----------------- |
| there is a brief or an idea, and no product spec         | `shape-product`   |
| a change to what the app shows or does                   | `design-change`   |
| trying alternatives before choosing one                  | `experiment`      |
| dividing a change into several pull requests             | `plan-delivery`   |
| organizing work or checking several branches             | `coordinate-work` |
| building a single task for delivery                      | `deliver-task`    |
| choosing, recording or sorting work                      | `manage-backlog`  |
| judging someone's change                                 | `review-change`   |
| testing the whole app against the spec                   | `accept-app`      |
| checking existing code and screens for a class of issues | `audit-product`   |
| investigating repeated agent mistakes                    | `improve-process` |

**Who decides.** The user decides open questions: those whose answers lead to different approaches. Ask
early, all at once, with a recommendation. Decide details yourself. When the user says to decide
yourself, ask nothing and list your choices in the result. Merging, publishing and deleting stored data
are always the user's decision.

**Who reviews.** An agent that did not write the change reviews it, on a model from another vendor when
one is available: a model misses its own mistakes. Delegating this review needs no permission. Use what
your harness offers:

- In T3 Code, use `delegate_task` with `role: "review"`. Take the model from `orchestrator_capabilities`.
- Elsewhere, use a subagent with a fresh context, or another agent's command line.

When only your own model is available, say so in the result. Never report a review that did not happen.

**Parallel work.** One task has one worktree and one agent. Start more threads or subagents only when the
user asks for parallel work. Tasks that touch the same files go one after another.

**Worktrees.** Run project commands only on revisions the user trusts. In a trusted worktree
without `.agents/skills`, run `mise install && mise run prepare` and read the skill there.
If mise requires explicit trust, leave that decision to the user.

## Stack

| Concern                          | Choice                                                          |
| -------------------------------- | --------------------------------------------------------------- |
| State, processes, routing, forms | Reatom (`@reatom/core`, `@reatom/react`)                        |
| View                             | React 19 through `reatomComponent`, without React's own hooks   |
| Styles                           | Panda CSS with tokens in `theme/`                               |
| Interface text                   | ParaglideJS catalogs in `messages/`                             |
| Code layout                      | Feature-Sliced Design, checked by Steiger                       |
| Tests                            | Storybook stories run by Vitest in Chromium, driven by kahraman |
| Network in tests and development | MSW handlers beside each entity                                 |
| Tasks and tools                  | mise, nub, Vite+, hk, Fallow                                    |

The components in `src/shared/components/ui` and the library under them are a convenience, not a
choice this project defends. Keep, restyle or replace them as the design needs.

There is no server. An app that needs none stores its data in the browser, and then neither MSW
nor sign-in has a reason to stay.

For user data, set `withLocalStorage({ key, time })` with the intended lifetime in milliseconds.
Reatom 1001.3.0 defaults to 2,147,483,647 ms. After about 25 days without a write, a fresh
read returns the initial value even if the record is still in the browser.

## Commands

- `mise run dev -p <port>` starts the app. Pick a free port and stop the server when done.
- `mise run test:run <file>` runs the tests in one file.
- `mise run validate` fixes format and lint, then runs every check. Run it before you finish a change.
- `mise run backlog` lists the work that is left.
- `mise tasks` lists the rest.

Read the Reatom skill before you write state and the kahraman skill before you write stories.
`.storybook/README.md` describes the test setup.

mise installs the skills from the `[skills]` entries in `mise.toml` and links them into
`.agents/skills` and `.claude/skills`. Do not edit the links. To add a skill of this project, write
`skills/<name>/SKILL.md`, add `[skills.<name>]` with `source = "path:skills/<name>"`, and run
`mise install`.

## Where code goes

Imports point down: `app` → `pages` → `widgets` → `entities` → `shared`. Slices of one layer do not
import each other. A slice is imported through its `index.ts`.

- Start in the page. Code that one route uses stays in that route's page, however large.
- `widgets` holds a block that two or more pages use.
- `entities` holds a domain concept: its data, rules, storage and actions. No form or route state.
- `shared` knows nothing about the domain.

## Code rules

**One owner for each fact.** A condition, limit, name or derived value is stated once, by the part
it describes. Before you write one, look for the file that states it now. Derive with `computed`
instead of storing a copy.

**Actions say what they do.** The caller picks the intent by calling a named action or passing an
argument. An action reads state to carry out that intent, never to guess it. Toggle and undo are
fine: state defines them.

**Routes own the address.** Only route modules read or change the URL. Models return outcomes, and
the route or component that called decides where to go.

**No invalid combinations.** Types and props accept only what the domain has. Use a tagged union in
place of flags that depend on each other. Parse data from outside, such as storage, files and
the URL, once, at the boundary.

**Effects are a last resort.** Respond to input in its handler. Derive state with `computed`. An
effect, subscription or observer needs a requirement that neither covers, an owner and an end.

**Stable reactive objects.** Create atoms and actions in modules, factories or component setup,
never inside a `computed` or a render.

**Need before machinery.** Before you add a helper, wrapper, option or dependency, name the
requirement and why the library or the present code does not meet it. "More robust" is not a
requirement. Read the library's API before you replace a part of it.

**Comments say what code cannot.** Write why, or a fact from outside the file. Delete a comment
that repeats the next line.

## Tests

- A test checks behaviour a person or a caller depends on. Name the regression that turns it red;
  if there is none, do not write it.
- Find elements by role and accessible name. When that is hard, fix the markup.
- Expected values are literals, not results of the code under test.
- Before you check that something is gone, check that it was there.
- Wait for a visible change, never for a time.

## Interface

- Every action works from the keyboard and on a phone.
- Text uses the words of `specs/product.md`, tells people what they need and says nothing about the
  implementation. All of it comes from the catalogs, in every locale.
- Content that arrives late does not move what a person may be about to press.
- An action that loses data can be undone, or asks first.

## Documents

Documents describe the app without history or comparison with earlier code. Multi-PR plans go in
`specs/changes/`. Each task has one backlog file.
When code changes, correct the documents that describe it in the same change.
