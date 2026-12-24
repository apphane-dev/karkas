#!/usr/bin/env node
/// <reference types="node" />
// List tasks by next step and outstanding dependencies.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'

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

const slugOf = (path: string) => basename(path, '.md')

const slugPattern = /^[\p{L}\p{N}][\p{L}\p{N}._-]*$/u

function readTask(file: string): Task | string {
	const slug = slugOf(file)
	if (!slugPattern.test(slug)) return `${file}: invalid task slug`
	const source = readFileSync(join(directory, file), 'utf8').replaceAll('\r\n', '\n')
	const [, header, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source) ?? []
	if (!header || !body) return `${slug}: expected front matter and task description`
	const fields = new Map<string, string>()
	for (const line of header.split('\n')) {
		if (!line.trim() || line.trimStart().startsWith('#')) continue
		const [, key, value] = /^([a-z]+):[ \t]*(.*)$/.exec(line) ?? []
		if (!key || !['added', 'worth', 'next', 'after'].includes(key) || !value?.trim())
			return `${slug}: invalid field "${line}"`
		if (fields.has(key)) return `${slug}: duplicate field "${key}"`
		fields.set(key, value.trim())
	}

	const title = /^# (.+)$/m.exec(body)?.[1]?.trim()
	if (!title) return `${slug}: no "# Title"`
	const added = fields.get('added') ?? ''
	if (
		!/^\d{4}-\d{2}-\d{2}$/.test(added) ||
		!Number.isFinite(Date.parse(added)) ||
		new Date(added).toISOString().slice(0, 10) !== added
	)
		return `${slug}: expected a calendar date in added (YYYY-MM-DD)`
	const worth = fields.get('worth') ?? ''
	const next = fields.get('next') ?? ''
	if (!['yes', 'later', 'no'].includes(worth)) return `${slug}: worth is "${worth}"`
	if (worth === 'no' && next) return `${slug}: worth: no cannot have next`
	if (worth !== 'no' && !nextSteps.includes(next)) return `${slug}: next is "${next}"`
	if (next === 'ready' && worth !== 'yes') return `${slug}: ready needs worth: yes`
	const after =
		fields
			.get('after')
			?.split(',')
			.map((item) => item.trim()) ?? []
	if (
		after.some((name) => !slugPattern.test(name) || name.endsWith('.md')) ||
		new Set(after).size !== after.length
	)
		return `${slug}: expected distinct task slugs in after`
	return { slug, title, added, worth, next, after }
}

function checkDependencies(tasks: Task[]): string[] {
	const bySlug = new Map(tasks.map((task) => [task.slug, task]))
	const done = new Set<string>()
	const path = new Set<string>()
	const errors: string[] = []
	function visit(slug: string) {
		const task = bySlug.get(slug)
		if (!task || done.has(slug)) return
		if (path.has(slug)) {
			const cycle = [...path]
			errors.push(`cycle: ${[...cycle.slice(cycle.indexOf(slug)), slug].join(' -> ')}`)
			return
		}
		path.add(slug)
		for (const dependency of task.after) {
			if (task.worth !== 'no' && bySlug.get(dependency)?.worth === 'no')
				errors.push(`${slug}: prerequisite ${dependency} was declined`)
			visit(dependency)
		}
		path.delete(slug)
		done.add(slug)
	}
	for (const task of tasks) visit(task.slug)
	return errors
}

function git(command: string, ...args: string[]): string[] {
	const { status, stdout, stderr, error } = spawnSync(
		'git',
		['-c', 'core.quotePath=false', command, ...args],
		{
			encoding: 'utf8',
		},
	)
	if (status !== 0) throw new Error(`git ${command} failed: ${error?.message ?? stderr}`)
	return stdout.split('\n').filter(Boolean)
}

function inRepository(): boolean {
	let dir = process.cwd()
	while (!existsSync(join(dir, '.git'))) {
		const parent = dirname(dir)
		if (parent === dir) return false
		dir = parent
	}
	return true
}

// A prerequisite must land on main before the next task can start.
function tasksOnMain(): string[] {
	if (!inRepository()) return []
	const candidates = ['refs/remotes/origin/main', 'refs/heads/main']
	const refs = git('for-each-ref', '--format=%(refname)', ...candidates)
	const main = candidates.find((ref) => refs.includes(ref))
	return main ? git('ls-tree', '--name-only', main, `${directory}/`).map(slugOf) : []
}

const files = existsSync(directory)
	? readdirSync(directory).filter((file) => file.endsWith('.md') && file !== 'README.md')
	: []
const read = files.map(readTask)
const problems = read.filter((task) => typeof task === 'string')
const tasks = read
	.filter((task) => typeof task !== 'string')
	.sort((a, b) => a.added.localeCompare(b.added) || a.slug.localeCompare(b.slug))
problems.push(...checkDependencies(tasks))
if (problems.length > 0) {
	console.error(`Not in the format of ${directory}/README.md:\n  ${problems.join('\n  ')}`)
	process.exit(1)
}

const open = new Set(tasks.map((task) => task.slug))
if (tasks.some((task) => task.next === 'ready' && task.after.some((slug) => !open.has(slug)))) {
	for (const slug of tasksOnMain()) open.add(slug)
}

const groups = new Map<string, string[]>()
const put = (group: string, task: Task, note = '') =>
	groups.set(group, [...(groups.get(group) ?? []), `  ${task.slug}${note}\n      ${task.title}`])

for (const task of tasks.filter(({ worth }) => worth !== 'no')) {
	const blockers = task.after.filter((slug) => open.has(slug))
	if (task.next === 'ready' && blockers.length > 0)
		put('blocked', task, `  after ${blockers.join(', ')}`)
	else put(task.next, task, task.worth === 'later' ? '  (worth: later)' : '')
}

for (const group of ['ready', 'blocked', 'decision', 'probe', 'signal']) {
	const lines = groups.get(group)
	if (lines) console.log(`${group} (${lines.length})\n${lines.join('\n')}\n`)
}
if (groups.size === 0) console.log('The backlog is empty.')
