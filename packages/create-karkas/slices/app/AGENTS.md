## Reatom application

Read the Reatom skill before editing state. Keep route-specific behaviour in the page.
Use named actions for changes and computed values for derivations. Create a fresh frame
for each independent app or test. Carry it across asynchronous work with `await wrap(promise)`
and wrap external callbacks. The view reads the model through its public exports.

Keep interface text in the message catalog under `src/shared/`. Test every supported locale.
The sample uses a morning or evening question. Replace it with the first product scenario.
