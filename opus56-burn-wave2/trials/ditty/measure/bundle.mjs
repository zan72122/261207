// 1枚の HTML にまとめる道具と、いろいろな開き方の確認
//   node measure/bundle.mjs              game/ongakukai.html を作り直す（元のファイルを直したら、これだけ）
//   node measure/bundle.mjs open 1 2     作り直して、開き方の 1番・2番… を確かめる（番号なしで全部。1つ10〜20秒）
//   node measure/bundle.mjs same         index.html 版と1枚版に同じ操作をして、Game.state() をくらべる（時計を手で進める）
//   node measure/bundle.mjs live         同じくらべっこを、本物の時計と音で行う
//   node measure/bundle.mjs tricky       </script> や特殊文字の入った見本をまとめて、値が変わらないか確かめる
// 結果は results/bundle.json に、確かめた分だけ上書きする。
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'; import { createServer } from 'http'; import { gzipSync } from 'zlib'; import { createHash } from 'crypto'; import { pathToFileURL } from 'url'; import vm from 'vm';
import { ROOT, save } from './lib.mjs';

const GAME = ROOT + 'game/', OUT = GAME + 'ongakukai.html', RESULT = ROOT + 'results/bundle.json', TMP = '/tmp/claude-0/s/476857719584/scratchpad/21/';
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', webp: 'image/webp', gif: 'image/gif', ico: 'image/x-icon' };
const ext = f => f.split('.').pop().toLowerCase(), sleep = ms => new Promise(ok => setTimeout(ok, ms));

// ---- まとめる ----
// 中に入れると HTML の読み取りを壊す並びは2つだけ：</script と <!-- 。文字列・正規表現・テンプレートの中では \x3c と < は同じ意味になる。
// 文字列の外（式の中）にあった時は書き換えると文法が壊れるので、下の文法の検査で止まる
const safe = js => js.replace(/<(?=\/script|!--)/gi, () => '\\x3c');
const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')) || []).slice(2).find(v => v !== undefined);
export function bundle(read) { // read(名前)→Buffer。どこから読むかは呼ぶ側が決める
  const text = f => read(f).toString('utf8').replace(/^\uFEFF/, ''), used = [], local = (u, why) => { if (/^(https?:)?\/\//i.test(u)) throw Error(`外のファイルを読んでいる（1枚にできない）：${why} ${u}`); return u.split(/[?#]/)[0]; };
  const dataUri = u => { const f = local(u, '絵'), t = MIME[ext(f)]; if (!t) throw Error('種類のわからないファイル：' + f); used.push(f); return `data:${t};base64,${read(f).toString('base64')}`; };
  let html = text('index.html');
  html = html.replace(/<link\b[^>]*>/gi, tag => { const u = attr(tag, 'href'); if (!u || /^data:/i.test(u)) return tag; if (/stylesheet/i.test(attr(tag, 'rel') || '')) { const f = local(u, 'CSS'); used.push(f); return `<style data-from="${f}">\n${text(f)}\n</style>`; } const d = dataUri(u); return tag.replace(u, () => d); });
  html = html.replace(/<img\b[^>]*>/gi, tag => { const u = attr(tag, 'src'); if (!u || /^data:/i.test(u)) return tag; const d = dataUri(u); return tag.replace(u, () => d); });
  html = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi, (all, a) => { // 差しこみは関数で返す（文字列だと $& などが化ける）
    const u = attr(all.slice(0, all.indexOf('>') + 1), 'src'); if (!u) return all; if (/\b(async|defer)\b|type\s*=\s*["']?module/i.test(a)) throw Error('async・defer・module は順番が変わるので、まとめられない：' + u);
    const f = local(u, 'script'), js = safe(text(f)); if (js.includes('\0')) throw Error('使えない文字（NUL）がある：' + f); new vm.Script(js, { filename: f }); used.push(f); return `<script data-from="${f}">\n${js.replace(/\n?$/, '\n')}</script>`; });
  // 残りがないか：外の実体を指す所が1つでもあれば止める（埋めこんだ script の中身は見ない）
  const rest = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1'), left = [...rest.matchAll(/\s(?:src|href|srcset|poster|action|data)\s*=\s*["']?(?!data:|#|["'\s])([^"'\s>]+)/gi), ...rest.matchAll(/url\(\s*["']?(?!data:|#)([^)"']+)/gi), ...rest.matchAll(/@import\s+([^;]+)/gi)].map(m => m[1]);
  if (left.length) throw Error('まとめ残し：' + left.join(' ')); const c = html.search(/<meta\s+charset/i); if (c < 0 || c > 900) throw Error('<meta charset> は先頭の1024バイト以内に要る（file:// で字が化ける）'); return { html, used };
}
// 元のファイルは、別の担当が書きかえている最中かもしれない。1回だけ読んで、その写しで作り・くらべる
function snapshot() { const m = new Map(), read = f => { if (!m.has(f)) m.set(f, readFileSync(GAME + f)); return m.get(f); }, b = bundle(read), h = createHash('sha256'); for (const [f, d] of m) h.update(f + '\0').update(d); return { files: m, ...b, hash: h.digest('hex').slice(0, 16) }; }

// ---- 配る（この機械の中だけ） ----
const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:";
const FRAMES = { same: '<iframe id="f" src="/a/b/c/ongakukai.html"></iframe>', sandbox: '<iframe id="f" sandbox="allow-scripts" src="/a/b/c/ongakukai.html"></iframe>', cross: '<iframe id="f" src="http://127.0.0.1:PORT/a/b/c/ongakukai.html"></iframe>' };
function host(snap, extra = {}) { return new Promise(ok => { const hits = [], s = createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), send = (b, t, h = {}) => { r.writeHead(200, { 'content-type': t, 'cache-control': 'no-store', ...h }); r.end(b); }; hits.push(u);
  if (extra[u]) return send(extra[u], MIME.html); if (u === '/a/b/c/' || u === '/a/b/c/ongakukai.html') return send(snap.html, MIME.html); if (u === '/csp/ongakukai.html') return send(snap.html, MIME.html, { 'content-security-policy': CSP });
  if (u.startsWith('/frame/')) return send(`<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#ddd}iframe{position:absolute;left:60px;top:40px;width:1100px;height:825px;border:0}</style>${FRAMES[u.slice(7)].replace('PORT', s.address().port)}`, MIME.html);
  const f = u.replace(/^\/game\//, ''); if (u.startsWith('/game/') && snap.files.has(f)) return send(snap.files.get(f), MIME[ext(f)] || 'application/octet-stream'); r.writeHead(404); r.end(); }).listen(0, () => ok({ url: 'http://localhost:' + s.address().port, hits, close: () => { s.closeAllConnections(); s.close(); } })); }); }

// ---- 開いて遊ぶ ----
// 自動再生の制限は本物と同じ（さわるまで音は出せない）。知らない宛先には、つながらないようにしておく
const ARGS = ['--autoplay-policy=document-user-activation-required', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost , EXCLUDE 127.0.0.1'];
async function visit(browser, url, { frame, size = [1366, 1024], init } = {}) {
  const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: true }), errors = [], requests = []; ctx.on('request', r => requests.push(r.url().slice(0, 120))); const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message + ' ' + ((e.stack || '').split('\n')[1] || '').trim())); page.on('console', m => m.type() === 'error' && errors.push(m.text().slice(0, 300))); page.on('websocket', w => requests.push('ws ' + w.url())); page.on('crash', () => errors.push('ページが落ちた'));
  await ctx.addInitScript(() => { globalThis.__csp = []; document.addEventListener('securitypolicyviolation', e => __csp.push(e.violatedDirective + ' ' + e.blockedURI)); }); if (init) await ctx.addInitScript(init);
  const t0 = Date.now(); await page.goto(url, { waitUntil: 'load', timeout: 40000 }); let f = page.mainFrame(), dx = 0, dy = 0; if (frame) { const el = await page.waitForSelector('#f'); f = await el.contentFrame(); const b = await el.boundingBox(); dx = b.x; dy = b.y; }
  const ev = (fn, a) => f.evaluate(fn, a), until = async (fn, a, ms = 20000) => { for (const end = Date.now() + ms; ;) { const v = await ev(fn, a).catch(e => { if (/Execution context|navigat/i.test(e.message)) return null; throw e; }); if (v) return v; if (Date.now() > end) return null; await sleep(60); } }; // waitForFunction は CSP で止まるので使わない
  const cdp = await ctx.newCDPSession(page), touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p }), at = async (x, y) => { const [a, b] = await ev(([x, y]) => __game.toClient(x, y), [x, y]); return { x: a + dx, y: b + dy, id: 0 }; };
  return { page, ctx, f, ev, until, errors, requests, t0, async tap(x, y, ms = 60) { const p = await at(x, y); await touch('touchStart', [p]); await sleep(ms); await touch('touchEnd', []); }, async drag(x1, y1, x2, y2) { const p = await at(x1, y1), q = await at(x2, y2); await touch('touchStart', [p]); for (let i = 1; i <= 10; i++) { await sleep(30); await touch('touchMove', [{ x: p.x + (q.x - p.x) * i / 10, y: p.y + (q.y - p.y) * i / 10, id: 0 }]); } await touch('touchEnd', []); } };
}
// 始まりの画面 → 最初のタップで音 → 動物が1匹加わる
async function walk(v, { before, shot } = {}) {
  const o = {}, intro = await v.until(() => globalThis.__game && __game.Game.G.bg && __game.Game.G.t > .3 && (() => { const c = document.createElement('canvas'); c.width = c.height = 24; const g = c.getContext('2d'); __game.draw(); g.drawImage(document.getElementById('c'), 0, 0, 24, 24); const d = g.getImageData(0, 0, 24, 24).data, s = new Set(); for (let i = 0; i < d.length; i += 4) s.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); return { stage: __game.state().stage, audioBefore: Music.ctx ? Music.ctx.state : 'なし', colors: s.size, origin: self.origin, storage: (() => { try { return localStorage.length >= 0 ? '使える' : ''; } catch (e) { return '例外 ' + e.name; } })() }; })(), null, 30000);
  o.intro = !!intro && intro.stage === 'intro' && intro.colors > 20 && intro.audioBefore === 'なし'; Object.assign(o, intro); o.introMs = Date.now() - v.t0; if (!intro) return o; if (before) await before();
  await v.tap(0, 730); const on = await v.until(() => Music.ctx && Music.ctx.state === 'running' && Music.started && Music.stats.starts > 0 && (globalThis.__an || (__an = Music.ctx.createAnalyser(), Music.desk.sum.connect(__an), __an)) && 1, null, 8000);
  o.audioAfter = await v.ev(() => Music.ctx ? Music.ctx.state : 'なし'); o.peak = 0; if (on) for (let i = 0; i < 30 && o.peak < .02; i++) { o.peak = Math.max(o.peak, await v.ev(() => { const a = new Float32Array(2048); __an.getFloatTimeDomainData(a); return +Math.max(...a.map(Math.abs)).toFixed(3); })); await sleep(60); }
  const c0 = await v.ev(() => [Music.clock(), Music.tickAt, Music.beat()]); o.sound = !!on && o.peak > .001 && (await v.ev(() => __game.state().stage)) === 'play';
  for (const end = Date.now() + 32000; Date.now() < end;) { const s = await v.ev(() => __game.state()); if (s.here.length > 1 && !s.animals.some(a => a.hop)) { o.joined = s.here[1]; break; } const p = s.peek[0]; if (p) await v.tap(p.x, p.y); else if (s.here.length === 1) await v.tap(0, 730); await sleep(480); }
  const c1 = await v.ev(() => [Music.clock(), 0, Music.beat()]); o.clockMoves = c1[0] > c0[0] && c1[2] > c0[2]; o.musicHas = o.joined ? await v.ev(id => Music.here.has(id), o.joined) : false; o.csp = await v.ev(() => __csp); o.online = await v.ev(() => navigator.onLine); if (shot) await v.page.screenshot({ path: shot }); return o;
}
const WAYS = {
  1: { name: '① file:// で直接', url: () => pathToFileURL(OUT).href, note: 'ファイルをダブルクリックで開くのと同じ' },
  '1b': { name: '① file://（日本語・空白・かっこの名前）', url: snap => { const f = TMP + 'もりの おんがくかい (1).html'; writeFileSync(f, snap.html); return pathToFileURL(f).href; }, note: '保存し直して名前が変わっても開ける' },
  2: { name: '② 下の階層の URL（/a/b/c/ongakukai.html）', url: (s, h) => h.url + '/a/b/c/ongakukai.html', note: '置き場所の深さによらない' },
  '2b': { name: '② 下の階層の URL（/a/b/c/ だけ）', url: (s, h) => h.url + '/a/b/c/', note: 'ファイル名なしで開いた時' },
  3: { name: '③ iframe（sandbox="allow-scripts"・別オリジン扱い）', url: (s, h) => h.url + '/frame/sandbox', frame: 1, note: 'オリジンが null になり localStorage などが使えない状態' },
  '3b': { name: '③ iframe（同じオリジン）', url: (s, h) => h.url + '/frame/same', frame: 1, note: '普通の埋めこみ' },
  '3c': { name: '③ iframe（ちがうオリジン・sandbox なし）', url: (s, h) => h.url + '/frame/cross', frame: 1, note: '別のサイトのページに埋めこまれた時' },
  4: { name: '④ 読み込み後に回線を切る', url: (s, h) => h.url + '/a/b/c/ongakukai.html', cut: 1, note: '始まりの画面が出たあとで、回線も配信も止めて遊ぶ' },
  5: { name: '⑤ 厳しい Content-Security-Policy', url: (s, h) => h.url + '/csp/ongakukai.html', note: CSP },
};
async function openAll(R, snap, keys) {
  const { chromium } = await import('./browser.mjs'), browser = await chromium.launch({ args: ARGS });
  try { for (const k of keys) { const W = WAYS[k]; if (!W) throw Error('番号がちがう：' + k); const h = await host(snap), v = await visit(browser, W.url(snap, h), W), t = Date.now(); let o; try { o = await walk(v, { before: W.cut && (async () => { h.close(); await v.ctx.setOffline(true); }), shot: TMP + 'way' + k + '.png' }); } catch (e) { o = { broke: e.message.slice(0, 300) }; }
    const pages = W.frame ? 2 : 1, others = v.requests.slice(pages); o.pass = !!(o.intro && o.sound && o.joined && o.musicHas && o.clockMoves && !v.errors.length && !others.length && !(o.csp || []).length && (!W.cut || o.online === false) && (k !== '3' || (o.origin === 'null' && /^例外/.test(o.storage))));
    R.open[k] = { name: W.name, pass: o.pass, note: W.note, errors: v.errors, extraRequests: others, ...o, seconds: +((Date.now() - t) / 1000).toFixed(1), source: snap.hash }; console.log(o.pass ? '合' : '否', W.name, JSON.stringify(R.open[k])); await v.ctx.close(); if (!W.cut) h.close(); put(R); } } finally { await browser.close(); }
}

// ---- 同じ操作をくらべる ----
// 時計・画面の更新・音の時計を手で進める包み。これで実行のたびのゆらぎが消えるので、ちがいが出たら、まとめ方のせいだとわかる
function virtual() {
  const V = globalThis.__v = { now: 0, q: [] }; performance.now = () => V.now; globalThis.requestAnimationFrame = f => V.q.push(f); globalThis.setInterval = () => 0; let s = 12345; Math.random = () => (s = Math.imul(s, 48271) + 11 >>> 0) / 4294967296;
  const A = AudioContext; globalThis.AudioContext = class extends A { get currentTime() { return V.now / 1000; } get state() { return 'running'; } get outputLatency() { return 0; } resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); } };
  V.run = async (from, to) => { // 1コマ=50ミリ秒。操作は番号だけで決まる
    const cv = document.getElementById('c'), G = __game.Game, send = (type, x, y, id = 1) => { const [a, b] = __game.toClient(x, y); cv.dispatchEvent(new PointerEvent(type, { clientX: a, clientY: b, pointerId: id, bubbles: true, cancelable: true })); }, tap = (x, y) => { send('pointerdown', x, y); send('pointerup', x, y); }, out = [];
    for (let n = from; n < to; n++) { V.now += 50; if (n % 5) { Music.tick(); __game.step(.05); } else { const q = V.q; V.q = []; for (const f of q) f(V.now); } /* 絵をかくのは5コマに1回 */ await null; await null;
      if (n === 10) tap(0, 730); if (n > 20 && n % 9 === 0) { const s = __game.state(), k = n / 9; if (s.peek.length && k % 3 === 0) tap(s.peek[0].x, s.peek[0].y); else if (k % 11 === 5) { const a = s.animals[k % s.animals.length]; send('pointerdown', a.x, a.y - 60); for (let i = 1; i <= 6; i++) send('pointermove', a.x + (k % 2 ? 30 : -30) * i, a.y - 60 + 6 * i); send('pointerup', a.x, a.y); } else if (k % 7 === 3) { send('pointerdown', -500, 900); for (let i = 1; i <= 12; i++) send('pointermove', -500 + i * 80, 900 - i * 12); send('pointerup', 460, 760); } else if (k % 13 === 6) tap(300, 120); else { const a = s.animals[k % s.animals.length]; tap(a.x, a.y - 70); } await null; }
      if (n % 20 === 19) out.push(JSON.stringify({ state: __game.state(), flowers: Flora.flowers.map(f => [f.x, f.y, f.color]), lamps: [...FX.lit], power: [...FX.power] })); } // state() は花や実の「数」しか持たないので、場所と色も足す
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return { out, picture: (h >>> 0).toString(16), audio: Music.stats.starts}; };
}
const paths = (a, b, at = '', out = []) => { if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) paths(a[k], b[k], at + (at && '.') + k, out); } else if (a !== b) out.push([at, a, b]); return out; };
async function same(R, snap) {
  const { chromium } = await import('./browser.mjs'), browser = await chromium.launch({ args: ARGS }), h = await host(snap), url = { index: h.url + '/game/index.html', one: h.url + '/a/b/c/ongakukai.html' }, got = {}, N = 2400, T0 = Date.now(); // 2分ぶん。機械が混んでいる時は、40秒たった所までにする（1分以内に終えるため）
  try { await Promise.all(['index', 'one'].map(async k => { const v = await visit(browser, url[k], { size: [480, 360], init: virtual }), r = { out: [], pics: [], audio: [] }; for (let n = 0; n < N && (n < 400 || Date.now() - T0 < 40000); n += 200) { const x = await v.ev(([a, b]) => __v.run(a, b), [n, n + 200]); r.out.push(...x.out); r.pics.push(x.picture); r.audio.push(x.audio); } r.errors = v.errors; got[k] = r; await v.ctx.close(); })); } finally { await browser.close(); h.close(); }
  const a = got.index, b = got.one, len = Math.min(a.out.length, b.out.length); for (const x of [a, b]) { x.out.length = len; x.pics.length = x.audio.length = len / 10; } const bad = a.out.findIndex((s, i) => s !== b.out[i]), last = JSON.parse(a.out.at(-1)).state;
  R.same = { name: '同じ操作で Game.state() が一致するか（時計・画面の更新・音の時計を手で進める）', pass: bad < 0 && len >= 20 && a.pics.join() === b.pics.join() && a.audio.join() === b.audio.join() && !a.errors.length && !b.errors.length, note: `ゲームの中の${len}秒を50ミリ秒ずつ進め、1秒ごとの Game.state() の全部の値と、花の場所・灯った実の色、10秒ごとの画面の全部の画素、鳴らした音の数をくらべた`, states: a.out.length, firstDifferent: bad < 0 ? null : { second: bad + 1, fields: paths(JSON.parse(a.out[bad]), JSON.parse(b.out[bad])).slice(0, 12) }, pictures: [a.pics, b.pics], voices: [a.audio.at(-1), b.audio.at(-1)], errors: [...a.errors, ...b.errors], reached: { t: last.t, scene: last.scene, here: last.here, lit: last.lit, flowers: last.flowers, chains: last.log.chains, taps: last.log.taps, drags: last.log.drags }, source: snap.hash }; console.log(JSON.stringify(R.same)); put(R);
}
async function live(R, snap) { // 本物の時計と音。index 版どうしでもどれだけちがうかを、ものさしにする
  const { chromium } = await import('./browser.mjs'), browser = await chromium.launch({ args: ARGS }), h = await host(snap), got = [];
  try { for (const u of ['/game/index.html', '/game/index.html', '/a/b/c/ongakukai.html']) { const v = await visit(browser, h.url + u, { size: [683, 512] }); await v.until(() => globalThis.__game && __game.Game.G.t > .5); await v.tap(0, 730); await v.until(() => Music.started); const t0 = Date.now(), wait = async s => { while (Date.now() - t0 < s * 1000) await sleep(10); }; for (let i = 1; i <= 12; i++) { await wait(i * .6); await v.tap(0, 730); } await wait(8.4); got.push(await v.ev(() => __game.state())); got.at(-1).errors = v.errors; await v.ctx.close(); } } finally { await browser.close(); h.close(); }
  const d = (a, b) => paths(a, b).map(([k, x, y]) => `${k}: ${JSON.stringify(x)} → ${JSON.stringify(y)}`), key = s => JSON.stringify([s.stage, s.scene, s.concert, s.need, s.here, s.log.taps, s.log.drags]);
  R.live = { name: '本物の時計と音で、同じ間隔のタップを12回', pass: key(got[0]) === key(got[2]) && !got.some(g => g.errors.length), note: '場面・加わった動物・数えたタップが同じなら合。残りの差は下の理由による', indexVsIndex: d(got[0], got[1]), indexVsOne: d(got[0], got[2]), why: ['遊びと曲の乱数は種が固定（game.js の R は rng(20261230)、曲は seed() で決まる）なので、同じコマ割りなら必ず同じになる（上の same で確かめた）', '本物の時計では、1コマの長さ dt と音の時計が機械の混みぐあいで毎回変わる。そのため t や log の時刻がずれる。R はまばたきや声の高さでも同じ列から引くので、長く遊ぶと光の着く実や花の数もずれうる。どれも index.html 版どうしでも起きる', '種が固定でない乱数（Math.random）を使うファイル：' + ([...snap.files].filter(([f, d]) => /Math\.random/.test(d.toString())).map(([f]) => f).join('、') || 'なし') + '。sky.js の分は流れ星と火の粉の見た目だけで、Game.state() には入らない'], source: snap.hash }; console.log(JSON.stringify(R.live, null, 1)); put(R);
}

// ---- 壊れやすい文字の見本 ----
async function tricky(R) {
  const js = { 'js/a.js': '\uFEFF' + String.raw`'use strict';
// </script> と <!-- <script> は、注釈の中にあってもよい
globalThis.T = { a: '</script><b>x</b>', b: "</SCRIPT >", c: ${'`'}<!--<script>${'$'}{1 + 1}</script>-->${'`'}, d: /<\/script>|<!--/u.test('<!--'), e: "$& $1 $${'`'} $' $$", f: 'もり🌳\u2028 end', g: '\\x3c \\', h: ']]>', i: 1 < 2 };`, 'js/b.js': 'const later = "\u2028\u2029\u00a0é"; T.j = later; T.k = document.currentScript ? document.scripts.length : 0; // 終わりの改行なし </script>' };
  const index = '<!doctype html><html><head><meta charset="utf-8"><title>x</title></head><body><script src="js/a.js"></script>\n<script src=\'js/b.js\'></script><p id="end">$&</p></body></html>', files = new Map([['index.html', Buffer.from(index)], ...Object.entries(js).map(([k, v]) => [k, Buffer.from(v)])]), one = bundle(f => files.get(f)).html, { chromium } = await import('./browser.mjs'), browser = await chromium.launch({ args: ARGS }), h = await host({ files, html: one }), got = [];
  try { for (const u of ['/game/index.html', '/a/b/c/ongakukai.html']) { const v = await visit(browser, h.url + u); got.push(await v.ev(() => JSON.stringify({ ...T, scripts: document.scripts.length, body: document.body.children.length, end: document.getElementById('end').textContent })) + v.errors.join()); await v.ctx.close(); } } finally { await browser.close(); h.close(); }
  const stops = [['外のファイル', { 'index.html': '<meta charset="utf-8"><script src="https://example.com/x.js"></script>' }], ['書きかけの JS', { 'index.html': '<meta charset="utf-8"><script src="x.js"></script>', 'x.js': 'const a = {' }], ['まとめ残しの絵', { 'index.html': '<meta charset="utf-8"><style>a{background:url(x.png)}</style>' }]].map(([n, m]) => { try { bundle(f => Buffer.from(m[f])); return [n, false]; } catch { return [n, true]; } });
  R.tricky = { name: '</script>・<!--・$&・全角・絵文字・BOM・行区切り文字の見本', pass: got[0] === got[1] && stops.every(s => s[1]), note: '別々のファイル版と1枚版で、値が全部同じ。まとめられない時は、書き出さずに止まる', value: got[1], stops: Object.fromEntries(stops) }; console.log(JSON.stringify(R.tricky)); put(R);
}

// ---- 実行 ----
const put = R => { const all = [...Object.values(R.open), R.same, R.live, R.tricky].filter(Boolean); R.passed = `${all.filter(x => x.pass).length}/${all.length}`; save('bundle.json', R); };
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [cmd, ...keys] = process.argv.slice(2), snap = snapshot(); if (cmd !== 'tricky') writeFileSync(OUT, snap.html); mkdirSync(TMP, { recursive: true });
  const bytes = Buffer.byteLength(snap.html), icon = [...snap.html.matchAll(/data:image[^"]+/g)].reduce((n, m) => n + m[0].length, 0), old = existsSync(RESULT) ? JSON.parse(readFileSync(RESULT, 'utf8')) : {};
  const R = { about: '全部を1枚にまとめた game/ongakukai.html の大きさと、いろいろな開き方の合否', at: new Date().toISOString(), passed: '', file: { path: 'game/ongakukai.html', bytes, gzip: gzipSync(snap.html, { level: 9 }).length, iconBytes: icon, scripts: snap.used.filter(f => ext(f) === 'js').length, source: snap.hash, note: '最小化なし。アイコンは index.html に2か所あるので2回入る。source は元のファイルの指紋で、確かめた時の版がわかる' }, open: old.open || {}, same: old.same, live: old.live, tricky: old.tricky, notChecked: ['iPad の実機と Safari（ここで使ったのは Chromium だけ）', 'iPad の「ファイル」アプリやメールの添付から開いた時の動き', 'ホーム画面に置いた時のアイコン（data URI が使われるか）', '耳で聴いた確認'] };
  console.log(`書き出し ${bytes} バイト（gzip ${R.file.gzip}、うちアイコン ${icon}）${snap.hash}`); put(R);
  if (cmd === 'open') await openAll(R, snap, keys.length ? keys : Object.keys(WAYS)); if (cmd === 'same') await same(R, snap); if (cmd === 'live') await live(R, snap); if (cmd === 'tricky') await tricky(R);
}
