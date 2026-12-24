import { queryGeneric, type DataModelFromSchemaDefinition, type QueryBuilder } from 'convex/server'
import { sample } from './sample.ts'
import schema, { pair } from './schema.ts'

const query: QueryBuilder<DataModelFromSchemaDefinition<typeof schema>, 'public'> = queryGeneric

export const current = query({
	args: {},
	returns: pair,
	async handler(ctx) {
		const latest = await ctx.db.query('prompts').order('desc').first()
		if (!latest) return sample
		return { focus: latest.focus, reflect: latest.reflect }
	},
})
