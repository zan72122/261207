// 行進の論理。描画から独立（長時間テストをそのまま回せる）
import { E, SW, HOUSES, HW, onBridge, top } from './land.js';
import { clamp, lerp, ss } from './util.js';
export const STEP = .66, GAP = 1.55;    // 1拍で進む距離、隊列の間隔
const LOOK = 1.1;                       // 隊長がこの距離だけ手前で次の道を決める

export class Parade {
  constructor(on = {}) {
    this.on = on; this.trail = []; this.D = 0; this.v = 1; this.hold = false; this.members = []; this.waiting = []; this.beat = 0; this.stepNo = 0; this.laps = 0;
    this.sw = SW.map((s, i) => ({ ...s, want: 1, i })); this.gates = SW.filter(s => s.a.gate).map(s => ({ e: s.a, sw: s.id, v: 1, tgt: 1, drag: null }));
    this.trail.push({ e: E.b3, d: -E.b3.len }, { e: E.c3, d: 0 }); this.end = E.c3.len;
    this.add({ kind: 'bear', mode: 'march' }, .3);
  }
  add(w, d) { Object.assign(w, { d, lat: 0, c: 1, out: 1, feet: [0, 1].map(i => ({ d, lat: i ? -.15 : .15, h: 0, fd: d, fl: 0, td: d, tl: 0, up: false })), yaw: null, joinB: this.beat }); this.members.push(w); return w; }
  gateOf(e) { return this.gates.find(g => g.e === e); }
  tail() { return Math.min(...this.members.map(m => m.d)); }
  // 橋をこれから渡る・渡っている仲間がいるか（道に入ると決めた時点から、最後尾が渡り終わるまで）
  busy(g) { const t = this.tail() - .7; for (const q of this.trail) if (q.e === g.e && q.d + g.e.gate.s1 > t) return true; return false; }
  toggle(i, want) { const s = this.sw[i]; want ??= 1 - s.want; if (want === s.want) return false; s.want = want; return true; }
  loc(d) { let i = this.trail.length - 1; while (i > 0 && this.trail[i].d > d) i--; return this.trail[i]; }
  at(d, lat, o) { const q = this.loc(d); q.e.at(d - q.d, lat, o); o.e = q.e; o.s = d - q.d; return o; }
  // 歩く者 w の、距離 d・横 lat の足場
  surf(w, d, lat, o) {
    if (w.home) { w.home.edge.at(d, lat, o); o.e = w.home.edge; o.s = d; } else this.at(d, lat, o);
    if (Math.abs(lat) > HW - .02) { const y = o.y; o.y = top(o.x, o.z, y < 1.6).y; if (Math.abs(o.y - y) > .4) o.y = y; }
    return o;
  }
  call(house) { // ぜんまいが巻けて動物が出てくる
    const h = house, w = { kind: h.kind, home: h, mode: 'pop', d: h.js, lat: h.lat, c: 1, out: 0, feet: [0, 1].map(i => ({ d: h.js, lat: h.lat + (i ? -.15 : .15), h: 0, fd: h.js, fl: 0, td: h.js, tl: 0, up: false })), yaw: null, pop: 0 };
    this.waiting.push(w); return w;
  }
  extend() { // 道の先を決める。橋が下りきるまでは進めない
    const last = this.trail[this.trail.length - 1].e, s = this.sw.find(q => q.node === last.b);
    let nx;
    if (s) { nx = s.want ? s.b : s.a; const g = this.gateOf(nx); if (g && g.v > .002) return false; } else { nx = SW.find(q => q.a === last || q.b === last).next; }
    this.trail.push({ e: nx, d: this.end }); this.end += nx.len; if (nx === E.c3) this.laps++;
    while (this.trail.length > 3 && this.trail[1].d < this.D - 75) this.trail.shift();
    return true;
  }
  // db = 進んだ拍、beat = 今の拍
  update(beat, db, dt) {
    this.beat = beat;
    for (const g of this.gates) {
      g.tgt = this.sw[g.sw].want; g.wait = g.tgt === 1 && g.v < .999 && this.busy(g);
      const t = g.wait ? 0 : g.tgt, was = g.v; g.v += clamp(t - g.v, -dt / 1.1, dt / 1.3); if (Math.abs(g.v - t) < 1e-4) g.v = t;
      if (was > 0 && g.v === 0) this.on.land?.(g); if (was === 0 && g.v > 0) this.on.lift?.(g);
    }
    let ok = true; while (this.D + LOOK > this.end) if (!this.extend()) { ok = false; break; }
    this.hold = !ok; this.v = ok ? Math.min(1, this.v + dt * 2.5) : Math.max(0, this.v - dt * 5);
    const adv = STEP * this.v * db; this.D = Math.min(this.D + adv, this.end - (ok ? LOOK * .2 : .35));
    const step = Math.floor(beat * 2), isBeat = step !== this.stepNo && step % 2 === 0;
    // 待っている仲間が、列の一番うしろに入れるか
    for (const w of [...this.waiting]) {
      if (w.mode === 'pop') { w.pop = Math.min(1, w.pop + dt / .8); w.out = Math.min(1, w.out + dt / .35); if (w.pop >= 1) { w.mode = 'wait'; this.on.out?.(w); } continue; }
      const slot = this.D - this.members.length * GAP;
      for (let i = this.trail.length - 1; i >= 0; i--) {
        const q = this.trail[i], dj = q.d + w.home.js; if (q.e !== w.home.edge || slot < dj) continue;
        if (slot - dj > 24 || !this.clearWay(dj, slot)) break;
        for (const f of w.feet) { f.d += q.d; f.fd += q.d; f.td += q.d; } w.d = dj; w.home0 = w.home; w.home = null; w.mode = 'run'; w.lat0 = w.lat; w.t = 0; this.members.push(w); this.waiting.splice(this.waiting.indexOf(w), 1); this.on.join?.(w, this.members.length); break;
      }
    }
    this.members.forEach((w, i) => {
      const slot = this.D - i * GAP, pd = w.d;
      if (w.mode === 'run') { w.t += dt; w.lat = w.lat0 * (1 - ss(0, 1.1, w.t)); const g = slot - w.d; w.d += db * STEP * (this.v + Math.min(1.5, g * 1.1)); if (w.d >= slot - .02) { w.d = Math.min(w.d, slot); w.mode = 'march'; w.lat = 0; this.on.line?.(w); } if (isBeat) w.c = g > .5 ? 2 : 1; }
      else { w.d = slot; w.lat = 0; if (isBeat) w.c = 1; }
      w.v = db > 0 ? (w.d - pd) / db : 0; if (w.d > pd) this.on.pass?.(w, pd, w.d, i);
    });
    const nw = step !== this.stepNo; this.stepNo = step;
    for (const w of this.members) this.step(w, beat, nw, step); for (const w of this.waiting) if (w.mode === 'wait') this.step(w, beat, nw, step);
  }
  clearWay(a, b) { for (const q of this.trail) { const g = this.gateOf(q.e); if (g && q.d + q.e.gate.s1 > a && q.d + q.e.gate.s0 < b && (g.v > .001 || g.tgt === 1)) return false; } return true; }
  // 足：拍で着地した場所に固定され、上げた足だけが次の着地点へ動く（すべらない）
  step(w, beat, nw, step) {
    if (nw && (w.c === 2 || step % 2 === 0)) {
      const k = w.c === 2 ? step % 2 : (step / 2) % 2;
      w.feet.forEach((f, i) => { if (f.up) { f.d = f.td; f.lat = f.tl; f.up = false; f.h = 0; } if (i === k) { f.up = true; f.fd = f.d; f.fl = f.lat; } });
    }
    const u = w.c === 2 ? beat * 2 % 1 : beat % 1, v = w.mode === 'wait' ? 0 : (w.v || 0) / w.c;
    w.feet.forEach((f, i) => {
      if (!f.up) return;
      const side = (w.mode === 'wait' ? w.lat : w.lat * (1 - u)) + (i ? -.15 : .15); f.td = w.d + v * (1 - u) + v * .5; f.tl = side;
      const e = ss(0, 1, u); f.d = lerp(f.fd, f.td, e); f.lat = lerp(f.fl, f.tl, e); f.h = Math.sin(Math.PI * u) * (v > .1 ? .17 : .13);
    });
  }
  occupied(e, a, b) { return this.members.some(w => { const q = this.loc(w.d); return q.e === e && w.d - q.d > a && w.d - q.d < b; }); }
}
