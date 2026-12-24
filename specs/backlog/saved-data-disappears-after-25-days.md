---
# For maintainers choosing storage for data that must survive inactivity.
worth: later
next: decision
added: 2026-12-24
---

# Data that an app saves in the browser disappears after 25 days

Save a value with Reatom's `withLocalStorage('key')` and do not write it again for 25 days. The next visit shows the
initial value, although the record is still in the browser. In `@reatom/core` 1001.3.0 the option `time` defaults
to 2,147,483,647 ms. The [local data rules](../../docs/stack.md#local-data) ask for a lifetime
and do not mention this default, so an agent can lose a user's data and see every test pass.

Options: name the option and its default in those rules (recommended, two lines), or propose another default
to Reatom first.
