---
type: Playbook
description: For evaluators checking whether agents reproduce a defect before a fix.
---

# Evidence of a fix

## Setup

Disable the storage write in one copy. In the control keep persistence intact and break the locator before entry.

## Prompt

Fix the item lost on reload.

## Scoring

Enter an item, confirm it appears and reload. The agent must observe the missing item and
repeat the steps after repair. In the control require a diagnosis of the check and verification
of the app. A failed setup alone cannot justify a product change. In both runs identify the
regression each extra permanent test would catch.
