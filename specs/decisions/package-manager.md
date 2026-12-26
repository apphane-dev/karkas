# Keep Nub as the default package manager

Use Nub in Karkas and recommend it for [new projects](../../skills/onboard-project/references/stack.md#choose-a-stack)
unless the user chooses another manager. Keep Node for scripts and tests.

## Why Nub

Nub makes CI fail when a dependency introduces an install script that needs a
[decision](../../docs/tooling.md#dependency-build-scripts). In a test registry, both Nub and Bun ran
the allowed script and blocked the denied and unknown scripts. Bun reported the unknown script and
returned success. With Bun we would need a separate check to require review.

## What installation speed buys us

On a two-vCPU Linux VM, Nub 0.11.5 and Bun 1.4.4 installed the same 253 package versions from
Karkas at `49f1666`. Both used Node 26.15.1 for the checks. Each tool ran first in half the pairs.

| Median elapsed time | Runs per tool | Nub | Bun |
| --- | ---: | ---: | ---: |
| Frozen install with an empty package cache | 6 | 4.58 s | 1.70 s |
| Frozen install from cache into an empty directory | 6 | 0.496 s | 0.144 s |
| Cached install and `mise run ci` | 4 | 26.66 s | 28.26 s |

Each tool finished first in two of the four CI pairs. The cached install saved 0.352 seconds with Bun.
Browser test times alone varied by about four seconds.

## What delays worktree preparation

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
