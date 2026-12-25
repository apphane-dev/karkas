---
# For maintainers of the clay letters on the homepage.
worth: later
next: decision
added: 2026-12-25
---

# The letters stay frozen after the browser loses the graphics context

On the homepage run `WEBGL_lose_context.loseContext()` on the canvas of the letters. This imitates a driver reset or a
browser that frees graphics memory. The page shows the still picture with six buttons over it. They stay without
effect on the picture even after `restoreContext()`, until the visitor reloads the page.

Options: show all six explanations without the buttons during the loss and draw the letters again after it
(recommended), or leave it until someone reports it.
