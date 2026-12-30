// 静止画の撮影台本。乱数を固定し、時間は step で進めるので、同じ版なら何度でも同じ絵になる。
//   node test/shots.mjs [番号…] [--build] [--png] [--file dev/harness/index.html] [--out shots] [--seed 数] [--dpr 2] [--par 2]
// 既定は jpg（画質93、1枚1〜2MB）。--png で無劣化（1枚5〜9MB）。降り方の規則が変わったら、絵になる seed を選び直すこと（下の表の seed）。
// 中で tools/slot.sh を使う（2組に分け、1組につき1本）。降らせる・つつく・栓を引く場面は、本物の指の入力で起こしている。
import { writeFileSync, existsSync, mkdirSync } from 'fs'; import { fileURLToPath } from 'url'; import { resolve } from 'path';
import { boot, groups, child, wrapped } from './play.mjs'; import { build } from '../build.mjs';
const root = fileURLToPath(new URL('..', import.meta.url));

// 空を左右になぞりながら n 歩。最後は指を置いたまま（降っている途中の絵になる）
async function pour(G, n, from = 0.25, to = 0.7) { await G.down(G.w * from, G.sky); const m = Math.max(1, Math.round(n / 12)); for (let k = 1; k <= m; k++) { await G.move(G.w * (from + (to - from) * k / m), G.sky); await G.step(12); } }
// くもを左右にゆっくり往復させて n 個まで溜める（平らな山になる。手本の手は出さない）
export const fill = (G, n) => G.ev(n => { const g = __game.g; for (let k = 0; k < 9000 && g.count < n && g.phase === 'play'; k++) { g.pour(520 * Math.sin(k * 0.021), true, 900); __T.run(1); __game.input.idle = 0; } g.pour(g.cloud.x, false, 900); }, n);
const until = (G, n, src) => G.ev(([n, src]) => { const f = new Function('g', 'T', 'return ' + src); return __T.run(n, () => f(__game.g, __T)); }, [n, src]);

const chainAt = async (G, lim, part, after, n0 = 0) => { const c = await G.ev(lim => { const c = __T.cluster(lim); return { n: c.n, p: c.i < 0 ? [innerWidth / 2, innerHeight * 0.95] : __T.at(c.i) }; }, lim); if (n0) await pour(G, n0, 0.7, 0.62); await G.tap(...c.p); await until(G, 200, `T.ev('light').length >= ${Math.max(3, Math.ceil(c.n * part))}`); await G.step(after); return { 集まり: c.n }; };
export const SHOTS = {
  1: ['01-morning', { seed: 7 }, async G => { await fill(G, 46); await G.settle(120); await pour(G, 200, 0.2, 0.66); }],
  2: ['02-chain', { seed: 23 }, async G => { await fill(G, 92); await G.settle(150); return chainAt(G, 420, 0.75, 3); }], // 光が仲間の7割まで走った所
  3: ['03-rainbow', { seed: 7 }, async G => { await fill(G, 205); await G.settle(160); await pour(G, 144, 0.75, 0.36); }],
  4: ['04-night', { seed: 24 }, async G => { // たまごをつつき、隣のたまごも誘って割れる瞬間
    await fill(G, 330); await G.settle(200); const c = await G.ev(() => { const g = __game.g, w = g.world, e = __T.items().filter(i => g.kind[i] === 3); let b = null; for (const i of e) if (__T.touchable(i)) { const S = new Set([i]), q = [i]; while (q.length) { const a = q.pop(); for (const j of e) if (!S.has(j) && Math.hypot(w.x[a] - w.x[j], w.y[a] - w.y[j]) < 125) { S.add(j); q.push(j); } } const v = S.size * 100 - Math.abs(w.x[i]) * 0.3 + w.y[i] * 0.2; if (!b || v > b.v) b = { v, n: S.size, p: __T.at(i) }; } return b; });
    if (!c) return { たまご: 0 }; await G.tap(...c.p); await until(G, 200, `T.ev('hatch').length >= ${Math.min(4, c.n)}`); await G.step(10); return { 誘い合うたまご: c.n }; }],
  5: ['05-moon', { seed: 7 }, async G => { await fill(G, 492); await G.settle(200); await pour(G, 108, 0.62, 0.3); }],
  6: ['06-finale', { seed: 7 }, async G => { await fill(G, 596); await pour(G, 60, 0.4, 0.6); await until(G, 900, `g.phase !== 'play'`); await G.up(); await G.step(270); }],
  7: ['07-drain', { seed: 7 }, async G => { // 祝いの後に栓を指で引き、4割ほど流れた所
    await fill(G, 600); await until(G, 1200, `g.phase !== 'play'`); await until(G, 1500, `g.phase === 'plug'`); await G.step(60); const [x, y] = await G.ev(() => __game.screen(0, -20)), n = (await G.state()).count;
    await G.drag([[x, y - 12], [x, y + 20], [x, Math.min(G.h - 2, y + 60)], [x, G.h - 2]], 3); if ((await G.state()).phase === 'plug') await G.tap(x, y); await until(G, 400, `g.count < ${Math.round(n * 0.62)}`); }],
  8: ['08-ipad11', { seed: 18, w: 1194, h: 834 }, async G => { await fill(G, 180); await G.settle(200); return chainAt(G, 420, 0.7, 2, 60); }], // 11型。にじの段階で、降らせながら連鎖
};

async function shoot(id, o) {
  const [name, view, play] = SHOTS[id], t0 = Date.now(), r = { id, name }; let G;
  try {
    G = await boot({ dpr: o.dpr, file: o.file, query: '&shot=1', ...view, ...(o.seed ? { seed: o.seed } : {}) }); r.ready = G.readyMs; Object.assign(r, await play(G)); r.play = Date.now() - t0 - r.ready;
    const s = await G.state(); Object.assign(r, { 場面: s.stage, 数: s.count, 相: s.phase, 粒子: s.particles, 起きている: s.awake });
    await G.ev(() => { __game.draw(); return new Promise(k => requestAnimationFrame(() => requestAnimationFrame(k))); }); const f = resolve(o.out, name + (o.png ? '.png' : '.jpg')); await G.p.screenshot({ path: f, ...(o.png ? {} : { type: 'jpeg', quality: 93 }) }); r.file = f; r.tick = s.tick;
  } catch (e) { r.err = String(e.message || e).split('\n').slice(0, 3).join(' '); }
  if (G?.errors.length) r.err = [r.err, ...G.errors.slice(0, 3)].filter(Boolean).join(' | '); await G?.close().catch(() => {}); r.ms = Date.now() - t0; return r;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const A = process.argv.slice(2), o = { file: 'index.html', out: root + 'shots', seed: 0, dpr: 2, par: 2, png: false }, ids = []; let kid = false, doBuild = false;
  for (let i = 0; i < A.length; i++) { const a = A[i]; if (a === '--build') doBuild = true; else if (a === '--child') kid = true; else if (a === '--png') o.png = true; else if (/^--(file|out|seed|dpr|par)$/.test(a)) { const v = A[++i]; o[a.slice(2)] = /^--(file|out)$/.test(a) ? v : +v; } else if (SHOTS[+a]) ids.push(+a); else { console.error('知らない引数: ' + a); process.exit(2); } }
  o.out = resolve(o.out); mkdirSync(o.out, { recursive: true }); const run = ids.length ? ids : Object.keys(SHOTS).map(Number);
  if (kid) { for (const id of run) console.log('@' + JSON.stringify(await shoot(id, o))); process.exit(0); }
  if (doBuild) for (const w of build().warn) console.log('注意: ' + w);
  if (!existsSync(root + o.file)) { console.error(`${o.file} がない。先に node build.mjs`); process.exit(2); }
  const t0 = Date.now(); let bad = 0; const show = r => { if (r.err) bad++; const { name, ms, ready, play, err, file, id, ...d } = r; console.log(`${err ? '失敗' : '撮影'} ${name}  ${(ms / 1000).toFixed(1)}秒（準備${(ready / 1000).toFixed(1)} 遊び${(play / 1000).toFixed(1)}） ${JSON.stringify(d).replace(/"/g, '')}${err ? ' → ' + err : (r.集まり ?? 9) < 6 || (r.誘い合うたまご ?? 9) < 3 ? '  注意: 見せ場が小さい（--seed を変えて試す）' : ''}`); };
  if (wrapped()) for (const id of run) show(await shoot(id, o));
  else await Promise.all(groups([...run].sort((a, b) => (b >= 5 && b < 8) - (a >= 5 && a < 8)), Math.min(o.par, run.length), id => id >= 5 && id < 8 ? 1.7 : 1).map(async ids => { const left = new Set(ids); await child(fileURLToPath(import.meta.url), ['--child', '--file', o.file, '--out', o.out, '--seed', String(o.seed), '--dpr', String(o.dpr), ...(o.png ? ['--png'] : []), ...ids.map(String)], l => { if (l[0] !== '@') return console.log(l); const r = JSON.parse(l.slice(1)); left.delete(r.id); show(r); }); for (const id of left) show({ name: SHOTS[id][0], err: '途中で落ちた', ms: 0, ready: 0, play: 0 }); }));
  console.log(`${run.length - bad}/${run.length} 枚  ${((Date.now() - t0) / 1000).toFixed(1)}秒  → ${o.out}`); process.exit(bad ? 1 : 0);
}
