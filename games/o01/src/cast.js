// 森のなかま：女の子・くま・8ひきの動物
import { Group, Mesh, SphereGeometry, TorusGeometry, ConeGeometry, CylinderGeometry, BufferGeometry, BufferAttribute, Vector3, Quaternion, Matrix4, InstancedMesh, Color } from 'three';
import { clay, ell, cap, surf, field, mixc, sm, rgb } from './clay.js';
import { lam, raw } from './shade.js';
import { merge, tint } from './world.js';
let MAT; const G = {};
export function mats() {
  if (MAT) return MAT;
  const eye = lam({ vc: false, color: '#1c1218', key: 'eye', post: `{ vec3 e=normalize(normal); float a=smoothstep(.90,.93,dot(e,normalize(vec3(-.42,.52,.74)))), b=smoothstep(.955,.975,dot(e,normalize(vec3(.42,-.38,.82)))); outgoingLight=mix(outgoingLight+vec3(.05,.03,.035)*max(e.y,0.),vec3(1.,.97,.92),max(a,b*.6)); }` });
  return MAT = { fur: lam({ fuzz: .55, key: 'fur' }), skin: lam({ fuzz: .22, key: 'skin' }), eye, dark: lam({ vc: false, color: '#5a2a2c', key: 'plain', fuzz: .1 }), mouth: lam({ vc: false, color: '#b8433f', key: 'plain', fuzz: .1 }), beak: lam({ vc: false, color: '#f3a02c', key: 'plain', fuzz: .1 }), white: lam({ vc: false, color: '#fff3e2', key: 'plain', fuzz: .1 }), nose: lam({ vc: false, color: '#3a2024', key: 'eye2', post: `{ vec3 e=normalize(normal); outgoingLight+=vec3(.6)*smoothstep(.86,.95,dot(e,normalize(vec3(-.3,.6,.7)))); }` }) };
}
const geo = (k, f) => G[k] || (G[k] = f());
const mesh = (g, m, p) => { const o = new Mesh(g, m); o.castShadow = o.receiveShadow = true; if (p) o.position.set(...p); return o; };
const ball = () => geo('ball', () => new SphereGeometry(1, 18, 14));
const arc = () => geo('arc', () => new TorusGeometry(1, .24, 7, 14, Math.PI));
const piv = (par, p, g, m) => { const o = new Group(); o.position.set(...p); if (g) o.add(mesh(g, m)); par.add(o); return o; };

function face(h, P, o) {
  const M = mats(), c = o.c || [0, 0, 0]; h.eyes = []; h.joy = [];
  for (const s of [-1, 1]) {
    const d = [o.eye[0] * s, o.eye[1], o.eye[2]], p = surf(P, c, d), e = mesh(ball(), M.eye, p), r = o.er; e.castShadow = false;
    const n = new Vector3(p[0] - c[0], p[1] - c[1], p[2] - c[2]).normalize(); e.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), n); e.scale.set(r * .92, r * 1.12, r * .55); e.userData.s = r * 1.12; h.add(e); h.eyes.push(e);
    const a = mesh(arc(), M.dark, p); a.castShadow = false; a.quaternion.copy(e.quaternion); a.position.addScaledVector(n, r * .1); a.scale.setScalar(r * .95); a.visible = false; h.add(a); h.joy.push(a);
  }
  if (o.nose) { const p = surf(P, c, o.nose), n = mesh(ball(), M.nose, p); n.scale.set(o.nr * 1.25, o.nr * .9, o.nr * .8); h.add(n); }
  if (o.mouth) { const p = surf(P, c, o.mouth), s = mesh(arc(), M.dark, p); s.castShadow = false; s.scale.set(o.mr, o.mr * .8, o.mr); s.rotation.set(-.25, 0, Math.PI); h.add(s); h.smile = s; const m = mesh(ball(), M.mouth, p); m.scale.set(o.mr * .85, o.mr * 1.05, o.mr * .4); m.rotation.x = -.15; m.position.y -= o.mr * .35; m.visible = false; m.castShadow = false; h.add(m); h.open = m; }
}
const blush = (P, dir, r, col = '#ff8f86', a = .75, c = [0, 0, 0]) => { const p = surf(P, c, dir); return (x, y, z, C) => { const d = Math.hypot(Math.abs(x) - p[0], (y - p[1]) * 1.25, z - p[2]); mixc(C, col, a * (1 - sm(r * .45, r, d))); }; };

// ── 共通の骨組み：root > squash > body, head, 手足
function rig(def) {
  const M = mats(), r = new Group(), q = new Group(); r.add(q); const e = { root: r, q, name: def.name, parts: {}, h: def.h, def, sing: 0, joyT: 0, blink: 2 + Math.random() * 3 };
  const body = mesh(clay(def.body, def.cell || .05, def.bodyPaint), def.mat || M.fur); q.add(body); e.body = body;
  const hd = new Group(); hd.position.set(...def.headAt); const hg = clay(def.head, def.hcell || .045, def.headPaint); hd.add(mesh(hg, def.hmat || def.mat || M.fur)); face(hd, def.head, def.face); q.add(hd); e.head = hd; e.headY = def.headAt[1]; e.headZ = def.headAt[2];
  const limb = (n, at, prims, both = 1, mt) => { e.parts[n] = []; for (const s of both ? [-1, 1] : [1]) { const P = prims.map(p => { const o = { ...p }; for (const k of ['c', 'a', 'b']) if (o[k]) o[k] = [o[k][0] * s, o[k][1], o[k][2]]; if (o.rz) o.rz *= s; if (o.ry) o.ry *= s; return o; }); const g = piv(q, [at[0] * s, at[1], at[2]], clay(P, def.lcell || .04), mt || def.mat || M.fur); g.userData.s = s; g.userData.y = at[1]; e.parts[n].push(g); } return e.parts[n]; };
  def.limbs(limb, e, M, hd); r.traverse(o => { if (o.isMesh) o.frustumCulled = true; }); return e;
}

export const BUILD = {
  /*@意味 ことり*/ bird() { // ことり：青いまるい小鳥
    const B = '#4f9fe0', W = '#fff1da', body = [ell([0, .36, 0], [.31, .33, .33], B), ell([0, .3, .1], [.24, .26, .26], W, .06, { ck: 3 }), ell([0, .42, -.34], [.09, .05, .2], '#2f74bb', .1, { rx: .5 })];
    const head = [ell([0, 0, 0], [.27, .25, .26], B), ell([0, -.07, .1], [.19, .15, .18], W, .05, { ck: 3 }), cap([0, .22, -.02], [0, .36, -.1], .05, .015, '#2f74bb', .06)];
    return rig({ name: 'bird', h: 1, body, head, headAt: [0, .74, .06], headPaint: blush(head, [.62, -.3, .75], .09), face: { eye: [.5, .12, .85], er: .048 }, limbs(L, e, M, h) {
      L('wing', [.27, .44, 0], [ell([.06, -.1, -.03], [.06, .19, .13], '#2f74bb', .05, { rz: .25 })]); L('leg', [.1, .08, .04], [cap([0, 0, 0], [0, -.06, .02], .022, .022, '#f3a02c'), ell([0, -.07, .06], [.055, .02, .08], '#f3a02c')]);
      beak(e, h, [0, -.02, .25], .075, .13); } });
  },
  /*@意味 きつつき*/ wood() { // キツツキ
    const D = '#2d3f55', W = '#fff3df', R = '#e8432f', body = [ell([0, .42, 0], [.27, .38, .27], D), ell([0, .36, .1], [.2, .3, .2], W, .05, { ck: 3 }), cap([0, .2, -.2], [0, -.02, -.34], .08, .03, D, .1)];
    const head = [ell([0, 0, 0], [.23, .23, .24], D), ell([.13, -.05, .1], [.11, .1, .12], W, .05, { ck: 3 }), ell([-.13, -.05, .1], [.11, .1, .12], W, .05, { ck: 3 }), cap([0, .15, .06], [0, .34, -.1], .1, .02, R, .06, { ck: 3 }), cap([0, .2, -.06], [0, .26, -.26], .08, .02, R, .06, { ck: 3 })];
    return rig({ name: 'wood', h: 1.05, body, head, headAt: [0, .92, .05], headPaint: blush(head, [.8, -.42, .62], .07), face: { eye: [.52, .1, .85], er: .045 }, bodyPaint: (x, y, z, C) => { }, limbs(L, e, M, h) {
      L('wing', [.23, .56, 0], [ell([.05, -.14, -.04], [.05, .23, .13], D, .04, { rz: .18 }), ell([.09, -.12, -.02], [.025, .05, .08], W, .02, { ck: 4 }), ell([.075, -.22, -.03], [.025, .035, .07], W, .02, { ck: 4 })]); L('leg', [.09, .1, .05], [cap([0, 0, 0], [0, -.07, .02], .024, .024, '#c98a4a'), ell([0, -.08, .06], [.05, .02, .08], '#c98a4a')]);
      beak(e, h, [0, -.01, .22], .055, .27, '#e9b64c'); } });
  },
  /*@意味 ふくろう*/ owl() { // フクロウ
    const B = '#9a7bb8', W = '#fbeede', D = '#7a5a9c', body = [ell([0, .42, 0], [.36, .42, .33], B), ell([0, .36, .1], [.27, .33, .27], W, .06, { ck: 3 })];
    const head = [ell([0, 0, 0], [.35, .29, .29], B), ell([.13, -.01, .13], [.17, .17, .15], W, .05, { ck: 4 }), ell([-.13, -.01, .13], [.17, .17, .15], W, .05, { ck: 4 }), cap([.2, .18, .02], [.31, .4, -.02], .09, .015, D, .06, { ck: 2 }), cap([-.2, .18, .02], [-.31, .4, -.02], .09, .015, D, .06, { ck: 2 })];
    return rig({ name: 'owl', h: 1.15, body, head, headAt: [0, .93, .04], headPaint: blush(head, [.72, -.38, .72], .08), bodyPaint: (x, y, z, C) => { if (z > .12) { const s = Math.sin(y * 34) * Math.cos(x * 26 + (Math.floor(y * 5.4) % 2) * 1.57); mixc(C, '#d9b9d8', sm(.25, .7, s) * .7 * sm(.12, .2, z)); } }, face: { eye: [.47, .02, .9], er: .075 }, limbs(L, e, M, h) {
      L('wing', [.33, .58, 0], [ell([.04, -.18, -.02], [.06, .28, .16], D, .04, { rz: .14 })]); L('leg', [.12, .06, .12], [ell([0, -.03, .05], [.07, .035, .1], '#f3a02c')]); beak(e, h, [0, -.07, .27], .05, .08, '#f3a02c', .5); } });
  },
  /*@意味 かえる*/ frog() { // カエル
    const B = '#6cc24a', W = '#f4f7c9', body = [ell([0, .32, 0], [.36, .33, .31], B), ell([0, .27, .1], [.28, .27, .24], W, .05, { ck: 3 })];
    const head = [ell([0, 0, 0], [.4, .27, .31], B), ell([0, -.12, .07], [.33, .14, .25], W, .04, { ck: 4 }), ell([.21, .22, .06], [.125, .13, .12], B, .07), ell([-.21, .22, .06], [.125, .13, .12], B, .07)];
    const e = rig({ name: 'frog', h: .95, mat: mats().skin, body, head, headAt: [0, .7, .05], headPaint: blush(head, [.85, -.22, .6], .09, '#ff9d7a', .7), face: { eye: [.21, .235, .19], er: .078, mouth: [0, -.22, 1], mr: .11 }, limbs(L, e, M) {
      L('arm', [.3, .42, .08], [cap([0, 0, 0], [.1, -.22, .06], .065, .05, B), ell([.11, -.26, .09], [.07, .045, .075], '#8fd66b', .04)]); L('leg', [.24, .14, .04], [ell([.08, .02, -.02], [.16, .15, .2], B), ell([.13, -.1, .16], [.12, .045, .17], '#8fd66b', .05)]);
      const t = mesh(ball(), lam({ vc: false, color: '#fbf6cf', key: 'plain', fuzz: .1 }), [0, .5, .22]); t.scale.setScalar(.01); e.q.add(t); e.throat = t; } });
    e.head.eyes.forEach((y, i) => { y.position.set(i ? .215 : -.215, .235, .165); y.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), new Vector3(i ? .22 : -.22, .06, 1).normalize()); e.head.joy[i].position.copy(y.position).add(new Vector3(0, 0, .03)); e.head.joy[i].quaternion.copy(y.quaternion); }); return e;
  },
  /*@意味 りす*/ acorn() { // リス
    const B = '#d9793a', W = '#ffeccf', D = '#b85a26', body = [ell([0, .35, 0], [.25, .34, .24], B), ell([0, .33, .1], [.18, .27, .18], W, .05, { ck: 3 })];
    const head = [ell([0, 0, 0], [.29, .25, .26], B), ell([.12, -.09, .1], [.15, .12, .15], W, .05, { ck: 3 }), ell([-.12, -.09, .1], [.15, .12, .15], W, .05, { ck: 3 }), cap([.17, .16, -.02], [.23, .36, -.03], .085, .03, D, .05, { ck: 2 }), cap([-.17, .16, -.02], [-.23, .36, -.03], .085, .03, D, .05, { ck: 2 })];
    return rig({ name: 'acorn', h: 1, body, head, headAt: [0, .84, .05], headPaint: blush(head, [.8, -.35, .62], .085), face: { eye: [.52, .06, .85], er: .058, nose: [0, -.12, 1], nr: .035, mouth: [0, -.36, 1], mr: .045 }, limbs(L, e, M) {
      L('arm', [.2, .52, .08], [cap([0, 0, 0], [.05, -.17, .1], .06, .05, B)]); L('leg', [.14, .1, .06], [ell([.02, .02, 0], [.11, .12, .15], B), ell([.02, -.07, .1], [.075, .035, .12], D, .05)]);
      const st = ['#c4652c', '#e58c48']; const T = [cap([0, 0, 0], [0, .1, -.26], .08, .15, D, .1), cap([0, .1, -.26], [0, .52, -.36], .15, .23, B, .12), ell([0, .82, -.27], [.19, .23, .22], B, .16), ell([0, .92, -.08], [.12, .12, .13], '#f0a765', .14)];
      e.tail = piv(e.q, [0, .16, -.14], clay(T, .05, (x, y, z, C) => mixc(C, '#f3b67c', sm(.05, .16, Math.abs(x)) * 0 + sm(.7, 1, y) * .3)), M.fur); } });
  },
  /*@意味 はりねずみ*/ leaf() { // ハリネズミ
    const W = '#ffe9cc', S = '#8a6148', body = [ell([0, .31, 0], [.31, .32, .31], W), ell([0, .37, -.1], [.33, .35, .3], S, .04, { ck: 5 })];
    const head = [ell([0, 0, 0], [.27, .235, .25], W), cap([0, -.05, .16], [0, -.045, .33], .115, .05, W, .08), ell([0, .07, -.09], [.3, .27, .25], S, .03, { ck: 5 }), ell([.2, .14, .06], [.07, .075, .045], '#c89878', .03), ell([-.2, .14, .06], [.07, .075, .045], '#c89878', .03)];
    return rig({ name: 'leaf', h: .85, body, head, headAt: [0, .67, .08], headPaint: blush(head, [.68, -.28, .75], .08), face: { eye: [.42, .04, .9], er: .052, nose: [0, -.11, 1], nr: .04, mouth: [0, -.5, 1], mr: .045 }, limbs(L, e, M, h) {
      L('arm', [.24, .4, .13], [cap([0, 0, 0], [.04, -.12, .1], .055, .05, W)]); L('leg', [.14, .07, .1], [ell([0, -.02, .05], [.08, .055, .12], '#e8c39c')]);
      const cone = geo('spine', () => { const c = new ConeGeometry(.045, .24, 5, 1); c.translate(0, .1, 0); return colored(c, (x, y) => y > .1 ? '#e9cda4' : '#6d4a38'); });
      const add = (par, c, r, n, ok) => { const im = new InstancedMesh(cone, lam({ key: 'spine', fuzz: .1 }), n), m = new Matrix4(), q = new Quaternion(); let k = 0; for (let i = 0; i < n * 3 && k < n; i++) { const y = 1 - (i + .5) / (n * 1.5) * 2, a = i * 2.39996, s = Math.sqrt(Math.max(0, 1 - y * y)), d = new Vector3(Math.cos(a) * s, y, Math.sin(a) * s); if (!ok(d)) continue; q.setFromUnitVectors(new Vector3(0, 1, 0), d.clone().add(new Vector3(0, .1, -.35)).normalize()); const z = .8 + ((i * 7) % 5) * .09; m.compose(new Vector3(c[0] + d.x * r[0], c[1] + d.y * r[1], c[2] + d.z * r[2]), q, new Vector3(z, z, z)); im.setMatrixAt(k++, m); } im.count = k; im.castShadow = true; im.receiveShadow = true; par.add(im); };
      add(e.q, [0, .37, -.1], [.3, .32, .27], 90, d => d.z < .25 && d.y > -.6); add(h, [0, .07, -.09], [.27, .24, .22], 70, d => d.z < .42 && d.y > -.3); } });
  },
  /*@意味 かわうそ*/ drop() { // カワウソ
    const B = '#8a6550', W = '#f6dfc2', body = [ell([0, .4, 0], [.26, .42, .24], B), ell([0, .38, .1], [.18, .35, .17], W, .06, { ck: 3 })];
    const head = [ell([0, 0, 0], [.29, .23, .25], B), ell([.08, -.08, .15], [.12, .095, .13], W, .05, { ck: 3 }), ell([-.08, -.08, .15], [.12, .095, .13], W, .05, { ck: 3 }), ell([.23, .13, -.02], [.07, .07, .045], '#76523f', .03), ell([-.23, .13, -.02], [.07, .07, .045], '#76523f', .03)];
    return rig({ name: 'drop', h: 1.1, body, head, headAt: [0, .97, .05], headPaint: blush(head, [.78, -.25, .66], .08), face: { eye: [.5, .16, .86], er: .05, nose: [0, .02, 1], nr: .055, mouth: [0, -.42, 1], mr: .05 }, limbs(L, e, M, h) {
      L('arm', [.2, .62, .07], [cap([0, 0, 0], [.07, -.24, .08], .065, .055, B)]); L('leg', [.13, .08, .05], [ell([.02, 0, .02], [.1, .1, .12], B), ell([.03, -.05, .12], [.085, .03, .12], '#76523f', .05)]);
      e.tail = piv(e.q, [0, .14, -.16], clay([cap([0, 0, 0], [0, -.05, -.32], .12, .07, B), cap([0, -.05, -.32], [0, .06, -.56], .07, .03, '#76523f')], .045), M.fur);
      const wk = geo('wk', () => new CylinderGeometry(.005, .003, .2, 4)); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const w = mesh(wk, M.white, [s * .25, -.09 + i * .025 - .02, .2]); w.rotation.set(0, s * .5, 1.57 + s * (i - 1) * .16); w.castShadow = false; h.add(w); } } });
  },
  /*@意味 うさぎ*/ bell() { // うさぎ
    const B = '#fff0e6', P = '#ffb3b8', body = [ell([0, .36, 0], [.27, .35, .26], B), ell([0, .23, -.26], [.12, .12, .12], '#ffffff', .05)];
    const head = [ell([0, 0, 0], [.3, .265, .27], B), ell([.09, -.09, .15], [.12, .09, .12], '#ffffff', .06), ell([-.09, -.09, .15], [.12, .09, .12], '#ffffff', .06)];
    return rig({ name: 'bell', h: 1.05, body, head, headAt: [0, .87, .04], headPaint: blush(head, [.76, -.28, .7], .095, '#ff9aa0', .85), bodyPaint: (x, y, z, C) => mixc(C, '#ffe0d6', sm(.35, .05, y) * .5), face: { eye: [.52, .06, .86], er: .062, nose: [0, -.1, 1], nr: .034, mouth: [0, -.36, 1], mr: .045 }, limbs(L, e, M, h) {
      L('arm', [.21, .54, .09], [cap([0, 0, 0], [.05, -.18, .1], .065, .058, B)]); L('leg', [.14, .1, .07], [ell([.02, .02, -.02], [.12, .12, .15], B), ell([.02, -.06, .13], [.08, .045, .16], B, .05)]);
      e.ears = [-1, 1].map(s => { const E = [cap([0, 0, 0], [.06 * s, .5, -.03], .085, .075, B), cap([.005 * s, .06, .07], [.06 * s, .46, .035], .045, .042, P, .02, { ck: 5 })]; const g = piv(h, [.12 * s, .2, -.02], clay(E, .038), M.fur); g.userData.s = s; return g; }); } });
  },
  /*@意味 くま*/ bear() { // くま
    const B = '#a8683c', W = '#f7ddb4', D = '#8a5230', body = [ell([0, .95, 0], [.92, .95, .82], B, .1), ell([0, .86, .3], [.68, .74, .58], W, .1, { ck: 4 })];
    const head = [ell([0, 0, 0], [.72, .62, .6], B), ell([.52, .48, -.02], [.23, .23, .14], B, .08), ell([-.52, .48, -.02], [.23, .23, .14], B, .08), ell([.52, .48, .1], [.14, .14, .07], '#e7a877', .02, { ck: 5 }), ell([-.52, .48, .1], [.14, .14, .07], '#e7a877', .02, { ck: 5 }), ell([0, -.14, .5], [.32, .24, .24], W, .08, { ck: 4 })];
    return rig({ name: 'bear', h: 2.7, cell: .11, hcell: .09, lcell: .085, body, head, headAt: [0, 2.12, .16], headPaint: blush(head, [.78, -.2, .66], .2, '#ff9a72', .6), face: { eye: [.42, .14, .9], er: .075, nose: [0, -.02, 1], nr: .1, mouth: [0, -.36, 1], mr: .1 }, limbs(L, e, M, h) {
      L('arm', [.78, 1.42, .12], [cap([0, 0, 0], [.22, -.56, .2], .25, .21, B, .1), ell([.24, -.64, .24], [.23, .2, .22], D, .08)]); L('leg', [.5, .28, .42], [cap([0, 0, -.1], [.12, -.04, .42], .27, .25, B, .1), ell([.13, .02, .62], [.24, .27, .13], D, .08), ell([.13, .02, .73], [.13, .14, .05], '#e7a877', .03, { ck: 5 })]);
      const bub = mesh(geo('bub', () => new SphereGeometry(1, 24, 18)), raw({ transparent: true, v: 'varying vec3 n,v; void main(){ vec4 w=modelMatrix*vec4(position,1.); n=normalize(mat3(modelMatrix)*normal); v=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }', f: 'varying vec3 n,v; void main(){ float f=pow(1.-abs(dot(n,v)),2.); float h=smoothstep(.93,.97,dot(normalize(n),normalize(v+vec3(-.5,.8,0.)))); vec3 c=mix(vec3(.7,.93,1.),vec3(1.,.82,.95),n.y*.5+.5); gl_FragColor=vec4(c+h,clamp(.16+f*.75+h,0.,1.));\n#include <colorspace_fragment>\n}' }), [.2, -.2, .72]); bub.castShadow = bub.receiveShadow = false; bub.scale.setScalar(.001); h.add(bub); e.bubble = bub; } });
  },
  /*@意味 女の子*/ girl() { // 女の子：きのこ帽子の、ちいさな指揮者
    const S = '#ffd9bd', H = '#6b3f2a', Y = '#fff0d8', R = '#e5482f', body = [cap([0, .62, 0], [0, .3, 0], .13, .27, '#f6b93b', .08), ell([0, .24, 0], [.3, .06, .29], '#fff0d8', .05, { ck: 5 }), cap([0, .66, 0], [0, .62, 0], .15, .17, '#fff0d8', .05, { ck: 5 })];
    const head = [ell([0, 0, 0], [.285, .265, .265], S), ell([0, .06, -.07], [.315, .28, .27], H, .03, { ck: 6 }), ell([0, .2, .1], [.27, .1, .2], H, .04, { ck: 6 }), ell([.255, -.05, .06], [.055, .17, .1], H, .04, { ck: 6 }), ell([-.255, -.05, .06], [.055, .17, .1], H, .04, { ck: 6 }), ell([0, -.055, .262], [.022, .018, .02], '#ffc7a8', .03)];
    return rig({ name: 'girl', h: 1.35, mat: mats().skin, body, head, cell: .032, hcell: .028, lcell: .03, headAt: [0, .94, .02], headPaint: blush(head, [.62, -.3, .75], .085, '#ff8d86', .8), face: { eye: [.4, -.05, .92], er: .047, mouth: [0, -.42, 1], mr: .045 }, limbs(L, e, M, h) {
      L('arm', [.15, .62, .02], [cap([0, 0, 0], [.13, -.17, .05], .06, .07, '#f6b93b'), ell([.145, -.2, .06], [.05, .05, .05], S, .02, { ck: 5 })]); L('leg', [.1, .26, 0], [cap([0, 0, 0], [0, -.12, 0], .055, .05, S), cap([0, -.13, 0], [0, -.19, .005], .075, .075, '#d8432f', .03, { ck: 6 }), ell([0, -.22, .05], [.08, .05, .12], '#d8432f', .05)]);
      const cp = [ell([0, .1, 0], [.44, .27, .43], R, .05), ell([0, -.06, 0], [.40, .13, .39], Y, .05, { ck: 5 })], dots = [[0, 1, .15, .1], [.7, .62, .5, .085], [-.72, .6, .42, .09], [.05, .55, .95, .075], [-.35, .75, -.6, .09], [.55, .7, -.55, .08], [-.95, .32, -.1, .06], [.98, .3, .05, .065]].map(([x, y, z, r]) => [surf(cp, [0, .1, 0], [x, y, z]), r]);
      const paint = (g, f) => tint(g, (x, y, z) => { const c = rgb(f).slice(), k = .72 + .28 * sm(-.12, .16, y); return c.map(v => v * k); }), sp = (r, u, v) => new SphereGeometry(1, u, v).scale(...r), Q = new Quaternion(), Z = new Vector3(0, 0, 1);
      const hat = piv(h, [0, .25, -.03], merge([paint(sp([.44, .27, .43], 40, 26).translate(0, .1, 0), R), paint(sp([.405, .125, .395], 36, 14).translate(0, -.055, 0), Y), ...dots.map(([p, r]) => { const n = new Vector3(p[0] / .1936, (p[1] - .1) / .0729, p[2] / .1849).normalize(); return paint(sp([r * 1.02, r * .92, r * .26], 18, 10).applyQuaternion(Q.setFromUnitVectors(Z, n)).translate(p[0], p[1], p[2]), '#fff6e6'); })]), M.skin); hat.rotation.x = -.13; e.hat = hat;
      for (const s of [-1, 1]) { const b = piv(h, [.25 * s, -.16, -.02], clay([ell([.03 * s, -.03, 0], [.065, .075, .065], H, .02), ell([.045 * s, -.13, .005], [.06, .07, .06], H, .02), ell([.055 * s, -.21, .01], [.035, .035, .035], '#e5482f', .01, { ck: 6 }), ell([.06 * s, -.27, .01], [.045, .05, .045], H, .02)], .03), M.skin); b.userData.s = s; (e.braids = e.braids || []).push(b); }
      const w = new Group(); w.position.set(.15, -.2, .08); const st = mesh(geo('stick', () => new CylinderGeometry(.012, .02, .42, 6).translate(0, .21, 0)), lam({ vc: false, color: '#8a5a34', key: 'plain', fuzz: .1 })); w.add(st); const tip = mesh(ball(), lam({ vc: false, color: '#ffe48a', key: 'tip', post: 'outgoingLight=mix(outgoingLight,vec3(1.,.86,.42),.65);' }), [0, .45, 0]); tip.scale.setScalar(.045); w.add(tip); w.rotation.set(1.1, 0, -.35); e.parts.arm[1].add(w); e.wand = w; e.tip = tip; } });
  },
};
function colored(g, f) { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.set(rgb(f(p.getX(i), p.getY(i), p.getZ(i))), i * 3); g.setAttribute('color', new BufferAttribute(c, 3)); return g; }
function beak(e, h, at, r, len, col = '#f3a02c', down = 0) { const g = geo('bk' + r + len, () => { const c = new ConeGeometry(r, len, 10); c.rotateX(Math.PI / 2); c.translate(0, 0, len / 2); c.scale(1, .62, 1); return c; }), m = lam({ vc: false, color: col, key: 'plain', fuzz: .1 }); const b = new Group(); b.position.set(...at); b.rotation.x = down; const u = mesh(g, m), l = mesh(g, m); l.scale.set(.86, .7, .8); u.position.y = r * .12; l.position.y = -r * .2; b.add(u, l); h.add(b); e.beak = [u, l, b]; }
