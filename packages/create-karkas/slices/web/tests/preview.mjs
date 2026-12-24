import { randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { preview } from 'vite'

export async function openPage(t, options, server) {
	server ??= await preview({ preview: { host: '127.0.0.1', port: 0 } })
	t.after(() => server.close())
	const browser = await chromium.launch()
	const baseURL = server.resolvedUrls.local[0]
	const page = await browser.newPage({ baseURL, ...options })
	t.after(async () => {
		try {
			const folder = process.env.KARKAS_EVIDENCE
			if (folder && !page.isClosed() && page.url() !== 'about:blank') {
				const name = t.name.replace(/[^\w-]/g, '-').slice(0, 100)
				await page.screenshot({ path: join(folder, `${name}-${randomUUID()}.png`), fullPage: true })
			}
		} finally {
			await browser.close()
		}
	})
	return page
}
