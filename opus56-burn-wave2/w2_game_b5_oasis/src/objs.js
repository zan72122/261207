// 物の表：番号ごとの場所・大きさ・親子・種類と、触った時の動き方。頂点シェーダが読む2枚の絵（動かない表・いまの状態）もここで持つ
import { gl, tex2D, view } from './gl.js'; import MATS from './matlist.json'; import { hash2 as hashf } from './base/math.js';
const D2R = Math.PI / 180, MI = Object.fromEntries(MATS.map((m, i) => [m, i]));
export const has = (k, ...w) => w.some((q) => k.includes(q));
// 動き方 [種類, 強さ(b.w), 補助(c.w)]：1 回る戸 2 すべる 3 回り続ける 4 草木のしなり 5 お辞儀 6 小さな跳ね 7 ゆらゆら 8 ぶら下がりの揺れ
export function motionOf(t, k, s) {
  const big = Math.max(s[0], s[2]), h = s[1];
  if (t === 'character') return has(k, 'camel', 'donkey') ? [7, 0.035, 0.45] : has(k, 'sheep', 'lamb', 'dog', 'fennec') && !has(k, 'lambboy') ? [6, 0.16, 0] : has(k, 'cat') ? [6, 0.10, 0] : has(k, 'heron', 'duck') ? [6, 0.22, 0] : has(k, 'climber') ? [7, 0.05, 0.7] : [5, has(k, 'sit', 'grandma', 'elder') ? 0.30 : 0.42, has(k, 'sit', 'grandma') ? 0.22 : 0.52];
  if (t === 'tree') return [4, has(k, 'palm') ? 0.42 : 0.7, 0];
  if (t === 'scatter') { if (has(k, 'grass', 'reed', 'bush', 'tuft', 'crop', 'sprout', 'shrub', 'string', 'flower', 'rose', 'weed', 'frond')) return [4, 1.1, 0]; if (has(k, 'dove', 'bird')) return [6, 0.4, 0]; if (has(k, 'w_', 'paving', 'pave', 'ripple', 'rug', 'spill', 'wall', 'drift', 'ash', 'water', 'step_', 'field', 'path', 'road') || big > 2.6) return has(k, 'rock', 'crag', 'frame', 'wall') && h > 0.8 ? [9, 1, 0] : [0, 0, 0]; return [6, 0.09, 0]; }
  if (t === 'lamp') return has(k, 'hang') ? [8, 0.8, 0] : has(k, 'post', 'lamppost', 'lamp_post', 'tower', 'light') || h > 2 ? [4, 0.9, 0] : [7, 0.10, 1.3];
  if (t === 'prop') { if (has(k, 'boat')) return [7, 0.075, 0.42]; if (has(k, 'cart', 'saddle', 'cargo', 'tripod', 'loom', 'rack', 'net', 'shaduf', 'scaffold')) return [7, 0.03, 0.9]; if (has(k, 'laundry', 'flag', 'shade', 'awn')) return [7, 0.05, 0.6]; if (has(k, 'rug', 'garden')) return [0, 0, 0]; if (has(k, 'pier', 'scaffold', 'noria', 'col_base', 'dry_basin')) return [9, 1, 0]; if (has(k, 'planter', 'plant')) return [4, 1.0, 0]; if (has(k, 'pot', 'jar', 'jars', 'amphora')) return [7, 0.13, 1.4]; return big > 2.4 || h > 2.2 ? [7, 0.02, 1.1] : [6, 0.12, 0]; }
  return t === 'water' ? [0, 0, 0] : [9, 1, 0];
}
export class Objs {
  constructor(P) {
    const m = P.meta, v = (k) => view(P, m[k]); this.n = m.n; this.types = m.types; this.kinds = m.kinds; this.pos = v('pos'); this.size = v('size'); this.yaw = v('yaw'); this.par = v('par'); this.kind = v('kind'); this.ty = v('ty'); this.vis = v('vis'); this.lamps = v('lamps'); this.sub = m.sub; this.mv = new Map(m.mv.map((q) => [q[0], q])); const n = this.n; this.kids = new Map(); for (let i = 0; i < n; i++) if (this.par[i]) { const p = this.par[i] - 1; if (!this.kids.has(p)) this.kids.set(p, []); this.kids.get(p).push(i); }
    const S = (this.S = new Float32Array(256 * 512 * 4)), D = (this.D = new Float32Array(256 * 128 * 4)), B = 256 * 128 * 4; this.mk = new Uint8Array(n); this.proxies = new Map();
    for (let i = 0; i < n; i++) { const o = i * 4, a = i * 3, t = m.types[this.ty[i]], k = m.kinds[this.kind[i]], s = [this.size[a], this.size[a + 1], this.size[a + 2]], q = this.mv.get(i), part = this.par[i] > 0, y = this.yaw[i] * D2R, r = hashf(i, 3); let M = part ? [0, 0, 0] : motionOf(t, k, s), piv = [this.pos[a], this.pos[a + 1], this.pos[a + 2]], ax = [Math.cos(y), 0, -Math.sin(y)], amt = M[1];
      if (q) { const kd = q[1]; M = [{ door: 1, hinge: 1, lever: 1, slide: 2, lift: 2 }[kd] || 3, 0, 0]; piv = [q[2], q[3], q[4]]; ax = [q[5], q[6], q[7]]; amt = q[8]; }
      if (M[0] === 8) piv[1] += s[1]; if (M[0] === 4 || M[0] === 6) { const u = r * 6.283; ax = [Math.cos(u), 0, Math.sin(u)]; } S.set([...piv, M[0]], o); S.set([...ax, amt], B + o); S.set([s[1], this.par[i], r, M[2]], 2 * B + o); this.mk[i] = M[0]; D.set([-99, 0, 0, 0], o); }
    // 小さすぎて面が残らなかった遠くの戸・窓・灯りは、薄い箱で必ず形を持たせる
    this.alias = new Map(); this.boxes = 0; for (let i = 0; i < n; i++) { if (this.vis[i]) continue; const t = m.types[this.ty[i]], p = this.par[i] - 1, a = i * 3, b = p * 3, near = Math.max(Math.abs(this.pos[b]), Math.abs(this.pos[b + 2])) < 122; if (near || t === 'character' || t === 'water') { this.alias.set(i, p); continue; } const x = this.pos[b], z = this.pos[b + 2], rr = Math.hypot(x, z), key = (rr < 320 ? 0 : rr < 900 ? 1 : rr < 2800 ? 2 : 3) * 24 + Math.floor(((Math.atan2(x, -z) / (2 * Math.PI) + 1) % 1) * 24); if (!this.proxies.has(key)) this.proxies.set(key, []); const f = 0.16 + rr * 0.0002; this.proxies.get(key).push({ g: i, p: [this.pos[a], this.pos[a + 1], this.pos[a + 2]], s: [Math.max(0.5, this.size[a]), Math.max(0.6, this.size[a + 1]), this.size[a + 2] + f * 2], y: this.yaw[i] * D2R, m: MI[t === 'window' ? 'glass_warm' : t === 'lamp' ? 'lamp_glow' : t === 'door' ? 'wood_dark' : t === 'tower' ? 'adobe' : 'wood'] }); this.boxes++; }
    this.dirty = [0, 128];
  }
  // 色合いは配置ごと。部品は親と同じ
  tints(inst) { const B = 3 * 256 * 128 * 4; for (let i = 0; i < this.n; i++) this.S.set([1, 1, 1, 0], B + i * 4); for (const I of inst) for (let i = 0; i < I.length; i += 16) this.S.set([I[i + 12], I[i + 13], I[i + 14], 0], B + I[i + 3] * 4); for (let i = 0; i < this.n; i++) if (this.par[i]) { const p = (this.par[i] - 1) * 4; this.S.set(this.S.subarray(B + p, B + p + 4), B + i * 4); } }
  gpu(tx) { tx.gS = tex2D({ w: 256, h: 512, ifmt: gl.RGBA32F, fmt: gl.RGBA, type: gl.FLOAT, data: this.S, min: gl.NEAREST, mag: gl.NEAREST }); tx.gD = this.tD = tex2D({ w: 256, h: 128, ifmt: gl.RGBA32F, fmt: gl.RGBA, type: gl.FLOAT, data: this.D, min: gl.NEAREST, mag: gl.NEAREST }); this.dirty = [999, -1]; }
  touch(i) { const r = i >> 8; if (r < this.dirty[0]) this.dirty[0] = r; if (r > this.dirty[1]) this.dirty[1] = r; }
  set(i, t0, amp) { this.D[i * 4] = t0; this.D[i * 4 + 1] = amp; this.touch(i); } open(i, v) { this.D[i * 4 + 2] = v; this.touch(i); } light(i, v) { this.D[i * 4 + 3] = v; this.touch(i); }
  flush() { const [a, b] = this.dirty; if (b < a) return; gl.bindTexture(gl.TEXTURE_2D, this.tD.t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, a, 256, b - a + 1, gl.RGBA, gl.FLOAT, this.D, a * 1024); this.dirty = [999, -1]; }
  type(i) { return this.types[this.ty[i]]; } name(i) { return this.kinds[this.kind[i]]; } at(i) { return [this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]]; } dim(i) { return [this.size[i * 3], this.size[i * 3 + 1], this.size[i * 3 + 2]]; } root(i) { while (this.par[i]) i = this.par[i] - 1; return i; }
}
