#!/usr/bin/env node
// 統合版 dist/toybox16.html の検証。結果: dist/verify.json, dist/verify.md, shots/*.jpg
//   A 組み立ての照合   B 部屋ごとの対照実験（コマ送り）   C 本物のタッチ入力で全部屋を巡回（実時間）
// 使い方: node tools/verify.mjs            … A・B・C を別々の処理で同時に走らせ、結果をまとめる
//         node tools/verify.mjs B 01,05    … 一部だけ（まとめは書かない）。C / C11 も同じ
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { spawn } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { suite } from './suite.mjs'; import { assemble } from './build.mjs'; import { lintRoom } from './lint.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), P = (...a) => path.join(root, ...a);
const file = P('dist/toybox16.html'), url = pathToFileURL(file).href;
const plan = JSON.parse(fs.readFileSync(P('rooms.json'), 'utf8')).rooms;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const [part, list] = process.argv.slice(2), pick = r => !list || list.split(',').includes(r.id), partDir = P('.check/verify');
if (!part) { // まとめ役
  fs.rmSync(partDir, { recursive: true, force: true }); fs.mkdirSync(partDir, { recursive: true });
  const me = fileURLToPath(import.meta.url), ids = plan.map(r => r.id);
  const jobs = [['A'], ['B', ids.filter((_, i) => i % 2 === 0).join(',')], ['B', ids.filter((_, i) => i % 2 === 1).join(',')], ['C'], ['C11', '01,06,10,13']];
  await Promise.all(jobs.map((a, i) => new Promise(ok => spawn(process.execPath, [me, ...a], { stdio: 'inherit', env: { ...process.env, PART_OUT: path.join(partDir, i + '.json') } }).on('exit', ok))));
  const M = { A: [], B: [], C: [], perf: {} }; let missing = 0;
  jobs.forEach((_, i) => { const f = path.join(partDir, i + '.json'); if (!fs.existsSync(f)) { missing++; return; } const q = JSON.parse(fs.readFileSync(f, 'utf8')); for (const k of ['A', 'B', 'C']) M[k].push(...q[k]); Object.assign(M.perf, q.perf); });
  if (missing) M.A.push({ name: '検証の一部が途中で止まった', pass: false, detail: missing + ' 件' });
  M.B.sort((a, b) => a.name < b.name ? -1 : 1);
  report(M);
}
const R = { A: [], B: [], C: [], perf: {} }; const add = (k, name, pass, detail = '') => { R[k].push({ name, pass: !!pass, detail: String(detail) }); console.log(`${pass ? 'OK' : 'NG'} [${k}] ${name} ${detail}`); };
fs.mkdirSync(P('shots'), { recursive: true });

// ---- A
if (part === 'A') {
const html = fs.readFileSync(file, 'utf8'), man = JSON.parse(fs.readFileSync(P('dist/manifest.json'), 'utf8'));
const lints = plan.map(r => lintRoom(P('rooms', `room-${r.id}-${r.slug}.js`)));
add('A', '部品16個が静的検査に合格（文字描画・外部資源・実時計なし）', lints.length === 16 && lints.every(l => !l.errs.length), lints.flatMap(l => l.errs).join('; '));
add('A', 'dist は部品と枠組みから作り直したものと一致（手での改変なし）', assemble(lints) === html);
add('A', 'manifest のハッシュが一致', crypto.createHash('sha256').update(html).digest('hex').slice(0, 16) === man.sha256 && man.parts.length === 16, man.sha256);
add('A', '外部への参照なし（単一HTML）', !/(src|href)\s*=\s*["']?(https?:)?\/\//i.test(html) && !/https?:\/\//.test(html.replace(/http:\/\/www\.w3\.org\/\S+/g, '')));

}
const browser = part === 'A' ? null : await chromium.launch();
// ---- B
if (part === 'B') {
  const jobs = plan.filter(pick); const out = {};
  await Promise.all([0].map(async () => { for (;;) { const r = jobs.shift(); if (!r) return; const page = await browser.newPage({ viewport: { width: 1366, height: 1024 } }); page.setDefaultTimeout(900000); await page.goto(url + '#manual'); const s = await suite(page, r.id); out[r.id] = s; for (const k of ['idle', 'payoff']) { const p = P('shots', `${r.id}-${r.slug}-${k}.jpg`); await page.evaluate(async d => { const i = new Image(); i.src = d; await i.decode(); const c = document.createElement('canvas'); c.width = 800; c.height = 600; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(i, 0, 0, 800, 600); return c.toDataURL('image/jpeg', .82); }, s.shots[k]).then(d => fs.writeFileSync(p, Buffer.from(d.split(',')[1], 'base64'))); } await page.close(); } }));
  for (const r of plan.filter(pick)) { const s = out[r.id], ng = s.tests.filter(t => !t.pass); add('B', `${r.id} ${r.name}`, s.pass, ng.length ? ng.map(t => t.name + ' ' + t.detail).join(' / ') : `${s.tests.length}項目合格・1操作の画面変化${(s.info.first.diff * 100).toFixed(1)}%・${s.info.toSpark}操作で灯り・${s.info.ops.ops}命令`); R.perf[r.id] = { ops: s.info.ops.ops, ms: s.info.ops.ms, layerMP: s.info.layerMP, kinds: s.info.kinds, toSpark: s.info.toSpark, idle: s.info.idle }; }
}
// ---- C
async function walk(label, vp, dsf, ids, soak) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, hasTouch: true, isMobile: true }); const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push('pageerror ' + e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); page.on('request', q => { if (!/^(file|data|blob):/.test(q.url())) errs.push('外部通信 ' + q.url()); });
  await page.goto(url); const cdp = await ctx.newCDPSession(page), pr = (f, a) => page.evaluate(f, a);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y, id: 1 })) });
  const scr = pts => pr(q => q.map(p => TOYBOX.probe.toScreen(p[0], p[1])), pts);
  async function gesture(h) { const pts = await scr(h.path); await touch('touchStart', [pts[0]]); if (pts.length === 1) { await sleep(70); } else { let L = 0; const s = pts.slice(1).map((p, i) => { const d = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); L += d; return d; }); const n = Math.max(4, Math.round(h.ms / 16)), t0 = Date.now(); for (let k = 1; k <= n; k++) { let d = L * k / n, i = 0; while (i < s.length - 1 && d > s[i]) d -= s[i++]; const u = s[i] ? Math.min(1, d / s[i]) : 1; await touch('touchMove', [[pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]]); const w = t0 + h.ms * k / n - Date.now(); if (w > 1) await sleep(w); } } await touch('touchEnd', []); }
  const tap = async p => { await touch('touchStart', [p]); await sleep(60); await touch('touchEnd', []); };
  const until = async (f, ms = 6000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await pr(f)) return true; await sleep(60); } return false; };
  // 画面の画素が変わったか（表示中のキャンバスを縮めて比べる）
  const grab = () => pr(() => { const s = document.getElementById('stage'), c = window.__c || (window.__c = document.createElement('canvas')); c.width = 200; c.height = 150; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(s, 0, 0, 200, 150); return Array.from(q.getImageData(0, 0, 200, 150).data); });
  const dif = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 18) n++; return n / (a.length / 4); };
  await sleep(1200); const h1 = await grab(); await sleep(1500); const h2 = await grab(); add('C', `${label}: おもちゃ箱は放置でも動く`, dif(h1, h2) > .001, (dif(h1, h2) * 100).toFixed(1) + '%');
  await page.screenshot({ path: P('shots', `hub-${label}.jpg`), type: 'jpeg', quality: 85, scale: 'css' });
  { const a = await scr(await pr(() => [4, 7].map(i => { const c = TOYBOX.probe.cell(i); return [c.x + c.w / 2, c.y + c.h / 2]; }))); const hit = new Set(); await touch('touchStart', [a[0]]); for (let k = 1; k <= 20; k++) { await touch('touchMove', [[a[0][0] + (a[1][0] - a[0][0]) * k / 20, a[0][1]]]); await sleep(12); (await pr(() => TOYBOX.probe.hub().bounce.flatMap((v, i) => v > 0 ? [i] : []))).forEach(i => hit.add(i)); } const b1 = [4, 5, 6, 7].filter(i => hit.has(i)).length; await touch('touchEnd', []); await sleep(200); add('C', `${label}: おもちゃ箱をドラッグすると小窓が弾む`, b1 === 4 && await pr(() => TOYBOX.probe.scene()) === 'hub', `${b1} 個`); }
  for (const id of ids) {
    const i = plan.findIndex(r => r.id === id), c = (await scr([await pr(i => { const c = TOYBOX.probe.cell(i); return [c.x + c.w / 2, c.y + c.h / 2]; }, i)]))[0];
    await sleep(500); await tap(c); const inn = await until(() => TOYBOX.probe.scene() === 'room'); const rid = await pr(() => TOYBOX.probe.roomId());
    await sleep(500); const s0 = JSON.stringify(await pr(() => TOYBOX.probe.state())), g0 = await grab(); await sleep(1300); const s1 = JSON.stringify(await pr(() => TOYBOX.probe.state())), g1 = await grab(); const idle = dif(g0, g1);
    const f0 = await pr(() => TOYBOX.probe.stats.frames), t0 = Date.now(); let best = 0, kinds = new Set(), sp = 0, n = 0;
    while (n < 26 && !sp) { const h = await pr(() => TOYBOX.probe.hint()); if (!h) { await sleep(700); n++; sp = await pr(() => TOYBOX.probe.sparks()); continue; } kinds.add(h.path.length > 1 ? 'ドラッグ' : 'タップ'); const a = await grab(); await gesture(h); await sleep(260); best = Math.max(best, dif(a, await grab())); await sleep(420); sp = await pr(() => TOYBOX.probe.sparks()); n++; }
    for (let q = 0; q < 14 && !sp; q++) { await sleep(700); sp = await pr(() => TOYBOX.probe.sparks()); }
    const fps = (await pr(() => TOYBOX.probe.stats.frames) - f0) / ((Date.now() - t0) / 1000), s2 = JSON.stringify(await pr(() => TOYBOX.probe.state()));
    if (label === '12.9') await page.screenshot({ path: P('shots', `${id}-live.jpg`), type: 'jpeg', quality: 80, scale: 'css' });
    const home = await pr(() => TOYBOX.probe.home()); await tap(home); const back = await until(() => TOYBOX.probe.scene() === 'hub'); const lit = await pr(() => TOYBOX.probe.lit());
    add('C', `${label}: ${id} ${plan[i].name}`, inn && rid === id && s0 !== s1 && idle > .0002 && s1 !== s2 && best > .001 && sp > 0 && back && lit.includes(id), `入室${inn ? '○' : '×'} 放置${(idle * 100).toFixed(2)}% ${[...kinds].join('・')}で最大${(best * 100).toFixed(1)}%変化 灯り${lit.includes(id) ? '○' : '×'}(${n}操作) 戻る${back ? '○' : '×'} ${fps.toFixed(0)}fps`);
    if (!back) { await page.reload(); await sleep(800); }
  }
  if (ids.length === 16) { await sleep(1500); const pt = await pr(() => ({ party: TOYBOX.probe.hub().party, lit: TOYBOX.probe.lit().length })); add('C', `${label}: 16部屋の灯りがそろうとおまつり`, pt.lit === 16 && pt.party > 0, JSON.stringify(pt)); await page.screenshot({ path: P('shots', 'hub-party.jpg'), type: 'jpeg', quality: 85, scale: 'css' }); }
  if (soak) { await sleep(soak * 1000); const a = await grab(); await sleep(1500); add('C', `${label}: ${soak}秒放置のあとも動いている`, dif(a, await grab()) > .001); }
  errs.push(...await pr(() => TOYBOX.errors)); add('C', `${label}: エラー・外部通信なし`, errs.length === 0, errs.slice(0, 5).join(' | ')); await ctx.close();
}
if (part === 'C') await walk('12.9', { width: 1366, height: 1024 }, 1, plan.filter(pick).map(r => r.id), list ? 0 : 30);
if (part === 'C11') await walk('11', { width: 1194, height: 834 }, 2, plan.filter(pick).map(r => r.id), 0);
if (browser) await browser.close();
if (process.env.PART_OUT) fs.writeFileSync(process.env.PART_OUT, JSON.stringify(R));
process.exit([...R.A, ...R.B, ...R.C].every(t => t.pass) ? 0 : 1);

function report(R) {
  const all = [...R.A, ...R.B, ...R.C], pass = all.every(t => t.pass);
  fs.writeFileSync(P('dist/verify.json'), JSON.stringify({ pass, date: new Date().toISOString(), ...R }, null, 1) + '\n');
  fs.writeFileSync(P('dist/verify.md'), `# 統合版の動作確認\n\n${new Date().toISOString()} / Chromium（ヘッドレス）/ ${all.filter(t => t.pass).length} / ${all.length} 合格\n\n` + [['A', '組み立ての照合'], ['B', '対照実験: 同じ条件で「触らない部屋」と「お手本どおり触った部屋」を比べた'], ['C', '本物のタッチ入力で巡回（実時間）']].map(([k, t]) => `## ${k}. ${t}\n\n| 結果 | 項目 | 詳細 |\n|---|---|---|\n${R[k].map(x => `| ${x.pass ? 'OK' : '**NG**'} | ${x.name} | ${x.detail.replace(/\|/g, '/').replace(/\n/g, ' ')} |`).join('\n')}\n`).join('\n'));
  console.log(pass ? `\n全 ${all.length} 項目合格` : '\n不合格あり'); process.exit(pass ? 0 : 1);
}
