// 灯台：灯がともると光の筋がゆっくり回り、雲の上をなでていく。触ると明るくなり、筋がひと回り早く駆けて、触れた所を照らしに来る
import { clamp, smooth, norm, wrap } from '../base/math.js';
export const BEACON = { cloud_lighthouse: { len: 430, w: 1.5, per: 15, r: 1, amp: 1 }, cloud_lighthouse_2: { len: 330, w: 1.3, per: 12, r: -1, amp: 0.75 } };
export class Beacons {
  constructor(id, lights) { this.L = []; for (const n in BEACON) { const sid = id.get(n); if (sid === undefined) continue; const l = lights.filter((q) => q[7] === sid).sort((a, b) => b[6] - a[6])[0]; this.L.push({ sid, p: l.slice(0, 3), a: this.L.length * 1.9, on: 0, up: 0, to: null, ...BEACON[n] }); } this.out = []; }
  // 触れた。at があれば、筋がそこへ向く
  touch(sid, eye) { const b = this.L.find((q) => q.sid === sid); if (!b) return; b.up = 1; b.hold = 2.6; b.to = eye ? Math.atan2(eye[2] - b.p[2], eye[0] - b.p[0]) + 0.10 : null; }
  update(dt, lit, el, C) {
    const n = smooth(3.5, -3, el); this.out.length = 0;
    for (const b of this.L) { b.on += (lit[b.sid] * n - b.on) * (1 - Math.exp(-dt * 0.9)); b.up = Math.max(0, b.up - dt * 0.28); const w = (b.r * Math.PI * 2) / b.per;
      if (b.hold > 0) { b.hold -= dt; if (b.to !== null) { let e = wrap(b.to - b.a); const e2 = wrap(b.to + Math.PI - b.a); if (Math.abs(e2) < Math.abs(e)) e = e2; b.a += clamp(e * 3.2, -2.6, 2.6) * dt; } } else b.a += w * dt * (1 + 1.2 * b.up);
      const k = b.on * b.amp * (1 + 1.6 * b.up); b.k = k; if (k < 0.01) continue;
      for (const s of [0, Math.PI]) { const a = b.a + s, d = [Math.cos(a), Math.sin(a)], D = norm([d[0], -0.050, d[1]]); this.out.push({ p: b.p, len: b.len, d: D, k: 0.55 * k, col: [1, 0.80, 0.48], w: b.w });
        // 雲に当たる所: 先へ行くほど広く淡い
        for (const [t, r, st, i] of [[70, 11, 3.4, 0.50], [150, 19, 3.2, 0.62], [255, 30, 2.9, 0.48], [370, 42, 2.4, 0.26]]) if (t < b.len) C.push(b.p[0] + d[0] * t, b.p[2] + d[1] * t, r, a, 0.62 * i * k, 0.44 * i * k, 0.21 * i * k, 1.6 * i * k, 0, st, 0, 0); } }
  }
}
