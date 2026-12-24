import test from 'node:test'
import assert from 'node:assert/strict'
import { openPage } from './preview.mjs'

test('reveal and hide the evening question with the keyboard', async (t) => {
	const page = await openPage(t)
	const errors = []
	page.on('pageerror', (error) => errors.push(error.message))
	await page.goto('/?mode=reflect')
	await page.getByRole('heading', { name: 'End the day' }).waitFor()
	await page.getByRole('button', { name: 'Show question' }).press('Enter')
	await page.getByText('What did you learn today?').waitFor()
	await page.getByRole('button', { name: 'Hide question' }).press('Enter')
	assert.equal(await page.getByRole('status').textContent(), '')
	assert.deepEqual(errors, [])
})
