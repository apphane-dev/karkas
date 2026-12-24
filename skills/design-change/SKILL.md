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

Read `specs/product.md`, `specs/design.md`, the backlog tasks about the same place, and the code.

**Product**

- Who needs this, and for what? Is that written somewhere, or is it your guess?
- What is included, what is left for later, and what gets worse?

**Interface**

- Where does the action start, which steps lead to the result, and where does the result show?
- What does the screen show while loading, when empty, when the action fails and when it is not
  available? Leave out a state that cannot occur.
- How does it work from the keyboard and on a phone?
- Which component, place or word in the app already does this?

**Code**

- For each fact the change needs: which file states it now? "Reuse what exists" without a file name is
  not an answer.
- For each new fact, module or type: who owns it, and why does no present owner fit?
- Does the structure follow the code rules in `AGENTS.md`?

Specs describe earlier choices. They tell you what else to update, and are not by themselves a reason
to refuse a change.

## An open question

A question is open when the answers lead to different approaches, such as another place, other steps or
another layout, and neither the request nor the specs choose. A label or a spacing value is not one:
choose it and move on.

- **The user decides open questions.** Ask before you write code that depends on the answer. The
  message must make sense without the rest of the conversation: the goal, what you found, each approach
  with its result and cost, your recommendation. Offer an experiment when the approaches cannot
  be compared without trying them. Start `experiment` only if the user accepts. Pause delivery
  until the user asks to build the chosen approach.
- **The user told you to decide.** Choose, and list the choice in the pull request.
- **Another agent gave you the task.** Return the question to it.

With no open question, show the design. For an implementation request, start building without
waiting for approval. For a planning or design request, return to the plan or end with the design.

## Record

During delivery, change `specs/product.md` when a rule or a scenario changes, and `specs/design.md` when a screen, the look
or stored data changes. Do it in the same pull request as the code. A choice that would be expensive to
reverse and looks strange without its reason goes to `specs/decisions/<slug>.md`.
