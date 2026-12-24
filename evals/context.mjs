import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { encode } from 'gpt-tokenizer/encoding/o200k_base'
import manifest from '../package.json' with { type: 'json' }

function git(...args) {
	return execFileSync('git', args, { encoding: 'utf8' })
}

const count = (text) => encode(text).length
const template = 'skills/onboard-project/references/project/'
const prompt = 'Reply only OK. Do not use tools.'

function isReference(path) {
	return path.includes('/references/') && path.endsWith('.md') && !path.startsWith(template)
}

export function measure(ref) {
	const sha = git('rev-parse', '--verify', '--end-of-options', ref + '^{commit}').trim()
	const read = (path) => git('show', sha + ':' + path)
	const skills = {}
	const references = {}
	let catalogue = 0
	for (const path of git('ls-tree', '-r', '--name-only', sha, 'skills').trim().split('\n')) {
		const [, name] = path.split('/')
		if (path === 'skills/' + name + '/SKILL.md') {
			const source = read(path)
			const row = '- ' + name + ': (file: /project/.agents/skills/' + name + '/SKILL.md)\n'
			skills[name] = [count(row), count(source)]
			catalogue += count(row)
		} else if (isReference(path)) {
			references[path.slice(7).replace('/references/', '/')] = count(read(path))
		}
	}
	const agents = count(read(template + 'AGENTS.md'))
	const startup = {
		'Project AGENTS.md': agents,
		'Skill catalogue': catalogue,
		Task: count(prompt),
		'Estimated startup': agents + catalogue + count(prompt),
	}
	return {
		sha,
		skills,
		references,
		startup,
		workflow: count(read(template + 'KARKAS.md')),
		factory: count(read('AGENTS.md')),
	}
}

function cells(a = 0, b = 0) {
	return [a, b, b - a].join(' | ')
}

function table(title, a, b) {
	return [
		'',
		'| ' + title + ' | Before | After | Delta |',
		'|---|---:|---:|---:|',
		...Array.from(
			new Set([...Object.keys(a), ...Object.keys(b)]),
			(key) => '| ' + key + ' | ' + cells(a[key], b[key]) + ' |',
		),
	]
}

export function report(before, after) {
	const names = [...new Set([...Object.keys(before.skills), ...Object.keys(after.skills)])].sort()
	const rows = names.map((name) => {
		const [a, b] = before.skills[name] ?? [0, 0]
		const [c, d] = after.skills[name] ?? [0, 0]
		return '| ' + name + ' | ' + cells(a, c) + ' | ' + cells(b, d) + ' |'
	})
	return [
		'# Context estimates',
		'',
		'For reviewers comparing the context cost of two revisions.',
		'',
		'Before `' + before.sha + '`  ',
		'After `' + after.sha + '`',
		'',
		'Static tokens with gpt-tokenizer ' +
			manifest.devDependencies['gpt-tokenizer'] +
			' (o200k_base). Fixed name and path catalogue, shipped project instructions and one short task. Excludes harness instructions, tools, framing, user settings and cache. No model calls.',
		...table('Clean project', before.startup, after.startup),
		'',
		'| Skill | Catalogue before | After | Delta | Full entry before | After | Delta |',
		'|---|---:|---:|---:|---:|---:|---:|',
		...rows,
		'',
		'Full entries include front matter. Read references only for the step that needs them. Zero means absent or empty.',
		...table(
			'On demand',
			{ 'Project KARKAS.md': before.workflow, ...before.references },
			{ 'Project KARKAS.md': after.workflow, ...after.references },
		),
		...table(
			'Separate factory checkout',
			{ 'Root AGENTS.md': before.factory },
			{ 'Root AGENTS.md': after.factory },
		),
	].join('\n')
}

if (import.meta.main) {
	const [, , base, head = 'HEAD'] = process.argv
	if (base === '--verification') {
		const folder = process.env.KARKAS_EVIDENCE
		if (folder) {
			const target = process.env.KARKAS_BASE || 'origin/main'
			const from = git('merge-base', target, 'HEAD').trim()
			writeFileSync(join(folder, 'context.md'), report(measure(from), measure('HEAD')) + '\n')
		}
	} else {
		if (!base) throw new Error('Usage: node evals/context.mjs BASE [HEAD]')
		console.log(report(measure(base), measure(head)))
	}
}
