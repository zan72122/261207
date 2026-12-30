// 意味マップの道具
//   node tools/semantics.mjs            … dist/index.html を開き、段階0〜2の物の一覧を semantics.json に書き、SEMANTIC_MAP.md の件数表を更新する
//   node tools/semantics.mjs --check    … 保存済み・今の一覧・描画の木の3者を突き合わせ、置き方も調べる。違えば終了コード1
//   node tools/semantics.mjs --types    … ゲームを開かず、src の中の型らしい名前を拾い、SEMANTIC_MAP.md に説明が無い物を並べる（早めの確認用）
//   共通の指定：--fake（仮のゲームで試す） --query bug=count --file dist/index.html --size 1366x1024
import { createRequire } from 'node:module'; import Module from 'node:module';
import { execSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
if (!process.env.NODE_PATH) { process.env.NODE_PATH = execSync('npm root -g').toString().trim(); Module._initPaths(); }
process.setMaxListeners(0);
const { slot, ARGS, bundle, page: wrap } = await import('./shot.mjs');
const { chromium } = createRequire(import.meta.url)('playwright');
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const args = (a = process.argv.slice(2)) => { const o = { _: [] }; for (let i = 0; i < a.length; i++) { if (!a[i].startsWith('--')) { o._.push(a[i]); continue; } const k = a[i].slice(2); o[k] = a[i + 1] === undefined || a[i + 1].startsWith('--') ? true : a[++i]; } return o; };
export const isMain = (meta) => process.argv[1] && meta.url === `file://${path.resolve(process.argv[1])}`;
const MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', png: 'image/png', jpg: 'image/jpeg', css: 'text/css', svg: 'image/svg+xml' };

// ゲームを開く。外への通信はすべて止めて記録する。自動の時間は止めておく（時間は step だけで進む）
export async function openGame(o = {}) {
  const [w, h] = String(o.size || '1366x1024').split('x').map(Number), file = path.resolve(ROOT, o.file || 'dist/index.html');
  if (!o.fake && !fs.existsSync(file)) throw new Error(`${file} がありません（先に npm run build。道具だけ試すなら --fake）`);
  const html = o.fake ? wrap(await bundle(path.join(ROOT, 'src/dev/fake_game.js'))) : fs.readFileSync(file, 'utf8');
  const free = await slot(+(o.slots || 1), o.lock || 'logic');
  const browser = await chromium.launch({ args: [...ARGS, '--autoplay-policy=no-user-gesture-required'] });
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +(o.dpr || 1), hasTouch: true }), page = await context.newPage();
  const log = { errors: [], external: [], warnings: [] };
  page.on('console', (m) => { const t = m.text(); if (/GPU stall|swiftshader|AudioContext/i.test(t)) return; if (m.type() === 'error') log.errors.push(t.slice(0, 600)); else if (m.type() === 'warning') log.warnings.push(t.slice(0, 300)); });
  page.on('pageerror', (e) => log.errors.push(String(e.stack || e).slice(0, 900)));
  await context.route('**/*', (r) => {
    const u = new URL(r.request().url());
    if (u.protocol === 'blob:' || u.protocol === 'data:') return r.continue();
    if (u.host !== 'dev.local') { log.external.push(u.href); return r.abort(); }
    if (u.pathname === '/') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
    const f = path.join(path.dirname(file), decodeURIComponent(u.pathname));
    if (u.pathname === '/favicon.ico') return r.fulfill({ status: 204, body: '' });
    return !o.fake && f.startsWith(path.dirname(file)) && fs.existsSync(f) ? r.fulfill({ contentType: MIME[f.split('.').pop()] || 'application/octet-stream', body: fs.readFileSync(f) }) : (log.errors.push('読めないファイル: ' + u.pathname), r.fulfill({ status: 404, body: '' }));
  });
  // 自動の描画をおさえる：hold 中の requestAnimationFrame は 0.4 秒に1回だけ通す（CPU で描くこの箱では、放っておくと描画だけで詰まる）
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window), caf = window.cancelAnimationFrame.bind(window), T = new Map(); let hold = false, id = 1e7;
    window.requestAnimationFrame = (f) => { if (!hold) return raf(f); const i = ++id; T.set(i, setTimeout(() => { T.delete(i); f(performance.now()); }, 400)); return i; };
    window.cancelAnimationFrame = (i) => { if (T.has(i)) { clearTimeout(T.get(i)); T.delete(i); } else caf(i); };
    window.__hold = (b) => { hold = b; };
  });
  const t0 = Date.now(); const dpr = o.draw || 0.3; // 絵の細かさ。撮影のとき以外は粗くてよい
  await page.goto(`http://dev.local/?pause=1&dpr=${dpr}` + (o.query ? '&' + o.query : ''));
  const close = async () => { await browser.close().catch(() => {}); free(); };
  try {
    await page.waitForFunction(() => window.__game && window.__game.ready === true, null, { timeout: +(o.wait || 180) * 1000, polling: 200 });
  } catch (e) { await close(); throw new Error('__game.ready が true にならない。 ' + (log.errors[0] || e.message)); }
  await page.evaluate(async () => { window.__hold(true); await window.__game.pause(true); });
  // 段階を開いて、切りかわるのを待つ。裏方スレッドや読みこみのために、実時間も少しずつ渡す
  const goStage = (n) => page.evaluate(async (n) => {
    const g = window.__game; await g.goStage(n); const t = performance.now();
    while (g.state().stage !== n || g.ready === false) { if (performance.now() - t > 90000) throw new Error(`goStage(${n}) のあと stage が ${g.state().stage} のまま`); g.step(1 / 60, 6); await new Promise((r) => setTimeout(r, 5)); }
    g.step(1 / 60, 1);
  }, n);
  return { page, browser, log, close, goStage, size: [w, h], loadMs: Date.now() - t0 };
}

// 窓口がそろっているか。足りない物の名前を返す
export const checkApi = (page) => page.evaluate(async () => {
  const g = window.__game, bad = [], num = (v) => typeof v === 'number' && Number.isFinite(v);
  for (const k of ['state', 'tap', 'drag', 'tapRock', 'tapGem', 'tapGate', 'goStage', 'step', 'render', 'pause', 'project', 'semantics', 'sceneCount']) if (typeof g[k] !== 'function') bad.push(`__game.${k}() が無い`);
  const s = g.state(), need = { stage: num, loop: num, t: num, rocks: Array.isArray, birds: num, gateOpen: (v) => typeof v === 'boolean', bodies: num, errors: Array.isArray };
  for (const k in need) if (!need[k](s[k])) bad.push(`state().${k} の形が違う: ${JSON.stringify(s[k])}`);
  for (const [a, l] of [['tiles', ['placed', 'total']], ['gems', ['set', 'total', 'loose', 'inFlight']], ['chain', ['best', 'now']], ['camera', ['x', 'y', 'z', 'yaw', 'pitch']]]) for (const k of l) if (!num(s[a]?.[k])) bad.push(`state().${a}.${k} が数でない: ${s[a]?.[k]}`);
  for (const r of s.rocks || []) for (const k of ['x', 'y', 'z', 'r', 'hp']) if (!num(r[k])) { bad.push(`state().rocks[].${k} が数でない: ${r[k]}`); break; }
  for (const r of s.rocks || []) if (!['intact', 'cracked', 'open'].includes(r.state)) { bad.push(`state().rocks[].state が決まり以外: ${r.state}`); break; }
  const p = g.project(0, 0, 0); if (!Array.isArray(p) || p.length < 3) bad.push('project() が [px,py,visible] を返さない');
  const t = g.state().t; await new Promise((r) => setTimeout(r, 900)); if (Math.abs(g.state().t - t) > 1e-6) bad.push('pause(true) のあとも state().t が進む');
  return [...new Set(bad)];
});

// 今の段階の一覧（数字は小数3けた）と、別の経路で数えた個数
export const collect = (page) => page.evaluate(() => {
  const g = window.__game, f = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v * 1e3) / 1e3 : v === undefined ? null : String(v));
  const items = g.semantics().map((i) => ({ id: i.id, type: i.type, position: (i.position || []).map(f), bounds: (i.bounds || []).map((b) => (b || []).map(f)), movable: i.movable, interact: i.interact, collision: i.collision, ...(i.space ? { space: i.space } : {}) }));
  const s = g.state(), sc = {}; for (const [k, v] of Object.entries(g.sceneCount())) if (v) sc[k] = v;
  return { items, scene: sc, state: s, path: s.path || null };
});
export const countTypes = (items) => { const n = {}; for (const i of items) n[i.type] = (n[i.type] || 0) + 1; return Object.fromEntries(Object.entries(n).sort(([a], [b]) => (a < b ? -1 : 1))); };
export function diffTypes(named) { // { 名前: {型:個数} } → 違う型だけの行
  const keys = Object.keys(named), types = [...new Set(keys.flatMap((k) => Object.keys(named[k])))].sort();
  return types.filter((t) => new Set(keys.map((k) => named[k][t] || 0)).size > 1).map((t) => `${t}: ` + keys.map((k) => `${k}=${named[k][t] || 0}`).join(' / '));
}

// SEMANTIC_MAP.md の表から、説明のある型を読む（1列目が `型`、4列そろって空でないこと）
const MAP = path.join(ROOT, 'SEMANTIC_MAP.md');
export function describedTypes() {
  const m = new Map(); if (!fs.existsSync(MAP)) return m;
  const body = fs.readFileSync(MAP, 'utf8').replace(/<!-- (\w+):BEGIN[\s\S]*?\1:END -->/g, '');
  for (const l of body.split('\n')) { const c = l.split('|').map((s) => s.trim()); const t = c[1]?.match(/^`([^`]+)`$/); if (t) m.set(t[1], c.slice(2, -1).length >= 4 && c.slice(2, -1).every((s) => s && s !== '説明なし')); }
  return m;
}
const NAMES = ['ひだまりの谷', 'みずべの谷', 'ひかりのほらあな'];
const putBlock = (md, key, text) => { const re = new RegExp(`(<!-- ${key}:BEGIN[^>]*-->)[\\s\\S]*?(<!-- ${key}:END -->)`); if (!re.test(md)) throw new Error(`SEMANTIC_MAP.md に ${key} の印が無い`); return md.replace(re, (_, a, b) => `${a}\n${text}\n${b}`); };
function writeMap(data, src) {
  let md = fs.readFileSync(MAP, 'utf8'); const known = describedTypes(), types = Object.keys(data.types).sort();
  const cell = (n) => n || '–';
  const rows = types.map((t) => `| \`${t}\` | ${data.stages.map((s) => cell(s.types[t])).join(' | ')} | ${data.stages.map((s) => cell(s.played[t])).join(' | ')} |${known.get(t) ? '' : ' ← 説明なし'}`);
  const playOnly = [...new Set(data.stages.flatMap((s) => Object.keys(s.played)))].filter((t) => !data.types[t]).sort().map((t) => `| \`${t}\` | – | – | – | ${data.stages.map((s) => cell(s.played[t])).join(' | ')} |${known.get(t) ? '' : ' ← 説明なし'}`);
  const sum = `| **合計** | ${data.stages.map((s) => `**${s.count}**`).join(' | ')} | ${data.stages.map((s) => Object.values(s.played).reduce((a, b) => a + b, 0)).join(' | ')} |`;
  md = putBlock(md, 'COUNTS', `書きこみ元：${src}\n\n| 型 | 1 入口 | 2 入口 | 3 入口 | 1 遊び中 | 2 遊び中 | 3 遊び中 |\n|---|---:|---:|---:|---:|---:|---:|\n${[...rows, ...playOnly, sum].join('\n')}\n\n「入口」は段階が始まった直後（\`semantics.json\` と同じ）。「遊び中」は近くの岩を3つひらいて0.4秒後の一瞬（かけらと宝石がまだ外にある）。`);
  const all = new Set([...types, ...data.stages.flatMap((s) => Object.keys(s.played))]), un = [...all].filter((t) => !known.get(t)).sort(), rest = [...known.keys()].filter((t) => !all.has(t)).sort();
  md = putBlock(md, 'UNKNOWN', `- 説明なしの型（1つでもあれば検査は不合格）：${un.map((t) => `\`${t}\``).join('、') || 'なし'}\n- 表にあるが、上の数え方では出てこなかった型：${rest.map((t) => `\`${t}\``).join('、') || 'なし'}`);
  fs.writeFileSync(MAP, md); return un;
}

// 近い岩を3つひらいて、とちゅうの物（かけら・宝石・玉）が一覧と描画の木で合うかを見るための場面をつくる
const playALittle = (page) => page.evaluate(async () => {
  const g = window.__game, run = async (n) => { for (let i = 0; i < n; i += 6) { g.step(1 / 60, 6); await new Promise((r) => setTimeout(r, 0)); } };
  for (let k = 0; k < 3; k++) { const s = g.state(), c = s.camera, q = s.rocks.filter((r) => r.state !== 'open' && r.size !== 'G').sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0]; if (!q) break; for (let i = 0; i < 6; i++) { g.tapRock(q.id); await run(24); const e = g.state().rocks.find((r) => r.id === q.id); if (!e || e.state === 'open') break; } }
  await run(24);
});

// 置き方の検査
async function inspect(page, c, label) {
  const bad = [], warn = [], ids = new Set(), fin = (a) => Array.isArray(a) && a.length === 3 && a.every((v) => typeof v === 'number');
  for (const i of c.items) {
    if (!i.id || ids.has(i.id)) bad.push(`${label} id が重複か空: ${i.id}`); ids.add(i.id);
    if (!i.type) bad.push(`${label} 型が空: ${i.id}`);
    if (!fin(i.position) || i.bounds.length !== 2 || !i.bounds.every(fin)) { bad.push(`${label} 数でない座標: ${i.id} ${JSON.stringify([i.position, i.bounds])}`); continue; }
    if (i.bounds[0].some((v, k) => v > i.bounds[1][k])) bad.push(`${label} bounds が逆: ${i.id}`);
    if (typeof i.movable !== 'boolean' || typeof i.interact !== 'string' || !['none', 'solid', 'ground'].includes(i.collision)) bad.push(`${label} movable/interact/collision の形が違う: ${i.id} ${i.movable}/${i.interact}/${i.collision}`);
  }
  // 岩が道の上に無いか。道の形は state().path = {points,width} があればそれ、無ければ敷石の位置から
  const rocks = c.state.rocks.filter((r) => r.state !== 'open'), tiles = c.items.filter((i) => /tile|paving|mosaic/.test(i.type) && fin(i.position));
  const near = (x, z) => {
    if (c.path?.points) { let d = 1e9; const p = c.path.points; for (let k = 1; k < p.length; k++) { const [ax, az] = p[k - 1], [bx, bz] = p[k], l = (bx - ax) ** 2 + (bz - az) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l)); d = Math.min(d, Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az))); } return d - (c.path.width || 1.15) / 2; }
    let d = 1e9; for (const t of tiles) { const dx = Math.max(t.bounds[0][0] - x, 0, x - t.bounds[1][0]), dz = Math.max(t.bounds[0][2] - z, 0, z - t.bounds[1][2]); d = Math.min(d, Math.hypot(dx, dz)); } return d;
  };
  if (!c.path?.points && tiles.length < 8) bad.push(`${label} 道の形が分からず「岩が道の上に無いか」を調べられない（敷石を1枚ずつ tile の型で返すか、state().path={points,width} を足してください）`);
  else for (const r of rocks) { if (r.size === 'B') continue; const d = near(r.x, r.z); if (d < r.r * 0.75) bad.push(`${label} 岩が道の上: id=${r.id} size=${r.size} (${r.x.toFixed(2)}, ${r.z.toFixed(2)}) 道の端まで ${d.toFixed(2)}m、半径 ${r.r}`); }
  if (c.path?.points || tiles.length >= 8) for (const i of c.items) if (i.collision === 'solid' && fin(i.position) && !/rock|geode|ball|shard|gem|gate|door|window|wall|ground|floor|cliff/.test(i.type)) { const w = Math.min(i.bounds[1][0] - i.bounds[0][0], i.bounds[1][2] - i.bounds[0][2]) / 2, d = near(i.position[0], i.position[2]); if (w < 2 && d < w * 0.6) warn.push(`${label} 当たる物が道にかかっている: ${i.id}（道の端まで ${d.toFixed(2)}m、半径 ${w.toFixed(2)}）`); }
  for (const r of rocks) if (Math.hypot(r.x, r.z) > 11.5) bad.push(`${label} 岩が遊び場の外: id=${r.id} (${r.x.toFixed(2)}, ${r.z.toFixed(2)})`);
  // 触れる大きさ：入口から見て直径44px以上、または遊び場の中から近づいて（2mまで）44px以上
  const taps = c.items.filter((i) => i.interact === 'tap' && fin(i.position));
  const px = await page.evaluate(({ taps, cam, H }) => taps.map((i) => {
    const [a, b] = i.bounds, m = a.map((v, k) => (v + b[k]) / 2); if (i.space === 'screen') return { id: i.id, type: i.type, vis: true, now: Math.min(b[0] - a[0], b[1] - a[1]), near: 0 }; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, vis = true;
    for (let k = 0; k < 8; k++) { const p = window.__game.project(k & 1 ? a[0] : b[0], k & 2 ? a[1] : b[1], k & 4 ? a[2] : b[2]); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    vis = !!window.__game.project(...m)[2]; const size = Math.max(...a.map((v, k) => b[k] - v)), D = Math.max(2, Math.hypot(m[0], m[2]) - 10);
    return { id: i.id, type: i.type, vis, now: Math.min(x1 - x0, y1 - y0), near: (size / (2 * D * Math.tan((25 * Math.PI) / 180))) * H };
  }), { taps, H: page.viewportSize().height });
  for (const p of px) if (!(p.vis && p.now >= 44) && p.near < 44) bad.push(`${label} さわるには小さすぎる: ${p.id}（入口から ${p.vis ? p.now.toFixed(0) + 'px' : '見えない'}、近づいて ${p.near.toFixed(0)}px）`);
  if (!taps.length) bad.push(`${label} さわれる物（interact:'tap'）が一つも無い`);
  const seen = px.filter((p) => p.vis && /rock|geode/.test(p.type)); if (!seen.some((p) => p.now >= 44)) warn.push(`${label} 入口から見て44px以上の岩が無い（型 rock* で interact:'tap' の物）`);
  const nr = c.items.filter((i) => /^(rock|great_geode|rolling_geode)$/.test(i.type)).length; if (rocks.length !== nr) warn.push(`${label} state().rocks の未開封 ${rocks.length} 個と、一覧の岩（rock・great_geode・rolling_geode）${nr} 個が違う（ひらいた岩が残っていないか）`);
  return { bad, warn, taps: px };
}

// src の semantics() と「type: '…'」から、型らしい名前を拾う（目安。正しい判定は動いているゲームで行う）
function guessTypes() {
  const out = new Map(), skip = /^(none|tap|solid|ground|walk|splash|receive-gem|look|number|string|function|object|collect|touch)$/;
  for (const d of ['src/gfx', 'src/game', 'src']) { const D = path.join(ROOT, d); if (!fs.existsSync(D)) continue; for (const f of fs.readdirSync(D).filter((f) => f.endsWith('.js'))) { const s = fs.readFileSync(path.join(D, f), 'utf8'), add = (t) => { if (!skip.test(t) || t === 'ground') out.set(t, (out.get(t) || new Set()).add(`${d}/${f}`)); };
    for (const m of s.matchAll(/\btype: ?['"`]([a-z][\w-]*)['"`]/g)) add(m[1]);
    const i = s.search(/\bsemantics\s*[(:=]/); if (i >= 0) { const e = s.slice(i).search(/\n    \w+[^\n]*dispose|\n    dispose|\n  };/); for (const m of s.slice(i, e > 0 ? i + e : i + 4000).matchAll(/['"`]([a-z][a-z]+(?:[-_][a-z]+)*)['"`]/g)) add(m[1]); } } }
  return out;
}
if (isMain(import.meta) && process.argv.includes('--types')) { const k = describedTypes(); let n = 0; for (const [t, f] of [...guessTypes()].sort()) { if (k.get(t)) continue; n++; console.log(`説明なし ${t}  （${[...f].join('、')}）`); } console.log(`${n} 件（目安。id の名前が混じることがある。正しい判定は --check）`); process.exit(0); }
if (isMain(import.meta)) {
  const o = args(), JSONF = path.resolve(ROOT, o.out || (o.fake ? '.tmp/tools/semantics.fake.json' : 'semantics.json')), bad = [], warn = [], known = describedTypes();
  const saved = o.check && fs.existsSync(JSONF) ? JSON.parse(fs.readFileSync(JSONF, 'utf8')) : null; if (o.check && !saved) bad.push(`${JSONF} がまだ無い（先に --check なしで実行）`);
  const G = await openGame(o); bad.push(...(await checkApi(G.page)).map((s) => '窓口: ' + s));
  const data = { count: 0, types: {}, stages: [] };
  for (let n = 0; n < 3; n++) {
    await G.goStage(n); const c = await collect(G.page), types = countTypes(c.items), label = `段階${n + 1}`;
    for (const d of diffTypes({ ...(saved ? { 保存済み: saved.stages?.[n]?.types || {} } : {}), 一覧: types, 描画: c.scene })) bad.push(`${label} 件数が合わない → ${d}`);
    const r = await inspect(G.page, c, label); bad.push(...r.bad); warn.push(...r.warn);
    await playALittle(G.page); const p = await collect(G.page), pt = countTypes(p.items);
    for (const d of diffTypes({ 一覧: pt, 描画: p.scene })) bad.push(`${label}（遊び中） 件数が合わない → ${d}`);
    await G.page.evaluate(async () => { for (let i = 0; i < 40; i++) { window.__game.step(1 / 60, 6); await new Promise((r) => setTimeout(r, 0)); } });
    const p4 = await collect(G.page); for (const d of diffTypes({ 一覧: countTypes(p4.items), 描画: p4.scene })) bad.push(`${label}（かけらが帰ったあと） 件数が合わない → ${d}`);
    const q = await inspect(G.page, p, label + '（遊び中）'); bad.push(...q.bad.filter((s) => !/小さすぎる/.test(s)));
    for (const t of new Set([...Object.keys(types), ...Object.keys(pt)])) if (!known.get(t)) bad.push(`${label} 説明なしの型: ${t}（SEMANTIC_MAP.md の表に足してください）`);
    data.stages.push({ stage: n, name: NAMES[n], count: c.items.length, types, items: c.items, played: pt }); data.count += c.items.length;
    for (const t in types) data.types[t] = (data.types[t] || 0) + types[t];
    console.log(`${label} 入口 ${c.items.length} 件 ${JSON.stringify(types)}\n      遊び中 ${p.items.length} 件 ${JSON.stringify(pt)}`);
  }
  bad.push(...(await G.page.evaluate(() => (window.__game.state().errors || []).map(String))).map((e) => 'state().errors: ' + e));
  bad.push(...G.log.errors.map((e) => 'エラー: ' + e), ...G.log.external.map((e) => '外への通信: ' + e)); await G.close();
  if (!o.check) {
    fs.mkdirSync(path.dirname(JSONF), { recursive: true });
    const line = (i) => JSON.stringify(i); // 1件1行。差分が読める形
    fs.writeFileSync(JSONF, `{"count":${data.count},"types":${line(data.types)},"stages":[\n` + data.stages.map((s) => `{"stage":${s.stage},"name":${line(s.name)},"count":${s.count},"types":${line(s.types)},"items":[\n${s.items.map(line).join(',\n')}\n]}`).join(',\n') + '\n]}\n');
    if (!o.fake || o.map) writeMap(data, o.fake ? '仮のゲーム（道具の試し。本番の件数ではない）' : '`dist/index.html`');
    console.log(`${path.relative(ROOT, JSONF)} に ${data.count} 件を書いた`);
  }
  for (const w of [...new Set(warn)]) console.log('注意  ' + w); for (const b of [...new Set(bad)]) console.log('不合格 ' + b);
  console.log(bad.length ? `不合格 ${new Set(bad).size} 件` : o.check ? '合格：保存済み・一覧・描画の3者が全部の型で一致し、置き方にも問題なし' : '問題なし'); process.exit(bad.length ? 1 : 0);
}
