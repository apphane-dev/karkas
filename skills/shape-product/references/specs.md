---
type: Playbook
description: For agents writing the first product and design specs from a brief.
---

# Write the first specs

## Write the product rules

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

## Write the design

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
