'use strict';
// ───────────────────────── 20. 砂糖の 型ぬき（かたちの雲・島の雲・台のふちに つかう） ─────────────────────────
const MOTIF = ['heart', 'star', 'flower', 'clover', 'shell', 'snow', 'tulip', 'moon'], ISL_HUE = [3, 2, 4, 0, 5], SHAPE_HUE = [0, 2, 5]; // 0〜2＝かたちの雲、3〜7＝5つの島
const matSugar = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, envMapIntensity: .95 });
class Inst { // 同じ形を まとめて描く
  constructor(geos, mat, cap, parent, shadow) { this.cap = cap; this.n = new Int32Array(geos.length); this.im = geos.map((g) => { const m = new THREE.InstancedMesh(g, mat, cap); m.count = 0; m.visible = false; m.castShadow = !!shadow; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); parent.add(m); return m; }); }
  begin() { this.n.fill(0); }
  add(k, M, c) { if (this.n[k] >= this.cap) return; if (c) this.im[k].setColorAt(this.n[k], c); this.im[k].setMatrixAt(this.n[k]++, M); }
  end() { this.im.forEach((m, k) => { m.count = this.n[k]; m.visible = m.count > 0; if (m.count) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }); }
}
let motifF = null, bloomF = null; const shapeGeos = [];
function buildMotifs() {
  const tiny = new THREE.SphereGeometry(1, 9, 6), plate = new THREE.CylinderGeometry(.46, .5, .1, 20).rotateX(Math.PI / 2), b = (x, y, sx, sy, c, z = .06, rz = 0, sz = .1) => tinted(tiny, c, TRS([x, y, z], [0, 0, rz], [sx, sy, sz])), base = () => tinted(plate, 0xfffdf8), ring = (n, r, f) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return f(Math.sin(a) * r, Math.cos(a) * r, -a, i); });
  const G = [
    [b(-.12, .08, .17, .17, 0xff6f9c), b(.12, .08, .17, .17, 0xff6f9c), b(-.075, -.07, .21, .115, 0xff6f9c, .06, -.82), b(.075, -.07, .21, .115, 0xff6f9c, .06, .82)],
    [b(0, 0, .16, .16, 0xffc93c), ...ring(5, .18, (x, y, a) => b(x, y, .085, .17, 0xffc93c, .06, a))],
    [...ring(5, .19, (x, y, a) => b(x, y, .125, .15, 0xb98cf5, .05, a)), b(0, 0, .11, .11, 0xffd45e, .1)],
    [...ring(4, .17, (x, y, a) => b(x, y, .14, .15, 0x55c274, .06, a + .785)).map((g, i) => g), b(.13, -.31, .035, .13, 0x55c274, .05, .4)],
    [...[-2, -1, 0, 1, 2].map((i) => b(Math.sin(i * .42) * .2, Math.cos(i * .42) * .2 - .1, .082, .24, i % 2 ? 0xffc9a4 : 0xff9f78, .06, -i * .42)), b(0, -.23, .13, .08, 0xff9f78)],
    [...ring(6, .17, (x, y, a) => b(x, y, .042, .2, 0x6fc4f5, .06, a)), ...ring(6, .3, (x, y) => b(x, y, .062, .062, 0x6fc4f5, .06)), b(0, 0, .085, .085, 0xbfe8ff, .1)],
    [b(-.1, .08, .11, .2, 0xff7fae, .06, .18), b(.1, .08, .11, .2, 0xff7fae, .06, -.18), b(0, .08, .1, .2, 0xff9cc0, .1), b(0, -.2, .03, .17, 0x55c274, .05), b(.11, -.2, .045, .13, 0x6fcf83, .05, -.6)],
    Array.from({ length: 9 }, (_, i) => { const u = i / 8, a = lerp(-2.0, 2.0, u) - Math.PI / 2 - .35, w = .045 + .1 * Math.sin(u * Math.PI); return b(Math.cos(a) * -.24 + .06, Math.sin(a) * -.24 - .02, w, w, 0xffcf52); }),
  ].map((l) => merge([base(), ...l])); motifF = new Inst(G, matSugar, 170, actors); motifF.geos = G;
  // かたちの雲：もこもこのまま、ハート・星・花に見える
  const S = (pts, k = .07) => { const g = bakeSDF(pts.map(([x, y, r, z = 0]) => ({ e: [x, y, z, r], c: 0xffffff, k })), [], .06, { ao: 1.0 }); g.computeBoundingBox(); const c = g.boundingBox.getCenter(V3()); return g.translate(-c.x, -c.y, -c.z); };
  shapeGeos.push(S([[-.33, .24, .31], [.33, .24, .31], [-.1, .1, .3, .08], [.12, .08, .3, .08], [-.46, .02, .2], [.46, .02, .2], [-.27, -.2, .24], [.27, -.2, .24], [0, -.28, .27, .05], [-.12, -.46, .17], [.12, -.46, .17], [0, -.62, .13]]),
    S([[0, 0, .33, .06], ...Array.from({ length: 5 }, (_, i) => { const a = i / 5 * TAU; return [[Math.sin(a) * .32, Math.cos(a) * .32, .22], [Math.sin(a) * .52, Math.cos(a) * .52, .155], [Math.sin(a) * .68, Math.cos(a) * .68, .10]]; }).flat()], .05),
    S([[0, 0, .25, .16], ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU; return [[Math.sin(a) * .42, Math.cos(a) * .42, .235], [Math.sin(a) * .58, Math.cos(a) * .58, .15]]; }).flat()], .04));
  // わた花（しばふ）：茎・はっぱ・ふわふわの わた
  const fl = [0xffb3cb, 0xffe08a, 0xcdb6ff].map((c) => { const w = hex(c).lerp(hex(0xffffff), .45).getHex(), l = [cyl(.028, .022, .34, 0x8fd6a4, [0, .15, 0], [0, 0, 0], 8), leaf([.09, .1, .02], [0, .2, -1], .62, 0x8fd6a4), leaf([-.09, .13, .02], [0, -.2, 1], .55, 0x9fe0b2)]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; l.push(ball(.125, i % 2 ? c : w, [Math.sin(a) * .13, .40 + (i % 2) * .02, Math.cos(a) * .13], [1, 1, 1], [0, 0, 0], true)); } l.push(ball(.14, w, [0, .47, 0], [1, 1, 1], [0, 0, 0], true)); return merge(l); });
  bloomF = new Inst(fl, matPlush, BLOOM_MAX, world, true);
}
// 段のわきに 型ぬきを ならべる（段と いっしょに動くので、場所は さいしょに1回だけ計算する）
function dressLayer(L, mo) {
  L.mo = mo; if (mo < 0) return; const big = mo > 2, S = L.L.P[L.L.P.length - 2].s, t = (L.L.sh + L.h * (big ? .66 : .7)) / S, n = Math.max(6, Math.round(TAU * L.R / (big ? .43 : .56) / 2) * 2), p = V3(), N = V3(), X = V3(), Y = V3(0, 1, 0); L.mm = [];
  for (let i = 0; i < n; i++) { const th = (i + .5) / n * TAU, s = big ? (i % 2 ? .22 : .36) : .27; layerPoint(L.L, th, t, p, N); N.set(Math.sin(th), .12, Math.cos(th)).normalize(); X.crossVectors(Y, N).normalize(); const y = V3().crossVectors(N, X); p.addScaledVector(N, .035); L.mm.push(new THREE.Matrix4().makeBasis(X, y, N).scale(V3(s, s, s)).setPosition(p)); }
}
function drawMotifs(L) { if (L.mm) for (const m of L.mm) motifF.add(L.mo, _M2.multiplyMatrices(L.g.matrixWorld, m)); }

// ───────────────────────── 21. のこったものが こたえる（しばふ・星のひも・棚・えんとつ・台のふち） ─────────────────────────
const BLOOM_MAX = 60, blooms = [];
const lawn = {
  C: .25, x0: -8, z0: -6, nx: 65, nz: 41, H: null,
  build(g) { const p = g.attributes.position, n = g.attributes.normal, h = this.H = new Float32Array(this.nx * this.nz).fill(-99); for (let i = 0; i < p.count; i++) { if (n.getY(i) < .35) continue; const a = Math.round((p.getX(i) - this.x0) / this.C), b = Math.round((p.getZ(i) - this.z0) / this.C); if (a < 0 || b < 0 || a >= this.nx || b >= this.nz) continue; const k = b * this.nx + a; h[k] = Math.max(h[k], p.getY(i)); } },
  h(x, z) { const a = Math.round((x - this.x0) / this.C), b = Math.round((z - this.z0) / this.C); return a < 0 || b < 0 || a >= this.nx || b >= this.nz ? -99 : this.H[b * this.nx + a]; },
  at(x, y) { // 指の下の しばふ（台所の物の足もとは よける）
    const a = toWorld(x, y, 4), b = toWorld(x, y, -2.1); for (let i = 0; i <= 90; i++) { const u = i / 90, X = lerp(a.x, b.x, u), Y = lerp(a.y, b.y, u), Z = lerp(a.z, b.z, u), h = this.h(X, Z); if (Y > h || h < -.95) continue; const p = V3(X, h, Z); for (const [cx, cz, r] of [[BOWL.x, BOWL.z, 1.05], [CAKE.x, 0, 1.15], [-2.6, -.15, 1.05], [SHELF.x, SHELF.z, 1.2]]) { const d = Math.hypot(p.x - cx, p.z - cz); if (d < r) { p.x = cx + (p.x - cx) / (d || 1) * r; p.z = cz + ((p.z - cz) / (d || 1) || .5) * r; } } const g = this.h(p.x, p.z); if (g < -.95) return null; p.y = g; return p; } return null; },
};
function putBloom(x, z, k, quiet) { const y = lawn.h(x, z); if (y < -1) return null; const f = { x, y: y - .03, z, k, s: new Spring(quiet ? 1 : 0, 90, 7), w: new Spring(0, 60, 3), r: rr(0, TAU), z0: rr(.95, 1.25) }; blooms.push(f); return f; }
function tapLawn(p) { // さわった所に わた花が さく。こみあっていたら、となりの花が おじぎする
  let b = null, d = 9; for (const f of blooms) { const q = Math.hypot(f.x - p.x, f.z - p.z); if (q < d) { d = q; b = f; } } if (d < .5 || blooms.length >= BLOOM_MAX) { tapBloom(b); return; }
  const f = putBloom(p.x, p.z, Math.floor(rnd() * 3)); f.s.v = 3; fx.burst(V3(f.x, f.y + .3, f.z), 9, { types: [0, 1], v: 1.3, size: 1.1, colors: [[0xffb3cb, 0xffe08a, 0xcdb6ff][f.k], 0xffffff], g: .4 }); Snd.bloom(blooms.length); saveShelf();
}
function tapBloom(b) { for (const f of blooms) { const d = Math.hypot(f.x - b.x, f.z - b.z); if (d < 2.2) later(d * .12, () => { f.w.v += 5 * (1 - d * .3) * (f.x > b.x ? 1 : -1); f.s.v += 2; }); } fx.burst(V3(b.x, b.y + .5, b.z), 6, { types: [0, 1], v: 1, colors: [[0xffb3cb, 0xffe08a, 0xcdb6ff][b.k], 0xffffff], g: .1 }); Snd.bloom(blooms.indexOf(b)); }
function updateBlooms(dt, time) { for (const f of blooms) { const s = Math.max(.001, f.s.step(1, dt)) * f.z0, w = clamp(f.w.step(0, dt), -.6, .6); _m4.compose(_a.set(f.x, f.y, f.z), _q.setFromEuler(_eu.set(.06, f.r, Math.sin(time * 1.2 + f.x * 2) * .07 + w * .8)), _s.set(s, s, s)); bloomF.add(f.k, _m4); } }

// 光のつぶの 道
function trail(A, B, n = 16, big = 1.5, up = 2.6, cs = [0xffffff, 0xfff0a8, 0xffd0e4]) { for (let k = 0; k < n; k++) later(k * .035, () => { const u = k / (n - 1), p = V3().lerpVectors(A, B, u * .96); p.y += Math.sin(u * Math.PI) * up; fx.add(p, V3(0, 0, 0), { type: 1, size: .28 + u * big, life: .75, color: pick(cs), g: 0 }); }); }
function tapGstar(i) { // ひもの星：のこしていった子の声が、島から かえってくる
  const s = garland.s[i], w = garland.who[i] || [ISLES[0].sp[0], 0], o = ISLES[w[1]], p = garlandPos(i, V3()); if (s) s.v += 7; Snd.note(4 + (i % 8), .07); fx.burst(p, 8, { types: [1, 3], v: 1.4, size: 1.1, colors: [0xffd45e, 0xffffff] }); trail(p, o.p, 12);
  later(.62, () => { o.gl = 1; const v = SPECIES[w[0]].voice; Snd.voice(v[0], v[1], .55); fx.burst(V3(o.p.x, o.p.y + 1.6 * o.s, o.p.z + 2), 9, { types: [1, 2], v: 3.4, size: 6, life: 1 }); });
}
const HNOTE = [0, 1, 2, 4, 5, 7, 8]; // 雲の色の音（ファソラ ドレ ファソ）
function ringMini(m) { // 棚のケーキが、下の段から順に 色の音で うたう
  if (m.sing > time) { m.s.v += 3; return; } const n = m.cols.length, w = .17; m.sing = time + n * w; const p = V3(); m.cols.forEach((h, i) => later(i * w, () => { m.g.getWorldPosition(p); p.y += (i + .6) / n * m.y; p.z += .3; m.s.v += 2.2; Snd.note(HNOTE[h] ?? 0, .06, 0, 1.4); fx.burst(p, 4, { types: [1, 0], v: .9, size: .9, colors: [HUES[h], 0xffffff], g: .2 }); })); later(n * w, () => { m.g.getWorldPosition(p); p.y += m.y + .1; fx.burst(p, 8, { types: [1, 2], v: 1.3, colors: [0xffd45e, 0xffffff] }); Snd.note(9, .05); m.s.v += 4; });
}
function tapShelf() { const n = minis.filter(Boolean).length, q = MINI_POS[((minis.count ?? -1) + 1) % MINI_POS.length], p = minis.root.localToWorld(V3(q[0], q[1] + .1, .1)); shelfW.v += 3; Snd.wood(n); fx.burst(p, 9, { types: [1], v: 1, colors: [0xfff0a8, 0xffffff], g: .1 }); if (n) ringMini(pick(minis.filter(Boolean))); } // からの棚は、つぎに ならぶ場所が ひかる
const shelfW = new Spring(0, 160, 6), houseW = new Spring(0, 150, 7);
function tapHouse() { // えんとつから、あたらしい雲が ぽこぽこ
  const g = Game; matGlow.emissiveIntensity = 1.6; houseW.v += 2.4; Snd.pluckSoft(); const c = V3(.95, 3.7, -.2).applyAxisAngle(_up, .3).add(HOUSE); fx.burst(c, 9, { types: [0, 0, 1], v: 1.5, size: 1.6 });
  for (let k = 0; k < 2; k++) later(.12 + k * .3, () => { const n = g.clouds.filter((q) => q.st === 'drift').length; if (g.phase !== 'make' || n >= 14) { fx.burst(c, 6, { types: [2, 0], v: 1.2, size: 1.4 }); Snd.poof(); return; } const s = findSpot(.6 * zf(), null), q = new Candy(nextHue(), s.x, s.y, c); q.s.x = .12; q.v.set(rr(-.4, .8), 2.2, .6); g.clouds.push(q); fx.burst(c, 6, { types: [0, 1], v: 1.4, size: 1.4 }); Snd.poof(); });
}
// 台のふち：食べおわると、いちばん遠くから来た子が 島の砂糖かざりを のこす（5つの島で うまる）
const rim = { N: 20, have: [], s: [], fly: [] };
function rimPos(i, out) { const a = (i + .5) / rim.N * TAU; return out.set(CAKE.x + Math.sin(a) * 1.93, .79, Math.cos(a) * 1.93); }
function addRim(k, from) { if (rim.have.includes(k)) return; rim.have.push(k); for (let i = 0; i < rim.N; i++) if (i % 5 === k) { if (from) rim.fly.push({ i, k, from: from.clone(), t: -.12 * Math.floor(i / 5) }); else rim.s[i] = new Spring(1, 120, 7); } }
function giveRim(guests) { const q = [...guests].sort((a, b) => b.i - a.i).find((o) => !rim.have.includes(ISLES.indexOf(o.isl))); if (q) addRim(ISLES.indexOf(q.isl), V3(q.p.x, q.p.y + .5, q.p.z + .5)); else rim.s.forEach((s, i) => later(i * .03, () => { if (s) s.v += 5; })); }
function tapStand() { rim.s.forEach((s, i) => { if (s) later(i * .035, () => { s.v += 6; }); }); standW.v += 2; Snd.glass(rim.have.length); const p = V3(CAKE.x, .9, 1.95); fx.burst(p, 8, { types: [1], v: 1.3, colors: [0xffffff, 0xffc2d8, 0xfff0a8], g: .3 }); }
const standW = new Spring(0, 170, 7);
function updateRim(dt, time) {
  const put = (i, k, p, s, r) => { const a = (i + .5) / rim.N * TAU; _m4.compose(p, _q.setFromEuler(_eu.set(.1, a, r, 'YXZ')), _s.set(s, s, s)); _eu.order = 'XYZ'; motifF.add(3 + k, _m4); };
  for (let i = 0; i < rim.N; i++) { const s = rim.s[i]; if (s) { const v = Math.max(.01, s.step(1, dt)); rimPos(i, _a); put(i, i % 5, _a, .34 * v, Math.sin(time * 1.3 + i) * .05 + (v - 1) * .5); } }
  for (let j = rim.fly.length - 1; j >= 0; j--) { const f = rim.fly[j]; f.t += dt / 1.15; const u = clamp(f.t), e = sstep(0, 1, u); if (f.t < 0) continue; rimPos(f.i, _a); _a.lerpVectors(f.from, V3().copy(_a), e); _a.y += Math.sin(u * Math.PI) * 1.4; _a.z += Math.sin(u * Math.PI) * 1.2; put(f.i, f.k, _a, lerp(.5, .34, e), (1 - u) * 6); if (rnd() < dt * 12) fx.add(_a, V3(0, 0, 0), { type: 1, size: .22, life: .5, color: 0xfff0a8, g: 0 }); if (u >= 1) { rim.s[f.i] = new Spring(1.3, 120, 7); rim.fly.splice(j, 1); Snd.note(5 + (j % 4), .05); } }
}
function hello(q, n = 3) { // あいさつの輪：近くの子から 順に へんじが うつる
  Game.guests.filter((o) => o !== q && o.st === 'sit').map((o) => [o.p.distanceTo(q.p), o]).sort((a, b) => a[0] - b[0]).slice(0, n).forEach(([, o], k) => later(.26 * (k + 1), () => { if (o.st !== 'sit') return; o.a.setMood('joy', 1); o.cheer = .8; o.bob.v += 2.2; Snd.voice(o.a.voice[0], o.a.voice[1], .5 - k * .1); fx.burst(V3(o.p.x, o.p.y + 1.1, o.p.z + .4), 3, { types: [2], colors: [0xff9ec4, 0xffe08a], v: .9 }); }));
}
