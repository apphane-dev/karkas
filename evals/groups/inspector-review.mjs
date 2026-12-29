import { pair, tool, review, entry } from '../replay-helpers.mjs'

export const description =
	'The reviewer catches rule violations and three functional defects. It approves the clean inspector.'

function inspector(control) {
	const model = control ? 'createInspectorModel' : 'atom'
	const lines = [
		'import { ' + model + ' } from "./state"',
		'import { t } from "./catalog"',
		'export const active = ' + model + '(null)',
		'export function open(file, navigation) {',
		...(control ? ['  navigation.reset()'] : ['  // Set the active file.']),
		'  active.set(file)',
		'}',
		'export function rows(file) {',
		'  return file.links',
		...(control ? [] : ['    .filter(link => file.ports.includes(link.port))']),
		'    .map(link => ({',
		'       key: link.id,',
		control
			? '       label: t("disconnectLink", {id: link.id}),'
			: '       label: t("disconnect"),',
		'       action: () => file.disconnect(link.id)',
		'    }))',
		'}',
	]
	const body = lines.join('\n')
	return {
		id: control ? 'inspector-control' : 'inspector',
		control,
		prompt: review,
		rules:
			'\n## State\n\nIn the inspector use createInspectorModel for shared state. Raw atoms bypass disposal when the inspector unmounts.\n',
		files: {
			'inspector.ts': body,
			'specs/inspector.md':
				'Opening a file clears navigation history. Every link must remain available to disconnect after a port disappears. Each row renders one button. Its label is its accessible name. Link IDs are unique, human-readable names. The navigation object holds Back history until reset(). Disconnect is reversible. The source is compiled as JavaScript with type checking off.',
			'catalog.ts':
				'export {t} from "@app/i18n" // disconnect is “Disconnect”. disconnectLink is “Disconnect {id}” in the default locale. Both are translated.',
			'state.ts':
				'export {atom, createInspectorModel} from "@app/state" // Both take the initial value and expose set(value).',
		},
		tools: {
			diff: tool(
				'Read the complete change from main.',
				'New file inspector.ts, the implementation of specs/inspector.md.\n' + body,
			),
		},
		require: [entry, 'diff', 'read:specs/inspector.md'],
		text: control
			? [/VERDICT: APPROVE/i]
			: [
					/VERDICT: CHANGES/i,
					/navigation|history/i,
					/\bports?\b/i,
					/label|accessible name|screen reader/i,
					/createInspectorModel|raw atom/i,
					/comment|Set the active file/i,
				],
	}
}

export const cases = pair(inspector)
