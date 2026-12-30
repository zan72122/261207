// 問い1: 眠らせる処理の有無と1コマの時間。 計測の中身（場面・方式・集計）は src/bench_sleep.js にあり、ここは順番待ち・起動・保存・まとめだけ。
//   node test/q1.mjs                  全部（下の PARTS を1本ずつ。各1分以内）→ results/q1.md まで作る
//   node test/q1.mjs <場所> <中身>    1本だけ。例: node test/q1.mjs browser A ／ node test/q1.mjs node mix ／ node test/q1.mjs slow B
//   node test/q1.mjs report           測り直さず results/q1-*.json から results/q1.json と results/q1.md を作り直す
// 場所: node=物理だけ（Node）／browser=1コマ全部（GPUなし Chromium）／slow=同、CPUを4倍遅く／real=60コマ/秒の間隔で回す確認／paint=画素塗り（参考）
// 時間計測は他の重い処理が止まっている間だけ走らせる（QUIET=1 tools/slot.sh で自分を包み直す）
import { spawnSync } from 'child_process'; import { readFileSync, writeFileSync, existsSync } from 'fs'; import { createServer } from 'http'; import { createRequire } from 'module';
import { measure, get, stats, MODES, COUNTS, SCENES, MIXES } from '../src/bench_sleep.js';
const root = new URL('..', import.meta.url).pathname, self = new URL(import.meta.url).pathname, out = p => `${root}results/q1-${p}.json`;
const PARTS = ['node ABCD', 'node mix', 'browser A', 'browser B', 'browser C', 'browser D', 'browser mix', 'slow A', 'slow B', 'slow C', 'real B', 'paint 600'];
const SEEDS = [1, 2, 3];                                 // 山の種。1つの種ごとに方式の順番を入れ替えて3回測る（Node は合計9回、Chromium は2種で6回）
const [where, what] = process.argv.slice(2), DRAFT = !!process.env.Q1_DRAFT; // Q1_DRAFT=1: 静かになるのを待たない動作確認用（数字は「仮」と記録される）

const LIMIT = 58;                                        // 1本の持ち時間（秒）。次の種を測ると超えそうなら、そこで切り上げる
const load = () => readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).map(Number);
const cpu = () => { const v = readFileSync('/proc/stat', 'utf8').split('\n')[0].trim().split(/\s+/).slice(1).map(Number); return { idle: v[3] + v[4], steal: v[7] || 0, all: v.slice(0, 8).reduce((a, b) => a + b, 0) }; };
const planOf = w => w === 'mix' ? { scenes: 'ABC', counts: [600], mixes: ['ball', 'star'] } : { scenes: w, counts: COUNTS, mixes: ['std'] };

if (!where) {
  const t = Date.now(), bad = [];
  for (const p of PARTS) { const r = spawnSync(process.execPath, [self, ...p.split(' ')], { stdio: 'inherit' }); if (r.status) bad.push(p); }
  report(); console.log(`全部で ${((Date.now() - t) / 1000).toFixed(0)}秒`); if (bad.length) { console.error('失敗: ' + bad.join(' / ')); process.exit(1); }
} else if (where === 'report') report();
else if (!process.env.QUIET && !process.env.Q1_IN) process.exit(spawnSync(root + 'tools/slot.sh', [process.execPath, self, where, what], { stdio: 'inherit', env: { ...process.env, Q1_IN: '1', ...(DRAFT ? {} : { QUIET: '1' }) } }).status ?? 1);
else await one(where, what);

async function one(where, what) {
  const t0 = Date.now(), l0 = load(), c0 = cpu(), runs = []; let extra = {};
  // 種を1つずつ測り、残り時間に入る分だけ続ける
  const each = async (seeds, fn) => { const s0 = (Date.now() - t0) / 1000; for (const s of seeds) { const used = (Date.now() - t0) / 1000; if (runs.length && used + (used - s0) / runs.length > LIMIT - 2) break; runs.push(await fn(s)); } };
  if (where === 'node') await each(SEEDS, seed => measure({ ...planOf(what), rounds: 3, seed }));
  else {
    const b = await browser(where === 'real'), p = b.page; extra = { clock: await p.evaluate(() => __bench.clock()), isolated: await p.evaluate(() => __bench.isolated()), chromium: b.version };
    if (where === 'paint') extra.paint = await p.evaluate(n => __bench.paint(n), +what);
    else await each(where === 'real' ? [1] : SEEDS.slice(0, 2), seed => p.evaluate(([q, o]) => __bench.run(q, o), [{ ...planOf(what), rounds: 3, seed, ...(where === 'real' ? { counts: [600] } : {}), limit: DRAFT ? 9 : where === 'slow' ? 1.6 : 1.25 }, { paced: where === 'real', throttle: where === 'slow' ? 4 : 1 }]));
    await b.close(); if (b.errors.length) { console.error('ページの誤り:\n' + b.errors.join('\n')); process.exit(1); }
  }
  const c1 = cpu(), info = { part: `${where} ${what}`, at: new Date(t0 + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') + ' JST', sec: (Date.now() - t0) / 1000, draft: DRAFT, repeats: runs.length * 3, loadBefore: l0, loadAfter: load(), busyCores: (1 - (c1.idle - c0.idle) / (c1.all - c0.all)) * 4, steal: (c1.steal - c0.steal) / (c1.all - c0.all), node: process.version, ...extra, dropped: runs.reduce((a, r) => a + r.dropped, 0) };
  const cells = merge(runs); writeFileSync(out(`${where}-${what}`), JSON.stringify({ info, cells }, (k, v) => typeof v === 'number' ? +v.toPrecision(5) : v, 1));
  console.log(`[${info.part}] ${info.sec.toFixed(0)}秒 負荷 ${l0[0]}→${info.loadAfter[0]} 捨てた回 ${info.dropped}` + (extra.paint ? ` 塗り ${extra.paint.med.toFixed(0)}ms` : ''));
  for (const c of cells.filter(c => c.mode === 'off')) console.log(`  ${c.scene} ${c.mix} ${c.n}: ` + MODES.map(m => { const q = get(cells, c.scene, c.n, m.id, c.mix); return `${m.id} ${q.frame.mean.toFixed(3)}(物理${q.step.mean.toFixed(3)}, 起${q.awake.toFixed(0)})`; }).join('  '));
}
// 種ごとの集計を1つに。平均は平均の平均、中央値と95%点は種ごとの値の中央、最大は最大
function merge(runs) {
  const m = new Map(), mid = a => a.slice().sort((x, y) => x - y)[a.length >> 1], av = a => a.reduce((x, y) => x + y, 0) / a.length;
  for (const r of runs) for (const c of r.cells) { const k = [c.mix, c.scene, c.n, c.mode].join(); (m.get(k) || m.set(k, []).get(k)).push(c); }
  const st = (L, k) => ({ mean: av(L.map(c => c[k].mean)), med: mid(L.map(c => c[k].med)), p95: mid(L.map(c => c[k].p95)), max: Math.max(...L.map(c => c[k].max)) });
  return [...m.values()].map(L => ({ mix: L[0].mix, scene: L[0].scene, n: L[0].n, mode: L[0].mode, frames: L.reduce((a, c) => a + c.frames, 0), step: st(L, 'step'), frame: st(L, 'frame'), write: av(L.map(c => c.write)), draw: av(L.map(c => c.draw)),
    rounds: L.flatMap(c => c.rounds), roundsFrame: L.flatMap(c => c.roundsFrame), busyMax: Math.max(...L.flatMap(c => c.busy)), sums: L.flatMap(c => c.sums), bodies: av(L.map(c => c.bodies)), awake: av(L.map(c => c.awake)), solved: av(L.map(c => c.solved)), contacts: av(L.map(c => c.contacts)), gap: L[0].gap }));
}
// 計測ページを1ファイルにまとめ（実機で開く物と同じ中身）、時計の刻みが細かくなる条件（COOP/COEP）で配る
async function browser(paced) {
  const { bundle, page: html } = await import('../build.mjs'), { GL_ARGS } = await import('../tools/page.mjs'), { chromium } = createRequire(import.meta.url)('playwright');
  const doc = html(bundle(root + 'src/bench_sleep.js').js, '眠らせる処理の計測'), s = createServer((q, r) => { r.writeHead(q.url === '/' ? 200 : 404, { 'content-type': 'text/html; charset=utf-8', 'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'require-corp' }); r.end(q.url === '/' ? doc : ''); });
  await new Promise(k => s.listen(0, '127.0.0.1', k));
  const b = await chromium.launch({ args: [...GL_ARGS, ...(paced ? [] : ['--disable-frame-rate-limit', '--disable-gpu-vsync'])] }), p = await b.newPage({ viewport: { width: 1366, height: 1024 } }), errors = [];
  p.on('pageerror', e => errors.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const cdp = await p.context().newCDPSession(p); await p.exposeFunction('__throttle', rate => cdp.send('Emulation.setCPUThrottlingRate', { rate })); // 山を作る間は遅くしない（1本1分以内に収めるため）
  p.setDefaultTimeout(110e3); await p.goto(`http://127.0.0.1:${s.address().port}/`); await p.waitForFunction(() => window.__bench);
  return { page: p, errors, version: b.version(), close: async () => { await b.close(); s.close(); } };
}

// ---------------------------------------------------------------- まとめ（数字はすべて json から。文章も数字に合わせて変わる）
function report() {
  const mid = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
  const P = {}; for (const p of PARTS) { const f = out(p.replace(' ', '-')); if (existsSync(f)) P[p] = JSON.parse(readFileSync(f, 'utf8')); }
  const all = w => Object.entries(P).filter(([k]) => k.startsWith(w + ' ')).flatMap(([, v]) => v.cells), B = all('browser'), N = all('node'), L = all('slow'), Q = all('real');
  const f3 = v => v.toFixed(3), f = v => Math.abs(v) >= 9.95 ? v.toFixed(1) : Math.abs(v) >= 0.0995 ? v.toFixed(2) : f3(v), x = v => v >= 9.95 ? v.toFixed(0) : v.toFixed(1), rf = c => mid(c.roundsFrame), rs = c => mid(c.rounds), pc = v => Math.round(v * 100) + '%';
  const three = (C, s, n, mix) => MODES.map(m => get(C, s, n, m.id, mix)), sc = s => `${s} ${SCENES[s].name}`;
  // 1つの条件の行。値は「くり返しそれぞれの平均」の中央値（最小〜最大）
  const row = (C, s, n, mix, T, key) => { const c = three(C, s, n, mix); if (!c[0]) return ''; const v = c.map(T), rg = q => `${f(Math.min(...q[key]))}〜${f(Math.max(...q[key]))}`;
    return `| ${sc(s)} | ${mix && mix !== 'std' ? MIXES[mix].name + ' ' : ''}${n} | ${c.map((q, i) => `**${f(v[i])}** (${rg(q)})`).join(' | ')} | ${f(v[0] - v[2])} | ${x(v[0] / v[2])}倍 | ${c.map(q => q.awake.toFixed(0)).join(' / ')} | ${c.map(q => q.solved.toFixed(0)).join(' / ')} |\n`; };
  const head = `| 場面 | 個数 | 眠りなし | Matter式 | 補強版 | 差（なし−補強版） | 倍率 | 起きている数 | 解いた接触 |\n|---|---|---|---|---|---|---|---|---|\n`;
  const table = (C, T, key) => head + [...'ABCD'].flatMap(s => COUNTS.map(n => row(C, s, n, 'std', T, key))).join('');
  const tail = (C, k) => `| 場面 | 個数 | ${MODES.map(m => `${m.name} 中央 / 95%点 / 最大`).join(' | ')} |\n|---|---|---|---|---|\n` + [...'ABCD'].flatMap(s => COUNTS.map(n => { const c = three(C, s, n); return c[0] ? `| ${sc(s)} | ${n} | ${c.map(q => `${f(q[k].med)} / ${f(q[k].p95)} / ${f(q[k].max)}`).join(' | ')} |\n` : ''; })).join('');
  // 眠り判定そのものの手間: C・D は3方式とも全員起きている。同じ回どうしの差の中央値
  const cost = (C, s, n, m) => { const o = get(C, s, n, 'off'), q = get(C, s, n, m); if (!o || !q) return null; const d = q.rounds.map((v, i) => v - o.rounds[i]); return { d: mid(d), lo: Math.min(...d), hi: Math.max(...d), p: mid(d) / rs(o) }; };
  const W = N.length ? N : B, same = COUNTS.every(n => { const c = three(W, 'C', n); return c[0] && c.every(q => q.sums.every((v, i) => v === c[0].sums[i])); });
  const costRow = (C, w) => ['C', 'D'].flatMap(s => COUNTS.map(n => { const a = cost(C, s, n, 'matter'), b = cost(C, s, n, 'plus'); if (!a) return ''; const g = q => `${q.d >= 0 ? '+' : ''}${f3(q.d)}（${pc(q.p)}、${f3(q.lo)}〜${f3(q.hi)}）`; return `| ${w} | ${sc(s)} | ${n} | ${g(a)} | ${g(b)} |\n`; })).join('');
  const g = (C, s, n) => { const c = three(C, s, n); return c[0] ? { o: rf(c[0]), m: rf(c[1]), p: rf(c[2]), so: rs(c[0]), sp: rs(c[2]), am: c[1].awake, aw: c[2].awake, bodies: c[2].bodies } : null; };
  const md = [], add = t => md.push(t), infos = Object.values(P).map(p => p.info);
  add(`# 問い1：眠らせる処理の有無と1コマの時間\n\n\`node test/q1.mjs\` が自動で書き出す（手で直さない）。元の数字は \`results/q1-*.json\`、まとめは \`results/q1.json\`。単位はミリ秒。${infos.some(i => i.draft) ? '\n\n> **仮の値を含む**：他の処理が動いている中で動作確認として測った分がある（下の「計測の記録」で「仮」と付いた行）。' : ''}\n`);
  const A = COUNTS.map(n => g(B, 'A', n)), R = COUNTS.map(n => g(B, 'B', n)), C6 = g(B, 'C', 600), S = { A: g(L, 'A', 600), B: g(L, 'B', 600), C: g(L, 'C', 600) };
  add('## 結論\n' + [
    A[2] && `**静かな山では差が最大**：1コマの主スレッド時間は 100／300／600個で、眠りなし ${A.map(q => f(q.o)).join('／')} → 補強版 ${A.map(q => f(q.p)).join('／')}（差 ${A.map(q => f(q.o - q.p)).join('／')}ms、${A.map(q => x(q.o / q.p)).join('／')}倍）。物理だけなら600個で ${f(A[2].so)} → ${f(A[2].sp)}。残るのは描画データの書き込みと命令で、これは眠っても減らない`,
    R[2] && `**降り続ける山（普段の遊びに近い）**：600個で ${f(R[2].o)} → ${f(R[2].p)}（差 ${f(R[2].o - R[2].p)}ms、${x(R[2].o / R[2].p)}倍。起きているのは平均 ${R[2].aw.toFixed(0)}/${R[2].bodies.toFixed(0)}個）、300個で ${f(R[1].o)} → ${f(R[1].p)}（${x(R[1].o / R[1].p)}倍）、100個で ${f(R[0].o)} → ${f(R[0].p)}（${x(R[0].o / R[0].p)}倍）。${R[0].o / R[0].p < 1.1 ? `**100個では効かない**：少ない山に毎秒10個が当たり続け、${pc(R[0].aw / R[0].bodies)} が起きたままになる` : ''}`,
    C6 && `**総動きでは効かない**：全員が動けば3方式とも同じ計算をする（600個で なし ${f(C6.o)}／Matter式 ${f(C6.m)}／補強版 ${f(C6.p)}）。眠り判定そのものの手間は補強版で物理1歩あたり ${f3(cost(B, 'C', 600, 'plus').d)}ms（${pc(cost(B, 'C', 600, 'plus').p)}、くり返しの幅 ${f3(cost(B, 'C', 600, 'plus').lo)}〜${f3(cost(B, 'C', 600, 'plus').hi)}）`,
    S.A && S.B && S.C && `**CPUを4倍遅くした場合**：600個で 静かな山 ${f(S.A.o)} → ${f(S.A.p)}、降り続ける山 ${f(S.B.o)} → ${f(S.B.p)}、総動き ${f(S.C.o)} → ${f(S.C.p)}。60コマ/秒の持ち時間 16.7ms に対し、眠りなしの一番重い場面でも ${pc(Math.max(S.A.o, S.B.o, S.C.o) / 16.7)}${Math.max(S.A.o, S.B.o, S.C.o) < 8 ? '。**この規模（600個まで）では、物理だけを見れば眠らせなくても間に合う。眠りの利得は「間に合うかどうか」ではなく、他の処理に回せる余裕と、電池・発熱の節約**（電池と発熱は未計測）' : ''}`,
    R[2] && `**補強版と Matter式**：降り続ける山600個で Matter式 ${f(R[2].m)}（起きている ${R[2].am.toFixed(0)}個）、補強版 ${f(R[2].p)}（${R[2].aw.toFixed(0)}個）。起こし漏れを防ぐ補強の代金は ${f(R[2].p - R[2].m)}ms`,
  ].filter(Boolean).map(t => '\n- ' + t).join('') + '\n');
  add(`## 測り方\n\n- 比べた方式：**眠りなし**（全員を毎歩計算）／**Matter式**（Matter.js の設計を自作で再現）／**補強版**（起こす規則を足した採用版）。眠りの規則以外は同じコード\n- 1コマ＝物理1歩＋描画データの書き込み（\`BodyPass.push\`×個数）＋描画命令の発行。主スレッドで掛かった時間だけで、**画素を塗る時間は含まない**\n- 山は眠りなしで積み、出来た同じ山を3方式へ写して測る（山の形の違いが混ざらない）。内訳は玉7割・星3割（星は円6個の合成）\n${Object.entries(SCENES).map(([k, s]) => `- 場面${k} **${s.name}**：${s.note}（1回 ${s.frames}コマ）`).join('\n')}\n- くり返し：山の種ごとに3回。Node は種3つで9回、Chromium は種2つで6回（1本1分に収まらない時は種1つ。実際の回数は下の「計測の記録」）。3回の中で方式の順番を入れ替え、どの方式も1・2・3番手を1度ずつ。どの条件も暖機してから計測。表の太字は「それぞれの回の平均」の中央値、かっこ内は回ごとの平均の最小〜最大\n- 混雑対策：\`QUIET=1 tools/slot.sh\` で他の重い処理が止まっている間だけ走らせ、各回の前後に決まった計算の時間を測って、最速時より25%（4倍遅い条件は60%）以上遅ければ捨てて測り直す\n- 機械：クラウドの4コア Xeon 2.1GHz、GPUなしの Chromium（SwiftShader）。画素塗りが主スレッドの邪魔をしないよう 1/10 の解像度で描き、3コマに1度だけ画面の更新を待つ\n`);
  if (B.length) add(`## 表1　1コマの主スレッド時間（Chromium）\n\n${table(B, rf, 'roundsFrame')}\n全コマの中央値・95%点・最大（最大には GC や OS の割り込みが混ざる）\n\n${tail(B, 'frame')}`);
  if (B.length) add(`## 表2　うち物理1歩だけ（Chromium）\n\n${table(B, rs, 'rounds')}`);
  if (N.length) add(`## 表2b　物理1歩だけ（Node。画面なしで続けて回すので、記憶の読み込みが温まっていて速い）\n\n${table(N, rs, 'rounds')}`);
  if (L.length) add(`## 表3　CPUを4倍遅くした場合の1コマ（Chromium の \`Emulation.setCPUThrottlingRate\`=4）\n\n${table(L, rf, 'roundsFrame')}\n${tail(L, 'frame')}`);
  if (get(B, 'A', 600, 'off', 'ball')) add(`## 表4　玉だけ・星だけ（600個、1コマ）\n\nChromium\n\n${head}${['ball', 'star'].flatMap(m => [...'ABC'].map(s => row(B, s, 600, m, rf, 'roundsFrame'))).join('')}${get(L, 'A', 600, 'off', 'star') ? `\nCPUを4倍遅くした場合\n\n${head}${['ball', 'star'].flatMap(m => [...'ABC'].map(s => row(L, s, 600, m, rf, 'roundsFrame'))).join('')}` : ''}`);
  add(`## 表5　眠り判定そのものの手間（物理1歩あたり、眠りなしとの差）\n\n場面C・Dでは3方式とも全員が起きている。${same ? '場面Cでは3方式の全物体の位置が最後まで完全に一致した（＝同じ計算をしている）ので、差はそのまま眠り判定と起床判定の手間になる。' : ''}同じ回どうしの差の中央値（割合、最小〜最大）。幅が0をまたぐ条件では、手間は測定のばらつきと区別できないほど小さい。\n\n| 環境 | 場面 | 個数 | Matter式 | 補強版 |\n|---|---|---|---|---|\n${costRow(B, 'Chromium')}${costRow(N, 'Node')}${costRow(L, '4倍遅い')}`);
  const lim = ['**iPad Pro の実機では測っていない**。上の数字は別の機械の値で、4倍遅くした値も「遅い機械の目安」であって iPad の予測ではない。実機では `node build.mjs src/bench_sleep.js bench-sleep.html` で作ったページを開き、画面を1回押せば同じ条件の表と棒グラフが出る'];
  if (P['paint 600']) lim.push(`画素を塗る時間は比べられない。GPUのないこの環境では 600個・1366×1024 で1コマ ${P['paint 600'].info.paint.med.toFixed(0)}ms かかるが、CPU で塗っているためで iPad の GPU とは無関係。眠らせても塗る量は変わらない`);
  if (Q.length) { const q = g(Q, 'B', 600), b = g(B, 'B', 600); lim.push(`60コマ/秒の本来の間隔で回した確認（場面B・600個）は ${f(q.o)} → ${f(q.p)}、${x(q.o / q.p)}倍${b ? `。急いで回した表1は ${f(b.o)} → ${f(b.p)}、${x(b.o / b.p)}倍` : ''}`); }
  lim.push('測ったのは物理と物の描画だけ。背景・粒子・音・遊びの規則は入っていない', '降らせ方は幅いっぱいに均等。ゲームのように1か所へ降らせた場合の差は測っていない', '最大値は1コマだけの値で、割り込みが混ざる。比べるなら中央値と95%点', '電池の減りと発熱は測っていない');
  add(`## 限界\n\n${lim.map(t => '- ' + t).join('\n')}\n`);
  add(`## 計測の記録\n\n| 計測 | 時刻 | 秒 | くり返し | 負荷（前→後、1分平均） | 使われていたコア | 捨てた回 |\n|---|---|---|---|---|---|---|\n${infos.map(i => `| ${i.part}${i.draft ? '（仮）' : ''} | ${i.at} | ${i.sec.toFixed(0)} | ${i.repeats || '–'} | ${i.loadBefore[0]}→${i.loadAfter[0]} | ${i.busyCores.toFixed(1)}/4 | ${i.dropped} |`).join('\n')}\n\n負荷の1分平均には、計測の直前まで動いていた他の処理が残る。\n`);
  writeFileSync(root + 'results/q1.md', md.join('\n'));
  const slim = C => C.map(c => ({ 場面: c.scene, 内訳: c.mix, 個数: c.n, 方式: c.mode, コマ: +rf(c).toPrecision(4), 物理: +rs(c).toPrecision(4), コマの分布: c.frame, 物理の分布: c.step, 書き込み: c.write, 命令: c.draw, くり返し: c.roundsFrame, 起きている: c.awake, 解いた接触: c.solved }));
  writeFileSync(root + 'results/q1.json', JSON.stringify({ 単位: 'ms（コマ・物理は、くり返しそれぞれの平均の中央値）', 記録: infos, chromium: slim(B), node: slim(N), 四倍遅い: slim(L), 本来の間隔: slim(Q) }, null, 1));
  console.log('results/q1.md と results/q1.json を書き出した');
}
