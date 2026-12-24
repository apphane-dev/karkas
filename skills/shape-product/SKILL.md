---
name: shape-product
description: Use when asked to turn a brief or an app idea into a product, or to rethink what the whole app is for. Not for a single change, even in a project without a product spec.
---

# Shape the product

Turn a brief into short specs. The parts that nobody builds yet go into the backlog. Shaping writes
no app code.

Read the project root's `KARKAS.md` if present. Use **Specs** for the brief, document owners
and identifiers, **Verification** for setup, **Backlog** for deferred work and
**Review** for handoff. Use the defaults below only for unspecified decisions. If a named
source is missing, report it before writing affected files.

By default, the brief is `specs/brief.md` or what the user wrote. See `specs/README.md` for owners.

## 1. Start from a green base

Read the project README and `AGENTS.md`. In a new project, run its setup and CI
commands, by default `mise run prepare` and `mise run ci`. Install Chromium if its browser tests need
it. If the project has no such commands yet, report the gap. Commit the tool and package locks
that setup creates. Each worktree must start with the same versions.

## 2. Talk about what the brief leaves open

Read the brief, `AGENTS.md` and the existing source. List the choices the brief does not make.

Ask the user about the open questions, as `AGENTS.md` defines them: together, in one message, each with your
recommendation. When the user delegates choices, make them within the project rules.
Leave decisions that the project reserves for the user to them.

## 3. Write the product rules

The default `specs/product.md` covers the product independently of screens and code.

- **Purpose.** Who uses the app, in what situation, and what is better for them afterwards.
- **Glossary.** The domain terms, one meaning each, with the preferred translation for each locale
  and the ambiguous synonyms to avoid. The interface and the code use these terms. Follow the
  format in `specs/README.md` when it has one. Keep the format of an existing list.
- **Rules.** What is always true, with an example for each rule that has edge cases: limits, order,
  dates, what happens to related things on delete.
- **Scenarios.** By default, give each a heading such as `## S1 Save a week`. Each is a thing a person does and the
  result they see, checkable by someone who only has the app. Include the first run with no
  data, refused input, recovery from a mistake, and coming back a day or a week later to a
  page left open, where they matter.
- **Not included.** What a reader might expect and will not get.
- **Assumptions.** Every choice the brief did not make: who made it, you or the user, and why.

Keep the brief's scope. Among rules that serve the person equally, take the one that is simplest to
explain. Rare situations, such as two open tabs or a changed clock, go under "Not included" unless
the brief asks for them. A one-page brief rarely needs more than twenty scenarios.

## 4. Write the design

In the design spec (default `specs/design.md`), decide what is expensive to change later and
leave the rest to the change that builds it.

- **Look.** A visual direction that belongs to this product, not to its category: type, colours with
  roles, density, shape, the one thing a person will remember, and what it must not look like. Give
  the values as theme tokens for light and dark. The template's theme and components are a starting
  point, not a direction.
- **Screens.** For each one: its address, its purpose, its layout on a laptop and on a phone, and how
  a person moves between screens.
- **Content and data.** For each fact, name its owner and when it changes. Distinguish content
  built into a page, data that depends on a request and live updates in the browser. For stored
  data, specify its lifetime and what happens when it cannot be read.

The empty, failed and unavailable states of one screen belong to the change that builds it: see
`design-change`.

## 5. Split the work

Split the work into parts. Use `manage-backlog` to record the ones that nobody builds yet. When the
user asked to build now, the first part needs no entry and does not wait for the others.

- Each part gives a person a usable result. A reader who follows a link to a complete article
  is one example. A customer who saves and reopens an order is another.
- Replace the sample with the smallest useful path in the first part. Add storage or a
  service only for a scenario that needs it.
- Each entry names the scenarios it delivers. Every scenario is in an entry or in the part you build now.
- Mark real dependencies between entries (default `after`). Parts without one can be built at the
  same time, but two parts that rework the same screen conflict: draw the borders between parts
  along screens where you can.
- Size a part so that one reviewer can hold its diff in their head.

## 6. Hand over

Compare the result with the brief. Check for missing or invented requirements and scenarios nobody
can verify or deliver. Show the purpose, the assumptions and the parts, and say which can start
together.

If the user asked to build, start the first part now with `deliver-task`, on the branch with the
specs. Its pull request holds the specs and the entries for the other parts. Review them there.

Otherwise follow the project review rules (default `AGENTS.md`), commit the specs and the entries
and stop.
