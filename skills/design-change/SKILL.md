---
name: design-change
description: Use before the first code edit of any change to what the app shows, what a person can do in it or what an action results in, even when nobody asked for a design.
---

# Design a change

Answer the questions below and show the answers. It takes a few sentences for a small change
and every question for a new screen.

Skip it for a fix that restores specified behaviour without new states or steps, and for a technical
change that a person using the app cannot notice.

## Questions

Read **Specs** and **Backlog** in the project root's `KARKAS.md` if present. Follow the named
sources for product rules, terminology, evidence, decisions and related tasks. Use the defaults
below only where the project leaves a choice open. If a named source is missing, report it
before proceeding with the affected decision.

Read the owning specs (default `specs/product.md` and `specs/design.md`), related tasks and code.
Choose the installed UX skills for this interaction. For a browser feature, check support
and fallbacks with `modern-web-guidance` when available.

**Product**

- Who needs this, and for what? Is that written somewhere, or is it your guess?
- What is included, what is left for later, and what gets worse?
- Which domain terms does the change use? Check the project's glossary for each one, its
  translations and the synonyms to avoid. Define a missing term before you name it in UI copy or code.

**Interface**

- Where does the action start, which steps lead to the result, and where does the result show?
- Where else can someone start it? Where else does the same rule apply? Check those paths in code.
- If the action can be undone, what exact state must each affected item return to?
- What does the screen show while loading, when empty, when the action fails and when it is not
  available? Leave out a state that cannot occur.
- How does it work from the keyboard and on a phone?
- Which component, place or word in the app already does this?

**Code**

- Before adding a Reatom helper, check local code, the installed core API and
  [Reatom Reusables](https://reatom.github.io/reusables/). Read the relevant source
  and tests. Does it fit the installed version, runtime and lifecycle?
- For each fact the change needs: which file states it now? "Reuse what exists" without a file name is
  not an answer.
- For each new fact, module or type: who owns it, and why does no present owner fit?
- When does a person first need the content? What must work before scripts run? Which data
  must stay on the server?
- Do existing files, links or clients depend on the change? Find the explicit compatibility
  decision in the project rules or user request. If the answer changes the implementation
  and no decision applies, ask the user before proceeding with that part.
- Does the structure follow the code rules in `AGENTS.md`?

Specs describe earlier choices and tell you what else to update. When the request differs from one,
follow the request, update the spec in the same change and say which choice it replaces. A spec that
does not exist yet does not block the change.

## An open question

A question is open when the answers lead to different approaches, such as another place, other steps or
another layout, and neither the request nor the specs choose. A label or a spacing value is not one:
choose it and move on.

- **The user decides open questions.** Ask before you write code that depends on the answer. The
  message must make sense without the rest of the conversation: the goal, what you found, each
  approach with its result and cost, your recommendation. Offer an experiment when the
  approaches cannot be compared without trying them. Start the project's trial process
  (default `experiment`) only if the user accepts. Pause delivery until the user asks to build
  the chosen approach.
- **The user told you to decide.** Choose within the project rules and list the choice in the
  pull request. Respect decisions reserved for the user, including backward compatibility.
- **Another agent gave you the task.** Return the question to it.

With no open question, show the design. For an implementation request, start building without
waiting for approval. For a planning or design request, return to the plan or end with the design.

## Record

Update the owning documents with the code. Keep their identifiers and evidence links intact. In
the default layout, change `specs/product.md` when a rule, a scenario or a term changes, and
`specs/design.md` when a screen, the look or stored data changes. A choice that would be
expensive to reverse and looks strange without its reason goes to `specs/decisions/<slug>.md`.
