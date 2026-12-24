import test from 'node:test'
import { openPage } from './preview.mjs'

test('read the first note without JavaScript', async (t) => {
	const page = await openPage(t, {
		javaScriptEnabled: false,
		viewport: { width: 390, height: 844 },
	})
	await page.goto('/')
	await page.getByText('Read the first note').click()
	await page.getByText('Start with one observation.', { exact: false }).waitFor()
})
