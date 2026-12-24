type Page = {
	heading: string
	description: string
	action: string
	details: string
}

export const content = {
	en: {
		heading: '{{project-title}}',
		description: 'A place to collect field notes.',
		action: 'Read the first note',
		details: 'Start with one observation. Record when and where you made it.',
	},
} satisfies Record<string, Page>
