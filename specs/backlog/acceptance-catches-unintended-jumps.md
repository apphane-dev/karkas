---
worth: later
next: probe
added: 2026-12-25
---

# Acceptance catches unintended scroll and layout jumps during interaction

A Playwright helper for `accept-app` could track scroll position and the positions of the target
and nearby content before, during and after real user input. Observe would flag suspicious movement.
Assert would check explicit expectations and allow intended changes.

On mobile and desktop, switch languages in bilingual clay letters and restore the original language.
Adopt the helper only if repeated blind trials catch a known jump without flagging a stable layout
or an intentional collapse.
