---
description: For people who want to delegate the search for a solution and judge the result.
title: Karkas values
order: 2
part: start
summary: We want agents to work more independently. You set the direction, check the result and can revisit any decision.
---

## We value independent judgment

We count on an agent's engineering judgment. An agent can question how we framed a problem, propose another approach and explain why it disagrees with us. Agreement alone tells us nothing about the quality of a solution.

## Code does the deterministic work

Whenever the inputs and rules fully determine the result, the agent should use a program to produce it. That way, each run follows the same rules.

Suppose your project allows site previews. Ask the agent to configure CI once. With that workflow in place, CI builds a preview when a pull request opens and updates it after each push. You open the link and judge the result.

## Complexity needs a reason

Writing code has become cheap. Maintaining it is still expensive.

For every new abstraction, dependency, check or instruction, we want to know what problem it solves. We always consider what would happen if we added nothing.

## Decisions are open to question

Agents write much of the code, specs and tests. Some of their decisions may have escaped human attention.

"It's in the [spec](/docs/specs/)" and "the tests require it" are weak arguments for keeping the current behavior. We want to know who relies on it and why.

## Experiments leave room for surprises

Part of the appeal of working with agents is seeing solutions we wouldn't have thought of ourselves.

We encourage bold ideas in [experiments](/skills/experiment/). An agent can skip work that only matters when we ship. Each version still has to work well enough for someone to try it.

## We measure the outcome that matters

If we make the tests ten times faster and a developer still waits just as long for CI to finish, we haven't solved the problem.

## A report stands on its own

Someone overseeing dozens of tasks at once can hardly remember the details of each one.

A useful report reminds the reader why the work mattered, explains the problem and gives them enough information to make a decision. When we can show the result, we should.

## We look for a common cause

When an agent makes a mistake, we want to know what about the project made that mistake possible.

Sometimes it helps to change the structure of the code. Sometimes the tools or the way we work need to change. Adding another prohibition to the instructions needs a reason too.

## We expect the agent to finish the task

We expect the agent to [organize the work](/docs/workflow/), check the result, address review findings and resolve whatever it has the authority to fix.

Human attention is limited. We want to spend it on decisions that actually need a person.
