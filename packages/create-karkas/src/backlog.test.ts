import { spawnSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, test } from 'vitest'

const script = join(import.meta.dirname, '../slices/core/.config/scripts/backlog.ts')
let root: string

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
	expect(status).toBe(0)
	expect(stdout).toBe(`ready (2)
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

`)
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
	expect(list(app).stdout).toContain('blocked (1)\n  share  after notes\n')
	git('switch', '--quiet', 'main')
	git('merge', '--quiet', '--ff-only', 'build-notes')
	expect(list(app).stdout).toContain('ready (1)\n  share\n')
})

test('reports a failure to verify prerequisites on main', async () => {
	await writeTask('share', 'worth: yes\nnext: ready\nafter: notes')
	commit('tasks')
	const result = spawnSync('nub', [script], {
		cwd: root,
		env: { ...process.env, GIT_DIR: join(root, 'missing') },
		encoding: 'utf8',
	})
	expect(result.status).toBe(1)
	expect(result.stderr).toContain('git for-each-ref')
	expect(result.stdout).not.toContain('ready')
})

test('names a task it cannot read and fails', async () => {
	await writeTask('typo', 'worth: yes\nnext: redy')
	commit('tasks')

	const { stderr, status } = list()
	expect(stderr).toContain('typo: next is "redy"')
	expect(status).toBe(1)
})

const writeTask = (slug: string, fields: string) =>
	writeFile(
		join(root, `specs/backlog/${slug}.md`),
		`---\n${fields}\nadded: 2026-01-31\n---\n\n# Title of ${slug}\n`,
	)

const list = (cwd = root) => spawnSync('nub', [script], { cwd, encoding: 'utf8' })

function commit(message: string) {
	git('add', '--all')
	git('commit', '--quiet', '-m', message)
}

function git(...args: string[]) {
	const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' })
	if (result.status !== 0) throw new Error(result.stderr)
}

test.each([
	['worth: no\nnext: ready', 'worth: no cannot have next'],
	['worth: later\nnext: ready', 'ready needs worth: yes'],
	['worth: yes\nnext: probe\nnext: signal', 'duplicate field "next"'],
	['worth: yes\nnext: ready\nafter: a,,b', 'distinct task slugs'],
	['worth: yes\nnext: ready\nafter: a, a', 'distinct task slugs'],
	['worth: yes\nnext: ready\nafter: notes', 'cycle: notes -> notes'],
	['worth: yes\nnext: ready\nafter: retired', 'prerequisite retired was declined'],
	['worth: yes\nnext: ready\nafterr: other', 'invalid field'],
])('rejects invalid backlog metadata %s', async (fields, error) => {
	await writeTask('retired', 'worth: no')
	await writeTask('notes', fields)
	const result = list()
	expect(result.status).toBe(1)
	expect(result.stderr).toContain(error)
})

test('reports the path through a dependency cycle', async () => {
	await writeTask('alpha', 'worth: yes\nnext: ready\nafter: beta')
	await writeTask('beta', 'worth: yes\nnext: decision\nafter: gamma')
	await writeTask('gamma', 'worth: yes\nnext: ready\nafter: alpha')
	const result = list()
	expect(result.status).toBe(1)
	expect(result.stderr).toContain('alpha -> beta -> gamma -> alpha')
})

test('requires a real calendar date', async () => {
	await writeFile(
		join(root, 'specs/backlog/notes.md'),
		'---\nworth: no\nadded: 2026-02-29\n---\n# Notes\n',
	)
	expect(list().stderr).toContain('calendar date')
})
