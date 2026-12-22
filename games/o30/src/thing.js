// 「もの」。家具も材料も床のしみも、全部この1つの型。
import { Group, Mesh, SphereGeometry, TorusGeometry, MeshStandardMaterial, MeshBasicMaterial, Vector3, BufferAttribute, BufferGeometry, Color, DataTexture, LinearFilter, RepeatWrapping, ClampToEdgeWrapping } from 'three';
import { NA, I, vec, derive, pourInto, lab2lin, sat, hexLin } from './rules.js';
import { thingUniforms, thingMaterial, depthMaterial, prepassMaterial, furGeometry, furMaterial, decorGeometry, decorMaterial, eyeMaterial } from './shader.js';

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const BOUNDS = { x: 3.35, z0: -2.35, z1: -0.25, ceil: 3.95 };
const eyeG = new SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2); eyeG.rotateX(Math.PI / 2); // 前を向いた半球
const smileG = new TorusGeometry(1, 0.17, 8, 20, Math.PI * 0.8); smileG.rotateZ(Math.PI * 1.1);
const cheekG = new SphereGeometry(1, 14, 10);
export const smileM = new MeshStandardMaterial({ color: new Color(0.13, 0.05, 0.12), roughness: 0.4 });
const cheekM = new MeshBasicMaterial({ color: new Color(1.0, 0.42, 0.5), transparent: true, opacity: 0.6 });
let SEED = 1;
const rnd = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; };

const DEC = {};
function decal(id, D) { // 柄を1枚の絵に描く（色は平方根で持ち、アルファを掛けておく）
  if (DEC[id]) return DEC[id]; const xz = D.mode === 'xz', w = xz ? 640 : 512, h = xz ? Math.round((640 * D.h) / D.w) : 160, a = new Uint8Array(w * h * 4), ss2 = 3;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let r = 0, g = 0, b = 0, n = 0; for (let q = 0; q < ss2 * ss2; q++) { const u = (i + ((q % ss2) + 0.5) / ss2) / w, v = (j + (Math.floor(q / ss2) + 0.5) / ss2) / h, c = xz ? D.f((u - 0.5) * D.w, (v - 0.5) * D.h) : D.f((u - 0.5) * Math.PI * 2, D.y0 + v * (D.y1 - D.y0)); if (!c) continue; const l = DC[c] || (DC[c] = hexLin(c).map(Math.sqrt)); r += l[0]; g += l[1]; b += l[2]; n++; } const k = (j * w + i) * 4, m = 255 / (ss2 * ss2); a[k] = r * m; a[k + 1] = g * m; a[k + 2] = b * m; a[k + 3] = n * m; }
  const t = new DataTexture(a, w, h); t.minFilter = t.magFilter = LinearFilter; t.wrapS = xz ? ClampToEdgeWrapping : RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; return (DEC[id] = t);
}
const DC = {};
// 表面から均等に点を選ぶ（花・氷・しずくが生える場所）
export function anchorsOf(geo, n, ok) {
  const P = geo.attributes.position.array, N = geo.attributes.normal.array, W = geo.attributes.aux.array, T = geo.attributes.top.array, m = P.length / 3;
  const p = new Float32Array(n * 3), no = new Float32Array(n * 3), s = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    let bi = 0, bd = -1;
    for (let c = 0; c < 14; c++) {
      const v = Math.floor(rnd() * m); if (!ok(N[v * 3], N[v * 3 + 1], N[v * 3 + 2], T[v]) && c < 13) continue;
      let d = 9; for (let j = 0; j < i; j++) d = Math.min(d, Math.hypot(p[j * 3] - P[v * 3], p[j * 3 + 1] - P[v * 3 + 1], p[j * 3 + 2] - P[v * 3 + 2]));
      if (d > bd) { bd = d; bi = v; }
    }
    for (let k = 0; k < 3; k++) { p[i * 3 + k] = P[bi * 3 + k]; no[i * 3 + k] = N[bi * 3 + k]; }
    s[i * 4] = i / n; s[i * 4 + 1] = rnd(); s[i * 4 + 2] = rnd(); s[i * 4 + 3] = W[bi * 4 + 3] / 255;
  }
  return { p, n: no, s };
}

export class Thing {
  constructor(id, def, geo, kit, o = {}) {
    this.id = id; this.def = def; this.geo = geo; this.kit = kit; this.kind = o.kind || 'thing';
    const b = geo.boundingBox; this.H = Math.max(0.05, b.max.y - Math.max(0, b.min.y)); this.size = o.size || 1;
    this.piv = def.piv || 0; this.mass = def.mass || 0.3; this.r = def.r || 0.15; this.k = o.motion ?? 1; // k: 動きの大きさ
    this.u = thingUniforms(); this.root = new Group();
    this.mat = thingMaterial(this.u);
    this.mesh = new Mesh(geo, this.mat); this.mesh.castShadow = o.shadow !== false; this.mesh.receiveShadow = true; this.mesh.customDepthMaterial = depthMaterial(this.u);
    this.mesh.frustumCulled = false; this.root.add(this.mesh);
    this.v = new Float32Array(NA); this.vs = new Float32Array(NA); this.nat = vec(def.nat || {}); if (o.nat) for (let i = 0; i < NA; i++) this.nat[i] += o.nat[i];
    this.pos = new Vector3(...(o.pos || [0, 0, 0])); this.home = this.pos.clone(); this.vel = new Vector3(); this.yaw = o.yaw || 0; this.hyaw = this.yaw; this.yv = 0;
    this.tx = 0; this.tz = 0; this.tvx = 0; this.tvz = 0; this.lean = def.lean || 0;
    this.sq = 1; this.sv = 0; this.bx = 0; this.bz = 0; this.bvx = 0; this.bvz = 0; this.cx = 0; this.cz = 0; this.tw = 0; this.twv = 0; this.rip = 0; this.ripT = 0;
    this.sc = o.sc0 ?? 1; this.scv = 0; this.gone = 1; this.goneT = 1; this.seed = rnd() * 100; this.t = this.seed; this.ground = 0; this.rest = false; this.sup = null;
    this.front = 99; this.fv = 1.7; this.flash = 0; this.wet = 0; this.colr = [1, 1, 1]; this.lab = def.lab || [0.8, 0, 0];
    this.hopT = 1 + rnd() * 2; this.goal = null; this.blink = 0; this.blT = 2 + rnd() * 3; this.eyeK = 0; this.held = null; this.fly = null; this.magic = 0; this.emT = {}; this.beatN = -1;
    this.maxR = geo.boundingSphere.radius + geo.boundingSphere.center.length();
    this.u.uSw.value.set(0, 0, this.H, this.piv); this.u.uKo.value.set(0, 1 / Math.max(0.35, this.H), clamp(this.maxR * 0.036, 0.007, 0.026) * (def.coat || 1), clamp(0.62 / this.maxR, 0.45, 3.4));
    this.u.uLit.value.set(def.lit ? 1 + def.lit : 1, def.fire || 0, 1 / this.H, o.furF || clamp(62 / Math.max(0.55, this.maxR), 60, 190));
    // 材料がもともと持つ性質は最初から見た目に出ている
    this.natU(); this.vs.fill(0); this.dirty = true; this.D = derive(this.nat, this.mass); this.root.position.copy(this.pos);
    if (def.glassy) this.nat[I.clear] += def.glassy;
    if (def.dec) { const D = def.dec; this.u.uDec.value = decal(id, D); if (D.mode === 'xz') this.u.uDk.value.set(0, D.w, D.h, 0); else this.u.uDk.value.set(1, D.y0, D.y1 - D.y0, 0); }
    this.voice = def.voice || ['soft', 5];
  }
  natU() { const n = this.nat; this.setU(0, n); this.setU(1, n); }
  // 性質 → シェーダーの数値
  setU(k, v) {
    const d = derive(v, this.mass), u = this.u, s = k ? '1' : '0';
    u['uA' + s].value.set(d.glow, d.sparkle, d.cold, d.hot);
    u['uB' + s].value.set(Math.max(d.fluff, (this.def.fur || 0)), d.clear, d.goo, d.soft);
    u['uC' + s].value.set(d.sweet, d.rain, 0, d.down); return d;
  }
  get total() { const a = new Float32Array(NA); for (let i = 0; i < NA; i++) a[i] = this.v[i] + this.nat[i]; return a; }
  // いまの見た目を「古い状態」に焼き、当たった所から新しい状態が広がる
  receive(potion, hit, strength = 1) {
    const k = this.front > this.maxR * 2.2 ? 1 : this.front, u = this.u;
    if (this.front < this.maxR * 2.2) for (const n of ['uA', 'uB', 'uC']) u[n + '0'].value.lerp(u[n + '1'].value, clamp(this.front / (this.maxR * 1.2), 0, 1));
    else for (const n of ['uA', 'uB', 'uC']) u[n + '0'].value.copy(u[n + '1'].value);
    const p0 = this.geo.attributes.pa0, p1 = this.geo.attributes.pa1, A = p0.array, B = p1.array, P = this.geo.attributes.position.array, h = u.uHit.value;
    const lin = lab2lin(potion.lab), c = lin.map(x => Math.round(Math.sqrt(x) * 255)), R = this.maxR * 1.5, water = potion.n < 0.01, inFront = this.front < this.maxR * 2.2;
    for (let i = 0, j = 0; i < A.length; i += 4, j += 3) {
      const f = inFront ? 1 - ss(h.w - 0.16, h.w, Math.hypot(P[j] - h.x, P[j + 1] - h.y, P[j + 2] - h.z)) : 1;
      for (let q = 0; q < 4; q++) A[i + q] = A[i + q] + (B[i + q] - A[i + q]) * f;
      if (water) { B[i] = A[i]; B[i + 1] = A[i + 1]; B[i + 2] = A[i + 2]; B[i + 3] = 0; continue; }
      const d = Math.hypot(P[j] - hit.x, P[j + 1] - hit.y, P[j + 2] - hit.z), n = 0.5 + 0.5 * Math.sin(P[j] * 13 + 1) * Math.sin(P[j + 1] * 11 + P[j + 2] * 9);
      // 重ねがけ：当たった近くは新しい色、遠くには前の色が残る
      const w = clamp(mix(0.96, A[i + 3] > 20 ? 0.34 : 0.86, ss(0.12, 0.95, d / R)) + (n - 0.5) * 0.14, 0, 1) * strength, a = A[i + 3] / 255, ao = a + w * (1 - a);
      for (let q = 0; q < 3; q++) B[i + q] = mix(A[i + q], c[q], ao > 0 ? Math.max(w, w / ao) : 1);
      B[i + 3] = ao * 235;
    }
    p0.needsUpdate = p1.needsUpdate = true;
    this.v = pourInto(this.v, potion);
    if (!water) { const w = 0.65; this.lab = this.magic ? this.lab.map((x, i) => mix(x, potion.lab[i], w)) : [...potion.lab]; }
    this.magic = water ? 0 : this.magic + 1; this.painted = lin; this.colr = lab2lin(this.lab);
    const d = this.setU(1, this.total); h.set(hit.x, hit.y, hit.z, 0); this.front = 0; this.fv = 1.9 * (1 - 0.5 * Math.min(1, d.visc)) * Math.max(0.55, this.maxR * 0.9);
    u.uPc.value.set(...lin, 60); this.wet = 1; this.dirty = true;
    this.rip = 0.028 * (0.5 + d.softRaw * 2.2) * Math.min(1, this.H * 1.6); this.ripT = 0; this.sv -= 1.6 * d.give * 0.6;
    return d;
  }
  // 見た目を作る部品は、必要になった時に初めて作る
  ensureFur() {
    if (this.fur) return; this.fu = { uFur: { value: { x: 12, y: 0.05, z: 0, w: 0, isVector4: true } } };
    this.fur = new Mesh(furGeometry(this.geo, 12), furMaterial(this.u, this.fu)); this.fur.frustumCulled = false; this.fur.receiveShadow = true; this.root.add(this.fur);
  }
  ensureDecor(kind) {
    this.deco = this.deco || {}; if (this.deco[kind]) return this.deco[kind];
    const big = clamp(this.maxR * 40, 14, 64) | 0, n = kind === 'flower' ? big : kind === 'ice' ? (big * 0.7) | 0 : (big * 0.6) | 0;
    const a = anchorsOf(this.geo, n, kind === 'flower' ? (x, y, z, t) => y > -0.35 && z > -0.5 : kind === 'ice' ? (x, y, z) => y > -0.2 && z > -0.6 : (x, y, z, t) => y < 0.05 && z > -0.5);
    const v = (...q) => ({ value: { x: q[0], y: q[1], z: q[2], w: q[3], isVector4: true } });
    const s = clamp(this.maxR * 0.13, 0.022, 0.085) * (kind === 'flower' ? 1.45 : kind === 'ice' ? 0.8 : 0.62);
    const du = { uDe: v(0, 0, s, 1), uDe2: v(this.u.uKo.value.z, 1, 0, 0), uDc: v(1, 1, 1, 1) };
    const m = new Mesh(decorGeometry(this.kit.deco[kind], a, n), decorMaterial(this.u, du, kind)); m.frustumCulled = false; m.castShadow = false; this.root.add(m);
    return (this.deco[kind] = { m, du, k: 0 });
  }
  ensureFace() {
    if (this.face) return; const f = this.def.face || { p: [0, this.H * 0.6, this.r * 0.8], s: 0.04, gap: 0.06 }, g = new Group(); this.fdef = f;
    this.eyeM = eyeMaterial(); const e = [-1, 1].map(s => { const m = new Mesh(eyeG, this.eyeM); m.userData.s = s; g.add(m); return m; });
    this.eyes = e; this.face = g; if (!f.always) { this.smile = new Mesh(smileG, smileM); this.cheeks = [-1, 1].map(s => { const m = new Mesh(cheekG, cheekM); m.userData.s = s; g.add(m); return m; }); g.add(this.smile); }
    this.root.add(g);
  }
  // シェーダーと同じ変形を CPU でも（目や、上に乗ったもののため）
  deform(x, y, z, out) {
    const H = this.H, u = this.u, S = u.uSq.value, W = u.uSw.value, h = (y - this.piv) / H, sy = S.x, sx = 1 / Math.sqrt(Math.max(sy, 0.25)), hc = clamp(h, 0, 1);
    y += u.uKo.value.x * (Math.sin(x * 3.1 - this.kit.t * 2.6) * 0.5 + Math.sin(z * 4.3 + x * 1.7 - this.kit.t * 2.1) * 0.35);
    y = this.piv + (y - this.piv) * sy; const f = mix(1, sx, 0.85) * (1 + (1 - sy) * 0.55 * Math.sin(hc * 3.1416)) * (1 + u.uWag.value.w * 0.42 * Math.exp(-hc * 6)); x *= f; z *= f;
    const a = h * Math.abs(h), s1 = Math.sin(3.1416 * h); x += S.y * a + W.x * s1; z += S.z * a + W.y * s1; const t = S.w * h, c = Math.cos(t), s = Math.sin(t);
    return out.set(c * x + s * z, y, -s * x + c * z);
  }
  poke(dir, pw = 1) { const g = this.D.give; this.sv -= 2.2 * g * pw * 0.7; this.bvx += dir.x * 1.6 * g * pw; this.bvz += dir.z * 1.6 * g * pw; this.rip = Math.max(this.rip, 0.03 * this.D.softRaw * pw * Math.min(1, this.H * 1.6)); this.ripT = 0; this.joy = 1; }
  kick(vy) { if (this.def.fixed === 'wall' || this.held || this.fly) return; this.vel.y = Math.max(this.vel.y, vy); this.rest = false; }

  step(dt, W) {
    const t = (this.t += dt), d0 = this.def, K = this.kit;
    // 性質がゆっくり体にしみていく
    let ch = this.dirty; const tv = this.v; for (let i = 0; i < NA; i++) { const q = tv[i] - this.vs[i]; if (Math.abs(q) > 0.002) { this.vs[i] += q * (1 - Math.exp(-dt * 2.6)); ch = true; } }
    if (ch) { const a = this.vs.map((x, i) => x + this.nat[i]); this.D = derive(a, this.mass); this.dirty = false; }
    const D = this.D, g = this.k;
    if (this.front < 90) { this.front += dt * this.fv * (0.5 + this.front); if (this.front > this.maxR * 2.3) { this.front = 99; } this.u.uHit.value.w = this.front; }
    this.wet = Math.max(0, this.wet - dt * 0.22); this.flash = Math.max(0, this.flash - dt * 1.5);
    this.gone += (this.goneT - this.gone) * (1 - Math.exp(-dt * 9));
    // 大きさ（大きい＋小さい は、かわりばんこ）
    const maxS = this.kind === 'thing' ? 3.3 / this.H : 9;
    const st = Math.min(maxS, D.scale * (1 + 0.34 * D.breathe * Math.sin(t * 1.5))) * (this.fly ? this.fly.sc : 1) * (this.grow || 1);
    const S = this.sc * this.size * this.gone;
    // 軽い＋重い も、かわりばんこ：ふわっと浮いては、どすんと落ちる
    let alt = D.alt, down = D.down, up = D.up; if (D.seesaw > 0.05) { const c = (t * (1 - 0.4 * Math.min(1, D.visc))) % 4.6; if (c < 2.9) { alt = Math.max(alt, 0.35 + D.seesaw * 1.3); up = Math.max(up, D.seesaw); } else { alt = 0; down = Math.max(down, D.seesaw); up = 0; } }
    alt = Math.min(alt * g, BOUNDS.ceil - this.H * S - 0.1);
    const px = this.pos.x, py = this.pos.y, pz = this.pos.z, ovx = this.vel.x, ovy = this.vel.y, ovz = this.vel.z;
    let wantTx = 0, wantTz = this.lean * (alt > 0.05 ? 0 : 1) + (this.tilt || 0);
    const wall = d0.fixed === 'wall' || this.wall, vis = Math.min(1, D.visc), beat = W.beat * D.beat, bi = Math.floor(beat), bf = beat - bi;
    if (this.fly) this.stepFly(dt, W);
    else if (this.held) {
      const T = this.held, m = D.mass, k = (d0.fixed ? 9 : 16) / (1 + m * 1.1) / (1 + vis * 1.6), e = 1 - Math.exp(-dt * k); let gx = T.x, gy = T.y, gz = T.z;
      if (d0.fixed && m > 2) { const dx = gx - this.home.x, dy = gy - this.home.y, l = Math.hypot(dx, dy), r = 0.5 / m; gx = this.home.x + (dx / (l || 1)) * Math.min(l, r); gy = this.home.y + (wall ? (dy / (l || 1)) * Math.min(l, r) : 0); gz = this.home.z; this.bvx += dx * dt * 5 * D.give; }
      this.vel.set((gx - px) * e / dt, (gy - py) * e / dt, (gz - pz) * e / dt); this.pos.addScaledVector(this.vel, dt); this.pos.y = Math.max(this.pos.y, wall ? 0.2 : 0);
      wantTz = clamp(-this.vel.x * 0.09, -0.5, 0.5); wantTx = clamp(this.vel.z * 0.06, -0.3, 0.3); this.rest = false; this.sup = null;
    } else if (wall) {
      const kx = 26 / (1 + vis * 2), c = 5 + vis * 6, f = Math.sin(t * 0.7) * 0.06, h = this.home, off = this.wall ? alt * 0.55 : alt * 0.28;
      if (this.wall && vis > 0.05 && h.y > 0.25) h.y -= dt * 0.05 * D.goo; // とろとろは壁をつたって落ちていく
      this.vel.x += ((h.x + off * (this.wx || 0) + Math.sin(t * 0.43) * 0.12 * up - px) * kx - this.vel.x * c) * dt; this.vel.y += ((h.y + alt * 0.3 + f * up - down * 0.24 - py) * kx - this.vel.y * c) * dt; this.vel.z += ((h.z + off * (this.wz ?? 1) - pz) * kx - this.vel.z * c) * dt;
      this.pos.addScaledVector(this.vel, dt); wantTz = Math.sin(t * 0.8) * 0.06 * up + down * 0.12;
    } else {
      const gr = W.support(this, S), gy = gr.y; this.ground = gy; const fr = gr.thing;
      if (fr && this.rest) { this.pos.x += fr.dx; this.pos.z += fr.dz; }
      if (alt > 0.03) { // 浮く
        const bob = Math.sin(t * 0.9) * 0.07 + Math.sin(t * 0.53 + 1) * 0.05, ty = Math.min(gy + alt + bob * g * (0.5 + up), BOUNDS.ceil - this.H * S);
        this.vel.y += ((ty - py) * 5 - this.vel.y * (2.4 + vis * 5)) * dt; this.rest = false;
        const w = 0.32 * D.drift * g; this.vel.x += (Math.sin(t * 0.31) + Math.sin(t * 0.19 + 2)) * w * dt; this.vel.z += (Math.cos(t * 0.27 + 1) * 0.7) * w * dt;
        const hk = d0.fixed ? 1.6 : this.kind === 'ing' ? 14 : 0.42; this.vel.x += (this.home.x - px) * hk * dt; this.vel.z += (this.home.z - pz) * hk * dt;
        const dr = Math.exp(-dt * (0.75 + vis * 3)); this.vel.x *= dr; this.vel.z *= dr;
        wantTz += Math.sin(t * 0.6) * 0.13 * up * (d0.flat ? 0.3 : 1) - clamp(this.vel.x * 0.25, -0.4, 0.4); wantTx = Math.sin(t * 0.47 + 2) * 0.1 * up * (d0.flat ? 0.4 : 1); this.yv += Math.sin(t * 0.23) * 0.12 * up * dt * (d0.fixed ? 0.3 : 1);
      } else {
        this.vel.y -= 13 * (1 + 0.9 * down) * (1 - 0.45 * vis) * dt;
      }
      this.pos.addScaledVector(this.vel, dt);
      if (this.pos.y <= gy && this.vel.y <= 0.02 + (fr ? fr.vel.y : 0) || (this.rest && alt <= 0.03 && this.vel.y <= 0)) { // 着地
        const iv = -(this.vel.y - (fr ? fr.vel.y : 0)); this.pos.y = gy; const e = Math.max(D.bounce, fr ? fr.D.bounce * 0.95 : 0) * (1 - 0.5 * vis);
        if (iv > 0.7) {
          this.sv -= Math.min(6, iv * D.give * 1.5); this.vel.y = iv * e > 0.6 ? iv * e : fr ? fr.vel.y : 0; this.rest = !(iv * e > 0.6);
          W.land(this, iv, S); if (fr) { fr.sv -= Math.min(2, iv * 0.3 * fr.D.give); fr.bvx += (this.pos.x - fr.pos.x) * iv * 0.4 * fr.D.give; }
        } else { this.vel.y = fr ? fr.vel.y : 0; this.rest = true; }
        const sl = Math.max(D.slip, fr ? fr.D.slip : 0), q = Math.exp(-dt * mix(8, 0.35, sl)); this.vel.x *= q; this.vel.z *= q;
        if (sl > 0.25 && !d0.fixed && this.kind === 'thing' && !d0.flat) { this.vel.x += Math.sin(t * 0.5) * sl * dt * 0.55; this.yv += Math.sin(t * 0.37) * sl * dt * 0.9; } // つるつるは止まらない
        if (d0.fixed || this.kind === 'ing') { this.vel.x += (this.home.x - px) * 30 * dt; this.vel.z += (this.home.z - pz) * 30 * dt; if (d0.fixed) { const q2 = Math.exp(-dt * 6); this.vel.x *= q2; this.vel.z *= q2; } }
      } else this.rest = false;
      // いのち：自分で動きまわる
      if (D.alive > 0.05) this.live(dt, W, D, alt, S);
      // うた：拍に合わせておどる
    }
    if (D.dance > 0.03 && !this.fly) {
      const a = D.dance; wantTz += Math.sin(beat * Math.PI) * 0.2 * a; this.twv += Math.cos(beat * Math.PI) * 5.5 * a * dt;
      if (bi !== this.beatN) { this.beatN = bi; this.sv -= 1.5 * a * (0.7 + D.give * 0.4); if (this.rest && !d0.fixed && bi % 2 === 0) this.kick((1.1 + 1.2 * D.soft) * a * (1 + up) * Math.sqrt(g)); if (this.kind !== 'ing') W.sing(this, bi, S); }
    } else this.beatN = bi;
    if (!this.fly && !this.held && this.kind !== 'ing' && !wall && !d0.fixed) { // 部屋の外へは出ない
      const B = BOUNDS, r = Math.min(this.r * S, 1); if (this.pos.x < -B.x + r) { this.pos.x = -B.x + r; this.vel.x = Math.abs(this.vel.x) * 0.5; } if (this.pos.x > B.x - r) { this.pos.x = B.x - r; this.vel.x = -Math.abs(this.vel.x) * 0.5; }
      if (this.pos.z < B.z0 + r * 0.6) { this.pos.z = B.z0 + r * 0.6; this.vel.z = Math.abs(this.vel.z) * 0.5; } if (this.pos.z > B.z1) { this.vel.z -= (this.pos.z - B.z1) * 40 * dt; this.vel.z *= Math.exp(-dt * 4); }
    }
    { const top = BOUNDS.ceil - this.H * S; if (!this.fly && !this.held && !wall && this.pos.y > top && top > 0) { this.pos.y = top; this.vel.y = Math.min(0, this.vel.y); } }
    this.dx = this.pos.x - px; this.dz = this.pos.z - pz;
    // ばね（ぷるぷる）
    const ax = clamp((this.vel.x - ovx) / dt, -60, 60), ay = clamp((this.vel.y - ovy) / dt, -60, 60), az = clamp((this.vel.z - ovz) / dt, -60, 60), cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), lx = cy * ax - sy * az, lz = sy * ax + cy * az;
    const w = D.freq, ze = D.damp, gv = D.give, n = 4, h = dt / n, s0 = 1 - D.squat - (down > D.down ? 0.14 * down : 0) + 0.012 * Math.sin(t * 1.7) * (0.3 + D.alive + D.soft);
    if (D.softRaw > 0.03) { const a = D.softRaw * (1 + D.cold); this.bvx += Math.sin(t * w * 0.93) * a * dt * 3.4; this.bvz += Math.cos(t * w * 0.88 + 1) * a * dt * 2.6; this.sv += Math.sin(t * w * 0.97 + 2) * a * dt * 2.4; }
    for (let i = 0; i < n; i++) {
      this.sv += (-w * w * (this.sq - s0) - 2 * ze * w * this.sv - ay * gv * 0.10) * h; this.sq += this.sv * h; if (this.sq < 0.5) { this.sq = 0.5; this.sv = Math.abs(this.sv) * 0.3; } if (this.sq > 1.55) { this.sq = 1.55; this.sv *= -0.3; }
      this.bvx += (-w * w * this.bx - 2 * ze * w * this.bvx - lx * gv * 0.42) * h; this.bx += this.bvx * h; this.bvz += (-w * w * this.bz - 2 * ze * w * this.bvz - lz * gv * 0.42) * h; this.bz += this.bvz * h;
      this.twv += (-w * w * 0.8 * this.tw - 2 * ze * w * this.twv) * h; this.tw += this.twv * h;
      const sw = 13, sz = 0.42; this.scv += (sw * sw * (st - this.sc) - 2 * sz * sw * this.scv) * h; this.sc += this.scv * h;
      this.tvx += (50 * (wantTx - this.tx) - 9 * this.tvx) * h; this.tx += this.tvx * h; this.tvz += (50 * (wantTz - this.tz) - 9 * this.tvz) * h; this.tz += this.tvz * h;
    }
    const bl = this.H * 0.42; this.bx = clamp(this.bx, -bl, bl); this.bz = clamp(this.bz, -bl, bl); this.cx += (this.bx * -0.35 - this.cx) * Math.min(1, dt * 9); this.cz += (this.bz * -0.35 - this.cz) * Math.min(1, dt * 9); this.tw = clamp(this.tw, -0.9, 0.9); this.sc = clamp(this.sc, 0.02, 9);
    this.yv += ((this.goalYaw ?? this.hyaw) - this.yaw) * dt * (alt > 0.05 || D.slip > 0.25 ? 0.25 : 5); this.yv *= Math.exp(-dt * (alt > 0.05 || D.slip > 0.25 ? 0.6 : 5)); this.yaw += this.yv * dt;
    this.ripT += dt; this.rip *= Math.exp(-dt * mix(5, 1.7, D.softRaw));
    this.sync(dt, W, S, D, alt);
  }

  live(dt, W, D, alt, S) {
    const a = D.alive, g = this.k; this.hopT -= dt * D.hopRate;
    if (this.kind !== 'ing' && !this.def.fixed && (!this.goal || this.goalT < 0)) { // 行き先：甘いもの・光るもの・ともだち、または気まぐれ
      this.goalT = 3 + rnd() * 5; const f = W.attractor(this); const r = this.def.creature ? 2.4 : 1.1; this.goal = f && rnd() < 0.6 ? { x: f.pos.x + (rnd() - 0.5) * 0.9, z: f.pos.z + 0.35 + rnd() * 0.3 } : { x: this.home.x + (rnd() - 0.5) * 2 * r, z: this.home.z + (rnd() - 0.5) * r };
      this.goal.x = clamp(this.goal.x, -2.9, 2.9); this.goal.z = clamp(this.goal.z, -1.9, -0.3);
    }
    this.goalT -= dt; const G = this.goal, dx = G ? G.x - this.pos.x : 0, dz = G ? G.z - this.pos.z : 0, l = Math.hypot(dx, dz);
    if (G && l > 0.25) this.goalYaw = this.yaw + Math.atan2(Math.sin(clamp(Math.atan2(dx, dz), -1.2, 1.2) - this.yaw), Math.cos(clamp(Math.atan2(dx, dz), -1.2, 1.2) - this.yaw)); else this.goalYaw = this.hyaw * 0.4;
    if (alt > 0.05) { if (l > 0.2) { this.vel.x += (dx / l) * a * 0.7 * dt; this.vel.z += (dz / l) * a * 0.5 * dt; } if (this.hopT < 0) { this.hopT = 0.9; this.vel.y += 0.5 * a * g; this.sv += 1.6 * a; } return; }
    if (this.rest && this.hopT < 0) {
      const far = l > 0.22 && this.kind !== 'ing' && !this.def.fixed; this.hopT = far ? 0.12 + rnd() * 0.25 : 1.2 + rnd() * 2.6;
      const v = Math.sqrt(2 * 13 * D.hopH * (0.45 + a * 0.75) * (far ? 0.75 : 1) * g * Math.max(0.5, Math.sqrt(S))) / Math.sqrt(1 + D.mass * 0.16); this.vel.y = v; this.rest = false; this.sv += 2.4 * D.give * a;
      if (far) { const s = (0.55 + 0.35 * D.up + 0.2 * D.hotN) * (1 - 0.5 * Math.min(1, D.visc)); this.vel.x = (dx / l) * s; this.vel.z = (dz / l) * s; }
      if (this.kind !== 'ing') W.hop(this, S);
    }
  }
  // 弧を描いて飛ぶ（なべに入る・飛び出す）
  flyTo(to, o) { this.held = null; this.fly = { from: this.pos.clone(), to, t: 0, T: o.T || 0.6, h: o.h ?? 0.8, s0: o.s0 ?? 1, s1: o.s1 ?? 1, sc: o.s0 ?? 1, spin: o.spin || 0, done: o.done, y0: this.yaw }; this.goal = null; }
  stepFly(dt, W) {
    const f = this.fly; f.t = Math.min(1, f.t + dt / f.T); const k = f.t, e = k; const p = this.pos, ox = p.x, oy = p.y, oz = p.z;
    p.lerpVectors(f.from, f.to, e); p.y += 4 * f.h * e * (1 - e); f.sc = mix(f.s0, f.s1, ss(0.35, 1, k)); this.yaw = f.y0 + f.spin * k; this.vel.set((p.x - ox) / dt, (p.y - oy) / dt, (p.z - oz) / dt).clampLength(0, 9);
    if (k >= 1) { this.fly = null; const d = f.done; if (f.spin) this.yaw = f.y0; if (d) d(this); }
  }

  sync(dt, W, S, D, alt) {
    const R = this.root, u = this.u, K = this.kit; R.position.copy(this.pos); if (this.hide) { R.visible = false; return; } R.visible = this.gone > 0.02;
    R.rotation.set(this.tx, this.yaw, this.tz, 'YXZ'); if (this.wallQ) { R.quaternion.multiply(this.wallQ); }
    const s = this.sc * this.size * this.gone; R.scale.setScalar(s);
    u.uSq.value.set(this.sq, this.bx, this.bz, this.tw); u.uSw.value.x = this.cx; u.uSw.value.y = this.cz;
    u.uRp.value.set(this.rip, this.ripT * 13, 9 / Math.max(0.4, this.H), D.soft * 0.02 * Math.min(1, this.H + 0.15) * (1 + 0.5 * D.breathe));
    const wg = this.def.wag || [0.05, 1.6]; u.uWag.value.set(wg[0] * (1 + D.up + D.dance), this.t * wg[1] * (1 - 0.45 * Math.min(1, D.visc)), clamp(-this.vel.x * 0.03, -0.15, 0.15), D.melt);
    u.uKo.value.x = this.def.flat ? 0.05 * ss(0.03, 0.4, alt) + 0.012 * D.soft : 0; u.uC1.value.z = this.wet * 0.9; u.uC0.value.z = this.wet * 0.9;
    // すきとおる
    const cl = Math.max(u.uB0.value.y, u.uB1.value.y) > 0.03; if (cl !== this.mat.transparent) { this.mat.transparent = cl; this.mat.needsUpdate = true; if (cl && !this.pre) { this.pre = new Mesh(this.geo, prepassMaterial(u)); this.pre.frustumCulled = false; this.pre.renderOrder = -1; this.root.add(this.pre); } if (this.pre) this.pre.visible = cl; this.mesh.renderOrder = cl ? 1 : 0; }
    if (cl && this.pre) { this.pre.material.transparent = true; this.pre.renderOrder = 0; }
    // 毛
    const fl = Math.max(u.uB0.value.x, u.uB1.value.x); if (fl > 0.03) { this.ensureFur(); const F = this.fu.uFur.value; F.y = (this.def.furLen || clamp(this.maxR * 0.17, 0.03, 0.15)) * fl * 1.15; const n = clamp(Math.round(K.furN * (0.5 + fl * 0.5)), 5, 16); F.x = n; this.fur.geometry.instanceCount = n; F.z += (clamp(-this.vel.x * 0.35, -1, 1) - F.z) * Math.min(1, dt * 6); F.w += (clamp(-this.vel.z * 0.35 - this.vel.y * 0.1, -1, 1) - F.w) * Math.min(1, dt * 6); this.fur.visible = true; } else if (this.fur) this.fur.visible = false;
    // 花・氷・しずく
    const A = (kind, now, old) => { const on = Math.max(now, old) > 0.02; if (!on && !(this.deco && this.deco[kind])) return; const q = this.ensureDecor(kind); q.k += (now - q.k) * Math.min(1, dt * 1.6); q.m.visible = q.k > 0.01; q.du.uDe.value.x = q.k; q.du.uDe.value.y = q.k; q.du.uDe.value.w = kind === 'drip' ? (0.6 + D.hotN) * (1 - 0.45 * D.coldN) : 1; q.du.uDe2.value.y = Math.sqrt(s) || 1; const c = this.colr; q.du.uDc.value.x = c[0]; q.du.uDc.value.y = c[1]; q.du.uDc.value.z = c[2]; };
    A('flower', D.bloom, 0); A('ice', D.coldN > 0.2 ? (D.coldN - 0.15) * 0.9 : 0, 0); A('drip', this.wallQ ? 0 : D.goo > 0.05 ? D.goo : 0, 0);
    // 目
    const ek = this.def.face && this.def.face.always ? 1 : D.alive > 0.04 && this.kind !== 'splat0' ? 1 : 0; this.eyeK += (ek - this.eyeK) * Math.min(1, dt * 5);
    if (this.eyeK > 0.02 || this.face) {
      this.ensureFace(); this.face.visible = this.eyeK > 0.02; if (this.face.visible) {
        const f = this.fdef, k = this.eyeK * (1 + (f.always ? 0.35 : 0.5) * D.alive) * (f.always ? 1 : 0.85), up = f.up || 0; this.blT -= dt; if (this.blT < 0) { this.blT = 1.6 + rnd() * 3.6; this.blink = 1; } this.blink = Math.max(0, this.blink - dt * 6.5); this.joy = Math.max(0, (this.joy || 0) - dt * 0.7);
        const L = W.look; const dx = L.x - this.pos.x, dy = L.y - (this.pos.y + f.p[1] * s), dz = L.z - this.pos.z + 1.2, n = Math.hypot(dx, dy, dz) || 1, ca = Math.cos(this.yaw), sa = Math.sin(this.yaw), M = this.eyeM.uniforms; const lx = clamp((ca * dx - sa * dz) / n, -1, 1) * 0.75, ly = clamp(dy / n, -1, 1) * 0.6; M.uLook.value.x += (lx - M.uLook.value.x) * Math.min(1, dt * 7); M.uLook.value.y += (ly - M.uLook.value.y) * Math.min(1, dt * 7);
        M.uBlink.value = this.sleep ? 0.93 : Math.sin(Math.min(1, this.blink) * Math.PI); M.uJoy.value = Math.max(this.joy, D.dance * 0.7) * 0.85; M.uL.value = K.eyeL;
        const o = K.tmp, th = u.uKo.value.z * (this.fur ? 1.6 : 1), fz = f.p[2] + (D.fluff > 0.1 ? this.fu ? this.fu.uFur.value.y * 0.75 : 0 : 0) + Math.max(D.goo, D.sweet, D.cold) * th * 0.7;
        for (const e of this.eyes) { this.deform(f.p[0] + e.userData.s * f.gap, f.p[1], fz, o); e.position.copy(o); e.scale.set(f.s * k * 0.92, f.s * k * 1.08, f.s * k * 0.42); e.rotation.set(-up * 1.45, e.userData.s * (f.always ? 0.3 : 0.14), 0); }
        if (this.smile) { const my = f.p[1] - f.s * 1.05 * (up ? 0 : 1), mz = fz + f.s * 0.12 + (up ? f.s * 1.3 : 0); this.deform(f.p[0], my, mz, o); this.smile.position.copy(o); const q = f.s * k * (0.42 + 0.2 * this.joy + 0.25 * D.song * Math.max(0, Math.sin(W.beat * D.beat * Math.PI * 2))); this.smile.scale.set(q, q * (0.8 + 0.5 * this.joy), q); this.smile.rotation.x = -up * 1.45; for (const c of this.cheeks) { this.deform(f.p[0] + c.userData.s * (f.gap + f.s * 1.25), my + f.s * 0.15, mz - f.s * 0.1, o); c.position.copy(o); c.scale.set(f.s * k * 0.45, f.s * k * 0.3, f.s * k * 0.12); c.rotation.x = -up * 1.45; } }
      }
    }
  }
  worldOf(l, out) { return this.root.localToWorld(out.copy(l)); }
  center(out) { return out.set(this.pos.x, this.pos.y + (this.H * 0.5 - (this.def.fixed === 'wall' ? 0 : 0)) * this.sc * this.size, this.pos.z); }
}
export function splatGeometry(base) {
  const g = new BufferGeometry(); g.index = base.index; for (const k of ['position', 'normal', 'acol', 'aux', 'det', 'top']) g.setAttribute(k, base.attributes[k]); const n = base.attributes.position.count;
  g.setAttribute('pa0', new BufferAttribute(new Uint8Array(n * 4), 4, true)); g.setAttribute('pa1', new BufferAttribute(new Uint8Array(n * 4), 4, true)); g.boundingBox = base.boundingBox; g.boundingSphere = base.boundingSphere; return g;
}
