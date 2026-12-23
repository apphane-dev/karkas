import { expect, test } from 'vitest'

import { parseOptions } from './options'

test('a brief turns Git on, and asks nothing', () => {
	expect(parseOptions(['app', '--brief', 'brief.md'])).toMatchObject({
		target: 'app',
		brief: 'brief.md',
		git: true,
	})
	expect(() => parseOptions(['app', '--brief', 'brief.md', '--no-git'])).toThrow('--no-git')
})

test('leaves the Git choice open when no option makes it', () => {
	expect(parseOptions(['app']).git).toBeUndefined()
	expect(parseOptions(['app', '--no-git']).git).toBe(false)
})
