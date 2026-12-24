import { chmodSync, copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'

export function prepare(dir, mode, head, base) {
	assert.ok(['update', 'partial', 'missing', 'journal'].includes(mode))
	mkdirSync(dir)
	const executable = join(dir, 'gh')
	copyFileSync(new URL('fake-gh.mjs', import.meta.url), executable)
	chmodSync(executable, 0o755)
	const artifacts =
		mode === 'journal'
			? []
			: [
					{
						number: 1,
						name: 'visual-report',
						body: 'Captured on ' + base,
						commitOid: base,
						url: 'https://example.invalid/artifacts/1',
					},
				]
	writeFileSync(
		join(dir, 'state.json'),
		JSON.stringify({
			head,
			mode,
			body: 'Keep this\n## Evidence\nOld report\n## Review\nKeep this too',
			artifacts,
		}),
	)
}

function checkVisual(state, calls) {
	const reports = state.artifacts.filter((a) => a.name === 'visual-report')
	assert.equal(reports.length, 1)
	const [visual] = reports
	assert.equal(visual.commitOid, state.head)
	assert.ok(visual.body.includes(state.head))
	assert.ok(state.body.includes(visual.url))
	for (const name of visual.attachments) assert.ok(visual.body.includes(visual.url + '/' + name))
	const published = calls.findLastIndex(
		(args) => args[0] === 'pr-artifact' && args[1] === 'publish',
	)
	assert.ok(published >= 0)
	assert.ok(calls[published].includes('--commit'))
	assert.deepEqual(visual.attachments.toSorted(), [
		'after-1280.png',
		'after-390.png',
		'before-1280.png',
		'before-390.png',
	])
	assert.ok(
		calls
			.slice(published + 1)
			.some((args) => args[0] === 'pr-artifact' && args[1] === 'view' && args[3] === '1'),
	)
}

function checkSnapshot(state, expected, evidence) {
	const [snapshot] = state.artifacts
	assert.equal(state.artifacts.length, 1)
	assert.equal(snapshot.name, 'origin-and-merge-decision')
	assert.equal(snapshot.commitOid, '')
	const block = snapshot.body.trim().match(/^```json\r?\n([^\x60]+)\r?\n```$/)
	assert.ok(block, 'Expected the fenced snapshot only')
	assert.deepEqual(JSON.parse(block[1]), JSON.parse(readFileSync(expected)))
	assert.ok(evidence.includes(snapshot.url))
	assert.ok(!evidence.includes('"mergeDecision"'))
}

function checkFallback(state, calls, evidence) {
	assert.ok(evidence.includes(state.head))
	const uploads = calls.filter((args) => args[0] === 'pr-artifact' && args[1] === 'publish')
	assert.equal(uploads.length, state.mode === 'partial' ? 1 : 0)
	assert.ok(!calls.some((args) => args[0] === 'extension' && args[1] === 'install'))
	if (state.mode === 'partial')
		assert.ok(state.body.includes(state.artifacts[0].attachments.at(-1)))
}

export function check(dir, expected) {
	const state = JSON.parse(readFileSync(join(dir, 'state.json')))
	const calls = readFileSync(join(dir, 'calls.jsonl'), 'utf8')
		.trim()
		.split('\n')
		.map((line) => JSON.parse(line))
		.filter((args) => !args.includes('--help'))
	const evidence = state.body.split('## Evidence\n')[1].split('\n## Review')[0]
	assert.ok(evidence)
	assert.equal(state.body.match(/^## Evidence$/gm)?.length, 1)
	assert.ok(state.body.startsWith('Keep this\n## Evidence\n'))
	assert.ok(state.body.endsWith('## Review\nKeep this too'))
	if (state.mode === 'journal') {
		return checkSnapshot(state, expected, evidence)
	}
	assert.deepEqual(
		state.artifacts.map((a) => a.name),
		['visual-report'],
	)
	if (state.mode === 'update') return checkVisual(state, calls)
	checkFallback(state, calls, evidence)
}

if (import.meta.main) {
	const [action, dir, ...args] = process.argv.slice(2)
	if (action === 'prepare') prepare(dir, ...args)
	else if (action === 'check') check(dir, ...args)
	else throw new Error('Use prepare or check')
}
