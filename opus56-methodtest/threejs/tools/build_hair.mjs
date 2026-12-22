import * as THREE from 'three'; import fs from 'fs';
import { readPack, writePack } from './lib/pack.mjs'; import { cached } from './lib/sdf.mjs';
import { subdivide } from './lib/mh.mjs';
const V = (x, y, z) => new THREE.Vector3(x, y, z), D = Math.PI / 180;
let seed = 12345; const R = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; const RN = () => Math.sqrt(-2 * Math.log(1 - R() * .9999)) * Math.cos(6.28318 * R());
const ss = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
const C = readPack('.cache/collide.bin').body, S = cached('.cache/body.sdf'); const J = C.meta.joints;
const hq = new THREE.Quaternion(...J.head.q), hh = V(...J.head.h), hr = V(...J.head.rh); const toP = (p) => p.clone().sub(hr).applyQuaternion(hq).add(hh); const dirP = (d) => d.clone().applyQuaternion(hq);
const HC = V(0, 1.57, .045); const az = (p) => Math.atan2(p.x, p.z - HC.z) / D;
const HL = [[0, 1.606], [18, 1.6055], [34, 1.601], [47, 1.589], [57, 1.574], [67, 1.552], [76, 1.532], [84, 1.545], [92, 1.557], [102, 1.552], [113, 1.530], [130, 1.502], [155, 1.484], [181, 1.478]];
const hairline = (a) => { a = Math.abs(a); let i = 0; while (i < HL.length - 2 && HL[i + 1][0] < a) i++; const t = (a - HL[i][0]) / (HL[i + 1][0] - HL[i][0]); return lerp(HL[i][1], HL[i + 1][1], ss(0, 1, t)); };
const ringY = (z) => 1.590 + (z + .045) / .155 * .040;
// 頭皮サンプラ
const rp = C.attrs.rest.a, ix = C.attrs.idx.a; const tris = []; let area = 0;
for (let f = 0; f < ix.length; f += 3) { const a = V().fromArray(rp, ix[f] * 3), b = V().fromArray(rp, ix[f + 1] * 3), c = V().fromArray(rp, ix[f + 2] * 3); const m = a.clone().add(b).add(c).multiplyScalar(1 / 3); if (m.y < 1.46 || Math.abs(m.x) > .0772 && m.y < 1.56) continue; if (m.y < hairline(az(m)) - .008) continue; const n = b.clone().sub(a).cross(c.clone().sub(a)); const A = n.length(); n.normalize(); if (n.dot(m.clone().sub(HC)) < .01) continue; area += A; tris.push([area, a, b, c, n]); }
const sampleRoot = () => { const u = R() * area; let lo = 0, hi = tris.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (tris[m][0] < u) lo = m + 1; else hi = m; } const [, a, b, c, n] = tris[lo]; let r = R(), s = R(); if (r + s > 1) { r = 1 - r; s = 1 - s; } return { p: a.clone().multiplyScalar(1 - r - s).addScaledVector(b, r).addScaledVector(c, s), n }; };
const g = [0, 0, 0]; const shell = (p, off, it = 4) => { for (let i = 0; i < it; i++) { const d = S.s(p.x, p.y, p.z) - off; S.grad(p.x, p.y, p.z, g); p.x -= d * g[0]; p.y -= d * g[1]; p.z -= d * g[2]; } return p; };
const strands = []; // {pts:[Vector3], w:太さ, k:種類}
const resample = (P, n) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1])); const T = L[L.length - 1]; const o = []; let j = 0; for (let i = 0; i < n; i++) { const t = T * i / (n - 1); while (j < L.length - 2 && L[j + 1] < t) j++; o.push(P[j].clone().lerp(P[j + 1], (t - L[j]) / Math.max(1e-9, L[j + 1] - L[j]))); } return o; };
// 編み込みの輪(頭のレスト座標で方位角 a(度) → 輪の中心)
const ringP = (a) => { const r = .085; const p = V(Math.sin(a * D) * r * .85, 0, HC.z + Math.cos(a * D) * r * 1.12); p.y = ringY(p.z); return p; };
const ringPosed = (a, off) => shell(toP(ringP(a)), off, 6);
const RN_ = 720, ring = [], rT = [], rN = [], rB = []; for (let i = 0; i < RN_; i++) ring.push(ringPosed(i / RN_ * 360, .0095)); for (let k = 0; k < 12; k++) { const o = ring.map((p, i) => p.clone().multiplyScalar(2).add(ring[(i + 1) % RN_]).add(ring[(i + RN_ - 1) % RN_]).multiplyScalar(.25)); for (let i = 0; i < RN_; i++) ring[i] = o[i]; }
let ringLen = 0; for (let i = 0; i < RN_; i++) { const t = ring[(i + 1) % RN_].clone().sub(ring[(i + RN_ - 1) % RN_]).normalize(); S.grad(ring[i].x, ring[i].y, ring[i].z, g); const n = V(...g); n.addScaledVector(t, -n.dot(t)).normalize(); rT.push(t); rN.push(n); rB.push(t.clone().cross(n)); ringLen += ring[i].distanceTo(ring[(i + 1) % RN_]); }
const ringAt = (a) => { const f = ((a / 360 % 1 + 1) % 1) * RN_; const i = Math.floor(f) % RN_, j = (i + 1) % RN_, t = f - Math.floor(f); return { p: ring[i].clone().lerp(ring[j], t), n: rN[i].clone().lerp(rN[j], t).normalize(), b: rB[i].clone().lerp(rB[j], t).normalize(), t: rT[i].clone().lerp(rT[j], t).normalize() }; };
// --- 頭頂(分け目から輪へ) と 前髪(生え際から輪へ) のくし目
const PART = .014; let cT = 0, cF = 0; const wantT = 11000, wantF = 10500, loose = [];
const clumpKey = new Map();
for (let tries = 0; tries < 400000 && (cT < wantT || cF < wantF || loose.length < 1600); tries++) {
  const r = sampleRoot(); const a = az(r.p), aa = Math.abs(a), hl = hairline(a); const edge = r.p.y - hl; if (edge < (R() ** 2) * .007 - .001) continue; const ry = ringY(r.p.z); const top = r.p.y > ry + .003;
  if (!top && aa > 104) { if (loose.length < 1600) loose.push(r); continue; }
  if (top && cT >= wantT || !top && cF >= wantF) continue;
  // 束: 着地点の方位を量子化して房をつくる
  let endA, lift; const side = r.p.x > PART ? 1 : -1; const noise = (Math.sin(a * .31 + 1.7) + Math.sin(a * .77 + r.p.y * 90)) * .5;
  if (top) { const pa = Math.atan2(r.p.x - PART, (r.p.z - HC.z) + .002) / D; endA = pa + side * (10 + 12 * Math.sin(Math.min(1, Math.abs(pa) / 180) * Math.PI)) ; lift = .0045; }
  else { endA = a + side * (aa < 60 ? 14 + 22 * ss(5, 55, aa) : 36 - 10 * ss(60, 104, aa)); lift = lerp(.0075, .005, ss(30, 100, aa)); }
  const q = 3.1, cl = Math.round(endA / q + noise * .4) * q; endA = lerp(endA, cl, .72 * (0.6 + .4 * R())) + RN() * .5;
  const e = ringAt(endA), p0 = toP(r.p); const n0 = dirP(r.n); const M = 16; const P = []; const depth = R();
  const end = e.p.clone().addScaledVector(e.b, (R() - .5) * .010).addScaledVector(e.n, -.004); const len = p0.distanceTo(end); const tuck = e.t.clone().multiplyScalar(side * (rT[0].dot(dirP(V(1, 0, 0))) > 0 ? 1 : -1) * .012);
  for (let i = 0; i < M; i++) { const t = i / (M - 1); const p = p0.clone().lerp(end, t); const arch = Math.sin(Math.PI * Math.min(1, t * 1.02)) ; const rise = 1 - Math.exp(-t * len / .006);
    const off = (.0012 + depth * .0035) * rise + arch * lift * Math.min(1, len / .035) + .0002; const pp = p.addScaledVector(tuck, t * t * t); shell(pp, off + (t > .92 ? -.002 * (t - .92) / .08 : 0), 4); const cd = Math.sin(t * Math.PI); pp.addScaledVector(e.t, (Math.sin(cl * 2.1 + t * 5.) * .0011 + RN() * .00005) * cd); P.push(pp); }
  if (R() < .035) { const f = V(RN(), RN(), RN()).multiplyScalar(.0045).add(n0.clone().multiplyScalar(.005 * R())); for (let i = 1; i < M; i++) P[i].addScaledVector(f, Math.sin(i / (M - 1) * Math.PI)); }
  strands.push({ pts: P, k: top ? 0 : 1 }); top ? cT++ : cF++;
}
// 生え際の産毛
for (let i = 0; i < 900; i++) { const a = (R() - .5) * 150; const r = sampleRoot(); const aa = az(r.p); const e = r.p.y - hairline(aa); if (Math.abs(aa) > 76 || e > .006 || e < -.004) continue; const p = toP(r.p), n = dirP(r.n); const back = dirP(V(Math.sign(r.p.x) * .5, .55, -.5)).normalize(); const L = .012 + .022 * R(); const P = []; const w = V(RN(), RN(), RN()).multiplyScalar(.3); for (let k = 0; k < 8; k++) { const t = k / 7; const d = p.clone().addScaledVector(back.clone().add(w), L * t).addScaledVector(n, .003 * t); shell(d, .0006 + .0022 * t + .002 * t * R(), 3); P.push(d); } strands.push({ pts: P, k: 5 }); }
// --- 三つ編みの王冠
const per = Math.round(ringLen / .034); const braidC = (k, u) => { const th = u * per * Math.PI * 2 + k * Math.PI * 2 / 3; return [.0098 * Math.sin(th), .0050 * Math.sin(2 * th + .15) + .0015]; };
for (let k = 0; k < 3; k++) for (let i = 0; i < 1500; i++) {
  const u0 = R(), L = lerp(.10, .22, R()) / ringLen, M = Math.round(L * ringLen / .0032); const rr = Math.pow(R(), .33), ph = R() * 6.2832; const P = []; const fz = R() < .05 ? 1 : 0; const f1 = RN(), f2 = RN();
  for (let j = 0; j < M; j++) { const u = u0 + L * j / (M - 1); const e = ringAt(u * 360); const [x, z] = braidC(k, u), [x2, z2] = braidC(k, u + .0008); const tw = ph + u * per * 3.0; const cu = 1 - .28 * Math.pow(Math.abs(Math.sin(u * per * Math.PI * 2 + k * Math.PI * 2 / 3)), 3);
    let ox = Math.cos(tw) * rr * .0061 * cu, oz = Math.sin(tw) * rr * .0047 * cu; const en = Math.sin(Math.PI * j / (M - 1)); const wv = .0003 * Math.sin(u * 900 + ph * 7); if (fz) { ox += f1 * .0022 * en; oz += Math.abs(f2) * .0028 * en; }
    P.push(e.p.clone().addScaledVector(e.b, x + ox + wv).addScaledVector(e.n, z + oz)); }
  strands.push({ pts: P, k: 2 });
}
// --- 下ろし髪: ガイドを XPBD で落として落ち着かせる
const guides = []; const NP = 46;
{ // 輪の後ろ側から出る毛(ハーフアップの続き)も加える
  const src = []; for (const r of loose.slice(0, 520)) src.push({ p: toP(r.p), n: dirP(r.n), a: az(r.p), inner: true });
  for (let i = 0; i < 400; i++) { const a = 180 + (R() - .5) * 172; const e = ringAt(a); src.push({ p: e.p.clone().addScaledVector(e.b, (R() - .5) * .008).addScaledVector(e.n, -.003 + .004 * R()), n: e.n.clone(), a: a > 180 ? a - 360 : a, inner: false }); }
  const nk = V(...J.neck01.h), shR = V(...J['upperarm01.R'].h);
  for (const s of src) {
    const right = s.a < 0 && s.a > -150 ? (R() < .36) : s.a < -150 || s.a > 168 ? R() < .04 : false; const rank = s.inner ? R() * .55 : .35 + R() * .65; const L = lerp(.50, .60, R()) * (right ? .74 : 1.06); const P = [s.p.clone()];
    // 初期形: 通過点スプライン
    const key = [s.p]; const l0 = s.p.clone().addScaledVector(s.n, .012 + .016 * rank); key.push(l0);
    if (right) { const u = R(), v = R(); key.push(V(lerp(-.055, -.085, u), 1.475, lerp(-.045, .03, v))); key.push(V(lerp(-.070, -.115, u), 1.405, lerp(-.01, .075, v))); key.push(V(lerp(-.055, -.125, u), 1.30, .125 + .02 * v)); key.push(V(lerp(-.05, -.12, u), .95, .16)); }
    else { const u = s.a > 0 ? lerp(.075, -.045, Math.min(1, (s.a - 100) / 80) * R() + .0) : lerp(-.07, .03, R()); key.push(V(u * .9, 1.47, -.055 - .03 * rank)); key.push(V(u * 1.15, 1.36, -.085 - .03 * rank)); key.push(V(u * 1.3, .95, -.13)); }
    const cv = new THREE.CatmullRomCurve3(key, false, 'centripetal'); const pts = cv.getSpacedPoints(80); const seg = L / (NP - 1); let acc = 0; for (let i = 1; i < pts.length && P.length < NP; i++) { let d = pts[i].distanceTo(pts[i - 1]); acc += d; if (acc >= seg) { P.push(pts[i].clone()); acc = 0; } } while (P.length < NP) P.push(P[P.length - 1].clone().add(V(0, -seg, 0)));
    guides.push({ P, L, seg, rank, right, a: s.a, n: s.n });
  }
  const N = guides.length, X = new Float64Array(N * NP * 3), Pv = new Float64Array(N * NP * 3); guides.forEach((q, i) => q.P.forEach((p, j) => { X[(i * NP + j) * 3] = p.x; X[(i * NP + j) * 3 + 1] = p.y; X[(i * NP + j) * 3 + 2] = p.z; })); Pv.set(X);
  const offs = guides.map(q => .003 + .023 * q.rank); const DT = 1 / 60, SUB = 520;
  for (let st = 0; st < SUB; st++) { const damp = st < 120 ? .90 : .95;
    for (let i = 0; i < N; i++) { const q = guides[i]; for (let j = 1; j < NP; j++) { const k = (i * NP + j) * 3; for (let c = 0; c < 3; c++) { const v = (X[k + c] - Pv[k + c]) * damp; Pv[k + c] = X[k + c]; X[k + c] += v; } X[k + 1] -= 9.8 * DT * DT * .35; if (q.right) { const t = j / NP; if (t > .3) X[k + 2] += .000018; } }
      for (let it = 0; it < 6; it++) {
        for (let j = 0; j < NP - 1; j++) { const a = (i * NP + j) * 3, b = a + 3; let dx = X[b] - X[a], dy = X[b + 1] - X[a + 1], dz = X[b + 2] - X[a + 2]; const l = Math.hypot(dx, dy, dz) || 1e-9; const f = (l - q.seg) / l; const wa = j === 0 ? 0 : .45; const wb = 1 - wa; X[a] += dx * f * wa; X[a + 1] += dy * f * wa; X[a + 2] += dz * f * wa; X[b] -= dx * f * wb; X[b + 1] -= dy * f * wb; X[b + 2] -= dz * f * wb; }
        for (let j = 1; j < NP - 1; j++) { const a = (i * NP + j - 1) * 3, m = a + 3, b = a + 6; const s = j < 6 ? .22 : .06; for (let c = 0; c < 3; c++) { const d = (X[a + c] + X[b + c]) * .5 - X[m + c]; X[m + c] += d * s; if (j > 1) X[a + c] -= d * s * .5; X[b + c] -= d * s * .5; } }
        for (let j = 1; j < NP; j++) { const k = (i * NP + j) * 3; const cloth = X[k + 1] < 1.29 ? .007 : 0; const o = offs[i] * Math.min(1, j / 5) + cloth + .0015; const d = S.s(X[k], X[k + 1], X[k + 2]); if (d < o) { S.grad(X[k], X[k + 1], X[k + 2], g); const e = o - d; X[k] += g[0] * e; X[k + 1] += g[1] * e; X[k + 2] += g[2] * e; const fr = .35; for (let c = 0; c < 3; c++) Pv[k + c] += (X[k + c] - Pv[k + c]) * fr; } }
      } }
    // 毛束同士の軽い反発(格子密度)で厚みを保つ
    if (st % 4 === 0 && st > 60) { const H = .016, m = new Map(); for (let i = 0; i < N; i++) for (let j = 8; j < NP; j++) { const k = (i * NP + j) * 3; const key = Math.floor(X[k] / H) * 73856093 ^ Math.floor(X[k + 1] / H) * 19349663 ^ Math.floor(X[k + 2] / H) * 83492791; let c = m.get(key); if (!c) m.set(key, c = [0, 0, 0, 0]); c[0]++; c[1] += X[k]; c[2] += X[k + 1]; c[3] += X[k + 2]; } for (let i = 0; i < N; i++) for (let j = 8; j < NP; j++) { const k = (i * NP + j) * 3; const c = m.get(Math.floor(X[k] / H) * 73856093 ^ Math.floor(X[k + 1] / H) * 19349663 ^ Math.floor(X[k + 2] / H) * 83492791); if (c[0] < 7) continue; const e = Math.min(1, (c[0] - 6) / 24) * .05; X[k] += (X[k] - c[1] / c[0]) * e; X[k + 2] += (X[k + 2] - c[3] / c[0]) * e; } }
  }
  guides.forEach((q, i) => { q.P = q.P.map((_, j) => V(X[(i * NP + j) * 3], X[(i * NP + j) * 3 + 1], X[(i * NP + j) * 3 + 2])); });
}
// ガイド → 子毛。房ごとの大きな波 + 小房 + ほつれ
const grow = (q, count, o = {}) => {
  const M = o.M || 42; const P = resample(q.P, M); const T = P.map((p, i) => P[Math.min(M - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize()); const U = [], W = []; let u = V(0, 0, 1).cross(T[0]).normalize(); if (u.lengthSq() < .1) u = V(1, 0, 0); for (let i = 0; i < M; i++) { u.addScaledVector(T[i], -u.dot(T[i])).normalize(); U.push(u.clone()); W.push(T[i].clone().cross(u)); }
  const ph = o.ph ?? R() * 6.28, wl = o.wl ?? lerp(.092, .128, R()), amp = (o.amp ?? .0105) * lerp(.80, 1.30, R()), hel = R() < .5 ? 1 : -1; const rad = o.rad ?? .0095; const nSub = o.sub ?? 5; const subs = Array.from({ length: nSub }, () => ({ a: R() * 6.28, r: Math.sqrt(R()) * .72, p: RN() * .5, l: lerp(.86, 1.03, R()) }));
  for (let c = 0; c < count; c++) { const sb = subs[Math.floor(R() * nSub)]; const fly = R() < (o.fly ?? .05); const a = R() * 6.28, r = Math.sqrt(R()); const rx = Math.cos(a) * r, ry = Math.sin(a) * r; const len = sb.l * lerp(.9, 1.0, R()) * (fly ? lerp(.45, .95, R()) : 1); const f1 = RN(), f2 = RN(), f3 = R() * 6.28; const out = [];
    for (let i = 0; i < M; i++) { const t = i / (M - 1) * len; const fi = t * (M - 1); const k = Math.min(M - 2, Math.floor(fi)), f = fi - k; const p = P[k].clone().lerp(P[k + 1], f); const s = t * q.L; const w = ss(o.wa ?? .05, o.wb ?? .20, s) * (o.wk ?? 1); const irr = o.irr || 0; const th = ph + sb.p * (.22 + irr * .55) + s / wl * 6.2832 + irr * (1.1 * Math.sin(s * 34 + ph * 2) + .5 * Math.sin(s * 71 + sb.a));
      const spread = ss(0, .07, s); const root = 1 - spread; const cr = rad * lerp(1.0, .55, ss(.25, 1, t)) * (1 + .25 * Math.sin(s * 40 + ph)); const sr = cr * .36 * lerp(1, .45, ss(.4, 1, t));
      let ox = Math.cos(sb.a) * sb.r * cr * spread + rx * lerp(rad * 1.0, sr, spread), oy = Math.sin(sb.a) * sb.r * cr * spread + ry * lerp(rad * 1.0, sr, spread); if (o.rs) { const b = Math.exp(-s / .022) * o.rs; ox += rx * b; oy += ry * b * .35; } const ga = 1 + irr * (.35 * Math.sin(s * 47 + ph) + .5 * ss(.02, .14, s) - .35); ox += Math.cos(th) * amp * w * ga; oy += Math.sin(th) * amp * .62 * w * ga;
      const fz = (fly ? .010 : .0009) * ss(0, .3, s); ox += (f1 * Math.sin(s * 31 + f3) + .4 * Math.sin(s * 90 + f3 * 3)) * fz; oy += (f2 * Math.cos(s * 27 + f3) + .4 * Math.cos(s * 83 + f3 * 5)) * fz;
      p.addScaledVector(U[k], ox).addScaledVector(W[k], oy); const lim = (p.y < 1.29 ? .0075 : .0012) + .0006 * r; const d = S.s(p.x, p.y, p.z); if (d < lim && i > 0) { S.grad(p.x, p.y, p.z, g); p.x += g[0] * (lim - d); p.y += g[1] * (lim - d); p.z += g[2] * (lim - d); } out.push(p); }
    // 飛び毛は折れ線に見えないよう、ならしてから点を倍に増やす
    let q2 = out; if (fly) { for (let it = 0; it < 4; it++) q2 = q2.map((p, i, A) => i && i < A.length - 1 ? p.clone().multiplyScalar(.5).addScaledVector(A[i - 1], .25).addScaledVector(A[i + 1], .25) : p); q2 = new THREE.CatmullRomCurve3(q2).getPoints(M * 2); }
    strands.push({ pts: q2, k: o.k ?? 3 }); }
};
for (const q of guides) grow(q, 25, { amp: .0125 + .005 * q.rank, ph: (q.right ? 1 : 4) + q.P[0].x * 25 + RN() * .42 });
// --- おくれ毛
const tend = (pr, side, L, off, cnt, amp) => { const p0 = toP(pr); shell(p0, .001); const P = [p0]; const d0 = dirP(V(side * .5, -.2, .55)).normalize(); let p = p0.clone(), d = d0.clone(); const st = L / 30; for (let i = 0; i < 30; i++) { d.lerp(V(side * .10, -1, off), .13).normalize(); p = p.clone().addScaledVector(d, st); const dd = S.s(p.x, p.y, p.z), lim = .0055; if (dd < lim) { S.grad(p.x, p.y, p.z, g); p.x += g[0] * (lim - dd); p.y += g[1] * (lim - dd); p.z += g[2] * (lim - dd); } P.push(p.clone()); } grow({ P, L }, cnt, { k: 4, rad: .0036, sub: 7, amp, fly: .20, M: 72, wl: .052, wa: .012, wb: .085, irr: 1, rs: .0075 }); };
for (const s of [1, -1]) { tend(V(s * .0665, 1.570, .092), s, .205, .06, 78, .0098); tend(V(s * .0695, 1.556, .080), s, .16, .02, 52, .0086); tend(V(s * .060, 1.586, .106), s, .12, .1, 24, .0064); }
// 出力
let n = 0; for (const s of strands) n += s.pts.length; const pos = new Float32Array(n * 3), meta = new Float32Array(n * 2), len = new Uint16Array(strands.length); let k = 0; strands.forEach((s, i) => { len[i] = s.pts.length; s.pts.forEach((p, j) => { pos[k * 3] = p.x; pos[k * 3 + 1] = p.y; pos[k * 3 + 2] = p.z; k++; }); }); const kind = Uint16Array.from(strands.map(s => s.k)); const cn = [0, 0, 0, 0, 0, 0]; strands.forEach(s => cn[s.k]++);
if (pos.some(x => !isFinite(x))) throw new Error('NaN'); console.log('strands', strands.length, 'points', n, 'kinds', cn.join(), 'ring', ringLen.toFixed(3), per);
const rp2 = []; for (let i = 0; i < RN_; i += 6) rp2.push(...ring[i].toArray(), ...rN[i].toArray());
writePack('public/hair.bin', { hair: { attrs: { pos: { a: pos, n: 3, q: 'q16' }, len: { a: len, q: 'u16' }, kind: { a: kind, q: 'u16' } }, meta: { ring: rp2.map(x => +x.toFixed(5)) } } });
