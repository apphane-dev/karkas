// Browser entry for stills.mjs: draws each still picture the page shows without WebGL.
import type { Body } from "../src/figure/body";
import { giraffe } from "../src/figure/giraffe";
import { layout, letter, word } from "../src/figure/letters";
import { renderer } from "../src/figure/render";
import { bleed, pulledAtStart } from "../src/figure/timing";

function still(
	width: number,
	height: number,
	density: number,
	items: Parameters<NonNullable<ReturnType<typeof renderer>>>[3],
) {
	const canvas = document.createElement("canvas");
	renderer(canvas)!(width, height, density, items);
	return canvas.toDataURL("image/webp", 0.82);
}

const pictures: Record<string, string> = {};
for (const ru of [false, true]) {
	for (const phone of [false, true]) {
		const { width, height, rise, slots } = layout(ru, phone);
		const unit = (phone ? 390 : 1344) / width;
		const edge = width * unit * bleed;
		pictures[`letters-${ru ? "ru" : "en"}-${phone ? "phone" : "wide"}`] = still(
			width * unit + 2 * edge,
			height * unit + 2 * edge,
			phone ? 2 : 1.25,
			word(ru).map((glyph, i) => {
				const pull = i === pulledAtStart ? 1 : 0;
				return {
					body: letter(glyph, i, pull, pull, rise),
					x: slots[i]!.x * unit + edge,
					y: slots[i]!.y * unit + edge,
					unit,
				};
			}),
		);
	}
}
for (const [step, pose] of [0, 1, 2, 3.2, 4, 5].entries()) {
	pictures[`giraffe-${step}`] = still(420, 490, 2, [
		{ body: giraffe(pose), x: 30, y: 432, unit: 340 },
	]);
}
const bead: Body = {
	clay: [
		[
			[-0.07, 0.47, 0.25],
			[0.02, 0.55, 0.26],
			[0.1, 0.47, 0.24],
		],
	],
	rest: [
		[
			[0.33, 0.32, 0.12],
			[0.42, 0.4, 0.12],
			[0.5, 0.32, 0.12],
		],
	],
	wire: [],
	wireShift: [0, 0, 0],
	color: "#f07fb2",
	vein: "#e0402f",
	marbling: 0.9,
	pattern: "veins",
	seed: 1.77,
	tightness: 14,
};
pictures.bead = still(64, 64, 2, [{ body: bead, x: 30, y: 69, unit: 76 }]);
// Sticks as they lie in the box, for the setup page. The page stretches them to its width.
for (const [name, color, vein, seed] of [
	["pink", "#f07fb2", "#e0402f", 2.4],
	["yellow", "#f3c62f", "#e0402f", 3.7],
] as const) {
	const stick: Body["clay"] = [
		Array.from({ length: 9 }, (_, i) => [i * 0.55, 0.16 + 0.006 * Math.sin(i * 2.1 + seed), 0.14]),
	];
	pictures[`stick-${name}`] = still(900, 62, 1.5, [
		{
			body: { ...bead, clay: stick, rest: stick, color, vein, seed, marbling: 0.55, tightness: 26 },
			x: 30,
			y: 62,
			unit: 190,
			flat: true,
		},
	]);
}
Object.assign(window, { pictures });
