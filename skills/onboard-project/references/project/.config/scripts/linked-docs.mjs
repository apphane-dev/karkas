import { execFileSync, spawnSync } from 'node:child_process'
import { posix } from 'node:path'

const base = process.argv[2]
if (!base || process.argv.length !== 3) {
	console.error('Usage: mise run linked-docs <base>')
	process.exit(2)
}

const options = { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }
const git = (...args) => execFileSync('git', args, options)
process.chdir(git('rev-parse', '--show-toplevel').slice(0, -1))
const commit = git('rev-parse', '--verify', '--end-of-options', base + '^{commit}').trim()
const paths = git('diff', '--name-only', '--no-renames', '-z', commit + '...HEAD', '--')
const changed = new Set(paths.split('\0').filter(Boolean))
const matches = new Map()

function linkTarget(file, href) {
	if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) return
	const path = href.split(/[?#]/)[0]
	if (!path) return
	try {
		const decoded = decodeURIComponent(path)
		return decoded.startsWith('/')
			? posix.normalize(decoded.slice(1))
			: posix.join(posix.dirname(file), decoded)
	} catch {
		return
	}
}

function destination(text) {
	let depth = 0
	for (let i = 0; i < text.length; i++) {
		if (text[i] === '(') depth++
		if (text[i] === ')' && --depth < 0) return text.slice(0, i)
	}
	return text
}

function display(path) {
	return /[\r\n]/.test(path) ? JSON.stringify(path) : path
}

function scan(file, line, text) {
	const targets = new Set()
	for (const match of text.matchAll(/\]\(\s*(?=<([^>]+)>|(\S+))/g)) {
		targets.add(linkTarget(file, match[1] ?? destination(match[2])))
	}
	const definition = text.match(/^ {0,3}\[[^\]]+\]:\s*(?:<([^>]+)>|(\S+))/)
	if (definition) targets.add(linkTarget(file, definition[1] ?? definition[2]))
	for (const match of text.matchAll(/`([^`]+)`/g)) targets.add(posix.normalize(match[1]))
	for (const target of targets) {
		if (!changed.has(target)) continue
		if (!matches.has(target)) matches.set(target, [])
		matches.get(target).push(`  ${display(file)}:${line}`)
	}
}

if (changed.size) {
	const result = spawnSync(
		'git',
		[
			'grep',
			'--no-column',
			'--no-color',
			'--no-heading',
			'-n',
			'-z',
			'-I',
			'-F',
			'-e',
			']',
			'-e',
			'`',
			'HEAD',
			'--',
			':(icase)*.md',
			':(icase)*.markdown',
		],
		options,
	)
	if (result.error) throw result.error
	if (result.status !== 0 && result.status !== 1) throw new Error(result.stderr)
	for (const [, file, line, text] of result.stdout.matchAll(/HEAD:([^\0]+)\0(\d+)\0([^\n]*)/g)) {
		scan(file, line, text)
	}
}

if (!matches.size) console.log('No linked documents.')
for (const target of [...matches.keys()].sort()) {
	console.log(display(target))
	console.log(matches.get(target).join('\n'))
}
