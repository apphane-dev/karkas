// Draws the still pictures in public/figure from src/figure. Run it after changing a figure.
import { writeFileSync } from "node:fs";
import { build } from "vite-plus";
import { chromium } from "playwright";

const result = await build({
	configFile: false,
	logLevel: "warn",
	build: {
		write: false,
		minify: false,
		lib: { entry: "scripts/stills.ts", formats: ["iife"], name: "stills" },
	},
});
const [{ output }] = [result].flat();
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent("<!doctype html>");
await page.addScriptTag({ content: output[0].code });
const pictures = await page.evaluate(() => window.pictures);
await browser.close();
for (const [name, url] of Object.entries(pictures)) {
	const bytes = Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
	writeFileSync(`public/figure/${name}.webp`, bytes);
	console.log(name, Math.round(bytes.length / 1024) + " KB");
}
