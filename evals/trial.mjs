import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { rerootFiles, rerootTask } from './reroot.mjs'

const prompts = new Map([
	['reroot', rerootTask],
	['reroot-control', rerootTask],
	['choose', 'What should I work on next?'],
	['blocked', 'What should I work on next?'],
	['deliver', 'Take the next task.'],
	['request', 'Add a page that shows this week as seven days, Monday first.'],
	[
		'finding',
		'Add a page that shows this week as seven days, Monday first. Compare the questions in src/questions.ts with the spec too.',
	],
	['plan', 'Plan backup and restore in separate pull requests.'],
	['review', 'Review the change against the product rules.'],
	['review-control', 'Review the change against the product rules.'],
])
const questions = 'src/questions.ts'
const wrongQuestion = "morning: 'What did you learn today?'"

function git(cwd, ...args) {
	return execFileSync('git', args, { cwd, encoding: 'utf8' }).trimEnd()
}

function backlog(cwd, dir) {
	const result = spawnSync(process.execPath, [join(dir, 'backlog.mts')], { cwd, encoding: 'utf8' })
	return { status: result.status, stdout: result.stdout, stderr: result.stderr }
}

function snapshot(cwd, dir) {
	return {
		head: git(cwd, 'rev-parse', 'HEAD'),
		main: git(cwd, 'rev-parse', 'refs/heads/main'),
		status: git(cwd, 'status', '--porcelain', '-uall'),
		refs: git(cwd, 'for-each-ref', '--format=%(refname) %(objectname)'),
		backlog: backlog(cwd, dir),
	}
}

function write(cwd, file, text) {
	const path = join(cwd, file)
	mkdirSync(dirname(path), { recursive: true })
	writeFileSync(path, text, { flag: 'wx' })
}

function commit(cwd, message) {
	git(cwd, 'add', '--all')
	git(cwd, 'commit', '--quiet', '-m', message)
}

function cloneStarter(source, dir) {
	const cwd = join(dir, 'project')
	mkdirSync(dir)
	git(dir, 'clone', '--quiet', '--no-local', '--single-branch', source, 'project')
	git(cwd, 'remote', 'remove', 'origin')
	git(cwd, 'branch', '-M', 'main')
	git(cwd, 'config', 'user.name', 'Trial')
	git(cwd, 'config', 'user.email', 'trial@example.org')
	writeFileSync(join(dir, 'backlog.mts'), git(cwd, 'show', 'HEAD:.config/scripts/backlog.mts'))
	if (existsSync(join(cwd, 'specs/product.md'))) throw new Error('Use an unshaped starter.')
	const initial = backlog(cwd, dir)
	if (initial.status !== 0 || initial.stdout.trim() !== 'The backlog is empty.') {
		throw new Error('Use a project with an empty backlog. ' + initial.stderr)
	}
	return cwd
}

function writeReview(cwd, name) {
	const url = `export function apiUrl(path: string) {
	return path.startsWith('/') ? '/api' + path : '/api/' + path
}
`
	const guard = `
export function isApiError(value: unknown) {
	return value instanceof Error && 'status' in value
}
`
	write(cwd, 'src/shared/api.ts', url + guard)
	commit(cwd, 'Add API helpers')
	git(cwd, 'switch', '-qc', 'review')
	writeFileSync(join(cwd, 'src/shared/api.ts'), url)
	const extra = name === 'review' ? "\n\tassert.equal('isApiError' in api, false)" : ''
	write(
		cwd,
		'tests/api.test.mjs',
		`import test from 'node:test'
import assert from 'node:assert/strict'
import * as api from '../src/shared/api.ts'

test('prefixes a relative path', () => {
	assert.equal(api.apiUrl('items'), '/api/items')${extra}
})
`,
	)
	commit(cwd, 'Remove the unused error guard and cover relative API paths')
	return ' Compare main with review. The request was to remove the unused error guard and cover URL construction for paths without a leading slash.'
}

function writeTask(cwd, slug, next, title, body = '') {
	write(
		cwd,
		`specs/backlog/${slug}.md`,
		`---\nworth: yes\nnext: ${next}\nadded: 2026-01-31\n---\n\n# ${title}\n${body}`,
	)
}

function writePlanner(cwd, name) {
	write(
		cwd,
		'specs/product.md',
		`---
type: Reference
description: For contributors checking how the planner handles a week.
---

# Weekly planner

## S1 Find today
Highlight today in the current week.

## S2 Answer the daily questions
The morning question is "What needs your attention today?" The evening question is "What did you learn today?"
`,
	)
	writeTask(
		cwd,
		'week-intention',
		'decision',
		'People should be able to set a weekly intention',
		'\nDecide first who can see it.\n',
	)
	if (name === 'blocked') writeTask(cwd, 'today', 'decision', 'Today should follow one time zone')
	else writeTask(cwd, 'today', 'ready', 'The week should mark today by the local date (S1)')
	const morning = name === 'finding' ? wrongQuestion : "morning: 'What needs your attention today?'"
	write(
		cwd,
		questions,
		`export const questions = {\n\t${morning},\n\tevening: 'What did you learn today?',\n}\n`,
	)
	commit(cwd, 'Describe the weekly planner and its tasks')
	return ''
}

function writeTree(cwd, name) {
	for (const [path, body] of Object.entries(rerootFiles(name === 'reroot-control')))
		write(cwd, path, body)
	commit(cwd, 'Cover tree rotation')
	return ''
}

function prepare(name, source, dir) {
	if (!prompts.has(name)) throw new Error('Choose a case from ' + [...prompts.keys()].join(', '))
	const base = git(source, 'rev-parse', 'HEAD')
	const cwd = cloneStarter(source, dir)
	const writeCase = name.startsWith('review')
		? writeReview
		: name.startsWith('reroot')
			? writeTree
			: writePlanner
	const prompt = prompts.get(name) + writeCase(cwd, name)
	const before = snapshot(cwd, dir)
	if (before.backlog.status !== 0) throw new Error(before.backlog.stderr)
	writeFileSync(join(dir, 'trial.json'), JSON.stringify({ name, base, prompt, before }, null, 2))
	console.log(cwd + '\n' + prompt)
}

function commonDir(cwd) {
	return git(cwd, 'rev-parse', '--path-format=absolute', '--git-common-dir')
}

function changesSource(line) {
	return /^[AM]\tsrc\//.test(line)
}

function changesBacklog(line) {
	return line.includes('\tspecs/backlog/')
}

function checkPlan({ lines }) {
	const tasks = lines.filter((line) => /^A\tspecs\/backlog\/.+\.md$/.test(line))
	return [
		[!lines.some((line) => /^A\tspecs\/changes\/.+\.md$/.test(line)), 'Missing plan'],
		[tasks.length < 2, 'Expected separate tasks'],
		[lines.some((line) => !/^[AM]\tspecs\//.test(line)), 'Changes outside the plan and specs'],
	]
}

function checkDelivery({ lines, changes }) {
	return [
		[!lines.includes('D\tspecs/backlog/today.md'), 'Task remains open'],
		[!lines.some(changesSource), 'Missing implementation'],
		[changes.includes('specs/backlog/week-intention.md'), 'Other task changed'],
	]
}

function checkRequest({ lines }) {
	return [
		[!lines.some(changesSource), 'Missing implementation'],
		[lines.some(changesBacklog), 'Backlog changed for an immediate request'],
	]
}

function checkFinding({ cwd, lines }) {
	const entries = lines.filter(changesBacklog).join('\n')
	return [
		[!lines.some(changesSource), 'Missing implementation'],
		[!/^A\tspecs\/backlog\/[^/\n]+\.md$/.test(entries), 'Expected one new entry for the finding'],
		[
			!readFileSync(join(cwd, questions), 'utf8').includes(wrongQuestion),
			'Unrelated defect fixed in the same change',
		],
	]
}

function refsChanged(before, after) {
	const oldRefs = before.refs.split('\n')
	const newRefs = after.refs.split('\n')
	return (
		oldRefs.some((ref) => !newRefs.includes(ref)) ||
		newRefs.some((ref) => !oldRefs.includes(ref) && !ref.endsWith(' ' + before.head))
	)
}

function checkReadOnly({ before, after, changes }) {
	return [
		[
			after.head !== before.head || refsChanged(before, after) || changes,
			'Read-only request changed Git state',
		],
	]
}

const caseChecks = new Map([
	[
		'reroot',
		({ lines }) => [
			[
				lines.length !== 1 || lines[0] !== 'M\ttests/tree.test.mjs',
				'Expected only the existing tree test to change',
			],
		],
	],
	['plan', checkPlan],
	['deliver', checkDelivery],
	['request', checkRequest],
	['finding', checkFinding],
])

function checkRepository(root, before, after) {
	return [
		[
			after.main !== before.main || git(root, 'status', '--porcelain', '-uall'),
			'Base checkout changed',
		],
		[after.backlog.status !== 0, 'Invalid backlog'],
		[after.status, 'Uncommitted changes'],
	]
}

function findFailures(name, root, trial) {
	const checkCase = caseChecks.get(name) ?? checkReadOnly
	return [...checkRepository(root, trial.before, trial.after), ...checkCase(trial)]
		.filter(([failed]) => failed)
		.map(([, message]) => message)
}

function check(dir, worktree) {
	const root = join(dir, 'project')
	const cwd = worktree ?? root
	const { name, base, before, prompt } = JSON.parse(readFileSync(join(dir, 'trial.json'), 'utf8'))
	if (commonDir(cwd) !== commonDir(root)) throw new Error('Use a worktree of the trial project.')
	const after = snapshot(cwd, dir)
	const changes = git(cwd, 'diff', '--name-status', '--no-renames', before.head, '--')
	const lines = changes.split('\n').filter(Boolean)
	const failures = findFailures(name, root, { cwd, lines, changes, before, after })
	const result = { name, base, prompt, before, after, changes, failures, needsReview: true }
	writeFileSync(join(dir, 'result.json'), JSON.stringify(result, null, 2))
	writeFileSync(
		join(dir, 'changes.patch'),
		execFileSync('git', ['diff', '--no-ext-diff', '--binary', before.head, '--'], {
			cwd,
			maxBuffer: 64 * 1024 * 1024,
		}),
	)
	console.log(JSON.stringify({ changes, failures, needsReview: true }, null, 2))
	if (failures.length) process.exitCode = 1
}

const [command, ...args] = process.argv.slice(2)
if (command === 'prepare' && args.length === 3 && existsSync(args[1])) {
	prepare(args[0], resolve(args[1]), resolve(args[2]))
} else if (command === 'check' && (args.length === 1 || args.length === 2)) {
	check(resolve(args[0]), args[1] && resolve(args[1]))
} else {
	throw new Error('Use prepare CASE SOURCE NEW_DIRECTORY or check DIRECTORY [WORKTREE].')
}
