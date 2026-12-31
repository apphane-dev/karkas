import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, sep } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'
import { catalogue, discover, select } from '../evals/replay-cases.mjs'

const subject = {
	id: 'expired',
	control: false,
	prompt: 'Can I open this link?',
	require: ['inspect'],
}
const control = { id: 'valid', control: true, prompt: 'Can I open this link?', require: ['open'] }

function fixtures(files) {
	const dir = mkdtempSync(join(tmpdir(), 'replay-groups-'))
	for (const [file, cases] of Object.entries(files))
		writeFileSync(
			join(dir, file),
			`export const description = 'Link access'
export const cases = ${JSON.stringify(cases)}`,
		)
	return pathToFileURL(dir + sep)
}

test('one file supplies the group, report source and catalogue including the control', async () => {
	const groups = await discover(fixtures({ 'link-access.mjs': [subject, control] }))
	const selected = select(groups, { group: 'link-access' })
	assert.equal(
		catalogue(selected),
		'link-access\nExpected behaviour: Link access\n  expired\n  valid (control)',
	)
	assert.deepEqual(
		selected[0].cases.map((c) => c.source),
		['link-access', 'link-access'],
	)
	assert.throws(() => select(groups, { group: 'link' }), /Unknown group: link/)
})

test('conflicting case IDs identify both files before a run starts', async () => {
	const dir = fixtures({ 'first.mjs': [subject, control], 'second.mjs': [subject, control] })
	await assert.rejects(discover(dir), /Duplicate case expired in first and second/)
})

test('a group needs a control and a scoring rule for each prompt', async () => {
	await assert.rejects(
		discover(fixtures({ 'links.mjs': [subject] })),
		/links needs a case and a control/,
	)
	await assert.rejects(
		discover(fixtures({ 'links.mjs': [subject, { ...control, require: [] }] })),
		/valid needs a scoring rule/,
	)
	for (const choice of [true, '  ', ' OPEN ']) {
		await assert.rejects(
			discover(fixtures({ 'links.mjs': [subject, { ...control, choice }] })),
			/valid needs a non-empty choice without surrounding whitespace/,
		)
	}
})

test('message trials use a reader and stay out of the default decision run', async () => {
	const groups = await discover()
	const [messages] = select(groups, { messages: true })
	assert.equal(messages.name, 'message-clarity')
	assert.ok(messages.rubric)
	assert.equal(messages.cases.find((c) => c.id === 'clear-control').source, 'message-clarity')
	assert.ok(!select(groups, {}).includes(messages))
	assert.equal(select(groups, { group: 'preview-setup' })[0].cases[0].source, 'preview-setup')
	assert.throws(() => select(groups, { messages: true, group: 'preview-setup' }), /Choose/)
})
