// 意味マップの照合。1件でも違えば終了コード 1。
//   node tools/check_map.mjs            本番ページ（index.html?dev）をヘッドレスで開き、動いている実装の数と突き合わせる
//   node tools/check_map.mjs --js x.js  game.js の代わりに別の束を使う（取り込む前の確認用）
//   node tools/check_map.mjs --static   ページを開かず、JSON の中の辻褄だけを見る
//   node tools/check_map.mjs --md       SEMANTIC_MAP.md を semantic_map.json から作り直す
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2), has = k => args.includes('--' + k), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const map = JSON.parse(fs.readFileSync(root + '/semantic_map.json', 'utf8')); let bad = 0, good = 0; const eq = (what, want, got) => { if (JSON.stringify(want) === JSON.stringify(got)) good++; else { bad++; console.log(`NG ${what}: 意味マップ ${JSON.stringify(want)} / 実装 ${JSON.stringify(got)}`); } };
const of = k => map.elements.filter(e => e.kind === k), C = map.counts, sum = l => l.reduce((a, e) => a + e.count, 0);

// ---- 1. 意味マップの中の辻褄：種類ごとの件数の合計、世界観の決まり、id の重なり
for (const [kind, key] of Object.entries(map.kinds)) eq(`${kind} の合計`, key === 'drops' ? C.drops1 + C.drops2 + C.drops3 + C.drops4 : C[key], sum(of(kind)));
for (const e of map.elements) { if (!map.kinds[e.kind]) { bad++; console.log('NG 種類が無い ' + e.id); } if (!e.rule?.length || e.rule.some(r => !map.rules[r])) { bad++; console.log('NG 世界観の決まりが無い ' + e.id); } if (!e.impl) { bad++; console.log('NG 実装の場所が無い ' + e.id); } for (const f of e.impl.match(/(?:src|tools)\/[\w.]+/g) || []) if (!fs.existsSync(root + '/' + f)) { bad++; console.log(`NG ${e.id} の実装の場所が無い ${f}`); } }
const ids = map.elements.map(e => e.kind + '/' + e.id); eq('id の重なり', 0, ids.length - new Set(ids).size);
eq('灯りの数', C.flames, of('灯りの群れ').reduce((a, e) => a + e.flames, 0)); eq('窓の数', C.windows, of('灯りの群れ').reduce((a, e) => a + e.windows, 0)); eq('印の数', C.crests, of('家と印').length); eq('順の数', C.orders, new Set(of('手順').map(e => e.role.match(/順(\d+)/)[1])).size); eq('列の数', C.dropLines, of('しずくの列').length);
for (let n = 1; n <= 4; n++) eq(`段階${n}のしずく`, C['drops' + n], sum(of('しずくの列').filter(e => e.stage === n)));

if (has('md')) {
  const L = ['# 意味マップ（人が読む表）', '', '正本は `semantic_map.json`。この表は `node tools/check_map.mjs --md` で作る。手で直さない。', '', '画面にある物は、すべて世界観（`WORLDVIEW.md`）の5つの決まりのどれかから来ている。', '', '| 決まり | 内容 | 要素 |', '|---|---|---|'];
  for (const [n, t] of Object.entries(map.rules)) L.push(`| ${n} | ${t} | ${map.elements.filter(e => e.rule.includes(+n)).length} |`);
  L.push('', '## 件数', '', '`tools/check_map.mjs` が本番ページを開き、動いている実装の数と1件ずつ突き合わせる。', '', '| 種類 | 件数 | 照合の名 |', '|---|---|---|'); for (const [kind, key] of Object.entries(map.kinds)) L.push(`| ${kind} | ${sum(of(kind))} | \`${key}\` |`); L.push(`| 綱と柱と戸口の灯り | ${C.flames} | \`flames\` |`, `| 窓 | ${C.windows} | \`windows\` |`);
  for (const kind of Object.keys(map.kinds)) { const l = of(kind), g = kind === '灯りの群れ'; L.push('', `## ${kind}（${sum(l)}）`, '', `| id | 名 | 決まり | 遊びの役目 | ${g ? '灯り | 窓' : '件数'} | 実装 |`, `|---|---|---|---|---|${g ? '---|' : ''}---|`); for (const e of l) L.push(`| ${e.id} | ${e.name} | ${e.rule.join('・')} | ${e.role.replace(/\|/g, '／')}${e.max ? `（上限 ${e.max}）` : ''} | ${g ? e.flames + ' | ' + e.windows : e.count} | ${e.impl} |`); }
  fs.writeFileSync(root + '/SEMANTIC_MAP.md', L.join('\n') + '\n'); console.log('SEMANTIC_MAP.md を作った');
}
if (!has('static') && !has('md')) {
  // ---- 2. 動いている実装との照合
  const { chromium } = createRequire(opt('playwright', '/opt/node22/lib/node_modules') + '/x.js')('playwright'), mime = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json', '.css': 'text/css' };
  const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/game.js' && opt('js') ? path.resolve(opt('js')) : path.join(root, u); if (!f.startsWith(root) && u !== '/game.js') { s.statusCode = 403; return s.end(); } fs.readFile(f, (e, d) => { if (e) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', mime[path.extname(f)] || 'application/octet-stream'); s.end(d); }); }); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); try {
    const pg = await b.newPage({ viewport: { width: 597, height: 417 }, hasTouch: true }), errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await pg.goto(`http://127.0.0.1:${srv.address().port}/${opt('page', 'index.html')}?dev`); await pg.waitForFunction('window.__ready===true', null, { timeout: +opt('timeout', 240) * 1000, polling: 300 });
    const live = await pg.evaluate(() => {
      const g = window.__game, P = window.__p08?.parts || {}, G = P.world?.groups || {}, per = l => { const o = {}; for (const k in G) o[k] = (l || []).filter(x => x.g === G[k]).length; return o; }; g.goStage(1); const s1 = g.state(), placed = P.game?.drops?.length ?? null; g.goStage(4); const s4 = g.state();
      return { counts: g.counts(), residents: Object.keys(P.residents || {}), doors: Object.keys(P.boats?.doors?.all || {}), bulbs: per(P.world?.bulbs), windows: per(P.world?.windows), placed, s1: { lights: s1.lights, boats: s1.boats, gifts: s1.gifts }, s4: { lights: s4.lights, max: s4.lightsMax, boats: s4.boats, gifts: s4.gifts }, errors: s4.errors };
    });
    for (const [k, v] of Object.entries(C)) eq(k, v, live.counts[k]); for (const k in live.counts) if (!(k in C)) { bad++; console.log('NG 意味マップに無い件数 ' + k); }
    eq('住人の名', of('住人').map(e => e.id).sort(), live.residents.sort()); if (live.doors.length) eq('戸の名', of('家と印').map(e => e.id).sort(), live.doors.sort()); for (const e of of('灯りの群れ')) { eq(`灯り ${e.id}`, e.flames, live.bulbs[e.id]); eq(`窓 ${e.id}`, e.windows, live.windows[e.id]); }
    eq('段階1に置いたしずく', C.drops1 + C.drops2 + C.drops3 + C.drops4, live.placed); eq('段階1の始まり', { lights: 0, boats: 0, gifts: 0 }, live.s1); eq('段階4の始まり', { lights: live.s4.max, max: of('溜まるもの').find(e => e.id === 'lights').max, boats: C.boats, gifts: C.gifts }, live.s4); eq('部品の失敗', 0, live.errors); eq('ページの失敗', [], errs.slice(0, 3));
  } catch (e) { bad++; console.log('NG ページを照合できない: ' + e.message.split('\n')[0]); } finally { await b.close(); srv.close(); }
}
console.log(`${bad ? 'NG' : 'OK'}  一致 ${good}  不一致 ${bad}  要素 ${map.elements.length}`); process.exit(bad ? 1 : 0);
