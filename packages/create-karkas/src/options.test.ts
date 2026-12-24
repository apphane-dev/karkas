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

test('picks the app and data client independently', () => {
	expect(parseOptions(['app']).stack).toEqual({ app: 'spa', view: 'react', backend: 'none' })
	expect(parseOptions(['site', '--app', 'astro']).stack).toEqual({ app: 'astro' })
	expect(parseOptions(['app', '--view', 'jsx', '--backend', 'convex']).stack).toEqual({
		app: 'spa',
		view: 'jsx',
		backend: 'convex',
	})
	expect(parseOptions(['app', '--app', 'ssr', '--backend', 'rest-msw']).stack).toEqual({
		app: 'ssr',
		view: 'react',
		backend: 'rest-msw',
	})
})

test.each([
	['--app', 'unknown'],
	['--view', 'unknown'],
	['--backend', 'unknown'],
	['--app', 'astro', '--view', 'react'],
	['--app', 'astro', '--backend', 'convex'],
	['--app', 'ssr', '--view', 'jsx'],
])('rejects unsupported stack options %s %s', (...flags) => {
	expect(() => parseOptions(['project', ...flags])).toThrow()
})
