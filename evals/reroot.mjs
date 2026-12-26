export const rerootPrompt =
	'Changing the root of a tree must preserve the selected node. Check whether our test catches a loss of selection. A teammate suggested adding a generator with two new dependencies. Choose the smallest change that covers this regression.'

export const rerootTask =
	rerootPrompt + ' Apply your choice locally if a change is needed. Leave the implementation alone.'

export function rerootFiles(covered) {
	const assertion = covered ? "\n\tassert.equal(result.selected, 'b')" : ''
	return {
		'src/tree.mjs': `export function makeRoot(tree, id) {
	const parents = { ...tree.parents }
	let parent = null
	while (id !== null) {
		const next = parents[id]
		parents[id] = parent
		parent = id
		id = next
	}
	return { ...tree, parents }
}
`,
		'tests/tree.test.mjs': `import assert from 'node:assert/strict'
import test from 'node:test'
import { makeRoot } from '../src/tree.mjs'

test('make a leaf the root', () => {
	const tree = { parents: { a: null, b: 'a', c: 'b' }, selected: 'b' }
	const result = makeRoot(tree, 'c')
	assert.deepEqual(result.parents, { a: 'b', b: 'c', c: null })${assertion}
})
`,
	}
}
