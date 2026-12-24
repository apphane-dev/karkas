## Server rendering

`mise run build` writes browser assets to `dist/` and the renderer to `dist-server/server.js`.
`mise run preview` runs both. Open `/?mode=reflect` and view the HTML before JavaScript runs.
The server renders the heading. The browser restores the selected mode and handles the button.

For deployment, serve the assets and call `render(url)` for page requests. Replace the empty
app root in the built HTML with its result. The preview server demonstrates this contract.
