export interface Spring {
	value: number;
	speed: number;
}

/** Moves a spring towards `goal` in fixed steps, so the path does not depend on the frame rate. */
export function settle(
	spring: Spring,
	goal: number,
	{ stiffness, damping }: { stiffness: number; damping: number },
	seconds: number,
) {
	const step = 1 / 240;
	for (let left = seconds; left > 0; left -= step) {
		spring.speed += (stiffness * (goal - spring.value) - damping * spring.speed) * step;
		spring.value += spring.speed * step;
	}
	if (Math.abs(goal - spring.value) > 0.0006 || Math.abs(spring.speed) > 0.006) return false;
	spring.value = goal;
	spring.speed = 0;
	return true;
}
