/* 配る形を作り、元と同じ物かを確かめる：tools/slot.sh node tools/check-dist.mjs --build [写真の置き場] → dist/index.html・results/dist.json
 * --build を付けなければ、いまある dist/index.html を確かめる。元は始めに写しを取り、途中で書きかえられても比べる相手が動かないようにする。
 * 同じ種・同じ歩数・同じ触り方で1周ぶん遊ばせ、状態（30歩ごと）・絵（場面ごと）・音（8素材）を元と比べる。
 * 見のがしを防ぐため、「元をもう一度開いた物」（差が0になるはず）と「種を変えた元」（差が出るはず）も同じ方法で比べる。 */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import zlib from 'node:zlib'; import os from 'node:os'; import http from 'node:http'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
import { ROOT } from './lib.mjs'; import { build } from './build.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), ARG = process.argv.slice(2), KEEP = ARG.find(a => !a.startsWith('--')), DIST = path.join(ROOT, 'dist/index.html'), bad = [], t0 = Date.now();
const ask = (ok, name) => { if (!ok) bad.push(name); return ok; }, sha = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16), say = s => console.log(`${((Date.now() - t0) / 1000).toFixed(0).padStart(4)}秒 ${s}`);

// 元の写し（src）と、配る形だけを置いた空のフォルダ（alone）
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'oto-dist-')), SRC = path.join(TMP, 'src'), ALONE = path.join(TMP, 'alone', 'index.html'); process.on('exit', () => fs.rmSync(TMP, { recursive: true, force: true }));
for (const f of ['index.html', 'js', 'icon', 'manifest.webmanifest', 'manifest.json']) if (fs.existsSync(path.join(ROOT, f))) fs.cpSync(path.join(ROOT, f), path.join(SRC, f), { recursive: true });
const made = Buffer.from(build(SRC).html); if (ARG.includes('--build')) { fs.mkdirSync(path.dirname(DIST), { recursive: true }); fs.writeFileSync(DIST, made); }
if (!fs.existsSync(DIST) || !fs.readFileSync(DIST).equals(made)) { console.error('dist/index.html が今の元と合わない。--build を付けるか、先に node tools/build.mjs'); process.exit(1); }
const dist = made; fs.mkdirSync(path.dirname(ALONE)); fs.writeFileSync(ALONE, dist);

/** ページの中で動く。決まった触り方で1周と少し進め、途中の状態と絵を集める */
const play = async cap => {
  const G = window.Game, H = G.hands, IDS = G.IDS, sums = [], shots = [], reach = {}, plain = v => JSON.stringify(v, (k, x) => typeof x === 'function' ? undefined : x instanceof Map || ArrayBuffer.isView(x) ? [...x] : x);
  const state = () => { const { stage, toys, jar, goalRatio, lamps, stars, age, charge, lampFill, busy } = G.R; return plain([G.T, G.round, G.W, G.toys, { stage, toys, jar, goalRatio, lamps, stars, age, charge, lampFill, busy }, Jar.count]); };
  const sum = s => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = a * 33 ^ c; b = b * 31 + c | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
  const snap = (name, n) => { G.draw(); const v = document.getElementById('view'), c = document.createElement('canvas'); c.width = v.width; c.height = v.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(v, 0, 0); shots.push({ name, n, png: c.toDataURL('image/png'), state: state() }); };
  const plan = [['朝のはじまり', () => 1, 1], ['朝のおもちゃ', () => reach.out, 45], ['夕方の合奏', () => reach.s1, 200], ['夜の花火', () => reach.s2, 170], ['大団円', () => reach.end, 60], ['次の周', () => reach.next, 60]];
  let n = 0, turn = 0, drag = null, next = 0; const ON = G.ON, wrap = (k, f) => { const o = ON[k]; ON[k] = e => { f(e); return o(e); }; };
  wrap('out', () => { reach.out ??= n; }); wrap('stage', e => { if (e.n) reach['s' + e.n] ??= n; }); wrap('finale', () => { reach.end ??= n; }); wrap('next', () => { reach.next ??= n; });
  while (next < plan.length && n < cap) {
    n++;
    if (drag) { if (n - drag.n === 9) { H.drop(drag.id); drag = null; } }
    else if (G.R.stage === 1 && n % 45 === 0) {
      const id = IDS.find(i => G.toys[i].pad == null && !G.toys[i].hop && G.toys[i].show), pad = [...Array(8).keys()].find(i => !IDS.some(o => G.toys[o].pad === i));
      if (id && pad !== undefined && H.grab(id)) { const p = Stage.pad(pad, G.W.spin, G.W.rise); drag = { id, n }; G.toys[id].drag.x = p[0]; G.toys[id].drag.z = p[2]; }
    } else if (n % 8 === 0) { const on = IDS.filter(i => G.toys[i].show && !G.toys[i].drag); if (on.length) H.tap(on[turn++ % on.length]); }
    if (G.R.stage === 2 && n % 5 === 0) H.sky(300 + n * 7 % 600, 120 + n * 3 % 90, n % 50 === 0);
    G.step(1 / 30); if (n % 30 === 0) sums.push(sum(state()));
    while (next < plan.length) { const [name, from, late] = plan[next], a = from(); if (a === undefined || n < a + late) break; snap(name, n); next++; }
  }
  // 音：8素材と風を、決まった種で書き出す
  const c = new OfflineAudioContext(2, 48000 * 3, 48000); Snd.build(c, c.destination, { seed: 11 }); Object.keys(MATERIAL).forEach((mat, i) => Snd.strike({ mat, t: .02 + i * .3, f: Snd.freq(8 + i), deg: 8 + i, v: .8, pan: i / 8 - .4, seed: i + 1 })); Snd.swish({ t: 2.4, dur: .4, f: 400, to: 2000, v: .2 });
  const b = await c.startRendering(), i16 = new Int16Array(b.length * 2); let peak = 0; for (let k = 0; k < 2; k++) b.getChannelData(k).forEach((v, i) => { peak = Math.max(peak, Math.abs(v)); i16[i * 2 + k] = Math.round(Math.max(-1, Math.min(1, v)) * 32767); });
  const u = new Uint8Array(i16.buffer); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
  return { n, sums, shots, reach, peak, pcm: btoa(s), size: [document.getElementById('view').width, document.getElementById('view').height], left: plan.slice(next).map(p => p[0]) };
};
const diffPng = async ([a, b]) => { const px = async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; }; const [p, q] = [await px(a), await px(b)]; if (p.length !== q.length) return { '違う画素': -1, '最大の差': 255 }; let n = 0, m = 0; for (let i = 0; i < p.length; i += 4) { const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])); if (d) n++; if (d > m) m = d; } return { '違う画素': n, '最大の差': m }; };

const hit = [], TYPE = { html: 'text/html', js: 'text/javascript', png: 'image/png' }, srv = http.createServer((q, r) => { const f = path.join(TMP, decodeURIComponent(q.url.split('?')[0])); hit.push(q.url); if (!f.startsWith(TMP) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': (TYPE[f.split('.').pop()] || 'application/octet-stream') + ';charset=utf-8' }); r.end(fs.readFileSync(f)); });
await new Promise(k => srv.listen(0, '127.0.0.1', k)); const HTTP = `http://127.0.0.1:${srv.address().port}/`, browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
/** 時計だけを止めて開く（目の動きなどの種が時刻から決まるため）。通信・エラーは全部記録する */
async function visit(url, { offline = false, freeze = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1194, height: 834 }, hasTouch: true, isMobile: true, offline }), page = await ctx.newPage(), errors = [], net = [];
  if (freeze) await page.addInitScript(() => { Date.now = () => 1.75e12; });
  page.on('pageerror', e => errors.push(String(e.stack || e))); page.on('console', m => ['error', 'warning'].includes(m.type()) && !/GPU stall due to ReadPixels/.test(m.text()) /* この検査が絵を写す時に出る通知。ゲームは画素を読まない */ && errors.push(m.type() + '：' + m.text())); page.on('websocket', w => net.push(w.url()));
  ctx.on('request', r => { if (!/^(data|blob):/.test(r.url())) net.push(r.url()); }); await page.goto(url); return { page, ctx, errors, net };
}
const PAGES = { '元': HTTP + 'src/index.html?hold&seed=5', '元をもう一度': HTTP + 'src/index.html?hold&seed=5', '配る形 http': HTTP + 'alone/index.html?hold&seed=5', '配る形 file': pathToFileURL(ALONE) + '?hold&seed=5', '元の種ちがい': HTTP + 'src/index.html?hold&seed=6' };
const run = {}, out = {}; let base, cmp;
try {
  cmp = await (await browser.newContext()).newPage();
  for (const [name, url] of Object.entries(PAGES)) {
    const file = url.startsWith('file:'), h0 = hit.length, v = await visit(url, { offline: file }), r = await v.page.evaluate(play, 9000); r.errors = v.errors; r.net = v.net; r.hits = hit.length - h0; await v.ctx.close(); run[name] = r;
    if (KEEP) { fs.mkdirSync(KEEP, { recursive: true }); r.shots.forEach((s, i) => fs.writeFileSync(path.join(KEEP, `${name.replace(/ /g, '')}-${i + 1}.png`), Buffer.from(s.png.split(',')[1], 'base64'))); }
    if (!base) { base = r; say(`${name}：${r.n}歩、場面 ${r.shots.map(s => s.name + '=' + s.n).join(' ')}`); ask(!r.left.length, '1周の終わりまで進む'); out[name] = { '進めた歩数（1歩は1/30秒）': r.n, '写した場面と歩数': Object.fromEntries(r.shots.map(s => [s.name, s.n])), '画面の画素': r.size, 'エラーと警告': r.errors, '読んだファイル数': r.net.length, '音の山': +r.peak.toFixed(4) }; ask(!r.errors.length, '元のエラー0件'); continue; }
    const first = base.sums.findIndex((s, i) => s !== r.sums[i]), same = first < 0 && r.sums.length === base.sums.length && r.n === base.n, pics = {}; let most = 0, big = 0;
    for (const [i, s] of base.shots.entries()) { const o = r.shots[i]; if (!o) { pics[s.name] = 'この場面まで進まなかった'; most = -1; continue; } const d = o.png === s.png ? { '違う画素': 0, '最大の差': 0 } : await cmp.evaluate(diffPng, [s.png, o.png]); pics[s.name] = { ...d, '状態が同じ': o.state === s.state && o.n === s.n }; most = Math.max(most, d['違う画素']); big = Math.max(big, d['最大の差']); }
    const A = Buffer.from(base.pcm, 'base64'), B = Buffer.from(r.pcm, 'base64'); let snd = 0; for (let i = 0; i < A.length; i += 2) snd = Math.max(snd, Math.abs(A.readInt16LE(i) - B.readInt16LE(i)));
    const extra = r.net.filter(u => u !== url), o = out[name] = { '状態が一致': same, '比べた点（30歩ごと）': r.sums.length, ...(first >= 0 && { '最初にずれた歩': (first + 1) * 30 }), '絵の違う画素（最大）': most, '絵の色の差（最大、255段）': big, '場面ごと': pics, '音の差（最大、32767段）': snd, 'エラーと警告': r.errors };
    if (name.startsWith('配る形')) {
      Object.assign(o, { '自分以外の読みこみ': extra, '配信役に届いた要求': r.hits, '回線': file ? '切って開いた' : '手もとの配信役だけ' });
      ask(same && Object.values(pics).every(p => p['状態が同じ']), name + '：状態が一致'); ask(most === 0, name + '：絵が一致'); ask(snd <= 1, name + '：音が一致'); ask(!extra.length && r.hits === (file ? 0 : 1), name + '：外への通信0件'); ask(!r.errors.length, name + '：エラー0件');
    } else if (name === '元をもう一度') ask(same && most === 0, '元どうしは一致する（比べ方の確かさ）'); else ask(!same && most > 0, '種を変えると差が出る（比べ方の確かさ）');
    say(`${name}：状態${same ? '一致' : 'ちがう'} 絵の違う画素 ${most}（最大の差 ${big}） 音の差 ${snd} エラー ${r.errors.length} ほかの読みこみ ${name.startsWith('元') ? '-' : extra.length}`);
  }
  // ふつうに開いて、指で触って音が始まるか（file:// で、回線を切って）
  const v = await visit(String(pathToFileURL(ALONE)), { offline: true, freeze: false }); await v.page.waitForTimeout(1500); await v.page.touchscreen.tap(600, 420);
  const heard = await v.page.waitForFunction(() => Start.ready && Start.ctx.currentTime > .05, null, { timeout: 15000 }).then(() => true, () => false), at = await v.page.evaluate(() => [Game.T, Game.R.stage]);
  out['ふつうに遊ぶ（file）'] = { '時間が進む': at[0] > 0, 'ひと触れで音が始まる': heard, 'エラーと警告': v.errors, '自分以外の読みこみ': v.net.filter(u => !u.startsWith(String(pathToFileURL(ALONE)))) }; ask(at[0] > 0 && heard, 'file：動いて音が始まる'); ask(!v.errors.length, 'file：ふつうに遊んでエラー0件'); await v.ctx.close(); say(`ふつうに遊ぶ：${JSON.stringify(out['ふつうに遊ぶ（file）'])}`);
} finally { await browser.close(); srv.close(); }
const code = dist.toString().replace(/data:image[^"']*/g, ''), hits = code.match(/https?:\/\/[^\s"'`)]+|\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon|\bimport\(|<link[^>]+href="(?!data:)[^"]*"|\ssrc="(?!data:)[^"]*"/g) || [], icons = (dist.toString().match(/<link[^>]*icon[^>]*href="data:image/g) || []).length;
ask(!hits.length, 'dist の中に外を指す文字がない'); let moved = false; try { moved = !Buffer.from(build().html).equals(dist); } catch (e) { moved = true; }
const res = { '測った時刻': new Date().toISOString(), '合否': bad.length ? '不合格' : '合格', '通らなかった事': bad, '確かめた後に元が書きかわった': moved, 'dist': { 'バイト': dist.length, gzip: zlib.gzipSync(dist, { level: 9 }).length, 'アイコン抜きの gzip': zlib.gzipSync(code, { level: 9 }).length, sha256: sha(dist), 'data: のアイコン': icons, '外を指す文字': hits }, '結果': out };
fs.writeFileSync(path.join(ROOT, 'results/dist.json'), JSON.stringify(res, null, 1) + '\n'); say(res['合否'] + (bad.length ? '：' + bad.join('／') : '') + (moved ? '　※確かめている間に元が書きかわった。もう一度 --build で流すこと' : '') + '　results/dist.json'); process.exitCode = bad.length ? 1 : 0;
