---
"create-karkas": patch
---

Fix the generated project's failing error and retry stories. They set mock
overrides through `parameters.msw`, which the Storybook preview-factory format
ignores; they now call `msw.use(...)` in `beforeEach`. The testing guide
describes the same pattern.
