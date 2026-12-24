---
worth: yes
next: signal
after: demo-apps-built-with-the-factory
added: 2026-12-24
---

# The first release puts the site and the generator out together

A person follows the published guide, runs the command from the setup form and gets the project that the guide
describes. The site and the [news item](../../site/src/content/updates/starter-to-factory.md) already present the
factory as available, and npm has an older `create-karkas`. If one goes out without the other, people get
a project that does not match the guide.

Wait for the user to ask for the release. Then publish the package and the site together, and check the command
from the setup form against npm. Set the date of the news item to that day.
