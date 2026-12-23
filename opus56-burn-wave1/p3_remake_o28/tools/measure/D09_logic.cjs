// D09 数値だけの測定（描画なし・0コマ）：小さい雲1回 と 合体雲n回 で出た粒の数を種類ごとに数える
const { open } = require('../../../tools/cap.cjs'), fs = require('fs'), path = require('path');
const file = path.resolve(__dirname, '../../../original/index.html');
const inst = `(()=>{window.__cnt={};const od=drop;window.__mode='';drop=function(c,near){const n0=pt.length;od(c,near);if(pt.length>n0&&!near){const p=pt[pt.length-1];const k=window.__mode+'|'+c.id;const o=(__cnt[k]=__cnt[k]||[0,0,0,0,0]);o[p.k]++;o[4]++}else if(!near){__cnt.lost=(__cnt.lost||0)+1}}})()`;
const C = g => g.ev(() => clouds.map(c => ({ id: c.id, m: +c.m.toFixed(3), R: +c.R.toFixed(3), x: +c.x.toFixed(2), y: +c.y.toFixed(2), q: c.q.map(v => +v.toFixed(2)), sp: +c.sp.toFixed(2), n: c.p.length, sq: +c.sq.toFixed(2), a: +c.alpha.toFixed(2) })));
const mode = (g, m) => g.ev(m => { window.__mode = m }, m);
(async () => {
  const R = {};
  const mk = async seed => { const g = await open({ file, out: path.join(__dirname, 'logic'), fps: 30, seed }); await g.ev(inst); await g.step(1); return g };
  const out = {};
  // A: 小さい雲を1回ずつ（雨・花・雪）
  for (const kind of [1, 0, 2]) { const g = await mk(19); await g.step(.4); const c = await g.cloud(kind); const b = (await C(g)).find(o => o.id === c.id); await mode(g, 'A' + kind); await g.tap(c.px, c.py, .12); let sm = []; for (let i = 0; i < 45; i++) { await g.step(1 / 30); sm.push((await C(g)).find(o => o.id === c.id)) } const e = sm[sm.length - 1]; out['small' + kind] = { before: b, after: e, cnt: await g.ev(id => __cnt[__mode + '|' + id], c.id), sqMax: Math.max(...sm.map(s => s.sq)), sqMin: Math.min(...sm.map(s => s.sq)), R: sm.map(s => s.R) }; await g.browser.close() }
  // B: s09 と同じ運び方で合体→3回（0.82秒おき）
  { const g = await mk(19); await g.step(.4); const a = await g.cloud(1); const o = (await g.clouds()).filter(c => c.id !== a.id && c.px > 60 && c.px < 964).sort((p, q) => Math.abs(p.px - a.px) - Math.abs(q.px - a.px))[0]; const bA = await C(g); const tr = []; await g.down(a.px, a.py); const N = 36; let tm = null; for (let i = 1; i <= N; i++) { await g.move(a.px + (o.px - a.px) * i / N, a.py + (o.py - a.py) * i / N); await g.step(1.2 / N); const n = await g.ev(() => clouds.length); if (tm === null && n < bA.length) { tm = i * 1.2 / N } tr.push(n) } await g.up(o.px, o.py);
    const sq = []; for (let i = 0; i < 36; i++) { await g.step(1 / 30); const q = (await C(g)).sort((p, q) => q.m - p.m)[0]; sq.push([q.R, q.sq]) }
    out.merge = { before: bA, picked: [a.id, o.id], tMerge: tm, sq, after: (await C(g)) };
    const taps = []; for (let i = 0; i < 3; i++) { const c = (await g.clouds()).sort((p, q) => q.m - p.m)[0]; const b = (await C(g)).find(q => q.id === c.id); await mode(g, 'B' + i); await g.tap(c.px, c.py, .12); await g.step(.7); taps.push({ before: b, after: (await C(g)).find(q => q.id === c.id), cnt: await g.ev(id => __cnt[__mode + '|' + id], c.id) }) } await mode(g, 'Btail'); await g.step(1.5); taps.push({ tail: await g.ev(() => ({ ...__cnt })) }); out.taps3 = taps;
    // 続けて、間を置いて（1.5秒おき）絞りきるまで
    const more = []; for (let i = 0; i < 40; i++) { const c = (await g.clouds()).sort((p, q) => q.m - p.m).find(q => q.id === (out.big = out.big || q.id)); if (!c) break; await mode(g, 'M' + i); await g.tap(c.px, c.py, .12); await g.step(1.4); const s = (await C(g)).find(q => q.id === c.id); if (!s) { more.push('gone'); break } more.push([s.m, s.R, s.n, (await g.ev(id => (__cnt[__mode + '|' + id] || [])[4], c.id))]); if (s.m <= .625) break } out.untilFloor = more; await g.browser.close() }
  // C: 合体してから、間を置いた1回目の絞り（小さい雲と同じ条件：1.5秒数える）
  for (const [name, ka, kb] of [['rain+petal', 1, 0], ['rain+snow', 1, 2], ['petal+snow', 0, 2]]) { const g = await mk(19); await g.step(.4); const r = await g.ev(([ka, kb]) => { const f = k => clouds.filter(c => c.q[k] === 1).sort((p, q) => q.m - p.m)[0]; const a = f(ka), b = f(kb); const s = { a: [a.m, a.R], b: [b.m, b.R] }; mergeC(a, b); return { ...s, id: a.id } }, [ka, kb]); await g.step(1.6); const c = (await g.clouds()).find(q => q.id === r.id); const b = (await C(g)).find(q => q.id === r.id); await mode(g, 'C'); await g.tap(c.px, c.py, .12); await g.step(1.5); out[name] = { ...r, before: b, after: (await C(g)).find(q => q.id === r.id), cnt: await g.ev(id => __cnt[__mode + '|' + id], r.id) }; await g.browser.close() }
  fs.writeFileSync(path.join(__dirname, 'logic.json'), JSON.stringify(out)); console.log(JSON.stringify(out, null, 0));
})().catch(e => { console.error(e); process.exit(1) });
