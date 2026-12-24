import { between, clamp, mix, span, type Body, type Point, type Stroke } from "./body.ts";

const back: Stroke = [
	[0.2, 0.5, 0.085],
	[0.36, 0.53, 0.098],
	[0.54, 0.55, 0.092],
];
const neck: Stroke = [
	[0.54, 0.55, 0.088],
	[0.64, 0.74, 0.054],
	[0.73, 0.95, 0.042],
	[0.76, 1.1, 0.038],
];
const head: Stroke = [
	[0.76, 1.1, 0.046],
	[0.84, 1.08, 0.038],
	[0.92, 1.03, 0.032],
];
const horns: Stroke[] = [
	[
		[0.75, 1.13, 0.015],
		[0.735, 1.21, 0.019],
	],
	[
		[0.785, 1.13, 0.015],
		[0.79, 1.215, 0.019],
	],
];
const ear: Stroke = [
	[0.73, 1.1, 0.018],
	[0.655, 1.12, 0.013],
];
const legs: Stroke[] = [
	[
		[0.18, 0.47, 0.045],
		[0.15, 0.24, 0.029],
		[0.17, 0.035, 0.032],
	],
	[
		[0.27, 0.47, 0.045],
		[0.27, 0.24, 0.029],
		[0.29, 0.035, 0.032],
	],
	[
		[0.51, 0.5, 0.042],
		[0.49, 0.25, 0.029],
		[0.49, 0.035, 0.032],
	],
	[
		[0.6, 0.52, 0.042],
		[0.61, 0.26, 0.029],
		[0.63, 0.035, 0.032],
	],
];
const tail: Stroke = [
	[0.14, 0.53, 0.015],
	[0.07, 0.42, 0.012],
	[0.06, 0.3, 0.022],
];
const strokes = [back, neck, head, ...horns, ear, ...legs, tail];
/** One spine from tail to nose, with each leg hooked over it. */
const frame: Stroke[] = [
	[...back, ...neck.slice(1), ...head.slice(1)],
	...legs.map(([hip, knee, foot]): Stroke => [
		[hip![0] + 0.02, 0.53, 0],
		knee!,
		[foot![0], 0.012, 0],
	]),
];
const headWire: Stroke[] = [
	...horns.map(([, tip]): Stroke => [neck.at(-1)!, tip!]),
	[neck.at(-1)!, ear[1]!],
];
const shortLeg = 8;
const tailIndex = strokes.length - 1;

const lump = strokes.map((stroke, i) =>
	stroke.map((_, k): Point => [
		0.4 + Math.cos(i * 2.4 + k) * 0.12,
		0.15 + Math.abs(Math.sin(i * 1.7 + k * 1.3)) * 0.13,
		0.115,
	]),
);

/** Draws the wire from its first point up to `t` of its length in points. */
function drawn(stroke: Stroke, t: number): Stroke {
	const last = t * (stroke.length - 1);
	const whole = Math.floor(last);
	const points = stroke.slice(0, whole + 1);
	const [a, b] = [stroke[whole], stroke[whole + 1]];
	if (a && b && last > whole) {
		const k = last - whole;
		points.push([mix(a[0], b[0], k), mix(a[1], b[1], k), 0]);
	}
	return points.length > 1 ? points : [];
}

/** Step centers in viewport heights. Start the lump low in the window so the wire
 * is visible when the first paragraph reaches the middle. */
export function storyPosition(centers: number[]) {
	const offsets = centers.map((center, i) => center - (i === 0 ? 0.84 : 0.5));
	const next = offsets.findIndex((offset) => offset > 0);
	if (next === 0) return 0;
	if (next < 0) return centers.length - 1;
	const [before, after] = [offsets[next - 1]!, offsets[next]!];
	return next - 1 + before / (before - after);
}

/**
 * The giraffe at a point in the story: 0 a lump, 1 bent wire, 2 clay on the wire with a leg
 * that misses the ground, 3.2 the leg fixed, 4 the missing tail added, 5 the spots.
 */
export function giraffe(step: number): Body {
	const bend = span(step, 0.15, 0.8);
	const climb = span(step, 1.1, 2);
	const fix = span(step, 2.65, 3.2);
	const grow = span(step, 3.2, 3.9);
	const spots = span(step, 4.1, 5);
	const standing = strokes.map((stroke, i) => {
		if (i === shortLeg) {
			const cut = 1 - fix;
			return stroke.map(([x, y, r], k): Point => [x, y + cut * 0.075 * k, r]);
		}
		if (i === tailIndex) {
			const root = tail[0]!;
			return tail.map(([x, y, r]): Point => [mix(0.2, x, grow), mix(root[1] - 0.02, y, grow), r]);
		}
		return stroke;
	});
	return {
		clay: standing.map((stroke, i) =>
			between(lump[i]!, stroke, (y) => clamp(climb * 1.45 - y * 0.45 * (1 - climb))),
		),
		rest: strokes,
		// The horns and ear need the full canvas height once the neck rises.
		wire: [
			...frame.map((stroke) => drawn(stroke, bend)),
			...headWire.map((stroke) => drawn(stroke, span(step, 0.55, 0.8))),
		].filter((stroke) => stroke.length),
		wireShift: [0, 0, 0],
		color: "#f6c52e",
		vein: "#b5402c",
		marbling: spots,
		pattern: "spots",
		seed: 2.2,
		tightness: 60,
	};
}
