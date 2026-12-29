# Keep Nub as the default package manager

## Context

The package manager sets the lockfile format and workspace layout for Karkas and its project
template. CI must flag [unreviewed install scripts](../../docs/tooling.md#dependency-build-scripts).
Installation time matters when it delays CI or an agent starting work in a new worktree.

## Decision

Use Nub in Karkas and recommend it for [new projects](../../skills/onboard-project/references/stack.md#choose-a-stack)
unless the user chooses another manager. Keep Node for scripts and tests.

Keep `pnpm-lock.yaml` in the Karkas workspace so dependency update tools can recognize the
lockfile. Nub 0.11.5 uses the same pnpm v9 format under both names. Its migration command warns
that automated updaters may not regenerate `nub.lock`. Renaming the file would also require
changing the CI cache keys and the inputs to `mise deps`.

Nub [fails the install](#install-script-review) when a dependency adds a script that needs review.
Bun installed packages faster, but we saw no consistent gain in
[full CI runs](#what-installation-speed-buys-us) or [worktree setup](#what-delays-worktree-preparation).

## Alternatives

We tested Bun as the package manager with Node still running scripts and tests.
Bun would need a separate CI check to distinguish scripts we denied from those awaiting review.

### Install script review

In a test registry, both managers ran the allowed script and blocked the denied and unknown scripts.
Nub named the unknown package and exited with code 1 (`ERR_NUB_IGNORED_BUILDS`).
Bun reported two blocked scripts and exited with code 0. Its output pointed to
`bun pm untrusted` for the package names.

### What installation speed buys us

On a two-vCPU Linux VM, Nub 0.11.5 and Bun 1.4.4 installed the same 253 package versions from
Karkas at `49f1666`. Both used Node 26.15.1 for the checks. Each tool ran first in half the pairs.

| Median elapsed time | Runs per tool | Nub | Bun |
| --- | ---: | ---: | ---: |
| Frozen install with an empty package cache | 6 | 4.58 s | 1.70 s |
| Frozen install from cache into an empty directory | 6 | 0.496 s | 0.144 s |
| Cached install and `mise run ci` | 4 | 26.66 s | 28.26 s |

Each tool finished first in two of the four CI pairs. The cached install saved 0.352 seconds with Bun.
Browser test times alone varied by about four seconds.

### What delays worktree preparation

On a Linux workstation with warm caches, we timed Git worktree creation and
[`mise install && mise deps`](../../t3.json) until the last worktree was ready. Each cell gives
both runs in seconds. We reversed the order of the tools for the second run.

| Worktrees started together | Nub | Bun |
| --- | ---: | ---: |
| 1 | 13.5, 18.3 | 12.9, 15.1 |
| 4 | 130.0, 56.7 | 35.1, 34.4 |
| 8 | 61.4, 119.3 | 99.8, 154.2 |

Machine load varied. In all four groups of eight, the last process spent over 95% of its time in
`mise install`. Even with all tools installed, mise 2026.12.19 refreshes the command launchers
called shims. Concurrent processes waited for the same exclusive lock on the user’s shims directory.
The lock snapshots show contention but do not measure the wait. The package manager runs later,
during `mise deps`.

With the required tools already installed, Git and `mise deps` alone prepared eight worktrees
in 13.5 and 8.3 seconds with Nub, and 9.6 and 7.0 seconds with Bun. This control covers only a
machine with the required versions. It leaves open how to detect missing or changed tools.

## When to reconsider

Revisit the choice if any of these conditions holds.

- Bun can fail CI on unreviewed scripts while accepting explicit denials without a separate check.
- Repeated timings show that package installation is the slowest step in CI or worktree setup.
  Measure `mise install` separately from package installation.
- A change to the workspace layout, dependency graph or script policy makes the comparison
  unrepresentative of Karkas.
