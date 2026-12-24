import { action, atom, computed, context } from '@reatom/core'
import { questions } from '../../entities/prompts'
import { messages } from '../../shared/messages'

const mode = atom<'focus' | 'reflect'>('focus', 'practice.mode')
const visible = atom(false, 'practice.visible')
export const toggle = action(() => visible.set((value) => !value), 'practice.toggle')
export const title = computed(() => messages[mode()], 'practice.title')
export const label = computed(() => (visible() ? messages.hide : messages.show), 'practice.label')
export const question = computed(() => {
	if (!visible()) return ''
	const data = questions.data()
	if (questions.error()) return messages.failed
	return data?.[mode()] ?? messages.loading
}, 'practice.question')

export function createPage(input: string | null) {
	const frame = context.start()
	const initial = input === 'reflect' ? 'reflect' : 'focus'
	frame.run(() => mode.set(initial))
	return { frame, initial }
}
