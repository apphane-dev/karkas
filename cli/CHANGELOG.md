# create-karkas

## 0.3.0

### Minor Changes

- cf1425f: Project owners can record principles and measurable goals in the product spec. Owners confirm a general rule separately from a single choice. The skills tell agents to check claims against the agreed measure. To adopt the guidance in an existing project, ask the agent to compare the installed template with your `AGENTS.md` and `specs/README.md`. A package upgrade leaves local copies intact.

### Patch Changes

- 04292ba: New projects include all nine Karkas values in `AGENTS.md`. In an existing project, ask
  `onboard-project` to add the missing values and keep local rules. When you request a
  `verify-app` skill, the agent puts repeatable checks in tests and explains when to run them.
- ef5fc4d: `onboard-project` recommends Changesets and staged npm publishing for packages without a release process.

## 0.2.0

### Minor Changes

- Set up project rules, skills and commands in an empty directory. Choose an application stack with `onboard-project`. For the React starter, run `npm create karkas@0.1.0`.
- Use `--local-mise` to install mise inside the project on macOS or Linux.
