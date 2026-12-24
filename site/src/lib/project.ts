import { readdirSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { selectStack, slices, type Stack } from "../../../packages/create-karkas/src/slices";
import { locale } from "./i18n";

const root = resolve("../packages/create-karkas/slices");
const renamed = new Map([
	["_gitignore", ".gitignore"],
	["_npmrc", ".npmrc"],
]);

function contributions(name: string) {
	const folder = join(root, name);
	return readdirSync(folder, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile())
		.map((entry) => {
			const path = relative(folder, join(entry.parentPath, entry.name));
			if (path === "dependencies.json") return "package.json";
			return path
				.split(sep)
				.map((part) => renamed.get(part) ?? part)
				.join("/");
		})
		.sort();
}

type Application = Extract<Stack, { backend: string }>;
type Renderer = Stack["app"] | Application["view"];

export function projectOptions(lang?: string) {
	const { t } = locale(lang);
	const purposes: Record<string, string> = {
		core: t("Project rules, specs and backlog", "Правила проекта, спецификации и бэклог"),
		web: t("Build tasks, browser tests and CI", "Сборка, браузерные тесты и CI"),
		astro: t("Static page with typed content", "Статическая страница и типы для контента"),
		reatom: t("Reatom rules and agent skills", "Правила и навыки для работы с Reatom"),
		app: t("Page model and interaction tests", "Модель страницы и тесты взаимодействия"),
		spa: t("Client-side routing and build", "Сборка и маршрутизация в браузере"),
		ssr: t("Server rendering and hydration", "Серверный рендеринг и гидратация"),
		react: t("React views for the page model", "Компоненты React для модели страницы"),
		jsx: t("Direct bindings to DOM nodes", "Привязка данных к узлам DOM"),
		none: t("Local sample questions", "Вопросы из локальных файлов"),
		"rest-msw": t("HTTP client and mock responses", "HTTP-клиент и имитация ответов сервера"),
		convex: t("Live queries and a test database", "Подписки на данные и тестовая база"),
	};
	const sources: Record<Application["backend"], string> = {
		none: t("Local data", "Локальные данные"),
		"rest-msw": "REST + MSW",
		convex: t("Reactive database", "Реактивная база данных"),
	};
	const renderers = {
		react: { label: "React SPA", pattern: "check-in", title: "Check-in" },
		jsx: { label: t("SPA with @reatom/jsx", "SPA с @reatom/jsx") },
		ssr: { label: "React SSR" },
		astro: { label: "Astro", pattern: "handbook", title: "Handbook" },
	} satisfies Record<Exclude<Renderer, "spa">, { label: string; pattern?: string; title?: string }>;

	const recipes = Object.entries(renderers).flatMap(([id, renderer]) => {
		const options = id === "react" || id === "jsx" ? { app: "spa", view: id } : { app: id };
		const stack = selectStack(options);
		const choices = "backend" in stack ? Object.keys(sources) : [undefined];
		return choices.map((backend) => {
			const flags = { ...options, backend };
			const selected = selectStack(flags);
			const args = Object.entries(flags).flatMap(([key, value]) =>
				value ? [`--${key}`, value] : [],
			);
			const source = "backend" in selected ? sources[selected.backend] : "";
			return {
				id,
				backend,
				names: slices(selected),
				label: ["title" in renderer ? renderer.title : "", renderer.label, source]
					.filter(Boolean)
					.join(" / "),
				command: ["npm create karkas@latest my-app -- --git", ...args].join(" "),
			};
		});
	});
	const parts = [...new Set(recipes.flatMap(({ names }) => names))].map((name) => {
		const purpose = purposes[name];
		if (!purpose) throw new Error(`Missing setup description for slice ${name}`);
		return { name, purpose, files: contributions(name) };
	});
	return { renderers, sources, recipes, parts };
}
