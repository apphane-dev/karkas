import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { marked } from "marked";
import { parseFrontmatter } from "astro/markdown";

const ids = readdirSync("../skills", { withFileTypes: true })
	.filter((entry) => entry.isDirectory())
	.map((entry) => entry.name)
	.sort();
const read = (path) => readFileSync(path, "utf8");

export function translations() {
	assert.equal(ids.length, 12);
	assert.deepEqual(
		readdirSync("src/content/ru/skills").sort(),
		ids.map((id) => id + ".md"),
	);
	for (const id of ids) {
		const path = "src/content/ru/skills/" + id + ".md";
		const digest = createHash("sha256")
			.update(read("../skills/" + id + "/SKILL.md"))
			.digest("hex");
		assert.equal(
			parseFrontmatter(read(path)).frontmatter.sourceSha256,
			digest,
			"Review and update " +
				path +
				" against skills/" +
				id +
				"/SKILL.md, then set sourceSha256 to " +
				digest,
		);
	}
}

async function skillBody(page, id) {
	const { content, frontmatter } = parseFrontmatter(read("../skills/" + id + "/SKILL.md"));
	const code = marked.parse(content);
	const { title, heading, trigger, actual, expected } = await page.evaluate((html) => {
		const doc = new DOMParser().parseFromString(html, "text/html");
		const heading = doc.querySelector("h1");
		const title = heading.textContent;
		heading.remove();
		// Astro applies typographic quotes when it renders prose.
		const text = (el) =>
			el.textContent.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();
		const [first, ...body] = document.querySelector(".text").children;
		return {
			title,
			trigger: text(first),
			heading: document.querySelector("h1").textContent,
			expected: text(doc.body),
			actual: body
				.map((el) => el.textContent.trim() && text(el))
				.filter(Boolean)
				.join(" "),
		};
	}, code);
	assert.equal(heading, title, id);
	assert.ok(trigger.endsWith(frontmatter.description), id);
	assert.equal(actual, expected, id);
}

export async function inspectPages(page, origin, paths) {
	const pages = new Map();
	const overflow = [];
	for (const path of paths) {
		await page.goto(origin + path);
		const info = await page.evaluate(async () => {
			await document.fonts.ready;
			return {
				lang: document.documentElement.lang,
				headings: document.querySelectorAll("h1").length,
				width: document.documentElement.scrollWidth,
				targets: [...document.querySelectorAll("[id]")].map((e) => e.id),
				alternates: [...document.querySelectorAll("link[hreflang]")]
					.map((a) => [a.hreflang, new URL(a.href).pathname])
					.sort(),
				links: [...document.querySelectorAll("a[href]")]
					.filter((a) => a.origin === location.origin)
					.map((a) => ({
						path: a.pathname,
						hash: decodeURIComponent(a.hash.slice(1)),
						language: a.hreflang,
						main: !!a.closest("main"),
					})),
			};
		});
		const ru = path.startsWith("/ru/");
		const base = ru ? path.slice(3) : path;
		assert.equal(info.lang, ru ? "ru" : "en", path);
		assert.equal(info.headings, 1, path);
		if (info.width > 320) overflow.push([path, info.width]);
		assert.deepEqual(
			info.alternates,
			[
				["en", base],
				["ru", "/ru" + base],
			],
			path,
		);
		const switches = info.links.filter((a) => a.language);
		assert.equal(switches.length, 1, path);
		assert.equal(switches[0].language, ru ? "en" : "ru", path);
		assert.equal(switches[0].path, ru ? base : "/ru" + path, path);
		if (base === "/" || base === "/skills/") {
			for (const id of ids)
				assert.ok(
					info.links.some((a) => a.main && a.path === (ru ? "/ru" : "") + "/skills/" + id + "/"),
					path + " must link to " + id,
				);
		}
		const id = path.match(/^\/skills\/([^/]+)\/$/)?.[1];
		if (id) await skillBody(page, id);
		pages.set(path, info);
	}
	for (const [path, info] of pages) {
		for (const link of info.links) {
			const target = pages.get(link.path);
			const label = path + " links to " + link.path + "#" + link.hash;
			assert.ok(target, label);
			assert.equal(target.lang, link.language || info.lang, label);
			if (link.hash) assert.ok(target.targets.includes(link.hash), label);
		}
	}
	assert.deepEqual(overflow, [], "Pages wider than 320px");
}
