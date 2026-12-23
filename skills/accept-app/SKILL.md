---
name: accept-app
description: Use when asked to test the whole app as a person would, to check it before a release, or to find out whether it does what the product spec says.
---

# Accept the app

Test the app as its first user. Do not read the source to decide whether something works. It is best done by
an agent that did not build the app.

1. Run `mise run build`, serve the result with `mise run preview` on a free port, and drive it in a real
   browser. Follow `README.md` for this: a command there that fails is a finding.
2. Perform every scenario in `specs/product.md` and `specs/product/` through the interface, starting from empty browser storage. Use
   a width of 1280, and repeat the main ones at 390. After each change to stored data, reload and check again.
3. Act out the purpose of the app as a story through time: leave the page open, move the browser's clock to
   the next day or week, and look at the page as it stands. Then reload and look again. When the app gets in the
   way at that moment, it is a finding even if every scenario passes.
4. Watch the console. An uncaught error is a finding.
5. Look at your screenshots. Overlap, cut-off text, unreadable contrast and a screen that does not match
   `specs/design.md` are findings.
6. Stop the server and the browser.

Report a table with one row per scenario: its number, pass or fail, what you did and what you saw. Then
describe the story, and list what you did not check. A scenario that you did not perform is not a pass.

Record each finding with `manage-backlog`, after you checked that it is not there yet. Fix nothing in the same
run unless the user asked for it.
