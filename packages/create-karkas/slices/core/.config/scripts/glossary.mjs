import { marked } from 'marked'

const marker = /^\s*<!--\s*glossary\s*-->/i
const languageCode = /^[a-z]{2,3}(-[a-z\d]{2,8})*$/i

export function plainText(tokens) {
	return tokens
		.map((token) => (token.tokens ? plainText(token.tokens) : (token.text ?? '')))
		.join('')
}

const cellText = (cell) => plainText(cell.tokens).replace(/\s+/g, ' ').trim()

// Full case folding would merge distinct words such as Maße and Masse.
const fold = (word) => word.normalize('NFC').toLowerCase()

function hasMarker(token) {
	let found = false
	marked.walkTokens([token], ({ type, raw }) => {
		found ||= type === 'html' && marker.test(raw)
	})
	return found
}

/** Find the line of each marker and the block below it. */
function findMarkers({ file, source, tokens }) {
	const text = source.replace(/\r\n?/g, '\n')
	let end = 0
	const blocks = tokens
		.map((token) => {
			const start = text.indexOf(token.raw, end)
			end = start + token.raw.length
			return { token, line: text.slice(0, start).split('\n').length }
		})
		.filter(({ token }) => token.type !== 'space')
	return blocks.flatMap(({ token, line }, index) =>
		hasMarker(token) ? [{ file, line, below: blocks[index + 1] }] : [],
	)
}

function checkHeader(header) {
	if (header.length < 3)
		return [
			'the glossary needs columns for the term, its meaning and, last, the words to avoid. Add the missing column.',
		]
	const seen = new Set()
	return header.slice(2, -1).flatMap((language) => {
		if (!languageCode.test(language))
			return [
				`glossary column "${language}" is not a language code. Name a translation column with a code such as ru or pt-BR, and put the words to avoid last.`,
			]
		if (seen.has(fold(language)))
			return [`glossary column "${language}" is repeated. Keep one column per language.`]
		seen.add(fold(language))
		return []
	})
}

function checkWidth(row, expected) {
	const cells = row
		.trim()
		.replace(/^\|/, '')
		.replace(/(?<!\\)\|$/, '')
		.split(/(?<!\\)\|/)
	if (cells.length === expected) return []
	return [
		`row has ${cells.length} cells, expected ${expected}. Fill each column, write a literal pipe as \\| and leave a blank line after the table.`,
	]
}

function checkName({ language, name, term, line }, firstUse) {
	if (!name)
		return [
			`"${term}" has no ${language} translation. Add the preferred one, or repeat the term if ${language} keeps it.`,
		]
	const key = `${language}:${fold(name)}`
	const previous = firstUse.get(key)
	if (!previous) {
		firstUse.set(key, { term, line })
		return []
	}
	return [
		language
			? `${language} "${name}" already translates "${previous.term}" on line ${previous.line}. Give each term its own translation.`
			: `"${name}" is already defined on line ${previous.line}. Merge the rows or rename one term.`,
	]
}

function checkEntry({ cells, languages, line }, firstUse) {
	const [term, meaning, ...others] = cells.map(cellText)
	if (!term) return ['the term is empty. Name it or delete the row.']
	const names = [{ language: '', name: term }].concat(
		languages.map((language, index) => ({ language, name: others[index] })),
	)
	const problems = names.flatMap((name) => checkName({ ...name, term, line }, firstUse))
	if (!meaning) problems.push(`"${term}" has no meaning. Define it in one sentence.`)
	const avoid = others.at(-1).split(/[,;،؛、，；]/)
	if (avoid.some((word) => fold(word.trim()) === fold(term)))
		problems.push(`"${term}" is both the term and a word to avoid. Delete it from the last column.`)
	return problems
}

function checkTable(table, line) {
	const header = table.header.map(cellText)
	const headerProblems = checkHeader(header)
	if (headerProblems.length > 0) return headerProblems.map((problem) => `${line}: ${problem}`)
	const languages = header.slice(2, -1)
	const rows = table.raw.split('\n').slice(2)
	const firstUse = new Map()
	return table.rows.flatMap((cells, index) => {
		const row = { cells, languages, line: line + 2 + index }
		const width = checkWidth(rows[index], header.length)
		const problems = width.length > 0 ? width : checkEntry(row, firstUse)
		return problems.map((problem) => `${row.line}: ${problem}`)
	})
}

/** Return the number of terms and the problems, each with a file, a line and a fix. */
export function checkGlossaries(documents) {
	const [glossary, ...others] = documents.flatMap(findMarkers)
	if (!glossary) return { terms: 0, problems: [] }
	const { file, line, below } = glossary
	const problems = others.map(
		(other) =>
			`${other.file}:${other.line}: the glossary is already at ${file}:${line}. Move these terms there and delete this marker.`,
	)
	if (below?.token.type !== 'table') {
		problems.push(
			`${file}:${line}: no table directly below the glossary marker. Put the marker right above the table.`,
		)
		return { terms: 0, problems }
	}
	problems.push(...checkTable(below.token, below.line).map((problem) => `${file}:${problem}`))
	return { terms: below.token.rows.length, problems }
}
