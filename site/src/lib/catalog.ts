import { getCollection } from "astro:content";
import { languages, locale } from "./i18n";

export async function chapters(lang?: string) {
	const entries = await getCollection(lang === "ru" ? "guideRu" : "guide");
	return entries.sort((a, b) => a.data.order - b.data.order);
}

/** The guide in the order someone needs it, with a title for each group of chapters. */
export async function guide(lang?: string) {
	const { t } = locale(lang);
	const entries = await chapters(lang);
	const titles = {
		start: t("Create a project", "Создать проект"),
		shape: t("Fit it to your repository", "Подключить к своему"),
		work: t("Hand out work", "Раздать задачи"),
		check: t("Check the result", "Проверить результат"),
	};
	return Object.entries(titles).map(([part, title]) => ({
		title,
		chapters: entries.filter(({ data }) => data.part === part),
	}));
}

export async function skills(lang?: string) {
	const entries = await getCollection(lang === "ru" ? "skillsRu" : "skills");
	return entries.sort((a, b) => a.id.localeCompare(b.id));
}

export async function updates(lang?: string) {
	const entries = await getCollection(lang === "ru" ? "updatesRu" : "updates");
	return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function entryPaths<T extends { id: string }>(read: (lang?: string) => Promise<T[]>) {
	const paths = await Promise.all(
		languages.map(async (lang) =>
			(await read(lang)).map((entry, index, all) => ({
				params: { lang, id: entry.id },
				props: { entry, before: all[index - 1], after: all[index + 1] },
			})),
		),
	);
	return paths.flat();
}
