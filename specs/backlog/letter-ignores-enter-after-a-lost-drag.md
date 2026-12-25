---
# For maintainers of the clay letters on the homepage.
worth: later
next: decision
added: 2026-12-25
---

# A letter ignores the next key press after an interrupted drag

Drag a wire on the homepage with a mouse. During the drag, take the pointer capture away from the button with
`releasePointerCapture`, then release the mouse outside the button. The letter changes as if you had let go of
it. Focus the same letter and press Enter. The first press does nothing, and the second one works.
`site/src/components/Letters.astro` waits for the click that usually follows a drag. Here none reaches the
button, so it drops the next one, which comes from the keyboard. Nobody has reported this, and we do not know
which browser events cause it in real use.

Options: forget the drag when no click follows it, and return the wire to where it was (recommended, small), or
leave it, because few people will meet it.
