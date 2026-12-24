/** The letter whose wire is out when the page opens: the second A, checks. */
export const pulledAtStart = 4;
/** How far the letter picture extends past its stage on each side, in stage widths. */
export const bleed = 0.03;
/** Springs: how hard each part is pulled to its goal and how fast the movement dies out. */
export const wireSpring = { stiffness: 210, damping: 24 };
export const slumpSpring = { stiffness: 46, damping: 9.5 };
export const riseSpring = { stiffness: 150, damping: 13 };
/** One swing of the hanging wire after the page opens. */
export const sway = { angle: 0.09, seconds: 1.6, turns: 2 };
