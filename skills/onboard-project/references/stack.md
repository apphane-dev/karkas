---
type: Reference
description: For setup agents creating an app or configuring a Reatom project.
---

# Choose a stack

For an empty repository, recommend a stack from the brief or the request and wait for the
user's choice. [Our options](https://github.com/apphane-dev/karkas/blob/main/docs/stack.md) are Astro
for static pages, a Reatom app for browser state, and server rendering for request-specific HTML.
Then create the smallest app that runs: one page and one browser test of what a person sees there.
Ignore `.var/` in the first commit, and point the build, test results, reports and caches there as
[Generated files](project/AGENTS.md#generated-files) describes.
Define the tasks `dev`, `test:run`, `validate` and `ci` for it. Use the package manager
that the user names, or Nub as in the template at `project/mise.toml`. Put its install and every
other setup step, such as generated types or Git hooks, in `[deps]` with `auto = true`, so that
`mise deps` prepares a checkout.
Record the choices and their reasons in the project README. Keep development credentials out of Git.

For a Reatom project, offer the skills `reatom`, `reatom-async` and `reatom-review` from
`github:reatom/reatom`, at the ref of the installed major version. Point agents to
[Reatom Reusables](https://reatom.github.io/reusables/) before they write a helper. Check how the project manages editable source, with jsrepo
or by copying from a pinned revision. Leave installation to the task that needs the code.
