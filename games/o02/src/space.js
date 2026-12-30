// 居場所：役者どうし・場所・水に浮かぶもの・石の上のものが、めりこまないようにする。動いたあと、描く前に1回
import { hyp, clamp } from './util.js';
import { POND, NEST, SLAB, PEAK, BED, COOP, pondE } from './world.js';
import { KIND } from './actors.js';

export const NEAR = 1.95; // めんどりと ひつじの間
const YARD = [[-2.35, -0.6], [-1.6, -1.1], [-0.6, -1.0], [0.75, -0.55]]; // ひつじが立てる所
export function makeSpace({ G, hen, sheep, eggs, chicks, yolks, boats, dodge }) {
  const keep = { hen: [[PEAK.x, PEAK.z, 1.5], [NEST.x, NEST.z, 2.12], [BED.x, BED.z, 2.1], [COOP.x + 0.1, COOP.z + 0.2, 2.4]], sheep: [[PEAK.x, PEAK.z, 1.55], [NEST.x, NEST.z, 2.45], [BED.x, BED.z, 2.2], [COOP.x + 0.1, COOP.z + 0.2, 2.5]] };
  const box = { hen: [-6, 5.2, -2.6, 4.4], sheep: [-3, 2, -1.2, 0.5] }, old = {}; let tight = 0, esc = 0;
  // 場所のほうは動かないので、役者をふちまで出す
  function clear(o, who, k) {
    for (const [x, z, m] of keep[who]) { const dx = o.x - x, dz = o.z - z, q = hyp(dx, dz) || 0.01; if (q < m) { o.x += (dx / q) * (m - q) * k; o.z += (dz / q) * (m - q) * k; } }
    { const dx = o.x - SLAB.x, dz = o.z - SLAB.z, q = hyp(dx / 2.1, dz / 1.6) || 0.01; if (q < 1) { o.x += (dx / q - dx) * k; o.z += (dz / q - dz) * k; } }
    const e = pondE(o.x, o.z); if (e < 1.5) { const dx = o.x - POND.x, dz = o.z - POND.z; o.x += (dx * 1.5 / (e || 0.01) - dx) * k; o.z += (dz * 1.5 / (e || 0.01) - dz) * k; }
    const b = box[who]; o.x = clamp(o.x, b[0], b[1]); o.z = clamp(o.z, b[2], b[3]);
  }
  // 歩いているのに進めない時は、そこを着いた所にする
  const stuck = (o, who, going, d) => { const p = (old[who] ||= { x: o.x, z: o.z, t: 0, s: 0 }); p.t += d; if (p.t < 0.4) return false; const m = hyp(o.x - p.x, o.z - p.z); p.s = going && m < 0.12 ? p.s + p.t : 0; p.x = o.x; p.z = o.z; p.t = 0; if (p.s > 0.7) { p.s = 0; return true; } return false; };
  function actors(d) {
    const k = 1 - Math.exp(-16 * d), carried = sheep.sit || eggs.some((e) => e.seat !== undefined), hf = hen.base > 0 || hen.tw || (hen.busy && !hen.walk) || ((G.phase === 'ready' || G.phase === 'burst' || G.phase === 'warm') && !hen.walk), sx = sheep.x, sz = sheep.z, idle = hyp(sheep.tx - sheep.x, sheep.tz - sheep.z) < 0.2;
    // めんどりの行き先が ひつじの居場所と重なる時は、着く前に ひつじが歩いてどく
    if (hen.walk && !carried && sheep.calm <= 1 && hyp(hen.walk.x - sheep.tx, hen.walk.z - sheep.tz) < 2.05 && !eggs.some((e) => e.stone)) { const w = hen.walk, c = YARD.filter(([x, z]) => hyp(w.x - x, w.z - z) >= 2.05).sort((a, b) => hyp(a[0] - sheep.x, a[1] - sheep.z) - hyp(b[0] - sheep.x, b[1] - sheep.z))[0]; if (c) { [sheep.tx, sheep.tz] = c; sheep.wait = 0; sheep.calm = 0; sheep.sp = 1.7; esc = 1.6; } }
    for (let i = 0; i < 3; i++) {
      const dx = hen.x - sheep.x, dz = hen.z - sheep.z, q = hyp(dx, dz) || 0.01;
      if (q < NEAR && sheep.y < 1) { const v = (NEAR - q) * k, h = hf ? 0 : carried ? 1 : 0.5; let ux = dx / q, uz = dz / q; if (hen.walk) { ux *= 0.3; uz = dz < -0.6 ? -1 : 1; const l = hyp(ux, uz); ux /= l; uz /= l; } /* すれちがう時は、前へ押さずに 手前と奥へ分かれる */ hen.x += ux * v * h; hen.z += uz * v * h; sheep.x -= ux * v * (1 - h); sheep.z -= uz * v * (1 - h); }
      const r = G.runner; if (r && r.st === 'run') for (const o of [sheep, hen]) { if (o === hen ? hen.base || hen.tw || hf : carried) continue; const ax = o.x - r.x, az = o.z - r.z, m = hyp(ax, az) || 0.01; if (m < 1.15) { o.x += (ax / m) * (1.15 - m) * k; o.z += (az / m) * (1.15 - m) * k; } } // 走るたまごには、2人とも道をあける
      if (!hen.base && !hen.tw && !hen.busy) clear(hen, 'hen', k); clear(sheep, 'sheep', k);
    }
    // はさまれて離れられない時は、ひつじが広いほうへ歩いて出る
    { const q = hyp(hen.x - sheep.x, hen.z - sheep.z); tight = q < NEAR - 0.2 && !hen.walk && !carried && !hen.base && !hen.tw && sheep.y < 1 ? tight + d : 0; if (tight > 0.3) { tight = -1.2; sheep.calm = Math.min(sheep.calm, 0); sheep.wait = 0; sheep.sp = 1.7; const left = hen.x > -0.4; sheep.tx = left ? -2.3 : 0.75; sheep.tz = hen.z > -0.4 ? -1.1 : 0.4; esc = 1.6; } if (esc > 0 && (esc -= d) <= 0) sheep.sp = 0.55; }
    const mv = hyp(sheep.x - sx, sheep.z - sz); if (mv > 0.004) sheep.push = clamp(mv / d / 1.2); if (idle && mv > 0 && esc <= 0) { sheep.tx = sheep.x; sheep.tz = sheep.z; }
    if (stuck(hen, 'hen', !!hen.walk, d) && hen.walk) { hen.walk.x = hen.x; hen.walk.z = hen.z; } if (stuck(sheep, 'sheep', !idle && sheep.wait <= 0 && sheep.calm <= 0, d)) { sheep.tx = sheep.x; sheep.tz = sheep.z; }
  }
  // 池：たまご・ふねは動かず、浮き輪の子がゆずる
  const afloat = () => [...eggs.filter((e) => e.wet && e.st === 'show').map((o) => ({ o, w: 0 })), ...boats.map((o) => ({ o, w: o.fx || o.wait ? 0.05 : 0.25 })), ...yolks.L.filter((y) => y.fl && y.st === 'home').map((o) => ({ o, w: 1 }))];
  function water(d) {
    const L = afloat(), k = 1 - Math.exp(-20 * d); for (let n = 0; n < 2; n++) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], W = a.w + b.w; if (!W) continue; let dx = b.o.x - a.o.x, dz = b.o.z - a.o.z, q = hyp(dx, dz); if (q < 0.01) { dx = 0.6; dz = 0.8; q = 1; } if (q >= 1.12) continue; const v = (1.12 - q) * k; a.o.x -= (dx / q) * v * (a.w / W); a.o.z -= (dz / q) * v * (a.w / W); b.o.x += (dx / q) * v * (b.w / W); b.o.z += (dz / q) * v * (b.w / W); }
    for (const { o, w } of L) if (w === 1) { const e = hyp((o.x - POND.x) / 1.45, (o.z - POND.z) / 0.8); if (e > 1) { o.x = POND.x + (o.x - POND.x) / e; o.z = POND.z + (o.z - POND.z) / e; } }
  }
  // 草にいる きみまるは、だれかが近くに立ったら、ぴょんと横へどく
  function grass(d) { for (const y of yolks.L) { if (y.st !== 'home' || y.par || y.fl || y.kind === KIND.sun || y.kind === KIND.hero) continue; const near = [sheep, hen].some((o) => !(o === hen && (hen.base || hen.tw)) && hyp(o.x - y.x, o.z - y.z) < 0.62 + 0.36 * y.r); y.nr = near ? (y.nr || 0) + d : 0; if (y.nr > 0.1 && y.t2 > 0.5) { y.nr = 0; dodge(y); return; } } }
  // ヒナは、置いたたまごと 草のきみまるを よけて歩く。通れない時は行き先を変える
  function small(d) { const k = 1 - Math.exp(-10 * d), R = eggs.filter((e) => e.st === 'rest' || e.st === 'bed'), Y = yolks.L.filter((y) => y.st === 'home' && !y.par && !y.fl && y.kind !== KIND.hero); for (const c of chicks.L) { if (c.st !== 'walk' || c.run) continue; let m = 0; for (const [L, r] of [[R, 0.8], [Y, 0.86]]) for (const o of L) { const dx = c.x - o.x, dz = c.z - o.z, q = hyp(dx, dz) || 0.01, w = r * (o.r && o.r > 1 ? o.r : 1); if (q < w) { c.x += (dx / q) * (w - q) * k; c.z += (dz / q) * (w - q) * k; m = 1; } } c.bl = m ? (c.bl || 0) + d : 0; if (c.bl > 0.5 && !c.fol) { c.bl = 0; let b = null, bs = 0.6; for (let i = 0; i < 14; i++) { const p = G.wander(c), s = Math.min(1, ...R.map((o) => hyp(o.x - p[0], o.z - p[1]))) - 0.1 * hyp(p[0] - c.x, p[1] - c.z); if (s > bs) { bs = s; b = p; } } if (b) { const [x, z] = b, vy = 4.6, T = (2 * vy) / 11; Object.assign(c, { st: 'air', vx: (x - c.x) / T, vz: (z - c.z) / T, vy, tx: x, tz: z }); } } /* はさまれたら、ぴょんと とびこえる */ } }
  // 水の上の空いている所。いまの位置に近いほうから
  function freeWater(x, z) { const L = afloat(); let best = null, b = -9; for (const X of [-1.05, -0.5, 0, 0.5, 1.05]) for (const Z of [-0.42, 0, 0.42]) { if (hyp(X / 1.45, Z / 0.8) > 1) continue; const px = POND.x + X, pz = POND.z + Z, m = Math.min(1.3, ...L.map(({ o, w }) => hyp(o.x - px, o.z - pz) * (w === 1 ? 1.25 : 1))), s = m * 2 - hyp(px - x, pz - z) * 0.4; if (s > b) { b = s; best = [px, pz]; } } return best; }
  // 石の上：いまいる子から、いちばん離れた左右どちらか
  const sunny = (me) => yolks.L.filter((y) => y.kind === KIND.sun && y !== me && (y.st === 'home' || y.st === 'arc')).map((y) => (y.st === 'arc' ? { x: y.a.tx, z: y.a.tz } : y));
  return { step: (d) => { if (d <= 0) return; actors(d); water(d); grass(d); small(d); }, freeWater, sunny, afloat };
}
