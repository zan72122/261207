// 姿勢＝動作側の唯一の出力。数値だけで、描画の情報は入らない。
import { q as Q, v as V } from '../core/m.js';
import { JOINTS, PARENT, OFFSET, SIGNALS } from './rig.js';
const N = JOINTS.length;
export class Pose {
  constructor() {
    this.root = [0, 0, 0];                               // 腰の世界位置
    this.q = JOINTS.map(() => [0, 0, 0, 1]);             // 各関節の局所回転（腰は世界回転）
    this.s = new Float32Array(SIGNALS.length);           // 信号
    this.support = { p: [0, 0, 0], n: [0, 1, 0], t: [0, 0, 1], b: [1, 0, 0], r: 0 }; // 体を支える面。r>0 なら樋（とい）の半径
    this.wp = JOINTS.map(() => [0, 0, 0]);               // 世界位置（派生値）
    this.wq = JOINTS.map(() => [0, 0, 0, 1]);            // 世界回転（派生値）
  }
  fk() {
    for (let i = 0; i < N; i++) {
      const p = PARENT[i];
      if (p < 0) { this.wp[i] = this.root.slice(); this.wq[i] = this.q[i].slice(); }
      else { this.wq[i] = Q.mul(this.wq[p], this.q[i]); this.wp[i] = V.add(this.wp[p], Q.rot(this.wq[p], OFFSET[i])); }
    }
    return this;
  }
  copy(o) { this.root = o.root.slice(); for (let i = 0; i < N; i++) this.q[i] = o.q[i].slice(); this.s.set(o.s); const a = this.support, b = o.support; a.p = b.p.slice(); a.n = b.n.slice(); a.t = b.t.slice(); a.b = b.b.slice(); a.r = b.r; return this; }
  // 検証用：姿勢の全数値（ビット単位の比較に使う）
  dump(out) { out.push(...this.root); for (const a of this.q) out.push(...a); out.push(...this.s, ...this.support.p, ...this.support.n, this.support.r); return out; }
}
