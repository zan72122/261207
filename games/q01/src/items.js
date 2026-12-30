// 手紙・荷物・そり
import * as THREE from 'three';
import { Builder, G, T } from './kit.js';
import { HUE } from './houses.js';
import { mats } from './look.js';
import { oklch, shade, mixc, rng, lerp, TAU, V } from './util.js';
const C = oklch, CREAM = C(.955, .028, 85), GOLD = C(.80, .135, 84);
function bow(B, col, m, s = 1) { B.push(m); for (const q of [-1, 1]) { const p = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU; p.push([q * (.13 + .13 * Math.cos(a + Math.PI)) * s, (.10 + .075 * Math.sin(a) + .06 * Math.sin(a / 2)) * s, 0]); } B.add(G.tube(p, .034 * s, 22, 6), col, T(0, 0, 0, 0, q * .3, 0, 1, 1, 1.5), { rough: .4 }); B.add(G.rbox(.08 * s, .20 * s, .03 * s, .012), col, T(q * .10 * s, .0, .05 * s, .9, 0, q * .5), { rough: .4 }); } B.add(G.ell(.058 * s, .052 * s, .065 * s, 12, 8), shade(col, 1.08), T(0, .05 * s, 0), { rough: .4 }); B.pop(); }
const cache = new Map();
export function buildItem(kind, type, toy, port, gold = false) { // 形は最初に全部作って使い回す（遊び中の引っかかり防止）
  const key = kind + type; if (!cache.has(key)) cache.set(key, makeItem(kind, type, toy, port, gold)); const src = cache.get(key), g = src.clone(); g.userData = { ...src.userData }; return g;
}
function makeItem(kind, type, toy, port, gold) {
  const g = new THREE.Group(), B = new Builder(), col = gold ? C(.80, .14, 82) : HUE[kind], o = { rough: .72 }; let r = .345, z = .06, h = .92, w = 1.32, cy = 0;
  if (type === 'letter') {
    B.add(G.rbox(w, h, .085, .035, 3), col, null, o); B.add(G.rbox(w - .15, h - .15, .02, .008, 3), CREAM, T(0, 0, .040), { rough: .85 });
    for (const s of [-1, 1]) { B.add(G.tube([[s * (w / 2 - .09), -h / 2 + .09, 0], [s * .30, -.09, 0]], .009, 6, 5), mixc(col, CREAM, .45), T(0, 0, .055)); B.add(G.tube([[s * (w / 2 - .09), h / 2 - .09, 0], [s * .22, .02, 0]], .011, 6, 5), mixc(col, CREAM, .30), T(0, 0, .055)); }
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) B.add(G.rbox(.062, .045, .012, .005), i % 2 ? shade(col, 1.12) : C(.66, .10, 245), T(-w / 2 + .17 + i * .1225, s * (h / 2 - .045), .042, 0, 0, .35), o);
    B.add(G.tor(r + .018, .030, 10, 40), gold ? C(.60, .20, 26) : shade(col, .88), T(0, 0, .058), { rough: .4 }); B.add(G.rbox(w - .1, h - .1, .02, .008, 3), CREAM, T(0, 0, -.042)); z = .066; g.userData.size = [w, h];
  } else {
    const r2 = rng(kind.length * 13 + kind.charCodeAt(1)), bw = 1.06, bh = .92, bd = .82; h = bh; w = bw; const paper = mixc(C(.80, .065, 72), CREAM, r2() * .5); B.add(G.rbox(bw, bh, bd, .06, 3), (p) => shade(paper, .97 + .03 * Math.sin(p.x * 40)), null, { rough: .85 }); B.add(G.rbox(.20, bh + .02, bd + .02, .02), col, T(-.0, 0, 0), { rough: .45 }); B.add(G.rbox(bw + .02, .19, bd + .02, .02), col, T(0, -.0, 0), { rough: .45 }); B.add(G.rcyl(r + .055, r + .055, .03, .012, 36), CREAM, T(0, 0, bd / 2 + .010, Math.PI / 2), { rough: .6 }); B.add(G.tor(r + .018, .028, 10, 40), shade(col, .88), T(0, 0, bd / 2 + .022), { rough: .4 }); bow(B, col, T(0, bh / 2 + .02, 0), 1.35); z = bd / 2 + .030; g.userData.size = [bw, bh];
  }
  const m = new THREE.Mesh(B.build({ aoRange: .16, grid: .05, ground: false, ao: .4 }), toy); m.castShadow = m.receiveShadow = true; g.add(m); const f = new THREE.Mesh(port.disc(gold ? 'snowman' : kind, r), port.mat); f.position.z = z; g.add(f); g.userData.h = h; return g;
}
export function buildSled(propMat) {
  const g = new THREE.Group(), B = new Builder(), red = C(.56, .19, 27), wood = C(.66, .080, 62), L = 5.9, r = rng(2);
  for (const s of [-1, 1]) { const p = [[-L / 2 + .3, .07, s * .48], [L / 2 - .5, .07, s * .48], [L / 2 + .15, .13, s * .48], [L / 2 + .50, .38, s * .48], [L / 2 + .46, .66, s * .48], [L / 2 + .22, .72, s * .48], [L / 2 + .12, .56, s * .48]]; B.add(G.tube(p, .055, 60, 8), GOLD, null, { rough: .32, metal: .6 }); for (let i = 0; i < 6; i++) B.add(G.rbox(.09, .30, .07, .02), red, T(-L / 2 + .6 + i * .95, .22, s * .44, 0, 0, i % 2 ? .12 : -.12), { rough: .5 }); }
  for (let i = 0; i < 5; i++) B.add(G.rbox(L, .07, .205, .02, 2), shade(wood, r.range(.9, 1.1)), T(0, .395, -.44 + i * .22), { vary: .08 });
  for (const s of [-1, 1]) { B.add(G.rbox(L + .06, s > 0 ? .20 : .52, .07, .03, 2), red, T(0, s > 0 ? .49 : .66, s * .56), { rough: .42 }); B.add(G.rbox(L + .10, .055, .10, .02, 2), GOLD, T(0, s > 0 ? .605 : .935, s * .56), { rough: .32, metal: .6 }); B.add(G.rbox(.07, .40, 1.12, .03), red, T(s * (L / 2), .58, 0), { rough: .42 }); B.add(G.sph(.07, 12, 8), GOLD, T(s * (L / 2), .99, -.56), { rough: .3, metal: .6 }); }
  // 後ろのランタン（夕方と夜は足もとを照らす）
  { const x = -L / 2 - .02, z = -.56; B.add(G.tube([[x, .9, z], [x, 1.62, z], [x - .10, 1.80, z], [x - .30, 1.80, z]], .035, 24, 8), GOLD, null, { rough: .32, metal: .6 }); B.add(G.cyl(.02, .02, .10, 8), GOLD, T(x - .30, 1.75, z), { rough: .32, metal: .6 }); B.add(G.cone(.15, .13, 14), red, T(x - .30, 1.68, z), { rough: .42 }); B.add(G.cyl(.105, .105, .035, 14), red, T(x - .30, 1.36, z), { rough: .42 }); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .78; B.add(G.cyl(.011, .011, .26, 6), GOLD, T(x - .30 + Math.cos(a) * .095, 1.49, z + Math.sin(a) * .095), { rough: .32, metal: .6 }); } const l = new THREE.Mesh(new THREE.SphereGeometry(.085, 16, 12), mats.plain({ color: C(.93, .10, 82), roughness: .4, emissive: C(.86, .15, 72), emissiveIntensity: 1.4 }, { key: 'lan', warm: 0 })); l.scale.y = 1.25; l.position.set(x - .30, 1.49, z); g.add(l); g.userData.lan = l; }
  // 前面の封筒マーク
  B.push(T(0, .37, .60)); B.pop(); for (const x of [-2.3, 2.3]) { B.add(G.rbox(.30, .19, .025, .012), CREAM, T(x, .49, .61)); B.add(G.tube([[x - .13, .565, .63], [x, .475, .63], [x + .13, .565, .63]], .011, 8, 5), red); }
  const m = new THREE.Mesh(B.build({ aoRange: .4, grid: .07 }), mats.sled()); m.castShadow = m.receiveShadow = true; g.add(m); g.userData.L = L; return g;
}
export function buildHand(toy) { // 誘導の手（白い手袋）
  const g = new THREE.Group(), B = new Builder(), w = C(.97, .012, 85), r = C(.60, .20, 26); B.add(G.rbox(.42, .40, .22, .10, 4), w, T(0, 0, 0)); B.add(G.cap(.088, .36, 8, 14), w, T(-.135, .36, .02)); for (const [x, l] of [[.02, .03], [.135, .0]]) B.add(G.cap(.080, .10, 8, 12), w, T(x, .20 - l * .5, .10, 1.2)); B.add(G.cap(.075, .18, 8, 12), w, T(-.245, .02, .07, .3, 0, .75)); B.add(G.rcyl(.205, .225, .15, .05, 20), r, T(.01, -.26, 0, 0, 0, 0, 1, 1, .66), { rough: .5 });
  const m = new THREE.Mesh(B.build({ aoRange: .16, grid: .035, ground: false, ao: .5 }), toy); m.position.set(.135, -.76, 0); g.add(m); return g;
}
