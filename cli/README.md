# create-karkas

Create a project with agent instructions, six process skills and commands for checking specs and reading the backlog. The project starts without an application. Choose the stack with the `onboard-project` skill.

Use Node.js 24 or later. Pick an empty directory. With mise 2026.12.17 or later installed, run

```sh
npm create karkas@latest my-project
cd my-project
```

Review the files in `.config/mise/`. If you trust them, run `mise run init`. This installs the project tools, installs the package with Nub, links the skills and checks the specs. Commit `nub.lock` with the project files.

## Agent instructions

Edit project decisions in `.config/agents/project.md`. To omit interface rules, move
`.config/mise/conf.d/agents-frontend.toml` out of `conf.d`. Run `mise dot apply "$PWD/AGENTS.md"`
from the project root. This replaces the whole file. Commit it with its sources so agents
can read the rules before setup.

## Local mise

On macOS or Linux with Bash and curl, you can keep mise and its tools in the project.

```sh
npm create karkas@latest my-project -- --local-mise
cd my-project
```

Review `bin/mise` and the files in `.config/mise/`. The launcher trusts the project directory. Run `./bin/mise run init` and `./bin/mise run backlog`. Rebuild the rules with `./bin/mise dot apply "$PWD/AGENTS.md"`. Git ignores the launcher and its data.

## React starter

Use `npm create karkas@0.1.0` for the React starter with a demo app.
