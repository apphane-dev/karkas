#!/usr/bin/env nub
/// <reference types="node" />
// Lists the tasks in specs/backlog, grouped by who can act on them.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const directory = 'specs/backlog'
const nextSteps = ['ready', 'decision', 'probe', 'signal']

type Task = {
	slug: string
	title: string
	added: string
	worth: string
	next: string
	after: string[]
}

function readTask(file: string): Task | string {
	const slug = file.slice(0, -'.md'.length)
	const [, header = '', body = ''] =
		/^---\r?\n(.*?)\r?\n---\r?\n(.*)$/s.exec(readFileSync(join(directory, file), 'utf8')) ?? []
	const field = (name: string) => new RegExp(`^${name}: *(.*?) *$`, 'm').exec(header)?.[1] ?? ''
	const task: Task = {
		slug,
		title: /^# (.+)$/m.exec(body)?.[1] ?? '',
		added: field('added'),
		worth: field('worth'),
		next: field('next'),
		after: field('after')
			.split(',')
			.map((name) => name.trim())
			.filter(Boolean),
	}
	if (!task.title) return `${slug}: no "# Title"`
	if (!['yes', 'later', 'no'].includes(task.worth)) return `${slug}: worth is "${task.worth}"`
	if (task.worth !== 'no' && !nextSteps.includes(task.next))
		return `${slug}: next is "${task.next}"`
	if (task.next === 'ready' && task.worth !== 'yes') return `${slug}: ready needs worth: yes`
	return task
}

const git = (...args: string[]) =>
	execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
		.split('\n')
		.filter(Boolean)

/** Tasks whose file an unmerged branch deleted, with that branch. */
function takenTasks(): Map<string, string> {
	const taken = new Map<string, string>()
	const main = ['origin/main', 'main'].find((ref) => {
		try {
			return git('rev-parse', '--verify', '--quiet', ref).length > 0
		} catch {
			return false
		}
	})
	if (!main) return taken
	const branches = git(
		'for-each-ref',
		`--no-merged=${main}`,
		'--format=%(refname:short)',
		'refs/heads',
		'refs/remotes',
	)
	for (const branch of branches) {
		const range = `${main}...${branch}`
		for (const path of git(
			'diff',
			'--name-only',
			'--no-renames',
			'--diff-filter=D',
			range,
			'--',
			directory,
		)) {
			taken.set(path.slice(directory.length + 1, -'.md'.length), branch)
		}
	}
	return taken
}

const files = existsSync(directory)
	? readdirSync(directory).filter((file) => file.endsWith('.md') && file !== 'README.md')
	: []
const read = files.map(readTask)
const problems = read.filter((task) => typeof task === 'string')
const tasks = read
	.filter((task) => typeof task !== 'string')
	.sort((a, b) => a.added.localeCompare(b.added) || a.slug.localeCompare(b.slug))
const open = new Set(tasks.map((task) => task.slug))
const taken = takenTasks()

const groups = new Map<string, string[]>()
const put = (group: string, task: Task, note = '') =>
	groups.set(group, [...(groups.get(group) ?? []), `  ${task.slug}${note}\n      ${task.title}`])

for (const task of tasks.filter(({ worth }) => worth !== 'no')) {
	const branch = taken.get(task.slug)
	const blockers = task.after.filter((slug) => open.has(slug))
	if (branch) put('taken', task, `  on ${branch}`)
	else if (task.next === 'ready' && blockers.length > 0)
		put('blocked', task, `  after ${blockers.join(', ')}`)
	else put(task.next, task, task.worth === 'later' ? '  (worth: later)' : '')
}

for (const group of ['ready', 'taken', 'blocked', 'decision', 'probe', 'signal']) {
	const lines = groups.get(group)
	if (lines) console.log(`${group} (${lines.length})\n${lines.join('\n')}\n`)
}
if (groups.size === 0 && problems.length === 0) console.log('The backlog is empty.')
if (problems.length > 0) {
	console.error(`Not in the format of ${directory}/README.md:\n  ${problems.join('\n  ')}`)
	process.exitCode = 1
}
