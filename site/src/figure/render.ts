import type { Body, Stroke } from "./body";

const maxClay = 26;
const maxWire = 48;

const vertex = `#version 300 es
in vec2 corner; uniform vec4 box; uniform vec2 size; out vec2 at;
void main(){ at = box.xy + (corner*.5+.5)*box.zw; gl_Position = vec4(at/size*2.-1., 0., 1.); }`;

// Clay is a soft union of capsules. The distance to it gives the outline, and a rounded
// profile of that distance gives the surface that the light falls on.
const fragment = `#version 300 es
precision highp float;
in vec2 at; out vec4 paint;
uniform vec4 clay[${maxClay}]; uniform vec4 rest[${maxClay}]; uniform vec2 radii[${maxClay}]; uniform int clayCount;
uniform vec4 wire[${maxWire}]; uniform int wireCount; uniform vec3 ring; uniform vec3 shift; uniform float gauge;
uniform vec2 origin; uniform float unit; uniform vec3 color; uniform vec3 vein;
uniform float marbling; uniform float seed; uniform float tight; uniform bool shadow; uniform bool spots;

float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
	return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }

float along(vec2 p, vec4 s, out vec2 off){ vec2 a=p-s.xy, b=s.zw-s.xy;
	float h=clamp(dot(a,b)/max(dot(b,b),1e-6),0.,1.); off=a-b*h; return h; }

float body(vec2 p){ float sum=0.; vec2 off;
	for(int i=0;i<clayCount;i++){ float h=along(p,clay[i],off); sum+=exp(-tight*(length(off)-mix(radii[i].x,radii[i].y,h))); }
	float d=-log(max(sum,1e-30))/tight, ground=.004-p.y;
	return max(d,ground)+log(1.+exp(-30.*abs(d-ground)))/30.; }

// Carries a point back to the standing figure, so veins and dents travel with the clay.
vec3 standing(vec2 p){ vec3 acc=vec3(0); float sum=0.; vec2 off;
	for(int i=0;i<clayCount;i++){ float h=along(p,clay[i],off); float r=mix(radii[i].x,radii[i].y,h);
		float w=exp(-tight*(length(off)-r)); vec2 u=normalize(clay[i].zw-clay[i].xy+1e-6), v=normalize(rest[i].zw-rest[i].xy+1e-6);
		vec2 local=vec2(dot(off,u),dot(off,vec2(-u.y,u.x)));
		acc+=w*vec3(mix(rest[i].xy,rest[i].zw,h)+local.x*v+local.y*vec2(-v.y,v.x),r); sum+=w; }
	return acc/max(sum,1e-30); }

float dome(float d, float r){ float x=clamp(-d/r,0.,1.); return r*sqrt(1.-(1.-x)*(1.-x)); }

float thumb(vec2 q, float turn, float size){ q=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*q;
	float fade=1.-smoothstep(size*.35,size,length(q*vec2(1.25,.9))); if(fade<=0.) return 0.;
	q.y+=size*.55; return sin((length(q*vec2(1.15,.62))+noise(q*14.+seed)*.05+noise(q*40.)*.008)*470.)*fade; }

// Dark patches with a light seam between them, as on a giraffe.
float patches(vec2 m){ m*=11.; vec2 cell=floor(m); float a=9., b=9.;
	for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 c=cell+vec2(x,y);
		float d=length(c+.5+.38*sin(vec2(hash(c),hash(c+7.))*6.28)-m); if(d<a){ b=a; a=d; } else b=min(b,d); }
	return smoothstep(.10,.24,b-a); }

float relief(vec2 m, float r){
	float h=(noise(m*7.+seed*3.)-.5)*.030+(noise(m*17.+seed*7.)-.5)*.010+(noise(m*60.)-.5)*.0016;
	vec2 a=m-vec2(.04+.1*fract(seed*1.7),.22+.2*fract(seed*2.3)), b=m-vec2(.42+.14*fract(seed*3.1),.78-.1*fract(seed));
	h+=.0006*(thumb(a,seed,.12)+thumb(b,seed*2.+1.,.11));
	h-=.012*exp(-dot(a,a)*140.)+.010*exp(-dot(b,b)*160.);
	return h*clamp(r*10.,.55,1.); }

float metal(vec2 p){ p-=shift.xy; vec2 pivot=vec2(.3,1.1); float c=cos(shift.z), s=sin(shift.z);
	p=mat2(c,-s,s,c)*(p-pivot)+pivot; float d=1e3; vec2 off;
	for(int i=0;i<wireCount;i++){ along(p,wire[i],off); d=min(d,length(off)); }
	if(ring.z>0.) d=min(d,abs(length(p-ring.xy)-ring.z));
	return d; }

void main(){
	vec2 p=(at-origin)/unit; float px=1./unit;
	if(shadow){ vec2 q=p-vec2(.05,-.06);
		float a=max((1.-smoothstep(-.06,.10,body(q)))*.30,(1.-smoothstep(-.01,.03,metal(q)-gauge))*.17);
		if(p.y<0.) a*=smoothstep(-.18,0.,p.y);
		paint=vec4(vec3(.16,.05,.2)*a,a); return; }

	vec4 c=vec4(0); float w=metal(p), inWire=smoothstep(px,-px,w-gauge);
	if(inWire>0.){ float x=clamp(w/gauge,0.,1.); vec2 g=vec2(metal(p+vec2(px,0))-w,metal(p+vec2(0,px))-w)/px;
		float l=max(0.,dot(normalize(vec3(g*x,sqrt(1.-x*x)+.05)),normalize(vec3(-.5,.75,.55))));
		c=vec4(vec3(.20,.13,.24)*(.45+.8*l)+pow(l,14.)*.7,1.)*inWire; }

	float d=body(p), inClay=smoothstep(px,-px,d);
	if(inClay>0.){ vec3 m=standing(p); float r=m.z*.93, e=.004, base=dome(d,r), rough=relief(m.xy,m.z);
		vec2 g=vec2(dome(body(p+vec2(e,0)),r)-base,dome(body(p+vec2(0,e)),r)-base)/e;
		g+=vec2(relief(m.xy+vec2(.0022,0),m.z)-rough,relief(m.xy+vec2(0,.0022),m.z)-rough)/.0022*1.15;
		vec3 n=normalize(vec3(-g,1.)), light=normalize(vec3(-.48,.72,.62));
		vec2 s=m.xy+vec2(noise(m.xy*3.1+seed*5.),noise(m.xy*3.1+9.+seed*2.))*.55;
		float band=sin(s.x*9.+s.y*15.+seed*3.+noise(s*9.)*1.6);
		float edge=1.-marbling;
		float swirl=smoothstep(.35+edge,.80+edge,band)*smoothstep(.32,.62,noise(m.xy*2.3+seed*11.));
		vec3 hue=mix(color,vein,spots?patches(m.xy)*marbling:swirl*min(1.,marbling*1.2));
		vec3 lit=mix(hue*hue*.62+vec3(.03,0.,.04),hue*1.10,max(0.,(dot(n,light)+.35)/1.35));
		lit*=mix(.70,1.,smoothstep(0.,m.z*.7,-d))*mix(.80,1.,smoothstep(0.,.22,p.y));
		lit+=pow(max(0.,dot(n,normalize(light+vec3(0,0,1)))),26.)*.13*mix(vec3(1),hue,.3);
		lit+=pow(1.-n.z,3.)*vec3(.09,.07,.12);
		c=mix(c,vec4(lit,1.),inClay); }
	paint=c; }`;

export interface Placement {
	body: Body;
	/** Left edge and ground line in CSS pixels from the top left, and pixels per unit. */
	x: number;
	y: number;
	unit: number;
	/** A picture that lies inside another object has no shadow of its own. */
	flat?: boolean;
}

const rgb = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
const segments = (strokes: Stroke[]) =>
	strokes.flatMap((stroke) =>
		stroke.slice(1).flatMap((end, i) => [stroke[i]![0], stroke[i]![1], end[0], end[1]]),
	);
const widths = (strokes: Stroke[]) =>
	strokes.flatMap((stroke) => stroke.slice(1).flatMap((end, i) => [stroke[i]![2], end[2]]));

/** Right edge of the figure. The quad ends a little further, where shadows have faded. */
const reach = (body: Body) =>
	Math.max(...[...body.clay, ...body.wire].flatMap((stroke) => stroke.map(([x]) => x)));

function shader(gl: WebGL2RenderingContext, type: number, source: string) {
	const part = gl.createShader(type)!;
	gl.shaderSource(part, source);
	gl.compileShader(part);
	return part;
}

/** Returns nothing when the browser has no WebGL 2. The page then keeps its still picture. */
export function renderer(canvas: HTMLCanvasElement) {
	const gl = canvas.getContext("webgl2", { antialias: false, powerPreference: "low-power" });
	if (!gl) return;
	const program = gl.createProgram();
	gl.attachShader(program, shader(gl, gl.VERTEX_SHADER, vertex));
	gl.attachShader(program, shader(gl, gl.FRAGMENT_SHADER, fragment));
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
	gl.useProgram(program);
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
	const corner = gl.getAttribLocation(program, "corner");
	gl.enableVertexAttribArray(corner);
	gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
	gl.enable(gl.BLEND);
	gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
	const locations = new Map<string, WebGLUniformLocation | null>();
	const u = (name: string) => {
		if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
		return locations.get(name)!;
	};

	return function draw(width: number, height: number, density: number, items: Placement[]) {
		const [w, h] = [Math.round(width * density), Math.round(height * density)];
		if (canvas.width !== w) canvas.width = w;
		if (canvas.height !== h) canvas.height = h;
		gl.viewport(0, 0, w, h);
		gl.clearColor(0, 0, 0, 0);
		gl.clear(gl.COLOR_BUFFER_BIT);
		gl.uniform2f(u("size"), w, h);
		for (const shadow of [1, 0]) {
			for (const { body, x, y, unit, flat } of items) {
				if (shadow && flat) continue;
				const scale = unit * density;
				const [left, ground] = [x * density, h - y * density];
				const clay = segments(body.clay);
				const wire = segments(body.wire);
				gl.uniform4f(
					u("box"),
					left - scale * 0.4,
					ground - scale * 0.2,
					scale * (reach(body) + 0.85),
					scale * 2.1,
				);
				gl.uniform4fv(u("clay"), clay);
				gl.uniform4fv(u("rest"), segments(body.rest));
				gl.uniform2fv(u("radii"), widths(body.clay));
				gl.uniform1i(u("clayCount"), clay.length / 4);
				if (wire.length) gl.uniform4fv(u("wire"), wire);
				gl.uniform1i(u("wireCount"), wire.length / 4);
				gl.uniform3f(u("ring"), ...(body.ring ?? ([0, 0, 0] as const)));
				gl.uniform3f(u("shift"), ...body.wireShift);
				gl.uniform1f(u("gauge"), Math.max(body.ring ? 0.0165 : 0.0095, 1.7 / unit));
				gl.uniform2f(u("origin"), left, ground);
				gl.uniform1f(u("unit"), scale);
				gl.uniform3fv(u("color"), rgb(body.color));
				gl.uniform3fv(u("vein"), rgb(body.vein));
				gl.uniform1f(u("marbling"), body.marbling);
				gl.uniform1i(u("spots"), body.pattern === "spots" ? 1 : 0);
				gl.uniform1f(u("seed"), body.seed);
				gl.uniform1f(u("tight"), body.tightness);
				gl.uniform1i(u("shadow"), shadow);
				gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
			}
		}
	};
}
