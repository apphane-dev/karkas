---
# For maintainers of the clay letters on the homepage.
worth: later
next: decision
added: 2026-12-25
---

# A letter ignores the next key press after an interrupted drag

Drag a wire on the homepage with a mouse and let the browser take the pointer away before the button is released, for
example through a system dialog. The drag counts as finished. Then press Enter on the same letter. The
first press does nothing, and the second one works. `site/src/components/Letters.astro` waits for the click
that usually follows a drag and drops the next one it gets, whatever caused it.

Options: forget the drag when no click follows it, and return the wire to where it was (recommended, small), or
leave it, because few people will meet it.
