// 水の配線：数値（水位と流量）が親。粒子・波・白泡・帯は、その数値を見て動く
import * as THREE from 'three';
import { G } from '../gl/shared.js';
import { Hydro } from '../water/hydro.js';
import { Waves } from '../water/waves.js';
import { Falls, Mist, compositeFrag } from '../water/falls.js';
import { poolMesh, ribbon } from '../water/surface.js';
export const POOLS = ['moat', 'spring', 'deep', 'altar'];
export class Water {
  constructor(L, pipe) {
    this.L = L; this.pipe = pipe; const P = L.pools, h = this.hy = new Hydro(); h.res('canal', { area: 4000, bottom: 9, vol: 8000 }); for (const k of POOLS) h.res(k, { area: P[k].area, bottom: P[k].bottom, vol: (P[k].start - P[k].bottom) * P[k].area });
    h.link('gate', { from: 'canal', to: 'moat', q: 11.5, delay: 2.0, ramp: 1.4 }); for (const s of ['s1', 's2', 's3']) h.link(s, { from: 'canal', to: 'spring', q: 5.2, delay: .95, ramp: .8 });
    for (const s of ['great_a', 'great_b']) h.link(s, { from: 'canal', to: 'deep', q: 30, delay: 1.35, ramp: 1.6 }); h.link('pearl', { from: 'canal', to: 'altar', q: 3.2, delay: 1.3, ramp: 1.2 });
    // あふれ口：水位がここを越えた分だけ出ていく（泉と堀は地下の溝を通って上の水路へ、祭壇は水の階段を通って大滝の池へ）
    const weir = (id, from, to, q, delay) => { const k = h.link(id, { from, to, q, delay, head: P[from].full, headRef: .02, ramp: .1 }); k.target = 1; return k; }; this.w = { moat: weir('w_moat', 'moat', 'canal', 30, .2), spring: weir('w_spring', 'spring', 'canal', 30, 1.5), deep: weir('w_deep', 'deep', 'canal', 80, .2), altar: weir('w_altar', 'altar', 'deep', 8, 3.4) }; this.total0 = h.total();
    this.waves = new Waves(L); this.falls = new Falls(pipe.falls, pipe.trans); const F = this.falls; const add = (n, o) => F.add(n, { ...L.falls[n], w: L.falls[n].w ?? [0, 0, 0] }, o);
    add('gate', { n: 520, size: .10, per: .75, brk: 1.2, spread: .5 }); add('lip', { n: 1300, size: .092, per: 1.35, brk: .62 }); for (const s of ['s1', 's2', 's3']) add(s, { n: 1500, size: .074, per: 1.75, brk: .85, spread: .62 }); add('fount', { n: 1200, size: .055, per: 1.75, brk: .55 }); add('tier', { n: 2600, size: .052, per: .95, brk: .55 });
    for (const s of ['bucketL', 'bucketR']) add(s, { n: 170, size: .050, per: .95, brk: .8 }); for (const s of ['great_a', 'great_b']) add(s, { n: 5200, size: .20, per: 2.3, brk: .95, spread: 1.6 }); add('chute', { n: 1500, size: .075, per: .85, brk: .6 }); add('pearl', { n: 2200, size: .060, per: 2.0, brk: .6 });
    this.surf = POOLS.map((k, i) => { const m = poolMesh(this.waves.pools[i], i, pipe.uScene); m.renderOrder = 2; pipe.trans.add(m); return m; });
    const rb = (pts, half, o) => { const m = ribbon(pts, half, pipe.uScene, o); pipe.trans.add(m); return m; }; const st = []; for (let i = 7; i >= 0; i--) { const z = -69 - 7.2 / 8 * i, y = 3.4 - .12 + 3.2 / 8 * (i + 1); st.push([0, y + .08, z - (i === 7 ? .9 : .72)], [0, y + .08, z - .40], [0, y + .08, z - .13], [0, y + .02, z + .03], [0, y - .14, z + .09], [0, y - .28, z + .13]); } st.push([0, 3.47, -68.6], [0, 3.46, -66], [0, 3.47, -64.25], [0, 3.50, -63.98]);
    this.rb = { trough: rb([[-8, 1.20, -4.55], [-8, 1.20, -5.4], [-8, 1.19, -6.8], [-8, 1.18, -8.0], [-8, 1.17, -8.46]], .52, { speed: 1.9, deep: .15, foam: .45 }), groove: rb([[0, 2.00, -33.2], [0, 1.96, -33.45], [0, 1.80, -34.0], [0, 1.76, -34.5], [0, 1.76, -36.5], [0, 1.76, -38.72]], [.40, .40, .38, .36, .36, .36], { speed: 1.5, deep: .11, foam: .28 }), grL: rb([[0, 1.76, -38.70], [-2, 1.76, -38.70], [-3.9, 1.76, -38.70], [-4.22, 1.75, -38.70]], .27, { speed: 1.4, deep: .11 }), grR: rb([[0, 1.76, -38.70], [2, 1.76, -38.70], [3.9, 1.76, -38.70], [4.22, 1.75, -38.70]], .27, { speed: 1.4, deep: .11 }), stair: rb(st, 1.3, { speed: 1.8, deep: .06, foam: .5 }) };
    // 粒の絵を仕上げて重ねる1枚
    this.uAmb = { value: new THREE.Vector3(.5, .8, .85) }; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
    this.comp = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...G, ...pipe.uScene, uAmb: this.uAmb }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: compositeFrag, transparent: true, depthTest: false, depthWrite: false })); this.comp.frustumCulled = false; this.comp.renderOrder = 10; pipe.trans.add(this.comp);
    this.mist = new Mist(pipe.trans, { tDepth: pipe.uScene.tDepth, uRes: pipe.uScene.uRes, uNF: pipe.uScene.uNF }); const M = (p, e, n, size, up, seed) => this.mist.add({ p, e, n, size, up, seed }); this.mi = { lip: M([-8, -1, -9.8], [.7, .2, .5], 6, .8, .7, 1), sp: M([0, 2.1, -28.5], [3.4, .15, 3.4], 10, 1.0, .5, 20), ga: M([-4.2, 0, -61], [1.6, .3, 1.8], 15, 1.9, 1.5, 40), gb: M([4.2, 0, -61], [1.6, .3, 1.8], 15, 1.9, 1.5, 60), al: M([0, 6.7, -87], [3.6, .1, 3.6], 9, 1.0, .5, 80), ch: M([0, 3.3, -63.2], [1.2, .1, .4], 5, .7, .4, 90) };
    this.lv = POOLS.map(k => P[k].start); this.act = [.5, .35, .35, .3]; this.waves.active = [true, false, false, false]; this.gpuDt = 0; this.wheelW = 0; this.tasks = {}; this.falls.uDepth = this.falls.uDepth; pipe.pre.push(r => this.gpu(r));
    // Falls が見る奥行きは本描画のもの
    F.uDepth.value = null; this.hero = null; this.rng = 7;
  }
  rnd() { this.rng = (this.rng * 16807) % 2147483647; return this.rng / 2147483647; }
  level(k) { return this.hy.R[k].level; }
  Q(k) { return this.hy.K[k].open; }
  ribbonGo(k, on, t) { const r = this.rb[k]; if (on && !r.userData.on) { r.userData.on = true; r.userData.t0 = t; r.visible = true; } }
  ribbonDone(k, t) { const r = this.rb[k].userData; return !!r.on && (t - r.t0) * r.speed > r.L; }
  tick(dt, t) { // 数値側。描画と無関係に進められる
    const h = this.hy, L = this.L, F = this.falls; const n = Math.max(1, Math.ceil(dt / .02)); for (let i = 0; i < n; i++) h.step(dt / n); POOLS.forEach((k, i) => { this.lv[i] = h.R[k].level; });
    const K = h.K; this.ribbonGo('trough', K.gate.open > .3, t); const tr = this.ribbonDone('trough', t);
    F.set('gate', K.gate.open, 1.18, t); F.set('lip', tr ? K.gate.open : 0, this.lv[0], t); ['s1', 's2', 's3'].forEach(s => F.set(s, K[s].open, this.lv[1], t));
    const over = Math.min(1, K.w_spring.Q / 5) * (this.lv[1] > L.pools.spring.full - .03 ? 1 : 0); this.over = over; const all3 = Math.min(K.s1.open, K.s2.open, K.s3.open); this.fq = (this.fq ?? 0) + ((all3 > .3 && this.lv[1] > 1.5 ? 1 : 0) - (this.fq ?? 0)) * Math.min(1, dt * .9); F.set('fount', this.fq, 4.70 - .05, t); F.set('tier', this.fq > .5 ? 1 : 0, this.lv[1], t);
    this.ribbonGo('groove', over > .1, t); if (this.ribbonDone('groove', t)) { this.ribbonGo('grL', true, t); this.ribbonGo('grR', true, t); } const gd = this.ribbonDone('grL', t); this.bucketFlow = gd ? 1 : 0; F.set('bucketL', this.bucketFlow, this.bucketY ?? .7, t); F.set('bucketR', this.bucketFlow, this.bucketY ?? .7, t);
    F.set('great_a', K.great_a.open, this.lv[2], t); F.set('great_b', K.great_b.open, this.lv[2], t); F.set('pearl', K.pearl.open, this.lv[3], t); const ao = this.lv[3] > L.pools.altar.full - .02 && K.pearl.open > .1; this.ribbonGo('stair', ao, t); F.set('chute', this.ribbonDone('stair', t) ? 1 : 0, this.lv[2], t);
    for (const k in this.rb) { const r = this.rb[k], u = r.userData; if (!u.on) continue; u.u.uHead.value = Math.min(1.2, (t - u.t0) * u.speed / u.L); u.u.uFlow.value = Math.min(1, (u.u.uFlow.value || .35) + dt * .5); }
    // 着水：粒と同じ弾道を解いて、波と泡に渡す
    const W = this.waves, hit = (n, pool, rate, r, v, f, f2 = 0) => { const e = F[n]; if (!e.open || t < e.t0 + .3) return; let c = rate * e.flow * dt; while (c > 0) { if (c < 1 && this.rnd() > c) break; c--; const q = F.landing(e, this.rnd(), this.rnd()); if (t < e.t0 + q.T) continue; const a = this.rnd(); W.drop(pool, q.x, q.z, r * (.7 + .6 * a), -v * (.5 + this.rnd()), f * (.6 + .8 * this.rnd()), f2); } };
    hit('lip', 0, 34, .28, .55, .060, .012); for (const s of ['s1', 's2', 's3']) hit(s, 1, 42, .20, .62, .085, .012); hit('tier', 1, 46, .15, .30, .03, .005); hit('great_a', 2, 70, .46, .62, .13, .03); hit('great_b', 2, 70, .46, .62, .13, .03); hit('chute', 2, 26, .22, .5, .07, .01); hit('pearl', 3, 60, .15, .36, .035, .006);
    for (let i = 0; i < 4; i++) if (this.act[i] > .6 && this.rnd() < dt * 1.6) { const p = W.pools[i]; const a = this.rnd() * 6.283, r = Math.sqrt(this.rnd()); const x = p.shape === 'rect' ? p.cx + (this.rnd() * 2 - 1) * p.hx * .9 : p.cx + Math.cos(a) * (p.r0 ? p.r0 + (p.r - p.r0) * r : p.r * r), z = p.shape === 'rect' ? p.cz + (this.rnd() * 2 - 1) * p.hz * .9 : p.cz + Math.sin(a) * (p.r0 ? p.r0 + (p.r - p.r0) * r : p.r * r); W.drop(i, x, z, .10, -.18, 0, 0); }
    const goal = [K.gate.open > .2 && t > (F.lip.t0 ?? 1e9) ? 1 : .5, Math.max(K.s1.open, K.s2.open, K.s3.open) > .3 ? 1 : .35, K.great_a.open > .2 ? 1 : .35, K.pearl.open > .2 ? 1 : .3]; for (let i = 0; i < 4; i++) this.act[i] += (goal[i] - this.act[i]) * Math.min(1, dt * .7);
    const fl = (i, j, x, z, k) => W.flow[i][j].set(x - W.pools[i].cx, z - W.pools[i].cz, k, 0); fl(0, 0, -8, -9.5, .9 * F.lip.flow * (F.lip.open ? 1 : 0)); fl(1, 0, -2.6, -27, .5 * K.s1.open); fl(1, 1, 2.6, -27, .5 * K.s2.open); fl(1, 2, -2.6, -30, .5 * K.s3.open); fl(2, 0, -4.6, -61.2, 1.5 * K.great_a.open); fl(2, 1, 4.6, -61.2, 1.5 * K.great_b.open); fl(2, 2, 0, -63.2, .5 * (F.chute.open ? 1 : 0)); fl(3, 0, 0, -87, .4 * K.pearl.open);
    this.wheelW += ((F.lip.open && t > F.lip.t0 + .4 ? 1.35 * K.gate.open : 0) - this.wheelW) * Math.min(1, dt * .8);
    const m = this.mi, rise = (o, k) => { o.k = (o.k ?? 0) + (k - (o.k ?? 0)) * Math.min(1, dt * .8); o.set(o.k); }; rise(m.lip, F.lip.open ? .8 * K.gate.open : 0); rise(m.sp, (K.s1.open + K.s2.open + K.s3.open) / 3 * .55); rise(m.ga, K.great_a.open); rise(m.gb, K.great_b.open); rise(m.al, K.pearl.open * .7); rise(m.ch, F.chute.open ? .6 : 0); m.lip.u.uC.value.y = this.lv[0] + .25; m.ga.u.uC.value.y = m.gb.u.uC.value.y = this.lv[2] + .3; m.sp.u.uC.value.y = this.lv[1] + .15; this.gpuDt = Math.min(.05, this.gpuDt + dt);
  }
  view(cam, amb) { // 見える池だけ計算する
    const z = cam.position.z; const vis = [z > -34 || this.force, z < 6 && z > -58 || this.force, z < -30 || this.force, z < -58 || this.force]; for (let i = 0; i < 4; i++) { const on = this.act[i] > .55 && vis[i]; this.waves.active[i] = on; const s = this.surf[i]; s.userData.u.uLevel.value = this.lv[i]; s.visible = [z > -45, z < 8 && z > -66, z < -28, z < -44][i] || !!this.force; const p = this.L.pools[POOLS[i]]; G.uPoolLv.value[i].set(this.lv[i], this.act[i], Math.max(G.uPoolLv.value[i].z, this.lv[i]), 0); s.userData.u.uTurb.value = Math.max(0, this.act[i] - .5) * 1.4; s.userData.u.uAmb.value.copy(amb[i]); s.userData.u.uLampK.value = Math.max(G.uLamps.value[i].x, G.uLamps.value[i].y); }
    const a = z > -17 ? 0 : z > -42 ? 1 : z > -76 ? 2 : 3; this.uAmb.value.lerp(amb[a], .1); for (const k in this.rb) this.rb[k].userData.u.uAmb.value.copy(amb[{ trough: 0, groove: 1, grL: 1, grR: 1, stair: 2 }[k]]); this.comp.visible = this.falls.list.some(e => e.mesh.visible);
  }
  gpu(r) { const F = this.falls, p = this.pipe; F.uDepth.value = p.uScene.tDepth.value; F.uRes.value.set(p.W >> 1, p.H >> 1); F.uNF.value.copy(p.uScene.uNF.value); this.waves.update(r, this.gpuDt, this.lv); this.gpuDt = 0; }
}
