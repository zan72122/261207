"use strict";
/* ============================================================ 粒：光の粒・きらめき・泡・輪 */
const FXN = 1500, FX = [], FXA = { p: new Float32Array(FXN * 3), c: new Float32Array(FXN * 4), d: new Float32Array(FXN * 4) };
const K_GLOW = 0, K_BUB = 1, K_STAR = 2, K_RING = 3, K_DOT = 4;
const HALN = 100, HAL = { p: new Float32Array(HALN * 3), c: new Float32Array(HALN * 3), s: new Float32Array(HALN), n: 0 };
let fxPts, halPts;
function buildFx() {
  const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', FXA.p, 3], ['aC', FXA.c, 4], ['aD', FXA.d, 4]]) g.setAttribute(n, new THREE.BufferAttribute(a, s).setUsage(THREE.DynamicDrawUsage));
  const m = new THREE.ShaderMaterial({ ...PREMUL, uniforms: fullU({ px: W.px }), vertexShader: 'attribute vec4 aC, aD; uniform float px; varying vec4 vC; varying vec2 vD; void main(){ vC = aC; vD = aD.yz; vec4 p = viewMatrix*vec4(position,1.); gl_PointSize = min(420., aD.x*px/max(.4,-p.z)); gl_Position = projectionMatrix*p; }',
    fragmentShader: `varying vec4 vC; varying vec2 vD; void main(){ vec2 q = gl_PointCoord*2.-1.; q.y = -q.y; float r = length(q), a = 0., add = 0.; vec3 c = vC.rgb; float k = vD.x;
      if (k < .5) { a = pow(max(0., 1.-r), 2.2) + pow(max(0.,1.-r*2.6), 1.5)*.9; add = 1.; }
      else if (k < 1.5) { if (r > 1.) discard; float rim = smoothstep(.55,.92,r)*smoothstep(1.,.93,r); float hl = smoothstep(.26,.10,length(q-vec2(-.36,.40))); a = rim*.6 + hl + .05; c = mix(c, c+vec3(.4), hl); }
      else if (k < 2.5) { float ca = cos(vD.y), sa = sin(vD.y); q = mat2(ca,-sa,sa,ca)*q; float s = max(0., 1. - pow(abs(q.x),.5) - pow(abs(q.y),.5)); a = s*2.6 + pow(max(0.,1.-r),3.)*.8; add = 1.; }
      else if (k < 3.5) { a = smoothstep(.12,.0,abs(r-.86))*.9; add = 1.; }
      else { a = smoothstep(1.,.55,r) + pow(max(0.,1.-r),2.); add = 1.; }
      a *= vC.a; gl_FragColor = vec4(c*a, a*(1.-add)); }` });
  fxPts = new THREE.Points(g, m); fxPts.frustumCulled = false; fxPts.renderOrder = 30; fxPts.layers.set(LAY_NOREF); scene.add(fxPts);
  /* 光る魚のまわりの、ぼんやりした明かり */
  const h = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', HAL.p, 3], ['aC', HAL.c, 3], ['aS', HAL.s, 1]]) h.setAttribute(n, new THREE.BufferAttribute(a, s).setUsage(THREE.DynamicDrawUsage));
  halPts = new THREE.Points(h, new THREE.ShaderMaterial({ ...PREMUL, uniforms: fullU({ px: W.px }), vertexShader: 'attribute vec3 aC; attribute float aS; uniform float px; varying vec3 vC; void main(){ vC = aC; vec4 p = viewMatrix*vec4(position,1.); gl_PointSize = min(600., aS*px/max(.4,-p.z)); gl_Position = projectionMatrix*p; }', fragmentShader: 'varying vec3 vC; void main(){ float r = length(gl_PointCoord*2.-1.); float a = pow(max(0.,1.-r),2.); gl_FragColor = vec4(vC*a, 0.); }' })); halPts.frustumCulled = false; halPts.renderOrder = 10; scene.add(halPts);
}
function halo(x, y, z, c, k, s) { const i = HAL.n; if (i >= HALN) return; HAL.n++; HAL.p[i * 3] = x; HAL.p[i * 3 + 1] = y; HAL.p[i * 3 + 2] = z; HAL.c[i * 3] = c.r * k; HAL.c[i * 3 + 1] = c.g * k; HAL.c[i * 3 + 2] = c.b * k; HAL.s[i] = s; }
/* o: x,y,z,vx,vy,vz,life,size,kind,col[3],a,g(重力),drag,grow,spin,to(追尾先),path,delay,end */
function fx(o) { if (FX.length >= FXN) return o; o.t = -(o.delay || 0); o.vx ||= 0; o.vy ||= 0; o.vz ||= 0; o.z ??= 0; o.rot = rnd(TAU); o.a ??= 1; o.col ||= [1, 1, 1]; FX.push(o); return o; }
const _pv = V3();
function stepFx(dt) { for (let i = FX.length - 1; i >= 0; i--) { const o = FX[i]; o.t += dt; if (o.t >= o.life) { FX[i] = FX[FX.length - 1]; FX.pop(); if (o.end) o.end(o); } }
  for (const o of FX) { if (o.t < 0) continue; const u = Math.min(1, o.t / o.life); if (o.path) { o.path(u, _pv); o.x = _pv.x; o.y = _pv.y; o.z = _pv.z; if (o.trail && Math.random() < dt * o.trail) fx({ kind: K_GLOW, x: o.x + rnd(-.03, .03), y: o.y + rnd(-.03, .03), z: o.z, vy: -.08, life: rnd(.35, .7), size: o.size * .45, col: o.col, a: .7 }); }
    else { o.vy -= (o.g || 0) * dt; const d = Math.exp(-(o.drag || 0) * dt); o.vx *= d; o.vy *= d; o.vz *= d; o.x += o.vx * dt + (o.wob ? Math.sin(o.t * 2.3 + o.rot) * o.wob * dt : 0); o.y += o.vy * dt; o.z += o.vz * dt + (o.wob ? Math.cos(o.t * 1.9 + o.rot) * o.wob * dt : 0); if (o.floor && o.y < .03) { o.t = o.life; o.y = .03; if (Math.random() < .5) fx({ kind: K_GLOW, x: o.x, y: .05, z: o.z, life: rnd(1.2, 3), size: o.size * 1.5, col: o.col, a: .7, fo: .1 }); if (Math.random() < .12) sfx('drop'); } }
    o.rot += (o.spin || 0) * dt; } }
function drawFx() { let n = 0; for (const o of FX) { if (o.t < 0) continue; const u = Math.min(1, o.t / o.life), j = n * 3, k = n * 4; FXA.p[j] = o.x; FXA.p[j + 1] = o.y; FXA.p[j + 2] = o.z; const fade = Math.min(1, u * (o.in || 9)) * smooth(1, o.fo ?? .55, u) * (o.tw ? .55 + .45 * Math.sin(o.t * o.tw + o.rot * 3) : 1); FXA.c[k] = o.col[0]; FXA.c[k + 1] = o.col[1]; FXA.c[k + 2] = o.col[2]; FXA.c[k + 3] = o.a * fade; FXA.d[k] = o.size * (1 + (o.grow || 0) * u); FXA.d[k + 1] = o.kind; FXA.d[k + 2] = o.rot; n++; }
  const g = fxPts.geometry; g.setDrawRange(0, n); g.attributes.position.needsUpdate = g.attributes.aC.needsUpdate = g.attributes.aD.needsUpdate = true;
  const h = halPts.geometry; h.setDrawRange(0, HAL.n); h.attributes.position.needsUpdate = h.attributes.aC.needsUpdate = h.attributes.aS.needsUpdate = true; }
const rgb = (c, k = 1.3) => [c.r * k, c.g * k, c.b * k], C_WARM = [1.4, 1.05, .6];
const bez = (a, c, b) => (u, o) => { const k = u * u * (3 - 2 * u), i = 1 - k; return o.set(i * i * a.x + 2 * k * i * c.x + k * k * b.x, i * i * a.y + 2 * k * i * c.y + k * k * b.y, i * i * a.z + 2 * k * i * c.z + k * k * b.z); };
function sparkle(p, n, c, sp = 1, s = .16) { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(.3, 1) * sp; fx({ kind: Math.random() < .6 ? K_STAR : K_GLOW, x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rnd(.1), drag: 2.2, life: rnd(.5, 1.2), size: s * rnd(.6, 1.5), col: c, spin: rnd(-2, 2) }); } }
function bubbles(p, n, s = .05, sp = .16) { for (let i = 0; i < n; i++) fx({ kind: K_BUB, x: p.x + rnd(-sp, sp), y: p.y + rnd(-sp, sp) * .6, z: p.z, vy: rnd(.4, .9), life: rnd(.8, 1.9), size: s * rnd(.6, 1.6), wob: .12, col: [.55, .75, 1], a: .55, delay: rnd(.3), fo: .8 }); }
function ringFx(p, s = .5, c = C_WARM, life = .7, a = .8) { fx({ kind: K_RING, x: p.x, y: p.y, z: p.z, life, size: s * .5, grow: 3.2, col: c, a, fo: .1 }); }
