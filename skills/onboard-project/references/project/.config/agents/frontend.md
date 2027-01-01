## Interface

Before changing HTML, CSS or browser APIs, check native support and fallbacks, with
`modern-web-guidance` if it is installed. Follow the project's browser targets, component
contracts and code rules.

For design and review, choose the installed UX skills that match the interaction. For example,
`form-design` covers field hints, `notifications-and-recovery` covers retry, and `wcag-accessibility`
covers focus and keyboard access. Check the result in the running app. A checklist item needs
a consequence for someone using this app before it becomes a review finding.

- Every action works from the keyboard and on a phone.
- All text comes from the catalogs, in every locale. Follow the project's writing rules.
- Keep the scroll position and nearby controls stable unless the action calls for movement.
  Check `micro-interactions` for control bounds and `scroll-areas` for viewport movement.
- Content that arrives late does not move what a person may be about to press.
- An action that loses data can be undone, or asks first.
