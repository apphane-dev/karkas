## React view

Render through `reatomComponent` inside the page's `reatomContext.Provider`.
Use Reatom for state and actions. Avoid React state or effects that copy the model.
Keep UI libraries replaceable. Choose components for their interaction and accessibility.

**Text fields.** When an input event ends, React puts the last rendered value back in a
controlled field. The atom must notify inside the event: use `bindField` for form fields, and
`useAtom` or `useWrap` for other atoms. With only `wrap((value) => query.set(value))` the caret
jumps to the end, composed input such as Japanese is duplicated, and tests can lose letters.
Test it: type letters into the middle of a text and check the whole value.
