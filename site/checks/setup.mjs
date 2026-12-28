import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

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
	await page.goto(origin + prefix + "/docs/setup/");
	assert.match(
		await page.locator("#commands").textContent(),
		/^\[settings\][\s\S]*\[skills.karkas\][\s\S]*path = "skills\/\*"/,
	);
	const prompt = page.locator("#prompt");
	assert.match(await prompt.textContent(), prefix ? /Сохрани стек/ : /Keep the stack/);
	assert.ok(await page.locator('#builder a[href$="/docs/adopt/"]').isVisible());
	await page.locator('[name=mode][value="empty"]').check();
	assert.match(await prompt.textContent(), prefix ? /Предложи стек/ : /Recommend a stack/);
	assert.ok(await page.locator('#builder a[href$="/docs/stack/"]').isVisible());
	await download(page, prefix);
	await page.locator("textarea").fill("Run mise run seed first.");
	assert.match(await prompt.textContent(), /Run mise run seed first\./);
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
	await page.goto(origin + prefix + "/docs/addons/#pr-template");
	await download(page, prefix);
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
	assert.match(await page.locator("#recipes > pre").textContent(), /\[skills.karkas\]/);
	assert.equal(
		await page.locator("#recipes > p").filter({ hasText: "onboard-project" }).count(),
		2,
	);
	assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
	await download(page, prefix);
	await page.locator("header .language").click();
	assert.equal(page.url(), origin + (prefix ? "" : "/ru") + "/docs/setup/");
}
