// 意味マップの検査：表（semantics.json）と実装の鍵・件数が同じか、ぜんぶ実際にさわって 音と動きが返るかを確かめる。
//   node dev/semantics.cjs         … 確かめるだけ
//   node dev/semantics.cjs --write … 合格したら SEMANTIC_MAP.md を書き出す
const { open, ROOT } = require('./lib.cjs'), fs = require('fs'), path = require('path');
const MAP = JSON.parse(fs.readFileSync(path.join(__dirname, 'semantics.json'), 'utf8'));
const SETUP = `
  window.S = (k, dt = 1 / 30) => { for (let i = 0; i < k; i++) { Game.idle = 0; __game.step(1, dt, false); } };
  window.lay = (n, m = []) => { for (let i = 0; i < n; i++) { Game.q.push(i % 7, (i + (i % 3)) % 7, (i * 3) % 7); while (Game.qm.length < Game.q.length) Game.qm.push(-1); if (m[i] !== undefined) Game.qm[Game.qm.length - 1] = m[i]; stackLayer(); S(42); for (let k = 0; k < 2; k++) { dropFromTray((i * 2 + k) % 6); S(6); } } S(60); };
  window.find = (key, zone) => { const W2 = innerWidth, H2 = innerHeight, l = []; for (let y = 8; y < H2; y += 16) for (let x = 8; x < W2; x += 16) { const h = zone ? ordZone(x, y) : pickAt(x, y); const k = h ? h.kind : 'sky'; if (k === key.split(':')[0]) { if (key === 'cloud:shape' && !(h.o.mo >= 0 && h.o.mo < 3)) continue; if (key === 'cloud:island' && !(h.o.mo > 2)) continue; if (key === 'cloud' && h.o.mo >= 0) continue; l.push([x, y]); } } if (!l.length) return null; const cx = l.reduce((s, a) => s + a[0], 0) / l.length, cy = l.reduce((s, a) => s + a[1], 0) / l.length; l.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy)); return { x: l[0][0], y: l[0][1], n: l.length }; };
  window.snd = 0; for (const k of ['tone', 'hiss']) { const f = Snd[k]; Snd[k] = function (...a) { window.snd++; return f.apply(this, a); }; }
  window.sig = () => { const v = []; scene.traverseVisible((o) => { if (o.isMesh || o.isPoints || o.isSprite) { const e = o.matrixWorld.elements; v.push(e[0], e[5], e[12], e[13], e[14]); if (o.isInstancedMesh) { const a = o.instanceMatrix.array; for (let i = 0; i < o.count; i++) v.push(a[i * 16], a[i * 16 + 5], a[i * 16 + 12], a[i * 16 + 13]); } } }); return v; };
  window.fxn = () => fx.L.filter((q) => q.life > 0).length;`;
// 場面ごとに、どの鍵を どう用意して さわるか
const GROUPS = [
  { seed: 8, prep: 'Ord.wait=1e9;lay(1,[0]);lay(1);addGarland();garland.who[0]=["cat",0];S(20);', keys: ['cloud', 'bowl', 'baker', 'cake', 'tray', 'guest', 'stand', 'shelf', 'gstar', 'ask'] },
  { seed: 5, prep: 'S(10);Game.clouds[0].st="leave";Game.clouds.push(new Candy(0,3.4,5.4,null,0),new Candy(4,-1.6,5.9,null,5));S(40);', keys: ['cloud:shape', 'cloud:island', 'house', 'isle', 'lawn', 'bloom', 'sky'] },
  { seed: 12, prep: 'addMini([{cols:[0]},{cols:[2]},{cols:[4]}],true);lay(8);S(140);', keys: ['mini', 'star'] },
  { seed: 8, zone: 1, prep: 'Sup.lv=1;lay(2);S(120);{const w=askOf();openOrder(w);}S(60);', keys: ['oplate', 'oguest', 'obubble', 'omist', 'odish', 'oback'] },
];
(async () => {
  const out = {}; let bad = [], counts = null; const errsAll = [];
  await Promise.all(GROUPS.map(async (G) => { const t0 = Date.now(), g = await open('?manual&q=.5&seed=' + G.seed); const r = await g.p.evaluate(([SETUP, G]) => { // eslint-disable-line
    (0, eval)(SETUP); const o = {}; Snd.start(); (0, eval)(G.prep); S(6);
    for (const key of G.keys) { let at = null; if (key === 'ask') { Ord.wait = 0; S(40); } for (let t = 0; t < 10 && !at; t++) { if (key === 'bloom' && !blooms.length) { const q = find('lawn'); if (q) { uDown(9, q.x, q.y); uUp(9); S(50); } } at = find(key, G.zone); if (!at) S(6); } if (!at) { o[key] = { miss: 1 }; continue; }
      if (G.zone && key !== 'odish') { for (let t = 0; t < 60 && (Ord.st !== 'pick' || Ord.busy > 0); t++) S(2); } const f0 = fxn(), s0 = window.snd, a = sig(); uDown(1, at.x, at.y); const tk = G.zone ? Ord.tk : Game.tk; S(2); uUp(1); S(4); const b = sig(); let mv = 0; if (a.length !== b.length) mv = 99; else for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > .02) mv++; o[key] = { tk, area: +(at.n * 256 / innerWidth / innerHeight * 100).toFixed(2), snd: window.snd - s0, fx: fxn() - f0, mv }; S(key === 'cake' || key === 'tray' ? 30 : 50); if (G.zone && key === 'odish') S(60); }
    return { o, c: __game.counts() }; }, [SETUP, G]); Object.assign(out, r.o); counts = r.c; errsAll.push(...g.errs); await g.close(); if (process.argv.includes('--time')) console.log(G.keys[0], ((Date.now() - t0) / 1000).toFixed(1) + '秒'); }));
  const want = MAP.touch.map((t) => t.id), have = Object.keys(out);
  for (const k of want) { const r = out[k]; if (!r || r.miss) bad.push(k + '：画面の中に見つからない'); else { if (r.tk !== k.split(':')[0]) bad.push(k + '：ちがう物が答えた ' + r.tk); if (!r.snd) bad.push(k + '：音がない'); if (!(r.mv > 0 || r.fx > 0)) bad.push(k + '：動きがない'); } }
  for (const k of have) if (!want.includes(k)) bad.push(k + '：表にない');
  const impl = counts.touch.slice().sort().join(), base = [...new Set(want.map((k) => k.split(':')[0]))].sort().join(); if (impl !== base) bad.push('実装の鍵と表の鍵がちがう\n 実装 ' + impl + '\n 表   ' + base);
  for (const t of MAP.things) if (counts[t.id] !== t.count) bad.push(`${t.label}：表 ${t.count} / 実装 ${counts[t.id]}`);
  if (errsAll.length) bad.push(...errsAll.map((e) => 'エラー ' + e));
  console.log(`さわれる物 ${want.length}件、置いてある物 ${MAP.things.length}種類を照合`); for (const k of want) console.log(k.padEnd(14), JSON.stringify(out[k])); console.log(bad.length ? '不一致 ' + bad.length + '\n' + bad.join('\n') : '一致：不一致 0');
  if (!bad.length && process.argv.includes('--write')) fs.writeFileSync(path.join(ROOT, 'SEMANTIC_MAP.md'), render(out));
  process.exit(bad.length ? 1 : 0);
})();
function render(o) {
  const G = [['core', '遊びの核'], ['guest', 'お客'], ['keep', 'のこるもの'], ['place', '台所と空'], ['order', 'ちゅうもんの窓口']], L = ['# 意味マップ — くもの ケーキやさん（games/n03）', '', `さわれる物：**${MAP.touch.length}件**（第1版から ${MAP.touch.filter((t) => t.since !== 2).length}件、第2次拡充で ${MAP.touch.filter((t) => t.since === 2).length}件）。置いてある物・集まる物：**${MAP.things.length}種類**。どちらも実装と1対1。`, '', 'この表は `node dev/semantics.cjs --write` が書き出す（手で直さない。文は `dev/semantics.json`）。書き出す前に、次を機械で確かめている。', '', '- 表の鍵と、実装の表（`js/main.js` の `TOUCH`）の鍵が同じ', '- 全件を画面の座標でさわり、その物自身が答え、音と動きの両方が返る', '- 種類ごとの件数が、実装の配列の数と同じ', '', '「根拠」は [WORLDVIEW.md](WORLDVIEW.md) §1 の番号。「広さ」は、確かめた場面の画面の中で、指が当たる所の割合。', ''];
  for (const [g, n] of G) { const T = MAP.touch.filter((t) => t.group === g); L.push(`## ${n}（${T.length}件）`, '', '| さわる物 | 根拠 | 世界の中の意味 | さわると | つながる先 | 広さ | 鍵 | 版 |', '|---|---|---|---|---|---|---|---|'); for (const t of T) L.push(`| ${t.label} | ${t.from} | ${t.mean} | ${t.reply} | ${t.chain} | ${o[t.id].area}% | \`${t.id}\` | ${t.since === 2 ? '第2次' : '第1版'} |`); L.push(''); }
  L.push(`## 置いてある物・集まる物（${MAP.things.length}種類）`, '', '| もの | 件数 | 根拠 | 役目 | 鍵 | 版 |', '|---|---|---|---|---|---|'); for (const t of MAP.things) L.push(`| ${t.label} | ${t.count} | ${t.from} | ${t.role} | \`${t.id}\` | ${t.since === 2 ? '第2次' : '第1版'} |`); return L.join('\n') + '\n';
}
