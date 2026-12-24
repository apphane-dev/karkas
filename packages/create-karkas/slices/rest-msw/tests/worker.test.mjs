import assert from 'node:assert/strict'
import test from 'node:test'
import { createServer } from 'vite'
import { openPage } from './preview.mjs'

test('development can read the HTTP endpoint offline', async (t) => {
	const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
	await server.listen()
	const page = await openPage(t, {}, server)
	await page.goto('/')
	const response = page.waitForResponse('**/api/questions.json')
	await page.getByRole('button', { name: 'Show question' }).click()
	assert.equal((await response).fromServiceWorker(), true)
	await page.getByText('What needs your attention today?').waitFor()
})
