import { spawnSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, test } from 'vitest'

const script = join(import.meta.dirname, '../template/.config/scripts/backlog.ts')
let root: string

beforeEach(async () => {
	root = await mkdtemp(join(tmpdir(), 'karkas-backlog-'))
	await mkdir(join(root, 'specs/backlog'), { recursive: true })
	git('init', '--quiet', '--initial-branch=main')
	git('config', 'user.name', 'test')
	git('config', 'user.email', 'test@example.com')
})
afterEach(() => rm(root, { recursive: true, force: true }))

test('a task is ready only when nothing blocks it and no branch has taken it', async () => {
	await writeTask('shell', 'worth: yes\nnext: ready')
	await writeTask('move-items', 'worth: yes\nnext: ready\nafter: shell')
	await writeTask('goals', 'worth: yes\nnext: ready')
	await writeTask('notes', 'worth: yes\nnext: ready')
	await writeTask('sharing', 'worth: no')
	commit('tasks')
	git('switch', '--quiet', '-c', 'build-goals')
	await rm(join(root, 'specs/backlog/goals.md'))
	commit('take goals')
	git('switch', '--quiet', '-c', 'build-shell', 'main')
	await rm(join(root, 'specs/backlog/shell.md'))
	commit('take shell')
	expect(list().stdout).toContain('blocked (1)\n  move-items  after shell\n')
	git('switch', '--quiet', '--orphan', 'pages')
	git('commit', '--quiet', '--allow-empty', '-m', 'pages')
	git('switch', '--quiet', 'main')

	const { stdout, status } = list()
	expect(status).toBe(0)
	expect(stdout).toContain('ready (1)\n  notes\n')
	expect(stdout).toContain('goals  on build-goals\n')
	expect(stdout).toContain('shell  on build-shell\n')
	expect(stdout).toContain('blocked (1)\n  move-items  after shell\n')
	expect(stdout).not.toContain('sharing')
})

test('a project in a monorepo sees claims in the parent repository', async () => {
	const app = join(root, 'apps/planner')
	await mkdir(app, { recursive: true })
	await writeTask('notes', 'worth: yes\nnext: ready')
	git('add', 'specs')
	git('mv', 'specs', 'apps/planner/specs')
	commit('nested project')
	git('switch', '--quiet', '-c', 'take-notes')
	await rm(join(app, 'specs/backlog/notes.md'))
	commit('take notes')
	git('switch', '--quiet', 'main')
	expect(list(app).stdout).toContain('notes  on take-notes\n')
})

test('shows every branch that claimed the same task', async () => {
	await writeTask('notes', 'worth: yes\nnext: ready')
	commit('tasks')
	for (const branch of ['alice', 'bob']) {
		git('switch', '--quiet', '-c', branch, 'main')
		await rm(join(root, 'specs/backlog/notes.md'))
		commit(`take notes on ${branch}`)
	}
	git('switch', '--quiet', 'main')
	expect(list().stdout).toContain('notes  on alice, bob\n')
})

test('an unreadable repository cannot report ready tasks', async () => {
	await writeTask('notes', 'worth: yes\nnext: ready')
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
