import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { chromium } from "playwright";
import { giraffe, storyPosition } from "../src/figure/giraffe.ts";
import { inspectPages, translations } from "./pages.mjs";
import { setup, clipboard, withoutScripts } from "./setup.mjs";

const origin = "https://karkas.test";
const output = resolve("../.var/dist/site");
const paths = readdirSync(output, { recursive: true })
	.filter((file) => file.endsWith("index.html"))
	.map((file) => "/" + file.slice(0, -"index.html".length));
const project = resolve("../skills/onboard-project/references/project");

async function visit(t, browser, options = {}) {
	const page = await browser.newPage({ viewport: { width: 320, height: 700 }, ...options });
	const errors = [];
	page.setDefaultTimeout(7500);
	page.on("pageerror", (error) => errors.push(error.message));
	await page.route("**/*", (route) => {
		const url = new URL(route.request().url());
		const file = join(output, url.pathname, url.pathname.endsWith("/") ? "index.html" : "");
		if (url.origin === origin && existsSync(file)) return route.fulfill({ path: file });
		errors.push(url.href);
		return route.abort();
	});
	t.after(async () => {
		await page.close();
		assert.deepEqual(errors, []);
	});
	return page;
}

function evidence(pageText) {
	const cwd = mkdtempSync(join(tmpdir(), "karkas-proof-"));
	function failure(args) {
		const result = spawnSync(process.execPath, args, { cwd, encoding: "utf8" });
		if (result.error) throw result.error;
		assert.equal(result.status, 1, result.stdout + result.stderr);
		return result.stdout + result.stderr;
	}
	const tasks = join(cwd, "specs/backlog");
	mkdirSync(tasks, { recursive: true });
	writeFileSync(join(cwd, "specs/README.md"), "# Specs");
	writeFileSync(join(tasks, "README.md"), "# Tasks");
	writeFileSync(
		join(tasks, "share-note.md"),
		"---\nadded: 2026-01-01\nworth: yes\nnext: ready\n---\n\n# People should be able to share a note\n\nSee S9.\n",
	);
	const scripts = join(project, ".config/scripts");
	const specs = failure([join(scripts, "specs.mjs")]);
	assert.ok(specs.includes(pageText["mise run check:specs"]), specs);
	writeFileSync(join(cwd, "example.ts"), 'import {useState} from "react";\nexport {useState};\n');
	const require = createRequire(import.meta.url);
	const oxlint = join(dirname(require.resolve("oxlint/package.json")), "bin/oxlint");
	const report = failure([
		oxlint,
		"--format",
		"json",
		"--config",
		join(project, ".oxlintrc.json"),
		"example.ts",
	]);
	const diagnostics = JSON.parse(report).diagnostics;
	assert.ok(
		diagnostics.some((d) => [d.message, d.help].join(" ") === pageText.oxlint),
		report,
	);
}

async function backlogEntries(page, prefix, listing) {
	await page.goto(origin + prefix + "/docs/specs/");
	const entries = await page.evaluate(() =>
		[...document.querySelectorAll(".text pre")]
			.filter((block) => block.textContent.startsWith("---"))
			.map((block) => [
				block.previousElementSibling.querySelector("code").textContent,
				block.textContent,
			]),
	);
	assert.equal(entries.length, 2);
	const cwd = mkdtempSync(join(tmpdir(), "karkas-backlog-"));
	mkdirSync(join(cwd, "specs/backlog"), { recursive: true });
	writeFileSync(join(cwd, "specs/README.md"), "# Specs");
	writeFileSync(join(cwd, "specs/backlog/README.md"), "# Backlog");
	for (const [file, text] of entries) writeFileSync(join(cwd, file), text);
	const run = (script) =>
		spawnSync(process.execPath, [join(project, ".config/scripts", script)], {
			cwd,
			encoding: "utf8",
		});
	const specs = run("specs.mjs");
	assert.equal(specs.status, 0, specs.stderr);
	const backlog = run("backlog.mts");
	assert.equal(backlog.status, 0, backlog.stderr);
	assert.ok(backlog.stdout.startsWith(listing), backlog.stdout);
}

async function letters(page, prefix) {
	await page.goto(origin + prefix + "/");
	const handles = page.locator(".handles button");
	const panels = page.locator(".parts article");
	assert.equal(await handles.count(), 6);
	assert.equal(await panels.count(), 6);
	for (const [i, button] of (await handles.all()).entries()) {
		const initial = await button.getAttribute("aria-pressed");
		assert.match(initial, /^(true|false)$/);
		await button.press("Space");
		assert.equal(await button.getAttribute("aria-pressed"), String(initial === "false"));
		assert.equal(await page.locator(".parts article:visible").count(), 1);
		assert.ok(await panels.nth(i).isVisible());
		await button.press("Enter");
		assert.equal(await button.getAttribute("aria-pressed"), initial);
	}
}

async function stableLetters(page, prefix) {
	await page.goto(origin + prefix + "/");
	const group = page.getByRole("group", { name: prefix ? "Вынуть проволоку" : "Pull out a wire" });
	const specs = group.getByRole("button", { name: prefix ? /Спеки/ : /Specs/ });
	const rules = group.getByRole("button", { name: prefix ? /Правила/ : /Rules/ });
	const story = page.getByRole("heading", {
		name: prefix ? "Как из одной фразы вырастает жираф" : "How one sentence becomes a giraffe",
	});
	await page.evaluate(() => document.fonts.ready);
	await specs.evaluate((button) => window.scrollBy(0, button.getBoundingClientRect().top - 60));

	const positions = await page.evaluateHandle(
		([button, heading]) => {
			const samples = [];
			function sample() {
				const box = button.getBoundingClientRect();
				samples.push([scrollY, box.top, box.bottom, heading.getBoundingClientRect().top + scrollY]);
				frame = requestAnimationFrame(sample);
			}
			let frame;
			sample();
			return async () => {
				await new Promise(requestAnimationFrame);
				await new Promise(requestAnimationFrame);
				cancelAnimationFrame(frame);
				return samples;
			};
		},
		[await specs.elementHandle(), await story.elementHandle()],
	);

	await specs.click();
	assert.equal(await specs.getAttribute("aria-pressed"), "true");
	await rules.click();
	assert.equal(await rules.getAttribute("aria-pressed"), "true");
	await rules.click();
	assert.equal(await rules.getAttribute("aria-pressed"), "false");
	await specs.press("Space");
	await specs.press("Enter");
	const samples = await positions.evaluate((finish) => finish());
	for (const position of samples) assert.deepEqual(position, samples[0]);
}

test("the lump opens the story and the wire rises beside the first paragraph", () => {
	const entering = giraffe(storyPosition([0.7, 1.45]));
	assert.equal(entering.wire.length, 0);
	const centered = giraffe(storyPosition([0.5, 1.25]));
	assert.ok(centered.wire[0].at(-1)[0] > 0.35, "the wire spans the back");
	const reading = giraffe(storyPosition([0.34, 1.09]));
	assert.ok(reading.wire[0].at(-1)[1] > 0.7, "the neck extends above the lump");
});

test("the short foot descends while the checks paragraph crosses the middle", () => {
	function footHeight(centers) {
		const leg = giraffe(storyPosition(centers)).clay[8];
		return leg.at(-1)[1];
	}
	assert.ok(footHeight([-1.29, -0.54, 0.08, 0.7, 1.32]) > 0.17, "the gap is visible");
	const midway = footHeight([-1.49, -0.74, -0.12, 0.5, 1.12]);
	assert.ok(midway > 0.06 && midway < 0.14, "the repair is in progress");
	assert.equal(footHeight([-1.65, -0.9, -0.28, 0.34, 0.96]), 0.035);
});

test("Russian translations track the installed skills", translations);

test("built site", { concurrency: 4 }, async (t) => {
	assert.ok(paths.includes("/") && paths.includes("/ru/"));
	const browser = await chromium.launch({ args: ["--disable-webgl"] });
	t.after(() => browser.close());
	const jobs = [];
	function run(name, fn, options) {
		jobs.push(t.test(name, async (ctx) => fn(await visit(ctx, browser, options))));
	}
	for (const prefix of ["", "/ru"]) {
		const lang = prefix ? "ru" : "en";
		for (const viewport of [
			{ width: 390, height: 844 },
			{ width: 1280, height: 720 },
		]) {
			run(
				lang + " letter choices keep scroll, controls and story in place at " + viewport.width,
				(page) => stableLetters(page, prefix),
				{ viewport },
			);
		}
		run(lang + " development notice fits above the fold", async (page) => {
			await page.goto(origin + prefix + "/");
			const name = prefix ? "Проект в разработке" : "Under construction";
			const notice = page.getByRole("note", { name });
			for (const viewport of [
				{ width: 320, height: 320 },
				{ width: 320, height: 480 },
				{ width: 1280, height: 720 },
			]) {
				await page.setViewportSize(viewport);
				await page.evaluate(() => document.fonts.ready);
				const box = await notice.boundingBox();
				assert.ok(box && box.y >= 0 && box.y + box.height <= viewport.height);
				assert.ok(box.x >= 0 && box.x + box.width <= viewport.width);
			}
		});
		run(lang + " commands, requests and downloads", (page) => setup(page, origin, prefix));
		run(
			lang + " navigation and setup without JavaScript",
			(page) => withoutScripts(page, origin, prefix),
			{ javaScriptEnabled: false },
		);
		run(lang + " keyboard controls and still picture without WebGL", async (page) => {
			await letters(page, prefix);
			const stage = page.locator(".stage");
			assert.ok(
				await stage
					.locator("img")
					.evaluate(
						(img) => img.complete && img.naturalWidth > 0 && getComputedStyle(img).opacity === "1",
					),
			);
			assert.equal(await stage.locator("canvas").isVisible(), false);
		});
	}
	run("all pages, links, language pairs and skill bodies at 320px", (page) =>
		inspectPages(page, origin, paths),
	);
	run("homepage and backlog examples match the project tools", async (page) => {
		await page.goto(origin + "/");
		const messages = await page
			.locator(".parts figure")
			.evaluateAll((figures) =>
				Object.fromEntries(
					figures.map((figure) => [
						figure.querySelector("figcaption").textContent.trim(),
						figure.querySelector("blockquote").textContent.trim(),
					]),
				),
			);
		evidence(messages);
		for (const prefix of ["", "/ru"])
			await backlogEntries(page, prefix, messages["mise run backlog"]);
	});
	await Promise.all(jobs);
	await t.test("copy both outputs and recover from clipboard denial", async (ctx) =>
		clipboard(await visit(ctx, browser), origin),
	);
	await t.test("reduced motion switches letters without scrolling animation", async (ctx) => {
		const gl = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
		ctx.after(() => gl.close());
		const page = await visit(ctx, gl, { reducedMotion: "reduce" });
		await stableLetters(page, "");
		await letters(page, "");
		assert.ok(await page.locator(".story li img").first().isVisible());
	});
});
