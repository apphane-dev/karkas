import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { parse } from 'yaml'

function text(value) {
	return typeof value === 'string' && value.trim().length > 0
}

function checkHeader(source) {
	const header = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)
	assert.ok(header, 'expected YAML front matter')
	const fields = parse(header[1])
	assert.ok(['Reference', 'Playbook'].includes(fields?.type), 'expected Reference or Playbook')
	assert.ok(text(fields.description), 'expected a nonblank description')
	for (const key of Object.keys(fields))
		assert.ok(['type', 'description', 'criteria'].includes(key), 'unknown field: ' + key)
	if ('criteria' in fields) {
		const { criteria } = fields
		assert.ok(
			Array.isArray(criteria) && criteria.length && criteria.every(text),
			'expected criteria to be a nonempty list of nonblank strings',
		)
	}
}

for (const path of globSync('docs/**/*.md')) {
	test(path + ' declares its purpose', () => checkHeader(readFileSync(path, 'utf8')))
}

test('a misspelled field or malformed list cannot silently drop a local criterion', () => {
	const header = '---\ntype: Reference\ndescription: For teams checking setup requirements.\n'
	assert.throws(
		() => checkHeader(header + 'critera: [List tools]\n---\n'),
		/unknown field: critera/,
	)
	for (const value of ['List tools', '[]', '[List tools, " "]', '[true]'])
		assert.throws(() => checkHeader(header + 'criteria: ' + value + '\n---\n'), /expected criteria/)
})
