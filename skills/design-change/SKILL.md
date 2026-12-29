---
name: design-change
description: Use before the first code edit of any change to what the app shows, what a person can do in it or what an action results in, even when nobody asked for a design.
---

# Design a change

The project's `AGENTS.md` takes precedence over this skill. If a tool, a skill or access is missing, do
what you can without it and say what was missing.

Answer the questions below and show the answers. It takes a few sentences for a small change
and every question for a new screen.

Skip it when a fix restores specified behaviour without adding states or steps, or when a
technical change is invisible to a person using the app.

## Questions

Read the specs that own the behaviour, `specs/product.md` and `specs/design.md`, related backlog
entries and the code. Choose the installed UX skills for this interaction. For a browser feature,
check support and fallbacks with `modern-web-guidance`.

Use the [design questions](references/questions.md) for product, interface and code.
Identify the user, states, owners and compatibility decision before implementation.

Read relevant records in `specs/decisions/` before proposing alternatives. Reuse the choice
unless its assumptions change, a condition for reconsideration holds or the user asks to
reconsider or change the choice.

Specs describe earlier choices and tell you what else to update. When the request differs from one,
follow the request, update the spec in the same change and say which choice it replaces. You can
start before a spec exists.

## Use the owner's choices

Apply confirmed principles within their scope. Name the trade-off and the effect you expect
on any relevant product or subsystem goal. Say how to check it. Leave an unknown baseline
unknown.

When separate owner decisions or corrections favour the same trade-off, cite them and
propose a principle with its limits. Invite confirmation separately from the current
choice. Keep the options about this case alone. Choosing one does not confirm a rule.
Until confirmed, use the pattern only to explain a recommendation. Keep working
on anything that does not depend on an open question. Record only agreed principles and goals in the owning product spec.
Neither gives permission to act.

## An open question

A question is open when the answers lead to different approaches, such as another place, other steps or
another layout, and neither the request nor the specs choose. A label or a spacing value is not one:
choose it and move on.

- **The user decides open questions.** Ask before you write code that depends on the answer. The
  user must be able to decide from the question alone, even after you explain it in chat.
  Put the goal, what you found, each approach's result and cost, and your recommendation
  with its reason in the question text. In a form, use the question field for all of this.
  Each answer option names only the choice. Offer an experiment when
  comparing the approaches requires trying them. Start `experiment` only if the user accepts, and
  pause delivery until they ask to build the chosen approach.
- **The user told you to decide.** Choose within the project rules and list the choice in the
  pull request. Respect decisions reserved for the user, including backward compatibility.
- **Another agent gave you the task.** Return the question to it.

With no open question, show the design. For an implementation request, start building without
waiting for approval. For a planning or design request, return to the plan or end with the design.

## Record

Update the owning documents with the code. Keep their identifiers and evidence links intact.
Change `specs/product.md` when a rule, a scenario or a term changes, and
`specs/design.md` when a screen, the look or stored data changes.

Save a reason if it could affect a future choice and a reader cannot infer it from the project.
Keep a short reason next to the rule. Use `specs/decisions/<slug>.md` if reversing the choice is costly
or explaining it requires comparing alternatives and their evidence.
Name the file for the question. Follow the decision record format in the project's `specs/README.md`.
Update the same record if the choice changes.
