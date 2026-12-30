// 運ぶ物・積まれる物・並ぶ物。毎回、ある物を数えて置き直す
import * as T from 'three';
import { Props } from '../engine/world.js';
import { ss } from '../engine/common.js';
const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), E = new T.Euler(0, 0, 0, 'YXZ');
export class Things {
  constructor(w) { const W = w.W, mk = (n, k, wide) => new Props(W, W.props[n], k, w.scene, { wide }); this.P = { sheaf: mk('sheaf', 26, true), sack: mk('sack', 44, true), loaf: mk('loaf', 60), batard: mk('batard', 40), wool: mk('wool', 70), roll: mk('roll', 8), basket: mk('basket', 4), apple: mk('apple', 4), brush: mk('brush', 1) }; this.n = {}; this.fly = []; this.stub = new Props(W, W.props.stubble, 1400, w.scene, { shadow: false }); this.sn = 0; }
  begin() { for (const k in this.P) this.n[k] = 0; }
  put(k, x, y, z, o = {}) { const p = this.P[k]; if (this.n[k] >= p.m.instanceMatrix.count) return; const s = o.s ?? 1; E.set(o.rx || 0, o.r || 0, o.rz || 0); Q.setFromEuler(E); S.set(s * (o.sx || 1), s * (o.sy || 1), s * (o.sx || 1)); P.set(0, -(o.pv || 0), 0).multiply(S).applyQuaternion(Q); P.x += x; P.y += y; P.z += z; M.compose(P, Q, S); const c = o.c || [1, 1, 1]; p.set(this.n[k]++, M, c[0], c[1], c[2], o.l || 0); }
  // 弧をえがいて動かす
  toss(k, a, b, dur, o = {}) { this.fly.push({ k, a, b, dur, t: -(o.wait || 0), o, arc: o.arc ?? .8 }); }
  update(dt) { this.begin(); this.fly = this.fly.filter(f => { f.t += dt; if (f.t >= f.dur) { f.o.then?.(); return false; } const k = Math.max(0, f.t / f.dur), e = ss(0, 1, k), i = 1 - e; if (f.t < 0 && f.o.hide) return true; const b = typeof f.b === 'function' ? f.b() : f.b; this.put(f.k, f.a[0] * i + b[0] * e, f.a[1] * i + b[1] * e + Math.sin(k * Math.PI) * f.arc, f.a[2] * i + b[2] * e, { ...f.o.p, r: (f.o.p?.r || 0) + (f.o.spin || 0) * k, s: (f.o.p?.s ?? 1) * (f.o.s0 !== undefined ? f.o.s0 + (1 - f.o.s0) * e : 1) }); return true; }); }
  end() { for (const k in this.P) { const m = this.P[k].m; m.count = this.n[k]; m.visible = m.count > 0; } }
  stubble(x, y, z, r, s) { const i = this.sn++ % 1400; E.set(0, r, 0); M.compose(P.set(x, y, z), Q.setFromEuler(E), S.set(s, s, s)); this.stub.set(i, M); }
}
