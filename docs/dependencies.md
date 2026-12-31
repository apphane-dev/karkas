---
type: Reference
description: For teams checking what to install before setup, what Karkas supplies and what individual features need.
criteria:
  - Include dependencies that change what a team must prepare or choose.
  - Assume ordinary internet and public registry access. Name any extra permissions.
  - Link to the source for version limits, package lists and delivery procedures.
---

# Karkas dependencies

## Setup

| Goal | What you need in advance | What setup supplies |
| --- | --- | --- |
| [Add skills to a repository](https://karkas.apphane.dev/docs/setup/) | Git and mise | mise installs and links the skills. The app keeps its package manager. |
| [Create a project in an empty directory](../cli/README.md) | Node.js and npm to create the files, then mise to set up the project | Karkas supplies the skills and checks. By default, mise installs the project's Node.js runtime and package manager. |

The linked instructions list the minimum versions. On macOS and Linux, the npm initializer
offers a [local mise launcher](../cli/README.md#local-mise) that needs Bash and curl.

## Individual features

You can install Karkas and run its checks without T3 Code.

| Feature | What it needs |
| --- | --- |
| [Agent workflow](../specs/product.md#who-it-is-for) | Karkas assumes T3 Code threads and Git worktrees. In another tool, [independent review](../skills/onboard-project/references/project/AGENTS.md#process) needs a subagent with a fresh context. |
| [Backlog and spec checks](../skills/onboard-project/references/installation.md) | The npm package includes the checkers and their dependencies. For projects that copy the scripts, the backlog task supplies Node.js and the spec checker needs extra development packages. |
| [Pull request artifacts](../skills/deliver-task/references/github-pr-artifacts.md) | The `pr-artifact` extension for `gh`. Media uploads require write access to the repository. |
