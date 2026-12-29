"use strict";
/* ============================================================ 画面へ */
const RIP = Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 99, 0)); let ripN = 0; const _v = V3(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _e = new THREE.Euler(), _m4 = new THREE.Matrix4(), _s = V3(), _c1 = new THREE.Color();
function ripple(p, a) { _v.copy(p).project(camera); RIP[ripN++ % 4].set(_v.x * .5 + .5, _v.y * .5 + .5, 0, a); }
const DARKW = { hi: col('#3b5f9c'), mid: col('#16305f'), lo: col('#0a1838') }, VW = { fov: 40, asp: 4 / 3 };
function syncView() {
  /* カメラ */
  const k = G.tilt * G.tilt * (3 - 2 * G.tilt), t = G.t; const sx = Math.sin(t * .21) * .10 + G.camx * .30; camera.position.set(sx * (1 - k), lerp(3.30, 2.2, k) + Math.sin(t * .27) * .03, lerp(13, 12.2, k)); const pit = lerp(-.004, .50, k), yw = -sx * .055; camera.rotation.set(pit, yw, 0, 'YXZ'); camera.updateMatrixWorld();
  /* 水槽の光 */
  let sl = 0; for (let i = 0; i < NT; i++) sl += G.lev[i]; const dm = 1 - U.uDim.value * .55, dim = dm / (1 + .095 * sl); for (let i = 0; i < NT; i++) { const h = TC[i], L = G.lev[i], w = smooth(0, .42, L), bu = G.burst[i]; const mix = (o, key, g) => { g *= lerp(.30, 1, Math.min(1, L)) * (1 + .22 * bu); _c1.copy(h[key]); o.set(lerp(DARKW[key].r, _c1.r * g, w), lerp(DARKW[key].g, _c1.g * g, w), lerp(DARKW[key].b, _c1.b * g, w)).multiplyScalar(lerp(.55 + .45 * U.uMoon.value, 1, w) * lerp(1, dm, .9)); }; mix(U.tHi.value[i], 'hi', .84); mix(U.tMid.value[i], 'mid', .60); mix(U.tLo.value[i], 'lo', .66); _c1.copy(h.em); U.tE.value[i].set(_c1.r, _c1.g, _c1.b).multiplyScalar(L * 1.75 * dim * (1 + 1.3 * bu)); U.tL.value[i] = L; U.tS.value[i].w = Math.max(.01, G.rad[i]); }
  for (let i = 0; i < 6; i++) { const f = W.uPipe.value[i]; f.x = Math.min(1, G.flow[i] + .30 * G.cnt[i] / COUNTS[i]); f.y = Math.min(1, G.flow[6 + i] + .30 * G.cnt[i + 1] / COUNTS[i + 1]); f.z = t * .75; f.w = t * .75; }
  /* 魚 */
  for (const id in KINDS) KINDS[id].n = 0; HAL.n = 0;
  for (const f of fish) { const K = KINDS[f.kind], i = K.n++, tk = TANKS[f.t], j = i * 4; toWorld(tk, f.x, f.y, f.d, _v); const sq = f.spin > 0 ? 1 - Math.pow(1 - f.spin, 1) : 0, roll = f.mv === 'swim' || f.mv === 'helix' ? smooth(0, 1, sq) * TAU : 0, spY = f.mv === 'horse' || f.mv === 'jelly' ? smooth(0, 1, sq) * TAU : 0; _e.set(roll, f.yaw + spY, 0, 'YXZ'); _q2.copy(tq[f.t]); _q3.setFromAxisAngle(_v2.set(0, 1, 0), f.yaw + spY); _q2.multiply(_q3); if (f.mv !== 'eel' || f.pitch < -.002) { _q3.setFromAxisAngle(_v2.set(0, 0, 1), f.mv === 'eel' ? Math.max(-.6, f.pitch) : f.pitch); _q2.multiply(_q3); } if (roll) { _q3.setFromAxisAngle(_v2.set(1, 0, 0), roll); _q2.multiply(_q3); } const pop = f.lit ? 1 + .16 * Math.max(0, f.g - 1.1) : 1; _s.setScalar(f.size * pop); _m4.compose(_v, _q2, _s); _m4.toArray(K.im.array, i * 16);
    const a = K.sw.array, b = K.gl.array, c = K.st.array; a[j] = f.ph; a[j + 1] = f.amp; a[j + 2] = f.bend; a[j + 3] = f.mv === 'eel' ? f.E : f.puff; b[j] = f.col.r; b[j + 1] = f.col.g; b[j + 2] = f.col.b; b[j + 3] = f.g; c[j] = f.t; c[j + 1] = f.dye; c[j + 2] = f.prime && !f.lit ? 1 : 0; c[j + 3] = f.open;
    const g = f.g + (f.prime && !f.lit ? .16 : 0); if (g > .02) { fishW(f, _v); halo(_v.x, _v.y, _v.z, f.col, .15 * Math.min(2.2, g), f.size * (f.mv === 'eel' ? 1.1 : f.mv === 'jelly' ? 2.1 : 1.9)); } }
  for (const id in KINDS) { const K = KINDS[id]; for (const m of K.ms) { m.count = K.n; } K.im.needsUpdate = K.sw.needsUpdate = K.gl.needsUpdate = K.st.needsUpdate = true; }
  /* 石 */
  stones.forEach((s, i) => STONE_U.value[i].set(s.col.r, s.col.g, s.col.b, s.g > .01 ? s.g : 0));
  /* ランタン・貝のランプのにじみ */
  const L = U.uLan.value; _c1.setRGB(1, .58, .24); halo(L.x, L.y, L.z, _c1, .55 * L.w, .95); for (let i = 0; i < NT; i++) { const q = W.uLamp.value[i]; if (q > .02) { const p = W.lampP[i]; _c1.copy(HUES[G.hue[i]].em).lerp(_c2, .5); halo(p.x, p.y, p.z, _c1, .30 * q, 1.7); } }
  /* マンタのまわりのあかり */
  if (MANTA.mesh.visible && MQ.glow > .05) { const M = MANTA.mesh; M.updateMatrixWorld(); const sh = G.phase === 'manta' ? 1 : .55; for (let i = 0; i < NT; i++) { const x = (i - 3) / 5; _v.set(x, .08 - Math.abs(x) * .05, .02 - Math.abs(x) * .16).applyMatrix4(M.matrixWorld); halo(_v.x, _v.y, _v.z, HUES[G.hue[i]].em, .20 * MQ.glow * sh, MQ.s * .95); } }
  for (const b of BABY.list) if (b.mesh.visible && b.u.uGlowM.value > .05) halo(b.p.x, b.p.y, b.p.z, HUES[b.hue].em, .26 * b.u.uGlowM.value, b.s * 2.6);
  if (MOON.root.visible) { moonPos(_v, .1, -.05); _c1.setRGB(1, .80, .46); halo(_v.x, _v.y, _v.z, _c1, .20 * MOON.glow, 2.3); }
  drawFx();
}
const _v2 = V3(), _c2 = col('#ffdca0');
/* ---- 仕上げ：にじむ光・ガラスの波紋・色 ---- */
const POST = {};
function buildPost() {
  const hdr = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'); POST.type = hdr ? THREE.HalfFloatType : THREE.UnsignedByteType;
  POST.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); POST.sc = new THREE.Scene(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); POST.q = new THREE.Mesh(g); POST.q.frustumCulled = false; POST.sc.add(POST.q);
  const vs = 'varying vec2 v; void main(){ v = position.xy*.5+.5; gl_Position = vec4(position.xy,0.,1.); }', sm = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
  POST.down = sm(`varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform float first; vec3 s(vec2 o){ vec3 c = min(texture2D(t, v+o*px).rgb, vec3(6.)); if (first > .5) { float l = max(c.r,max(c.g,c.b)); c *= smoothstep(.50, 1.9, l); } return c; } void main(){ gl_FragColor = vec4((s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.19 + s(vec2(0.))*.24, 1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } });
  POST.up = sm(`varying vec2 v; uniform sampler2D t, b; uniform vec2 px; void main(){ vec3 c = vec3(0.); for (int i=0;i<8;i++){ float a = float(i)*.7854; c += texture2D(t, v+vec2(cos(a),sin(a))*px*1.5).rgb; } gl_FragColor = vec4(c*.125*.90 + texture2D(b, v).rgb, 1.); }`, { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() } });
  POST.fin = sm(`varying vec2 v; uniform sampler2D t, b; uniform float asp; uniform vec4 rp[4]; vec3 neutral(vec3 c){ float s = .8 - .04, d = .15; float x = min(c.r,min(c.g,c.b)); float o = x < .08 ? x - 6.25*x*x : .04; c -= o; float p = max(c.r,max(c.g,c.b)); if (p < s) return c; float e = 1. - s; float np = 1. - e*e/(p + e - s); c *= np/p; float g = 1. - 1./(d*(p-np)+1.); return mix(c, vec3(np), g); }
    void main(){ vec2 u = v; for (int i = 0; i < 4; i++) { vec4 r = rp[i]; if (r.z > 1.1) continue; vec2 d = (v - r.xy)*vec2(asp,1.); float l = length(d), k = l - r.z*.16; u -= d/max(l,.001)*vec2(1./asp,1.)*sin(k*170.)*exp(-k*k*900.)*.0055*r.w*(1.-r.z/1.1); }
      vec3 c = texture2D(t, u).rgb + texture2D(b, u).rgb*.34; c = neutral(c*1.10); vec2 q = (v-.5)*vec2(1.05,.95); c *= 1. - dot(q,q)*.42; float l = dot(c, vec3(.2126,.7152,.0722)); c = max(mix(vec3(l), c, 1.10), 0.); c = mix(12.92*c, 1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055, step(vec3(.0031308),c)); float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453); gl_FragColor = vec4(c + (n-.5)/255., 1.); }`, { t: { value: null }, b: { value: null }, asp: { value: 1.333 }, rp: { value: RIP } });
  POST.rts = [];
}
const Q = { pr: 1.6, pr0: 1.6, ft: 16, n: 0, level: 0, ms: 4, lock: 0, f0: 0, ref: .5 };
function resize() {
  const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight), asp = w / h; const T = Math.tan(22 * PI / 180); camera.aspect = asp; camera.fov = 2 * Math.atan(asp >= 4 / 3 ? T : T * (4 / 3) / asp) * 180 / PI; camera.updateProjectionMatrix();
  renderer.setPixelRatio(1); const W0 = Math.round(w * Q.pr), H0 = Math.round(h * Q.pr); renderer.setSize(W0, H0, false); canvasEl.style.width = w + 'px'; canvasEl.style.height = h + 'px'; for (const r of POST.rts) r.dispose(); POST.rts = [];
  POST.main = new THREE.WebGLRenderTarget(W0, H0, { type: POST.type, samples: Q.ms, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter }); POST.rts.push(POST.main); POST.b = []; let a = W0 >> 2, b = H0 >> 2; for (let i = 0; i < 5; i++) { const mk = () => { const r = new THREE.WebGLRenderTarget(Math.max(2, a), Math.max(2, b), { type: POST.type, depthBuffer: false }); POST.rts.push(r); return r; }; POST.b.push([mk(), mk()]); a >>= 1; b >>= 1; } W.refRT.setSize(Math.max(8, Math.round(W0 * Q.ref)), Math.max(8, Math.round(H0 * Q.ref))); W.px.value = H0 / (2 * Math.tan(camera.fov * PI / 360)); POST.fin.uniforms.asp.value = asp;
}
const pass = (m, rt) => { POST.q.material = m; renderer.setRenderTarget(rt); renderer.render(POST.sc, POST.cam); };
function render() {
  renderer.info.reset(); pass(W.mosMat, W.mosRT); W.floor.material.uniforms.uMos.value = W.mosRT.texture; MANTA.u.uMos.value = W.mosRT.texture; renderReflection(); renderer.setRenderTarget(POST.main); renderer.render(scene, camera);
  let src = POST.main; POST.b.forEach((p, i) => { const d = POST.down.uniforms; d.t.value = src.texture; d.px.value.set(1 / src.width, 1 / src.height).multiplyScalar(i ? 1 : 1.6); d.first.value = i ? 0 : 1; pass(POST.down, p[0]); src = p[0]; }); let up = POST.b[4][0]; for (let i = 3; i >= 0; i--) { const u = POST.up.uniforms; u.t.value = up.texture; u.b.value = POST.b[i][0].texture; u.px.value.set(1 / up.width, 1 / up.height); pass(POST.up, POST.b[i][1]); up = POST.b[i][1]; }
  POST.fin.uniforms.t.value = POST.main.texture; POST.fin.uniforms.b.value = up.texture; pass(POST.fin, null);
}
/* ---- ゆび ---- */
const PTR = new Map(), _ray = { o: V3(), d: V3() };
function rayAt(cx, cy) { const r = canvasEl.getBoundingClientRect(); _v.set((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2, .5).unproject(camera); _ray.o.setFromMatrixPosition(camera.matrixWorld); _ray.d.copy(_v).sub(_ray.o).normalize(); return _ray; }
function hitTank(ray, slack = .16) { let b = null; for (const i of [2, 4, 0, 1, 3, 5, 6]) { const t = TANKS[i], dn = ray.d.x * t.nx + ray.d.z * t.nz; if (dn > -.02) continue; const u = ((t.x - ray.o.x) * t.nx + (t.z - ray.o.z) * t.nz) / dn, px = ray.o.x + ray.d.x * u - t.x, pz = ray.o.z + ray.d.z * u - t.z, y = ray.o.y + ray.d.y * u, x = px * t.xx + pz * t.xz; if (t.kind ? Math.abs(x) < t.r + .10 && y > t.y0 - .3 && y < t.y1 + .3 : (inArch(t, x, y, -slack))) { b = { i, x: clamp(x, -t.hw * .92, t.hw * .92), y: clamp(y, t.y0 + .12, t.y1 - .12) }; break; } } return b; }
const hitFloor = ray => { if (ray.d.y > -.01) return null; const u = -ray.o.y / ray.d.y, x = ray.o.x + ray.d.x * u, z = ray.o.z + ray.d.z * u; return z > -3 && z < 7 ? { x, z } : null; };
function pDown(id, cx, cy) {
  sndUnlock(); G.idle = 0; G.taps++; const first = !G.touched; G.touched = true; const ray = rayAt(cx, cy); const P = { id, cx, cy, sx: cx, sy: cy, lt: G.t, n: 0 }; PTR.set(id, P); G.camT = clamp(cx / window.innerWidth * 2 - 1, -1, 1); if (first && G.act) G.act = null;
  /* ペンギン */
  _v.set(PG.x, .75, PG.z).project(camera); const r = canvasEl.getBoundingClientRect(), ex = (_v.x * .5 + .5) * r.width, ey = (.5 - _v.y * .5) * r.height, pr = r.height * .075; if (G.tilt < .2 && Math.hypot((cx - ex) / .85, (cy - ey) / 1.15) < pr) { PG.joy = 1.4; PG.hop = .5; PG.look.set(0, 3.2, 12); sfx('penguin'); sparkle(V3(PG.x, 1.5, PG.z + .3), 6, C_WARM, .8, .14); return; }
  if (moonHit(cx - r.left, cy - r.top, r)) { if (G.phase === 'after') { P.moon = 1; MOON.grab = 1; MOON.want = 0; moonTap(); } else MOON.av += 1; return; }
  const show = G.phase === 'gather' || G.phase === 'manta'; const h = hitTank(ray); if (h && !(show && h.y > 6)) { P.tank = h.i; G.fing = { i: h.i, x: h.x, y: h.y, id }; tapTank(h.i, h.x, h.y, false); return; }
  /* 貝のランプ */
  for (let i = 0; i < NT; i++) { _v.copy(W.lampP[i]).project(camera); if (Math.hypot((_v.x * .5 + .5) * r.width - cx, (.5 - _v.y * .5) * r.height - cy) < r.height * .042) { sparkle(W.lampP[i], 8, G.full[i] ? C_WARM : [.5, .7, 1.1], .8, .15); W.uLamp.value[i] = Math.max(W.uLamp.value[i], G.full[i] ? 2 : .5); sfx('stone', i + 2); return; } }
  const f = hitFloor(ray); if (f) { tapFloor(f); P.floor = 1; return; } P.sky = 1; if (tapBaby(cx - r.left, cy - r.top, r)) { if (G.phase === 'after') G.sky = 2; return; } tapSky(ray, cx, cy);
}
function tapFloor(f) { const m = [f.x / MZ.S, (MZ.z0 - f.z) / MZ.S], ix = Math.floor((m[0] - MOS.x0) / MOS.sx), iy = Math.floor((m[1] - MOS.f0) / MOS.sx), k = ix >= 0 && iy >= 0 && ix < MOS.W && iy < MOS.H ? MOS.id[iy * MOS.W + ix] : 255; const p = V3(f.x, .05, f.z); if (k < 255) { const s = stones[k]; if (s.T) { s.g = 2.4; sfx('stone', k % 10); sparkle(p, 5, rgb(s.col, 1.2), .6, .12); react(s.f); return; } /* まだ暗い石：どの魚の石か、水槽のほうで魚がゆれて教える */ const q = s.f; if (!q.lit) { q.wig = 1; const w = fishW(q, V3()); ringFx(w, .5, [.5, .8, 1.2], 1, .6); fx({ kind: K_GLOW, path: bez(p.clone(), p.clone().lerp(w, .5).add(V3(0, .5, .6)), w), life: .8, size: .20, col: [.5, .8, 1.2], trail: 16 }); } sfx('floor', k); ringFx(p, .3, [.5, .8, 1.2], .7, .5); return; }
  sfx('floor', Math.floor(f.x + 5)); ringFx(p, .45, [.6, .8, 1.2], .9, .5); PG.tx = clamp(f.x, -4.3, 4.3); PG.tz = clamp(f.z, .2, 3.0); PG.look.set(f.x, .5, f.z + 2); sparkle(p, 4, [.7, .9, 1.2], .5, .10); }
function tapSky(ray, cx, cy) { const p = ray.o.clone().addScaledVector(ray.d, 11); if (p.y > 9.5) p.y = 9.5; const M = MANTA.mesh; if (G.phase === 'manta' || G.phase === 'after' || G.phase === 'settle') { sparkle(p, 14, pick(GR), 1.6, .26); ringFx(p, .8, pick(GR), .9, .7); for (let i = 0; i < 8; i++) fx({ kind: K_DOT, x: p.x + rnd(-.5, .5), y: p.y + rnd(-.3, .3), z: p.z, vy: rnd(-.7, .2), g: .3, drag: .3, wob: .4, life: rnd(5, 9), size: rnd(.08, .16), col: rgb(HUES[Math.floor(rnd(NT))].em, 1.3), floor: 1, fo: .93, tw: 3 }); sfx('mantaTap'); if (G.phase === 'after') G.sky = 4; if (G.phase === 'manta') { MQ.glow = 1.7; MQ.amp = 1.05; } } else { sparkle(p, 6, [.5, .8, 1.3], 1, .20); ringFx(p, .7, [.5, .8, 1.3], .9, .5); bubbles(p, 6, .12, .5); sfx('prime'); if (G.phase === 'play' && !(G.pass > 0)) { G.passT = 30; G.pass = 13; M.visible = true; MQ.glow = 0; MQ.p.set(-23, 12.4, -20); MQ.f.set(1, 0, 0); trailReset(); sfx('manta'); } } }
function pMove(id, cx, cy) {
  const P = PTR.get(id); if (!P) return; G.idle = 0; const mv = Math.hypot(cx - P.cx, cy - P.cy); P.cx = cx; P.cy = cy; if (mv < .5) return; G.camT = clamp(cx / window.innerWidth * 2 - 1, -1, 1); const far = Math.hypot(cx - P.sx, cy - P.sy) > window.innerHeight * .035, ray = rayAt(cx, cy);
  if (P.moon) { moonPull((cy - P.sy) / window.innerHeight * 8.1 * (camera.fov / 44)); return; }
  if (P.sky || G.tilt > .4) { if (G.t - P.lt > .05) { P.lt = G.t; const p = ray.o.clone().addScaledVector(ray.d, 9); const c = pick(GR); fx({ kind: Math.random() < .5 ? K_STAR : K_GLOW, x: p.x, y: p.y, z: p.z, vy: -.2, g: .25, drag: .4, wob: .3, life: rnd(1.5, 4), size: rnd(.14, .3), col: c, spin: rnd(-2, 2), floor: 1 }); for (const o of FX) if (o.floor && o.t > 0) { const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy); if (d < 2) { o.vx += dx * .9; o.vy += dy * .9 + .3; } } if (Math.random() < .25) sfx('drop'); } return; }
  const h = hitTank(ray, .04); if (h) { G.fing = { i: h.i, x: h.x, y: h.y, id }; if (far && G.t - P.lt > .17) { P.lt = G.t; const p = toWorld(TANKS[h.i], h.x, h.y, TANKS[h.i].kind ? TANKS[h.i].r : .06, V3()); fx({ kind: K_GLOW, x: p.x, y: p.y, z: p.z, life: .6, size: .22, col: [.6, .9, 1.2] }); if (P.tank !== h.i) { P.tank = h.i; G.dragHue = -1; } tapTank(h.i, h.x, h.y, true); } } else if (G.fing && G.fing.id === id) G.fing = null;
  if (!h && P.floor && G.t - P.lt > .12) { const f = hitFloor(ray); if (f) { P.lt = G.t; ringFx(V3(f.x, .05, f.z), .28, [.5, .75, 1.2], .8, .4); PG.tx = clamp(f.x, -4.3, 4.3); PG.tz = clamp(f.z, .2, 3); PG.look.set(f.x, .5, f.z + 2); } }
}
function pUp(id) { const P = PTR.get(id); if (P && P.moon) MOON.grab = 0; PTR.delete(id); if (G.fing && G.fing.id === id) G.fing = null; G.dragHue = -1; }
/* ---- 起動 ---- */
let last = 0, running = true;
function frame(now) {
  requestAnimationFrame(frame); if (!running) return; const raw = Math.min(200, now - last); last = now; const dt = Math.min(.05, raw / 1000); if (dt <= 0 || window.__game.hold) return;
  advance(dt); syncView(); sndTick(); render(); if (raw < 190) { Q.ft = lerp(Q.ft, raw, .04); if (++Q.n > 110) tuneQuality(); }
}
/* 重い機械では、描く細かさだけを段階的に下げる。下げきっても速くならなければ元の画質へ戻す（低電力モードの30コマ制限など） */
const QL = [[9, 4, .5], [1.35, 4, .45], [1.15, 4, .4], [1, 4, .35], [1, 0, .30], [.85, 0, .25]];
function setQuality(l) { const [pr, ms, rf] = QL[l]; Q.level = l; Q.pr = Math.min(Q.pr0, pr); Q.ms = ms; Q.ref = rf; W.shaft.visible = l < 5; resize(); Q.n = 0; Q.ft = 16; }
function tuneQuality() {
  Q.n = 50; const top = QL.length - 1; if (Q.lock === 2) return; if (Q.lock === 1) { if (Q.ft > Q.f0 * 1.15) setQuality(top); Q.lock = 2; return; }
  if (Q.ft < 22) return; Q.f0 ||= Q.ft; if (Q.level < top) { let l = Q.level + 1; while (l < 3 && QL[l][0] >= Q.pr) l++; setQuality(l); } else if (Q.ft > Q.f0 * .9) { setQuality(0); Q.lock = 1; }
}
function advance(dt) { G.camx = damp(G.camx, G.camT || 0, 1.2, dt); const n = Math.max(1, Math.ceil(dt / (1 / 60))); for (let i = 0; i < n; i++) update(dt / n); }
function boot() {
  buildTextures(); buildMosaic(COUNTS); buildFishKinds(); buildManta(); buildFamily(); buildHall(); buildTanks(); buildPenguin(); buildMoon(); buildFx(); buildPost(); initFish();
  Q.pr = Math.min(window.devicePixelRatio || 1, 1.6); const qp = /[?&]pr=([\d.]+)/.exec(location.search); if (qp) Q.pr = +qp[1]; Q.pr0 = Q.pr; resize(); syncView();
  window.addEventListener('resize', resize); const o = { passive: false }, el = canvasEl;
  el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (_) {} pDown(e.pointerId, e.clientX, e.clientY); }, o); el.addEventListener('pointermove', e => { e.preventDefault(); pMove(e.pointerId, e.clientX, e.clientY); }, o); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, e => { if (n === 'pointerup') sndUnlock(); pUp(e.pointerId); }, o);
  for (const n of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'dblclick', 'contextmenu', 'selectstart']) document.addEventListener(n, e => { if (n === 'touchend') sndUnlock(); if (e.cancelable) e.preventDefault(); }, o);
  document.addEventListener('visibilitychange', () => { running = !document.hidden; last = performance.now(); if (SND.ctx) document.hidden ? SND.ctx.suspend() : SND.ctx.resume(); if (document.hidden) { MOON.grab = 0; PTR.clear(); G.fing = null; } });
  el.addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 400); });
  last = performance.now(); requestAnimationFrame(frame); const lo = document.getElementById('load'); lo.classList.add('done'); setTimeout(() => lo.remove(), 1300); window.__game.ready = true;
}
/* 検証用の窓口（あそびには影響しない） */
window.__game = { hold: false, ready: false, G, fish, stones, SND, Q, U, TANKS, PG, MQ, state() { return { phase: G.phase, pt: +G.pt.toFixed(2), t: +G.t.toFixed(1), lit: fish.filter(f => f.lit).length, all: fish.length, tanks: G.full.join(''), cnt: G.cnt.join(), prime: fish.filter(f => f.prime && !f.lit).length, stones: stones.filter(s => s.T).length, lev: Array.from(G.lev, x => +x.toFixed(2)).join(), hue: G.hue.join(''), shows: G.shows, babies: BABY.n, demo: G.demo, tilt: +G.tilt.toFixed(2), fx: FX.length, sounds: SND.log.slice(-6) }; }, step(s, view = true) { for (let t = 0; t < s; t += 1 / 60) { G.camx = damp(G.camx, G.camT || 0, 1.2, 1 / 60); update(1 / 60); } if (view) { syncView(); render(); } return this.state(); }, info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles }), fishClient(f) { const p = fishW(f, V3()).project(camera), r = canvasEl.getBoundingClientRect(); return [(p.x * .5 + .5) * r.width, (.5 - p.y * .5) * r.height]; }, tankClient(i, x, y) { const t = TANKS[i], p = toWorld(t, x * t.hw, lerp(t.y0, t.y1, y), t.kind ? t.r : 0, V3()).project(camera), r = canvasEl.getBoundingClientRect(); return [(p.x * .5 + .5) * r.width, (.5 - p.y * .5) * r.height]; } };
requestAnimationFrame(() => setTimeout(boot, 30));
