import { locale } from "./i18n";

type Text = readonly [english: string, russian: string];

/** What a person might say to start each skill, and what they have at the end. */
const requests: Record<string, { ask: Text; result: Text }> = {
	"deliver-task": {
		ask: ["People should be able to share a note.", "Хочу, чтобы заметкой можно было поделиться"],
		result: [
			"You get a reviewed branch or pull request with the checks already run.",
			"Вы получите ветку или PR: проверки пройдены, ревью проведено.",
		],
	},
	"design-change": {
		ask: ["How should sharing a note work?", "Как должна работать отправка заметки?"],
		result: [
			"Before any code, the agent says what people will see, what can fail and which choice is yours.",
			"До первой строки кода агент скажет, что увидит человек, что может сломаться и что решать вам.",
		],
	},
	experiment: {
		ask: [
			"Let me try two ways to share a note.",
			"Дай попробовать два способа поделиться заметкой",
		],
		result: [
			"You get two previews with the same sample data, and nothing in the product changes until you choose.",
			"Вы получите две пробные версии с одинаковыми данными. Продукт не изменится, пока вы не выберете.",
		],
	},
	"onboard-project": {
		ask: ["Set up this project with a PR template.", "Настрой этот проект и добавь шаблон PR"],
		result: [
			"The agent checks the stack, commands and local rules, and writes them where other agents will look.",
			"Агент проверит стек, команды и правила проекта и запишет их там, где их найдут другие агенты.",
		],
	},
	"process-backlog": {
		ask: ["/process-backlog map", "/process-backlog map"],
		result: [
			"If $ opens your skill menu, use $process-backlog map. The agent groups entries by user goal and suggests a first check.",
			"Если меню навыков открывает символ $, введите $process-backlog map. Агент сгруппирует записи по целям пользователей и предложит первую проверку.",
		],
	},
	"review-change": {
		ask: ["Review this branch.", "Посмотри эту ветку"],
		result: [
			"You get a list of problems with the file, the line and what goes wrong for a person, then a verdict.",
			"Вы получите список проблем: файл, строка, что пойдёт не так у человека. В конце вердикт.",
		],
	},
};

export function request(id: string, lang?: string) {
	const { t } = locale(lang);
	const entry = requests[id];
	if (!entry) throw new Error(`Add an example request for the skill ${id} to src/lib/requests.ts`);
	return { ask: t(...entry.ask), result: t(...entry.result) };
}
