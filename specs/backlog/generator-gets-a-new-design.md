---
worth: yes
next: decision
added: 2026-12-24
---

# The user decides what the create-karkas command does

The [generator today](../product.md#the-generator-today) combines small slices and picks a React SPA with local
data when nobody chooses a stack. That default is a placeholder. `create-karkas` may change freely.

Decide first:

- Does it create new projects only, or does it also add Karkas to an existing repository?
- Does it ask about the stack, or does an agent choose the stack from the brief?
- Which stacks stay, and what is the default?
- How much sample code does a new project need, if an agent replaces it in the first change?

Then update the product spec, the setup form and the guide together.
