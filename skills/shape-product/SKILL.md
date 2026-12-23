---
name: shape-product
description: Use when a project has a brief or an app idea but no product spec yet, or when the user wants to rethink what the whole app is for.
---

# Shape the product

Turn a brief into specs and a backlog that anyone can pick work from. Write no app code.

The brief is `specs/brief.md` or what the user wrote. `specs/README.md` says what each document owns.

## 1. Start from a green base

In a new project, run `nub exec playwright install chromium` and `mise run ci`. Then commit what the setup and this run created, such as `mise.lock` and
`.storybook/storybook.lock`. Otherwise each parallel task creates its own copy, and they conflict.

## 2. Talk about what the brief leaves open

Read the brief, `AGENTS.md` and the existing source. List the choices the brief does not make.

Ask the user about the open questions, as `AGENTS.md` defines them: together, in one message, each with your
recommendation. Decide the rest yourself. When the user said to decide everything, ask nothing.

## 3. Write `specs/product.md`

It says nothing about screens, components or code.

- **Purpose.** Who uses the app, in what situation, and what is better for them afterwards.
- **Vocabulary.** The domain words, one meaning each. The interface and the code use these words.
- **Rules.** What is always true, with an example for each rule that has edge cases: limits, order,
  dates, what happens to related things on delete.
- **Scenarios.** Numbered `S1`, `S2`, … Each is a thing a person does and the result they see,
  checkable by someone who only has the app. Include the first run with no data, refused input,
  recovery from a mistake, and coming back a day or a week later to a page left open, where they
  matter.
- **Not included.** What a reader might expect and will not get.
- **Assumptions.** Every choice the brief did not make: who made it, you or the user, and why.

Keep the brief's scope. Among rules that serve the person equally, take the one that is simplest to
explain. Rare situations, such as two open tabs or a changed clock, go under "Not included" unless
the brief asks for them. A one-page brief rarely needs more than twenty scenarios.

## 4. Write `specs/design.md`

Decide what is expensive to change later and leave the rest to the task that builds it.

- **Look.** A visual direction that belongs to this product, not to its category: type, colours with
  roles, density, shape, the one thing a person will remember, and what it must not look like. Give
  the values as theme tokens for light and dark. The template's theme and components are a starting
  point, not a direction.
- **Screens.** For each one: its address, its purpose, its layout on a laptop and on a phone, and how
  a person moves between screens.
- **Data.** For each fact the app keeps: which slice owns it, how it is stored, and what happens when
  stored data cannot be read. Name the parts of the template the app removes.

The empty, failed and unavailable states of one screen belong to the task that builds it: see
`design-change`.

## 5. Fill the backlog

Split the work into tasks in the format of `specs/backlog/README.md`.

- A task is a working path from storage to interface that leaves the app usable, never a layer.
- The first task removes the template's sample screens and puts the app shell, the theme and the
  smallest useful path in place.
- Each task names the scenarios it delivers. Every scenario is in a task.
- Use `after` for a real dependency. Tasks without one can be built at the same time, but two tasks that rework
  the same screen conflict: draw the borders between tasks along screens where you can.
- Size a task so that one reviewer can hold its diff in their head.

## 6. Hand over

Get a review as `AGENTS.md` describes, with the brief as the measure: what is missing, what was
invented, which scenario cannot be checked, which one no task delivers.

Commit the specs and the backlog. On a branch, tasks can start once it is merged: say so. Then show the user the purpose, the assumptions and the task list,
and say which tasks can start now. Do not start one unless the user asked for it.
