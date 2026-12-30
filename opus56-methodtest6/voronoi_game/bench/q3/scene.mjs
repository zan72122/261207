// 問い3の共通部品：同じ岩・同じ破片・同じ最初の速さを、どの方式にも渡す
import { makeRock } from '../../src/core/rockshape.js';
import { fracture } from '../../src/core/voronoi.js';
import { makeGround } from '../../src/core/ground.js';
import { rng, smooth } from '../../src/core/rng.js';

// 坂つきの地面：中央の平らな所へ、左右と奥からゆるく下る。奥の端は急（最大およそ35度）。小さな凸凹つき
export const slopeH = (x, z) => 0.10 * Math.max(0, -z - 0.2) + 0.028 * x * x + 0.55 * smooth(3.2, 5, Math.abs(x)) + 0.018 * Math.sin(x * 3.1 + 1) * Math.cos(z * 2.7) + 0.05 * Math.sin(z * 0.7);
export const ground = makeGround(slopeH, 12, 160);

const memo = new Map();
export function pieces(seed, n, radius = 0.6) {
  const k = `${seed}/${n}/${radius}`; if (memo.has(k)) return memo.get(k);
  const shape = makeRock(seed, { radius, level: 3 }), r = rng(seed * 31 + 5), a = r() * 6.28;
  const hit = [Math.cos(a) * 0.3 * radius, 0.72 * radius, Math.sin(a) * 0.3 * radius + 0.2 * radius];
  const f = fracture(shape, { n, seed, impact: hit, cavity: 0.42 }), o = { shape, f, hit, frags: f.frags.filter(Boolean) };
  memo.set(k, o); return o;
}
// ひらいた直後の速さ。外へそっと、上へふわり、たたいた所から遠ざかる向きに回る。power=1 が標準
export function launch(p, seed, power = 1) {
  const r = rng(seed * 97 + 3), R = p.shape.radius, k = Math.sqrt(R / 0.6) * power;
  return p.frags.map((q) => {
    const [x, y, z] = q.com, l = Math.hypot(x, z) || 1e-6, u = l / R;
    const out = (0.55 + 0.75 * u + 0.25 * r()) * k, up = (0.75 + 1.05 * Math.max(0, y / R) + 0.35 * r()) * k, s = (2.2 + 3 * r()) * power;
    return { v: [(x / l) * out + (r() - 0.5) * 0.25, up, (z / l) * out + (r() - 0.5) * 0.25], w: [(z / l) * s + r.gauss() * 0.8, r.gauss() * 0.9, (-x / l) * s + r.gauss() * 0.8] };
  });
}
// 岩は半径の3割ほど地面にうまっている
export const place = (p, g, x, z, sink = 0.24) => [x, g.h(x, z) + p.shape.radius * 0.86 - p.shape.radius * sink, z];
export const bodyOf = (q, at, l) => ({ x: at[0] + q.com[0], y: at[1] + q.com[1], z: at[2] + q.com[2], vx: l.v[0], vy: l.v[1], vz: l.v[2], wx: l.w[0], wy: l.w[1], wz: l.w[2], hull: q.hull, rmax: q.rmax, r: q.r, I: q.I, m: q.vol * 900 });
