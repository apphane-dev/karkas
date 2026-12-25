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
commands. The defaults are `mise run prepare` if that task exists and `mise deps` otherwise, then
`mise run ci`. Install Chromium if its browser tests need it. If the project has no such commands
yet, report the gap. Commit the tool and package locks that setup creates.
Each worktree must start with the same versions.

## 2. Talk about what the brief leaves open

Read the brief, `AGENTS.md` and the existing source. List the choices the brief does not make.

Ask the user about the open questions, as `AGENTS.md` defines them: together, in one message, each with your
recommendation. When the user delegates choices, make them within the project rules.
Leave decisions that the project reserves for the user to them.

## 3. Write the specs

Follow the [product and design checklist](references/specs.md). Cover the brief, terms,
rules, verifiable scenarios, limits and assumptions. Decide the visual direction,
screens and data ownership. Leave individual interactions to `design-change`.

## 4. Split the work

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

## 5. Hand over

Compare the result with the brief. Check for missing or invented requirements and scenarios nobody
can verify or deliver. Show the purpose, the assumptions and the parts, and say which can start
together.

If the user asked to build, start the first part now with `deliver-task`, on the branch with the
specs. Its pull request holds the specs and the entries for the other parts. Review them there.

Otherwise follow the project review rules (default `AGENTS.md`), commit the specs and the entries
and stop.
