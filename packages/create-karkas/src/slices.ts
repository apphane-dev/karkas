type Backend = 'none' | 'rest-msw' | 'convex'

export type Stack =
	| { app: 'astro' }
	| { app: 'spa'; view: 'react' | 'jsx'; backend: Backend }
	| { app: 'ssr'; view: 'react'; backend: Backend }

function choice<const T extends string>(name: string, value: string | undefined, choices: T[]) {
	if (value === undefined) return undefined
	const match = choices.find((option) => option === value)
	if (!match) throw new Error(`--${name} expects one of ${choices.join(', ')}.`)
	return match
}

export function selectStack(options: { app?: string; view?: string; backend?: string }): Stack {
	const app = choice('app', options.app, ['astro', 'spa', 'ssr'])
	const view = choice('view', options.view, ['react', 'jsx'])
	const backend = choice('backend', options.backend, ['none', 'rest-msw', 'convex'])
	if (app === 'astro') {
		if (view || (backend && backend !== 'none')) {
			throw new Error(
				'Static Astro pages have no SPA view or app backend. Use --app spa or --app ssr for data clients.',
			)
		}
		return { app }
	}
	if (app === 'ssr') {
		if (view === 'jsx')
			throw new Error('SSR needs --view react. Use --app spa for native @reatom/jsx.')
		return { app, view: 'react', backend: backend ?? 'none' }
	}
	return { app: 'spa', view: view ?? 'react', backend: backend ?? 'none' }
}

export function slices(stack: Stack) {
	if (stack.app === 'astro') return ['core', 'web', 'astro']
	return ['core', 'web', 'reatom', 'app', stack.app, stack.view, stack.backend]
}
