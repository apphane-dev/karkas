import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { defineConfig } from 'vite'
{{msw-import}}
function servePage(load) {
	return async (request, response, next) => {
		try {
			const url = new URL(request.url, 'http://localhost')
			if (url.pathname !== '/' && url.pathname !== '/index.html') return next()
			const { document, render } = await load(request.url)
			response.setHeader('Content-Type', 'text/html; charset=utf-8')
			response.end(document.replace('<div id="root"></div>', () => render(url)))
		} catch (error) {
			next(error)
		}
	}
}

const renderPage = {
	name: 'render-page',
	configureServer(server) {
		server.middlewares.use(servePage(async url => ({
			document: await server.transformIndexHtml(url, await readFile('index.html', 'utf8')),
			render: (await server.ssrLoadModule('/src/app/server.tsx')).render,
		})))
	},
	async configurePreviewServer(server) {
		const document = await readFile('dist/index.html', 'utf8')
		const { render } = await import(pathToFileURL(resolve('dist-server/server.js')).href)
		server.middlewares.use(servePage(() => ({ document, render })))
	},
}

export default defineConfig({
	appType: 'mpa',
	// The default cross-tab adapter keeps Node alive after the development server closes.
	environments: { ssr: { define: { 'globalThis.BroadcastChannel': 'undefined' } } },
	ssr: { noExternal: [/^@reatom\//, '@reatomized/convex'] },
	plugins: [renderPage, {{msw-plugin}}],
})
