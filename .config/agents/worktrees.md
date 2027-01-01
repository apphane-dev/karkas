## Worktrees

Start each change in its own thread and worktree, from `main`. Run project commands only on a revision the user
trusts. If mise asks for trust, leave that decision to the user. In a trusted worktree without
`.agents/skills`, run this and read the skills there:

```sh
mise install && mise deps
```

If your harness does not list a skill after that, read `.agents/skills/<name>/SKILL.md`. Edit
`skills/<name>/`, never the links.

When an agent runs `mise run dev:site`, Astro detaches the server. Stop yours with
`nub exec --cwd site astro dev stop`.

The site tests need Chromium once per machine: `nub exec --cwd site playwright install chromium`.
