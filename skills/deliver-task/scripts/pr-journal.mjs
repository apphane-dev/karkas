#!/usr/bin/env node
//MISE description="Record work or export the journal snapshot or prompt"
//MISE tools={node="lts"}
//MISE raw=true
//USAGE arg "<command>" help="Journal operation" {
//USAGE   choices "start" "change" "decision" "prepare" "prompt"
//USAGE }
//USAGE arg "[args]" var=#true help="See examples below. Use stdin for start and change."
//USAGE example "mise run journal start agent-on-request quote < request.txt"
//USAGE example "mise run journal change ID person < change.txt"
//USAGE example "mise run journal decision ID merge HEAD_SHA YYYY-MM-DD"
//USAGE example "mise run journal decision ID hold HEAD_SHA unknown"
//USAGE example "mise run journal decision ID decline HEAD_SHA YYYY-MM-DD"
//USAGE example "mise run journal decision ID unknown"
//USAGE example "mise run journal prepare HEAD_SHA none"
//USAGE example "mise run journal prompt"
// Keeps the private work journal of a worktree. Commands, events and values: ../references/work-journal.md
import { spawnSync } from 'node:child_process'
import {
	appendFileSync,
	copyFileSync,
	existsSync,
	mkdirSync,
	readFileSync,
	renameSync,
	rmSync,
	rmdirSync,
	writeFileSync,
} from 'node:fs'
import { isDeepStrictEqual } from 'node:util'

const dir = '.var/deliver-task'
const file = dir + '/journal.jsonl'
const lock = file + '.lock'
const staged = lock + '/next'
const labels = new Map([
	['person', ''],
	['quote', "quoted in an agent's brief"],
	['brief', 'written by an agent'],
])

function check(ok, message = 'Invalid journal event') {
	if (!ok) throw new Error(message)
}

const oneOf =
	(...values) =>
	(value) =>
		values.includes(value)
const text = (value) => typeof value === 'string' && value.trim().length > 0
const sha = (value) => text(value) && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(value)
const timestamp = (value) => {
	const time = new Date(text(value) ? value : '')
	return !Number.isNaN(time.valueOf()) && time.toISOString() === value
}
const date = (value) =>
	value === 'unknown' ||
	(text(value) && /^\d{4}-\d{2}-\d{2}$/.test(value) && timestamp(value + 'T00:00:00.000Z'))
const origin = oneOf(
	'person',
	'agent-on-request',
	'agent-own-initiative',
	'agent-unknown-reason',
	'automation',
	'unknown',
)
const permission = oneOf('granted', 'none', 'unknown')
const message = { source: (value) => labels.has(value), text }

const eventFields = {
	start: () => ({ origin, ...message }),
	change: () => message,
	decision: ({ value }) =>
		value === 'unknown'
			? { value: oneOf('unknown') }
			: { value: oneOf('merge', 'hold', 'decline'), head: sha, date },
}

function validate(item, first) {
	check(Object.hasOwn(eventFields, item.event), 'Unknown journal event')
	const schema = { event: text, id: text, recordedAt: timestamp, ...eventFields[item.event](item) }
	check(Object.keys(item).length === Object.keys(schema).length)
	for (const [key, valid] of Object.entries(schema)) check(valid(item[key]))
	check((item.event === 'start') === first && (item.id === 'start') === first)
}

function readJournal() {
	const data = existsSync(file) ? readFileSync(file, 'utf8') : ''
	const events = new Map()
	if (!data) return events
	check(data.endsWith('\n'), 'Incomplete journal')
	for (const line of data.slice(0, -1).split('\n')) {
		const item = JSON.parse(line)
		validate(item, events.size === 0)
		check(!events.has(item.id))
		events.set(item.id, item)
	}
	return events
}

function append(events, item) {
	const previous = events.get(item.id)
	if (previous) {
		const retry = { ...item, recordedAt: previous.recordedAt }
		return check(isDeepStrictEqual(previous, retry), 'Event ID already used')
	}
	const entry = { ...item, recordedAt: new Date().toISOString() }
	validate(entry, events.size === 0)
	// A short write must not leave a partial line in the journal.
	try {
		if (events.size) copyFileSync(file, staged)
		appendFileSync(staged, JSON.stringify(entry) + '\n', { mode: 0o600 })
		renameSync(staged, file)
	} finally {
		rmSync(staged, { force: true })
	}
}

const isStale = ({ value, head: decided }, head) => value === 'merge' && decided !== head

function decision(item, head) {
	if (!item || isStale(item, head)) return { mergeDecision: 'pending' }
	if (item.value === 'unknown') return { mergeDecision: 'unknown' }
	return { mergeDecision: item.value, decidedHead: item.head, decidedOn: item.date }
}

// A caller may replace a saved export only if every byte reached stdout.
const output = (value) => writeFileSync(1, value + '\n')

function prepare(events, head, standingMergePermission) {
	check(sha(head), 'prepare needs the full SHA of a commit')
	check(permission(standingMergePermission), 'The permission is granted, none or unknown')
	const [{ origin: startedBy }] = events
	const latest = events.findLast((item) => item.event === 'decision')
	output(JSON.stringify({ startedBy, ...decision(latest, head), standingMergePermission }, null, 2))
}

function prompt({ source, text }) {
	const label = labels.get(source)
	let length = 3
	for (const [run] of text.matchAll(/`+/g)) length = Math.max(length, run.length + 1)
	const fence = '`'.repeat(length)
	return (
		(label ? label + '\n\n' : '') + fence + '\n' + text + (text.endsWith('\n') ? '' : '\n') + fence
	)
}

const input = () => readFileSync(0, 'utf8')
const list = (events) => [...events.values()]
const commands = {
	start: {
		usage: 'start ORIGIN SOURCE < request.txt',
		run: (events, origin, source) =>
			append(events, { event: 'start', id: 'start', origin, source, text: input() }),
	},
	change: {
		usage: 'change ID SOURCE < change.txt',
		run: (events, id, source) => append(events, { event: 'change', id, source, text: input() }),
	},
	decision: {
		usage: 'decision ID VALUE HEAD_SHA DATE, or decision ID unknown',
		lengths: [2, 4],
		run: (events, id, value, head, date) =>
			append(events, { event: 'decision', id, value, ...(head !== undefined && { head, date }) }),
	},
	prepare: {
		usage: 'prepare HEAD_SHA PERMISSION',
		run: (events, head, standing) => prepare(list(events), head, standing),
	},
	prompt: {
		usage: 'prompt',
		lengths: [0],
		run: (events) => {
			const texts = list(events).filter((item) => item.event !== 'decision')
			output(texts.map(prompt).join('\n\n'))
		},
	},
}

function checkWorktree() {
	const git = (...args) => spawnSync('git', args, { encoding: 'utf8' })
	const root = git('rev-parse', '--show-toplevel')
	check(root.status === 0, 'Run this in a Git worktree')
	process.chdir(root.stdout.trimEnd())
	check(
		['.var/', file, dir + '/original-prompt.md', dir + '/current.json'].every(
			(path) => git('check-ignore', '-q', path).status === 0,
		),
		'Git does not ignore .var/, so the journal could be published',
	)
}

function withJournal(run) {
	mkdirSync(dir, { recursive: true })
	mkdirSync(lock)
	try {
		run(readJournal())
	} finally {
		rmdirSync(lock)
	}
}

function main(name, ...args) {
	check(Object.hasOwn(commands, name ?? ''), 'Commands: ' + Object.keys(commands).join(', '))
	const { usage, lengths = [2], run } = commands[name]
	check(lengths.includes(args.length), 'Usage: ' + usage)
	checkWorktree()
	withJournal((events) => {
		check(name === 'start' || events.size > 0, 'Record the launch first')
		run(events, ...args)
	})
}

try {
	main(...process.argv.slice(2))
} catch (error) {
	console.error(error instanceof SyntaxError ? 'Invalid journal' : error.message)
	process.exitCode = 1
}
