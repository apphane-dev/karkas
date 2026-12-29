---
description: For teams recording requirements or postponing work.
title: Specs and backlog
order: 9
part: work
summary: Specs say what the app must do and why. You do not write one to get a feature. The agent updates them together with the code.
---

## This is not spec-driven development

In spec-driven development (SDD) you write a detailed spec first, and the agent turns it into a plan, tasks and code. The spec drives. In Karkas your request drives, and the spec records what you agreed the app must do.

- **Ask in one sentence.** Say you have a notes app. "People should be able to share a note" is enough. The agent asks about the choices that lead to different features, builds the change and updates the spec in the same pull request.
- **Nothing is generated from a spec.** Editing `product.md` does not change the app. The file has rules and scenarios, with no code or build steps in it.
- **A spec cannot refuse a change.** It records earlier choices and shows what else to update. If you now want something else, the agent changes the spec too.

In a new product the first change starts the specs. They describe the app, including agreed parts that are still in the backlog. After that, each change updates them.

### Why we work this way

- **You learn details by building.** A long spec written before the code is full of guesses that look like decisions. When two ways to share a note are hard to compare on paper, [try both](/skills/experiment/) and tell the agent which one you prefer.
- **Two full descriptions drift apart.** If the spec repeats what the code already says, someone has to keep both correct. We keep what the code cannot tell you: the rule, the scenario and the reason for a costly decision.
- **A spec proves nothing.** `mise run check:specs` finds broken links and unknown scenarios. It cannot tell whether the app does what the text says. Browser scenarios and [review](/skills/review-change/) check the app itself.

Plans and backlog entries are temporary. The agent removes them in the change that completes the work.

## Where the agent records each fact

| Under `specs/`                 | What belongs there                                          |
| ------------------------------ | ----------------------------------------------------------- |
| `brief.md`                     | Original request, unchanged                                 |
| `product.md` or `product/*.md` | Purpose, glossary, product rules, assumptions and scenarios |
| `design.md`                    | Screens, states and stored data                             |
| `changes/<slug>.md`            | Outcome, order and combined acceptance for several PRs      |
| `decisions/<slug>.md`          | Choices that are costly to reverse or need a comparison     |
| `backlog/<slug>.md`            | Work left for later, or a "no" with its reason              |

Each Markdown document has one top-level title. The agent defines each scenario once, in a product heading with a positive number such as `## S1 Save a note`. It refers to the scenario by ID, formats literal examples as code and uses relative links to documents and headings.

## When the same choice comes up again

Suppose you chose private copies for drill sheets and match reports. For a season summary,
the agent can suggest a principle. “Send player reports as files so the coach picks
the recipients. Send a new copy after each edit.” You can confirm it, narrow it to one
team or decide just this case.

You can also set a goal. “On the team phone, open a 30-page report offline in under
two seconds.” The agent records how to measure it and links the first measurement
when available. A faster download alone cannot show that the report opens sooner.

Both sections in the product spec are optional. The agent records what you agree to.
A trial result alone cannot change a rule or give the agent new permissions.

## How the agent records a decision

The agent records a reason if it could affect a future choice and a reader cannot infer it from the project. A short explanation goes next to the rule.

If a choice is costly to reverse or needs a comparison of alternatives and evidence, the agent writes a separate record in `specs/decisions/<slug>.md`. The filename identifies the question. In a notes app, the agent can refer to `specs/decisions/note-storage.md` as `dec:note-storage`. The record might read as follows.

- **Context.** People write on trains and often lose their connection.
- **Decision.** The app saves notes on the device so people can write offline.
- **Alternatives.** Saving only on the server requires a connection. Syncing copies adds conflicts that people must resolve.
- **When to reconsider.** People need to edit the same note on two devices.

Before proposing another approach, the agent looks up the record and checks what changed. You can ask for a different choice at any time. The agent updates the same file and links to the evidence. Git keeps the history.

## How the agent maintains the glossary

The agent defines domain terms in `product.md`. When the list makes the rules hard to read, the agent moves it to `specs/glossary.md`. The marker above the table tells the checker where to look. Here is an example for a weekly planner.

```md
<!-- glossary -->

| Term | Meaning                             | ru      | Avoid        |
| ---- | ----------------------------------- | ------- | ------------ |
| Week | Seven days that start on a Monday   | Неделя  | sprint, plan |
| Note | Text that a person adds to one week | Заметка | memo         |
```

Headings and terms use the language of the specs. The first two columns give the term and its meaning. Each translation has a column headed by its language code, such as `ru` or `pt-BR`. A single-language project skips these columns. The last column lists synonyms to avoid.

Each term has one row. Within a language, a translation belongs to one term. A word to avoid for one term can be the name of another. The check skips a table without the marker, so an existing list can stay as it is.

## What goes into the backlog

The backlog holds deferred work. It is something real that nobody is doing now, or a decision not to do it, with the reason.

**It is not a step before work.** Ask for a change in the prompt and the agent starts. Nothing has to be in the backlog first, and the agent does not add an entry for what you asked.

You rarely write an entry yourself. The agent adds one, and tells you about it, when:

- it finds a defect outside the change it is making;
- a review finding is real, but fixing it now costs more than it gives;
- it suggests work for later in a report or a status;
- you say "later";
- an idea first needs your choice, a measurement or an event;
- you say no to an idea that will come up again;
- a new product or a large change has parts that nobody is doing yet.

During a review the agent only proposes an entry and waits for your answer. An entry does not reserve work for anyone. Git shows who is doing what.

The agent removes the file when it completes the work or when the reason no longer helps anyone.

## How an entry looks

An agent was adding a way to share a note. It noticed a problem that the request did not cover, and left this in `specs/backlog/shared-note-loses-long-text.md`.

```md
---
worth: later
next: signal
added: 2026-01-31
---

# A shared note loses long text

Write a note of 5000 characters and share it. The copy ends in the middle of a sentence.
Nobody has reported it, and most notes are short. Fix it when someone loses text.
```

A "no" is worth keeping too. Without it, the next review suggests the same thing again. This one is `specs/backlog/two-people-edit-one-note.md`.

```md
---
worth: no
added: 2026-01-31
---

# We will not let two people edit one note together

A copy covers what people asked for. Editing together needs accounts and a server,
and the app keeps notes on the device. Look at this again if it gets accounts.
```

The agent names the file after the problem and follows [the heading format](https://github.com/apphane-dev/karkas/blob/main/skills/onboard-project/references/project/specs/backlog/README.md#format). It explains how to reproduce the problem, why it can wait and what would change the decision.

- **worth** is `yes` for accepted work, `later` when nobody has decided, and `no` for a declined idea.
- **next** says what the entry waits for. `decision` is your choice, `probe` is a measurement or a trial, `signal` is an event. `ready` means that an agent can finish it without a question. A declined idea has no `next`.
- **after** is optional. It names entries that must land first, without file extensions and separated by commas. Cycles and declined entries are errors.
- **added** is the original date, `YYYY-MM-DD`. It never changes.

## Read the backlog

Ask "What should I work on?" or run `mise run backlog` on current main. It groups the open entries by `next` and leaves out the declined ones. An entry that names others in `after` waits until they land. If one of those files is on neither the checkout nor main, it counts as done, so a typo can make work appear ready.

See [which errors the checks catch](/docs/verification/) before you rely on the list.
