# create-karkas

Create an Astro site or a Reatom app with specs, a backlog, agent skills and browser checks.

```bash
npm create karkas@latest my-app -- --app spa --view react --backend convex --brief brief.md
cd my-app
mise trust && mise install
mise run prepare
```

Then open it in T3 Code or another agent harness and write "Shape the product from specs/brief.md."
[What happens next](https://github.com/apphane-dev/karkas#readme).

Use a brief suitable for the repository history. The initial Git commit includes `specs/brief.md`.
Without `--brief` you get the same project without `specs/brief.md`.

## Options

```text
create-karkas [directory] [options]

--app <mode>    astro (static), spa or ssr (React)
--view <view>   react or jsx (@reatom/jsx, SPA only)
--backend <api> none, rest-msw or convex
--brief <file>  Markdown that says what the app is for; implies --git
--force         replace a non-empty target directory
--git           initialize a Git repository
--no-git        do not initialize Git
--help          show help
--version       show the package version
```

The defaults are SPA, React and local data. Astro builds static HTML.
It takes no view and only accepts `none` for the backend. SSR uses React.

```bash
npm create karkas@latest site -- --app astro
npm create karkas@latest planner -- --app spa --view jsx --backend rest-msw
npm create karkas@latest portal -- --app ssr --backend convex
```

[Choose the slices](https://github.com/apphane-dev/karkas/blob/main/docs/slices.md)
and see which checks each project runs. Commit the lockfiles after setup.
