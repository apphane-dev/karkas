---
"create-karkas": patch
---

Update kahraman to 0.6.0 in the generated project. Test locators search the whole
document body by default, and `.within('global')` is removed: use a plain locator
for toasts, or `.within(document.body)` inside an `I.scope` / `I.within` block.
The Storybook preview clears leftover toasts before each story.
