import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export const pair = v.object({ focus: v.string(), reflect: v.string() })

export default defineSchema({ prompts: defineTable(pair) })
