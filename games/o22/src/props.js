// 家・ぜんまい・跳ね橋・レバー・石橋・塔・木・アーチ
import * as THREE from 'three';
import { P, G, T, merge, sculpt, star, uber, aoY } from './geo.js';
import { ok, lerp, clamp, ss, rng, noise, TAU } from './util.js';
import { E, EL, SW, HOUSES, LEVER, CROSS, HW, ground, top, onBridge, pathDist, NODES, seaMask } from './land.js';
export const C = {
  white: ok(.95, .02, 90), cream: ok(.93, .05, 85), red: ok(.62, .19, 25), pink: ok(.80, .12, 5), rose: ok(.72, .16, 10), orange: ok(.74, .16, 55), yellow: ok(.87, .15, 92), green: ok(.70, .16, 145), mint: ok(.86, .09, 165), teal: ok(.68, .11, 195), blue: ok(.62, .15, 250), sky: ok(.80, .09, 235), navy: ok(.36, .10, 265), purple: ok(.58, .17, 300), lilac: ok(.80, .09, 305),
  brass: ok(.82, .135, 84), wood: ok(.60, .10, 55), woodD: ok(.45, .08, 45), woodL: ok(.76, .09, 70), stone: ok(.82, .035, 75), stoneD: ok(.66, .04, 60), dark: ok(.27, .05, 300), glow: ok(.88, .14, 80), leaf: ok(.70, .15, 138),
};
const BR = { r: .26, m: .62, l: .35 };
const door = (z, frame, leaf) => { // 入口の枠・暗がり・左右のとびら
  const arch = new THREE.Shape(); arch.moveTo(-.36, 0); arch.lineTo(-.36, .72); arch.absarc(0, .72, .36, Math.PI, 0, true); arch.lineTo(.36, 0);
  const hole = new THREE.Path(); hole.moveTo(-.27, 0); hole.lineTo(-.27, .72); hole.absarc(0, .72, .27, Math.PI, 0, true); hole.lineTo(.27, 0); const fr = arch.clone(); fr.holes.push(hole);
  const half = sg => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(sg * .265, 0); s.lineTo(sg * .265, .72); s.absarc(0, .72, .265, sg > 0 ? 0 : Math.PI, Math.PI / 2, sg < 0); s.closePath(); return merge([P(G.ext(s, .05, .012), leaf, { r: .55, l: .3 }), P(G.sph(.03, 8, 6), C.brass, { ...BR, at: [sg * .06, .5, .05] })]).translate(-sg * .265, 0, 0); };
  return { static: [P(G.ext(fr, .3, .02), frame, { r: .7, at: [0, 0, z], l: .4 }), P(G.ext(arch, .02, 0), ok(.42, .09, 45), { e: .7, at: [0, 0, z - .06], s: .95 }), P(G.box(.9, .06, .42, .03), C.stone, { at: [0, .02, z + .22], l: .6 })], leaves: [half(-1), half(1)], z: z + .13 };
};
const win = (x, y, z, ry = 0, s = 1, f = C.white) => [P(G.cyl(.17, .17, .06, 20), f, { at: [x, y, z], rot: [Math.PI / 2, 0, -ry], s }), P(G.cyl(.13, .13, .08, 20), C.glow, { r: .3, e: 1, at: [x, y, z], rot: [Math.PI / 2, 0, -ry], s }), P(G.box(.26, .025, .1, .01), f, { at: [x, y, z], rot: [0, ry, 0], s }), P(G.box(.025, .26, .1, .01), f, { at: [x, y, z], rot: [0, ry, 0], s })];
const ringWin = (R, y, a, s = 1, f) => win(Math.sin(a) * R, y, Math.cos(a) * R, a, s, f);
const stripes = (n, a, b) => (x, y, z) => Math.floor((Math.atan2(z, x) / TAU + 1) * n) % 2 ? a : b;
const HB = {
  rabbit() { // きのこの家
    const d = door(.70, C.pink, C.rose), dots = [];
    const cap = [[1.02, .98], [1.12, 1.03], [1.16, 1.14], [1.06, 1.42], [.82, 1.72], [.48, 1.93], [0, 2.02]], R = rng(3);
    for (const [a, h, s] of [[.5, .3, 1], [1.7, .5, .8], [2.7, .25, 1.1], [3.9, .5, .9], [5, .28, 1], [5.9, .62, .75], [3.2, .72, .6], [1.1, .76, .55]]) { const i = lerp(2, 5, h), k = Math.floor(i), u = i - k, r = lerp(cap[k][0], cap[k + 1][0], u), y = lerp(cap[k][1], cap[k + 1][1], u); const nx = cap[k + 1][1] - cap[k][1], ny = cap[k][0] - cap[k + 1][0], t = Math.atan2(ny, nx); dots.push(P(G.sph(.17 * s, 14, 8), C.white, { s: [1, 1, .35], rot: [-t, a, 0, 'YXZ'], at: [0, 0, 0] })); const g = dots[dots.length - 1]; g.translate(Math.sin(a) * r, y, Math.cos(a) * r); }
    return { d, y: 2.0, g: [P(G.lathe([[.86, 0], [.84, .1], [.72, .4], [.68, .75], [.72, 1.02], [.5, 1.1]], 36), C.cream, { ao: aoY(.5, .6) }), P(G.lathe([[.6, .92], [1.0, .95], [1.02, .98]], 36), ok(.86, .05, 40), { ao: () => .6 }), P(G.lathe(cap, 40), C.red, { r: .42 }), dots, ringWin(.69, .62, 1.35), ringWin(.69, .62, -1.35), ringWin(.7, .7, Math.PI)] };
  },
  duck() { // 水色の舟小屋
    const d = door(.74, C.white, C.yellow), sid = (x, y) => Math.floor(y / .16 + 20) % 2 ? C.sky : C.white, roof = [];
    for (const s of [-1, 1]) roof.push(P(G.box(1.12, .1, 1.72, .04), C.blue, { at: [s * .47, 1.36, 0], rot: [0, 0, -s * .72], r: .5 }));
    const gb = new THREE.Shape(); gb.moveTo(-.72, 0); gb.lineTo(-.72, .95); gb.lineTo(0, 1.58); gb.lineTo(.72, .95); gb.lineTo(.72, 0);
    return { d, y: 1.72, g: [P(G.ext(gb, 1.42, .02), sid, { ao: aoY(.5, .65) }), roof, P(G.box(.16, .12, 1.76, .04), C.white, { at: [0, 1.7, 0] }), P(G.tor(.2, .065), (x, y) => Math.floor((Math.atan2(y, x) / TAU + 1) * 8) % 2 ? C.red : C.white, { at: [.0, 1.28, .78], r: .4 }), win(.75, .62, 0, Math.PI / 2), win(-.75, .62, 0, -Math.PI / 2), win(0, .8, -.75, Math.PI), P(G.cap(.035, 1.0, 8), C.woodL, { at: [.86, .5, .62], rot: [.15, 0, .12] }), P(G.box(.16, .34, .04, .02), C.woodL, { at: [.79, 1.08, .7], rot: [.15, 0, .12] })] };
  },
  cat() { // ねこ耳の塔の家
    const d = door(.68, C.orange, C.teal), ear = s => P(G.cone(.24, .46, 4), C.orange, { at: [s * .42, 1.98, .12], rot: [0, Math.PI / 4, -s * .22], s: [1, 1, .6] });
    const tile = (x, y, z) => Math.floor(y * 9 + Math.sin(Math.atan2(z, x) * 14) * .35) % 2 ? C.orange : ok(.68, .165, 45);
    return { d, y: 2.02, g: [P(G.lathe([[.8, 0], [.76, .1], [.7, .5], [.7, 1.2], [.5, 1.25]], 32), ok(.93, .08, 95), { ao: aoY(.5, .6) }), P(G.lathe([[.55, 1.1], [.98, 1.12], [1.0, 1.18], [.86, 1.42], [.56, 1.78], [.22, 2.0], [0, 2.04]], 40), tile, { r: .55 }), ear(1), ear(-1), [1, -1].map(s => P(G.cone(.13, .28, 4), C.pink, { at: [s * .415, 1.95, .22], rot: [0, Math.PI / 4, -s * .22], s: [1, 1, .4] })), ringWin(.71, .68, 1.3), ringWin(.71, .68, -1.3), ringWin(.71, .75, Math.PI), P(G.box(.5, .1, .16, .03), C.woodL, { at: [Math.sin(1.3) * .8, .42, Math.cos(1.3) * .8], rot: [0, 1.3, 0] }), [-.15, 0, .15].map((q, i) => P(G.sph(.075, 8, 6), [C.pink, C.yellow, C.rose][i], { at: [Math.sin(1.3) * .82 + Math.cos(1.3) * q, .52, Math.cos(1.3) * .82 - Math.sin(1.3) * q] }))] };
  },
  penguin() { // 氷の家
    const d = door(.98, ok(.90, .05, 225), C.navy), bl = [];
    const ice = [ok(.95, .03, 220), ok(.90, .05, 228), ok(.93, .04, 210)];
    for (let r = 0; r < 5; r++) { const a0 = r * .29 + .05, n = [16, 15, 13, 9, 5][r]; for (let k = 0; k < n; k++) { const a = (k + (r % 2) * .5) / n * TAU, y = Math.sin(a0 + .13) * .98, q = Math.cos(a0 + .13) * .98; if (r < 3 && Math.cos(a) > .82) continue; bl.push(P(G.box(TAU * q / n * .95, .27, .2, .06), ice[(k * 7 + r) % 3], { r: .32, rot: [-(a0 + .13), 0, 0], ao: null, l: .1 }).applyMatrix4(new THREE.Matrix4().makeRotationY(a).setPosition(Math.sin(a) * q, y, Math.cos(a) * q))); } }
    return { d, y: 1.0, g: [P(G.dome(.93), ok(.84, .06, 225), { r: .4 }), bl, P(G.box(.86, 1.12, .5, .16), ok(.92, .04, 222), { at: [0, .5, .78], r: .4 }), ringWin(1.0, .55, 1.6, .9), ringWin(1.0, .55, -1.6, .9), P(G.sph(.5, 20, 10), C.white, { s: [1, .24, 1], at: [0, 1.0, 0] })] };
  },
  elephant() { // サーカスのテント
    const d = door(.80, C.yellow, C.purple), sc = [];
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; sc.push(P(G.sph(.17, 10, 8), i % 2 ? C.white : C.rose, { s: [1, 1, .4], rot: [0, a, 0], at: [Math.sin(a) * .97, 1.06, Math.cos(a) * .97] })); }
    return { d, y: 1.96, g: [P(G.lathe([[.88, 0], [.86, .3], [.84, 1.1]], 48), stripes(16, C.white, C.rose), { ao: aoY(.6, .6) }), P(G.lathe([[1.0, 1.04], [1.0, 1.1], [.62, 1.42], [.3, 1.74], [.0, 1.98]], 48), stripes(16, C.rose, C.white), { r: .6 }), sc, ringWin(.86, .62, 1.5, 1, C.yellow), ringWin(.86, .62, -1.5, 1, C.yellow), ringWin(.86, .62, 3.14, 1, C.yellow)] };
  },
  frog() { // みどりのティーポットの家
    const d = door(.80, C.white, C.orange), pot = ok(.74, .15, 150);
    return { d, y: 1.72, g: [P(G.lathe([[.5, 0], [.74, .06], [.9, .34], [.95, .68], [.84, 1.06], [.6, 1.3], [.5, 1.34]], 40), (x, y) => y > .86 && y < .98 ? C.white : pot, { r: .26, ao: aoY(.45, .6) }), P(G.lathe([[.62, 1.3], [.64, 1.38], [.5, 1.52], [.24, 1.66], [0, 1.7]], 36), ok(.84, .13, 130), { r: .26 }), P(G.tube([[-.82, .5, 0], [-1.04, .62, 0], [-1.11, .92, 0], [-1.22, 1.08, 0]], .11, 20, 10), pot, { r: .26 }), P(G.tor(.12, .035), C.white, { at: [-1.22, 1.08, 0], rot: [0, -Math.PI / 2, -.7], r: .3 }), P(G.tube([[.78, 1.0, 0], [.95, 1.03, 0], [1.0, .74, 0], [.93, .46, 0], [.84, .38, 0]], .075, 24, 10), pot, { r: .26 }), ringWin(.95, .66, 2.4), ringWin(.95, .66, -2.4), [.75, -.75].map(a => P(G.sph(.09, 10, 8), C.yellow, { at: [Math.sin(a) * .95, .66, Math.cos(a) * .95], s: [1, 1, .5], rot: [0, a, 0] }))] };
  },
  fox() { // どんぐりの家
    const d = door(.76, C.woodD, C.red), sc = (x, y, z) => (Math.floor(y * 9) + Math.floor((Math.atan2(z, x) / TAU + 1) * 18 + (Math.floor(y * 9) % 2) * .5)) % 2 ? C.wood : ok(.54, .09, 50);
    return { d, y: 1.78, g: [P(G.lathe([[.3, 0], [.62, .05], [.8, .3], [.86, .68], [.82, 1.0], [.7, 1.12]], 40), ok(.78, .13, 65), { r: .42, ao: aoY(.45, .6) }), P(G.lathe([[.7, .92], [.98, .96], [1.03, 1.08], [.94, 1.34], [.62, 1.62], [.2, 1.76], [0, 1.78]], 40), sc, { r: .75 }), ringWin(.86, .62, 1.4), ringWin(.86, .62, -1.4), ringWin(.86, .7, 3.14), P(G.sph(.2, 12, 8), C.leaf, { at: [.72, 1.32, .5], s: [1, .3, .6], rot: [.4, .5, .6] })] };
  },
};
export function buildKey(mat) { // 大きなぜんまい：ちょうの羽のような真ちゅうの輪
  const l = [P(G.cyl(.09, .11, .5, 16), C.brass, { ...BR, at: [0, .2, 0] }), P(G.cyl(.2, .24, .1, 20), C.brass, { ...BR, at: [0, .02, 0] }), P(G.sph(.17, 16, 12), C.brass, { ...BR, at: [0, .62, 0] })];
  for (const s of [-1, 1]) l.push(P(G.tor(.27, .085, TAU, 30, 12), C.brass, { ...BR, at: [s * .39, .7, 0], s: [1.05, 1.15, 1] }), P(G.sph(.13, 12, 8), C.rose, { r: .2, e: -.15, at: [s * .39, .7, 0], s: [1, 1.1, .4] }));
  const m = new THREE.Mesh(merge(l), mat); m.castShadow = true; return m;
}
export function buildHouses(stage) {
  return HOUSES.map((h, i) => {
    const b = HB[h.kind](), S = .94, grp = new THREE.Group(), mat = uber(), km = uber(); grp.position.set(h.x, h.y + .0, h.z); grp.rotation.y = h.yaw;
    const g = merge([...b.g, ...b.d.static]); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; const body = new THREE.Group(); body.scale.setScalar(S); body.add(m); grp.add(body);
    const lv = b.d.leaves.map((q, k) => { const w = new THREE.Mesh(q, mat); w.position.set((k ? 1 : -1) * .265, .03, b.d.z); w.castShadow = true; body.add(w); return w; });
    const key = buildKey(km); key.position.set(0, b.y - .04, 0); body.add(key); stage.world.add(grp);
    return { ...h, i, def: h, grp, body, mesh: m, mat, km, key, leaves: lv, keyY: (b.y + .55) * S, wind: 0, spin: 0, spinV: 0, squash: 0, sqV: 0, open: 0, openT: 0, state: 0, pulse: 0 };
  });
}
// 跳ね橋：下りた時の板の上面が道の高さそのもの
export function buildGate(e, stage, col) {
  const g = e.gate, o = {}, n = g.leaves, res = { e, leaves: [], chains: [], grp: new THREE.Group() }, st = [], mat = uber(); res.mat = mat; stage.world.add(res.grp);
  const mk = (s0, s1, hs) => { // hs = ちょうつがい側
    e.at(hs, 0, o); const H = new THREE.Vector3(o.x, o.y - .1, o.z), dir = hs === s0 ? 1 : -1, t = new THREE.Vector3(o.tx * dir, 0, o.tz * dir), ax = new THREE.Vector3().crossVectors(t, new THREE.Vector3(0, 1, 0)).normalize(), l = [], N = Math.round((s1 - s0) / .2), ds = (s1 - s0) / N;
    for (let i = 0; i < N; i++) { e.at(s0 + (i + .5) * ds, 0, o); l.push(P(G.box(1.36, .09, ds * .985, .012, 1), i % 2 ? col[0] : col[1], { at: [o.x, o.y - .045, o.z], rot: [0, Math.atan2(o.tx, o.tz), 0], r: .6, l: .4 })); for (const sd of [-.7, .7]) { e.at(s0 + (i + .5) * ds, sd, o); l.push(P(G.box(.09, .1, ds * 1.06, .03, 1), col[2], { at: [o.x, o.y + .27, o.z], rot: [0, Math.atan2(o.tx, o.tz), 0], r: .5, l: .4 })); if (i % 3 === 1) l.push(P(G.box(.08, .36, .08, .02, 1), col[2], { at: [o.x, o.y + .1, o.z], l: .4 })); l.push(P(G.box(.12, .14, ds * 1.06, .02, 1), C.woodD, { at: [o.x - (sd > 0 ? 1 : -1) * -o.tz * .12, o.y - .15, o.z - (sd > 0 ? 1 : -1) * o.tx * .12], rot: [0, Math.atan2(o.tx, o.tz), 0] })); } }
    const m = new THREE.Mesh(merge(l).translate(-H.x, -H.y, -H.z), mat); m.position.copy(H); m.castShadow = m.receiveShadow = true; res.grp.add(m);
    const tipS = hs === s0 ? s1 - .25 : s0 + .25, tips = [-.7, .7].map(q => { e.at(tipS, q, o); return new THREE.Vector3(o.x - H.x, o.y + .3 - H.y, o.z - H.z); });
    const posts = [-.98, .98].map(q => { e.at(hs - dir * .12, q, o); const y = o.y; st.push(P(G.box(.3, 2.95, .3, .06), C.stone, { at: [o.x, y + 1.25, o.z], rot: [0, Math.atan2(o.tx, o.tz), 0], l: .5, ao: aoY(1, .8) }), P(G.box(.4, .12, .4, .04), C.stoneD, { at: [o.x, y + 2.72, o.z], rot: [0, Math.atan2(o.tx, o.tz), 0] }), P(G.cone(.3, .42, 4), col[0], { at: [o.x, y + 3.0, o.z], rot: [0, Math.atan2(o.tx, o.tz) + Math.PI / 4, 0], r: .5 }), P(G.sph(.08, 10, 8), C.brass, { ...BR, at: [o.x, y + 3.24, o.z] }), P(G.sph(.13, 12, 10), C.glow, { e: 1.2, r: .3, at: [o.x + o.tx * -dir * .22, y + 1.6, o.z + o.tz * -dir * .22] })); return new THREE.Vector3(o.x, y + 2.62, o.z); });
    e.at(hs - dir * .12, 0, o); st.push(P(G.box(1.96, .16, .16, .05), col[2], { at: [o.x, o.y + 2.72, o.z], rot: [0, Math.atan2(o.tx, o.tz), 0] }));
    const ch = posts.map(() => { const c = new THREE.Mesh(P(G.cyl(.028, .028, 1, 6), C.brass, BR), stage.clay); c.castShadow = true; res.grp.add(c); return c; });
    res.leaves.push({ m, ax, tips, posts, ch, H });
  };
  if (n === 1) mk(g.s0, g.s1, g.s0); else { const c = (g.s0 + g.s1) / 2; mk(g.s0, c, g.s0); mk(c, g.s1, g.s1); }
  for (const [s, d] of [[g.s0, -1], [g.s1, 1]]) { e.at(s + d * .32, 0, o); st.push(P(G.box(1.75, 2.0, .7, .1), (x, y, z) => noise(x * 5 + 20, y * 5 + 20) > .5 ? C.stone : C.stoneD, { at: [o.x, o.y - 1.07, o.z], rot: [0, Math.atan2(o.tx, o.tz), 0] })); }
  res.static = st;
  const q = new THREE.Quaternion(), a = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), dv = new THREE.Vector3();
  res.set = v => { const an = ss(0, 1, v) * 1.22; res.leaves.forEach(L => { L.m.quaternion.setFromAxisAngle(L.ax, an); L.tips.forEach((t, i) => { a.copy(t).applyQuaternion(L.m.quaternion).add(L.H); dv.copy(L.posts[i]).sub(a); const len = dv.length(), c = L.ch[i]; c.position.copy(a).addScaledVector(dv, .5); c.scale.set(1, len, 1); c.quaternion.setFromUnitVectors(up, dv.normalize()); }); }); };
  e.at((g.s0 + g.s1) / 2, 0, o); res.c = new THREE.Vector3(o.x, o.y, o.z); return res;
}
export function buildLever(stage) {
  const g = new THREE.Group(), mat = uber(); g.position.set(LEVER.x, ground(LEVER.x, LEVER.z), LEVER.z); e1.at(.3, 0, tmp); g.rotation.y = Math.atan2(LEVER.x, LEVER.z);
  const base = new THREE.Mesh(merge([P(G.box(1.5, .3, .9, .1), C.purple, { at: [0, .13, 0], r: .5, ao: aoY(.2, .7), l: .3 }), P(G.box(1.3, .08, .7, .03), C.brass, { ...BR, at: [0, .3, 0] }), P(G.box(1.0, .04, .16, .01), C.dark, { at: [0, .34, 0] }), [-1, 1].map(s => P(G.sph(.12, 12, 8), s < 0 ? C.yellow : C.teal, { r: .3, e: .5, at: [s * .55, .36, .24] }))]), mat); base.castShadow = base.receiveShadow = true;
  const arm = new THREE.Mesh(merge([P(G.cyl(.065, .08, 1.25, 12), C.brass, { ...BR, at: [0, .62, 0] }), P(G.sph(.3, 24, 16), C.red, { r: .18, e: .15, at: [0, 1.36, 0] }), P(G.sph(.06, 8, 6), C.white, { r: .2, at: [-.12, 1.5, .2] }), P(G.sph(.16, 14, 10), C.brass, { ...BR })]), mat); arm.position.y = .3; arm.castShadow = true; g.add(base, arm); stage.world.add(g); return { g, arm, base, mat };
}
const e1 = E.a2, tmp = {};
// 分かれ道の矢印
export function buildArrow(stage, i) {
  const nd = NODES[SW[i].node], g = new THREE.Group(), y = E.c1.y[0], mat = uber(); const s = new THREE.Shape(); s.moveTo(0, .50); s.lineTo(.40, .04); s.lineTo(.17, .04); s.lineTo(.17, -.42); s.lineTo(-.17, -.42); s.lineTo(-.17, .04); s.lineTo(-.40, .04); s.closePath();
  const disc = new THREE.Mesh(merge([P(G.cyl(.56, .56, .03, 36), C.cream, { at: [0, -.008, 0], l: .4 }), P(G.tor(.53, .022, TAU, 40, 8), C.brass, { ...BR, rot: [Math.PI / 2, 0, 0], at: [0, .004, 0], s: [1, 1, .6] })]), stage.clay); disc.receiveShadow = true;
  const ar = new THREE.Mesh(P(G.ext(s, .012, .008), C.rose, { rot: [Math.PI / 2, 0, 0], at: [0, .012, 0], e: -.4, r: .4 }), mat); g.add(disc, ar); g.position.set(nd.x, y + .004, nd.z); stage.world.add(g);
  const o = {}, ang = [SW[i].a, SW[i].b].map(e => { e.at(2.4, 0, o); return Math.atan2(o.x - nd.x, o.z - nd.z) + Math.PI; }); return { g, ar, mat, ang, cur: null };
}
// 石橋：下の道をまたぐアーチの本体。上面は道のメッシュ
export function viaduct() {
  const e = E.a2, [s0, s1] = e.bridge, o = {}, N = 90, pos = [], idx = [], q = {}; let vi = 0; const col = [];
  const AW = 1.42, under = (d, x, z, y) => d < AW ? Math.min(y - .16, 1.2 + 1.74 * Math.sqrt(1 - (d / AW) ** 2)) : ground(x, z) - .4;
  const quad = (a, b, c, d, k) => { pos.push(...a, ...b, ...c, ...d); idx.push(vi, vi + 1, vi + 2, vi, vi + 2, vi + 3); vi += 4; for (let i = 0; i < 4; i++) col.push(k); };
  const sec = i => { const s = lerp(s0, s1, i / N); e.at(s, 0, o); const d = E.b2.near(o.x, o.z).d; return [-.76, .76].map(l => { e.at(s, l, o); return { t: [o.x, o.y - .012, o.z], b: [o.x, Math.min(o.y - .16, under(d, o.x, o.z, o.y)), o.z] }; }); };
  let p = sec(0); for (let i = 1; i <= N; i++) { const c = sec(i); quad(p[0].b, p[0].t, c[0].t, c[0].b, 0); quad(p[1].t, p[1].b, c[1].b, c[1].t, 0); quad(p[1].b, p[0].b, c[0].b, c[1].b, 1); quad(p[0].t, p[1].t, c[1].t, c[0].t, 0); p = c; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const l = [P(g, (x, y, z) => noise(Math.atan2(z, x) * 26 + 90, y * 3.4 + (Math.floor(y * 3.4) % 2) * 7) > .5 ? C.stone : ok(.75, .045, 65), { r: .85 })];
  for (let i = 0; i < 26; i++) for (const lt of [-.76, .76]) { const s = lerp(s0 - .5, s1 + .5, (i + .5) / 26); e.at(s, lt, o); l.push(P(G.box(.17, .3, .235, .05, 1), i % 2 ? C.stone : ok(.87, .03, 75), { at: [o.x, o.y + .1, o.z], rot: [-Math.atan(o.slope), Math.atan2(o.tx, o.tz), 0], l: .5 })); }
  return l;
}
export function tower(stage) { // まんなかの丘：回るオルゴールの塔
  const y = ground(0, 0), g = new THREE.Group(), st = [P(G.lathe([[1.75, -.35], [1.75, .06], [1.6, .12], [1.5, .12], [1.5, .24], [1.36, .28], [0, .28]], 48), (x, yy, z) => noise(Math.atan2(z, x) * 9 + 60, yy * 8) > .5 ? C.stone : C.cream, { l: .7 })];
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .52; st.push(P(G.cyl(.075, .095, 1.55, 12), C.white, { at: [Math.cos(a) * 1.18, 1.02, Math.sin(a) * 1.18], l: .8 }), P(G.sph(.13, 10, 8), C.brass, { ...BR, at: [Math.cos(a) * 1.18, .32, Math.sin(a) * 1.18] }), P(G.sph(.13, 10, 8), C.glow, { e: 1.5, at: [Math.cos(a) * 1.18, 1.72, Math.sin(a) * 1.18] })); }
  st.push(P(G.lathe([[.9, 1.76], [1.42, 1.78], [1.46, 1.86], [1.40, 1.96], [1.14, 2.28], [.72, 2.6], [.3, 2.84], [0, 2.92]], 48), stripes(12, C.pink, C.cream), { r: .45 }), P(G.tor(1.43, .05, TAU, 48), C.brass, { ...BR, at: [0, 1.86, 0], rot: [Math.PI / 2, 0, 0] }));
  const m = new THREE.Mesh(merge(st), stage.clay); m.castShadow = m.receiveShadow = true; g.add(m);
  const drum = [P(G.cyl(.52, .52, 1.3, 40), C.brass, { ...BR, at: [0, .95, 0] }), P(G.cyl(.58, .58, .1, 40), C.rose, { at: [0, .32, 0] }), P(G.cyl(.58, .58, .1, 40), C.rose, { at: [0, 1.6, 0] })], R = rng(4); for (let i = 0; i < 90; i++) { const a = Math.floor(R() * 32) / 32 * TAU, h = .45 + Math.floor(R() * 12) / 12 * 1.02; drum.push(P(G.sph(.032, 6, 5), C.cream, { m: .5, r: .3, at: [Math.cos(a) * .53, h, Math.sin(a) * .53] })); }
  const dm = new THREE.Mesh(merge(drum), stage.clay); dm.castShadow = true; g.add(dm);
  const sm = uber(), sr = new THREE.Mesh(merge([P(G.ext(star(5, .46, .23), .14, .05), C.yellow, { e: -.3, r: .3 })]), sm); sr.position.y = 3.35; sr.castShadow = true; g.add(sr, new THREE.Mesh(P(G.cyl(.04, .04, .3, 8), C.brass, { ...BR, at: [0, 2.98, 0] }), stage.clay)); g.position.y = y; stage.world.add(g); return { g, drum: dm, star: sr, sm, y };
}
export function lampPosts(stage) {
  const l = []; for (const q of stage.lamps) l.push(P(G.cyl(.035, .05, 1.25, 8), C.navy, { at: [q.x, q.y + .6, q.z], r: .4, l: .5 }), P(G.cyl(.12, .15, .08, 12), C.navy, { at: [q.x, q.y + .03, q.z], r: .4 }), P(G.sph(.17, 16, 12), C.glow, { e: 1.6, r: .3, at: [q.x, q.y + 1.36, q.z] }), P(G.cone(.17, .14, 12), C.navy, { at: [q.x, q.y + 1.55, q.z], r: .4 }), P(G.cyl(.1, .06, .07, 10), C.navy, { at: [q.x, q.y + 1.2, q.z], r: .4 })); return l;
}
export function curbs() { // 道のわきの丸い石
  const l = [], o = {}, R = rng(8), g = G.sph(.105, 7, 5); for (const e of EL) for (const sd of [-1, 1]) for (let s = .2; s < e.len - .1; s += .3) { e.at(s, sd * (HW + .1), o); if (onBridge(e, s, .25) || pathDist(o.x, o.z, e) < HW + .12) continue; const k = .8 + R() * .5, gy = ground(o.x, o.z); if (gy < .3) continue; l.push(P(g, [C.stone, C.cream, ok(.78, .05, 50), ok(.84, .05, 30)][Math.floor(R() * 4)], { at: [o.x, Math.max(gy, o.y - .1) + .01, o.z], s: [k, .72 * k, k * 1.15], rot: [0, R() * 6, 0], l: stage0 ? stage0.lampAt(o.x, o.y, o.z) : 0 })); } return l;
}
let stage0 = null, arch = []; export const reserve = l => { arch = l; }; export const setStage = s => { stage0 = s; };
export const freeSpot = (x, z, m = 0) => ground(x, z) > .62 && Math.hypot(x, z) > 1.9 + m && pathDist(x, z) > 1.05 + m && HOUSES.every(h => { h.edge.at(h.js, h.lat, tmp); return Math.hypot(h.x - x, h.z - z) > 1.35 + m && Math.hypot(tmp.x - x, tmp.z - z) > .8 + m; }) && Math.hypot(LEVER.x - x, LEVER.z - z) > 1.2 + m && stage0.lamps.every(l => Math.hypot(l.x - x, l.z - z) > .4 + m) && arch.every(a => [-1.1, 1.1].every(k => Math.hypot(a.x + Math.cos(a.yaw) * k - x, a.z - Math.sin(a.yaw) * k - z) > .55 + m));
export function trees(stage) {
  const R = rng(21), g1 = ok(.68, .15, 140), g2 = ok(.76, .15, 125), pk = ok(.84, .10, 0), pk2 = ok(.90, .07, 10), tr = C.wood;
  const blob = (a, b) => sculpt([{ a: [0, -.1, 0], b: [0, .7, 0], r: .1, r2: .07, c: tr, k: .05 }, { p: [0, .98, 0], r: .42, c: a, k: .05 }, { p: [.27, .84, .12], r: .27, c: b, k: .1 }, { p: [-.26, .88, -.08], r: .28, c: b, k: .1 }, { p: [.02, .86, -.28], r: .25, c: a, k: .1 }, { p: [-.05, 1.28, .05], r: .25, c: b, k: .1 }], { cell: .085, rough: .9 });
  const pine = merge([P(G.cyl(.07, .1, .5, 8), tr, { at: [0, .15, 0] }), [0, 1, 2].map(i => P(G.lathe([[.12, 0], [.44 - i * .1, .02], [.46 - i * .1, .07], [.1, .46], [0, .5]], 18), i % 2 ? ok(.60, .13, 160) : ok(.54, .12, 165), { at: [0, .32 + i * .32, 0], r: .85 }))]);
  const kinds = [{ g: blob(g1, g2), r: .55, n: 16 }, { g: blob(pk, pk2), r: .55, n: 10 }, { g: pine, r: .45, n: 18 }], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), out = [], used = [];
  for (const k of kinds) { const l = []; for (let t = 0; t < 4000 && l.length < k.n; t++) { const a = R() * TAU, r = Math.sqrt(R()) * 12, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!freeSpot(x, z, .28) || used.some(u => Math.hypot(u[0] - x, u[1] - z) < .85)) continue; used.push([x, z]); l.push([x, z, .72 + R() * .45, R() * 6]); }
    const m = new THREE.InstancedMesh(k.g, stage.clay, l.length); l.forEach(([x, z, s, r], i) => { M.compose(new THREE.Vector3(x, ground(x, z) - .04, z), Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r), new THREE.Vector3(s, s, s)); m.setMatrixAt(i, M); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; stage.world.add(m); out.push({ m, l }); }
  // 草むらと岩
  const bl = []; for (let i = 0; i < 5; i++) { const a = i * 1.3; bl.push(P(G.cone(.03, .2 + (i % 3) * .05, 4), i % 2 ? ok(.80, .15, 125) : ok(.68, .15, 140), { at: [Math.cos(a) * .06, .08, Math.sin(a) * .06], rot: [Math.sin(a) * .35, 0, -Math.cos(a) * .35] })); }
  const gr = merge(bl), gm = new THREE.InstancedMesh(gr, stage.clay, 620); let n = 0; for (let t = 0; t < 9000 && n < 620; t++) { const a = R() * TAU, r = Math.sqrt(R()) * 12, x = Math.cos(a) * r, z = Math.sin(a) * r; if (ground(x, z) < .6 || pathDist(x, z) < .9 || Math.hypot(x, z) < 1.8 || HOUSES.some(h => Math.hypot(h.x - x, h.z - z) < 1.1) || Math.abs(ground(x + .2, z) - ground(x - .2, z)) > .3 || Math.abs(ground(x, z + .2) - ground(x, z - .2)) > .3) continue; const s = .7 + R() * .7; M.compose(new THREE.Vector3(x, ground(x, z), z), Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), R() * 6), new THREE.Vector3(s, s, s)); gm.setMatrixAt(n++, M); } gm.count = n; gm.receiveShadow = true; gm.frustumCulled = false; stage.world.add(gm);
  const rk = []; for (let t = 0; t < 700 && rk.length < 34; t++) { const a = R() * TAU, r = 9.5 + R() * 4, x = Math.cos(a) * r, z = Math.sin(a) * r, y = ground(x, z); if (y > .5 || y < -.7 || pathDist(x, z) < 1.2 || (seaMask(x, z) > .3 && r < 12)) continue; const s = .16 + R() * .3; rk.push(P(new THREE.IcosahedronGeometry(1, 2), R() > .5 ? C.stone : ok(.72, .04, 60), { s: [s * 1.2, s * .8, s], at: [x, y + .02, z], rot: [R(), R() * 6, R()], r: .8 })); }
  return { list: out, static: rk };
}
