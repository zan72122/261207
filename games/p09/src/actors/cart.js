// 姫の車と、しずくのびん。溜まった量は、びんの粒と荷の山そのもので見せる
import * as THREE from 'three';
import { staticMesh, U } from '../gfx/uber.js';
import { groundAt } from '../world/layout.js';
import { GB, curve } from '../geo/gb.js';
import { P, C, mix } from '../gfx/palette.js';
import { nest } from '../world/shop.js';
import { vesselGlass } from '../world/scenery.js';
import { KI, kindGeo } from '../goods/kinds.js';
import { audio } from '../audio.js';
import { goodsLike } from './inst.js';
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sm = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)); const angd = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
// びん：車の座標での置き場と、内側の寸法（粒の転がりはこの中で計算する）
const JP = [0, .375, -.89], JR = .200, JS = .455, JN = .118, JH = .585, BR = .0565, MAXN = 40;
// かごの敷き布の高さ。姫の側へゆるく上がる段になり、奥の品物も後ろから見える
const floorY = z => .712 + .125 * clamp((z + .45) / .9, 0, 1);
const jIn = y => y < JS ? JR : y < JS + .09 ? JR + (JN - JR) * Math.sin((y - JS) / .09 * PI / 2) : JN;
// 粒：まるみの強いしずく形。底は濃く、先は澄む
function bead() { const g = new GB(), a = C(.54, .15, 243), b = C(.71, .135, 226), c = C(.92, .06, 208), k = BR / .057; g.mat(b, 'water', .05, .26).lathe([[0, -.057, a], [.036, -.045, a], [.057, -.004, b], [.047, .030, b], [.020, .062, c], [0, .088, c]].map(([r, y, q]) => [r * k, y * k, q]), 7); g.mat(P.milk, 'plain', .2, .9); for (const s of [.7, 3.9]) { g.push().RY(s).T(0, .012, .0535).RX(-.25); g.begin(); const o = g.v(0, 0, .004, 0, 0, 1), r = [0, 1, 2, 3].map(i => g.v(Math.sin(i * PI / 2) * .009, Math.cos(i * PI / 2) * .016, 0, 0, 0, 1)); for (let i = 0; i < 4; i++) g.t(o, r[(i + 1) % 4], r[i]); g.pop(); } return g.build(); }
function body() {
  const g = new GB(); g.mat(P.woodL, 'wood', .8); g.push().T(0, .52, 0).S(1, 1, 1.28); nest(g, .50, .32, 12, 5); g.pop();
  { const ca = C(.89, .055, 72), cb = C(.80, .085, 48); g.mat(ca, 'cloth', .9); g.begin(); const R = [.0, .17, .31, .415, .445], N = 16, rows = R.map((e, i) => Array.from({ length: N + 1 }, (_, j) => { const a = j / N * 2 * PI, x = Math.sin(a) * e, z = Math.cos(a) * e * 1.28, k = i > 1 ? Math.sin(a * 8 + i) * .008 : 0; return g.v(x, floorY(z) - .006 + [0, .004, 0, .012, -.03][i] + k, z, -x * .9, 1, -z * .7 - .13, x, z, i === 3 ? cb : i === 2 && j % 2 ? mix(ca, cb, .35) : ca, i === 3 ? .95 : .84); })); for (let i = 0; i < 4; i++) for (let j = 0; j < N; j++) g.q(rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]); }
  g.mat(P.wood, 'wood', .8); for (const s of [-1, 1]) { g.at(s * .30, .46, -.13, q => q.box(.07, .07, 1.92, .016)); g.tube(curve([[s * .30, .46, .8], [s * .22, .5, 1.1], [s * .06, .62, 1.38]], 8), .03, 6); g.mat(P.gold, 'gold', .3).at(s * .30, .46, -1.10, q => q.sph(.043, .043, .03, 8, 5)); g.mat(P.wood, 'wood', .8); } for (const z of [-.45, .1, .5]) g.at(0, .48, z, q => q.box(.7, .05, .09, .012));
  g.mat(P.wickerD, 'wicker', .8); g.at(0, .62, 1.38, q => q.push().RX(1.2).torus(.045, .022, 10, 5).pop()); g.mat(P.wood, 'wood', .7); g.push().T(-.2, .62, 1.4).RZ(PI / 2).cyl(.022, .022, .4, 7).pop(); g.mat(P.woodD, 'wood', .8); g.push().T(-.56, .36, -.05).RZ(-PI / 2).cyl(.035, .035, 1.12, 7).pop();
  // びんの受け台：縄で吊った板に、鳥の巣の輪
  g.mat(P.woodD, 'wood', .8); g.at(0, .335, JP[2], q => q.box(.56, .045, .50, .014)); g.mat(P.wickerD, 'wicker', .85); for (const s of [-1, 1]) for (const z of [-1.05, -.73]) g.tube([V(s * .255, .33, z), V(s * .30, .50, z)], .016, 5, { caps: false }); for (const s of [-1, 1]) for (const z of [-1.05, -.73]) g.at(s * .30, .46, z, q => q.push().RX(PI / 2).torus(.054, .012, 8, 4).pop()); g.mat(P.wicker, 'wicker', .85); g.at(0, .372, JP[2], q => q.torus(.222, .024, 18, 5)); g.mat(P.gold, 'gold', .3); g.at(0, .398, JP[2], q => q.torus(.219, .010, 18, 3));
  // 首に結んだ細い布と、樹脂の粒
  g.mat(P.rose, 'cloth', .8); const ny = JP[1] + JH - .045; g.at(0, ny, JP[2], q => q.torus(.134, .013, 14, 4)); for (const s of [-1, 1]) { g.push().T(0, ny, JP[2] - .145).RZ(s * 1.05).RX(.10); g.sph(.018, .046, .010, 6, 4); g.T(0, .035, -.004).sph(.024, .036, .012, 6, 4); g.pop(); g.tube(curve([[s * .008, ny, JP[2] - .15], [s * .028, ny - .05, JP[2] - .175], [s * .04, ny - .10, JP[2] - .195]], 4), t => .009 + t * .007, 4, { flat: .4 }); } g.mat(P.gold, 'gold', .3).at(0, ny, JP[2] - .152, q => q.sph(.019, .019, .014, 6, 4));
  return g.build();
}
function wheel(s) { const w = new GB(); w.push().RZ(PI / 2); w.mat(P.wood, 'wood', .75).torus(.36, .045, 24, 6); w.mat(P.wickerD, 'wicker', .8).torus(.392, .02, 24, 4); w.mat(P.woodL, 'wood', .75); for (let i = 0; i < 8; i++) { const a = i * PI / 4; w.tube([V(0, 0, 0), V(Math.sin(a) * .35, 0, Math.cos(a) * .35)], .02, 5, { caps: false }); } w.at(0, -.05, 0, q => q.cyl(.075, .075, .1, 10)); w.mat(P.gold, 'gold', .3).at(0, s > 0 ? -.075 : .04, 0, q => q.sph(.045, .035, .045, 8, 5)); w.pop(); return staticMesh(w.build()); }
function glass() { const g = new GB(); g.mat(C(.93, .03, 220), 'glass', .04).lathe([[0, .002], [.150, .002], [.190, .016], [.213, .05], [.215, .23], [.213, .42], [.200, .475], [.160, .520], [.131, .545], [.150, .580], [.156, .588], [.146, .594], [.122, .565]], 22); return g.build(); }
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), Sc = V(), Pv = V();
export class Cart {
  constructor(scene) {
    this.g = new THREE.Group(); scene.add(this.g); this.m = staticMesh(body()); this.g.add(this.m); this.wh = []; for (const s of [-1, 1]) { const m = wheel(s); m.position.set(s * .58, .41, -.05); this.g.add(m); this.wh.push(m); }
    this.jar = new THREE.Mesh(glass(), vesselGlass({ uFull: { value: -99 } })); this.jar.position.set(...JP); this.jar.renderOrder = 3; this.g.add(this.jar); this.dr = goodsLike(bead(), MAXN); this.dr.position.copy(this.jar.position); this.dr.castShadow = false; this.g.add(this.dr);
    for (let i = 0; i < MAXN; i++) { this.dr.iFx.setXY(i, -99, 1e4); const k = .93 + (i * 7 % 5) * .035; this.dr.iCol.setXYZW(i, k, k, k, 1); } // 波の合図では跳ねない
    // 粒：x,y,z 前回の x,y,z 向き 傾き2 その速さ2
    this.b = []; this.add = 0; this.out = 0; this.qt = 0; this.calm = 0; this.dr.count = 0; this.n = 0; this.ac = V(0, 0, 0); this.vv = V(0, 0, 0); this.pp = null; this.sw = { x: 0, z: 0, vx: 0, vz: 0, y: 0, vy: 0 }; this.pit = 0; this.pv = 0; this.hv = 0; this.hvv = 0; this.dist = 0; this.sp = 0;
    this.p = V(-1.2, 0, 14.4); this.ry = PI; this.items = []; this.t = 0; this.wob = 0;
  }
  // ---- びん ----
  setDrops(n) { const a = Math.min(MAXN, this.n), b = Math.min(MAXN, n); this.n = n; if (b > a) { const k = Math.min(b - a, this.out); this.out -= k; this.add += b - a - k; this.qt = Math.min(this.qt, .02); } else if (b < a) { const k = Math.min(a - b, this.add); this.add -= k; this.out += a - b - k; this.qt = .15; } this.calm = 0; }
  jarPos(o = V()) { return this.g.localToWorld(o.set(JP[0], JP[1] + JH + .06, JP[2])); }
  beads(dt) {
    const b = this.b; this.qt -= dt;
    if (this.add > 0) while (this.add > 0 && this.qt <= 0) { const i = b.length, a = i * 2.4 + this.t * 9, r = .045; b.push({ x: Math.sin(a) * r, y: JH + .05, z: Math.cos(a) * r, px: Math.sin(a) * r * .97, py: JH + .05 + .012, pz: Math.cos(a) * r * .97, w: i * 2.1, tx: 0, tz: 0, vx: 0, vz: 0, hx: ((i * 37) % 10) / 13 - .35, hz: ((i * 13) % 10) / 13 - .35, up: 0 }); this.add--; this.qt += this.add > 8 ? .035 : .07; this.calm = 0; if (dt <= 0) break; }
    // 出ていく粒：いちばん上の粒から、1つずつ口へ上がる
    else if (this.out > 0 && this.qt <= 0) { let k = -1; b.forEach((q, i) => { if (!q.up && (k < 0 || q.y > b[k].y)) k = i; }); if (k >= 0) b[k].up = 1; this.out--; this.qt += .2; this.calm = 0; }
    if (this.qt < 0) this.qt = 0; const A = this.ac, shake = Math.hypot(A.x, A.y, A.z); if (shake > .7) this.calm = 0; if (this.calm > .5) return; const n = b.length, N = 3, h = Math.min(dt, .034) / N, h2 = h * h, dmp = Math.exp(-1.5 * h), D = BR * 2; let mv = 0;
    // 重力と車の加速度を、車の傾きに合わせて受ける。粒がびんの動きにわずかに遅れる
    const gx = -A.x + 9.8 * Math.sin(this.g.rotation.z), gz = -A.z - 9.8 * Math.sin(this.g.rotation.x), gy = -9.8 - A.y;
    for (let s = 0; s < N; s++) {
      for (const q of b) { if (q.up) { q.x *= .9; q.z *= .9; q.px = q.x; q.py = q.y; q.pz = q.z; q.y += h * 3.2; continue; } const vx = (q.x - q.px) * dmp, vy = (q.y - q.py) * dmp, vz = (q.z - q.pz) * dmp; q.px = q.x; q.py = q.y; q.pz = q.z; q.x += vx + gx * h2; q.y += vy + gy * h2; q.z += vz + gz * h2; }
      for (let it = 0; it < 4; it++) {
        for (let i = 0; i < n; i++) { const p = b[i]; if (p.up) continue; for (let j = i + 1; j < n; j++) { const q = b[j]; if (q.up) continue; const dy = q.y - p.y; if (dy > D || dy < -D) continue; const dx = q.x - p.x, dz = q.z - p.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 < D * D && d2 > 1e-9) { const d = Math.sqrt(d2), k = (D - d) / d * .5; p.x -= dx * k; p.y -= dy * k; p.z -= dz * k; q.x += dx * k; q.y += dy * k; q.z += dz * k; } } }
        for (const q of b) { if (q.up) continue; if (q.y < BR + .010) { q.y = BR + .010; const f = .10; q.px += (q.x - q.px) * f; q.pz += (q.z - q.pz) * f; } const r = Math.hypot(q.x, q.z), R = jIn(q.y) - BR; if (r > R) { const k = R / r; q.x *= k; q.z *= k; if (q.y > JS) q.y -= (r - R) * .5; } }
      }
      for (const q of b) { const u = q.x - q.px, v = q.y - q.py, w = q.z - q.pz, f = u * u + v * v + w * w < 1.2e-6 * (h / .0056) ** 2 ? .45 : .02; q.px += u * f; q.py += v * f; q.pz += w * f; }
    }
    let k = 0; for (let i = 0; i < b.length; i++) { const q = b[i]; if (q.up && q.y > JH + .04) { b.splice(i--, 1); continue; } const vx = (q.x - q.px) / h, vz = (q.z - q.pz) / h; mv = Math.max(mv, Math.abs(vx), Math.abs(vz), Math.abs(q.y - q.py) / h); q.vx += ((q.hz + clamp(vz * 3.2, -1.5, 1.5) - q.tx) * 160 - q.vx * 13) * dt; q.vz += ((q.hx - clamp(vx * 3.2, -1.5, 1.5) - q.tz) * 160 - q.vz * 13) * dt; q.tx += q.vx * dt; q.tz += q.vz * dt; q.w += (vx - vz) * dt * 4; M.compose(Pv.set(q.x, q.y, q.z), Q.setFromEuler(E.set(q.tx, q.w, q.tz)), Sc.set(1, 1, 1)); this.dr.setMatrixAt(k++, M); }
    this.dr.count = k; this.dr.instanceMatrix.needsUpdate = true; if (mv < .035 && !this.add && !this.out && !b.some(q => q.up)) this.calm += dt; else this.calm = 0;
  }
  // ---- 荷 ----
  // 品物ごとの大きさ：半径と上下の端。背の高い物は奥（姫の側）、丸い物は手前に置き、後ろから全部が見えるようにする
  dim(kind) { const D = Cart.D ||= {}; if (D[kind]) return D[kind]; const k = KI[kind], b = kindGeo(k, 0).boundingBox, roll = !!k.roll, tall = !roll && b.max.y - b.min.y > 2.3 * k.r && !k.pile, s = roll ? 1.12 : tall ? 1.3 : k.stack ? 1.3 : 1.36, r = (k.stack ? .158 : k.r) * s, y0 = k.pile ? -k.r * (k.flat || 1) * .92 * s : roll ? -r : b.min.y * s, y1 = k.pile ? k.r * (k.flat || 1) * .92 * s : roll ? r : (k.stack ? k.h : b.max.y) * s; return D[kind] = { s, r, y0, y1, tall, roll, hl: roll ? .24 : 0 }; }
  layout() {
    const L = this.items.filter(i => !i.used), key = L.map(i => i.kind + i.ci).join(); if (key === this.lk && L.every(i => i.at)) return; this.lk = key; const n = L.length; let ta = 0, ro = 0, rn = 0; const TS = [[-.20, .30], [.20, .30], [0, .40], [-.30, .08], [.30, .08], [0, .12], [-.12, -.12], [.12, -.12]], RS = [[-.14, -.32], [.15, -.30], [-.26, .02], [.26, .04], [0, .22], [0, -.05], [-.16, .14], [.16, .16]], OS = [.14, -.14, .36, 0, .24, -.30, .10, .1];
    const a = L.map((it, i) => { const d = this.dim(it.kind); const [x, z] = d.tall ? TS[ta++ % 8] : d.roll ? [0, OS[ro++ % 8]] : RS[rn++ % 8]; const ry = d.tall ? 0 : 1; const f = d.tall ? d.r : (d.y1 - d.y0) / 2; return { it, d, f, x, z, hx: x * (d.tall ? 1 : .7), hz: z * (d.tall ? 1 : .8), y: .72 + f + (i > 4 ? .30 : 0) + i * .004 }; });
    // 重なりをほどきながら、かごの丸みに沿って落ち着かせる
    const W = y => y < .776 ? .43 : y < .85 ? .45 + (y - .776) * .45 : .50, pts = q => q.d.roll ? [-q.d.hl, 0, q.d.hl].map(u => [u, 0, 0]) : q.d.tall ? [0, .5, 1].map(u => [0, u * Math.max(0, q.d.y1 - q.d.y0 - 2 * q.d.r), 0]) : [[0, 0, 0]];
    a.forEach(q => q.p = pts(q)); for (let s = 0; s < 260; s++) { const cool = s < 200 ? 1 : 0; for (const q of a) { q.y -= .012 * cool + .002; q.x += (q.hx - q.x) * .02 * cool; q.z += (q.hz - q.z) * .02 * cool; }
      for (let t = 0; t < 3; t++) { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const p = a[i], q = a[j]; let bd = 0, bx = 0, by = 0, bz = 0; for (const u of p.p) for (const v of q.p) { const rr = (p.d.r + q.d.r) * .97, ky = rr / (p.f + q.f), dx = q.x + v[0] - p.x - u[0], dy = (q.y + v[1] - p.y - u[1]) * ky, dz = q.z + v[2] - p.z - u[2], d = Math.hypot(dx, dy, dz) || 1e-4, o = rr - d; if (o > bd) { bd = o; bx = dx / d; by = dy / d / ky; bz = dz / d; } } if (bd > 0) { const k = bd * .5; p.x -= bx * k; p.y -= by * k; p.z -= bz * k; q.x += bx * k; q.y += by * k; q.z += bz * k; } }
        for (const q of a) { q.y = Math.max(q.y, floorY(q.z) + q.f); for (const u of q.p) { const X = q.x + u[0], Z = (q.z + u[2]) / 1.28, e = Math.hypot(X, Z) || 1e-4, R = Math.max(.05, Math.min(q.d.roll ? 1 : q.d.tall ? .37 : .425 - q.d.r * .9, W(q.y + u[1]) - q.d.r * (q.d.tall ? .45 : q.y > .95 ? .75 : .90))); if (e > R) { const k = (R / e - 1); q.x += X * k; q.z += Z * k * 1.28; if (q.y < .9) q.y += (e - R) * .35; } } } } }
    for (const q of a) { const i = q.it, y = (i.kind.charCodeAt(0) * 7 + this.items.indexOf(i) * 3) % 7 / 7 - .5; i.at = V(q.x, q.d.tall ? q.y - q.d.r - q.d.y0 : q.y - (q.d.y0 + q.d.y1) / 2, q.z); i.lift = clamp((q.y - .76) * 1.6, .2, 1); i.sc = q.d.s; i.yaw ??= q.d.roll ? y * .22 : q.d.tall ? y * .5 : y * 1.6; i.lx = q.d.roll ? 0 : q.z * (q.d.tall ? .38 : .30); i.lz = q.d.roll ? y * .10 : -q.x * (q.d.tall ? .50 : .38); }
  }
  slot(i) { this.layout(); const it = this.items[i]; return it && it.at ? it.at.clone() : V(0, .95, 0); }
  update(dt, pr) {
    this.t += dt; dt = Math.max(dt, 1e-4); const hx = pr.p.x - Math.sin(pr.ry) * .24, hz = pr.p.z - Math.cos(pr.ry) * .24, L = 1.42, ox = this.p.x, oz = this.p.z, ory = this.ry; let dx = hx - ox, dz = hz - oz; const d0 = Math.hypot(dx, dz) || 1;
    // 引き手を軸に付いていく。姫が振り返った時は、車が姫を突きぬけず外側へ回りこむ
    let a = Math.atan2(dx, dz); const e = angd(a, pr.ry), lim = 1.35; if (Math.abs(e) > lim) a += Math.sign(e) * Math.min(Math.abs(e) - lim, 5.5 * dt); if (d0 > 6) { a = pr.ry; this.pp = null; }
    this.p.x = hx - Math.sin(a) * L; this.p.z = hz - Math.cos(a) * L; const ry = this.ry = Math.atan2(Math.sin(a), Math.cos(a)), g = groundAt(this.p.x, this.p.z), y = g ? g.y + (g.isl >= 0 ? .045 : 0) : pr.p.y, oy = this.p.y; this.p.y = d0 > 6 ? y : sm(this.p.y, y, 14, dt);
    // 車輪は左右別々に、進んだ長さだけ回る（曲がると外側が多く回る）
    const mv = d0 > 6 ? 0 : (this.p.x - ox) * Math.sin(ry) + (this.p.z - oz) * Math.cos(ry), dr = d0 > 6 ? 0 : angd(ory, ry); this.wh.forEach((w, i) => { w.rotation.x += (mv - (i ? 1 : -1) * .58 * dr) / .41; }); this.dist += Math.abs(mv); this.wob = sm(this.wob, 0, 3, dt); const sp = clamp(Math.abs(mv) / dt / 5, 0, 1), br = g && g.br >= 0;
    // 止まる時に前へのめって戻り、きしむ。橋の板や段差では縦に揺れる
    const os = this.sp; this.sp = sm(this.sp, mv / dt, 12, dt); const acc = clamp((this.sp - os) / dt, -14, 14); this.pv += (-this.pit * 190 - this.pv * 8 - acc * .42) * dt; this.pit += this.pv * dt; if (os > 2.2) this.fast = 1; if (this.fast && Math.abs(this.sp) < .5) { this.fast = 0; audio.wood(0, 2); if (this.items.length > 3) audio.wood(.13, 0); }
    const step = Math.abs(y - oy) > .035 && !this.on ? 1 : 0; this.on = Math.abs(y - oy) > .02; if (step && sp > .1) this.hvv += .55; const road = (br ? Math.abs(Math.sin(this.dist * PI / .62)) * .020 : Math.abs(Math.sin(this.dist * 2.6)) * .010 + Math.sin(this.dist * 7.3) * .003) * Math.min(1, sp * 1.6); this.hvv += (-this.hv * 260 - this.hvv * 11) * dt; this.hv = clamp(this.hv + this.hvv * dt, -.03, .09);
    const G = this.g, lift = road + this.hv, roll = Math.sin(this.dist * 1.9) * .010 * sp + Math.sin(this.t * 14) * .045 * this.wob + clamp(dr / dt, -3, 3) * .012 * sp; G.position.copy(this.p); G.position.y += lift; G.rotation.set(-Math.atan2(pr.p.y - this.p.y, L) * .9 + this.pit * .55, ry, sm(G.rotation.z, roll, 14, dt), 'YXZ'); for (const w of this.wh) w.position.y = .41 - lift;
    // 車の加速度（車から見た向き）。粒と荷を遅れて揺らす
    Pv.set(G.position.x - Math.sin(ry) * .85, G.position.y, G.position.z - Math.cos(ry) * .85); if (!this.pp || this.pp.distanceTo(Pv) > 1.2) { this.pp = Pv.clone(); this.vv.set(0, 0, 0); this.sp = 0; } const c = Math.cos(ry), s = Math.sin(ry), nx = (Pv.x - this.pp.x) / dt, ny = (Pv.y - this.pp.y) / dt, nz = (Pv.z - this.pp.z) / dt, k = 1 - Math.exp(-22 * dt), qx = (nx - this.vv.x) * k, qy = (ny - this.vv.y) * k, qz = (nz - this.vv.z) * k; this.vv.x += qx; this.vv.y += qy; this.vv.z += qz; this.pp.copy(Pv); this.ac.set(clamp((qx * c - qz * s) / dt, -9, 9), clamp(qy / dt, -7, 7), clamp((qx * s + qz * c) / dt, -9, 9));
    this.beads(dt);
    const S = this.sw, A = this.ac; S.vx += (-A.x * 1.0 - S.x * 120 - S.vx * 7) * dt; S.vz += (-A.z * 1.0 - S.z * 120 - S.vz * 7) * dt; S.vy += (-A.y * .8 - S.y * 170 - S.vy * 9) * dt; S.x = clamp(S.x + S.vx * dt, -.06, .06); S.z = clamp(S.z + S.vz * dt, -.06, .06); S.y = clamp(S.y + S.vy * dt, -.012, .05);
    if (this.items.length) { this.layout(); const f = 1 - Math.exp(-9 * dt); for (const it of this.items) { if (it.fly || it.used || !it.at) continue; const m = it.m; it.o ||= m.position.clone(); it.o.lerp(it.at, f); it.k = sm(it.k ?? 0, 1, 7, dt); m.position.set(it.o.x + S.x * it.lift, it.o.y + Math.max(0, S.y) * it.lift + Math.sin(it.k * PI) * .05, it.o.z + S.z * it.lift); m.rotation.set(it.lx + S.z * 2.4 * it.lift, it.yaw, it.lz - S.x * 2.4 * it.lift); m.scale.setScalar(sm(m.scale.x, it.sc, 9, dt)); } }
  }
}
