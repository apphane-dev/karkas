import { abortVar, computed, withAsyncData, wrap } from '@reatom/core'

const origin = import.meta.env.VITE_API_ORIGIN
export const questions = computed(async () => {
	if (import.meta.env.DEV && !origin) {
		const { ready } = await wrap(import('./mocks'))
		await wrap(ready)
	}
	const url =
		!origin && import.meta.env.PROD
			? new URL('./sample.json', import.meta.url)
			: new URL('/api/questions.json', origin || location.origin)
	const response = await wrap(fetch(url, { signal: abortVar.require().signal }))
	if (!response.ok) throw new Error(`Request failed (${response.status})`)
	const data: unknown = await wrap(response.json())
	if (
		!data ||
		typeof data !== 'object' ||
		!('focus' in data) ||
		typeof data.focus !== 'string' ||
		!('reflect' in data) ||
		typeof data.reflect !== 'string'
	) {
		throw new Error('Invalid questions')
	}
	return { focus: data.focus, reflect: data.reflect }
}, 'questions').extend(withAsyncData())
