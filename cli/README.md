# create-karkas

Create a project with agent instructions, six process skills and commands for checking specs and reading the backlog. The project starts without an application. Choose the stack with the `onboard-project` skill.

Use Node.js 24 or later. Pick an empty directory. With mise 2026.12.17 or later installed, run

```sh
npm create karkas@latest my-project
cd my-project
mise run init
```

`mise run init` installs the project tools and the Karkas package, links the skills and checks the specs. Check that the project commit includes `nub.lock`.

## Agent instructions

Tell the setup agent which rules you want. It should record your decisions in
`.config/agents/project.md` and rebuild `AGENTS.md`. Check that the commit includes
the sources and the generated file so agents can read the rules before setup.

For an optional manual rebuild, run `mise dot apply "$PWD/AGENTS.md"` from the project root.
This replaces the whole file. To omit interface rules, move
`.config/mise/conf.d/agents-frontend.toml` out of `conf.d` before rebuilding.

## Local mise

On macOS or Linux with Bash and curl, you can keep mise and its tools in the project.

```sh
npm create karkas@latest my-project -- --local-mise
cd my-project
./bin/mise run init
./bin/mise run backlog
```

The launcher trusts the project directory. For a manual rebuild, use `./bin/mise dot apply "$PWD/AGENTS.md"`. Git ignores the launcher and its data.

## React starter

Use `npm create karkas@0.1.0` for the React starter with a demo app.
