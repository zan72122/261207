#!/usr/bin/env node
// 統合版 dist/toybox_multi.html の検証。結果: dist/verify.json, dist/verify.md, shots/*.jpg
//   A 組み立ての照合   B 部屋ごとの対照実験（コマ送り）   C 本物のタッチで巡回（実時間・画面の大きさちがい）   D 16部屋を続けて1回の起動で（--full のとき）
// 使い方: node tools/verify.mjs [--full]    … 別々の処理で同時に走らせ、結果をまとめる
//         node tools/verify.mjs B 01,05     … 一部だけ（まとめは書かない）
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { spawn } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { suite, fillRate } from './suite.mjs'; import { assemble } from './build.mjs'; import { lintRoom } from './lint.mjs'; import { open } from './browser.mjs'; import { session, sleep } from './live-lib.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), P = (...a) => path.join(root, ...a), file = P('dist/toybox_multi.html'), url = pathToFileURL(file).href;
const plan = JSON.parse(fs.readFileSync(P('rooms.json'), 'utf8')).rooms, args = process.argv.slice(2), full = args.includes('--full'), [part, list] = args.filter(a => !a.startsWith('--')), pick = r => !list || list.split(',').includes(r.id), partDir = P('.check/verify');
if (!part) { // まとめ役
  fs.rmSync(partDir, { recursive: true, force: true }); fs.mkdirSync(partDir, { recursive: true }); const me = fileURLToPath(import.meta.url), ids = plan.map(r => r.id), mod = (n, k) => ids.filter((_, i) => i % n === k).join(',');
  const jobs = [['A'], ['B', mod(4, 0)], ['B', mod(4, 1)], ['B', mod(4, 2)], ['B', mod(4, 3)], ['C', mod(2, 0)], ['C11', mod(2, 1)], ...(full ? [['D']] : [])];
  await Promise.all(jobs.map((a, i) => new Promise(ok => spawn(process.execPath, [me, ...a], { stdio: 'inherit', env: { ...process.env, TOY_SLOTS: '9', PART_OUT: path.join(partDir, i + '.json') } }).on('exit', ok))));
  const M = { A: [], B: [], C: [], D: [], perf: {} }; let missing = 0; jobs.forEach((_, i) => { const f = path.join(partDir, i + '.json'); if (!fs.existsSync(f)) { missing++; return; } const q = JSON.parse(fs.readFileSync(f, 'utf8')); for (const k of ['A', 'B', 'C', 'D']) M[k].push(...q[k]); Object.assign(M.perf, q.perf); });
  if (missing) M.A.push({ name: '検証の一部が途中で止まった', pass: false, detail: missing + ' 件' }); M.B.sort((a, b) => a.name < b.name ? -1 : 1); report(M);
}
const R = { A: [], B: [], C: [], D: [], perf: {} }, add = (k, name, pass, detail = '') => { R[k].push({ name, pass: !!pass, detail: String(detail) }); console.log(`${pass ? 'OK' : 'NG'} [${k}] ${name} ${detail}`); };
fs.mkdirSync(P('shots'), { recursive: true });
if (part === 'A') {
  const html = fs.readFileSync(file, 'utf8'), man = JSON.parse(fs.readFileSync(P('dist/manifest.json'), 'utf8')), lints = plan.map(r => lintRoom(P('rooms', `room-${r.id}-${r.slug}.js`)));
  add('A', '部品16個が静的検査に合格（文字描画・外部資源・実時計なし）', lints.length === 16 && lints.every(l => !l.errs.length), lints.flatMap(l => l.errs).join('; '));
  add('A', 'dist は部品と枠組みから作り直したものと一致（手での改変なし）', assemble(lints) === html);
  add('A', 'manifest のハッシュが一致', crypto.createHash('sha256').update(html).digest('hex').slice(0, 16) === man.sha256 && man.parts.length === 16, man.sha256);
  add('A', '外部への参照なし・</html> で終わる', !/(src|href)\s*=\s*["']?(https?:)?\/\//i.test(html) && !/https?:\/\//.test(html) && html.trimEnd().endsWith('</html>'), `${(html.length / 1024).toFixed(0)} KB`);
  add('A', '省略・未完の印がない', !/(以下|後は|残りは)(同様|省略)|\bTODO\b|\bFIXME\b|\.\.\. ?(省略|rest)/.test(html));
}
const b = part === 'A' ? null : await open(part === 'D' ? 1500 : 560);
if (part === 'B') for (const r of plan.filter(pick)) {
  const page = await b.newPage({ viewport: { width: 1366, height: 1024 } }); page.setDefaultTimeout(550000); await page.goto(url + '#manual'); const s = await suite(page, r.id), f = await fillRate(page, r.id), okF = f.avg <= 9 && f.max <= 14 && f.get <= 120000 && f.put <= 120000, ng = s.tests.filter(t => !t.pass);
  add('B', `${r.id} ${r.name}`, s.pass && okF, (ng.length ? ng.map(t => t.name + ' ' + t.detail).join(' / ') + ' / ' : `${s.tests.length}項目合格・`) + `1操作の画面変化${((s.info.first || {}).diff * 100).toFixed(1)}%・${s.info.toSpark}操作${(s.info.sec || 0).toFixed(0)}秒でごほうび・雑な指${s.info.sloppy}回・${s.info.ops.ops}命令・塗り${f.avg.toFixed(1)}枚`);
  R.perf[r.id] = { ops: s.info.ops.ops, layerMP: s.info.layerMP, kinds: s.info.kinds, toSpark: s.info.toSpark, sec: s.info.sec, sloppy: s.info.sloppy, fill: f, idle: s.info.idle };
  for (const k of ['idle', 'play', 'payoff']) if (s.shots[k]) { const d = await page.evaluate(async d => { const i = new Image(); i.src = d; await i.decode(); const c = document.createElement('canvas'); c.width = 800; c.height = 600; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(i, 0, 0, 800, 600); return c.toDataURL('image/jpeg', .82); }, s.shots[k]); fs.writeFileSync(P('shots', `${r.id}-${r.slug}-${k}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
  await page.close();
}
async function walk(K, label, vp, dsf, ids, soak) {
  const S = await session(b, url, vp, dsf), { pr, grab, dif } = S;
  await sleep(1200); const h1 = await grab(); await sleep(1500); add(K, `${label}: おうちは放置でも動く`, dif(h1, await grab()) > .001); await S.page.screenshot({ path: P('shots', `hub-${label}.jpg`), type: 'jpeg', quality: 85, scale: 'css' });
  for (const id of ids) {
    const i = plan.findIndex(r => r.id === id); await sleep(500); const inn = await S.enter(i), rid = await pr(() => TOYBOX.probe.roomId());
    await sleep(500); const s0 = JSON.stringify(await pr(() => TOYBOX.probe.state())), g0 = await grab(); await sleep(1300); const s1 = JSON.stringify(await pr(() => TOYBOX.probe.state())), idle = dif(g0, await grab());
    const f0 = await pr(() => TOYBOX.probe.stats.frames), t0 = Date.now(); let best = 0, sp = 0, n = 0; const kinds = new Set();
    while (n < 30 && !sp) { const h = await pr(() => TOYBOX.probe.hint()); if (!h) { await sleep(600); n += .5; sp = await pr(() => TOYBOX.probe.sparks()); continue; } kinds.add(h.path.length > 1 ? 'ドラッグ' : 'タップ'); const a = await grab(); await S.gesture(h); await sleep(260); best = Math.max(best, dif(a, await grab())); await sleep(420); sp = await pr(() => TOYBOX.probe.sparks()); n++; }
    for (let q = 0; q < 14 && !sp; q++) { await sleep(700); sp = await pr(() => TOYBOX.probe.sparks()); }
    const fps = (await pr(() => TOYBOX.probe.stats.frames) - f0) / ((Date.now() - t0) / 1000), s2 = JSON.stringify(await pr(() => TOYBOX.probe.state())); await sleep(900); if (K === 'C') await S.page.screenshot({ path: P('shots', `${id}-live.jpg`), type: 'jpeg', quality: 80, scale: 'css' });
    const back = await S.home(), lit = await pr(() => TOYBOX.probe.lit());
    add(K, `${label}: ${id} ${plan[i].name}`, inn && rid === id && s0 !== s1 && idle > .0002 && s1 !== s2 && best > .001 && sp > 0 && back && lit.includes(id), `入室${inn ? '○' : '×'} 放置${(idle * 100).toFixed(2)}% ${[...kinds].join('・')}で最大${(best * 100).toFixed(1)}%変化 ごほうび${sp ? '○' : '×'}(${Math.ceil(n)}操作) もどる${back ? '○' : '×'} ${fps.toFixed(0)}fps`);
    if (!back) { await S.page.reload(); await sleep(800); }
  }
  if (ids.length === 16) { await sleep(2500); const pt = await pr(() => TOYBOX.probe.hub()), l = await pr(() => TOYBOX.probe.lit().length); add(K, `${label}: 16部屋そろうとおまつり`, l === 16 && pt.party > 0 && pt.gifts === 16, JSON.stringify({ lit: l, party: +pt.party.toFixed(1), gifts: pt.gifts })); await S.page.screenshot({ path: P('shots', 'hub-party.jpg'), type: 'jpeg', quality: 88, scale: 'css' }); }
  if (soak) { await sleep(soak * 1000); const a = await grab(); await sleep(1500); add(K, `${label}: ${soak}秒放置のあとも動いている`, dif(a, await grab()) > .001); }
  S.errs.push(...await pr(() => TOYBOX.errors)); add(K, `${label}: エラー・外部通信なし`, S.errs.length === 0, S.errs.slice(0, 5).join(' | ')); await S.ctx.close();
}
const sel = plan.filter(pick).map(r => r.id);
if (part === 'C') await walk('C', '12.9', { width: 1366, height: 1024 }, 1, sel, 0);
if (part === 'C11') await walk('C', '11', { width: 1194, height: 834 }, 1, sel, 0);
if (part === 'D') await walk('D', '通し', { width: 1366, height: 1024 }, 1, sel, 30);
if (b) await b.close(); if (process.env.PART_OUT) fs.writeFileSync(process.env.PART_OUT, JSON.stringify(R));
process.exit([...R.A, ...R.B, ...R.C, ...R.D].every(t => t.pass) ? 0 : 1);

function report(R) {
  const all = [...R.A, ...R.B, ...R.C, ...R.D], pass = all.every(t => t.pass);
  fs.writeFileSync(P('dist/verify.json'), JSON.stringify({ pass, date: new Date().toISOString(), ...R }, null, 1) + '\n');
  fs.writeFileSync(P('dist/verify.md'), `# 統合版の動作確認\n\n${new Date().toISOString()} / Chromium（ヘッドレス・GPUなし）/ ${all.filter(t => t.pass).length} / ${all.length} 合格\n\n` + [['A', '組み立ての照合'], ['B', '対照実験: 同じ条件で「触らない部屋」と「お手本どおり触った部屋」を比べた'], ['C', '本物のタッチ入力で巡回（実時間）'], ['D', '1回の起動のまま16部屋を続けて遊ぶ（実時間）']].filter(([k]) => R[k].length).map(([k, t]) => `## ${k}. ${t}\n\n| 結果 | 項目 | 詳細 |\n|---|---|---|\n${R[k].map(x => `| ${x.pass ? 'OK' : '**NG**'} | ${x.name} | ${x.detail.replace(/\|/g, '/').replace(/\n/g, ' ')} |`).join('\n')}\n`).join('\n'));
  console.log(pass ? `\n全 ${all.length} 項目合格` : '\n不合格あり:\n' + all.filter(t => !t.pass).map(t => t.name + ' ' + t.detail).join('\n')); process.exit(pass ? 0 : 1);
}
