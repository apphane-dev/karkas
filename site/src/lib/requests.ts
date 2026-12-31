import { locale } from "./i18n";

type Text = readonly [english: string, russian: string];

/** What a person might say to start each skill, and what they have at the end. */
const requests: Record<string, { ask: Text; result: Text }> = {
	"deliver-task": {
		ask: ["People should be able to share a note.", "Хочу, чтобы заметкой можно было поделиться"],
		result: [
			"Look for the reviewed branch or pull request. Check which tests ran on that commit.",
			"Найдите ветку или PR после ревью. Проверьте, какие тесты запускали на этом коммите.",
		],
	},
	"design-change": {
		ask: ["How should sharing a note work?", "Как должна работать отправка заметки?"],
		result: [
			"Before coding, the agent should explain what people will see, what can fail and which choice is yours.",
			"До начала работы над кодом агент должен объяснить, что увидит человек, что может сломаться и что решать вам.",
		],
	},
	experiment: {
		ask: [
			"Let me try two ways to share a note.",
			"Дай попробовать два способа поделиться заметкой",
		],
		result: [
			"Compare both previews with the same sample data. The agent needs a separate request to change the product.",
			"Сравните оба варианта на одних тестовых данных. Для изменения продукта агенту нужна отдельная просьба.",
		],
	},
	"onboard-project": {
		ask: ["Set up this project with a PR template.", "Настрой этот проект и добавь шаблон PR"],
		result: [
			"Check the PR template against your contribution guide. Look for your stack, commands and rules in the project docs.",
			"Сверьте шаблон PR с правилами проекта. Проверьте стек, команды и правила в документации.",
		],
	},
	"process-backlog": {
		ask: ["/process-backlog map", "/process-backlog map"],
		result: [
			"If $ opens your skill menu, use $process-backlog map. Look for groups by user goal and a suggested first check.",
			"Если меню открывает символ $, введите $process-backlog map. Проверьте группировку по целям пользователей и предложение для первой проверки.",
		],
	},
	"review-change": {
		ask: ["Review this branch.", "Посмотри эту ветку"],
		result: [
			"Look for a verdict. Each finding should give the file, line and consequence for the user.",
			"Проверьте вердикт. Для каждого замечания нужны файл, строка и последствия для пользователя.",
		],
	},
};

export function request(id: string, lang?: string) {
	const { t } = locale(lang);
	const entry = requests[id];
	if (!entry) throw new Error(`Add an example request for the skill ${id} to src/lib/requests.ts`);
	return { ask: t(...entry.ask), result: t(...entry.result) };
}
