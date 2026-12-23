// 描画なしの計算だけの検査（D08専用）：増築の時刻・場所と雨の位置、地面の減衰、放置との差
const { open } = require('/home/user/261207/opus56-burn-wave1/p3_remake_o28/tools/cap.cjs');
const { probe } = require('/home/user/261207/opus56-burn-wave1/p3_remake_o28/tools/scenes/_lib.cjs');
const file = '/home/user/261207/opus56-burn-wave1/p3_remake_o28/original/index.html', fs = require('fs'), O = __dirname;
const inst = () => { window.__L = []; const o = doPop; let u = upgrades; const f = (0, eval)('sim'); };
const state = `()=>({t:time,up:upgrades,qi:{...qi},res:Object.fromEntries(Object.entries(res).map(([k,v])=>[k,+v.toFixed(1)])),need:Object.fromEntries(Object.keys(QUE).map(k=>[k,NEED[k][qi[k]]])),pq:popQ.length,lv:Object.fromEntries(Object.keys(SITE).map(k=>[k,SITE[k].lv])),cl:clouds.map(c=>({x:+c.x.toFixed(1),R:+c.R.toFixed(2),m:+c.m.toFixed(2),e:+c.emit.toFixed(2),k:c.q.indexOf(Math.max(...c.q))})),scaf:Object.keys(QUE).filter(q=>q!=='bow'&&qi[q]<QUE[q].length&&!SITE[QUE[q][qi[q]]].abs&&res[q]/NEED[q][qi[q]]>=.22&&!popQ.length).map(q=>QUE[q][qi[q]]+':'+(res[q]/NEED[q][qi[q]]).toFixed(2))})`;
(async () => {
  const out = {};
  const run = async (name, seed, fn) => { const g = await open({ file, out: O + '/tmpcap', seed, scale: .3, fps: 10 }); g.probe = null; const S = () => g.ev('(' + state + ')()'); out[name] = await fn(g, S); await g.browser.close(); };
  // A: 6回絞り→30秒：0.1秒刻みで増築の瞬間を記録
  await run('A', 18, async (g, S) => { const ev = []; let prev = await S(); const tick = async n => { for (let i = 0; i < n; i++) { await g.step(.1); const s = await S(); if (s.up !== prev.up) { const k = Object.keys(s.lv).find(k => s.lv[k] !== prev.lv[k]); const c = s.cl.filter(c => c.e > .05).map(c => c.x); const xz = await g.ev(k => siteP(SITE[k]), k); ev.push({ t: +g.t.toFixed(1), k, lv: s.lv[k], xz, rainX: c }) } if (s.scaf.join() !== prev.scaf.join() && s.scaf.length !== prev.scaf.length) ev.push({ t: +g.t.toFixed(1), scaf: s.scaf }); prev = s } }; await tick(10); for (let i = 0; i < 6; i++) { const c = await g.cloud(1); ev.push({ t: +g.t.toFixed(1), tap: i + 1, x: +c.x.toFixed(1), m: +c.m.toFixed(2) }); await g.down(c.px, c.py); await tick(5); await g.up(c.px, c.py); await tick(10) } await tick(300); return { ev, end: prev } });
  // B: 触らずに40秒・120秒放置
  await run('B', 18, async (g, S) => { const r = []; for (let i = 0; i < 24; i++) { await g.step(5); const s = await S(); r.push({ t: +g.t.toFixed(0), up: s.up, qi: s.qi, res: s.res, scaf: s.scaf }) } return r });
  // C: 雨雲を20回連続（1.5秒ごと）絞って何回で何が建ち切るか
  await run('C', 18, async (g, S) => { const r = []; await g.step(1); for (let i = 0; i < 26; i++) { const c = await g.cloud(1); await g.tap(c.px, c.py, .1); await g.step(1.4); const s = await S(); r.push({ tap: i + 1, t: +g.t.toFixed(1), m: +c.m.toFixed(2), up: s.up, rain: s.qi.rain, res: s.res.rain, need: s.need.rain, pq: s.pq, scaf: s.scaf, floats: await g.ev(() => floats.length) }) } return r });
  // D: 濡れ・雪・花・星・緑の減衰（昼・粒なし・人為的に 0.8 を入れて測る）
  await run('D', 18, async (g) => { await g.ev(() => { clouds.length = 0; spawnT = 1e9; pt.length = 0; W.fill(0); S.fill(0); T.fill(0); }); const mid = () => g.ev(() => { const a = [W, S, B, T, GR]; const L = []; for (let i = 0; i < FN; i++)if (onIsle[i] && !isWater[i]) L.push(i); return a.map(x => +(L.reduce((s, i) => s + x[i], 0) / L.length).toFixed(3)) }); const res = {}; for (const k of [0, 1, 2, 3, 4]) { await g.ev(k => { W.fill(0); S.fill(0); T.fill(0); B.fill(.13); BF.fill(.13); GR.fill(.12);[W, S, B, T, GR][k].fill(.8); }, k); const a = [[0, ...(await mid())]]; for (const d of [5, 10, 15, 30, 60]) { await g.step(d); a.push([d, ...(await mid())]) } res['WSBTG'[k]] = a } return res });
  fs.writeFileSync(O + '/logic.json', JSON.stringify(out)); console.log('ok');
})().catch(e => { console.error(e); process.exit(1) });
