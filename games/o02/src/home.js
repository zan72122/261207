// 小屋：牧場がいっぱいになったヒナは、消えずに歩いて家へ帰る。戸口から顔を出し、お祝いや小屋をさわった時に出てくる
import { hyp, clamp, damp, rnd, mix } from './util.js';
import { COOP } from './world.js';
import { EYE } from './actors.js';

const cs = Math.cos(COOP.a), sn = Math.sin(COOP.a);
const at = (x, y, z) => [COOP.x + x * cs + z * sn, 0.05 + y, COOP.z - x * sn + z * cs]; // 小屋の中の位置 → 牧場の位置
export const DOOR = at(0, 0.62, 0.9);
const FOOT = at(0, 0.06, 2.35), TOP = at(0, 0.62, 1.1), IN = at(0, 0.62, 0.25);
const LIM = 16; // 牧場を歩くヒナの数

export function makeHome({ G, chicks, snd, fx, act, after, spot, save, EB, sheep }) {
  const list = []; // 中で休んでいる子 [からの色, はちまき, ぼうし, 育ち, 金色]
  const rec = (c) => [c.type, c.band ? 1 : 0, c.hat, c.kin || 0, c.gold ? 1 : 0], peeks = () => chicks.L.filter((c) => c.pk), walkers = () => chicks.L.filter((c) => c.st === 'walk' && !c.on);
  let gap = 0;
  // 帰る：坂道をのぼって、戸口へ
  function send(c) {
    const P = [[c.x, c.y, c.z], FOOT, TOP, IN], D = [0]; for (let i = 1; i < 4; i++) D[i] = D[i - 1] + hyp(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2]); let s = 0; c.on = 'coop'; c.st = 'ride'; c.fol = c.run = 0; c.face = undefined; c.sx = undefined; c.mate && (c.mate.mate = null); c.mate = null; c.eye = EYE.happy; c.eT = 1;
    c.pos = (c) => { s += (G.d || 0) * 2.5; let i = 1; while (i < 3 && s > D[i]) i++; const u = clamp((s - D[i - 1]) / (D[i] - D[i - 1] || 1)), a = P[i - 1], b = P[i]; c.x = mix(a[0], b[0], u); c.z = mix(a[2], b[2], u); c.y = mix(a[1], b[1], u) + Math.abs(Math.sin(s * 4.2)) * 0.13; c.yt = Math.atan2(b[0] - a[0], b[2] - a[2]); c.near = i > 1; if (s >= D[3]) c.in = 1; };
  }
  // 戸口から顔を出す（2羽まで）
  function peek(r, side) {
    const c = chicks.add(...at(side * 0.25, 0.56, 0.2), { type: r[0], band: r[1], hat: r[2], kin: r[3], gold: r[4], st: 'ride', yaw: COOP.a, sc: 0.84 }); c.on = 'coop'; c.pk = side; let z = 0.1;
    c.pos = (c) => { z = damp(z, chicks.L.some((q) => q.near && !q.pk) ? 0.1 : 0.66 + 0.05 * Math.sin(G.rt * 1.3 + side), 4, G.d || 0); [c.x, c.y, c.z] = at(side * 0.25, 0.56, z); c.yt = COOP.a - side * 0.12 + 0.12 * Math.sin(G.rt * 0.7 + side); };
  }
  // 出てくる：戸口から、ぴょんと飛んで [x, z] へ
  function out(n, to, land) {
    let k = 0; for (; k < n; k++) { let c = peeks()[0]; if (!c) { const r = list.pop(); if (!r) break; c = chicks.add(...DOOR, { type: r[0], band: r[1], hat: r[2], kin: r[3], gold: r[4], st: 'ride' }); } c.pk = 0; c.on = 'coop'; const h = c; h.pos = (c) => { [c.x, c.y, c.z] = DOOR; c.yt = COOP.a; };
      after(k * 0.14, () => { if (!chicks.L.includes(h)) return; const [x, z] = to(h, k), vy = 6.4, T = (2 * vy) / 11 + 0.08; h.on = null; h.pos = null; h.st = 'air'; h.sc = Math.max(h.sc, 1.16); h.x = DOOR[0]; h.y = DOOR[1]; h.z = DOOR[2]; h.vx = (x - h.x) / T; h.vz = (z - h.z) / T; h.vy = vy; h.tx = x; h.tz = z; h.stayT = G.t + 14; h.eye = EYE.happy; h.eT = 1.2; h.sq.kick(6); snd.play('pop', 1 + k * 0.1); snd.play('chirp', k % 8, 0.12); fx.burst('feather', DOOR[0], DOOR[1] + 0.3, DOOR[2], 2, 2, { s: 0.1, life: 1.6, g: 1.4, drag: 1.7, floor: 1 }); h.land = (c) => { c.land = null; land && land(c); }; }); }
    return k;
  }
  // いっぱいの時に、だれから帰るか：ふつうの子の、先にかえった子から
  const order = (c) => (c.gold ? 4 : 0) + (c.kin ? 2 : 0) + (c.mate ? 1 : 0);
  function step(d) {
    for (const c of [...chicks.L]) if (c.in) { chicks.L.splice(chicks.L.indexOf(c), 1); list.push(rec(c)); snd.play('peep'); act('grow.chick_home'); save(); }
    if (G.phase !== 'party' && !(G.dance > 0) && list.length) { const p = peeks(); if (p.length < 2 && !chicks.L.some((c) => c.near)) peek(list.pop(), p.some((c) => c.pk === 1) ? -1 : 1); }
    if ((gap -= d) > 0 || G.phase !== 'play' || G.dance > 0 || G.runner || G.hud) return; const W = walkers(); if (W.length <= LIM) return; gap = 0.45;
    const L = W.filter((c) => !c.run && !(c.stayT > G.t)).sort((a, b) => order(a) - order(b)); if (L.length) send(L[0]);
  }
  // 描ける数をこえそうな時は、その場で家にいることにする
  chicks.full = () => { const c = walkers().sort((a, b) => order(a) - order(b))[0] || chicks.L.find((c) => c.st !== 'ride') || chicks.L[0]; chicks.L.splice(chicks.L.indexOf(c), 1); list.push(rec(c)); };
  const count = () => list.length + peeks().length + chicks.L.filter((c) => c.on === 'coop' && !c.pk).length;
  return { step, count, saved: () => [...list, ...chicks.L.filter((c) => c.on === 'coop').map(rec)], load: (L) => list.push(...L),
    party: () => out(Math.max(0, Math.min(count(), 28 - chicks.L.filter((c) => c.on !== 'coop').length)), (c) => { c.sx = undefined; const [x, z] = spot(chicks.L.indexOf(c)); c.sx = x; c.sz = z; return [x, z]; }, (c) => { if (G.dance) c.st = 'dance'; c.tx = c.sx; c.tz = c.sz; }),
    tap: () => out(Math.min(3, count()), (c, k) => [DOOR[0] + 1.9 + k * 0.75, DOOR[2] + 1.5 + (k % 2) * 0.5]) };
}
