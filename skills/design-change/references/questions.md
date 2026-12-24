---
type: Playbook
description: For designers and agents checking an interaction before implementation.
---

# Design questions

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
