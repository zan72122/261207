// 自動検証（約1分）。使い方: ./verify <html> <出力フォルダ>
import fs from 'fs'; import path from 'path'; import { launch, open, diff, sheet, sleep } from './lib.mjs';
const [html, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const T0 = Date.now(), R = { file: html, checks: {}, info: {} }; const ok = (k, v, d) => { R.checks[k] = { pass: !!v, detail: d }; };
const src = fs.readFileSync(html, 'utf8');
ok('静的_htmlで終わる', /<\/html>\s*$/.test(src), src.slice(-20)); R.info.KB = Math.round(src.length / 1024); R.info.lines = src.split('\n').length;
const ext = [...src.matchAll(/(?:src|href)\s*=\s*["'](?!data:|#|blob:)([^"']+)["']|@import[^;]+|url\(\s*["']?(https?:[^)"']+)/g)].map(m => m[0].slice(0, 80)); ok('静的_外部参照なし', !ext.length, ext.slice(0, 3));
const omit = [...src.matchAll(/\/\/\s*(?:以下|中略|省略|\.\.\. ?(?:rest|existing|omitted))|TODO|FIXME/g)].map(m => m[0]); ok('静的_省略なし', !omit.length, omit.slice(0, 3));
const b = await launch(); const allErr = [], allExt = [];
const num = s => { const o = {}; const f = (v, p) => { if (v && typeof v === 'object') for (const k in v) f(v[k], p ? p + '.' + k : k); else o[p] = v; }; f(s, ''); return o; };
const part = async (name, fn, opt) => { let P; try { P = await open(b, html, opt); if (!await P.ready()) throw new Error('window.__game が無い'); await fn(P); } catch (e) { ok(name + '_実行', false, String(e.message || e).slice(0, 300)); } finally { if (P) { allErr.push(...P.log.errors.map(e => name + ': ' + e)); allExt.push(...P.log.external); await P.ctx.close().catch(() => { }); } } };
// 1) 単独で速度を測る
await part('速度', async P => { await sleep(700); R.info.fps_softwareGL = await P.ev(() => new Promise(r => { let n = 0, t = performance.now(); const f = () => { n++; const d = performance.now() - t; d > 2000 ? r(+(n / d * 1000).toFixed(1)) : requestAnimationFrame(f); }; requestAnimationFrame(f); })); });
const idle = part('放置', async P => {
  await sleep(1200); const s = []; const st = []; for (let i = 0; i < 4; i++) { s.push(await P.buf()); st.push(JSON.stringify(await P.state())); if (i < 3) await sleep(1800); }
  const d = []; for (let i = 1; i < 4; i++) d.push(await diff(P, s[i - 1], s[i])); fs.writeFileSync(out + '/idle.png', s[3]);
  ok('放置_画面が動く', d.every(x => x > 0.15), '画素差% ' + d.join(' / '));
  const txt = await P.ev(() => ({ dom: document.body.innerText.trim().slice(0, 80), canvas: [...new Set(window.__txt)].slice(0, 8), svg: [...document.querySelectorAll('svg text')].length })); ok('文字に頼らない', !txt.dom && !txt.canvas.length && !txt.svg, txt);
  await P.pause(true); const a = await P.buf(); await P.adv(45); await P.settle(); const c = await P.buf(); const bad = Object.entries(num(await P.state())).filter(([k, v]) => v === null).map(x => x[0]); ok('放置_45秒後も健全', await diff(P, a, c) > 0.15 && !bad.length, 'null/NaN: ' + bad.join(','));
});
const op = part('操作', async P => {
  const Q = await open(b, html, {}); await Q.ready(); for (const X of [P, Q]) await X.pause(true); await P.adv(1.5); await Q.adv(1.5);
  let sim = 0; const step = async s => { sim += s; await P.adv(s); }; const used = [];
  for (let i = 0; i < 4; i++) { const t = (await P.targets())[0]; if (!t) break; used.push(t.kind + '@' + Math.round(t.x) + ',' + Math.round(t.y) + (t.note ? ' ' + t.note : '')); await P.act(t, step); await step(0.5); }
  await Q.adv(sim); await P.settle(); await Q.settle(); const A = num(await P.state()), B = num(await Q.state()); const ch = Object.keys(A).filter(k => !/^(t|time|clock)$/.test(k) && JSON.stringify(A[k]) !== JSON.stringify(B[k])); const d = await diff(P, await P.buf(), await Q.buf());
  ok('操作_状態が変わる', ch.length > 0 && d > 0.3, { 変化した状態: ch.slice(0, 12), 操作なしとの画素差: d, 操作: used }); R.info.audioContexts = await P.ev(() => window.__ac); allErr.push(...Q.log.errors); await Q.ctx.close();
});
const play = part('通し', async P => {
  await P.pause(true); await P.adv(1); let sim = 1, n = 0, stuck = 0, last = -1, maxStuck = 0; const step = async s => { sim += s; await P.adv(s); }; const shots = []; const shot = async () => { const f = `${out}/play_${String(shots.length).padStart(2, '0')}.jpg`; await P.shot(f); shots.push(f); };
  await shot(); const wall = Date.now(); let nextP = 0.08, st = await P.state(), tl = [];
  while (!st.finished && n < 500 && Date.now() - wall < 42000 && sim < 420) { const ts = await P.targets(); if (ts.length) { await P.act(ts[n % 7 === 6 ? Math.min(1, ts.length - 1) : 0], step); n++; } await step(0.35); st = await P.state(); if (st.progress > last + 1e-4) { last = st.progress; stuck = 0; } else { stuck += 1; maxStuck = Math.max(maxStuck, stuck); } if (st.progress >= nextP) { await shot(); tl.push([+st.progress.toFixed(2), Math.round(sim)]); nextP = st.progress + 0.09; } }
  R.info.play = { finished: !!st.finished, progress: st.progress, simSec: Math.round(sim), actions: n, wallSec: Math.round((Date.now() - wall) / 1000), 進まない連続手数の最大: maxStuck, timeline: tl };
  ok('通し_最後まで行ける', st.finished, R.info.play);
  await P.adv(3); await shot(); await P.adv(5); await shot();
  if (st.finished) { const l0 = st.loops || 0; let re = false; const w2 = Date.now(); for (let i = 0; i < 25 && Date.now() - w2 < 9000; i++) { const t = (await P.targets())[0]; if (t) await P.act(t, step); await step(0.8); const s = await P.state(); if (!s.finished && (s.loops || 0) > l0) { re = true; break; } } await P.adv(2); await shot(); ok('通し_もう一度遊べる', re, 'loops ' + l0 + ' → ' + (await P.state()).loops); }
  sheet(shots, out + '/play_sheet.jpg'); shots.forEach(f => fs.unlinkSync(f));
});
const monkey = part('でたらめ操作', async P => {
  let s = 12345; const r = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; await P.pause(true); const step = x => P.adv(x); const w0 = Date.now(); let n = 0;
  while (n < 90 && Date.now() - w0 < 25000) { const x = 5 + r() * (P.w - 10), y = 5 + r() * (P.h - 10); if (r() < 0.55) await P.tap(x, y, step); else await P.drag([[x, y], [5 + r() * (P.w - 10), 5 + r() * (P.h - 10)]], 150 + r() * 500, step); if (r() < 0.1) { await P.touch('touchStart', [[x, y], [P.w - x, P.h - y]]); await step(0.1); await P.touch('touchCancel', []); } await step(0.2); n++; }
  const st = num(await P.state()); const bad = Object.entries(st).filter(([k, v]) => v === null).map(x => x[0]); const ts = await P.targets(); ok('でたらめ操作_壊れない', !bad.length && ts.length > 0, { 回数: n, 壊れた値: bad, 残りの操作候補: ts.length }); await P.shot(out + '/monkey.jpg');
});
const sizes = (async () => { const fs_ = []; for (const [w, h] of [[390, 844], [844, 390], [1366, 1024]]) await part(`画面${w}x${h}`, async P => { await P.pause(true); await P.adv(3); const ts = await P.targets(); const t = ts[0]; const inside = t && t.x >= 0 && t.y >= 0 && t.x <= w && t.y <= h; ok(`画面${w}x${h}`, inside, t ? `最初の操作点 ${Math.round(t.x)},${Math.round(t.y)}` : '操作候補なし'); await P.shot(`${out}/size_${w}x${h}.jpg`); }, { w, h }); })();
await Promise.all([idle, op, play, monkey, sizes]); await b.close();
ok('エラー0', !allErr.length, [...new Set(allErr)].slice(0, 6)); ok('外部通信0', !allExt.length, allExt.slice(0, 3));
R.info.wallSec = Math.round((Date.now() - T0) / 1000); R.pass = Object.values(R.checks).every(c => c.pass);
fs.writeFileSync(out + '/report.json', JSON.stringify(R, null, 1));
for (const [k, c] of Object.entries(R.checks)) console.log((c.pass ? 'OK ' : 'NG ') + k + '  ' + JSON.stringify(c.detail)); console.log('INFO ' + JSON.stringify(R.info)); console.log(R.pass ? '=== 全項目OK' : '=== NGあり'); process.exit(R.pass ? 0 : 1);
