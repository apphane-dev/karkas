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
	await writeTask('sharing', 'worth: no')
	commit('tasks')
	git('switch', '--quiet', '-c', 'build-goals')
	await rm(join(root, 'specs/backlog/goals.md'))
	commit('take goals')
	git('switch', '--quiet', 'main')

	const { stdout, status } = list()
	expect(status).toBe(0)
	expect(stdout).toContain('ready (1)\n  shell\n')
	expect(stdout).toContain('taken (1)\n  goals  on build-goals\n')
	expect(stdout).toContain('blocked (1)\n  move-items  after shell\n')
	expect(stdout).not.toContain('sharing')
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

const list = () => spawnSync('nub', [script], { cwd: root, encoding: 'utf8' })

function commit(message: string) {
	git('add', '--all')
	git('commit', '--quiet', '-m', message)
}

function git(...args: string[]) {
	const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' })
	if (result.status !== 0) throw new Error(result.stderr)
}
