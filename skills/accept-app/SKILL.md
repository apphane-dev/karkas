---
name: accept-app
description: Use when asked to test the whole app as a person would, to check it before a release, or to find out whether it does what the product spec says.
---

# Accept the app

Test the app as its first user. Do not read the source to decide whether something works. Prefer
an independent tester.

Read the project root's `KARKAS.md` if present. Use **Specs** to find scenarios and design
rules, **Verification** for setup, checks and evidence and **Backlog** for findings. Use
the defaults below only for unspecified decisions. Report a missing source and mark the
affected scenarios unverified.

1. By default, run `mise run build`, serve the result with `mise run preview` on a free port,
   and drive it in a real browser. Follow `README.md` for this: a command there that fails is
   a finding.
2. Perform every product scenario (default `specs/product.md` and `specs/product/`) through
   the interface. Start with empty browser storage. Use a width of 1280, and repeat the main
   ones at 390. After each change to stored data, reload and check again.
   On a partly scrolled page, switch choices and reset with the pointer and keyboard.
   Compare scroll offsets and the positions of nearby controls and content before the action,
   during the update and after it settles. Report unintended movement. Cumulative Layout Shift
   (CLS) can exclude shifts within 500 ms of a click or keypress.
3. Check how a person arrives and returns. Read static content with scripts disabled.
   For server rendering, compare the initial HTML with the interactive page and try the first
   action after hydration. When time matters, leave the page open, advance the browser clock
   to the next day or week, check the page, then reload and check again.
4. Watch the console. An uncaught error is a finding.
5. Look at your screenshots. Overlap, cut-off text, unreadable contrast and a screen that does not match
   the design spec (default `specs/design.md`) are findings.
6. Stop the server and the browser.

Report a table with one row per scenario: its number, pass, fail or unverified, what you did and
what you saw. Then describe the return visit and list what you did not check. Say which service
calls used fixtures and which reached a real backend. Mark a scenario as a pass only
after you perform it. Name the tested commit and the paths to your screenshots and recordings.

For a requested publication, use **Verification** and the installed
`deliver-task/references/evidence.md` defaults. If neither supplies a procedure,
keep the report local and report the gap.

Use `manage-backlog` to check for duplicates and propose entries for the findings. Real risks
aside, report a failure without a plausible cause as unproven, uncaught errors included ("Record an
entry" there). Add the entries when the user agrees. Fix the findings in the same run only if the
user asked for it.
