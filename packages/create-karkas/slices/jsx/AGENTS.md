## Native DOM with @reatom/jsx

Read `reatom-jsx` before editing the view. Components run once. Bind atoms or functions in
props and children. Event handlers on `on:*` already carry the frame. Keep node identity
when editing lists. Return cleanup from refs and unmount the root before replacing it.
The compiler injects `h` and `hf`. Reserve both names. Use DOM APIs for DOM nodes.
