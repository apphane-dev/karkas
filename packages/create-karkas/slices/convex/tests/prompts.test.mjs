import assert from 'node:assert/strict'
import test from 'node:test'
import { defineTestApp } from 'convex-test'
import schema from '../convex/schema.ts'
import * as prompts from '../convex/prompts.ts'

test('the public questions come from the newest pair', async () => {
	const { api, createTest } = defineTestApp({ schema }).defineModules({ prompts })
	const db = createTest()
	await db.run((ctx) => ctx.db.insert('prompts', { focus: 'A', reflect: 'B' }))
	await db.run((ctx) => ctx.db.insert('prompts', { focus: 'C', reflect: 'D' }))
	assert.deepEqual(await db.query(api.prompts.current, {}), { focus: 'C', reflect: 'D' })
})
