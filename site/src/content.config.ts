import { glob } from "astro/loaders";
import { defineCollection, z } from "astro:content";

const update = z.object({
	title: z.string(),
	description: z.string(),
	date: z.coerce.date(),
	summary: z.string(),
	tag: z.enum(["deployment", "testing", "architecture", "tooling", "design"]),
	link: z.string().optional(),
	linkLabel: z.string().optional(),
});
const chapter = z.object({
	title: z.string(),
	description: z.string(),
	summary: z.string(),
	order: z.number(),
	part: z.enum(["start", "shape", "work", "check"]),
});
const skill = z.object({ name: z.string(), description: z.string() });

function markdown(path: string) {
	return glob({ pattern: "*.md", base: "./src/content/" + path });
}

export const collections = {
	guide: defineCollection({ loader: markdown("guide"), schema: chapter }),
	guideRu: defineCollection({ loader: markdown("ru/guide"), schema: chapter }),
	updates: defineCollection({ loader: markdown("updates"), schema: update }),
	updatesRu: defineCollection({ loader: markdown("ru/updates"), schema: update }),
	skills: defineCollection({
		loader: glob({
			pattern: "*/SKILL.md",
			base: "../skills",
			generateId: ({ entry }) => entry.split("/")[0],
		}),
		schema: skill,
	}),
	skillsRu: defineCollection({ loader: markdown("ru/skills"), schema: skill }),
};
