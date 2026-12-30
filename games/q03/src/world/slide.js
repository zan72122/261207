// 塔・階段・虹の滑り台。段階が上がるたびに、別の長さの滑り台がのびる。
import * as THREE from 'three';
import { STAGES, TROUGH, STEP, PLAT, hill, FINALE } from '../core/layout.js';
import { Track } from '../core/track.js';
import { v as V, smooth, clamp, rng } from '../core/m.js';
import { tint, HUES, U } from './tint.js';
import { Kit, attr, xf, col, inst } from './kit.js';
import { patch } from '../core/patch.js';
import { baked } from '../core/baked.js';
const C = h => new THREE.Color(h);
export function troughGeo(track, { lanes = HUES, thick = .075, s0 = 0, s1 = track.length, lip = '#fff6ee', gold = '#ffcf6a', soft = 0 } = {}) {
  const r = TROUGH.r, H = TROUGH.half, prof = [], p = (a, rr, c, na) => prof.push({ a, rr, c, na }); // 断面：内側7色 → ふち → 外側
  for (let i = 0; i < 7; i++) for (let k = 0; k <= 2; k++) { const a = -H + 2 * H * (i + k / 2) / 7, c = C(lanes[i]); p(a, r, c.clone().lerp(C('#ffffff'), .0 + soft + .07 * Math.cos((k / 2 - .5) * Math.PI)), 'in'); }
  const n = track.length / .19 | 0, pos = [], nor = [], cl = [], au = [], ce = [], idx = []; const inside = prof.length, LP = 8, OUT = 8, W = inside + LP * 2 + OUT; const lc = C(lip), gc = C(gold), wc = C('#ffe9f1'), wd = C('#f3c6dc');
  for (let j = 0; j <= n; j++) {
    const s = s0 + (s1 - s0) * j / n, f = track.at(s), c = V.mad(f.p, f.n, r), dir = a => V.add(V.mul(f.n, -Math.cos(a)), V.mul(f.b, Math.sin(a))), put = (q, N, k) => { pos.push(...q); nor.push(...N); cl.push(k.r, k.g, k.b); au.push(j / n); ce.push(...f.p); };
    for (const q of prof) { const d = dir(q.a); put(V.mad(c, d, r), V.mul(d, -1), q.c); }
    for (const sd of [-1, 1]) { const a = sd * H, d = dir(a), t = V.norm(V.add(V.mul(f.n, Math.sin(Math.abs(a))), V.mul(f.b, sd * Math.cos(a)))), o = V.mad(c, d, r + thick * .5), R = thick * .92; for (let k = 0; k < LP; k++) { const g = k / (LP - 1) * Math.PI * 1.5 - Math.PI * .25, N = V.norm(V.add(V.mul(d, -Math.cos(g)), V.mul(t, Math.sin(g)))); put(V.mad(o, N, R), N, k > 2 && k < 5 ? gc : lc); } }
    for (let k = 0; k < OUT; k++) { const a = H - 2 * H * k / (OUT - 1), d = dir(a); put(V.mad(c, d, r + thick), d, wc.clone().lerp(wd, smooth(.9, .1, Math.abs(a) / H))); }
  }
  const strip = (a, b, fl) => { for (let j = 0; j < n; j++) for (let i = a; i < b; i++) { const p0 = j * W + i, p1 = p0 + 1, p2 = p0 + W, p3 = p2 + 1; fl ? idx.push(p0, p2, p3, p0, p3, p1) : idx.push(p0, p1, p3, p0, p3, p2); } };
  for (let i = 0; i < 7; i++) strip(i * 3, i * 3 + 2, false); strip(inside, inside + LP - 1, false); strip(inside + LP, inside + LP * 2 - 1, true); strip(inside + LP * 2, W - 1, false);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.setAttribute('aU', new THREE.Float32BufferAttribute(au, 1)); g.setAttribute('aC', new THREE.Float32BufferAttribute(ce, 3)); g.setIndex(idx); return g;
}
// すべっている姫とカメラの間に来た樋を透かすための値（姫の位置・効き）
export const CUT = { uHero: { value: new THREE.Vector3() }, uCut: { value: 0 } };
export function slideMat(u, magic = 0) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, envMapIntensity: .5, side: THREE.DoubleSide });
  return patch(m, 'slide' + magic, { uniforms: { ...u, uTime: U.uTime, uNight: U.uNight, uHero: CUT.uHero, uCut: CUT.uCut }, vHead: 'attribute float aU; attribute vec3 aC; uniform float uGrow; varying float vU; varying vec3 vW3;', vMain: 'vU = aU; { float g = smoothstep(uGrow, uGrow-.05, aU); transformed = mix(aC, transformed, g*g*(1.+.35*(1.-g))); } vW3 = transformed;',
    fHead: 'varying float vU; varying vec3 vW3; uniform float uTime,uRide,uGrow,uNight,uCut; uniform vec3 uHero;', fEmis: `if (vU > uGrow) discard; if (uCut > .01) { vec3 ab = uHero-cameraPosition; float L = length(ab); vec3 dv = ab/L, w3 = vW3-cameraPosition; float k = dot(w3,dv), off = length(w3-dv*k)*L/max(k,.1); float hide = smoothstep(1.5,.85,off)*smoothstep(1.1,1.9,L-k)*step(.1,k)*smoothstep(.7,1.2,vW3.y-uHero.y)*uCut*1.02; if (fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))) < hide) discard; } { float w = exp(-sq2((vU-uRide)*26.)); float tr = smoothstep(uRide-.28,uRide,vU)*step(vU,uRide); float sh = pow(.5+.5*sin(vU*${magic ? '90.' : '46.'} - uTime*2.4),18.); totalEmissiveRadiance += diffuseColor.rgb*(w*.7 + tr*.30 + sh*${magic ? '.45' : '.10'} + uNight*${magic ? '.55' : '.22'}); }`,
    fEnd: 'float qf = pow(1.-saturate(dot(normal, normalize(vViewPosition))), 3.); outgoingLight += (diffuseColor.rgb*.5+vec3(.5))*qf*.26;' });
}
const BR = '#fff3ea', BR2 = '#f7d9d6', GOLD = '#ffcb5e', ROSE = '#ff8fb0', ROSE2 = '#ffd9e2';
function tower(st) {
  const k = new Kit(), x = PLAT.x, z = PLAT.z, h = st.h, R = 1.02, body = (X, Y) => col('#f3cfd3', '#fff4ec', smooth(-h / 2, h / 2, Y) * .75 + .2);
  k.lathe([[R + .3, 0], [R + .3, .14], [R + .16, .22], [R + .06, .3], [R, .5], [R * .93, h * .5], [R * .93, h - .75], [R * .98, h - .5], [R + .2, h - .24], [R + .22, h - .13], [R + .02, h - .13]], (X, Y) => col('#f1c9d0', '#fff4ec', smooth(0, h * .8, Y)), 7, [x, 0, z], 48);
  // ところどころ浮き出たれんが
  const RB = rng(41 + st.i);
  for (let i = 0; i < 15 + st.i * 9; i++) { const a = -1.5 + RB() * 3, y = .75 + Math.round((i + RB() * .7) / (15 + st.i * 9) * (h - 1.8) / .17) * .17, r = R * .945; if (Math.abs(Math.sin(a)) < .5 && y < 1.6) continue; k.box([.3, .15, .08], i % 3 ? '#ffe3dc' : '#f6cfd4', 7, [x + Math.sin(a) * r, y, z + Math.cos(a) * r], [0, a, 0], .03, 1); }
  for (const y of [.42, h - .62]) k.torus(R * (y > 1 ? 1.0 : 1.05), .045, GOLD, 7, [x, y, z]);
  // 扉と窓（手前側）
  const arch = (w, hh, d) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(-w, hh - w); s.absarc(0, hh - w, w, Math.PI, 0, true); s.lineTo(w, 0); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2, curveSegments: 14 }); };
  k.add(arch(.4, 1.12, .1), GOLD, 7, xf([x, .2, z + R - .04], [0, 0, 0])); k.add(arch(.32, 1.0, .12), '#d9738f', 7, xf([x, .2, z + R + .0], [0, 0, 0])); for (const o of [-.16, 0, .16]) k.box([.02, .86, .02], '#b9546f', 7, [x + o, .68, z + R + .15], [0, 0, 0], .008, 1); k.ball(.045, GOLD, 7, [x + .2, .66, z + R + .17]);
  for (let i = 0; i < 1 + st.i; i++) { const y = 1.95 + i * 1.75, a = i % 2 ? -.55 : .42, r = R * .93; k.add(arch(.24, .62, .08), GOLD, 7, xf([x + Math.sin(a) * r, y, z + Math.cos(a) * r - .03], [0, a, 0])); k.add(arch(.18, .52, .1), '#8fd8ff', 7, xf([x + Math.sin(a) * r, y + .04, z + Math.cos(a) * r - .01], [0, a, 0])); k.box([.36, .05, .16], BR, 7, [x + Math.sin(a) * (r + .06), y - .03, z + Math.cos(a) * (r + .06)], [0, a, 0], .02); for (let j = -1; j < 2; j++) k.ball(.06, ['#ff6f91', '#ffd35c', '#ff9ac0'][j + 1], 7, [x + Math.sin(a) * (r + .1) + Math.cos(a) * j * .1, y + .03, z + Math.cos(a) * (r + .1) - Math.sin(a) * j * .1], [1, .8, 1], 10); }
  // 踊り場
  k.add(new THREE.CylinderGeometry(R + .26, R + .22, .14, 48), (X, Y, Z) => col('#ffe0d4', '#fff6ee', .5 + .5 * Math.sin(X * 22)), 7, xf([x, h - .07, z])); k.torus(R + .25, .055, GOLD, 7, [x, h - .06, z]);
  const post = (a, r = R + .1, hh = .52) => { const X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r; k.cyl(.04, .034, hh, BR, 7, [X, h + hh / 2, Z], [0, 0, 0], 10); k.ball(.062, GOLD, 7, [X, h + hh + .03, Z], 1, 9); return [X, h + hh - .06, Z]; };
  for (const [a0, a1, n, hh] of [[Math.PI * .66, Math.PI * 1.36, 7, .62], [-.98, .98, 7, .34]]) { const L = []; for (let i = 0; i < n; i++) L.push(post(a0 + (a1 - a0) * i / (n - 1), R + .1, hh)); k.tube(L, .03, ROSE, 7, 24, 7); k.tube(L.map(p => [p[0], p[1] - hh * .42, p[2]]), .02, ROSE2, 7, 24, 5); }
  // 屋根：八つに波打つ、しま模様の天幕
  const ry = h + 2.15, seg = 64, rows = 11, P = [], K = [], I = []; for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg; i++) { const t = j / rows, a = i / seg * Math.PI * 2, sc = Math.abs(Math.cos(a * 4)), r = t < .82 ? 1.6 * Math.pow(t / .82, .78) * (1 - .05 * (1 - sc) * t) : 1.6 + (t - .82) * .25, y = t < .82 ? ry + 1.35 * Math.pow(1 - t / .82, 1.25) : ry - (t - .82) / .18 * (.17 + .1 * sc); P.push(x + Math.sin(a) * r, y, z + Math.cos(a) * r); const c = C(Math.floor((a / Math.PI * 4 + .5)) % 2 ? '#ff8fb0' : '#fff1ec'); if (t > .97) c.lerp(C(GOLD), .8); K.push(c.r, c.g, c.b); } for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + 1, c = a + seg + 1, d = c + 1; I.push(a, c, d, a, d, b); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); rg.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); rg.setIndex(I); rg.computeVertexNormals(); k.add(rg, null, 7);
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, X = x + Math.sin(a) * (R + .12), Z = z + Math.cos(a) * (R + .12); k.cyl(.042, .042, 2.2, BR, 7, [X, h + 1.1, Z], [0, 0, 0], 12); for (let j = 0; j < 7; j++) k.torus(.046, .012, ROSE, 7, [X, h + .25 + j * .29, Z], [Math.PI / 2 + .45, 0, 0], 12); }
  k.cyl(.03, .02, .5, GOLD, 7, [x, ry + 1.55, z], [0, 0, 0], 8); const s = baked('star'); k.add(s, null, 7, xf([x, ry + 1.95, z], [0, 0, 0], 2.3));
  // 小塔（段階ごとに増える）
  for (let i = 0; i < st.i; i++) { const sx = x + (i ? -.0 : .2), sz = z - 1.55 - i * .1, H = h * (i ? .86 : .62), r = .46, o = i ? -.95 : .75; k.lathe([[r + .1, 0], [r + .1, .2], [r, .3], [r * .92, H - .4], [r + .1, H - .2], [r + .1, H]], (X, Y) => col('#f1c9d0', '#fff4ec', smooth(0, H, Y)), 7, [sx + o, 0, sz], 28); k.lathe([[0, H + 1.1], [.16, H + .75], [r + .2, H + .02], [r + .22, H - .04], [0, H]].reverse(), (X, Y) => col('#b06ae0', '#ff9ac8', smooth(H, H + 1.1, Y)), 7, [sx + o, 0, sz], 28); k.ball(.07, GOLD, 7, [sx + o, H + 1.13, sz], 1, 10); k.torus(r + .1, .03, GOLD, 7, [sx + o, H - .1, sz]); k.add(arch(.13, .4, .06), '#8fd8ff', 7, xf([sx + o, H - 1.05, sz + r * .92], [0, 0, 0])); }
  return k;
}
function stairFrame(st, k) {
  const { bx, top, n, z } = st, a = Math.atan2(STEP.rise, STEP.run), L = Math.hypot(top - bx, st.h) + .1, cx = (bx + top) / 2, cy = st.h / 2, wood = '#fff1e8';
  for (const s of [-1, 1]) { k.box([L, .3, .1], wood, 7, [cx + .03, cy - .16, z + s * (STEP.width / 2 + .05)], [0, 0, a], .045); k.box([L, .05, .13], GOLD, 7, [cx + .0, cy + .0, z + s * (STEP.width / 2 + .05)], [0, 0, a], .02); }
  const rail = (s, hh) => { const P = []; for (let i = 0; i <= n; i += Math.max(3, Math.round(n / 6))) { const X = bx + i * STEP.run + .05, Y = i * STEP.rise + .05; k.cyl(.035, .03, hh, wood, 7, [X, Y + hh / 2, z + s * (STEP.width / 2 + .06)], [0, 0, 0], 10); k.ball(.055, GOLD, 7, [X, Y + hh + .03, z + s * (STEP.width / 2 + .06)], 1, 10); P.push([X, Y + hh - .07, z + s * (STEP.width / 2 + .06)]); } const Q = []; P.forEach((p, i) => { Q.push(p); if (P[i + 1]) { const m = V.lerp(p, P[i + 1], .5); m[1] -= .09; Q.push(m); } }); k.tube(Q, .024, ROSE, 7, n * 2, 6); }; rail(-1, .72); rail(1, .26);
  for (let i = 5; i < n - 1; i += 6) { const X = bx + i * STEP.run, H = i * STEP.rise - .3; for (const s of [-1, 1]) { const Z = z + s * STEP.width * .42; k.cyl(.085, .07, H, wood, 7, [X, H / 2, Z], [0, 0, 0], 14); k.cyl(.13, .1, .14, ROSE2, 7, [X, .07, Z], [0, 0, 0], 14); k.torus(.075, .02, GOLD, 7, [X, H - .06, Z], undefined, 16); } }
}
function supports(st, k) {
  const T = st.slide, near = (x, z, y, s) => { for (let i = 0; i < T.n; i += 4) { const p = T.p[i]; if (Math.abs(T.length * i / T.n - s) > 3 && p[1] < y - .5 && Math.hypot(p[0] - x, p[2] - z) < 1.25) return true; } return false; };
  for (let s = 2.2, i = 0; s < T.length - 1; s += 1.55, i++) { const f = T.at(s), y = f.p[1] - .1; if (y < .5) continue; if (near(f.p[0], f.p[2], y, s)) continue; const x = f.p[0] - f.n[0] * .1, z = f.p[2] - f.n[2] * .1, g = hill(x, z), H = y - g; if (Math.hypot(x - PLAT.x, z - PLAT.z) < 1.8) continue; k.cyl(.1, .085, H, '#fff3ea', 7, [x, g + H / 2, z], [0, 0, 0], 16); k.cyl(.2, .15, .16, ROSE2, 7, [x, g + .08, z], [0, 0, 0], 18); k.torus(.16, .03, GOLD, 7, [x, g + .17, z], undefined, 20); k.torus(.1, .028, GOLD, 7, [x, y - .14, z], undefined, 18); for (let j = 0; j < Math.floor(H / .42) - 1; j++) k.torus(.096, .017, HUES[(i + j) % 7], 7, [x, g + .42 + j * .42, z], [Math.PI / 2 + .5, 0, 0], 16); k.ball(.17, '#fff3ea', 7, [x, y - .02, z], [1, .5, 1], 14); s += 1.2; }
}
export class Slides {
  constructor(scene) {
    this.group = new THREE.Group(); scene.add(this.group); this.stage = -1; this.sets = STAGES.map(st => {
      const g = new THREE.Group(); g.visible = false; this.group.add(g); const u = { uGrow: { value: 1.06 }, uRide: { value: -1 } }, sm = slideMat(u), s = new THREE.Mesh(troughGeo(st.slide), sm); s.castShadow = s.receiveShadow = true; s.frustumCulled = false;
      const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: 2 }); patch(dm, 'sd', { uniforms: u, vHead: 'attribute float aU; attribute vec3 aC; uniform float uGrow;', vMain: 'transformed = mix(aC, transformed, smoothstep(uGrow, uGrow-.05, aU));' }); s.customDepthMaterial = dm;
      const k = tower(st); stairFrame(st, k); const body = new THREE.Mesh(k.geo(), tint({ roughness: .55 }, { nopop: 1, rim: .3 })); body.castShadow = body.receiveShadow = true; const k2 = new Kit(); supports(st, k2); const sup = new THREE.Mesh(k2.geo(), body.material); sup.castShadow = sup.receiveShadow = true;
      // 踏み段：1段ごとに虹の色。踏むと光る
      const sg = new Kit().box([STEP.run + .05, .12, STEP.width], '#ffffff', 7, [0, 0, 0], [0, 0, 0], .045, 3).geo(), list = []; for (let i = 1; i <= st.n; i++) list.push({ m: xf([st.bx + (i - .5) * STEP.run, i * STEP.rise - .06, st.z]), c: C(HUES[(i - 1) % 7]).lerp(C('#ffffff'), .5) }); const steps = inst(sg, tint({ roughness: .4 }, { nopop: 1 }), list); g.add(s, body, sup, steps);
      return { g, u, s, body, sup, steps, st, glow: new Float32Array(st.n), base: list.map(e => e.c) };
    });
    // 大団円の、空から降りる虹
    this.fin = { u: { uGrow: { value: 0 }, uRide: { value: -1 } } }; this.fin.mesh = new THREE.Mesh(troughGeo(FINALE, { soft: .03, lip: '#ffffff', gold: '#fff0b0' }), slideMat(this.fin.u, 1)); this.fin.mesh.visible = false; this.fin.mesh.castShadow = true; this.fin.mesh.receiveShadow = true; this.fin.mesh.frustumCulled = false; scene.add(this.fin.mesh);
  }
  show(i, animate) { this.stage = i; this.sets.forEach((s, j) => { s.g.visible = j === i; }); this.grow = animate ? 0 : 1; const s = this.sets[i]; s.u.uGrow.value = animate ? 0 : 1.06; this.pose(s, animate ? 0 : 1); }
  pose(s, t) { const e = t >= 1 ? 1 : 1 + 2.0 * Math.pow(t - 1, 3) + 1.0 * Math.pow(t - 1, 2), y = Math.max(.02, e); s.body.scale.set(1, y, 1); s.sup.scale.set(1, clamp(t * 1.6 - .5), 1); s.sup.visible = t > .35; }
  stepOn(i) { const s = this.sets[this.stage]; if (i > 0 && i <= s.st.n) s.glow[i - 1] = 1; }
  update(dt, ride) {
    const s = this.sets[this.stage]; if (this.grow < 1) { this.grow = Math.min(1, this.grow + dt / 3.4); this.pose(s, clamp(this.grow / .42)); s.u.uGrow.value = clamp((this.grow - .4) / .6) * 1.06; }
    s.u.uRide.value = ride; const c = new THREE.Color(), m = new THREE.Matrix4(), tg = this.grow < 1 ? this.grow / .42 : 9; for (let i = 0; i < s.st.n; i++) { const g = s.glow[i] = Math.max(0, s.glow[i] - dt * 1.3); c.copy(s.base[i]).lerp(C(HUES[i % 7]), Math.min(1, g * 1.6)).multiplyScalar(1 + g * .5); s.steps.setColorAt(i, c); const k = clamp(tg * 1.4 - i / s.st.n); s.steps.setMatrixAt(i, m.compose(new THREE.Vector3(s.st.bx + (i + .5) * STEP.run, (i + 1) * STEP.rise - .06 - g * g * .035, s.st.z), new THREE.Quaternion(), new THREE.Vector3(k, k, k))); } s.steps.instanceColor.needsUpdate = s.steps.instanceMatrix.needsUpdate = true;
  }
}
