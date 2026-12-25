import GithubSlugger from 'github-slugger'
import { marked } from 'marked'
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { dirname, relative, resolve, sep } from 'node:path'

import { checkGlossaries, plainText } from './glossary.mjs'

const errors = []
const documents = new Map()
const scenarios = new Map()
const references = []

function collectMentions(token, mentions) {
	if (token.type !== 'text' || token.tokens) return
	for (const match of token.text.matchAll(/\bS\d+\b/g)) mentions.add(match[0])
}

function localLink(href) {
	return !/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)
}

function read(file) {
	if (documents.has(file)) return documents.get(file)
	// Blank the front matter to keep line numbers.
	const source = readFileSync(file, 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, (header) =>
		header.replace(/[^\n]/g, ''),
	)
	const tokens = marked.lexer(source)
	const slugger = new GithubSlugger()
	const headings = new Set()
	const links = []
	const titles = []
	const mentions = new Set()
	marked.walkTokens(tokens, (token) => {
		if (token.type === 'heading') {
			const title = plainText(token.tokens).trim()
			headings.add(slugger.slug(title))
			titles.push(title)
		}
		if (['link', 'image'].includes(token.type)) links.push(token.href)
		collectMentions(token, mentions)
	})
	const ids = titles.flatMap((title) => title.match(/^S\d+\b/g) ?? [])
	const doc = { source, tokens, headings, links: links.filter(localLink), ids, mentions }
	documents.set(file, doc)
	return doc
}

function outside(file) {
	const path = relative(process.cwd(), file)
	return path === '..' || path.startsWith('..' + sep)
}

function isLocal(target) {
	return !outside(target) && existsSync(target) && !outside(realpathSync(target))
}

function hasAnchor(target, fragment) {
	if (!fragment || !target.endsWith('.md') || !statSync(target).isFile()) return true
	return read(relative(process.cwd(), target)).headings.has(decodeURIComponent(fragment))
}

function linkTarget(file, path) {
	const location = decodeURIComponent(path.split('?')[0])
	return location ? resolve(dirname(file), location) : resolve(file)
}

function checkLink(file, href) {
	try {
		const [path, fragment] = href.split('#', 2)
		const target = linkTarget(file, path)
		if (!isLocal(target)) errors.push(`${file}: invalid local link ${href}`)
		else if (!hasAnchor(target, fragment)) errors.push(`${file}: missing heading in ${href}`)
	} catch (error) {
		errors.push(`${file}: cannot check ${href} (${error.message})`)
	}
}

function registerScenarios(file, ids) {
	for (const id of ids) {
		if (!/^S[1-9]\d*$/.test(id)) errors.push(`${file}: invalid scenario ${id}`)
		const previous = scenarios.get(id)
		if (previous) errors.push(`${file}: duplicate ${id} in ${previous}`)
		scenarios.set(id, file)
	}
}

function hasTitle(tokens) {
	const titles = tokens.filter((token) => token.type === 'heading' && token.depth === 1)
	return titles.length === 1 && titles[0].text.trim() !== ''
}

function checkDocument(file) {
	const { tokens, links, ids, mentions } = read(file)
	if (!hasTitle(tokens)) errors.push(`${file}: expected one top-level title`)
	if (/^specs\/product(?:\.md|\/)/.test(file)) registerScenarios(file, ids)
	mentions.forEach((id) => references.push({ file, id }))
	for (const href of links) checkLink(file, href)
}

const entries = existsSync('specs')
	? readdirSync('specs', { recursive: true, withFileTypes: true })
	: []
const files = entries
	.filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
	.map((entry) =>
		relative(process.cwd(), resolve(entry.parentPath, entry.name)).split(sep).join('/'),
	)
	.filter((file) => file !== 'specs/brief.md')
	.sort()
for (const required of ['specs/README.md', 'specs/backlog/README.md']) {
	if (!files.includes(required)) errors.push(`Missing ${required}`)
}
for (const file of files) checkDocument(file)
if (existsSync('AGENTS.md')) {
	for (const href of read('AGENTS.md').links) checkLink('AGENTS.md', href)
}
for (const { file, id } of references) {
	if (!scenarios.has(id)) errors.push(`${file}: unknown scenario ${id}`)
}
const glossary = checkGlossaries(files.map((file) => ({ file, ...read(file) })))
errors.push(...glossary.problems)
if (errors.length) {
	console.error(errors.join('\n'))
	process.exitCode = 1
} else {
	console.log(
		`Checked ${files.length} specs. Scenarios: ${scenarios.size}. Glossary terms: ${glossary.terms}.`,
	)
}
