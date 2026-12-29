// 丘の動物たち。形はすべて距離場（SDF）から起こす。
import * as THREE from 'three';
import { baked } from './store.js';
import { E, C, R, front, skin, grad, field, Parts } from './sdf.js';
import { lch, rng, sat, smooth, PI, TAU } from './util.js';

export const B = { root: 0, body: 1, head: 2, armL: 3, armR: 4, legL: 5, legR: 6, earL: 7, earR: 8, tail: 9, tail2: 10, eyes: 11 };
const PARENT = [-1, 0, 1, 1, 1, 0, 0, 2, 2, 1, 9, 2];
const both = f => [f(1), f(-1)];
const INK = lch(.2, .03, 40), WHITE = lch(.97, .012, 90), BLUSH = lch(.74, .14, 15), CREAM = lch(.93, .035, 80);

// ---- 共通の体。二本足で立つぬいぐるみ体型 ----
function bodyPlan(o) {
  const { fur, belly = null, sock = fur, hand = fur, br = [.205, .235, .185], by = .325, hr = [.285, .25, .255], hy = .755, arm = .062, leg = .078, legX = .115, armLen = 1, neck = 0 } = o;
  const p = [
    E([0, by, 0], br, fur, B.body, { ws: .035 }),
    E([0, by - .07, .015], [br[0] * 1.08, br[1] * .78, br[2] * 1.08], fur, B.body, { k: .1, ws: .035 }),
  ];
  if (neck) p.push(C([0, by + .1, 0], [0, hy - .1, .02], .13, .12, fur, B.body, { k: .1 }));
  p.push(E([0, hy, .02], hr, fur, B.head, { k: .05, ws: .02 }));
  for (const s of [1, -1]) {
    const L = s > 0;
    p.push(C([s * legX, .17, .01], [s * (legX + .012), .06, .03], leg, leg * .92, sock, L ? B.legL : B.legR, { k: .05, kc: .03 }));
    p.push(E([s * (legX + .014), .052, .065], [leg * .98, .054, leg * 1.42], sock, L ? B.legL : B.legR, { k: .03 }));
    const ax = br[0] * .84, ay = by + .115;
    p.push(C([s * ax, ay, .02], [s * (ax + .125 * armLen), ay - .145 * armLen, .075], arm, arm * .98, hand === fur ? fur : fur, L ? B.armL : B.armR, { k: .035 }));
    p.push(E([s * (ax + .13 * armLen), ay - .152 * armLen, .08], [arm * 1.1, arm * 1.15, arm * 1.12], hand, L ? B.armL : B.armR, { k: .03, kc: .03 }));
  }
  const paints = [];
  if (belly) paints.push({ col: belly, f: (x, y, z) => z < 0 ? 0 : smooth(1.12, .86, Math.hypot(x / (br[0] * .72), (y - by + .02) / (br[1] * .86))) });
  const piv = { body: [0, .2, 0], head: [0, hy - hr[1] * .8, 0], armL: [br[0] * .84, by + .115, .02], armR: [-br[0] * .84, by + .115, .02], legL: [legX, .19, 0], legR: [-legX, .19, 0] };
  return { p, paints, piv, br, by, hr, hy, extra: [], plan: o };
}

const blushPaint = (x0, y0, r, col = BLUSH, a = .75) => ({ col, f: (x, y, z) => z < 0 ? 0 : a * smooth(1, .35, Math.hypot((Math.abs(x) - x0) / r, (y - y0) / (r * .72))) });

function face(m, P, { ex = .118, ey, er = [.036, .046, .02], nose = null, mouth = null, brow = null, lash = false, ring = null }) {
  const pr = m.p;
  for (const s of [1, -1]) {
    const f = front(pr, s * ex, ey), n = f.n, on = (dx, dy, dz) => [f.p[0] + dx + n[0] * dz, f.p[1] + dy + n[1] * dz, f.p[2] + n[2] * dz - dx * n[0] / Math.max(.4, n[2]) - dy * n[1] / Math.max(.4, n[2])];
    if (ring) P.ball(on(0, 0, -.004), [er[0] * 1.5, er[1] * 1.4, .012], ring, B.head, { n });
    P.ball(on(0, 0, .001), er, INK, B.eyes, { n, gloss: 1, seg: 20 });
    P.ball(on(-er[0] * .32, er[1] * .4, er[2] * .92), [er[0] * .36, er[0] * .4, er[2] * .3], [1.5, 1.5, 1.45], B.eyes, { n, gloss: .5, seg: 10 });
    P.ball(on(er[0] * .36, -er[1] * .42, er[2] * .88), [er[0] * .17, er[0] * .17, er[2] * .25], [1.1, 1.1, 1.15], B.eyes, { n, gloss: .5, seg: 8 });
    if (brow) { const g = front(pr, s * (ex - .004), ey + er[1] + .042); P.ball(g.p, [.026, .012, .01], brow, B.head, { n: g.n, roll: s * -.25 }); }
    if (lash) for (const a of [.0, .5]) { const g = front(pr, s * (ex + er[0] * (.9 + a * .5)), ey + er[1] * (.75 - a * .9)); P.ball(g.p, [.02, .006, .006], INK, B.eyes, { n: g.n, roll: s * (.7 - a * .8) }); }
  }
  if (nose) {
    const f = front(pr, 0, nose.y);
    P.ball([0, nose.y, f.p[2] + .006], nose.r, nose.col, B.head, { n: [0, .15, 1], gloss: .85, seg: 14 });
    P.ball([-nose.r[0] * .3, nose.y + nose.r[1] * .5, f.p[2] + .006 + nose.r[2] * .85], [nose.r[0] * .28, nose.r[1] * .2, .004], [1.1, 1.1, 1.1], B.head, { gloss: .5, seg: 8 });
  }
  if (mouth) { // ω の口
    const { y, w = .045, d = .024 } = mouth;
    for (const s of [1, -1]) {
      const pts = [];
      for (let i = 0; i <= 7; i++) { const t = i / 7, x = s * t * w, yy = y - Math.sin(t * PI * .86) * d; const f = front(pr, x, yy); pts.push([f.p[0] + f.n[0] * .002, f.p[1] + f.n[1] * .002, f.p[2] + f.n[2] * .002]); }
      P.tube(pts, .0058, INK, B.head, { seg: 6 });
    }
  }
}
// マフラー
function scarf(m, col, col2, y, r0 = .165, side = 1) {
  const st = { kc: .008, fuzz: .25 };
  m.p.push(R([0, y, .008], r0, .05, col, B.body, { ...st, sy: .82, k: .012 }));
  m.p.push(E([side * .09, y - .03, r0 + .012], [.045, .042, .034], col, B.body, { ...st, k: .015 }));
  m.p.push(C([side * .095, y - .05, r0 + .02], [side * .125, y - .19, r0 + .035], .034, .04, col, B.body, { ...st, k: .015 }));
  m.paints.push({ any: 1, col: col2, f: (x, yy, z) => (Math.hypot(x - side * .125, yy - y + .19, z - r0 - .035) < .05 && yy < y - .165) ? 1 : 0 });
}
const sockPaint = (col, y) => ({ col, f: (x, yy) => smooth(y + .02, y - .02, yy) });

// ---- 動物 ----
const SPECIES = {
  rabbit(v) {
    const pal = [{ f: lch(.8, .055, 65), i: lch(.82, .085, 25) }, { f: lch(.95, .012, 70), i: lch(.85, .08, 10) }][v];
    const m = bodyPlan({ fur: pal.f, belly: CREAM, hr: [.275, .24, .245] });
    for (const s of [1, -1]) m.p.push(E([s * .105, 1.17, -.02], [.064, .235, .04], pal.f, s > 0 ? B.earL : B.earR, { rot: [-.08, 0, -s * .13], k: .05 }));
    m.p.push(E([0, .215, -.215], [.085, .08, .075], WHITE, B.tail, { k: .02 }));
    m.p.push(E([0, .7, .2], [.1, .07, .075], CREAM, B.head, { k: .05, kc: .06 }));
    m.paints.push({ col: pal.i, f: (x, y, z, n) => y > .98 ? sat(n[2] * 3 - 1.2) * smooth(1.05, .7, Math.hypot((Math.abs(x) - .105 - (y - 1.17) * .13) / .044, (y - 1.17) / .19)) : 0 }, blushPaint(.185, .69, .062));
    if (v === 0) scarf(m, lch(.62, .19, 25), CREAM, .535); else m.extra.push(P => earmuffs(P, m, lch(.72, .15, 355)));
    m.piv.earL = [.09, .96, 0]; m.piv.earR = [-.09, .96, 0]; m.piv.tail = [0, .21, -.17];
    m.extra.push(P => face(m, P, { ey: .755, nose: { y: .725, r: [.023, .016, .012], col: lch(.62, .15, 12) }, mouth: { y: .698 } }));
    return m;
  },
  hedgehog() {
    const f = lch(.9, .04, 75), q = lch(.45, .055, 50), tip = lch(.83, .045, 75);
    const m = bodyPlan({ fur: f, hr: [.265, .235, .24], br: [.215, .235, .195], hy: .73, sock: lch(.78, .07, 60), hand: lch(.78, .07, 60) });
    for (const s of [1, -1]) m.p.push(E([s * .185, .9, .06], [.055, .055, .03], lch(.66, .07, 50), s > 0 ? B.earL : B.earR, { k: .02 }));
    m.p.push(C([0, .7, .2], [0, .705, .285], .075, .032, f, B.head, { k: .06 }));
    m.p.push(E([0, .8, -.07], [.285, .24, .23], q, B.head, { k: .03, ws: .03, kc: .02 }), E([0, .35, -.08], [.23, .26, .2], q, B.body, { k: .03, ws: .03, kc: .02 }));
    m.paints.push(blushPaint(.17, .675, .055));
    m.piv.earL = [.185, .87, .05]; m.piv.earR = [-.185, .87, .05];
    m.extra.push(P => {
      const r = rng(5);
      for (let i = 0; i < 330; i++) {
        const y = 1 - (i + .5) / 330 * 2, a = i * 2.39996, s = Math.sqrt(1 - y * y), hd = i % 5 < 3;
        const n0 = [s * Math.cos(a), y, s * Math.sin(a)], c = hd ? [0, .8, -.07] : [0, .35, -.08], rr = hd ? [.28, .235, .225] : [.225, .255, .195];
        const p = [c[0] + n0[0] * rr[0], c[1] + n0[1] * rr[1], c[2] + n0[2] * rr[2]];
        if (p[2] > (hd ? -.02 + Math.max(0, p[1] - .8) * .55 : -.06) || field(m.p, ...p) < -.014) continue;
        let n = [n0[0] + (r() - .5) * .3, n0[1] + .05 + (r() - .5) * .3, n0[2] - .35]; const l = Math.hypot(...n); n = n.map(v => v / l);
        P.cone(p, n, .1 + r() * .03, .022, q, tip, hd ? B.head : B.body, 5);
      }
      face(m, P, { ey: .755, ex: .112, er: [.034, .043, .02], nose: { y: .715, r: [.029, .025, .02], col: INK }, mouth: { y: .652, w: .032, d: .016 } });
    });
    return m;
  },
  mouse() {
    const f = lch(.72, .03, 290), pk = lch(.82, .08, 15);
    const m = bodyPlan({ fur: f, belly: lch(.93, .015, 290), hr: [.255, .225, .235], hand: pk, sock: pk, br: [.19, .22, .175], hy: .735 });
    for (const s of [1, -1]) m.p.push(E([s * .235, .96, -.02], [.145, .145, .036], f, s > 0 ? B.earL : B.earR, { k: .03, rot: [0, s * .3, 0] }));
    m.p.push(C([0, .69, .19], [0, .695, .255], .07, .035, f, B.head, { k: .06 }));
    m.paints.push({ col: pk, f: (x, y, z, n) => y > .8 ? sat(n[2] * 3 - 1) * smooth(1.05, .85, Math.hypot(Math.abs(x) - .238, y - .96) / .108) : 0 }, blushPaint(.165, .67, .052));
    m.piv.earL = [.17, .87, 0]; m.piv.earR = [-.17, .87, 0]; m.piv.tail = [0, .15, -.16];
    scarf(m, lch(.7, .12, 165), CREAM, .51, .15);
    m.extra.push(P => {
      const t = []; for (let i = 0; i <= 14; i++) { const a = i / 14; t.push([Math.sin(a * 5) * .1 * a, .12 + a * a * .32, -.16 - a * .34]); }
      P.tube(t, a => .021 - a * .012, pk, B.tail, { seg: 7, fuzz: .2 });
      face(m, P, { ey: .752, ex: .11, nose: { y: .705, r: [.025, .02, .018], col: lch(.65, .16, 10) }, mouth: { y: .655, w: .032, d: .016 } });
      for (const s of [1, -1]) for (const a of [-.2, .08]) { const g = front(m.p, s * .12, .685); P.tube([g.p, [g.p[0] + s * .13, g.p[1] + a * .13, g.p[2] - .02]], .0035, lch(.5, .02, 290), B.head, { seg: 5 }); }
    });
    return m;
  },
  fox() {
    const f = lch(.66, .155, 50), w = lch(.96, .015, 80), d = lch(.33, .035, 40);
    const m = bodyPlan({ fur: f, belly: w, hr: [.275, .235, .24], sock: d, hand: d, hy: .77, br: [.19, .235, .175] });
    for (const s of [1, -1]) {
      m.p.push(C([s * .165, .95, -.01], [s * .225, 1.17, -.02], .088, .014, f, s > 0 ? B.earL : B.earR, { k: .04 }));
      m.p.push(E([s * .125, .7, .135], [.12, .085, .1], w, B.head, { k: .05, kc: .025 }));
    }
    m.p.push(C([0, .705, .19], [0, .72, .3], .075, .03, w, B.head, { k: .05, kc: .02 }));
    m.p.push(C([0, .17, -.16], [.06, .22, -.36], .055, .115, f, B.tail, { k: .05 }), C([.06, .22, -.36], [.2, .44, -.5], .12, .135, f, B.tail2, { k: .08 }), C([.2, .46, -.51], [.29, .67, -.52], .125, .02, w, B.tail2, { k: .05, kc: .03 }));
    m.paints.push({ col: d, f: (x, y, z, n) => y > 1.05 ? smooth(1.06, 1.1, y) : 0 }, { col: lch(.88, .05, 60), f: (x, y, z, n) => y > .92 && y < 1.09 ? sat(n[2] * 4 - 2) * smooth(.05, .03, Math.abs(Math.abs(x) - .165 - (y - .95) * .27)) : 0 }, blushPaint(.18, .69, .052));
    m.piv.earL = [.165, .95, 0]; m.piv.earR = [-.165, .95, 0]; m.piv.tail = [0, .17, -.15]; m.piv.tail2 = [.06, .22, -.36];
    scarf(m, lch(.58, .1, 155), w, .54, .15);
    m.extra.push(P => face(m, P, { ey: .785, ex: .12, er: [.034, .046, .02], nose: { y: .735, r: [.027, .021, .018], col: INK }, mouth: { y: .672, w: .034, d: .016 }, lash: true }));
    return m;
  },
  bear(v) {
    const f = [lch(.48, .065, 50), lch(.76, .085, 75)][v], c = [lch(.82, .055, 72), lch(.93, .035, 85)][v];
    const m = bodyPlan({ fur: f, belly: c, hr: [.285, .25, .25], br: [.25, .265, .22], arm: .075, leg: .092, legX: .13 });
    for (const s of [1, -1]) m.p.push(E([s * .2, .96, -.01], [.083, .083, .045], f, s > 0 ? B.earL : B.earR, { k: .03 }));
    m.p.push(E([0, .7, .215], [.115, .088, .085], c, B.head, { k: .04, kc: .025 }), E([0, .22, -.22], [.06, .055, .05], f, B.tail, { k: .02 }));
    m.paints.push({ col: c, f: (x, y, z, n) => y > .85 ? sat(n[2] * 4 - 2.4) * smooth(1, .7, Math.hypot(Math.abs(x) - .2, y - .96) / .05) : 0 }, blushPaint(.195, .69, .055));
    m.piv.earL = [.18, .91, 0]; m.piv.earR = [-.18, .91, 0]; m.piv.tail = [0, .22, -.19];
    if (v === 0) scarf(m, lch(.62, .18, 28), lch(.94, .03, 85), .53, .19, -1); else m.extra.push(P => cap(P, m, lch(.6, .13, 255), WHITE));
    m.extra.push(P => face(m, P, { ey: .775, ex: .118, er: [.034, .043, .02], nose: { y: .737, r: [.037, .027, .02], col: INK }, mouth: { y: .69, w: .042, d: .022 }, brow: v ? null : lch(.38, .05, 45) }));
    return m;
  },
};

function earmuffs(P, m, col) {
  const pts = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * PI; pts.push([Math.cos(a) * (m.hr[0] + .015), m.hy + .01 + Math.sin(a) * (m.hr[1] + .012), .02]); }
  P.tube(pts, .014, lch(.95, .02, 80), B.head, { gloss: .4, seg: 8 });
  for (const s of [1, -1]) P.ball([s * (m.hr[0] + .012), m.hy, .02], [.075, .075, .045], col, B.head, { n: [s, 0, 0], fuzz: 1.2, seg: 18 });
}
function cap(P, m, col, trim) {
  const y = m.hy + m.hr[1] * .55, r = m.hr[0] * .9, o = P.pos.length / 3, S = 28, H = 9;
  for (let j = 0; j <= H; j++) for (let i = 0; i <= S; i++) {
    const t = j / H, a = i / S * TAU, k = Math.cos(t * PI / 2), rr = r * Math.pow(k, .7) * (1 + .03 * Math.cos(a * 14) * k), n = [Math.cos(a) * k, Math.sin(t * PI / 2) + .1, Math.sin(a) * k], l = Math.hypot(...n);
    P.pos.push(Math.cos(a) * rr, y + Math.sin(t * PI / 2) * .24, .005 + Math.sin(a) * rr * .92); P.nor.push(n[0] / l, n[1] / l, n[2] / l); P.vert(col, B.head, 0, .3);
  }
  for (let j = 0; j < H; j++) for (let i = 0; i < S; i++) { const a = o + j * (S + 1) + i, b = a + S + 1; P.idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const pts = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU; pts.push([Math.cos(a) * r, y, .005 + Math.sin(a) * r * .92]); }
  P.tube(pts, .036, trim, B.head, { fuzz: .4, seg: 9 });
  P.ball([0, y + .27, .005], [.07, .065, .07], trim, B.head, { fuzz: 1.2, seg: 16 });
}
export function animalMaterial(shared) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0 });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aMat; varying vec2 vMat; varying vec3 vBind;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat=aMat; vBind=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vMat; varying vec3 vBind; uniform vec3 uRim; uniform float uGlowUp;
float ah(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float an(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(mix(ah(i),ah(i+vec3(1,0,0)),f.x),mix(ah(i+vec3(0,1,0)),ah(i+vec3(1,1,0)),f.x),f.y),mix(mix(ah(i+vec3(0,0,1)),ah(i+vec3(1,0,1)),f.x),mix(ah(i+vec3(0,1,1)),ah(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float furN = an(vBind*vec3(95.,42.,95.))*.6+an(vBind*vec3(210.,90.,210.))*.4;
diffuseColor.rgb *= mix(1., .8+.36*furN, sat1(vMat.y));`)
      .replace('void main() {', 'float sat1(float x){return clamp(x,0.,1.);}\nvoid main() {')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.12,vMat.x);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+(vec3(an(vBind*70.),an(vBind*70.+9.),an(vBind*70.+21.))-.5)*.34*sat1(vMat.y));')
      .replace('#include <opaque_fragment>', `
float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);
outgoingLight += diffuseColor.rgb*uGlowUp;
outgoingLight += (diffuseColor.rgb*.75+.12)*uRim*fr*sat1(vMat.y+.15)*(.55+.45*clamp(normal.y+.35,0.,1.));
#include <opaque_fragment>`);
  };
  return mat;
}

export function buildAnimal(r, cellK = 1) {
  const m = SPECIES[r.sp](r.v), cell = .0215 / Math.pow(r.size, .45) * cellK;
  const g = baked(`animal-${r.sp}-${r.v}-${r.size}`, () => {
  const s = skin(m.p, m.paints, cell), P = new Parts().addSkin(s);
  for (const f of m.extra) f(P); P.fix();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P.pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(P.nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(P.col, 3));
  g.setAttribute('aMat', new THREE.Float32BufferAttribute(P.mat, 2));
  g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(P.si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(P.sw, 4));
  g.setIndex(P.idx); return g; });
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .6, 0), 2);
  return { geo: g, piv: m.piv, top: m.hy + .25, tris: g.index.count / 3 };
}

export function rig(built, mat) {
  const names = Object.keys(B), bones = names.map(() => new THREE.Bone()), abs = [];
  names.forEach((n, i) => {
    const par = PARENT[i]; let a = built.piv[n] || (n === 'eyes' ? [0, built.eyeY || 0, 0] : par >= 0 ? abs[par] : [0, 0, 0]);
    abs[i] = a;
    if (par >= 0) { bones[par].add(bones[i]); bones[i].position.set(a[0] - abs[par][0], a[1] - abs[par][1], a[2] - abs[par][2]); }
    bones[i].name = n;
  });
  const mesh = new THREE.SkinnedMesh(built.geo, mat);
  mesh.add(bones[0]); mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones));
  mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true;
  const b = {}, rest = {};
  names.forEach((n, i) => { b[n] = bones[i]; rest[n] = bones[i].position.clone(); });
  return { mesh, b, rest };
}
