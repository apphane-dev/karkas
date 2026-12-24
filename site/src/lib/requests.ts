import { locale } from "./i18n";

type Text = readonly [english: string, russian: string];

/** What a person might say to start each skill, and what they have at the end. */
const requests: Record<string, { ask: Text; result: Text }> = {
	"accept-app": {
		ask: ["Test the app against the spec.", "Проверь приложение по спецификации"],
		result: [
			"The agent goes through every scenario in a real browser and lists what does not match.",
			"Агент пройдёт все сценарии в настоящем браузере и перечислит, что не совпало.",
		],
	},
	"audit-product": {
		ask: [
			"Do buttons jump anywhere else when data loads?",
			"Где ещё кнопки прыгают, пока грузятся данные?",
		],
		result: [
			"You get the places with the same defect, which ones the agent reproduced and what it did not check.",
			"Вы получите места с тем же дефектом. Агент отметит, что удалось воспроизвести и что он не проверял.",
		],
	},
	"coordinate-work": {
		ask: ["What can start now?", "За что можно взяться прямо сейчас?"],
		result: [
			"The agent compares tasks, branches and open pull requests, and names work that will not collide.",
			"Агент сравнит задачи, ветки и открытые PR и назовёт работу, которая никому не помешает.",
		],
	},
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
	"improve-process": {
		ask: ["Why did review miss this?", "Почему ревью это пропустило?"],
		result: [
			"The agent finds the instruction that failed and tries the fix on the old case and on a new one.",
			"Агент найдёт инструкцию, которая подвела, и проверит правку на том же случае и ещё на одном.",
		],
	},
	"manage-backlog": {
		ask: ["What should I work on?", "Чем мне заняться?"],
		result: [
			"The agent reads the backlog and recommends one entry that is ready, with the reason.",
			"Агент прочитает бэклог и посоветует, что уже можно делать. И объяснит почему.",
		],
	},
	"onboard-project": {
		ask: ["Set up this project with a PR template.", "Настрой этот проект и добавь шаблон PR"],
		result: [
			"The agent checks the stack, commands and local rules, and writes them where other agents will look.",
			"Агент проверит стек, команды и правила проекта и запишет их там, где их найдут другие агенты.",
		],
	},
	"plan-delivery": {
		ask: ["Plan backup and restore.", "Распланируй резервное копирование и восстановление"],
		result: [
			"You get several parts in order. The app works after each one.",
			"Вы получите несколько частей по порядку. После каждой приложение работает.",
		],
	},
	"review-change": {
		ask: ["Review this branch.", "Посмотри эту ветку"],
		result: [
			"You get a list of problems with the file, the line and what goes wrong for a person, then a verdict.",
			"Вы получите список проблем: файл, строка, что пойдёт не так у человека. В конце вердикт.",
		],
	},
	"shape-product": {
		ask: ["Shape the product from the brief.", "Опиши продукт по заданию"],
		result: [
			"The agent asks what the brief leaves open and writes short specs. Parts for later go into the backlog.",
			"Агент спросит о том, чего нет в задании, и напишет короткие спецификации. Части на потом попадут в бэклог.",
		],
	},
};

export function request(id: string, lang?: string) {
	const { t } = locale(lang);
	const entry = requests[id];
	if (!entry) throw new Error(`Add an example request for the skill ${id} to src/lib/requests.ts`);
	return { ask: t(...entry.ask), result: t(...entry.result) };
}
