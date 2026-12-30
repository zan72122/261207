/* びんの粒と、花火・光の粒の検査。node measure/jar.mjs → results/jar.json。静かな機械で測る時は QUIET=1 をつける。描かずに計算だけを回す */
import fs from 'node:fs'; import os from 'node:os'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), src = fs.readFileSync(root + '/js/scene/jar.js', 'utf8');
const fresh = () => { const c = vm.createContext({ Math }); vm.runInContext(src, c); return c.Jar; };
/** 内がわの線の内にいるか。粒の中心から線までの距離で見る（正なら内） */
const wall = (J, b) => { const q = Math.hypot(b.x, b.z); let m = 1e9, s = 1; for (let i = 1; i < J.IN.length; i++) { const [ax, ay] = J.IN[i - 1], [bx, by] = J.IN[i], ex = bx - ax, ey = by - ay, t = Math.min(1, Math.max(0, ((q - ax) * ex + (b.y - ay) * ey) / (ex * ex + ey * ey))), dx = q - ax - ex * t, dy = b.y - ay - ey * t, d = Math.hypot(dx, dy); if (d < m) { m = d; s = ex * dy - ey * dx >= 0 ? 1 : -1; } } return m * s; };
const speed = (J, dt, n) => { const a = J.beads.map(b => [b.x, b.y, b.z]); for (let i = 0; i < n; i++) J.step(dt); return J.beads.reduce((s, b, i) => s + Math.hypot(b.x - a[i][0], b.y - a[i][1], b.z - a[i][2]), 0) / J.count / (dt * n); };
const run = ({ dts, gap, n = 90, side = 0 }) => {
  const J = fresh(); let k = 0, T = 0, next = 0, worst = 1, escaped = 0, lands = [], cost = [], top = []; J.onLand = (s, c) => lands.push([s, c]);
  const look = () => { for (const b of J.beads) if (b.y < 2.33) { const d = wall(J, b); worst = Math.min(worst, d / J.R); if (d < 0) escaped++; } else if (Math.hypot(b.x, b.z) > .57) escaped++; };
  const one = i => { const dt = dts[i % dts.length], a = process.hrtime.bigint(); J.step(dt); cost.push(Number(process.hrtime.bigint() - a) / 1e6); T += dt; look(); };
  let i = 0; for (; k < n;) { while (T >= next && k < n) { const m = J.mouth, a = k * 1.7; J.drop({ x: m[0] + Math.sin(a) * side, y: m[1], z: m[2] + Math.cos(a) * side, vx: Math.cos(a) * side * 3, vy: -1.5, vz: Math.sin(a) * side * 3 }); k++; next += gap; } one(i++); }
  const end = T; let quiet = null; while (T < end + 3) { one(i++); if (quiet === null && J.awake === 0) quiet = +(T - end).toFixed(2); }
  const v3 = speed(J, 1 / 60, 30), ys = J.beads.map(b => b.y + J.R).sort((a, b) => b - a); let gapMax = 0; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const p = J.beads[a], q = J.beads[b]; gapMax = Math.max(gapMax, 2 * J.R - Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z)); }
  cost.sort((a, b) => a - b); const at = p => +cost[Math.min(cost.length - 1, Math.floor(cost.length * p))].toFixed(3);
  return { 粒の数: J.count, 全部びんの中: J.beads.every(b => b.y + J.R < 2.2 && wall(J, b) > 0), 壁を抜けた回数: escaped, 壁へのめり込み最大_半径比: +(1 - worst).toFixed(3), 粒どうしの重なり最大_半径比: +(gapMax / J.R).toFixed(3), 三秒後の平均速度: +v3.toFixed(5), 三秒後に起きている粒: J.awake, 最後の粒から全部眠るまで_秒: quiet, 一番上の粒の頂点: +ys[0].toFixed(2), 着地の合図の回数: lands.length, 着地の強さ_最小最大: [Math.min(...lands.map(l => l[0])), Math.max(...lands.map(l => l[0]))].map(v => +v.toFixed(2)), 一歩の時間ms: { 中央: at(.5), 上から5pct: at(.95), 最大: at(1) } };
};
const fill = () => { const J = fresh(), out = [.21]; for (let s = 1; s <= 7; s++) { while (J.count < Math.round(90 * s / 7)) { J.drop({ vy: -1.5 }); for (let i = 0; i < 12; i++) J.step(1 / 60); } for (let i = 0; i < 180; i++) J.step(1 / 60); const y = J.beads.map(b => b.y + J.R).sort((a, b) => b - a), k = Math.min(12, y.length); out.push(+(y.slice(0, k).reduce((a, b) => a + b) / k).toFixed(3)); } return out; };
const res = {
  注意: '描画なし。node ' + process.version + ' の計算だけ。iPad の実機では測っていない',
  時間の測り方: process.env.QUIET ? '静かな機械で測った値' : '混んでいる機械で測った値（ほかの作業と同時。時間は大きめに出る）', 測り始めの混み具合: `1分平均 ${os.loadavg()[0].toFixed(1)}／${os.cpus().length}コア`,
  条件: {
    'ふつう（1/60秒、0.15秒おき）': run({ dts: [1 / 60], gap: .15 }),
    '一気に90個（1/60秒、0.02秒おき）': run({ dts: [1 / 60], gap: .02 }),
    'コマ落ち（毎回0.1秒）': run({ dts: [.1], gap: .15 }),
    '長さがばらばら（0.004〜0.1秒）と、ななめの投げ入れ': run({ dts: [.016, .1, .004, .033, .1, .008], gap: .08, side: .5 }),
  },
  表面の高さ_0から90個を7等分: fill(),
};
{ const J = fresh(); for (let k = 0; k < 90; k++) { J.drop({}); for (let i = 0; i < 6; i++) J.step(1 / 60); } for (let i = 0; i < 180; i++) J.step(1 / 60); J.drop({}); const c91 = J.count; for (let i = 0; i < 240; i++) J.step(1 / 60); const a = J.awake; J.poke(1); let hi = 0; for (let i = 0; i < 240; i++) { J.step(1 / 60); hi = Math.max(hi, ...J.beads.map(b => b.y)); } const ok = J.beads.every(b => wall(J, b) > 0 && b.y < 2.2), z = J.awake, l = J.burst(); res.その他 = { 九十一個目のあとの数: c91, その4秒後に起きている粒: a, つついた後も全部びんの中: ok, つついた時の最高の高さ: +hi.toFixed(2), つついて4秒後に起きている粒: z, 飛び出す粒: l.length, 全部上向き: l.every(b => b.vy > 0), 空になった: J.count === 0 }; }
{ // 花火と光の粒：数の上限、着いた合図の数、コマ落ちで形が変わらないか
  const make = () => { let sp = [], bl = []; const GL = { mesh: () => ({}), draw() { }, spark: s => sp.push([s.x, s.y]), ball: b => bl.push(b) }, c = vm.createContext({ Math, GL }); for (const f of ['mesh', 'scene/jar', 'scene/fx']) vm.runInContext(fs.readFileSync(`${root}/js/${f}.js`, 'utf8'), c); c.Fx.build(); return { Fx: c.Fx, look() { sp = []; bl = []; c.Fx.draw(); return [sp, bl]; } }; };
  const IDS = ['wood', 'metal', 'water', 'paper', 'glass', 'drum', 'rubber', 'beans'], C = [.9, .5, .2], a = make(); let ms = 0, mb = 0, sent = 0, back = 0; const cost = [];
  for (let i = 0; i < 1200; i++) { const t = process.hrtime.bigint(), cb = () => back++; if (i < 1000) { if (i % 6 === 0) { sent++; a.Fx.rocket([0, 1, 0], [i % 7 - 3, 5, -8], C, IDS[i / 6 % 8], cb); } if (i % 4 === 0) { sent++; a.Fx.hop([0, 1, 0], [4, 2, -1], C, .4, cb); a.Fx.puff([0, 1, 0], C, 18); } if (i % 200 === 0) a.Fx.beads(Array.from({ length: 90 }, () => ({ x: 4, y: 2, z: -1, vx: -1, vy: 9, vz: 0, c: C }))); } a.Fx.step(i % 50 === 0 ? .1 : 1 / 60); const [s, b] = a.look(); cost.push(Number(process.hrtime.bigint() - t) / 1e6); ms = Math.max(ms, s.length); mb = Math.max(mb, b.length); }
  const diff = IDS.map(m => { const L = [1 / 60, .1].map(dt => { const k = make(); let done = false; k.Fx.rocket([0, 1, 0], [0, 5, -8], C, m, () => done = true); while (!done) k.Fx.step(1 / 60); for (let i = 0; i < Math.round(.6 / dt); i++) k.Fx.step(dt); return k.look()[0]; }); return L[0].length === L[1].length ? Math.max(...L[0].map((p, i) => Math.hypot(p[0] - L[1][i][0], p[1] - L[1][i][1]))) : null; }); cost.sort((x, y) => x - y);
  res.花火と光 = { 条件: '毎秒10発の花火と15個のはねるビーズ、合間にびんの粒90個を5回。20秒', 同時の光の最大: ms, 同時の玉の最大: mb, 飛ばした数: sent, 着いた合図の数: back, コマ落ちでの形のずれ最大: diff.includes(null) ? '粒の数が違う' : +Math.max(...diff).toFixed(4), '進める＋並べる時間ms（描画なし）': { 中央: +cost[cost.length >> 1].toFixed(3), 上から5pct: +cost[Math.floor(cost.length * .95)].toFixed(3), 最大: +cost.at(-1).toFixed(3) } };
}
fs.writeFileSync(root + '/results/jar.json', JSON.stringify(res, null, 1)); console.log(JSON.stringify(res, null, 1));
