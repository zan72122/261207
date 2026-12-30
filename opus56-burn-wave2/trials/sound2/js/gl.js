/* 仮の描画。窓口の形だけ決めてある。中身は描画担当が作り直す（窓口は変えない）。 */
var GL = (() => {
  'use strict';
  let g, cv, prog, sprog, view, VP, q = [], glass = [], balls = [], sparks = [], W, H, quad, sph, dpr = 1;
  const VS = `#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 c;layout(location=3)in vec4 q;uniform mat4 VP,M;uniform mat3 N;out vec3 vP,vN,vC;out vec4 vQ;void main(){vec4 w=M*vec4(p,1);vP=w.xyz;vN=N*n;vC=c;vQ=q;gl_Position=VP*w;}`;
  const FS = `#version 300 es
precision highp float;in vec3 vP,vN,vC;in vec4 vQ;uniform vec3 eye,tint;uniform float glow,alpha,day;out vec4 o;void main(){vec3 n=normalize(vN),v=normalize(eye-vP),l=normalize(vec3(-.45,.85,.5));if(dot(n,v)<0.)n=-n;float d=max(dot(n,l),0.);vec3 sun=mix(vec3(2.4,2.2,1.9),vec3(.5,.6,1.1),clamp(day-1.,0.,1.));vec3 h=normalize(l+v);float s=pow(max(dot(n,h),0.),mix(200.,8.,vQ.x))*(1.-vQ.x);vec3 a=mix(vec3(.35,.28,.24),vec3(.7,.75,.85),n.y*.5+.5);vec3 c=vC*tint;c=c*(a+d*sun*.5)+s*mix(vec3(1),vC,vQ.y)*sun+c*(vQ.w*2.+glow);float f=pow(1.-max(dot(n,v),0.),3.);o=vec4(pow(c/(1.+c*.35),vec3(1./2.2)),mix(1.,alpha+f*.6,step(alpha,.99)));}`;
  const SV = `#version 300 es
layout(location=0)in vec2 a;uniform mat4 VP;uniform vec4 S;uniform vec2 asp;out vec2 u;void main(){vec4 c=VP*vec4(S.xyz,1);c.xy+=a*S.w*asp;u=a;gl_Position=c;}`;
  const SF = `#version 300 es
precision highp float;in vec2 u;uniform vec4 C;uniform float kind;out vec4 o;void main(){float r=length(u),k=exp(-r*r*5.);if(kind>.5)k=max(0.,1.-abs(u.x*u.y)*30.-r)*1.2;if(kind>1.5)k=smoothstep(.12,0.,abs(r-.8));if(kind>2.5)k=exp(-r*r*3.);o=vec4(C.rgb*C.a*max(0.,k-.006),0.);}`;
  const sh = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(x)); g.attachShader(p, x); } g.linkProgram(p); p.u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const a = g.getActiveUniform(p, i); p.u[a.name] = g.getUniformLocation(p, a.name); } return p; };
  const A = {
    init(canvas) { cv = canvas; g = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); prog = sh(VS, FS); sprog = sh(SV, SF); quad = g.createVertexArray(); g.bindVertexArray(quad); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); sph = A.mesh(Mesh().mat({ color: '#ffffff', rough: .15 }).sphere(1, 18).build()); A.resize(); },
    resize(d = Math.min(2, devicePixelRatio || 1)) { dpr = d; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; },
    mesh(b, o = {}) { const va = g.createVertexArray(); g.bindVertexArray(va);[['pos', 3], ['nrm', 3], ['col', 3], ['mat', 4]].forEach(([k, n], i) => { g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, b[k], g.STATIC_DRAW); g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, 0, 0); }); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, b.idx, g.STATIC_DRAW); return { va, n: b.idx.length, glass: !!o.glass }; },
    begin(v) { view = { day: 0, time: 0, fov: .6, ...v }; VP = M4.mul(M4.persp(view.fov, W / H, .3, 80), M4.look(view.eye, view.at)); q = []; glass = []; balls = []; sparks = []; },
    draw(mesh, m, o = {}) { (mesh.glass ? glass : q).push([mesh, m, o]); },
    ball(b) { balls.push(b); }, spark(s) { sparks.push(s); },
    end() {
      g.viewport(0, 0, cv.width, cv.height); const n = Math.max(0, view.day - 1); g.clearColor(.75 - .65 * n, .8 - .68 * n, .85 - .6 * n, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.enable(g.DEPTH_TEST); g.useProgram(prog); const u = prog.u; g.uniformMatrix4fv(u.VP, false, VP); g.uniform3fv(u.eye, view.eye); g.uniform1f(u.day, view.day);
      const one = ([me, m, o]) => { const i = M4.inv(m); g.uniformMatrix4fv(u.M, false, m); g.uniformMatrix3fv(u.N, false, [i[0], i[4], i[8], i[1], i[5], i[9], i[2], i[6], i[10]]); g.uniform3fv(u.tint, o.tint || [1, 1, 1]); g.uniform1f(u.glow, o.glow || 0); g.uniform1f(u.alpha, me.glass ? .28 : o.alpha ?? 1); g.bindVertexArray(me.va); g.drawElements(g.TRIANGLES, me.n, g.UNSIGNED_INT, 0); };
      q.forEach(one); for (const b of balls) one([sph, M4.trs(b.x, b.y, b.z, 0, 0, 0, b.r), { tint: b.c, glow: b.glow }]);
      g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); glass.forEach(one); g.blendFunc(g.ONE, g.ONE); g.useProgram(sprog); g.uniformMatrix4fv(sprog.u.VP, false, VP); g.uniform2f(sprog.u.asp, 1 / Math.tan(view.fov / 2) * H / W, 1 / Math.tan(view.fov / 2)); g.bindVertexArray(quad);
      for (const s of sparks) { g.uniform4f(sprog.u.S, s.x, s.y, s.z, s.size); g.uniform4f(sprog.u.C, ...s.c, s.a ?? 1); g.uniform1f(sprog.u.kind, s.kind || 0); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); } g.depthMask(true); g.disable(g.BLEND);
    },
    project(p) { const m = VP, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * .5 + .5) * W, (.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * .5) * H, w]; },
    ray(x, y) { const i = M4.inv(VP), f = z => { const a = x / W * 2 - 1, b = 1 - y / H * 2, w = i[3] * a + i[7] * b + i[11] * z + i[15]; return [0, 1, 2].map(k => (i[k] * a + i[4 + k] * b + i[8 + k] * z + i[12 + k]) / w); }, a = f(-1), b = f(1), d = b.map((v, k) => v - a[k]), l = Math.hypot(...d); return { o: a, d: d.map(v => v / l) }; },
    get size() { return [W, H]; }, get dpr() { return dpr; }, stats: {}, quality() { },
  };
  return A;
})();
