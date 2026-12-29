// 鳥の群れ。空で出会い、凧のまわりを回り、夕日の輪を描き、いっしょに丘へ帰ってくる。
import * as THREE from 'three';
import { LANE, PAINT, ringAt } from './shows.js';
import { SPECIES, birdGeo, birdMat } from './birds.js';
import { clamp, damp, lch, mix, noise3, rng, sat, smooth, PI, TAU } from './util.js';
const V3 = THREE.Vector3;
// 段ごとに出会う鳥。高くなるほど1度に来る数が増える。
export const MEET = [['sparrow'], ['sparrow', 'mejiro'], ['mejiro', 'bluebird'], ['swallow', 'swallow'], ['dove', 'bluebird'], ['dove', 'gull'], ['duck', 'gull'], ['duck', 'parrot'], ['parrot', 'swallow'], ['flamingo', 'crane'], ['crane', 'flamingo', 'sparrow'], ['swan', 'eagle', 'mejiro']];
export const TOTAL = MEET.reduce((s, a) => s + a.length, 0);
const RING = { sparrow: 0, mejiro: 0, bluebird: 0, swallow: 1, dove: 1, gull: 1, duck: 1, parrot: 1, crane: 2, flamingo: 2, swan: 2, eagle: 2 }, RR = [3.3, 4.7, 6.1], RS = [.95, .74, .55];

export class Flock {
  constructor(scene, shared, env) {
    this.env = env; this.birds = []; this.meshes = {}; this.M = new THREE.Matrix4(); this.B = new THREE.Matrix4(); const r = rng(91), cnt = {};
    for (const s of SPECIES) { const g = birdGeo(s), f = new Float32Array(s.n * 4), a = new THREE.InstancedBufferAttribute(f, 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aF', a); const m = new THREE.InstancedMesh(g, birdMat(shared, s), s.n); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); this.meshes[s.id] = { m, f, a, s }; cnt[s.id] = 0; }
    MEET.forEach((L, step) => L.forEach(id => { const s = this.meshes[id].s, j = cnt[id]++; this.birds.push({ i: this.birds.length, id, s, j, step, size: s.size * [1.24, 1.12, .98][RING[id]], ring: RING[id], state: 'away', t: 0, p: new V3(0, -999, 0), v: new V3(), q: new THREE.Quaternion(), ph: r() * TAU, rnd: r(), amp: .7, fold: 0, head: 0, th: r() * TAU, roll: 0, spin: 0, a1: 0, a2: 0, hop: 0, hv: 0, look: 0, line: [1, 1, 1], perch: null }); }));
  }
  get flying() { return this.birds.filter(b => b.state === 'flock' || b.state === 'circle'); }
  get count() { return this.birds.filter(b => b.met).length; }
  set(b, s) { b.state = s; b.t = 0; }

  // 空の端から飛んでくる
  roam(b, side) { const K = this.env.kite; b.side = side; b.off = new V3(side * (3.6 + b.rnd * 1.8), .6 + b.rnd * 2.2, -1.5 - b.rnd * 2); b.p.set(K.p.x * .3 + side * 13, K.p.y + 3 + b.rnd * 3, K.p.z - 5); b.v.set(-side * 5, -1, 1); this.set(b, 'roam'); }
  hide(b, c) { b.cloud = c; c.bird = b; b.p.set(c.x, c.y, c.z); this.set(b, 'hide'); }
  pop(b) { b.v.set((b.rnd - .5) * 5, 5.5, 2); b.cloud = null; this.join(b); }
  join(b) { if (b.met) return; b.met = true; this.set(b, 'flock'); b.spin = TAU; b.happy = 1.2; const R = this.birds.filter(o => o.state === 'flock' && o.ring === b.ring && o !== b); b.th = Math.atan2(-(b.p.z - this.env.kite.p.z), b.p.x - this.env.kite.p.x); void R; this.env.onJoin(b); }
  reset() { for (const b of this.birds) b.met = false; }
  circle(C) { const L = this.birds.filter(b => b.met && b.state === 'flock').sort((a, b) => a.ring - b.ring || a.i - b.i), o = []; for (let i = 0, j = L.length - 1; i <= j; i++, j--) { o.push(L[i]); if (i < j) o.push(L[j]); } o.forEach((b, k) => { b.order = k; b.line = PAINT[C.kind](k / o.length).map(v => v * 1.12); b.lane = LANE[C.kind] ? (k % 2 ? -.55 : .45) + (b.ring === 2 ? .5 : 0) : k % 2 ? -2.3 : 2.2; this.set(b, 'circle'); }); this.nC = o.length; }
  home() { const P = this.env.perches.slice(), G = this.env.lawn.slice(); this.birds.filter(b => b.met).forEach(b => { const lawn = () => { const s = G.shift(); if (s) G.push(s.clone().add(new V3(.9, 0, .9))); return s; }; b.perch = b.ring === 2 || !P.length ? lawn() : P.splice(Math.floor(b.rnd * P.length), 1)[0]; b.ground = !this.env.perches.includes(b.perch); this.set(b, 'home'); b.delay = b.rnd * 3.4; }); }
  greet(b) { b.happy = 1; if (b.state === 'perch') { b.hv = 3.2; b.flut = .6; } else b.spin = TAU; }

  update(dt, wind, G) {
    const { kite, circle: C, lines } = this.env, K = kite.p, kv = this.kv ||= new V3(), kl = this.kl ||= K.clone(); if (K.distanceToSquared(kl) > 60) kl.copy(K); kv.set((K.x - kl.x) / dt, (K.y - kl.y) / dt, (K.z - kl.z) / dt); kl.copy(K); const kva = this.kva ||= new V3(); kva.lerp(kv, 1 - Math.exp(-dt * 4)); this.time = (this.time || 0) + dt;
    // 同じ輪の中で等間隔に並ぶ
    for (let r = 0; r < 3; r++) { const L = this.birds.filter(b => b.state === 'flock' && b.ring === r), n = L.length; if (!n) continue; const base = this.time * RS[r] + r * 2.1; L.forEach((b, i) => { b.tg = base + i / n * TAU; const d = Math.atan2(Math.sin(b.tg - b.th), Math.cos(b.tg - b.th)); b.th += RS[r] * dt + d * (1 - Math.exp(-dt * .9)); }); }
    const T = new V3(), D = new V3(), F = new V3(), Up = new V3(), X = new V3(), Y = new V3(), S = new V3();
    for (const b of this.birds) {
      const m = this.meshes[b.id]; b.t += dt; let want = null, sp = 9, turn = 4, rel = .8; b.happy = Math.max(0, (b.happy || 0) - dt); if (b.spin > 0) b.spin = Math.max(0, b.spin - dt * TAU / .85); let fold = 0, effort = .55, hide = false;
      switch (b.state) {
        case 'away': hide = true; break;
        case 'hide': b.p.set(b.cloud.x, b.cloud.y - .2, b.cloud.z - .1); hide = true; break;
        case 'roam': { const s = this.time * (.7 + b.rnd * .3) + b.ph; T.set(K.x * .25 + b.off.x + Math.sin(s) * 1.5, K.y + b.off.y + Math.sin(s * 1.7) * .7, K.z + b.off.z + Math.cos(s) * 1.3); want = T; sp = 8; const d = Math.hypot(b.p.x - K.x, b.p.y - K.y, (b.p.z - K.z) * .4); if (b.t > 1.3 && G.stage === 'fly' && (d < 1.9 + wind * 2.2 || b.t > mix(13, 3.6, sat(wind * 1.1)))) this.join(b); break; }
        case 'flock': { const R = RR[b.ring] + (b.rnd - .5) * .5, e = b.happy > 0 ? 1.12 : 1, c = Math.cos(b.th) * R * e, s = Math.sin(b.th) * R * e; T.set(K.x + c, K.y + (s > 0 ? s * .42 : s * .74) + .25 + Math.sin(this.time * 1.3 + b.ph) * .28, K.z - (s > 0 ? s * .85 : s * .5)); want = T; sp = 12; break; }
        case 'circle': { ringAt(C, (b.order + 1) * TAU / (this.nC + 1), b.lane * (1 - C.form * .6), T); want = T; sp = 26 + C.form * 10; turn = 7 + C.form * 9; rel = 0; effort = .45; break; }
        case 'home': { const q = b.perch, w = b.t - b.delay; if (w < 0) { const s = b.th += dt * .8; T.set(q.x + Math.cos(s) * 5, q.y + 6 + b.rnd * 3, q.z + 4 + Math.sin(s) * 4); want = T; sp = 10; } else { const d = b.p.distanceTo(q); T.copy(q); T.y += Math.min(2.2, d * .35); want = T; sp = clamp(d * 1.5, 1.1, 8); turn = 6; effort = d < 3 ? 1 : .6; if (d < .2) { b.p.copy(q); b.v.set(0, 0, 0); this.set(b, 'perch'); b.yaw = (b.rnd - .5) * 1.5; b.next = 1 + b.rnd * 4; } } rel = 0; break; }
        case 'perch': { fold = 1; b.next -= dt; if (b.next < 0) { b.next = 1.6 + Math.random() * 4.5; if (Math.random() < .5) { b.hv = 2.1; b.yawT = (Math.random() - .5) * 2; } else b.look = (Math.random() - .5) * 1.1; if (Math.random() < .16) this.env.chirp(b, .35); } if (b.hop > 0 || b.hv > 0) { b.hv -= 9 * dt; b.hop = Math.max(0, b.hop + b.hv * dt); if (b.hop === 0) b.hv = 0; } b.flut = Math.max(0, (b.flut || 0) - dt); if (b.flut > 0) fold = .25; break; }
      }
      if (hide) { m.m.setMatrixAt(b.j, this.M.makeScale(0, 0, 0)); if (b.trail) { lines.end(b.trail); b.trail = null; } continue; }
      if (want) { D.subVectors(want, b.p).multiplyScalar(b.state === 'circle' ? 5 + C.form * 5 : 2.1); if (b.state === 'flock' || b.state === 'roam') D.add(kva); const l = D.length(), mx = sp + (b.state === 'flock' || b.state === 'roam' ? kva.length() : 0); if (l > mx) D.multiplyScalar(mx / l); b.v.lerp(D, 1 - Math.exp(-dt * turn)); b.p.addScaledVector(b.v, dt); F.copy(b.v).addScaledVector(kva, -rel); if (b.state === 'flock') F.add(S.set(-Math.sin(b.th) * 1.6, Math.cos(b.th) * .5, -Math.cos(b.th) * 1.4)); }
      // 体の向き
      const perched = fold > .2; b.fold = damp(b.fold, fold, 7, dt);
      if (perched) { b.yaw = damp(b.yaw || 0, b.yawT || 0, 4, dt); const long = !!b.s.neck, up = long ? .06 : .42; b.head = damp(b.head, (long ? (b.id === 'duck' ? .5 : 1.25) : .4) + Math.sin(this.time * .9 + b.ph) * .06, 5, dt); this.B.makeRotationFromEuler(new THREE.Euler(-up, b.yaw + (b.look || 0) * .3, 0, 'YXZ')); b.q.slerp(new THREE.Quaternion().setFromRotationMatrix(this.B), 1 - Math.exp(-dt * 8)); }
      else {
        const l = F.length(); if (l > .25) { F.multiplyScalar(1 / l); F.y = clamp(F.y, -.62, .62); F.normalize(); X.set(F.z, 0, -F.x).normalize(); const pv = b.pf ||= F.clone(), tr = clamp((pv.x * F.z - pv.z * F.x) / Math.max(dt, .004), -3, 3); pv.lerp(F, 1 - Math.exp(-dt * 10)); b.roll = damp(b.roll, clamp(tr * .42, -.85, .85) + (b.state === 'circle' ? Math.sign(F.x) * -.15 : 0), 4, dt); Up.crossVectors(F, X).normalize(); const a = b.roll + (b.spin > 0 ? b.spin : 0); Y.copy(Up).multiplyScalar(Math.cos(a)).addScaledVector(X, Math.sin(a)); X.crossVectors(Y, F); this.B.makeBasis(X, Y, F); b.q.slerp(new THREE.Quaternion().setFromRotationMatrix(this.B), b.spin > 0 ? 1 : 1 - Math.exp(-dt * 9)); }
        b.head = damp(b.head, clamp(F.y * .5, -.2, .3) + (b.s.neck ? Math.sin(b.ph) * .04 : 0), 4, dt);
      }
      // 羽ばたき。すべるように飛ぶ時間をはさむ。
      const gl = b.state === 'home' && effort > .9 ? 0 : smooth(-.05, .35, noise3(this.time * .33 + b.rnd * 40, b.i * 3.1, 0) + (b.ring === 2 ? .12 : -.04) + (b.state === 'circle' ? .06 : 0) - Math.max(0, b.v.y) * .05), am = mix(.86, .06, gl) * (b.happy > 0 ? 1.15 : 1); b.amp = damp(b.amp, am, 4, dt); b.ph += dt * b.s.flap * mix(1.05, .5, gl) * (b.happy > 0 || effort > .9 ? 1.35 : 1); const sn = Math.sin(b.ph), pt = b.s.wing.shape === 'point'; b.a1 = b.amp * sn + (pt ? .26 : .16); b.a2 = b.amp * 1.05 * Math.sin(b.ph - .95) + (pt ? -.06 : .06); if (b.flut > 0) { b.a1 = .5 + .5 * Math.sin(this.time * 30); b.a2 = b.a1; }
      const legs = perched ? (b.s.b[1] + b.s.leg) * b.size : 0; S.copy(b.p); if (b.state === 'perch') S.y += legs * .93 + b.hop; else if (b.state === 'home') S.y += sat(1 - b.p.distanceTo(b.perch) / 1.5) * (b.s.b[1] + b.s.leg) * b.size * .93; const bs = b.size * (b.happy > 0 ? 1 + .12 * Math.sin(b.happy * 9) * sat(b.happy) : 1); m.m.setMatrixAt(b.j, this.M.compose(S, b.q, X.set(bs, bs, bs))); m.f.set([b.a1, b.a2, b.fold, b.head], b.j * 4); b.at = b.at || new V3(); b.at.copy(S);
      // 翼の線
      const tr = b.state === 'circle' ? 1 : b.state === 'flock' && wind > .5 && G.stage === 'fly' ? (wind - .5) * .5 : 0; if (tr > .02 && !b.trail) b.trail = lines.get({ w: b.state === 'circle' ? .13 : .035, c: b.state === 'circle' ? b.line : [1, 1, 1], every: b.state === 'circle' ? .035 : .03, fade: 2 }); if (b.trail) { if (tr <= .02) { lines.end(b.trail); b.trail = null; } else { if (b.state === 'circle') { b.trail.w = damp(b.trail.w, .16, 2, dt); b.trail.c = b.line; b.trail.every = .04; } b.trail.aTo = tr; lines.push(b.trail, b.p.x, b.p.y, b.p.z, dt); } }
    }
    for (const k in this.meshes) { const m = this.meshes[k]; m.m.castShadow = K.y < 22; m.m.instanceMatrix.needsUpdate = true; m.a.needsUpdate = true; m.m.visible = this.birds.some(b => b.id === k && b.state !== 'away' && b.state !== 'hide'); }
  }
}
