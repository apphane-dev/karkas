/** A point on a stroke: x, y and the clay radius there. y grows upwards from the ground. */
export type Point = readonly [x: number, y: number, r: number];
export type Stroke = readonly Point[];

/** Everything the renderer needs for one figure. Bodies hold no time: a pose is a value. */
export interface Body {
	clay: Stroke[];
	/** Same shape as `clay`, standing. Marbling follows these points as the clay moves. */
	rest: Stroke[];
	wire: Stroke[];
	ring?: Point;
	wireShift: readonly [x: number, y: number, turn: number];
	color: string;
	vein: string;
	/** 0 hides the second colour, 1 shows it. */
	marbling: number;
	pattern: "veins" | "spots";
	seed: number;
	/** How far neighbouring strokes melt into each other. Lower is softer. */
	tightness: number;
}

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** Progress of one part inside a longer movement, eased at both ends. */
export function span(t: number, from: number, to: number) {
	const x = clamp((t - from) / (to - from));
	return x * x * (3 - 2 * x);
}

export function between(from: Stroke, to: Stroke, t: (y: number) => number): Stroke {
	return from.map(([x, y, r], i): Point => {
		const [x2, y2, r2] = to[i]!;
		const k = t(y);
		return [mix(x, x2, k), mix(y, y2, k), mix(r, r2, k)];
	});
}

/** Adds a point between neighbours so a polyline reads as a curve. */
export function curve(stroke: Stroke): Stroke {
	const at = (i: number) => stroke[Math.min(stroke.length - 1, Math.max(0, i))]!;
	const middle = (i: number, k: 0 | 1 | 2) =>
		(-at(i - 1)[k] + 9 * at(i)[k] + 9 * at(i + 1)[k] - at(i + 2)[k]) / 16;
	return stroke.flatMap((point, i): Point[] =>
		i === stroke.length - 1 ? [point] : [point, [middle(i, 0), middle(i, 1), middle(i, 2)]],
	);
}
