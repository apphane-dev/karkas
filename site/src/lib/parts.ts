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
				"What the app must do, with numbered scenarios. Start with a request. The agent should update the spec and code together.",
				"Требования к приложению и сценарии с номерами. Начните с просьбы. Агент должен обновить спецификацию вместе с кодом.",
			),
			without: t(
				"“Share a note” could mean a link, a copy or editing together. How would a reviewer know which one you chose?",
				"«Поделиться заметкой» может означать ссылку, копию или совместную правку. Как ревьюеру узнать, что вы выбрали?",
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
				"If “let’s fix it later” stays in a chat, the next reviewer may raise the same question.",
				"Если «потом исправим» осталось в чате, на следующем ревью вопрос может возникнуть снова.",
			),
			from: "mise run backlog",
			proof: "signal (1)\n  shared-note-loses-long-text  (worth: later)",
			note: t(
				"In this example, a report of lost text would be a reason to revisit the issue.",
				"В этом примере повод вернуться к задаче появится, если кто-то сообщит о потере текста.",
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
				"You set the rules. Ask the agent to record code constraints, responsibilities and links in AGENTS.md. Project rules take precedence over a skill.",
				"Вы задаёте правила. Попросите агента указать в AGENTS.md ограничения для кода, кто что решает и где лежат документы. Эти правила важнее навыка.",
			),
			without: t(
				"A change to the file format could leave people unable to open last month’s notes.",
				"После смены формата у пользователей могут перестать открываться старые заметки.",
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
				"Each skill gives instructions for one kind of work, such as building a change or reviewing it. You can ask for a skill by name.",
				"У каждого навыка своя задача, например разработка или ревью. Можно указать нужный навык по имени.",
			),
			without: t(
				"You explain how to deliver a task. Tomorrow, in a new chat, you explain it again.",
				"Вы объясняете агенту, как доводить задачу до конца. Завтра, в новом чате, — ещё раз.",
			),
			from: "skills/deliver-task/SKILL.md",
			proof: quote(deliver, "Never disable a rule, lower a threshold or skip a test to pass."),
			note: t(
				"The delivery skill forbids turning off rules or skipping tests to pass a check.",
				"Навык разработки запрещает отключать правила и пропускать тесты ради успешной проверки.",
			),
			href: prefix + "/skills/",
			link: t("Read the skills", "Прочитать навыки"),
		},
		{
			id: "checks",
			name: t("Checks", "Проверки"),
			short: t("Checks", "Проверки"),
			what: t(
				"Commands for formatting, imports, types, specs and browser scenarios. You and the agent can run the same checks.",
				"Команды для проверки формата, импортов, типов, спецификаций и сценариев в браузере. Одни и те же проверки доступны вам и агенту.",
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
				"The reviewer must be independent of the author. A model from another vendor is preferable when available.",
				"Ревью нужно поручить агенту, который не писал изменение. Желательно выбрать модель другого разработчика.",
			),
			without: t(
				"The author can miss the same mistake twice.",
				"При повторной проверке автор может пропустить ту же ошибку.",
			),
			from: "skills/review-change/SKILL.md",
			proof: quote(
				review,
				"an empty list, a second click, a reload, a deleted item that something still points at",
			),
			note: t(
				"Cases the review skill calls out even when the scenarios pass.",
				"Даже если сценарии прошли, навык требует проверить пустой список, второй клик, перезагрузку и ссылку на удалённое.",
			),
			href: prefix + "/docs/opinions/",
			link: t("What should block approval", "Что мешает одобрить изменение"),
		},
	];
}
