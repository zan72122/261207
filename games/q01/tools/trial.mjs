// 操作UXの比較試験。実物の index.html に、CDP経由の本物のタッチイベントを同じ筋書きで送り、4方式の失敗回数を数える。
//   node tools/trial.mjs                 … 全部（並列、約5分）。生の結果は trial/raw.json、集計は trial_report.mjs
//   node tools/trial.mjs --only tune     … 一部だけやり直す（sweep, early, mixed, broken, ground, side, tune）
// 1回の試み＝「荷物に触れる → 家へ運ぶ」の一連の動作。失敗＝その試みで、ねらった荷物がねらった家に届かなかったこと。
import { open, ROOT } from './lib.mjs'; import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
export const MODES = ['drag', 'drag-snap', 'dual', 'dual-snap'];
export const PXMM = 132 / 25.4; // iPad Pro 11/12.9 とも 264ppi・2倍表示 = 132 CSSpx/inch
const DIST = [0, 20, 40, 60, 80, 100, 130, 160], DIRS = 8;
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(r() * 2 * Math.PI);

// 1段ぶんの盤面を用意し、試みごとに「荷物はそりの上・雪だるまは定位置」へ巻き戻す（演出待ちを省くため）
async function bench(mode, stage) {
  const [m, sn, ot] = mode.split('@'), A = await open(`dpr=1&nodraw&seed=7&ux=${m}&stage=${stage}${sn ? '&snap=' + sn : ''}${ot ? '&other=' + ot : ''}`, { quiet: true, fast: true }); await A.step(110);
  await A.ev(() => { const g = __game.g; g.mark = () => { g.tw.length = 0; g.jobs.length = 0; g.P.job = null; g.heldItem = null; g.in.press = null; g.in.id = null; g.in.hover = null; g.dragPt = null; g.hoverH = null; Object.assign(g.P, { x: g.P.x0, z: g.P.z0, tx: g.P.x0, tz: g.P.z0, vx: 0, vz: 0, mode: 'idle' }); g.parX = 0; for (const i of g.items) { i.st = 'sled'; i.sc = 1; i.pos.copy(i.slot); if (i.g.parent !== g.scene) g.scene.add(i.g); } for (const H of g.W.houses) if (H.stage === g.stage) { H.done = H.getting = false; H.openW = 0; H.res.st = 'in'; H.res.gift = null; } g.delivered = 0; g.mode = 'play'; g.log.length = 0; }; g.P.x0 = g.P.x; g.P.z0 = g.P.z; g.snowBurst = () => { }; /* 試験中は雪を積もらせず、どの試みも同じ盤面にする */ });
  const where = async () => { const w = await A.where(); return w; }; const rewind = async () => { await A.ev(() => __game.g.mark()); await A.step(3); };
  // 直近の試みの結果：届いた／違う家／とどかず
  const verdict = async kind => { const L = await A.log(), d = L.find(l => l.type === 'deliver' || l.type === 'wrong'); return !d ? 'none' : d.type === 'deliver' && d.kind === kind ? 'ok' : 'wrong'; };
  return { A, where, rewind, verdict, close: A.close };
}
const CUR = k => { const g = __game.g, i = g.items.find(q => q.kind === k && ['held', 'carry', 'sled'].includes(q.st)); if (!i) return null; const q = g.in.rect(g.itemPts(i)); return [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2]; };
const quickDrag = (A, a, b) => A.drag(a[0], a[1], b[0], b[1], 8, 1);
async function shakyTap(A, p, dx, dy) { await A.touch('touchStart', [p]); await A.step(2); for (const k of [.5, 1, .6]) { await A.touch('touchMove', [[p[0] + dx * k, p[1] + dy * k]]); await A.step(1); } await A.touch('touchEnd', []); await A.step(1); }

// 実験A：ねらいの中心から決まった量だけずらす（8方向）。どの家にも同じずれを与える
async function sweep(mode, stage) {
  const B = await bench(mode, stage), { A } = B, out = []; await B.rewind(); const w = await B.where(); const add = (pat, dist, kind, v) => out.push([pat, dist, kind, v]);
  for (const it of w.items) {
    const h = w.houses.find(q => q.kind === it.kind);
    process.env.DBG && console.error(it.kind, Math.round(performance.now()));
    for (const d of DIST) for (let k = 0; k < (d ? DIRS : 1); k++) {
      const a = k / DIRS * 2 * Math.PI, o = [Math.cos(a) * d, Math.sin(a) * d], T = [h.c[0] + o[0], h.c[1] + o[1]];
      await B.rewind(); await quickDrag(A, it.c, T); add('drag-end', d, it.kind, await B.verdict(it.kind));
      await B.rewind(); await A.tap(it.c[0], it.c[1], 3); await A.step(12); await A.tap(T[0], T[1], 3); add('tap-end', d, it.kind, await B.verdict(it.kind));
      if (d <= 80) { await B.rewind(); await quickDrag(A, [it.c[0] + o[0], it.c[1] + o[1]], h.c); add('drag-start', d, it.kind, await B.verdict(it.kind)); }
    }
  }
  process.stderr.write(`${mode} ${stage} sweep ${out.length} ${Math.round(performance.now() / 1000)}s\n`); const err = A.errors.length; await B.close(); return { out, err };
}
// 実験B：崩れた動作を、筋書きどおりに行う
async function tune(mode, stage) { // 吸着範囲の広さを変えて、助けになる量と副作用を比べる
  const B = await bench(mode, stage), { A } = B, out = []; await B.rewind(); const w = await B.where();
  for (const it of w.items) { const h = w.houses.find(q => q.kind === it.kind); for (const d of [60, 80, 100, 130]) for (let k = 0; k < DIRS; k++) { const a = k / DIRS * 2 * Math.PI; await B.rewind(); await A.tap(it.c[0], it.c[1], 3); await A.step(12); await A.tap(h.c[0] + Math.cos(a) * d, h.c[1] + Math.sin(a) * d, 3); out.push(['tap-end', d, it.kind, await B.verdict(it.kind)]); } }
  await earlyRuns(B, w, [.2, .3, .4, .5], out); const g = await groundTest(B, w), err = A.errors.length; await B.close(); return { out, ...g, err };
}
// 途中で指が離れる：道のりの何割で離したかを変え、「離した時点」と「続きの動作のあと」を分けて記録する
async function earlyRuns(B, w, F, out) {
  const { A } = B; for (const it of w.items) { const h = w.houses.find(q => q.kind === it.kind); for (const f of F) for (const cont of ['drag', 'late', 're', 'tap']) {
    const m = [it.c[0] + (h.c[0] - it.c[0]) * f, it.c[1] + (h.c[1] - it.c[1]) * f]; await B.rewind(); await quickDrag(A, it.c, m); let v = await B.verdict(it.kind); if (v === 'ok') v = 'first'; if (v === 'none') { await A.step(cont === 're' ? 45 : cont === 'late' ? 90 : 20); if (cont === 'drag') await quickDrag(A, m, h.c); else if (cont === 'late') await quickDrag(A, [m[0] + 25 * (it.kind.length % 2 ? 1 : -1), m[1]], h.c); /* 1.5秒おいて、横へ25pxずれた所から */ else if (cont === 're') await quickDrag(A, (await A.ev(CUR, it.kind)) || it.c, h.c); /* いま荷物がある所（手の上／そり）から取り直す */ else await A.tap(...h.c, 3); v = await B.verdict(it.kind); } out.push(['early-' + cont, f, it.kind, v]); } }
}
async function early(mode, stage) { const B = await bench(mode, stage), out = []; await B.rewind(); await earlyRuns(B, await B.where(), [.2, .3, .4, .5, .6, .7], out); const err = B.A.errors.length; await B.close(); return { out, err }; }
async function side(mode, stage) { // 荷物を持ったあとの、ねらいの無いふれ方：手の荷物をさわる／同じ所を2回さわる／となりの荷物に持ちかえる
  const B = await bench(mode, stage), { A } = B, out = []; await B.rewind(); const w = await B.where(); const act = async () => { const d = (await A.log()).find(l => ['deliver', 'wrong'].includes(l.type)); return d ? d.type : 'none'; };
  for (const it of w.items) { for (const wait of [15, 70]) { await B.rewind(); await A.tap(...it.c, 3); await A.step(wait); await A.tap(...((await A.ev(CUR, it.kind)) || it.c), 3); out.push(['touch-held', wait, it.kind, await act()]); }
    for (const gap of [12, 48, 100]) for (const [dx, dy] of [[0, 0], [25, 0], [-25, 0], [0, 25], [0, -25]]) { await B.rewind(); await A.tap(...it.c, 3); await A.step(gap); await A.tap(it.c[0] + dx, it.c[1] + dy, 3); await A.step(3); const k = (await A.state()).held, L = (await A.log()).filter(l => l.type === 'lift').map(l => l.kind); out.push(['double-tap', gap, it.kind, L.some(q => q !== it.kind) || (k && k !== it.kind) ? 'swap' : await act()]); }
    for (const o of w.items) if (o !== it) for (const [dx, dy] of [[0, 0], [25, 0], [-25, 0], [0, 25], [0, -25]]) { await B.rewind(); await A.tap(...it.c, 3); await A.step(60); await A.tap(o.c[0] + dx, o.c[1] + dy, 3); await A.step(3); const L = (await A.log()).filter(l => l.type === 'lift').pop(); out.push(['change', dx + dy, it.kind, L && L.kind === o.kind ? 'ok' : 'none']); } }
  const err = A.errors.length; await B.close(); return { out, err };
}
async function ground(mode, stage) { const B = await bench(mode, stage); await B.rewind(); const g = await groundTest(B, await B.where()), err = B.A.errors.length; await B.close(); return { ...g, err }; }
async function groundTest(B, w) { // 荷物を持ったまま「地面を歩かせたい」と触れた点が、家への配達に化ける割合（画面の遊び場を格子で調べる）
  const { A } = B; let ground = 0, stolen = 0, stolenWrong = 0; const it = w.items[0]; for (let y = 440; y <= 640; y += 40) for (let x = 120; x <= 1080; x += 80) { const inside = w.houses.some(h => [h.r, h.m].some(r => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3])); if (inside || w.items.some(i => x > i.r[0] - 46 && x < i.r[2] + 46 && y > i.r[1] - 46)) continue; await B.rewind(); await A.tap(...it.c, 3); await A.step(12); const L0 = (await A.log()).length; await A.tap(x, y, 3); ground++; const q = (await A.log()).slice(L0).find(l => ['deliver', 'wrong'].includes(l.type)); if (q) { stolen++; if (q.type === 'wrong') stolenWrong++; } } return { ground, stolen, stolenWrong };
}
async function broken(mode, stage) {
  const B = await bench(mode, stage), { A } = B, out = []; await B.rewind(); const w = await B.where();
  const P = {
    'tap-exact': async (i, h) => { await A.tap(...i, 3); await A.step(12); await A.tap(...h, 3); },
    'drag-exact': async (i, h) => { await quickDrag(A, i, h); },
    'shaky-tap-14px': async (i, h, k) => { const s = k % 2 ? 1 : -1; await shakyTap(A, i, 14 * s, 4); await A.step(12); await shakyTap(A, h, -14 * s, 5); }, // 押している間に指がぶれる
    'palm-first': async (i, h) => { await A.touch('touchStart', [[60, 790, 5]]); await A.step(4); const at = (x, y) => [[60, 790, 5], [x, y, 6]]; await A.touch('touchStart', at(...i)); await A.step(3); for (let n = 1; n <= 8; n++) { await A.touch('touchMove', at(i[0] + (h[0] - i[0]) * n / 8, i[1] + (h[1] - i[1]) * n / 8)); await A.step(1); } await A.step(8); await A.touch('touchEnd', [[60, 790, 5]]); await A.step(1); await A.touch('touchEnd', []); await A.step(1); }, // 手のひらを置いたままドラッグ
    'second-finger': async (i, h) => { await A.touch('touchStart', [[...i, 1]]); await A.step(3); const at = (x, y) => [[x, y, 1], [1120, 200, 2]]; await A.touch('touchStart', at(...i)); for (let n = 1; n <= 8; n++) { await A.touch('touchMove', at(i[0] + (h[0] - i[0]) * n / 8, i[1] + (h[1] - i[1]) * n / 8)); await A.step(1); } await A.step(8); await A.touch('touchEnd', [[1120, 200, 2]]); await A.step(1); await A.touch('touchEnd', []); await A.step(1); }, // 運んでいる途中に別の指が触れる
  };
  let k = 0; for (const it of w.items) { const h = w.houses.find(q => q.kind === it.kind); for (const [n, f] of Object.entries(P)) { await B.rewind(); await f(it.c, h.c, k); out.push([n, 0, it.kind, await B.verdict(it.kind)]); } k++; }
  const err = A.errors.length; await B.close(); return { out, err };
}
// 実験C：子どもらしい崩れをまぜた配達。同じ乱数列（同じ指の動き）を4方式へ与え、届くまで最大8回試みる
async function mixed(mode, stage, seeds, sigmas) {
  const B = await bench(mode, stage), { A } = B, rows = []; await B.rewind(); const w = await B.where(), man = w.man;
  for (const sg of sigmas) for (const first of ['tap', 'drag']) for (let sd = 0; sd < seeds; sd++) for (const it of w.items) { // 最初の運び方ごとに同じ数だけ行い、割合はあとから重みづけする
    const h = w.houses.find(q => q.kind === it.kind), r = rng(1000 * sd + 97 * stage + it.kind.length * 13 + it.kind.charCodeAt(0) * 7 + Math.round(sg * 10)); let style = first, fails = 0, wrong = 0, touches = 0, ok = false; await B.rewind();
    for (let n = 0; n < 8 && !ok; n++) {
      const s = sg * PXMM, jit = () => [gauss(r) * s, gauss(r) * s], a = jit(), b = jit(), early = r() < .15, ef = .2 + r() * .5, swap = r() < .5, sh = [(r() - .5) * 24, (r() - .5) * 24]; await A.ev(() => { __game.g.log.length = 0; });
      const cur = await A.ev(k => { const g = __game.g, i = g.heldItem; if (!i || i.kind !== k) return null; const q = g.in.rect(g.itemPts(i)); return [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2]; }, it.kind); // ねらいの荷物がすでに手にあれば、そこから続ける（ちがう荷物を持っていたら、そりから取り直す）
      const I = cur || it.c, S = [I[0] + a[0], I[1] + a[1]], T = [h.c[0] + b[0], h.c[1] + b[1]];
      if (style === 'tap') { if (!cur) { await shakyTap(A, S, sh[0], sh[1]); await A.step(12); touches++; } await shakyTap(A, T, -sh[0], sh[1]); touches++; }
      else { const E = early ? [S[0] + (T[0] - S[0]) * ef, S[1] + (T[1] - S[1]) * ef] : T; await quickDrag(A, S, E); touches++; }
      let v = await B.verdict(it.kind); if (v === 'ok') ok = true; else { fails++; if (v === 'wrong') { wrong++; await A.step(170); if ((await A.ev(() => __game.g.jobs.length))) await A.step(90); } else await A.step(35); if (swap) style = style === 'tap' ? 'drag' : 'tap'; }
    }
    rows.push([sg, sd, it.kind, ok, fails, wrong, touches, first]);
  }
  const err = A.errors.length; await B.close(); return { rows, err };
}
if (process.argv[2] && process.argv[2] !== '--only') { // 子プロセス：1つの仕事
  const [, , job, mode, stage] = process.argv; const f = { sweep, broken, early, ground, side, tune, mixed: (m, s) => mixed(m, s, 8, [3, 6, 9]) }[job]; console.log('@@' + JSON.stringify(await f(mode, +stage)));
} else {
  const { spawn } = await import('node:child_process'), os = await import('node:os'); const only = process.argv[3]?.split(','), t0 = Date.now(), jobs = [], res = only ? JSON.parse(readFileSync(ROOT + '/trial/raw.json')) : {}; for (const j of ['mixed', 'sweep', 'tune', 'broken', 'early', 'ground', 'side']) if (!only || only.includes(j)) for (const s of [1, 2, 0]) for (const m of j === 'tune' ? ['30@0', '46@0', '64@0', '92@0', '120@0', '92@17', '92@34', '92@92'].map(n => 'dual-snap@' + n) : MODES) jobs.push([j, m, s]);
  const run = J => new Promise(done => { const c = spawn(process.execPath, [new URL(import.meta.url).pathname, ...J.map(String)]); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => process.stderr.write(d)); c.on('close', () => { const l = o.split('\n').find(l => l.startsWith('@@')); if (!l) console.log('失敗', J, o.slice(0, 500)); res[J.join('|')] = l ? JSON.parse(l.slice(2)) : null; done(); }); });
  await Promise.all(Array.from({ length: os.cpus().length }, async () => { while (jobs.length) await run(jobs.shift()); }));
  mkdirSync(ROOT + '/trial', { recursive: true }); writeFileSync(ROOT + '/trial/raw.json', JSON.stringify(res)); console.log('done', Math.round((Date.now() - t0) / 1000) + 's', 'missing', Object.values(res).filter(v => !v).length, 'errors', Object.values(res).reduce((a, v) => a + (v ? v.err : 0), 0));
}
