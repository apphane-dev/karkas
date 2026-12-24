# {{project-title}}

Review the checkout before trusting it. In T3 Code, use Worktree mode and run Prepare
in each trusted worktree. From a terminal, run the following commands.

```sh
mise trust && mise install
mise run prepare
nub exec playwright install chromium
mise run ci
mise run dev
```

Open the printed URL. Use `mise run preview` to check a production build. Set `-p <port>`
for a fixed port. Stop only the server you started.

Commit `nub.lock` and `mise.lock` before opening parallel tasks. The agent instructions
are in [AGENTS.md](AGENTS.md). [Specs](specs/README.md) describe the product.
Ask `onboard-project` to configure the stack, local commands and optional PR template.
Edit [KARKAS.md](KARKAS.md) to choose the backlog, spec, verification and review rules.
Ask the agent to shape the product from your brief, or ask for a change. Run `mise run backlog`
to see deferred work.
