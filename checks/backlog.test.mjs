import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, beforeEach, test } from 'node:test'

const script = resolve('skills/onboard-project/references/project/.config/scripts/backlog.mts')
let root

beforeEach(async () => {
	root = await mkdtemp(join(tmpdir(), 'karkas-backlog-'))
	await mkdir(join(root, 'specs/backlog'), { recursive: true })
	git('init', '--quiet', '--initial-branch=main')
	git('config', 'user.name', 'test')
	git('config', 'user.email', 'test@example.com')
})
afterEach(() => rm(root, { recursive: true, force: true }))

test('groups open tasks by next step and lists outstanding prerequisites', async () => {
	await writeTask('shell', 'worth: yes\nnext: ready')
	await writeTask('move-items', 'worth: yes\nnext: ready\nafter: shell, notes')
	await writeTask('notes', 'worth: yes\nnext: ready')
	await writeTask('sharing', 'worth: no')
	await writeTask('goals', 'worth: later\nnext: decision')

	const { stdout, status } = list()
	assert.equal(status, 0)
	assert.equal(
		stdout,
		`ready (2)
  notes
      Title of notes
  shell
      Title of shell

blocked (1)
  move-items  after shell, notes
      Title of move-items

decision (1)
  goals  (worth: later)
      Title of goals

`,
	)
})

test('a copy runs in a CommonJS project', async () => {
	await writeFile(join(root, 'package.json'), '{ "type": "commonjs" }')
	const copy = join(root, 'backlog.mts')
	await copyFile(script, copy)
	const { stdout, stderr } = spawnSync(process.execPath, [copy], { cwd: root, encoding: 'utf8' })
	assert.equal(stdout, 'The backlog is empty.\n', stderr)
})

test('a nested project waits for a prerequisite to land on main', async () => {
	const app = join(root, 'apps/planner')
	await mkdir(app, { recursive: true })
	await writeTask('notes', 'worth: yes\nnext: ready')
	await writeTask('share', 'worth: yes\nnext: ready\nafter: notes')
	git('add', 'specs')
	git('mv', 'specs', 'apps/planner/specs')
	commit('nested project')
	git('switch', '--quiet', '-c', 'build-notes')
	await rm(join(app, 'specs/backlog/notes.md'))
	commit('deliver notes')
	includes(list(app).stdout, 'blocked (1)\n  share  after notes\n')
	git('switch', '--quiet', 'main')
	git('merge', '--quiet', '--ff-only', 'build-notes')
	includes(list(app).stdout, 'ready (1)\n  share\n')
})

test('reports a failure to verify prerequisites on main', async () => {
	await writeTask('share', 'worth: yes\nnext: ready\nafter: notes')
	commit('tasks')
	const result = spawnSync(process.execPath, [script], {
		cwd: root,
		env: { ...process.env, GIT_DIR: join(root, 'missing') },
		encoding: 'utf8',
	})
	assert.equal(result.status, 1)
	includes(result.stderr, 'git for-each-ref')
	assert.ok(!result.stdout.includes('ready'), result.stdout)
})

test('names a task it cannot read and fails', async () => {
	await writeTask('typo', 'worth: yes\nnext: redy')
	commit('tasks')

	const { stderr, status } = list()
	includes(stderr, 'typo: next is "redy"')
	assert.equal(status, 1)
})

const writeTask = (slug, fields) =>
	writeFile(
		join(root, `specs/backlog/${slug}.md`),
		`---\n${fields}\nadded: 2026-01-31\n---\n\n# Title of ${slug}\n`,
	)

function includes(text, part) {
	assert.ok(text.includes(part), text)
}

const list = (cwd = root) => spawnSync(process.execPath, [script], { cwd, encoding: 'utf8' })

function commit(message) {
	git('add', '--all')
	git('commit', '--quiet', '-m', message)
}

function git(...args) {
	const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' })
	if (result.status !== 0) throw new Error(result.stderr)
}

for (const [fields, error] of [
	['worth: no\nnext: ready', 'worth: no cannot have next'],
	['worth: later\nnext: ready', 'ready needs worth: yes'],
	['worth: yes\nnext: probe\nnext: signal', 'duplicate field "next"'],
	['worth: yes\nnext: ready\nafter: a,,b', 'distinct task slugs'],
	['worth: yes\nnext: ready\nafter: a, a', 'distinct task slugs'],
	['worth: yes\nnext: ready\nafter: notes', 'cycle: notes -> notes'],
	['worth: yes\nnext: ready\nafter: retired', 'prerequisite retired was declined'],
	['worth: yes\nnext: ready\nafterr: other', 'invalid field'],
]) {
	test(`rejects invalid backlog metadata ${fields}`, async () => {
		await writeTask('retired', 'worth: no')
		await writeTask('notes', fields)
		const result = list()
		assert.equal(result.status, 1)
		includes(result.stderr, error)
	})
}

test('reports the path through a dependency cycle', async () => {
	await writeTask('alpha', 'worth: yes\nnext: ready\nafter: beta')
	await writeTask('beta', 'worth: yes\nnext: decision\nafter: gamma')
	await writeTask('gamma', 'worth: yes\nnext: ready\nafter: alpha')
	const result = list()
	assert.equal(result.status, 1)
	includes(result.stderr, 'alpha -> beta -> gamma -> alpha')
})

test('requires a real calendar date', async () => {
	await writeFile(
		join(root, 'specs/backlog/notes.md'),
		'---\nworth: no\nadded: 2026-02-29\n---\n# Notes\n',
	)
	includes(list().stderr, 'calendar date')
})
