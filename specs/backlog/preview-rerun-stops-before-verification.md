---
worth: later
next: probe
added: 2026-12-29
---

# A preview rerun stops before it checks the package

Rerun the [preview job](../../.github/workflows/preview.yml) after the service accepts the
package but fails to post the command. The service rejects a second upload for the same
commit with HTTP 409. CI stops before it checks the package or shows the command.

On [PR 113](https://github.com/apphane-dev/karkas/pull/113), the
[first upload](https://github.com/apphane-dev/karkas/actions/runs/52493555902/job/162397488580)
reported HTTP 500 and then 404. The [retry](https://github.com/apphane-dev/karkas/actions/runs/52493555902/job/162398499117)
reported 409. The short commit ID still resolved to the full revision and `mise run init` passed.

Recovery can wait because reviewers can install the package by commit ID and the next push
gets its own preview. Before changing the workflow, check how to restore a missing PR command
for the same commit and verify that it installs the exact build under review.
