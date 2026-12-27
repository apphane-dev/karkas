import rules from "../../../skills/onboard-project/references/project/AGENTS.md?raw";
import deliver from "../../../skills/deliver-task/SKILL.md?raw";
import review from "../../../skills/review-change/SKILL.md?raw";
import { locale } from "./i18n";

/** Returns the quote as the source has it. A quote that the source no longer contains fails the build. */
function quote(source: string, text: string) {
	const flat = source.replace(/\s+/g, " ");
	if (!flat.includes(text))
		throw new Error(`The homepage quotes text that its source lacks: ${text}`);
	return text;
}

/** The six parts of a project, one per letter. `checks/site.test.mjs` runs the commands behind each `proof`. */
export function parts(lang?: string) {
	const { t, prefix } = locale(lang);
	return [
		{
			id: "specs",
			name: t("Specs", "Спецификации"),
			short: t("Specs", "Спеки"),
			what: t(
				"What the app must do, in plain sentences with numbered scenarios. This is not spec-driven development. You ask for a feature, and the agent updates the spec together with the code.",
				"Что приложение должно делать: обычные фразы и сценарии с номерами. Это не SDD. Вы просите функцию, а спецификацию агент обновляет вместе с кодом.",
			),
			without: t(
				"You ask for a way to share a note. The agent guesses whether you mean a link, a copy or editing together. Nobody can say it guessed wrong, because nothing says what right is.",
				"Вы просите: «Пусть заметкой можно будет поделиться». Ссылкой, копией или правкой вдвоём, агент додумает сам. И возразить нечего: нигде не записано, как правильно.",
			),
			from: "mise run check:specs",
			proof: "specs/backlog/share-note.md: unknown scenario S9",
			note: t(
				"A task that points to a scenario nobody wrote stops here.",
				"Задача ссылается на сценарий, которого никто не написал. Дальше она не пройдёт.",
			),
			href: prefix + "/docs/specs/",
			link: t("Why this is not SDD", "Почему это не SDD"),
		},
		{
			id: "backlog",
			name: t("Backlog", "Бэклог"),
			short: t("Backlog", "Бэклог"),
			what: t(
				"What nobody is doing now: a defect found along the way, a plan for later, a decision not to do something. You do not need an entry to start work.",
				"Всё, чем сейчас никто не занят: найденный по дороге дефект, план на потом, решение чего-то не делать. Чтобы начать работу, запись не нужна.",
			),
			without: t(
				"“Let’s fix it later” stays in an old chat. The next review finds the same thing and asks you again.",
				"«Потом исправим» осталось в старом чате. Следующее ревью находит то же самое и снова спрашивает вас.",
			),
			from: "mise run backlog",
			proof: "signal (1)\n  shared-note-loses-long-text  (worth: later)",
			note: t(
				"The agent found this while it built something else. It waits until someone loses text.",
				"Агент нашёл это, пока делал другое. Запись ждёт, когда кто-нибудь потеряет текст.",
			),
			href:
				prefix + t("/docs/specs/#what-goes-into-the-backlog", "/docs/specs/#что-попадает-в-бэклог"),
			link: t("What goes into the backlog", "Что попадает в бэклог"),
		},
		{
			id: "rules",
			name: t("Rules", "Правила"),
			short: t("Rules", "Правила"),
			what: t(
				"You set the rules. The agent records code constraints, who decides and where your documents are in AGENTS.md. These rules take precedence over a skill.",
				"Вы задаёте правила. В AGENTS.md агент записывает ограничения для кода, кто что решает и где лежат документы. Эти правила важнее навыка.",
			),
			without: t(
				"The agent changes the format in which your app saves notes. Last month’s notes no longer open, and you hear it from a user.",
				"Агент поменял формат, в котором приложение хранит заметки. Старые больше не открываются, и узнаёте вы об этом от пользователя.",
			),
			from: "AGENTS.md",
			proof: quote(
				rules,
				"Never assume that you must preserve compatibility, break it or provide a migration.",
			),
			note: t(
				"If your rules do not settle it, the agent has to ask you first.",
				"Если правила проекта не дают ответа, агент обязан сначала спросить вас.",
			),
			href: prefix + "/docs/rules/",
			link: t("Set project rules", "Правила проекта"),
		},
		{
			id: "skills",
			name: t("Skills", "Навыки"),
			short: t("Skills", "Навыки"),
			what: t(
				"Instructions for one kind of work each, such as building a change or reviewing it. The agent opens the one that matches your request.",
				"Инструкции, каждая для своей работы: сделать изменение, проверить его. Агент открывает ту, что подходит к вашему запросу.",
			),
			without: t(
				"You explain how to deliver a task. Tomorrow, in a new chat, you explain it again.",
				"Вы объясняете агенту, как доводить задачу до конца. Завтра, в новом чате, — ещё раз.",
			),
			from: "skills/deliver-task/SKILL.md",
			proof: quote(deliver, "Never disable a rule, lower a threshold or skip a test to pass."),
			note: t(
				"One line from the skill the agent uses to build a task.",
				"Строка из навыка, по которому агент делает задачу: не отключать правила и не пропускать тесты.",
			),
			href: prefix + "/skills/",
			link: t("Read the skills", "Прочитать навыки"),
		},
		{
			id: "checks",
			name: t("Checks", "Проверки"),
			short: t("Checks", "Проверки"),
			what: t(
				"Commands that pass or fail: formatting, imports, types, specs, browser scenarios. You and the agent run the same ones.",
				"Команды с однозначным ответом: формат, импорты, типы, спецификации, сценарии в браузере. Для вас и для агента они одни и те же.",
			),
			without: t(
				"“Done” means the agent says it is done.",
				"«Готово» значит только то, что агент написал «готово».",
			),
			from: "oxlint",
			proof: "'useState' import from 'react' is restricted. Use Reatom for state and actions.",
			note: t(
				"From a React project, where state belongs to Reatom.",
				"Это проект на React: состоянием в нём управляет Reatom.",
			),
			href: prefix + "/docs/verification/",
			link: t("Every check", "Все проверки"),
		},
		{
			id: "review",
			name: t("Review", "Ревью"),
			short: t("Review", "Ревью"),
			what: t(
				"An agent that did not write the change looks for what breaks. A model from another vendor, if you have one.",
				"Изменение смотрит агент, который его не писал. Лучше, если это модель другого разработчика.",
			),
			without: t(
				"The author marks its own homework. It gets full marks.",
				"Автор проверяет сам себя. И ставит себе пятёрку.",
			),
			from: "skills/review-change/SKILL.md",
			proof: quote(
				review,
				"an empty list, a second click, a reload, a deleted item that something still points at",
			),
			note: t(
				"Where the reviewer looks after the scenarios pass.",
				"Пустой список, второй клик, перезагрузка, ссылка на удалённое. Сюда ревьюер смотрит, когда сценарии уже пройдены.",
			),
			href: prefix + "/docs/opinions/",
			link: t("What reviewers block", "За что ревьюер не пропустит"),
		},
	];
}
