import { between, clamp, curve, mix, type Body, type Point, type Stroke } from "./body";

type Pair = readonly [x: number, y: number];
interface Glyph {
	width: number;
	/** Where the wire leaves the clay: stroke 0, this point. */
	top: number;
	/** Each stroke standing, then the same points after the wire is gone. */
	strokes: readonly (readonly [standing: Pair[], slumped: Pair[], round?: true])[];
}

const radius = 0.118;
export const margin = radius;
const space = 0.16;

const K: Glyph = {
	width: 0.64,
	top: 3,
	strokes: [
		[
			[
				[0, 0],
				[0, 0.33],
				[0, 0.66],
				[0, 1],
			],
			[
				[0.08, 0],
				[0.03, 0.18],
				[-0.02, 0.32],
				[-0.1, 0.4],
			],
		],
		[
			[
				[0, 0.42],
				[0.3, 0.7],
				[0.6, 1],
			],
			[
				[0.08, 0.2],
				[0.34, 0.28],
				[0.62, 0.12],
			],
		],
		[
			[
				[0.16, 0.56],
				[0.4, 0.27],
				[0.62, 0],
			],
			[
				[0.16, 0.22],
				[0.42, 0.06],
				[0.72, 0],
			],
		],
	],
};
const A: Glyph = {
	width: 0.74,
	top: 3,
	strokes: [
		[
			[
				[0, 0],
				[0.12, 0.33],
				[0.24, 0.66],
				[0.37, 1],
			],
			[
				[-0.08, 0],
				[0, 0.15],
				[0.12, 0.28],
				[0.28, 0.38],
			],
		],
		[
			[
				[0.37, 1],
				[0.5, 0.66],
				[0.62, 0.33],
				[0.74, 0],
			],
			[
				[0.28, 0.38],
				[0.5, 0.42],
				[0.7, 0.24],
				[0.82, 0],
			],
		],
		[
			[
				[0.12, 0.3],
				[0.37, 0.3],
				[0.62, 0.3],
			],
			[
				[0.02, 0.08],
				[0.36, 0],
				[0.68, 0.06],
			],
		],
	],
};
const bowl = (foot: number): Pair[] => {
	const middle = (1 + foot) / 2;
	return [
		[0, 1],
		[0.3, 1],
		[0.5, 1 - (1 - middle) * 0.45],
		[0.55, middle],
		[0.5, foot + (middle - foot) * 0.45],
		[0.3, foot],
		[0, foot],
	];
};
const fallenBowl: Pair[] = [
	[0.18, 0.5],
	[0.4, 0.48],
	[0.58, 0.36],
	[0.64, 0.2],
	[0.55, 0.05],
	[0.38, 0.03],
	[0.02, 0.14],
];
const fallenStem: Pair[] = [
	[0, 0],
	[-0.02, 0.2],
	[0.04, 0.4],
	[0.18, 0.5],
];
const stem: Pair[] = [
	[0, 0],
	[0, 0.33],
	[0, 0.66],
	[0, 1],
];
const R: Glyph = {
	width: 0.58,
	top: 3,
	strokes: [
		[stem, fallenStem],
		[bowl(0.46), fallenBowl, true],
		[
			[
				[0.28, 0.46],
				[0.42, 0.24],
				[0.58, 0],
			],
			[
				[0.3, 0.12],
				[0.44, 0.03],
				[0.5, 0],
			],
		],
	],
};
const P: Glyph = {
	width: 0.56,
	top: 3,
	strokes: [
		[stem, fallenStem],
		[bowl(0.4), fallenBowl, true],
	],
};
const S: Glyph = {
	width: 0.54,
	top: 4,
	strokes: [
		[
			[
				[0.52, 0.82],
				[0.4, 0.97],
				[0.22, 1],
				[0.05, 0.89],
				[0.05, 0.7],
				[0.22, 0.55],
				[0.4, 0.45],
				[0.53, 0.28],
				[0.46, 0.07],
				[0.26, 0],
				[0.08, 0.05],
				[0, 0.2],
			],
			[
				[0.62, 0.24],
				[0.54, 0.38],
				[0.36, 0.45],
				[0.14, 0.43],
				[0, 0.32],
				[0.1, 0.18],
				[0.34, 0.18],
				[0.56, 0.1],
				[0.48, 0.02],
				[0.26, 0],
				[0.06, 0],
				[-0.08, 0.05],
			],
			true,
		],
	],
};
const C: Glyph = {
	width: 0.62,
	top: 4,
	strokes: [
		[
			[
				[0.6, 0.8],
				[0.47, 0.96],
				[0.28, 1],
				[0.1, 0.9],
				[0, 0.68],
				[0, 0.34],
				[0.1, 0.1],
				[0.28, 0],
				[0.47, 0.04],
				[0.6, 0.2],
			],
			[
				[0.7, 0.1],
				[0.62, 0.28],
				[0.44, 0.4],
				[0.2, 0.42],
				[0, 0.32],
				[-0.06, 0.16],
				[0.04, 0.02],
				[0.26, 0],
				[0.46, 0],
				[0.6, 0.03],
			],
			true,
		],
	],
};

/** KARKAS and КАРКАС have the same six stems. Only the third and last letters differ. */
export const word = (ru: boolean) => (ru ? [K, A, P, K, A, C] : [K, A, R, K, A, S]);

const inset = ([x, y]: Pair): Pair => [x, y * (1 - 2 * radius) + radius];

export function letter(
	glyph: Glyph,
	seed: number,
	pull: number,
	wirePull: number,
	rise: number,
	sway = 0,
): Body {
	const standing: Stroke[] = [];
	const slumped: Stroke[] = [];
	for (const [a, b, round] of glyph.strokes) {
		const shape = round ? curve : (stroke: Stroke) => stroke;
		standing.push(shape(a.map((p): Point => [...inset(p), radius])));
		slumped.push(shape(b.map((p): Point => [...inset(p), radius * (1.14 - 0.1 * p[1])])));
	}
	const [topX, topY] = standing[0]![glyph.top]!;
	// The top loses its support first.
	const give = (y: number) =>
		pull > 1 || pull < 0 ? pull : clamp(pull * 1.3 - 0.3 * (1 - y) * (1 - pull));
	return {
		clay: standing.map((stroke, i) => between(stroke, slumped[i]!, give)),
		rest: standing,
		wire: [
			...standing,
			[
				[topX, topY, 0],
				[topX, 1.005, 0],
			],
		],
		ring: [topX, 1.06, 0.055],
		wireShift: [0.03 * wirePull, wirePull * rise, sway + (seed % 2 ? 0.05 : -0.05) * wirePull],
		color: "#f07fb2",
		vein: "#e0402f",
		marbling: 0.9,
		pattern: "veins",
		seed: seed * 1.37 + 0.4,
		tightness: mix(26, 24, clamp(pull)),
	};
}

export interface Slot {
	x: number;
	y: number;
	width: number;
}
export interface Layout {
	/** Size of the picture and the slots, in units of one letter height. */
	width: number;
	height: number;
	rise: number;
	slots: Slot[];
}

/** Letter positions for one row, or two rows on a phone. `y` is the ground line from the top. */
export function layout(ru: boolean, phone: boolean): Layout {
	const glyphs = word(ru);
	const rows = phone ? [glyphs.slice(0, 3), glyphs.slice(3)] : [glyphs];
	const rise = phone ? 0.42 : 0.56;
	const pitch = phone ? 1.9 : 2.04;
	const label = 0.3;
	const rowWidth = (row: Glyph[]) =>
		row.reduce((sum, glyph) => sum + glyph.width + 2 * margin, 0) + space * (row.length - 1);
	const width = Math.max(...rows.map(rowWidth)) + 2 * 0.06;
	const slots = rows.flatMap((row, r) => {
		const gap = (width - 0.12 - rowWidth(row)) / (row.length - 1) + space;
		let x = 0.06;
		return row.map((glyph) => {
			const slot = { x: x + margin, y: pitch * (r + 1) - label, width: glyph.width };
			x += glyph.width + 2 * margin + gap;
			return slot;
		});
	});
	return { width, height: pitch * rows.length, rise, slots };
}
