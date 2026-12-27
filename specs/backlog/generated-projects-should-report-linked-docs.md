---
worth: yes
next: signal
added: 2026-12-27
---

# Generated projects should list linked documents on push

Start when `main` contains a project generator that writes the project's mise configuration.
An empty project is enough. Stack selection can come later.

Have the generator copy the [mise settings](../../skills/onboard-project/references/project/.config/mise/conf.d/linked-docs.toml),
[hk hook](../../skills/onboard-project/references/project/.config/hk.pkl) and
[report script](../../skills/onboard-project/references/project/.config/scripts/linked-docs.mjs)
from the project template. Keep one source for both setup paths.

Generate a project in an empty directory. Check setup before and after Git initialization.
In a fresh clone, run `mise install` and `mise deps`. Push a branch to a local remote.
The hook should show the same references as `mise run linked-docs main`.
With an unknown base, the hook should warn and let the push finish.
