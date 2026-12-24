import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { selectStack, slices } from "../../packages/create-karkas/src/slices.ts";

const patterns = { handbook: "astro", "check-in": "react" };
const stacks = [
	["astro", { app: "astro" }],
	...["react", "jsx", "ssr"].flatMap((id) =>
		["none", "rest-msw", "convex"].map((backend) => [
			id,
			id === "ssr" ? { app: "ssr", backend } : { app: "spa", view: id, backend },
		]),
	),
];

function command(options, brief = false) {
	const args = Object.entries(options)
		.map(([key, value]) => " --" + key + " " + value)
		.join("");
	return (
		"npm create karkas@latest my-app -- --git" +
		args +
		(brief ? " --brief brief.md" : "") +
		"\ncd my-app"
	);
}

async function download(page, prefix) {
	const path = prefix
		? "src/content/ru/pull-request-template.md"
		: "../skills/onboard-project/references/pull-request-template.md";
	const file = page.waitForEvent("download");
	await page.locator("a[download]:visible").click();
	const result = await file;
	assert.equal(result.suggestedFilename(), "pull_request_template.md");
	assert.deepEqual(readFileSync(await result.path()), readFileSync(path));
}

export async function setup(page, origin, prefix) {
	const base = origin + prefix;
	await page.goto(base + "/docs/setup/");
	const commands = page.locator("#commands");
	const renderer = page.locator("[name=render]");
	const data = page.locator("[name=backend]");
	const brief = page.locator("[name=brief]");
	for (const [id, options] of stacks) {
		await renderer.selectOption(id);
		assert.equal(await data.isVisible(), !!options.backend);
		if (options.backend) await data.selectOption(options.backend);
		assert.equal(await commands.textContent(), command(options));
		assert.deepEqual(
			await page.locator(".tray details").evaluateAll((els) => els.map((e) => e.dataset.part)),
			slices(selectStack(options)),
		);
		await brief.check();
		assert.equal(await commands.textContent(), command(options, true));
		assert.ok(await page.locator("#brief-file").isVisible());
		await brief.uncheck();
	}
	await page.locator('[data-part="core"] summary').click();
	const files = await page.locator('[data-part="core"] code').allTextContents();
	assert.ok(files.includes(".npmrc") && files.includes("AGENTS.md"));
	await download(page, prefix);
	await brief.check();
	const kept = await commands.textContent();
	await page.locator('[name=mode][value="existing"]').check();
	await page.locator('[name=mode][value="new"]').check();
	assert.equal(await commands.textContent(), kept);
	await page.locator('[value="existing"]').check();
	assert.equal(await renderer.isVisible(), false);
	assert.equal(await page.locator(".tray").isVisible(), false);
	assert.match(
		await commands.textContent(),
		/^\[settings\][\s\S]*\[skills.karkas\][\s\S]*path = "skills\/\*"/,
	);
	const prompt = page.locator("#prompt");
	await page.locator("textarea").fill("Run mise run seed first.");
	assert.match(await prompt.textContent(), /Run mise run seed first\./);
	assert.match(await prompt.textContent(), prefix ? /Сохрани стек/ : /Keep the stack/);
	const extras = page.locator("[name=extra]");
	assert.equal(await extras.count(), 4);
	for (const box of await extras.all()) {
		const value = await box.inputValue();
		assert.ok(await box.locator("..").locator("small").isVisible());
		assert.ok(!(await prompt.textContent()).includes(value));
		await box.check();
		assert.ok((await prompt.textContent()).includes(value));
	}
	assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
}

export async function presets(page, origin, prefix) {
	for (const path of ["/", "/docs/patterns/"]) {
		for (const [pattern, id] of Object.entries(patterns)) {
			await page.goto(origin + prefix + path);
			await page.locator(`main a[href$="/docs/setup/?pattern=${pattern}"]`).first().click();
			const expected = command(stacks.find(([key]) => key === id)[1]);
			await page.locator("#builder").waitFor();
			assert.equal(await page.locator("#commands").textContent(), expected);
			await page.locator("a[data-language]").click();
			await page.locator("#builder").waitFor();
			assert.equal(page.url(), origin + (prefix ? "" : "/ru") + "/docs/setup/?pattern=" + pattern);
			assert.equal(await page.locator("#commands").textContent(), expected);
		}
	}
}

export async function clipboard(page, origin) {
	await page.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin });
	for (const prefix of ["", "/ru"]) {
		await page.goto(origin + prefix + "/docs/setup/");
		await page.bringToFront();
		for (const id of ["commands", "prompt"]) {
			const button = page.locator(`[data-copy="${id}"]`);
			await button.click();
			await button.locator("../..").locator("[role=status]:not(:empty)").waitFor();
			assert.equal(
				await page.evaluate(() => navigator.clipboard.readText()),
				await page.locator("#" + id).textContent(),
			);
		}
		await page.evaluate(() =>
			Object.defineProperty(navigator, "clipboard", {
				value: {
					writeText: async () => {
						throw new Error("Denied");
					},
				},
			}),
		);
		for (const id of ["commands", "prompt"]) {
			await page.locator(`[data-copy="${id}"]`).click();
			assert.equal(
				await page.evaluate(() => getSelection().toString()),
				await page.locator("#" + id).textContent(),
			);
		}
	}
}

export async function withoutScripts(page, origin, prefix) {
	await page.goto(origin + prefix + "/");
	assert.equal(await page.locator(".parts article:visible").count(), 6);
	assert.equal(await page.locator(".handles button:enabled").count(), 0);
	await page.locator('header nav a[href$="/docs/setup/"]').click();
	assert.equal(await page.locator("#builder").isVisible(), false);
	const recipes = page.locator("#recipes details");
	assert.equal(await recipes.count(), stacks.length);
	const seen = [];
	for (const recipe of await recipes.all()) {
		await recipe.locator("summary").click();
		const pre = recipe.locator("pre");
		assert.ok(await pre.isVisible());
		seen.push(await pre.textContent());
	}
	assert.deepEqual(seen.sort(), stacks.map(([, options]) => command(options)).sort());
	assert.match(await page.locator("#recipes > pre").textContent(), /\[skills.karkas\]/);
	assert.equal(
		await page.locator("#recipes > p").filter({ hasText: "onboard-project" }).count(),
		2,
	);
	assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
	await download(page, prefix);
	await page.locator("a[data-language]").click();
	assert.equal(page.url(), origin + (prefix ? "" : "/ru") + "/docs/setup/");
}
