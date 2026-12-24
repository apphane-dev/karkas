# create-karkas

Create a React project that coding agents can build and maintain, on the
[Karkas](https://github.com/apphane-dev/karkas) stack:

```bash
npm create karkas@latest my-app -- --brief brief.md
cd my-app
mise trust && mise install
```

Then open it in T3 Code or another agent harness and write "Shape the product from specs/brief.md."
[What happens next](https://github.com/apphane-dev/karkas#readme).

Use a brief suitable for the repository history. The initial Git commit includes `specs/brief.md`.
Without `--brief` you get the same project without `specs/brief.md`.

## Options

```text
create-karkas [directory] [options]

--brief <file>  Markdown that says what the app is for; implies --git
--force         replace a non-empty target directory
--git           initialize a Git repository
--no-git        do not initialize Git
--help          show help
--version       show the package version
```

The generated project uses React 19, Reatom, Feature-Sliced Design, Panda CSS, ParaglideJS, MSW,
Storybook, Vitest browser tests, Vite+, Nub, mise, hk, Fallow, and Steiger.
