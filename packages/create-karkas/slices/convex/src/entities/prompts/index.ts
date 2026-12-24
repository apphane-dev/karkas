import { atom, computed } from '@reatom/core'
import { reatomConvexClient } from '@reatomized/convex'
import { reatomConvexClientFake } from '@reatomized/convex/testing'
import { makeFunctionReference, type ApiFromModules } from 'convex/server'
import { sample } from '../../../convex/sample'

type API = ApiFromModules<{ prompts: typeof import('../../../convex/prompts') }>
const current: API['prompts']['current'] = makeFunctionReference('prompts:current')

function connect() {
	const url = import.meta.env.VITE_CONVEX_URL
	if (url) return reatomConvexClient(url)
	const fake = reatomConvexClientFake()
	fake.handleQuery(current, () => sample)
	return fake
}

const client = atom(connect, 'prompts.client')
const query = computed(() => client().query(current, {}), 'prompts.current')
export const questions = {
	data: computed(() => query().data(), 'prompts.data'),
	error: computed(() => query().error(), 'prompts.error'),
}
