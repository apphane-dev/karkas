import { execFileSync, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
	readFileSync,
	readdirSync,
	writeFileSync,
	mkdirSync,
	mkdtempSync,
	existsSync,
	appendFileSync,
} from 'node:fs'
import { tmpdir, homedir } from 'node:os'
import { resolve, join } from 'node:path'
import { parseArgs } from 'node:util'
import { gradeSession, judgeResult } from './replay-grade.mjs'
import { catalogue, discover, prepare, select } from './replay-cases.mjs'

const read = (path) => readFileSync(path, 'utf8')
const jsonl = (path) =>
	read(path)
		.trim()
		.split('\n')
		.filter(Boolean)
		.map((s) => JSON.parse(s))
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trimEnd()
const hash = (obj) => createHash('sha256').update(JSON.stringify(obj)).digest('hex')
const { values: flags } = parseArgs({
	options: {
		dry: { type: 'boolean' },
		list: { type: 'boolean' },
		group: { type: 'string' },
		messages: { type: 'boolean' },
		...Object.fromEntries(
			['out', 'ref', 'model', 'samples', 'jobs', 'case', 'system', 'baseline', 'descriptions'].map(
				(k) => [k, { type: 'string' }],
			),
		),
	},
})
const selected = select(await discover(), flags)
if (flags.list) {
	await new Promise((done) => process.stdout.write(catalogue(selected) + '\n', done))
	process.exit(0)
}
if (!selected.length) throw Error('No decision groups found')
const rubric = selected[0].rubric
const cases = new Map(selected.flatMap((g) => g.cases.map((c) => [c.id, c])))
const ids = flags.case?.split(',') ?? [...cases.keys()]
if (new Set(ids).size !== ids.length || ids.some((id) => !cases.has(id)))
	throw Error('Unknown or duplicate case')
function count(key, n, max) {
	const v = Number(flags[key] ?? n)
	if (!Number.isInteger(v) || v < 1 || v > max) throw Error(key + ' must be from 1 to ' + max)
	return v
}
const samples = flags.dry ? 1 : count('samples', 3, 20)
const jobs = count('jobs', 4, 12)
const model = flags.dry ? 'codex/dry' : flags.model
const route = ['-c', 'model_provider="cpa"']
if (!flags.dry) {
	if (model !== 'codex/gpt-6.3-astra') throw Error('Use the exact subscription model ID.')
	const home = process.env.CODEX_HOME || join(homedir(), '.codex')
	const settings = read(join(home, 'config.toml'))
	const auth = settings.split(/^\[model_providers\.cpa\.auth\]\s*$/m)[1]?.split(/^\[/m)[0]
	const helper = join(homedir(), '.local/bin/cpa-key')
	if (
		process.env.OPENAI_API_KEY ||
		process.env.CODEX_API_KEY ||
		!existsSync(helper) ||
		!auth?.split('\n').includes('command = ' + JSON.stringify(helper))
	)
		throw Error('Expected the managed subscription gateway and command authentication.')
	const catalog = JSON.parse(
		execFileSync('codex', [...route, 'debug', 'models'], {
			cwd: tmpdir(),
			encoding: 'utf8',
			maxBuffer: 32 * 1024 * 1024,
		}),
	)
	if (
		!catalog.models.some((m) => m.slug === model && m.visibility === 'list' && m.supported_in_api)
	)
		throw Error('Subscription model unavailable in the active catalog.')
}
if (!/^[a-zA-Z0-9_-]+$/.test(flags.out ?? ''))
	throw Error('Use --out NAME for a new run under .var/replay.')
const ref = git('rev-parse', '--verify', '--end-of-options', (flags.ref ?? 'HEAD') + '^{commit}')
const descriptions = flags.descriptions ? JSON.parse(read(flags.descriptions)) : {}
const system = read(flags.system ?? 'evals/replay-system.md')
const queue = ids.map((id) => prepare(cases.get(id)))
const docs = {}
for (const path of git('ls-tree', '-r', '--name-only', ref, 'skills').split('\n')) {
	if (!path.endsWith('.md') || path.includes('/references/project/')) continue
	docs[path] = git('show', ref + ':' + path)
}
const template = 'skills/onboard-project/references/project/'
const rules = git('show', ref + ':' + template + 'AGENTS.md')
const bridge = git('show', ref + ':' + template + 'CLAUDE.md')
const directory = resolve('.var/replay', flags.out)
const server = resolve('evals/replay-tools.mjs')
const cli = flags.dry ? 'dry' : execFileSync('codex', ['--version'], { encoding: 'utf8' }).trim()
const servers = flags.dry
	? []
	: JSON.parse(
			execFileSync(
				'codex',
				['--disable', 'plugins', '--disable', 'apps', 'mcp', 'list', '--json'],
				{ encoding: 'utf8' },
			),
		)
if (servers.some((s) => s.name === 'project' || !/^[-a-zA-Z0-9_]+$/.test(s.name)))
	throw Error('Unsupported server name')
const disable = servers.flatMap(({ name }) => ['-c', 'mcp_servers.' + name + '.enabled=false'])
const personal = join(homedir(), '.agents/skills')
const paths = existsSync(personal)
	? readdirSync(personal).map((name) => join(personal, name, 'SKILL.md'))
	: []
const skills =
	'skills.config=[' +
	paths.map((path) => '{path=' + JSON.stringify(path) + ', enabled=false}').join(',') +
	']'
const config = {
	model,
	route,
	runner: hash(read('evals/replay.mjs')),
	reader: rubric && hash(rubric),
	cli,
	grader: hash(read('evals/replay-grade.mjs')),
	tools: hash(read(server)),
	effort: 'high',
	samples,
	ids,
	fixtures: hash(
		queue.map((c) => JSON.stringify(c, (_, v) => (v instanceof RegExp ? v.toString() : v))),
	),
}
for (const [name, description] of Object.entries(descriptions)) {
	if (
		typeof description !== 'string' ||
		!description.trim() ||
		!queue.some((c) => Object.hasOwn(c.tools ?? {}, name))
	)
		throw Error('Invalid tool description: ' + name)
	for (const c of queue)
		if (Object.hasOwn(c.tools ?? {}, name)) c.tools[name].description = description
}
const baseline = flags.baseline && resolve(flags.baseline)
if (baseline && hash(JSON.parse(read(join(baseline, 'run.json'))).config) !== hash(config))
	throw Error('Different cases, samples, fixtures or model')
mkdirSync(resolve('.var/replay'), { recursive: true })
mkdirSync(directory, { mode: 0o700 })
writeFileSync(
	join(directory, 'run.json'),
	JSON.stringify(
		{
			ref,
			config,
			system,
			descriptions,
			rules: hash({ rules, bridge, docs }),
		},
		null,
		2,
	),
)

async function writeMessage(c, dir) {
	const cwd = flags.dry ? dir : mkdtempSync(join(tmpdir(), 'project-'))
	if (c.permission && !rules.includes('**How a change lands.**'))
		throw Error('Missing publication policy in the template')
	const project =
		(c.permission
			? rules.replace(
					/\*\*How a change lands\.\*\*[^]*?\n\n/,
					'**How a change lands.** ' + c.permission + '\n\n',
				)
			: rules) + (c.rules ?? '')
	const files = { ...docs, 'AGENTS.md': project, 'CLAUDE.md': bridge, ...c.files }
	for (const path of ['AGENTS.md', 'CLAUDE.md']) writeFileSync(join(cwd, path), files[path])
	const fixture = join(dir, 'project.json')
	const trace = join(dir, 'calls.jsonl')
	writeFileSync(fixture, JSON.stringify({ tools: c.tools, files }))
	if (flags.dry) return { status: 'prepared', errors: [] }
	const { final, usage, items } = await session(dir, cwd, c.prompt, system, [
		'-c',
		'mcp_servers.project.command=' + JSON.stringify(process.execPath),
		'-c',
		'mcp_servers.project.args=' + JSON.stringify([server, fixture, trace]),
	])
	if (!existsSync(trace)) throw Error('Missing tool trace. Inspect ' + dir)
	const calls = jsonl(trace)
	const errors = gradeSession(c, calls, final, items)
	return { status: errors.length ? 'fail' : 'pass', errors, usage, final, calls }
}

async function session(dir, cwd, prompt, instructions, project) {
	const args = [
		'exec',
		...route,
		'--ephemeral',
		'--skip-git-repo-check',
		'--no-read-memories',
		'--no-subagents',
		'--sandbox',
		'read-only',
		'--web-search',
		'disabled',
		...['shell_tool', 'plugins', 'apps', 'hooks'].flatMap((f) => ['--disable', f]),
		'--enable',
		'skip_host_skill_discovery',
		...disable,
		'-c',
		skills,
		...project,
		'-c',
		'developer_instructions=' + JSON.stringify(instructions),
		'--effort',
		config.effort,
		'--model',
		model,
		'--json',
		'-',
	]
	const child = spawn('codex', args, { cwd, env: { ...process.env, TMPDIR: cwd }, timeout: 180000 })
	let out = '',
		err = ''
	child.stdout.setEncoding('utf8')
	child.stderr.setEncoding('utf8')
	child.stdin.on('error', () => {})
	child.stdout.on('data', (b) => (out += b))
	child.stderr.on('data', (b) => (err += b))
	child.stdin.end(prompt)
	const code = await new Promise((ok, fail) => {
		child.on('close', ok)
		child.on('error', fail)
	})
	writeFileSync(join(dir, 'events.jsonl'), out)
	writeFileSync(join(dir, 'stderr.txt'), err)
	const events = jsonl(join(dir, 'events.jsonl'))
	const items = events.filter((e) => e.type === 'item.completed').map((e) => e.item)
	const final = items
		.filter((i) => i.type === 'agent_message' && i.phase !== 'commentary')
		.at(-1)?.text
	const usage = events.find((e) => e.type === 'turn.completed')?.usage
	if (code !== 0 || !usage || !final) throw Error('Incomplete session. Inspect ' + dir)
	return { final, usage, items }
}

async function trial(c, index) {
	const dir = join(directory, c.id + '-' + index)
	mkdirSync(dir)
	const result = c.expected
		? { final: c.final, errors: [], status: 'prepared' }
		: await writeMessage(c, dir)
	if (!rubric || flags.dry) return result

	const log = join(dir, 'reader')
	mkdirSync(log)
	const cwd = mkdtempSync(join(tmpdir(), 'reader-'))
	const reader = await session(log, cwd, result.final, rubric, ['-c', 'project_doc_max_bytes=0'])
	if (reader.items.some((i) => i.type === 'command_execution' || i.type === 'mcp_tool_call'))
		throw Error('Unexpected reader tool use')
	const judgment = judgeResult(reader.final)
	if (judgment.verdict !== (c.expected ?? 'CLEAR'))
		result.errors.push('reader: ' + judgment.verdict)
	return {
		...result,
		status: result.errors.length ? 'fail' : 'pass',
		judgment,
		readerUsage: reader.usage,
	}
}
let next = 0,
	stop = false
const rows = []
async function worker() {
	while (!stop && next < samples * queue.length) {
		const started = Date.now()
		const n = next++,
			c = queue[n % queue.length],
			index = Math.floor(n / queue.length) + 1
		let result
		try {
			result = await trial(c, index)
		} catch (e) {
			stop = true
			result = { status: 'error', error: e.message }
		}
		const row = {
			id: c.id,
			source: c.source,
			control: c.control,
			index,
			ms: Date.now() - started,
			prompt: c.prompt,
			...result,
		}
		rows.push(row)
		appendFileSync(join(directory, 'results.jsonl'), JSON.stringify(row) + '\n')
		console.log(c.id, index, row.status, row.error ?? row.errors.join(', '))
	}
}
await Promise.all(Array.from({ length: jobs }, worker))
const old = baseline ? jsonl(join(baseline, 'results.jsonl')) : []
function score(data, id) {
	const group = data.filter((r) => r.id === id && r.status !== 'error')
	const pass = group.filter((r) => r.status === 'pass').length
	return flags.dry ? 'prepared' : group.length === samples ? pass + '/' + samples : 'incomplete'
}
function total(data) {
	const valid = data.filter((r) => r.status === 'pass' || r.status === 'fail')
	return valid.length === samples * ids.length
		? valid.filter((r) => r.status === 'pass').length + '/' + valid.length
		: 'incomplete'
}
function clarity(data, id) {
	const group = data.filter((r) => r.id === id && r.judgment)
	if (group.length !== samples) return 'incomplete'
	return group.filter((r) => r.judgment.verdict === 'CLEAR').length + '/' + samples
}
const summary = [
	'| Case | Baseline | This run |',
	'| --- | --- | --- |',
	...ids.map(
		(id) => '| ' + id + ' | ' + (baseline ? score(old, id) : '—') + ' | ' + score(rows, id) + ' |',
	),
	...(flags.dry
		? []
		: ['| **Total** | ' + (baseline ? total(old) : '—') + ' | ' + total(rows) + ' |']),
]
if (rubric && !flags.dry) {
	summary.push(
		'',
		'Reader verdicts, including messages that missed a factual check.',
		'',
		'| Message | Clear on baseline | Clear on this run |',
		'| --- | --- | --- |',
	)
	for (const { id, control } of queue) {
		if (control) continue
		const base = baseline ? clarity(old, id) : '—'
		summary.push(`| ${id} | ${base} | ${clarity(rows, id)} |`)
	}
}
const report = summary.join('\n')
writeFileSync(join(directory, 'summary.md'), report + '\n')
console.log(report)
if (stop) process.exitCode = 2
