import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import { marked } from 'marked'
import GithubSlugger from 'github-slugger'
import { parse } from 'yaml'

test('each skill has the same invocation policy in both clients', () => {
	const expected = {
		'deliver-task': 'automatic',
		'design-change': 'automatic',
		experiment: 'automatic',
		'onboard-project': 'automatic',
		'process-backlog': 'explicit',
		'review-change': 'automatic',
	}
	assert.deepEqual(readdirSync('skills').sort(), Object.keys(expected).sort())
	for (const [name, mode] of Object.entries(expected)) {
		const entry = join('skills', name, 'SKILL.md')
		const config = join('skills', name, 'agents/openai.yaml')
		const front = readFileSync(entry, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)
		assert.ok(front, entry)
		const disabled = parse(front[1])['disable-model-invocation']
		const policy = existsSync(config) ? parse(readFileSync(config, 'utf8')).policy : undefined
		assert.equal(disabled ?? false, mode === 'explicit', entry)
		assert.equal(policy?.allow_implicit_invocation ?? true, mode === 'automatic', config)
	}
})

function links(file) {
	const tokens = marked.lexer(readFileSync(file, 'utf8'))
	const urls = []
	marked.walkTokens(tokens, (token) => {
		if (token.type === 'link' && !token.href.startsWith('https://')) urls.push(token.href)
	})
	return urls
}

function headings(file) {
	const slugger = new GithubSlugger()
	return marked
		.lexer(readFileSync(file, 'utf8'))
		.filter((t) => t.type === 'heading')
		.map((t) => slugger.slug(t.text))
}

function destination(file, path) {
	return path ? resolve(dirname(file), path) : file
}

function linkedFiles(root) {
	const entry = join(root, 'SKILL.md')
	const reachable = new Set([entry])
	for (const file of reachable) {
		for (const url of links(file)) {
			const [path, id] = url.split('#')
			const target = destination(file, path)
			assert.ok(target.startsWith(root + sep), url)
			if (id) assert.ok(headings(target).includes(id), file + ' ' + url)
			reachable.add(target)
		}
	}
	return reachable
}

test('each installed skill can reach its instructions without a sibling checkout', () => {
	for (const name of readdirSync('skills')) {
		const root = resolve('skills', name)
		const reachable = linkedFiles(root)
		for (const file of readdirSync(root, { recursive: true })) {
			if (/^references\/[^/]+\.md$/.test(file))
				assert.ok(reachable.has(join(root, file)), name + '/' + file)
		}
	}
})
