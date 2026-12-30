// Compares semantics.json with the running game: (1) counts, (2) every touchable kind answers, (3) the links the map describes really happen.
//   PWP=<playwright folder> node tools/check_semantics.mjs [--md]     --md also rewrites SEMANTIC_MAP.md
//   GAME=<other game.js> runs the same checks against another build (tools/mutation_test.mjs uses this to prove that the checks can fail)
// An answer counts only if, with the game clock stopped, the touch itself makes the named sound AND changes the state of the very object that was touched.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { stories } from './stories.mjs';
const require = createRequire(import.meta.url), { chromium } = require(process.env.PWP || 'playwright'), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), JS = JSON.parse(fs.readFileSync(path.join(ROOT, 'semantics.json'))), MAP = JS.entries, LINKS = JS.links;
const srv = http.createServer((q, r) => { let p = path.join(ROOT, decodeURI(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; if (process.env.GAME && p.endsWith('/game.js')) p = process.env.GAME; fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': p.endsWith('js') ? 'text/javascript' : 'text/html' }); r.end(d); }); }); await new Promise(r => srv.listen(0, r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), url = `http://localhost:${srv.address().port}/`, errs = [];
const open = async () => { const p = await (await b.newContext({ viewport: { width: 1194, height: 834 }, hasTouch: true })).newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(url); await p.waitForFunction(() => window.__game); await p.evaluate(() => { __game.pause(true); __game.au.log = []; }); return p; };
const cap = await (async () => { const q = await open(), n = await q.evaluate(() => __game.fill()); await q.close(); return n; })(), pg = await open(); // the crowd is filled until it refuses more
const ev = `const E=(t,x,y,i)=>document.getElementById('c').dispatchEvent(new PointerEvent(t,{pointerId:i,clientX:x,clientY:y,bubbles:true,cancelable:true,pointerType:'touch'}));`; let id = 1;
const adv = s => pg.evaluate(s => __game.advance(s, 1 / 30, false), s), st = () => pg.evaluate(() => __game.state()), js = (f, a) => pg.evaluate(f, a);
const at = k => js(k => { const q = __game.probe(k); return q && [q[0], q[1]]; }, k), tapXY = async (x, y) => { const i = ++id; await pg.evaluate(`{${ev}E('pointerdown',${x},${y},${i})}`); await adv(.05); await pg.evaluate(`{${ev}E('pointerup',${x},${y},${i})}`); }, tap = async k => { const q = await at(k); if (q) await tapXY(...q); return !!q; };
// touch without letting any time pass
const poke = (k, act) => pg.evaluate(`(()=>{${ev}const g=__game,q=g.probe(${JSON.stringify(k)});if(!q)return null;const a=g.look();g.au.log=[];const i=${++id},[x,y]=q;if(${act === 'drag'}){E('pointerdown',x-60,y-30,i);for(let k=1;k<=8;k++)E('pointermove',x-60+k*15,y-30+k*7.5,i);}else E('pointerdown',x,y,i);E('pointerup',x,y,i);const r={before:a,after:g.look(),heard:[...new Set(g.au.log)]};g.au.log=[];return r})()`);
const seen = {}, link = {}, hops = { river: 0, plaza: 0 };
async function check(e) { const c = e.check; if (!c || seen[e.id]?.ok || (seen[e.id]?.tries || 0) >= 6) return; const r = await poke(c.at, c.act); if (!r) return; const ok = r.before !== r.after && c.sfx.every(n => r.heard.includes(n)); seen[e.id] = { ok, tries: (seen[e.id]?.tries || 0) + 1, ...r }; await adv(.4); }
const of = p => MAP.filter(e => e.check?.phase === p), todo = p => of(p).filter(e => !seen[e.id]?.ok && (seen[e.id]?.tries || 0) < 6), put = (k, v) => { if (!link[k]?.ok) link[k] = { ok: !!v, saw: String(v) }; };
const count = {}, unknown = new Set(), census = async () => { const c = await js(() => __game.census()); c.unknown.forEach(u => unknown.add(u)); c.count.kid = cap; for (const k in c.count) count[k] = Math.max(count[k] || 0, c.count[k]); };
// did this happen within s seconds?
const within = async (s, f, a) => { for (let t = 0; t < s; t += .1) { const v = await js(f, a); if (v) return v; await adv(.1); } return false; };
const second = (async () => { const q = await open(), r = await stories(q).catch(e => { errs.push('stories: ' + e.message.slice(0, 200)); return {}; }); await q.close(); return r; })(); // another fresh game at the same time
await adv(.3); await census(); for (const e of of('title')) await check(e);
for (let i = 0; i < 420 && (todo('march').length || ['sweet-wagon', 'house-kids', 'kid-friend', 'river-float', 'balloon-owner', 'shop-trade', 'princess-flowers', 'wagon-back'].some(k => !link[k]?.ok)); i++) { const s = await st();
  if (!link['house-kids']?.ok && await at('house')) { const n = s.kids; await tap('house'); put('house-kids', await within(3, n => __game.live.crowd.n >= n + 5 && __game.live.crowd.n - n, n)); }
  if (link['house-kids']?.ok && !link['shop-trade']?.ok && s.pile > 0 && await at('shop')) { const a = await js(() => __game.state().tally?.slice() ?? null), n = s.balloons.length, p = s.pile; await tap('shop'); put('shop-trade', await within(2.5, ([n]) => { const L = __game.live.bal.list; return L.length > n && L[L.length - 1].own ? 'a balloon in the hand of ' + (L[L.length - 1].own.key || 'the wagon') : 0; }, [n])); }
  if (!link['kid-friend']?.ok && s.kids > 3 && s.line.length > 2 && await at('kid')) { await adv(1); if (await tap('kid')) { await js(() => { const l = __game.live; __game.hop = new Set(); __game.all = [...Object.values(l.buds).filter(b => b.st === 'line'), l.princess, l.pony]; }); put('kid-friend', await within(1.3, () => { for (const b of __game.all) if (b.jy > .1) __game.hop.add(b); return __game.hop.size === __game.all.length && `all ${__game.hop.size} in the line hop`; })); } }
  if (!link['balloon-owner']?.ok) { const has = await js(() => { const q = __game.live.bal.list.find(q => q.own && q.own.key && q.own.jy === 0 && q.t > 1.5); if (!q) return 0; const p = __game.toScreen(q.x, q.y + .43 * q.sc, q.z); __game.own = q.own; return p; }); if (has && has[0] > 40 && has[0] < 1150) { await tapXY(...has); put('balloon-owner', await js(() => __game.own.jy > 0 || __game.own.jv > 0)); } }
  if (!link['river-float']?.ok) { const q = await js(() => { const g = __game, r = g.live.river, L = [...g.live.crowd.list, ...Object.values(g.live.buds).filter(b => b.st === 'lane')].filter(o => r.on && Math.abs(o.x - r.x) < 1.6 && o.jy === 0 && (o.wet === undefined || o.wet > .6)); if (!L.length) return 0; g.own = L[0]; const p = g.toScreen(r.x, 0, 4.6); return p[0] > 30 && p[0] < 1160 && p[1] < 820 ? p : 0; });
    if (q && !await within(.4, () => __game.own.jy > 0)) { await js(() => { __game.au.log = []; }); await tapXY(...q); if (await js(() => __game.au.log.includes('splash'))) { // it sat still before; now it must hop at once, three times out of three
      const hop = await within(.5, () => __game.own.jy > .02); hops.river = hop ? hops.river + 1 : 0; if (!hop) put('river-float', false); if (hops.river >= 3) { delete link['river-float']; put('river-float', 'the floating one hops, 3 times out of 3'); } } } }
  if (!link['princess-flowers']?.ok && i > 20) { const n = await js(() => __game.live.fl.filter(f => f.t).length); if (await tap('princess')) put('princess-flowers', await within(1.5, n => __game.live.fl.filter(f => f.t).length > n + 5 && 'flowers open', n)); }
  if (!link['sweet-wagon']?.ok) { const q = await at('sweet'); if (q) { await js(q => { const L = __game.live.sweets().filter(c => c.st === 'rest'); L.sort((a, b) => { const f = c => { const p = __game.toScreen(c.x, c.y, c.z); return Math.hypot(p[0] - q[0], p[1] - q[1]); }; return f(a) - f(b); }); __game.own = L[0]; __game.au.log = []; }, q); await tapXY(...q); put('sweet-wagon', await within(1.6, () => __game.live.pile().includes(__game.own) && __game.au.log.includes('pick') && 'that very sweet lies in the wagon')); } }
  if (!link['wagon-back']?.ok && s.pile > 12) { const p = s.pile; if (await tap('wagon')) { const down = await within(.6, p => __game.state().pile < p && __game.state().pile, p); put('wagon-back', down && await within(6, p => __game.state().pile >= p && 'all of them came back', p)); } }
  if (s.line.length < 5 && i % 6 === 2 && !todo('march').some(e => e.id === 'friend')) await tap('friend'); for (const e of todo('march')) await check(e); await adv(.3); }
await census(); for (let i = 0; i < 40 && (await st()).line.length < 8; i++) { await tap('friend'); await adv(.9); } for (let i = 0; i < 90 && (await st()).phase !== 'gate'; i++) await adv(.6); await adv(.5);
for (const e of of('gate')) await check(e); for (let i = 0; i < 6 && (await st()).phase === 'gate'; i++) { await tap('door'); await adv(.5); } put('door-party', await within(4, () => __game.state().phase === 'party' && 'the party starts')); await adv(4); await census(); for (let k = 0; k < 3; k++) for (const e of todo('party').filter(e => e.id !== 'candle')) await check(e); await adv(1);
{ const P0 = (await st()).parts; await tap('part'); put('part-paint', await within(2, p => __game.state().parts > p && 'painted', 0)); }
for (let k = 0; k < 36 && hops.plaza < 3; k++) { const q = await js(k => { const L = __game.live.crowd.list.filter(k => k.jy === 0 && k.z > 3), o = L[k * 3 % L.length]; __game.own = o; __game.near = null; return o && __game.toScreen(o.x + .75, 0, o.z + .1); }, k); if (!q) continue; const n = (await st()).shots; await tapXY(...q); if ((await st()).shots === n) continue; if (!await js(() => !!(__game.shot = __game.live.sweets().filter(c => c.st === 'shot' && c.ground).pop()))) continue;
  // still while the sweet flies, in the air within a tenth of a second after it lands: three times out of three
  let still = true, land = false; for (let t = 0; t < 30 && !land; t++) { land = await js(() => __game.shot.st !== 'shot'); if (!land) still = await js(() => __game.own.jy === 0); if (!land) await adv(.034); } if (!still || !land) continue; const hop = await within(.12, () => __game.own.jy > 0 || __game.own.jv > 0); hops.plaza = hop ? hops.plaza + 1 : 0; if (!hop) { put('plaza-kid', false); break; } await adv(1.6); }
if (hops.plaza >= 3) put('plaza-kid', 'the little one next to it hops, 3 times out of 3');
for (const e of todo('party')) await check(e); for (let i = 0; i < 12 && await at('candle'); i++) { await tap('candle'); await adv(.5); } put('candles-bloom', await within(4, () => __game.G.bloom && 'the big fireworks')); for (let i = 0; i < 60 && (await st()).phase !== 'free'; i++) await adv(.5); await adv(1.5); for (const e of of('free').filter(e => e.id !== 'moon')) await check(e); await adv(1);
{ const n = (await st()).kids; for (const e of of('free')) await check(e); put('moon-home', await within(6, () => { const g = __game, l = g.live; return !!g.G.lights && ![...Object.values(l.buds), l.pony, l.princess].some(b => b.rig.root.visible) && !l.wag.root.visible && 'friends, princess, pony and wagon are inside'; })); await census(); for (const e of of('leave')) await check(e); put('window-sleep', await js(() => __game.live.castle.wins.some(w => !w.on && w.kid && w.kid.asleep) && 'the face in the window sleeps')); }
for (let i = 0; i < 20 && await at('window'); i++) { await tap('window'); await adv(.2); } put('windows-morning', await within(9, () => __game.state().phase === 'march' && 'a new morning'));
for (const [k, v] of Object.entries(await second)) link[k] = v;
await b.close(); srv.close(); let bad = 0; const quiet = process.argv.includes('--quiet');
for (const e of MAP) { const n = count[e.id], t = e.check ? seen[e.id] : null, ok = n === e.count && (!e.check || t?.ok); if (!ok) bad++; if (!quiet || !ok) console.log(`${ok ? 'OK' : 'NG'}  ${e.id.padEnd(10)} map ${String(e.count).padStart(3)}  game ${String(n).padStart(3)}  ${e.check ? (t ? `${t.ok ? 'answers' : 'NO ANSWER'} (try ${t.tries}) ${t.before} -> ${t.after} [${t.heard}]` : 'NEVER REACHED') : 'answers like the meadow, or is not there to be touched'}`); }
for (const l of LINKS) { const r = link[l.id]; if (!r?.ok) bad++; if (!quiet || !r?.ok) console.log(`${r?.ok ? 'OK' : 'NG'}  link ${l.id.padEnd(17)} ${r ? r.saw : 'NEVER TRIED'}`); } for (const k in count) if (!MAP.some(e => e.id === k)) { bad++; console.log('NG  in the game but not in the map:', k); }
const total = MAP.reduce((a, e) => a + e.count, 0), game = Object.values(count).reduce((a, n) => a + n, 0), T = MAP.filter(e => e.check), okT = T.filter(e => seen[e.id]?.ok).length, okL = LINKS.filter(l => link[l.id]?.ok).length; bad += unknown.size + errs.length;
console.log(`kinds ${MAP.length} / ${Object.keys(count).length}, pieces ${total} / ${game}, answers ${okT} / ${T.length}, links ${okL} / ${LINKS.length}, unknown objects ${JSON.stringify([...unknown])}, page errors ${JSON.stringify(errs)}`);
if (process.argv.includes('--md')) { const cl = [...new Set(MAP.map(e => e.class))], n2 = MAP.filter(e => e.added === 2), row = e => `| ${e.name}${e.added === 2 ? ' **新**' : ''} | ${e.count} | ${e.where} | ${e.meaning} | ${e.touch} | ${e.link} | \`${e.id}\` |`; fs.writeFileSync(path.join(ROOT, 'SEMANTIC_MAP.md'), `# 意味マップ：${MAP.length}種・${total}件

\`semantics.json\` から作った表（\`node tools/check_semantics.mjs --md\`）。同じスクリプトが動いているゲームで次の3つを確かめ、結果をここに書く。

| 確かめたこと | 結果 |
|---|---|
| 件数：表の数と、動いているゲームの物を数えた数 | ${total}件／${game}件（${MAP.every(e => count[e.id] === e.count) ? '全種類で一致' : '不一致あり'}） |
| 返事：時計を止めたまま触ると、**その物自身**の状態が変わり、決まった音が鳴る（お城・空・広場は荷車からお菓子が飛び出すこと、川・野原はお菓子や星の粒が出ることを見る） | ${okT}／${T.length}種 |
| つながり：表に書いた「触ると、ほかの物に起きること」 | ${okL}／${LINKS.length}件 |
| 表に無い物（場面の直下と、お城の中） | ${unknown.size}件 |

- **新**＝第2次拡充で足した種類（${n2.length}種・${n2.reduce((a, e) => a + e.count, 0)}件）
- 件数の単位は種類ごとに決めてある：お菓子・風船・おんぷは「形の種類」、つぶっこは「同時にいられる上限」、花や雲は個数
- 数えないもの：1人の体を作る部品（目・口・手など）と、一瞬だけ出る星やハートの粒
- 返事を調べていない4種：白い手袋（指す先の物が返事をする）、丘・チョコスプレー・朝をはこぶ雲（野原などと同じ星と音）
- **「○○／○○」が保証する範囲**：調べているのは、ゲームの中の値（色の番号・跳ねる速さ・持ち主など）と鳴った音。画面にその色や形が本当に描かれているかは、敷石（描画に渡す位置と色を読む）をのぞいて調べていない。絵は人の目（監査と写真）で見た
- 確かめる側が甘くないかは \`tools/mutation_test.mjs\` で調べる（反応をわざと消した版を作り、不合格になるかを見る）

${cl.map(c => `## ${c}\n\n| 名前 | 件数 | いる場所 | この国での意味 | 触ると起きること | つながる先 | 実装の名前 |\n|---|---|---|---|---|---|---|\n${MAP.filter(e => e.class === c).map(row).join('\n')}`).join('\n\n')}

## つながり

| 触る物 | ほかの物に起きること | 確認 |
|---|---|---|
${LINKS.map(l => `| ${l.from} | ${l.to} | ${link[l.id]?.ok ? '○' : '×'} |`).join('\n')}
`); }
process.exit(bad ? 1 : 0);
