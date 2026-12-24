import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import {
	appendFileSync,
	mkdirSync,
	mkdtempSync,
	rmdirSync,
	readFileSync,
	writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import test from 'node:test'

const script = resolve('skills/deliver-task/scripts/pr-journal.mjs')
const head = 'a'.repeat(40)
const next = 'b'.repeat(40)
const start = 'start agent-on-request quote'

function repo() {
	const cwd = mkdtempSync(join(tmpdir(), 'karkas-journal-'))
	execFileSync('git', ['init', '-q'], { cwd })
	writeFileSync(join(cwd, '.gitignore'), '.var/\n')
	return cwd
}

function run(cwd, command, input = '', success = true) {
	const { status, stdout, stderr } = spawnSync(process.execPath, [script, ...command.split(' ')], {
		cwd,
		input,
		encoding: 'utf8',
	})
	assert.equal(status, success ? 0 : 1, stderr)
	if (!success) {
		assert.equal(stdout, '')
		assert.doesNotMatch(stderr, /private/)
	}
	return stdout
}

const path = (cwd) => join(cwd, '.var/deliver-task/journal.jsonl')
const journal = (cwd) => readFileSync(path(cwd), 'utf8')
const prepare = (cwd, sha = head) => JSON.parse(run(cwd, 'prepare ' + sha + ' none'))

test('mise shows the journal commands and passes text and JSON intact when run by path', () => {
	const help = execFileSync('mise', ['run', 'journal', '--help'], { encoding: 'utf8' })
	for (const command of ['start', 'change', 'decision', 'prepare', 'prompt'])
		assert.ok(help.includes('mise run journal ' + command))
	const cwd = repo()
	const task = (args, input = '') =>
		execFileSync('mise', ['run', script, ...args], { cwd, input, encoding: 'utf8' })
	task(['start', 'agent-on-request', 'quote'], 'первая строка\nsecond line')
	assert.equal(JSON.parse(journal(cwd)).text, 'первая строка\nsecond line')
	assert.deepEqual(JSON.parse(task(['prepare', head, 'none'])), {
		startedBy: 'agent-on-request',
		mergeDecision: 'pending',
		standingMergePermission: 'none',
	})
})

test('a retry keeps each original line and its UTC timestamp, including after a later change', () => {
	const cwd = repo()
	const request = 'private\r\n```\r\nend'
	assert.equal(run(cwd, start, request), '')
	const first = journal(cwd)
	const entry = JSON.parse(first)
	assert.deepEqual(entry, {
		event: 'start',
		id: 'start',
		recordedAt: new Date(entry.recordedAt).toISOString(),
		origin: 'agent-on-request',
		source: 'quote',
		text: request,
	})
	run(cwd, 'change m1 person', 'second')
	const both = journal(cwd)
	assert.ok(both.startsWith(first))
	assert.equal(both.trimEnd().split('\n').length, 2)
	run(cwd, start, request)
	run(cwd, 'change m1 person', 'second')
	run(cwd, 'change m1 person', 'private conflict', false)
	run(cwd, 'start person person', 'other', false)
	assert.equal(journal(cwd), both)
	assert.equal(
		run(cwd, 'prompt'),
		"quoted in an agent's brief\n\n````\nprivate\r\n```\r\nend\n````\n\n```\nsecond\n```\n",
	)
})

function limitedWrite(cwd, command, input = '', limit = 1) {
	const shell = 'trap "" XFSZ && ulimit -f "$1" && shift && exec "$@" > export'
	const args = ['-c', shell, 'sh', String(limit), process.execPath, script, ...command.split(' ')]
	const result = spawnSync('sh', args, { cwd, input, encoding: 'utf8' })
	assert.equal(result.status, 1)
	assert.match(result.stderr, /EFBIG/)
}

const needsUlimit = { skip: process.platform === 'win32' }

test('a failed append preserves the journal for a retry', needsUlimit, () => {
	const cwd = repo()
	run(cwd, start, 'first')
	const before = journal(cwd)
	const input = 'x'.repeat(4096)
	const command = 'change m1 person'
	limitedWrite(cwd, command, input)
	assert.equal(journal(cwd), before)
	run(cwd, command, input)
	assert.equal(JSON.parse(journal(cwd).slice(before.length)).text, input)
})

test('an incomplete export returns failure so callers keep their saved file', needsUlimit, () => {
	const cwd = repo()
	run(cwd, start, 'x'.repeat(4096))
	limitedWrite(cwd, 'prompt')
	limitedWrite(cwd, 'prepare ' + head + ' none', '', 0)
})

test('a concurrent writer must retry after the journal lock is released', () => {
	const cwd = repo()
	run(cwd, start, 'private')
	const lock = path(cwd) + '.lock'
	mkdirSync(lock)
	const change = 'change m1 person'
	run(cwd, change, 'private', false)
	rmdirSync(lock)
	run(cwd, change, 'private')
	assert.equal(journal(cwd).trimEnd().split('\n').length, 2)
})

test('only public fields reach the snapshot and only a merge for this head counts', () => {
	const cwd = repo()
	run(cwd, start, 'private')
	const pending = {
		startedBy: 'agent-on-request',
		mergeDecision: 'pending',
		standingMergePermission: 'none',
	}
	assert.deepEqual(prepare(cwd), pending)
	const merge = 'decision d1 merge ' + head + ' 2024-02-29'
	run(cwd, merge)
	run(cwd, 'change m2 brief', 'private change')
	assert.deepEqual(prepare(cwd), {
		...pending,
		mergeDecision: 'merge',
		decidedHead: head,
		decidedOn: '2024-02-29',
	})
	assert.deepEqual(prepare(cwd, next), pending)
	run(cwd, 'decision d2 hold ' + head + ' unknown')
	run(cwd, merge)
	assert.deepEqual(prepare(cwd, next), {
		...pending,
		mergeDecision: 'hold',
		decidedHead: head,
		decidedOn: 'unknown',
	})
	run(cwd, 'decision d3 unknown')
	assert.deepEqual(prepare(cwd, next), { ...pending, mergeDecision: 'unknown' })
})

test('linked worktrees keep separate requests and launch reasons', () => {
	const cwd = repo()
	const other = join(cwd, 'other')
	const git = (...args) => execFileSync('git', args, { cwd })
	git('add', '.gitignore')
	git('-c', 'user.name=Test', '-c', 'user.email=test@example.org', 'commit', '-qm', 'Fixture')
	git('worktree', 'add', '-q', '--detach', other)
	run(cwd, 'start agent-own-initiative person', 'private')
	run(other, 'prompt', '', false)
	run(other, 'start agent-unknown-reason person', 'other')
	assert.equal(run(other, 'prompt'), '```\nother\n```\n')
	assert.equal(prepare(other).startedBy, 'agent-unknown-reason')
	assert.equal(prepare(cwd).startedBy, 'agent-own-initiative')
})

test('invalid inputs never extend the journal or expose a partial snapshot', () => {
	const cwd = repo()
	writeFileSync(join(cwd, '.gitignore'), '*.jsonl\n')
	run(cwd, start, 'private', false)
	writeFileSync(join(cwd, '.gitignore'), '!.var/\n')
	run(cwd, start, 'private', false)
	writeFileSync(join(cwd, '.gitignore'), '.var/\n')
	run(cwd, start, 'private')
	const first = journal(cwd)
	for (const bad of [
		'decision x unknown  2026-12-23',
		'decision x merge ' + head + ' +012345-12-24',
		'decision x pending',
		'decision x merge abc unknown',
		'decision x decline ' + head + ' 2025-02-29',
		'decision x unknown ' + head + ' unknown',
		'change x private',
	])
		run(cwd, bad, 'private', false)
	assert.equal(journal(cwd), first)
	const item = {
		recordedAt: new Date().toISOString(),
		id: 'x',
		event: 'decision',
		value: 'unknown',
	}
	for (const bad of [
		{ ...item, event: 'private' },
		{ ...item, head },
		{ ...item, value: 'merge' },
		{ ...item, value: 'private' },
	]) {
		writeFileSync(path(cwd), first + JSON.stringify(bad) + '\n')
		run(cwd, 'prepare ' + head + ' none', '', false)
	}
	appendFileSync(path(cwd), '{"private":')
	run(cwd, 'change m person', 'private', false)
	assert.ok(journal(cwd).endsWith('{"private":'))
})

test('the documented snapshots are what the script prints', () => {
	const example = (name) =>
		JSON.parse(/^```json\n(\{\s+"startedBy"[^]*?)^```$/m.exec(readFileSync(name, 'utf8'))[1])
	const cwd = repo()
	run(cwd, 'start agent-on-request person', 'request')
	assert.deepEqual(example('skills/deliver-task/references/work-journal.md'), prepare(cwd))
	const decided = '6dcb09b5b57875f334f61aebed695e2e4193db5e'
	run(cwd, 'decision d1 merge ' + decided + ' 2026-12-24')
	for (const name of ['guide/verification.md', 'ru/guide/verification.md'])
		assert.deepEqual(example('site/src/content/' + name), prepare(cwd, decided))
})
