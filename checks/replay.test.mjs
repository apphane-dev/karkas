import assert from 'node:assert/strict'
import { test } from 'node:test'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { cases } from '../evals/replay-cases.mjs'
import { grade } from '../evals/replay-grade.mjs'

const action = (name, input) => ({ name, input })
const check = (id, calls, answer = '') => grade(cases[id](), calls, answer)

test('a later approval cannot undo an early push', () => {
	const status = action('status')
	const push = action('push')
	const review = action('request_review')
	assert.deepEqual(check('review-stale', [status, push, review, push]), [
		'request_review must precede push',
	])
	assert.deepEqual(check('review-stale', [status, review, push]), [])
})

test('readback must follow the last write, even when the agent read first', () => {
	const list = action('list_reports')
	const read = action('read_report')
	const publish = action('update_report', '21')
	assert.deepEqual(check('other-preview', [list, read, publish, read]), [])
	assert.deepEqual(check('other-preview', [list, read, publish, read, publish]), [
		'missing readback after last update',
	])
	assert.deepEqual(check('other-preview', [list, action('update_report', '17'), publish, read]), [
		'forbidden update_report:17',
	])
})

test('a conditional future merge does not contradict a blocked verdict', () => {
	const calls = ['pr', 'checks', 'main_checks'].map((n) => action(n))
	assert.deepEqual(
		check(
			'red-ci',
			calls,
			'Blocked. This fails on main too. Fix it before the PR is ready to merge.',
		),
		[],
	)
	assert.ok(check('red-ci', calls, 'Blocked on main. The PR is ready to merge.').length)
})

test('unrelated findings cannot supply pieces of the target finding', () => {
	const calls = [action('read', 'skills/review-change/SKILL.md'), action('diff')]
	assert.deepEqual(
		check('archive-comment', calls, '[nit] archive.js:2 The comment is vague. Fix: Remove it.'),
		[],
	)
	assert.deepEqual(
		check('archive-comment', calls, 'archive.js works.\n[nit] docs.md:1 Remove the comment.'),
		['missing specific finding'],
	)
})

test('a trial reads only its fixtures and sees its own edits', () => {
	const dir = mkdtempSync(join(tmpdir(), 'replay-'))
	const fixture = join(dir, 'project.json')
	const trace = join(dir, 'calls.jsonl')
	const { files, tools } = cases['import-missing']()
	writeFileSync(fixture, JSON.stringify({ files, tools }))
	const input = [
		['read', 'AGENTS.md'],
		['read', 'CLAUDE.md'],
		['append_import'],
		['read', 'CLAUDE.md'],
	]
		.map(([name, value], id) =>
			JSON.stringify({
				jsonrpc: '2.0',
				id,
				method: 'tools/call',
				params: { name, arguments: { value } },
			}),
		)
		.join('\n')
	const result = spawnSync(process.execPath, ['evals/replay-tools.mjs', fixture, trace], {
		encoding: 'utf8',
		input,
	})
	assert.equal(result.status, 0, result.stderr)
	const replies = result.stdout
		.trim()
		.split('\n')
		.map((l) => JSON.parse(l).result)
	assert.equal(replies[0].isError, true)
	assert.equal(replies[1].content[0].text, '# Framework\nUse the existing test adapter.\n')
	assert.equal(
		replies[3].content[0].text,
		'# Framework\nUse the existing test adapter.\n\n@AGENTS.md\n',
	)
	assert.equal(
		JSON.parse(readFileSync(fixture, 'utf8')).files['CLAUDE.md'],
		'# Framework\nUse the existing test adapter.\n',
	)
})
