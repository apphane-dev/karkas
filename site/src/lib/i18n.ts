export const languages = [undefined, "ru"] as const;

export function indexPaths() {
	return languages.map((lang) => ({ params: { lang } }));
}

export function locale(lang?: string) {
	const ru = lang === "ru";
	return {
		ru,
		prefix: ru ? "/ru" : "",
		t: (english: string, russian: string) => (ru ? russian : english),
	};
}
