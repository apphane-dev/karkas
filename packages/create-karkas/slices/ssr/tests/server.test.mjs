import assert from 'node:assert/strict'
import { test } from 'node:test'
import { openPage } from './preview.mjs'

test('each request receives its own initial HTML before hydration', async (t) => {
	const page = await openPage(t, { javaScriptEnabled: false })
	const [morning, evening] = await Promise.all([
		page.request.get('/'),
		page.request.get('/?mode=reflect'),
	])
	assert.match(await morning.text(), /<h1>Start the day<\/h1>/)
	assert.match(await evening.text(), /<h1>End the day<\/h1>/)
})
