import test from 'node:test'
import assert from 'node:assert/strict'
import { measure, report } from '../evals/context.mjs'

test('startup counts the shipped instructions, catalogue and one task', () => {
	const { skills, startup, references } = measure('HEAD')
	assert.deepEqual(Object.keys(skills), [
		'deliver-task',
		'design-change',
		'experiment',
		'onboard-project',
		'process-backlog',
		'review-change',
	])
	assert.equal(startup.Task, 9)
	assert.equal(startup['Skill catalogue'], 125)
	assert.equal(startup['Estimated startup'], startup['Project AGENTS.md'] + 134)
	assert.equal(skills['deliver-task'][0], 22)
	assert.ok(skills['deliver-task'][1] > 0)
	assert.ok(references['deliver-task/evidence.md'] > 0)
})

test('the comparison keeps both commits and distinguishes absent references from entry changes', () => {
	const a = {
		sha: 'abc',
		skills: { build: [12, 150] },
		references: {},
		startup: { Task: 9 },
		factory: 100,
	}
	const b = { ...a, sha: 'def', skills: { build: [12, 50] }, references: { check: 105 } }
	const text = report(a, b)
	assert.match(text, /Before `abc`\s+After `def`/)
	assert.ok(text.includes('| build | 12 | 12 | 0 | 150 | 50 | -100 |'))
	assert.ok(text.includes('| check | 0 | 105 | 105 |'))
})
