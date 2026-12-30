/* やわらかい実のシミュレーション。DOM/GL に依存しない（Node でも同じものを測る）。
   各頂点は2つのばねで動く:
     全身モード  … 実全体のアフィン変形（伸び・つぶれ・ゆれ）。遅く、長くゆれる。
     局所モード  … 全身の変形から外れたへこみ・つの。速く、すぐ収まる。
   それに体積を保つ圧力（へこんだぶん、横がふくらむ）と、指・地面・隣の実の拘束がかかる。 */
(function (root) {
'use strict';

/* ---- 手ざわりを決める値。目標値との対応は PROGRESS.md の F1〜F6 ---- */
const FEEL = {
  bodyHz: 4.4,      // F4c 全身のゆれの速さ（大きさ1のとき）
  bodyZeta: 0.086,  // F4d おさまるまで
  localHz: 7.35,    // F4a へこみが返る速さ
  localZeta: 0.42,  // F4b 行き過ぎ量
  sink1: 0.16, sinkT1: 0.028,  // F3a/F3c 触れた瞬間の沈み
  sink2: 0.175, sinkT2: 0.3,   // F3b じわっと入るぶん
  volume: 0.7,      // F5 横へのふくらみ（体積を保とうとする圧力）
  squash: 1.35,     // F7 押した向きに全身がつぶれる割合（沈みを「見える」変化にする）
  brake: 0.34,      // F4b 離した瞬間に残す粘り（最初の一振りの行き過ぎを決める）
  holdZeta: 2.9,    // F2 ひっぱっている間だけ身が粘る（離すと bodyZeta に戻って弾む）
  holdSoft: 0.18,   // F2 ひっぱっている間、全身がどれだけ付いて来やすいか（小さいほど付いて来る）
  fade: 0.038,      // F4b 離した直後の粘りが抜ける時間（最初の一振りだけ抑え、余韻は残す）
  grab: 0.62,       // F1 指への吸いつき（1サブステップで詰める割合）
  skin: 0.30,       // 隣の頂点に引きずられる強さ（つのの丸さ）
  /* ---- 重さ感。[軽い W=0, 重い W=1]。目標との対応は METHOD2.md の W1〜W7 ---- */
  fallG: [11, 30.5], fallV: [6, 40],     // W1 落ちる速さ：引かれる強さと、空気で頭打ちになる速さ
  landSink: [0.145, 0.44],               // W2 着地で縮む割合（1.5R から落とした時）
  landHz: [1.06, 0.50],                  // W3 沈んで返る速さ（bodyHz の何倍か。戻り速度は第1弾の量と連動する）
  landZeta: [0.12, 0.50],                // W3 沈みが消えるまでの粘り
  bounce: 0.89,                          // W4 はね返る速さの割合（軽い時。重いほど減って0）
  sag: [0, 0.09],                        // W5 置いた時の平たさ
  lift: [1.05, 1.20], hang: [0.66, 0.76], carry: [15, 8], // 持ち上がるまでの伸び、ぶら下がりの長さ、指への付いて来かた
  side: [9, 0, 0],                       // 画面の横のふち（横はば = a + b×高さ + c×奥行き）
  roof: [9, 0],                          // 画面の上のふち（高さ = a + b×奥行き）。game.js がカメラに合わせて入れる
  inert: 0.55                            // 運んでいる時、身が遅れてゆれる強さ
};
const DT = 1 / 240;

/* ---- 正二十面体を f 分割した球 ---- */
function icosphere(f) {
  const t = (1 + Math.sqrt(5)) / 2;
  const V = [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]];
  const F = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
             [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const pos = [], tri = [], map = new Map();
  const add = (x, y, z) => {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const k = Math.round(x * 5e3) + '_' + Math.round(y * 5e3) + '_' + Math.round(z * 5e3);
    let i = map.get(k);
    if (i === undefined) { i = pos.length / 3; map.set(k, i); pos.push(x, y, z); }
    return i;
  };
  for (const [a, b, c] of F) {
    const A = V[a], B = V[b], C = V[c], id = [];
    for (let i = 0; i <= f; i++) { id.push([]); for (let j = 0; j <= f - i; j++) {
      const k = f - i - j;
      id[i].push(add((A[0]*k + B[0]*i + C[0]*j) / f, (A[1]*k + B[1]*i + C[1]*j) / f, (A[2]*k + B[2]*i + C[2]*j) / f));
    } }
    for (let i = 0; i < f; i++) for (let j = 0; j < f - i; j++) {
      tri.push(id[i][j], id[i+1][j], id[i][j+1]);
      if (j < f - i - 1) tri.push(id[i+1][j], id[i+1][j+1], id[i][j+1]);
    }
  }
  return { dir: new Float32Array(pos), tri: new Uint16Array(tri), n: pos.length / 3 };
}

const ICO = icosphere(12), N = ICO.n, DIR = ICO.dir, TRI = ICO.tri;
const NB = new Uint16Array(N * 6);
(function () {
  const s = Array.from({ length: N }, () => new Set());
  for (let i = 0; i < TRI.length; i += 3) { const a = TRI[i], b = TRI[i+1], c = TRI[i+2]; s[a].add(b).add(c); s[b].add(a).add(c); s[c].add(a).add(b); }
  for (let i = 0; i < N; i++) { const l = [...s[i]]; while (l.length < 6) l.push(i); for (let k = 0; k < 6; k++) NB[i*6+k] = l[k]; }
})();

/* 方向 → 最寄り頂点。断面の生成と、実どうし・グミとの当たりに使う */
const LUTN = 48, LUT = new Uint16Array(LUTN * LUTN);
function octDir(u, v) { // [-1,1]^2 → 単位方向
  let x = u, z = v, y = 1 - Math.abs(u) - Math.abs(v);
  if (y < 0) { const ox = x; x = (1 - Math.abs(z)) * (x < 0 ? -1 : 1); z = (1 - Math.abs(ox)) * (z < 0 ? -1 : 1); }
  const l = Math.hypot(x, y, z); return [x / l, y / l, z / l];
}
function nearest(x, y, z) {
  const l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; let u = x / l, v = z / l;
  if (y < 0) { const ou = u; u = (1 - Math.abs(v)) * (u < 0 ? -1 : 1); v = (1 - Math.abs(ou)) * (v < 0 ? -1 : 1); }
  const i = Math.min(LUTN - 1, (u * 0.5 + 0.5) * LUTN | 0), j = Math.min(LUTN - 1, (v * 0.5 + 0.5) * LUTN | 0);
  return LUT[j * LUTN + i];
}
(function () {
  let cur = 0;
  for (let j = 0; j < LUTN; j++) for (let i = 0; i < LUTN; i++) {
    const d = octDir((i + .5) / LUTN * 2 - 1, (j + .5) / LUTN * 2 - 1);
    let best = cur, bd = DIR[cur*3]*d[0] + DIR[cur*3+1]*d[1] + DIR[cur*3+2]*d[2], moved = true;
    while (moved) { moved = false; for (let k = 0; k < 6; k++) { const m = NB[best*6+k], q = DIR[m*3]*d[0] + DIR[m*3+1]*d[1] + DIR[m*3+2]*d[2]; if (q > bd + 1e-7) { bd = q; best = m; moved = true; break; } } }
    LUT[j * LUTN + i] = cur = best;
  }
})();

const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const mixW = (p, w) => p[0] + (p[1] - p[0]) * w, expW = (p, w) => p[0] * Math.pow(p[1] / p[0], w);
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

function volume(p) {
  let v = 0;
  for (let i = 0; i < TRI.length; i += 3) {
    const a = TRI[i]*3, b = TRI[i+1]*3, c = TRI[i+2]*3;
    v += p[a] * (p[b+1]*p[c+2] - p[b+2]*p[c+1]) + p[a+1] * (p[b+2]*p[c] - p[b]*p[c+2]) + p[a+2] * (p[b]*p[c+1] - p[b+1]*p[c]);
  }
  return v / 6;
}
const VOL1 = volume(DIR);
/* 皮の折れをのばす。中心から見て面が裏返りかけた所だけを、まわりの平均と「球の上の本来の向き」へ寄せる。折れた皮を形に染みこませたり、断面にしたりしないため */
const DET0 = new Float32Array(TRI.length / 3), MARK = new Uint8Array(N);
function creased(p) { let n = 0; MARK.fill(0); for (let i = 0; i < TRI.length; i += 3) { const a = TRI[i]*3, b = TRI[i+1]*3, c = TRI[i+2]*3, ax = p[a], ay = p[a+1], az = p[a+2], bx = p[b], by = p[b+1], bz = p[b+2], cx = p[c], cy = p[c+1], cz = p[c+2];
    const D = ax*(by*cz - bz*cy) + ay*(bz*cx - bx*cz) + az*(bx*cy - by*cx), L = (ax*ax + ay*ay + az*az) * (bx*bx + by*by + bz*bz) * (cx*cx + cy*cy + cz*cz), k = DET0[i/3]; if (D <= 0 || D*D < k*k*L) { MARK[TRI[i]] = MARK[TRI[i+1]] = MARK[TRI[i+2]] = 1; n++; } } return n; }
for (let i = 0; i < TRI.length; i += 3) { const a = TRI[i]*3, b = TRI[i+1]*3, c = TRI[i+2]*3; DET0[i/3] = .12 * (DIR[a]*(DIR[b+1]*DIR[c+2] - DIR[b+2]*DIR[c+1]) + DIR[a+1]*(DIR[b+2]*DIR[c] - DIR[b]*DIR[c+2]) + DIR[a+2]*(DIR[b]*DIR[c+1] - DIR[b+1]*DIR[c])); }
const EVEN = 5, ROUND = .008, UD = new Float32Array(N * 4);
function polar(p) { for (let i = 0, j = 0; i < N*3; i += 3, j += 4) { const l = Math.sqrt(p[i]*p[i] + p[i+1]*p[i+1] + p[i+2]*p[i+2]) || 1e-6; UD[j] = p[i]/l; UD[j+1] = p[i+1]/l; UD[j+2] = p[i+2]/l; UD[j+3] = l; } }
/* 引きずられて片寄った点を、形は変えずに、球の上の均等な並びへ少しもどす。点を動かした先の「中心からの距離」を、まわりの傾きから読む。片寄ったまま育つと、皮がかくばって折れる */
function even(p, k) { polar(p); for (let j = 0; j < N; j++) { const o = j*4, i = j*3, x = UD[o], y = UD[o+1], z = UD[o+2], r = UD[o+3]; let a = 1e-5, b = 0, c = 0, d = 1e-5, e = 0, f = 1e-5, u = 0, v = 0, w = 0, lo = r, hi = r;
    for (let h = 0; h < 6; h++) { const n = NB[j*6+h]*4, X = UD[n]-x, Y = UD[n+1]-y, Z = UD[n+2]-z, R = UD[n+3]; a += X*X; b += X*Y; c += X*Z; d += Y*Y; e += Y*Z; f += Z*Z; u += X*(R-r); v += Y*(R-r); w += Z*(R-r); if (R < lo) lo = R; if (R > hi) hi = R; }
    const A = d*f - e*e, B = c*e - b*f, C = b*e - c*d, D = 1 / (a*A + b*B + c*C), gx = (A*u + B*v + C*w)*D, gy = (B*u + (a*f - c*c)*v + (b*c - a*e)*w)*D, gz = (C*u + (b*c - a*e)*v + (a*d - b*b)*w)*D;
    let X = x + (DIR[i]-x)*k, Y = y + (DIR[i+1]-y)*k, Z = z + (DIR[i+2]-z)*k; const l = 1 / Math.sqrt(X*X + Y*Y + Z*Z); X *= l; Y *= l; Z *= l; const q = clamp(r + gx*(X-x) + gy*(Y-y) + gz*(Z-z), lo, hi); p[i] = X*q; p[i+1] = Y*q; p[i+2] = Z*q; }
  /* となりとの段差がきつい所だけ、なだらかに（かどを作らない） */
  for (let n = 0; n < 2; n++) { polar(p); for (let j = 0; j < N; j++) { let s = 0; for (let h = 0; h < 6; h++) s += UD[NB[j*6+h]*4+3]; const r = UD[j*4+3], c = s/6 - r, t = ROUND*r; if (c > t || c < -t) { const f = 1 + (c > 0 ? c - t : c + t)*.6/r, i = j*3; p[i] *= f; p[i+1] *= f; p[i+2] *= f; } } } }
function unfold(p, most) { let k = 0; for (; k < most && creased(p); k++) { const g = k < 24 ? .02 : .20; /* 向きだけを、まわりの平均へほぐす。中心からの距離（つのの高さ）は残す。それでも残る折れは、球の上の本来の向きへもどす */
  polar(p); for (let j = 0; j < N; j++) if (MARK[j]) { const i = j*3, o = j*4; let x = 0, y = 0, z = 0, r = 0; for (let h = 0; h < 6; h++) { const e = NB[j*6+h]*4; x += UD[e]; y += UD[e+1]; z += UD[e+2]; r += UD[e+3]; }
    x = UD[o]*.4 + x*.1 + DIR[i]*g; y = UD[o+1]*.4 + y*.1 + DIR[i+1]*g; z = UD[o+2]*.4 + z*.1 + DIR[i+2]*g; const l = (UD[o+3]*.994 + r*.001) / Math.sqrt(x*x + y*y + z*z); p[i] = x*l; p[i+1] = y*l; p[i+2] = z*l; } } return k; }

class Soft {
  constructor() {
    this.q = new Float32Array(DIR);        // もとの形（触ると変わる＝塑性）
    this.x = new Float32Array(N * 3); this.v = new Float32Array(N * 3); this.nor = new Float32Array(DIR);
    this.hx = 0; this.hz = 0; this.hy = 0; // もとの形の中心（ワールド）
    this.S = 1; this.vS = 0; this.St = 1;  // 大きさ・その速度・目標
    this.contacts = []; this.m = [0, 0, 0]; this.vol = 1; this.awake = 1; this.energy = 0;
    this.minY = -1; this.puff = 0; this.held = 0; this.shapeDirty = true; this.feel = FEEL;
    this.W = 0; this.fy = 0; this.fv = [0, 0, 0]; this.air = false; this.z = 0; this.zv = 0; this.reb = 0; this.hit = 0; this.canLift = true; this.buoy = 0; this.lifted = false; this.lim = [5.7, -4.3, 3.6]; // 重さ・浮いた高さ・動く速さ・着地のつぶれ
    this.rest(); this.place();
  }
  reset(S) { this.q.set(DIR); this.S = this.St = S; this.vS = 0; this.contacts.length = 0; this.v.fill(0); this.puff = 0; this.held = 0; this.fy = 0; this.fv = [0, 0, 0]; this.air = this.lifted = false; this.buoy = 0; this.z = this.sag(); this.zv = this.reb = this.hit = 0; this.rest(); this.place(); this.awake = 1; }
  sag() { return this.feel.sag[0] + (this.feel.sag[1] - this.feel.sag[0]) * Math.pow(this.W, 1.6); }
  /* 置ける横はば。手前ほどせまい（画面の外へ出さない） */
  wide(z, r = .93*this.S, least = 3.3) { const e = FEEL.side; return clamp(e[0] + e[1]*this.S + e[2]*z - r, least, this.lim[0]); }
  /* 体ごと動かす（形は変えない） */
  shift(dx, dy, dz) {
    const { x, lim } = this; const top = Math.max(.3, Math.min(3.4, FEEL.roof[0] + FEEL.roof[1]*this.hz - 1.9*this.S)); if (this.fy + dy < 0) dy = -this.fy; if (dy > 0 && this.fy + dy > top) dy = Math.max(0, top - this.fy);
    dz = clamp(this.hz + dz, lim[1], lim[2]) - this.hz; const lx = this.wide(this.hz + dz); dx = clamp(this.hx + dx, -lx, lx) - this.hx;
    this.hx += dx; this.hz += dz; this.fy += dy; for (let i = 0; i < N*3; i += 3) { x[i] += dx; x[i+1] += dy; x[i+2] += dz; }
    for (const c of this.contacts) { c.p0[0] += dx; c.p0[1] += dy; c.p0[2] += dz; c.d[0] -= dx; c.d[1] -= dy; c.d[2] -= dz; c.off[0] += dx; c.off[1] += dy; c.off[2] += dz; }
    this.m[0] += dx; this.m[1] += dy; this.m[2] += dz;
  }
  /* 持ち上げる・落ちる・着地する。体の枠（hx, fy, hz）の動きと、着地のつぶれ z だけを扱う */
  weight(dt) {
    const F = this.feel, W = this.W, S = this.S, fv = this.fv, { x, v } = this; let n = 0, ex = 0, ey = 0, ez = 0;
    if (this.canLift) for (const c of this.contacts) { const D = Math.hypot(...c.d); /* 上へひっぱると持ち上がる。横へは、砂にとどまってのびる（第1弾の「ひっぱった形のまま育つ」を守る）。うんと遠くまで引けば横でも抜ける */ if (!c.carry && D > mixW(F.lift, W) * S * (1 + 1.05*(1 - clamp(c.d[1]/D * 1.45, 0, 1)))) { c.carry = true; if (!this.lifted) this.lifted = true; }
      if (c.carry) { const k = Math.max(0, 1 - mixW(F.hang, W) * S / (D + 1e-6)); n++; ex += c.d[0]*k; ey += c.d[1]*k; ez += c.d[2]*k; } }
    if (n) { const k = mixW(F.carry, W) / n, a = Math.min(1, dt * 26), g = [ex*k, ey*k, ez*k]; this.air = false; this.reb = 0; for (let j = 0; j < 3; j++) { const d = (g[j] - fv[j]) * a, q = d * F.inert; fv[j] += d; if (q) for (let i = j; i < N*3; i += 3) v[i] -= q; } }
    else if (this.buoy > 0) { this.air = false; this.reb = 0; fv[1] += ((this.buoy - this.fy) * 70 - fv[1] * 7) * dt; const q = Math.exp(-dt * 1.2); fv[0] *= q; fv[2] *= q; }
    else if (this.fy > 0 || this.air) { const G = mixW(F.fallG, W), q = Math.exp(-dt * (1.6 - 1.2*W)); this.air = true; fv[1] += (-G - fv[1] * G / expW(F.fallV, W)) * dt; fv[0] *= q; fv[2] *= q; }
    else { const q = Math.exp(-dt * (3 + 13*W)); fv[0] *= q; fv[2] *= q; fv[1] = 0; if (Math.abs(fv[0]) + Math.abs(fv[2]) < .02) fv[0] = fv[2] = 0; }
    if (fv[0] || fv[1] || fv[2]) { this.shift(fv[0]*dt, fv[1]*dt, fv[2]*dt); if (Math.abs(this.hx) >= this.wide(this.hz) - 1e-6 && fv[0]*this.hx > 0) fv[0] *= -.4; if (this.hz <= this.lim[1] || this.hz >= this.lim[2]) fv[2] *= -.4; }
    const w = 6.2832 * F.bodyHz * expW(F.landHz, W) / Math.sqrt(Math.max(.5, S)), ze = mixW(F.landZeta, W), z0 = this.air || this.fy > .02 ? -.03 * Math.min(1, Math.abs(fv[1]) / 6) : this.sag(), zo = this.z;
    if (this.air && this.fy <= 0 && fv[1] < 0) { // 着地：落ちてきた勢いを、つぶれに変える
      const vi = -fv[1], ref = 4.1 + 4.56*W, pk = Math.min(.5, mixW(F.landSink, Math.pow(W, 1.45)) * Math.pow(vi / ref, .8)); this.air = false; this.hit = Math.max(this.hit, vi);
      this.zv = pk * w * Math.exp(ze * (1.5 - .58*ze)); this.reb = vi > 1.1 ? vi * F.bounce * Math.pow(1 - W, 1.08) : 0; if (this.reb <= .5) this.reb = 0; fv[1] = 0; const kick = Math.min(1.1, vi * .10); for (let i = 1; i < N*3; i += 3) v[i] -= kick * Math.min(1, (x[i] - this.fy) / S); }
    this.zv += (-w*w * (this.z - z0) - 2*ze*w * this.zv) * dt; this.z = clamp(this.z + this.zv*dt, -.22, .55);
    if (this.reb > .5 && this.zv < 0 && this.z <= z0 + .02) { fv[1] = this.reb; this.reb = 0; this.air = true; this.fy = 1e-4; }
    if (this.z !== zo) { const ky = (1 - this.z) / (1 - zo), kx = Math.pow(ky, -.42), { hx, hz, fy } = this; for (let i = 0; i < N*3; i += 3) { x[i] = hx + (x[i] - hx)*kx; x[i+1] = fy + (x[i+1] - fy)*ky; x[i+2] = hz + (x[i+2] - hz)*kx; } }
    return this.air || n > 0 || this.buoy > 0 || Math.abs(this.z - z0) + Math.abs(this.zv) * .02 > .0006 || fv[0] !== 0 || fv[2] !== 0;
  }
  /* もとの形が変わったときに、当てはめ用の量を作り直す */
  rest() {
    const q = this.q; let mx = 0, my = 0, mz = 0, lo = 9;
    for (let i = 0; i < N*3; i += 3) { mx += q[i]; my += q[i+1]; mz += q[i+2]; }
    mx /= N; my /= N; mz /= N;
    const k = Math.cbrt(VOL1 / Math.max(.2, volume(q)));
    let a = 0, b = 0, c = 0, d = 0, e = 0, f = 0;
    for (let i = 0; i < N*3; i += 3) {
      const x = q[i] = (q[i] - mx) * k, y = q[i+1] = (q[i+1] - my) * k, z = q[i+2] = (q[i+2] - mz) * k;
      if (y < lo) lo = y; a += x*x; b += x*y; c += x*z; d += y*y; e += y*z; f += z*z;
    }
    this.minY = lo;
    const A = d*f - e*e, B = c*e - b*f, C = b*e - c*d, D = 1 / (a*A + b*B + c*C);
    this.Qi = [A*D, B*D, C*D, (a*f - c*c)*D, (b*c - a*e)*D, (a*d - b*b)*D];
    this.shapeDirty = true;
  }
  place() { const { q, x, S } = this; this.hy = -this.minY * S * .95; const ky = 1 - this.z, b = Math.pow(ky, -.42) * S; for (let i = 0; i < N*3; i += 3) { x[i] = this.hx + q[i]*b; x[i+1] = this.fy + Math.max(0, this.hy + q[i+1]*S)*ky; x[i+2] = this.hz + q[i+2]*b; } this.normals(); this.m = [this.hx, this.fy + this.hy*ky, this.hz]; }
  normals(x = this.x, nor = this.nor) {
    nor.fill(0);
    for (let i = 0; i < TRI.length; i += 3) {
      const a = TRI[i]*3, b = TRI[i+1]*3, c = TRI[i+2]*3;
      const ux = x[b]-x[a], uy = x[b+1]-x[a+1], uz = x[b+2]-x[a+2], wx = x[c]-x[a], wy = x[c+1]-x[a+1], wz = x[c+2]-x[a+2];
      const nx = uy*wz - uz*wy, ny = uz*wx - ux*wz, nz = ux*wy - uy*wx;
      nor[a] += nx; nor[a+1] += ny; nor[a+2] += nz; nor[b] += nx; nor[b+1] += ny; nor[b+2] += nz; nor[c] += nx; nor[c+1] += ny; nor[c+2] += nz;
    }
    for (let i = 0; i < N*3; i += 3) { const l = 1 / (Math.sqrt(nor[i]*nor[i] + nor[i+1]*nor[i+1] + nor[i+2]*nor[i+2]) || 1); nor[i] *= l; nor[i+1] *= l; nor[i+2] *= l; }
  }
  /* 頂点 i のあたりをつまむ。ray = 視線方向 */
  grab(i, ray) {
    const { x, nor, S } = this, p = [x[i*3], x[i*3+1], x[i*3+2]], idx = [], w = [], o = [], R = .74 * S;
    for (let j = 0; j < N; j++) {
      const a = x[j*3]-p[0], b = x[j*3+1]-p[1], c = x[j*3+2]-p[2], d = Math.sqrt(a*a + b*b + c*c) / R;
      if (d < 1) { const f = 1 - d*d; idx.push(j); w.push(f*f*f); o.push(a, b, c); }
    }
    const n = [nor[i*3], nor[i*3+1], nor[i*3+2]];
    let k = [ray[0]*.70 - n[0]*.45, ray[1]*.70 - n[1]*.45 - .45, ray[2]*.70 - n[2]*.45]; const l = Math.hypot(...k); k = k.map(q => q / l);
    /* つぶれる軸：奥行き方向のへこみは画面では見えないので、画面に沿う向きへ寄せる */
    const e = (k[0]*ray[0] + k[1]*ray[1] + k[2]*ray[2]) * .8; let ax = [k[0]-ray[0]*e, k[1]-ray[1]*e, k[2]-ray[2]*e]; const la = Math.hypot(...ax); ax = ax.map(q => q / la);
    const c = { i, idx, w, o, p0: p, push: k, ax, n, t: 0, d: [0,0,0], off: [0,0,0], T: p.slice(), prev: p.slice(), carry: false, depth: 0, pull: 0, far: 0, alive: true };
    this.contacts.push(c); this.awake = 1; return c;
  }
  release(c) { c.alive = false; this.held = Math.max(this.held, this.feel.brake); const i = this.contacts.indexOf(c); if (i >= 0) this.contacts.splice(i, 1); for (let j = 0; j < 3; j++) this.fv[j] = clamp(this.fv[j], -7, j === 1 ? 5 : 7); this.awake = 1; }
  /* 爆風・はねたグミなどの衝撃 */
  impulse(px, py, pz, power, reach) {
    const { x, v } = this; this.awake = 1;
    for (let i = 0; i < N*3; i += 3) {
      const a = x[i]-px, b = x[i+1]-py, c = x[i+2]-pz, d = Math.sqrt(a*a + b*b + c*c) + .001, f = power * Math.exp(-d / reach) / d;
      v[i] += a*f; v[i+1] += b*f; v[i+2] += c*f;
    }
  }
  /* 指の今の位置（つまんだ点からのずれ d）を拘束の目標にする */
  aim(c, dt) {
    const F = this.feel, S = this.S; c.t += dt;
    const D = Math.hypot(c.d[0], c.d[1], c.d[2]), lim = .95 * S, room = .75 * S;
    const D2 = D <= lim ? D : lim + room * (1 - Math.exp(-(D - lim) / room)); // 伸びきるまでは指と1:1、その先は重くなる
    const g = D > 1e-6 ? D2 / D : 1, pull = c.pull = D2 / S, free = 1 - smooth(.12, .6, pull);
    const dep = c.depth = S * free * (F.sink1 * (1 - Math.exp(-c.t / F.sinkT1)) + F.sink2 * (1 - Math.exp(-c.t / F.sinkT2)));
    c.prev = c.T;
    c.T = [c.p0[0] + c.d[0]*g + c.push[0]*dep, c.p0[1] + c.d[1]*g + c.push[1]*dep, c.p0[2] + c.d[2]*g + c.push[2]*dep];
    if (c.T[1] < .12 * S) c.T[1] = .12 * S;
  }
  step(dt, others) {
    const { q, x, v, nor, S, Qi, contacts } = this, F = this.feel;
    /* 大きさは少し行き過ぎてから止まる（ぷくっ） */
    this.vS += ((this.St - this.S) * 420 - this.vS * 17) * dt; this.S += this.vS * dt; if (this.S < .02) { this.S = .02; this.vS = Math.max(0, this.vS); } const moving = this.weight(dt);
    const slow = 1 / Math.sqrt(Math.max(.5, S));                    // 大きい実ほどゆっくりゆれる
    const wb = 6.2832 * F.bodyHz * slow, wl = 6.2832 * F.localHz * slow;
    let pl = 0, sq = 0, X0 = 0, X1 = 0, X2 = 0;
    for (const c of contacts) { pl = Math.max(pl, c.far = Math.max(c.far, smooth(.04, .25, c.pull))); const u = F.squash * c.depth / S; if (u > sq) { sq = u; X0 = c.ax[0]; X1 = c.ax[1]; X2 = c.ax[2]; } }
    this.held += (pl - this.held) * Math.min(1, dt / (pl > this.held ? .05 : F.fade));
    const hd = this.held, kb = wb*wb * (contacts.length ? 1 + (F.holdSoft - 1) * hd : 1), db = 2 * (F.bodyZeta + (F.holdZeta - F.bodyZeta) * hd) * Math.sqrt(kb), kl = Math.max(0, wl*wl - kb), dl = Math.max(0, 2 * F.localZeta * wl - db);
    let mx = 0, my = 0, mz = 0, ux = 0, uy = 0, uz = 0, a0=0,a1=0,a2=0,a3=0,a4=0,a5=0,a6=0,a7=0,a8=0, b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0,b7=0,b8=0;
    const M = N * 3;
    for (let i = 0; i < M; i += 3) {
      const X = x[i], Y = x[i+1], Z = x[i+2], U = v[i], V = v[i+1], W = v[i+2], qx = q[i], qy = q[i+1], qz = q[i+2];
      mx += X; my += Y; mz += Z; ux += U; uy += V; uz += W;
      a0 += X*qx; a1 += X*qy; a2 += X*qz; a3 += Y*qx; a4 += Y*qy; a5 += Y*qz; a6 += Z*qx; a7 += Z*qy; a8 += Z*qz;
      b0 += U*qx; b1 += U*qy; b2 += U*qz; b3 += V*qx; b4 += V*qy; b5 += V*qz; b6 += W*qx; b7 += W*qy; b8 += W*qz;
    }
    mx /= N; my /= N; mz /= N; ux /= N; uy /= N; uz /= N; this.m[0] = mx; this.m[1] = my; this.m[2] = mz;
    const [q0, q1, q2, q3, q4, q5] = Qi;
    const A0 = a0*q0+a1*q1+a2*q2, A1 = a0*q1+a1*q3+a2*q4, A2 = a0*q2+a1*q4+a2*q5, A3 = a3*q0+a4*q1+a5*q2, A4 = a3*q1+a4*q3+a5*q4, A5 = a3*q2+a4*q4+a5*q5, A6 = a6*q0+a7*q1+a8*q2, A7 = a6*q1+a7*q3+a8*q4, A8 = a6*q2+a7*q4+a8*q5;
    const B0 = b0*q0+b1*q1+b2*q2, B1 = b0*q1+b1*q3+b2*q4, B2 = b0*q2+b1*q4+b2*q5, B3 = b3*q0+b4*q1+b5*q2, B4 = b3*q1+b4*q3+b5*q4, B5 = b3*q2+b4*q4+b5*q5, B6 = b6*q0+b7*q1+b8*q2, B7 = b6*q1+b7*q3+b8*q4, B8 = b6*q2+b7*q4+b8*q5;
    /* 圧力：へこんだぶんを、面の外向きに返す */
    const ky = 1 - this.z, bx = Math.pow(ky, -.42), fy = this.fy, Sx = S * bx; const V0 = VOL1 * S*S*S * ky*bx*bx, vol = this.vol = volumeRel(x, mx, my, mz) / V0;
    const pr = wb*wb * S * (F.volume * clamp(1 - vol, -.4, .4) + this.puff);
    const SA = -S * sq;   // 押された軸でつぶれる。横へのふくらみは体積の圧力がつくる
    this.hy = -this.minY * S * .95 * (1 - sq * X1 * X1);
    const hx = this.hx, hy = this.hy, hz = this.hz, sk = F.skin * wl*wl;
    let en = 0;
    for (let i = 0, n = 0; i < M; i += 3, n += 6) {
      const qx = q[i], qy = q[i+1], qz = q[i+2], X = x[i], Y = x[i+1], Z = x[i+2], U = v[i], V = v[i+1], W = v[i+2];
      const rx = mx + A0*qx + A1*qy + A2*qz - X, ry = my + A3*qx + A4*qy + A5*qz - Y, rz = mz + A6*qx + A7*qy + A8*qz - Z;
      const n0 = NB[n]*3, n1 = NB[n+1]*3, n2 = NB[n+2]*3, n3 = NB[n+3]*3, n4 = NB[n+4]*3, n5 = NB[n+5]*3;
      /* 皮：隣との相対変位をならす（もとの形の凹凸は残す） */
      const lx = (x[n0]+x[n1]+x[n2]+x[n3]+x[n4]+x[n5])/6 - X - S*((q[n0]+q[n1]+q[n2]+q[n3]+q[n4]+q[n5])/6 - qx);
      const ly = (x[n0+1]+x[n1+1]+x[n2+1]+x[n3+1]+x[n4+1]+x[n5+1])/6 - Y - S*((q[n0+1]+q[n1+1]+q[n2+1]+q[n3+1]+q[n4+1]+q[n5+1])/6 - qy);
      const lz = (x[n0+2]+x[n1+2]+x[n2+2]+x[n3+2]+x[n4+2]+x[n5+2])/6 - Z - S*((q[n0+2]+q[n1+2]+q[n2+2]+q[n3+2]+q[n4+2]+q[n5+2])/6 - qz);
      const pq = (qx*X0 + qy*X1 + qz*X2) * SA;
      const ax = kl*rx + kb*(hx + Sx*qx + X0*pq - X) + sk*20*lx + pr*nor[i]   - dl*(U - ux - B0*qx - B1*qy - B2*qz) - db*U;
      const ay = kl*ry + kb*(fy + (hy + S*qy)*ky + X1*pq - Y) + sk*20*ly + pr*nor[i+1] - dl*(V - uy - B3*qx - B4*qy - B5*qz) - db*V;
      const az = kl*rz + kb*(hz + Sx*qz + X2*pq - Z) + sk*20*lz + pr*nor[i+2] - dl*(W - uz - B6*qx - B7*qy - B8*qz) - db*W;
      const nu = U + ax*dt, nv = V + ay*dt, nw = W + az*dt; v[i] = nu; v[i+1] = nv; v[i+2] = nw;
    }
    for (let i = 0; i < M; i += 3) {
      x[i] += v[i]*dt; x[i+1] += v[i+1]*dt; x[i+2] += v[i+2]*dt;
      if (x[i+1] < 0) { x[i+1] = 0; if (v[i+1] < 0) v[i+1] = 0; v[i] *= .82; v[i+2] *= .82; }
      en += v[i]*v[i] + v[i+1]*v[i+1] + v[i+2]*v[i+2];
    }
    if (others) for (const o of others) if (o !== this) this.pushOut(o, dt);
    for (const c of contacts) {
      this.aim(c, dt);
      const { idx, w, o, T, prev } = c, vx = (T[0]-prev[0])/dt, vy = (T[1]-prev[1])/dt, vz = (T[2]-prev[2])/dt;
      for (let k = 0; k < idx.length; k++) {
        const i = idx[k]*3, a = F.grab * w[k];
        x[i] += (T[0] + o[k*3] - x[i]) * a; x[i+1] += (T[1] + o[k*3+1] - x[i+1]) * a; x[i+2] += (T[2] + o[k*3+2] - x[i+2]) * a;
        v[i] += (vx - v[i]) * a; v[i+1] += (vy - v[i+1]) * a; v[i+2] += (vz - v[i+2]) * a;
      }
    }
    this.energy = en / N;
    if (!(this.energy < 3e3)) { this.v.fill(0); if (!isFinite(this.S)) this.S = this.St; this.place(); this.energy = 0; } // 保険：発散したら、もとの形で立て直す
    if (contacts.length || Math.abs(this.vS) > .002 || moving || en / N > 2e-5) this.awake = 1; else this.awake = Math.max(0, this.awake - dt * 3);
  }
  /* 方向ごとの半径（ワールド長） */
  radius(dx, dy, dz) { const i = nearest(dx, dy, dz) * 3, a = this.x[i]-this.m[0], b = this.x[i+1]-this.m[1], c = this.x[i+2]-this.m[2]; return Math.sqrt(a*a + b*b + c*c); }
  pushOut(o, dt) {
    const dx = this.m[0]-o.m[0], dz = this.m[2]-o.m[2], reach = (this.S + o.S) * 1.7; if (dx*dx + dz*dz > reach*reach) return;
    const { x, v } = this, m = o.m, q2 = o.S * o.S * 3.6;
    for (let i = 0; i < N*3; i += 3) {
      const a = x[i]-m[0], b = x[i+1]-m[1], c = x[i+2]-m[2], d2 = a*a + b*b + c*c; if (d2 > q2) continue;
      const d = Math.sqrt(d2) + 1e-6, r = o.radius(a/d, b/d, c/d); if (d >= r) continue;
      const f = (r - d) * .32 / d; x[i] += a*f; x[i+1] += b*f; x[i+2] += c*f; v[i] += a*f*18; v[i+1] += b*f*18; v[i+2] += c*f*18; this.awake = 1;
    }
  }
  /* 塑性：今の形が、もとの形に染みこむ。rate[1/s] */
  creep(rate, dt, c) {
    const { q, x, m, S } = this, Sy = S*(1 - this.z), Sx = S*Math.pow(1 - this.z, -.42), A = 1 - Math.exp(-rate * dt), W = Soft.W; W.fill(.22); // つまんだ場所ほど強く、全体にも少し
    if (c) for (let k = 0; k < c.idx.length; k++) W[c.idx[k]] = .22 + .78 * Math.min(1, c.w[k] * 2.2);
    for (let i = 0; i < N*3; i += 3) {
      if (x[i+1] < .03) continue; const a = A * W[i/3];
      let X = q[i] + ((x[i]-m[0])/Sx - q[i])*a, Y = q[i+1] + ((x[i+1]-m[1])/Sy - q[i+1])*a, Z = q[i+2] + ((x[i+2]-m[2])/Sx - q[i+2])*a;
      const l = Math.sqrt(X*X + Y*Y + Z*Z), k = l > 1.9 ? 1.9/l : l < .5 ? .5/l : 1; q[i] = X*k; q[i+1] = Y*k; q[i+2] = Z*k;
    }
    /* とがりすぎないように、球からのずれだけを少しならす */
    for (let i = 0, n = 0; i < N*3; i += 3, n += 6) for (let k = 0; k < 3; k++) {
      let s = 0; for (let j = 0; j < 6; j++) { const h = NB[n+j]*3+k; s += q[h] - DIR[h]; }
      q[i+k] += (s/6 - (q[i+k] - DIR[i+k])) * Math.min(.5, A * W[i/3] * 1.1);
    }
    even(q, 1 - Math.exp(-EVEN * dt)); unfold(q, 10); this.rest();
  }
  /* 割れ口を作るための、折れのない写し */
  tidy() { const x = this.x.slice(), nor = new Float32Array(N*3), m = this.m; for (let i = 0; i < N*3; i++) x[i] -= m[i%3]; unfold(x, 80); for (let i = 0; i < N*3; i++) x[i] += m[i%3]; this.normals(x, nor); return { x, nor, m }; }
  /* 着地のつぶれが、もとの形に少し残る（落とすほど、おまんじゅう形になる） */
  flatten(a) { const q = this.q; for (let i = 0; i < N*3; i += 3) { q[i] *= 1 + a*.45; q[i+1] *= 1 - a; q[i+2] *= 1 + a*.45; } this.rest(); }
  /* ぶら下げている間、引いた向きへ、しずく形にのびる（生地をつまんで持ち上げた時の形） */
  droop(ax, a) { const q = this.q; let far = 0; for (let i = 0; i < N*3; i += 3) far = Math.max(far, q[i]*ax[0] + q[i+1]*ax[1] + q[i+2]*ax[2]); a *= clamp((1.52 - far) * 5, 0, 1); if (a <= 0) return;
    for (let i = 0; i < N*3; i += 3) { const h = q[i]*ax[0] + q[i+1]*ax[1] + q[i+2]*ax[2]; if (h <= 0) continue; const w = 1 - a*.75*Math.min(1.3, h), u = h*(1 + a) - h*w; for (let k = 0; k < 3; k++) q[i+k] = q[i+k]*w + ax[k]*u; } this.rest(); }
  /* もとの形を少し丸へ戻す（つつき育て） */
  rounder(a) { const q = this.q; for (let i = 0; i < N*3; i++) q[i] += (DIR[i] - q[i]) * a; this.rest(); }
}
Soft.W = new Float32Array(N);
function volumeRel(x, mx, my, mz) {
  let v = 0;
  for (let i = 0; i < TRI.length; i += 3) {
    const a = TRI[i]*3, b = TRI[i+1]*3, c = TRI[i+2]*3;
    const ax = x[a]-mx, ay = x[a+1]-my, az = x[a+2]-mz, bx = x[b]-mx, by = x[b+1]-my, bz = x[b+2]-mz, cx = x[c]-mx, cy = x[c+1]-my, cz = x[c+2]-mz;
    v += ax*(by*cz - bz*cy) + ay*(bz*cx - bx*cz) + az*(bx*cy - by*cx);
  }
  return v / 6;
}

const api = { Soft, FEEL, DT, N, DIR, TRI, NB, nearest, icosphere, clamp, smooth, mixW, unfold };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SOFT = api;
})(typeof window !== 'undefined' ? window : globalThis);
