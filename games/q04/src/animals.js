// 設計図から動物を組み立て、息づかい・まばたき・表情・しぐさで動かす
import * as THREE from 'three';
import { v3, clamp, lerp, damp, sstep, TAU, ok, okl, mix3, mergeGeos, tint } from './util.js';
import { sculpt, hit, grad } from './sdf.js';
import { furMaterial, furMesh } from './fur.js';
import { SPECIES } from './species.js'; import { matte } from './mat.js';
let padMat;

const cache = {}; let eyeMat, dotMat, lineMat, beakMat, mouthMat;
function mats() {
  if (eyeMat) return;
  eyeMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .12, metalness: 0, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.1 });
  dotMat = new THREE.MeshBasicMaterial({ color: ok(.985, .008, 90), toneMapped: false }); lineMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  beakMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .42, clearcoat: .35, clearcoatRoughness: .4 }); mouthMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
}
function tube(pts, r, col, closed = false) { const c = new THREE.CatmullRomCurve3(pts, closed); const g = new THREE.TubeGeometry(c, Math.max(8, pts.length * 3), r, 7, closed); // 端を丸く閉じる
  const L = [g]; if (!closed) for (const p of [pts[0], pts[pts.length - 1]]) { const s = new THREE.SphereGeometry(r, 7, 6); s.translate(p.x, p.y, p.z); L.push(s); } return tint(mergeGeos(L), col); }

export function buildGeo(kind) { // 形の計算は種類ごとに一度だけ
  if (cache[kind]) return cache[kind]; const S = SPECIES[kind](), o = { S }; const cell = .072;
  const mk = p => sculpt(p.f, p.lo, p.hi, p.cell || cell, p.paint);
  o.head = mk(S.head); for (const k of ['ears', 'body', 'leg', 'arm', 'tail', 'cap', 'back', 'extra']) if (S[k]) o[k] = mk(S[k]);
  const f = S.head.f, F = S.fur, off = F.len * .62;
  const onFace = (x, y, up = off) => { const p = hit(f, x, y, 2.6, 0, 0, -1); const n = grad(f, ...p); return v3(p[0] + n[0] * up, p[1] + n[1] * up, p[2] + n[2] * up); };
  o.onFace = onFace;
  // 目：半分うもれたガラス玉。上にまぶた、笑い目・ねむり目の刺しゅう線
  const r = S.eyeR, iris = S.iris; const eg = new THREE.SphereGeometry(r, S.eyeCol ? 48 : 24, S.eyeCol ? 48 : 18); if (S.eyeCol) eg.rotateX(Math.PI / 2); { const p = eg.attributes.position, c = new Float32Array(p.count * 3), dk = okl(.17, .02, 40); for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r; let q; if (S.eyeCol) { const d = Math.hypot(x, y); q = z < 0 ? dk : d < .5 ? dk : mix3(S.eyeCol, okl(.60, .13, 60), sstep(.62, .95, d)); } else q = mix3(dk, iris.map(v => v * 1.5), sstep(.25, -.8, y) * sstep(-.2, .5, z)); c.set(q, i * 3); } eg.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  o.eye = eg; const d1 = new THREE.SphereGeometry(r * .27, 10, 8), d2 = new THREE.SphereGeometry(r * .13, 8, 6); d1.scale(1, 1.1, .35); d2.scale(1, 1, .35); d1.translate(-r * .30, r * .40, r * .885); d2.translate(r * .34, -r * .30, r * .90); o.dots = mergeGeos([d1, d2]);
  const lid = new THREE.SphereGeometry(r * 1.06, 24, 14, 0, TAU, 0, Math.PI * .5); const pe = onFace(S.eyes[0], S.eyes[1], 0), lc = S.head.paint(pe.x, pe.y + .05, pe.z, 0, 0, 1); { // まぶた：まわりの毛より少し沈んだ色。ふちはまつげの濃い線
    const p = lid.attributes.position, c = new Float32Array(p.count * 3), gy = lc[0] * .3 + lc[1] * .55 + lc[2] * .15, b = gy < .16 ? okl(.56, .05, 58) : lc.slice(0, 3).map(v => lerp(v, gy, .22) * .60), e = okl(.30, .04, 38); for (let i = 0; i < p.count; i++) c.set(mix3(b, e, sstep(.20, .10, p.getY(i) / r)), i * 3); lid.setAttribute('color', new THREE.BufferAttribute(c, 3)); o.lid = lid; }
  const arc = s => { const P = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (i / 8); P.push(v3(Math.cos(a) * r * .78, s * (Math.sin(a) * r * .62 - r * .25), r * (.93 + .1 * Math.sin(a)))); } return tube(P, r * .155, okl(.27, .035, 40)); }; o.arcHappy = arc(1); o.arcSleep = arc(-1);
  o.eyeP = [-1, 1].map(s => { const p = onFace(s * S.eyes[0], S.eyes[1], 0), n = grad(f, p.x, p.y, p.z); const dir = v3(n[0] * .75, n[1] * .45, n[2]).normalize(); return { p: p.addScaledVector(dir, -r * .42 + off * .75 + (S.eyeFwd || 0) * .3), dir }; });
  // 鼻と口
  if (S.nose) { const n = S.nose, p = onFace(0, n.y, 0), g = new THREE.SphereGeometry(1, 18, 14), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i); q.setX(i, q.getX(i) * (1 + .28 * y)); } g.scale(n.w, n.h, n.h * .8); g.computeVertexNormals(); g.translate(p.x, p.y, p.z + off * .55); const h = new THREE.SphereGeometry(n.w * .28, 8, 6); h.scale(1, .55, .4); h.translate(p.x - n.w * .25, p.y + n.h * .55, p.z + off * .55 + n.h * .62); o.nose = tint(g, n.col); o.noseDot = tint(h, okl(.9, .02, 60)); }
  if (S.mouth) {
    const M = S.mouth, w = M.w, ln = okl(.30, .045, 35), R = M.wide ? .017 : .0145, L = (fn, n = 9) => { const P = []; for (let i = 0; i <= n; i++) { const [x, y] = fn(i / n); P.push(onFace(x, y, off * .85)); } return P; };
    const omega = []; if (S.nose) omega.push(tube(L(t => [0, lerp(S.nose.y - S.nose.h * .8, M.y, t)], 3), R, ln));
    if (M.wide) { o.mSmile = tube(L(t => [lerp(-w, w, t), M.y - .10 * Math.sin(Math.PI * t) + .02], 14), R, ln); o.mSad = tube(L(t => [lerp(-w * .55, w * .55, t), M.y - .05 + .05 * Math.sin(Math.PI * t)], 10), R, ln); }
    else { for (const s of [-1, 1]) omega.push(tube(L(t => [s * w * t, M.y - w * .55 * Math.sin(Math.PI * t * .86)], 8), R, ln)); o.mSmile = mergeGeos(omega); o.mSad = mergeGeos([...(S.nose ? [omega[0]] : []), tube(L(t => [lerp(-w * .62, w * .62, t), M.y - w * .42 + w * .42 * Math.sin(Math.PI * t)], 8), R, ln)]); }
    { // あいた口：頭の面に沿わせた半月形
      const P = [], C = [], I = [], a = 16, b = 6, W = M.wide ? w * .8 : w * .92, H = M.wide ? w * .72 : w * 1.25, dk = okl(.30, .09, 18), tg = okl(.70, .13, 18); for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const s = j / b, th = Math.PI + Math.PI * i / a, x = Math.cos(th) * W * s, y0 = Math.sin(th) * H * s, y = M.y + y0 - (M.wide ? .0 : w * .12); const p = onFace(x, y, off * .8); P.push(p.x, p.y, p.z); C.push(...mix3(dk, tg, sstep(-.42, -.62, y0 / H) * sstep(1.02, .8, Math.abs(x) / (W * .85)))); if (j && i) { const k = j * (a + 1) + i; I.push(k - a - 2, k - a - 1, k - 1, k - 1, k - a - 1, k); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); o.mOpen = S.nose ? mergeGeos([g, omega[0]]) : g; }
    o.mouthP = onFace(0, M.y, off);
  }
  if (S.beak) { // くちばし
    const B = S.beak, p = onFace(0, B.y, -.03);
    if (B.type === 'duck') { const up = sculpt((x, y, z) => { const w = .19 + .07 * sstep(.05, .3, z); return Math.max((Math.hypot(x / w, (y - .02 + .10 * z - .16 * z * z) / .062, (z - .14) / .25) - 1) * .06, -(y + .015 + .06 * z)); }, [-.34, -.12, -.2], [.34, .18, .46], .035, () => [...B.col, 0, 0]); const lo = sculpt((x, y, z) => Math.max((Math.hypot(x / .19, (y + .0) / .05, (z - .1) / .22) - 1) * .05, y - .012), [-.28, -.12, -.2], [.28, .1, .4], .035, (x, y, z, nx, ny) => ny > .5 ? [...okl(.55, .13, 25), 0, 0] : [...B.col.map(v => v * .86), 0, 0]); o.beakU = up; o.beakL = lo; }
    else { const g = sculpt((x, y, z) => { const t = clamp((.06 - y) / .24); return Math.hypot(x / (.085 * (1 - t * .8)), (z - .05 - .06 * Math.sin(t * 2.2)) / (.085 * (1 - t * .65))) * .06 - .06 + Math.max(0, y - .05) * 1 + Math.max(0, -.17 - y); }, [-.16, -.26, -.12], [.16, .16, .26], .03, () => [...B.col, 0, 0]); o.beakU = g; }
    o.beakP = p; o.mouthP = p.clone().add(v3(0, -.04, .22));
  }
  return cache[kind] = o;
}

export class Animal {
  constructor(kind, shells = 18) {
    mats(); const o = this.o = buildGeo(kind), S = this.S = o.S; this.kind = kind; this.size = S.size || 1;
    this.sick = { value: 0 }; this.blush = { value: .35 }; this.glow = { value: 0 }; this.mats = []; this.furs = [];
    this.root = new THREE.Group(); this.bob = new THREE.Group(); this.root.add(this.bob); const sc = this.size; this.bob.scale.setScalar(sc);
    const fur = (geo, k = {}) => { const spine = k.spine, wool = k.wool; const m = furMaterial({ tip: spine ? S.spine.tip : null, len: spine ? S.spine.len : wool ? S.woolLen : S.fur.len, freq: spine ? S.spine.freq : wool ? 1.35 : S.fur.freq, smooth: S.fur.smooth && !spine, dens: spine ? .95 : S.fur.smooth ? -.06 : wool ? .7 : .92, grav: spine ? .1 : .35, sick: this.sick, blush: this.blush, glow: this.glow }); const me = furMesh(geo, m, shells); me.userData.k = spine ? 1.5 : S.fur.smooth ? .35 : 1; this.mats.push(m); this.furs.push(me); return me; };
    const put = (geo, p, k) => { const g = new THREE.Group(); g.add(fur(geo, k)); g.position.set(...p.pos); g.rotation.set(...p.rot); g.userData.r0 = g.rotation.clone(); return g; };
    this.torso = new THREE.Group(); this.bob.add(this.torso);
    this.neck = new THREE.Group(); this.headG = new THREE.Group(); this.neck.add(this.headG);
    if (S.onlyHead) { this.neck.position.y = .8; this.bob.add(this.neck); }
    else {
      this.bodyM = fur(o.body, { wool: S.body.wool }); this.torso.add(this.bodyM); if (o.back) this.torso.add(fur(o.back, { spine: true }));
      this.neck.position.set(0, .93, .02); this.torso.add(this.neck);
      this.legs = [-1, 1].map(s => { const g = put(o.leg, S.leg); g.position.x *= s; g.rotation.y *= s; g.rotation.z *= s; g.scale.x = s; g.userData.r0 = g.rotation.clone(); this.bob.add(g); if (S.leg.pad) g.add(this.pads(S.leg.pad)); return g; });
      this.arms = [-1, 1].map(s => { const g = put(o.arm, S.arm); g.position.x *= s; g.rotation.y *= s; g.rotation.z *= s; g.scale.x = s; g.userData.r0 = g.rotation.clone(); this.torso.add(g); return g; });
      if (o.tail) { this.tail = put(o.tail, S.tail, { wool: S.tail.wool }); this.bob.add(this.tail); }
    }
    this.headM = fur(o.head); this.headG.add(this.headM); if (o.cap) this.headG.add(fur(o.cap, { spine: !!S.spine, wool: S.cap.wool })); if (o.extra) this.headG.add(fur(o.extra));
    if (o.ears) this.ears = [-1, 1].map(s => { const g = put(o.ears, S.ears); g.position.x *= s; g.rotation.y *= s; g.rotation.z *= s; g.scale.x = s; g.userData.r0 = g.rotation.clone(); g.children[0].material.userData.u.uBend.value.set(0, 0, S.ears.bend[0], S.ears.bend[1]); this.headG.add(g); return g; });
    // 顔
    this.eyes = o.eyeP.map((e, i) => { const g = new THREE.Group(); g.position.copy(e.p); g.lookAt(e.p.clone().add(e.dir)); const ball = new THREE.Group(); ball.add(new THREE.Mesh(o.eye, eyeMat)); const dots = new THREE.Mesh(o.dots, dotMat); ball.add(dots); const lid = new THREE.Mesh(o.lid, lineMat), hp = new THREE.Mesh(o.arcHappy, lineMat), sl = new THREE.Mesh(o.arcSleep, lineMat); hp.visible = sl.visible = false; g.add(ball, lid, hp, sl); g.scale.x = .92; this.headG.add(g); return { g, ball, lid, hp, sl, dots }; });
    if (o.nose) { this.nose = new THREE.Mesh(o.nose, eyeMat); this.headG.add(this.nose); this.headG.add(new THREE.Mesh(o.noseDot, lineMat)); }
    if (o.mSmile) { this.mouths = { smile: new THREE.Mesh(o.mSmile, lineMat), sad: new THREE.Mesh(o.mSad, lineMat), open: new THREE.Mesh(o.mOpen, mouthMat) }; for (const k in this.mouths) this.headG.add(this.mouths[k]); if (S.noNose && !this.beak) { const f = S.fur.len * .5; this.mouths.open.position.z = kind === 'tsuki' ? .075 : .03 + f; this.mouths.smile.position.z = this.mouths.sad.position.z = kind === 'tsuki' ? .02 : f * .5; } }
    if (o.beakU) { this.beak = new THREE.Group(); this.beak.position.copy(o.beakP); const u = new THREE.Mesh(o.beakU, beakMat); this.beak.add(u); if (o.beakL) { this.beakL = new THREE.Mesh(o.beakL, beakMat); this.beakL.position.y = -.015; this.beak.add(this.beakL); } this.headG.add(this.beak); }
    // 表情と動きの値（目標と現在）
    this.t = Math.random() * 9; this.mood = 'ok'; this.eyeMode = 'open'; this.mouth = 'smile'; this.lid = 0; this.lidT = 0; this.blinkIn = 1 + Math.random() * 3; this.blinkA = 0;
    this.droop = 0; this.droopT = 0; this.earV = [0, 0]; this.earX = [0, 0]; this.look = v3(0, 0, 0); this.lookT = v3(0, 0, 0); this.sq = 0; this.sqV = 0; this.y = 0; this.vy = 0; this.shiver = 0; this.sway = 0; this.swayT = 0; this.pose = {}; this.poseT = {}; this.open = 0; this.sickT = 0; this.blushT = .35; this.dance = 0; this.breath = 1; this.lean = 0; this.leanT = 0; this.roll = 0; this.rollT = 0; this.earUp = [0, 0];
  }
  shells(n) { for (const f of this.furs) f.userData.setShells(Math.max(3, Math.round(n * f.userData.k))); }
  setMood(m) { // 元気がない → ふつう → うれしい。痛がる表情は作らない
    this.mood = m; const T = { tired: [.8, .40, 'sad', 1, 0], ok: [0, 0, 'smile', 0, .35], happy: [0, 0, 'open', 0, 1], sleep: [0, 0, 'smile', .25, .6], calm: [.35, .22, 'smile', .4, .3] }[m];
    this.sickT = T[0]; this.lidT = T[1]; this.mouth = T[2]; this.droopT = T[3]; this.blushT = T[4]; this.eyeMode = m === 'happy' ? 'happy' : m === 'sleep' ? 'sleep' : 'open';
  }
  bump(v = -2.4) { this.sqV += v; } // ぷにっと縮んで戻る
  jump(v = 3.2) { if (this.y <= .001) { this.vy = v; this.y = .002; this.sqV += 1.5; } }
  pads(c) { // 肉球：毛ではなく、つるんとした別の形で置く
    const L = [[0, -.015, .672, .092, .074, .036], [-.088, .082, .645, .034, .038, .026], [0, .118, .655, .036, .040, .026], [.088, .082, .645, .034, .038, .026]]; const g = mergeGeos(L.map(([x, y, z, a, b, d]) => tint(new THREE.SphereGeometry(1, 18, 12).scale(a, b, d).translate(x, y, z), c)));
    const m = padMat || (padMat = matte({ rough: .62, amt: .06 })); const o = new THREE.Mesh(g, m); o.receiveShadow = true; return o;
  }
  mouthWorld(out = v3()) { return this.headG.localToWorld(out.copy(this.o.mouthP || v3(0, .3, .5))); }
  chestWorld(out = v3()) { return this.S.onlyHead ? this.headG.localToWorld(out.set(0, -.22, .32)) : this.torso.localToWorld(out.set(0, .62, .44)); }
  update(dt) {
    const t = (this.t += dt), S = this.S; this.sick.value = damp(this.sick.value, this.sickT, 2.2, dt); this.blush.value = damp(this.blush.value, this.blushT, 3, dt); this.droop = damp(this.droop, this.droopT, 5, dt); this.lid = damp(this.lid, this.lidT, 6, dt); this.lean = damp(this.lean, this.leanT, 5, dt); this.roll = damp(this.roll, this.rollT, 5, dt); this.sway = damp(this.sway, this.swayT, 4, dt);
    // つぶれ・はねのばね
    this.sqV += (-this.sq * 190 - this.sqV * 13) * dt; this.sq = clamp(this.sq + this.sqV * dt, -.3, .3);
    if (this.y > 0 || this.vy > 0) { this.vy -= 13 * dt; this.y += this.vy * dt; if (this.y <= 0) { this.y = 0; this.vy = 0; this.sqV -= 3; this.onLand && this.onLand(); } }
    if (this.dance) { const b = this.beat || 0, k = Math.sin(b * Math.PI) ** 2; this.sq += (k * .05 - .02) * this.dance * .25; }
    const br = Math.sin(t * lerp(2.1, 1.35, this.sick.value)) * .014 * this.breath, s = this.sq;
    this.bob.position.y = this.y; this.bob.scale.set(this.size * (1 - s * .55), this.size * (1 + s), this.size * (1 - s * .55)); this.bob.rotation.z = this.sway + (this.dance ? Math.sin((this.beat || 0) * Math.PI) * .07 * this.dance : 0); this.bob.position.x = this.shiver * Math.sin(t * 46) * .013;
    if (!S.onlyHead) { this.bodyM.scale.set(1 + br * 1.3, 1 + br * .4, 1 + br * 1.6); this.torso.rotation.x = this.lean + this.droop * .07; }
    // 頭：見る向き＋うなだれ
    this.look.x = damp(this.look.x, this.lookT.x, 6, dt); this.look.y = damp(this.look.y, this.lookT.y, 6, dt);
    this.neck.rotation.set(-this.look.y * .8 + this.droop * .16 + br * .8, this.look.x * .9, this.roll + this.droop * .05 + Math.sin(t * .7) * .02); this.neck.scale.setScalar(1);
    // 耳：遅れてついてくるばね
    if (this.ears) this.ears.forEach((e, i) => { const sd = i ? 1 : -1, tgt = this.droop * (1 - this.earUp[i]); const wob = Math.sin(t * 1.3 + i * 2) * .03 + (this.vy) * -.05; this.earV[i] += ((clamp(tgt, 0, 1) + wob - this.earX[i]) * 90 - this.earV[i] * 9) * dt; this.earX[i] += this.earV[i] * dt; const u = e.children[0].material.userData.u.uBend.value, long = S.ears.bend[1] > .8; u.x = this.earX[i] * (long ? 1.75 : .5); u.y = this.earX[i] * (long ? -.7 : -.25); e.rotation.z = e.userData.r0.z - sd * this.earX[i] * (long ? .22 : .42); e.rotation.x = e.userData.r0.x + this.earX[i] * .1; });
    // 腕・足・しっぽ
    if (this.arms) { this.arms.forEach((a, i) => { const p = this.poseT[i ? 'R' : 'L'] || [0, 0]; const q = this.pose[i] || (this.pose[i] = [0, 0]); q[0] = damp(q[0], p[0], 9, dt); q[1] = damp(q[1], p[1], 9, dt); const w = this.wave && this.wave[i] ? Math.sin(t * 11) * .28 : 0; a.rotation.x = a.userData.r0.x + q[0] + br * 2 + this.droop * .2; a.rotation.z = a.userData.r0.z + (i ? 1 : -1) * (q[1] + w - this.droop * .22 + (this.dance ? Math.abs(Math.sin((this.beat || 0) * Math.PI)) * .35 * this.dance : 0)); });
      this.legs.forEach((l, i) => { l.rotation.x = l.userData.r0.x - (this.legUp && this.legUp[i] || 0) + (this.dance ? Math.max(0, Math.sin((this.beat || 0) * Math.PI + i * Math.PI)) * -.25 * this.dance : 0); }); }
    if (this.tail) { if (this.tailO !== (this.tailT || 0)) { const o = this.tailO = damp(this.tailO || 0, this.tailT || 0, 4, dt), r0 = this.tail.userData.r0; this.tail.userData.p0 = this.tail.userData.p0 || this.tail.position.clone(); this.tail.position.copy(this.tail.userData.p0).add(v3(.34 * o, .06 * o, .30 * o)); this.tail.rotation.z = r0.z - .34 * o; } this.tail.rotation.y = this.tail.userData.r0.y + Math.sin(t * (this.mood === 'happy' ? 9 : 1.6)) * (this.mood === 'happy' ? .2 : .05); this.tail.rotation.x = this.tail.userData.r0.x + this.droop * (this.kind === 'risuko' ? -.55 : -.12); }
    // まばたき
    this.blinkIn -= dt; if (this.blinkIn < 0) { this.blinkA = 1; this.blinkIn = 1.6 + Math.random() * 3.6; } this.blinkA = Math.max(0, this.blinkA - dt * 6.5); const bl = Math.sin(this.blinkA * Math.PI), L = Math.max(this.lid, bl);
    for (const e of this.eyes) { const op = this.eyeMode === 'open'; e.ball.visible = e.lid.visible = op; e.hp.visible = this.eyeMode === 'happy'; e.sl.visible = this.eyeMode === 'sleep'; if (op) { e.lid.rotation.set(lerp(-.62, 1.10, L), 0, (e === this.eyes[0] ? 1 : -1) * .34 * this.droop * (1 - bl));  e.lid.visible = L > .02; e.ball.rotation.set(-this.look.y * .22, this.look.x * .22, 0); const h = clamp(1 - (L - .12) * 2.6); e.dots.visible = h > .45; e.dots.position.y = -(1 - h) * S.eyeR * .34; } }
    this.open = damp(this.open, this.openT || 0, 12, dt);
    if (this.mouths) for (const k in this.mouths) this.mouths[k].visible = k === (this.openT ? 'open' : this.mouth);
    if (this.beak) { if (this.beakL) { this.beakL.rotation.x = .05 + Math.max(this.open, this.mouth === 'open' ? .55 : 0) * .55; } else this.beak.rotation.x = -this.open * .25; }
  }
}
