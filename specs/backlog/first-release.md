---
# For maintainers checking readiness for the first release.
worth: yes
next: signal
after: demo-apps-built-with-the-factory
added: 2026-12-24
---

# The first release puts the site out with a setup that works

A person follows the published guide, pastes the settings from the setup page and gets the project that the guide
describes. The site and the [news item](../../site/src/content/updates/starter-to-factory.md) already present the
factory as available. npm has `create-karkas` 0.1.0, which creates the earlier React starter.

Wait for the user to ask for the release. Then try the settings from the setup page in an empty repository and in
one with an app. The site publishes itself from `main`. Ask the user whether to deprecate the npm package. Set the date of the
news item to that day.
