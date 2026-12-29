# How to release an npm package

## Context

A skill edit can change the commands a project installs even when the CLI source stays the same.
A maintainer needs to see these changes together and decide when people can install them.

## Decision

For changes to `cli/`, `skills/`, the license or packaged dependencies, use
[Changesets](https://changesets.dev/guide/getting-started) to record the effect on users.
Use an empty entry if the change needs no release. Site-only changes need no entry.
A maintainer reviews the version and notes in a release pull request. After the merge,
CI [stages the assembled archive](../../docs/tooling.md#release-create-karkas).
A maintainer approves publication in npm. CI checks the published digest before tagging
the tested commit.

`mise deps` generates `pnpm-workspace.yaml` from the workspace list in `package.json` for Changesets.
With Nub 0.11.5 and Changesets 3.2.0, `changeset status` failed to find `create-karkas`
with `pnpm-lock.yaml` alone. With the generated workspace file, `changeset version` updated
the CLI with either [lockfile name](package-manager.md#decision).
The [release test](../../checks/release.test.mjs)
checks a change outside the CLI directory and the version that goes to staging.

## Alternatives

- Deriving versions from commit subjects requires authors to encode the impact of a change
  in commit messages. A changeset keeps the upgrade instructions with the type of release.
- Changie can update a JSON manifest by matching text. A change to the spacing around
  `version` let the changelog advance while the package kept its version.
- Direct publication from CI gives the workflow authority to publish without npm approval.

## When to reconsider

Recheck workspace detection when Changesets supports Nub directly. Revisit the single archive
and tag when a second package needs its own release.
