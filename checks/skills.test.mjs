import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import { marked } from 'marked'
import GithubSlugger from 'github-slugger'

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
