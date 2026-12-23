// D06 数値だけの実験（描画しない・原作は書き換えない。ページ内で状態を巻き戻して身ぶりを比べる）
const { open } = require('../../../tools/cap.cjs'); const path = require('path'), fs = require('fs');
(async () => {
  const g = await open({ file: path.resolve(__dirname, process.argv[3]||'../../../original/index.html'), out: __dirname, seed: 16, fps: 10 });
  const mode = process.argv[2] || 'all';
  const r = await g.ev((mode) => {
    const R = { info: {}, rows: [], merge: [] };
    // drop を数える
    let cnt = { all: 0, own: 0, ownIdle: 0 }, curC = null; const _d = window.drop; window.drop = function (c, n) { cnt.all++; if (c === curC || curC && c.id === curC.id) { if (n) cnt.ownIdle++; else cnt.own++ } return _d(c, n) };
    const step = n => { __vt += n * 1000 / 60; __game.step(n, 1 / 60) };
    step(90); camera();
    const cv = document.getElementById('c');
    const snapC = () => clouds.map(c => ({ ...c, q: [...c.q], p: c.p.map(p => ({ ...p })), grab: null }));
    const S0 = { cl: snapC(), pt: pt.map(p => ({ ...p })), time, spawnT, npcT };
    const back = () => { clouds.length = 0; for (const c of S0.cl) clouds.push({ ...c, q: [...c.q], p: c.p.map(p => ({ ...p })) }); pt.length = 0; for (const p of S0.pt) pt.push({ ...p }); spawnT = S0.spawnT; npcT = 99; ptr.clear(); time = S0.time; W.fill(0) };
    const ev = (t, x, y) => cv.dispatchEvent(new PointerEvent(t, { pointerId: 1, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, bubbles: true, cancelable: true, buttons: 1 }));
    R.info.unit = unit(); R.info.clouds = clouds.map(c => { const s = project(c.x, c.y, c.z); return { id: c.id, t: domT(c), m: +c.m.toFixed(2), R: +c.R.toFixed(2), px: Math.round(s[0]), py: Math.round(s[1]), rx: Math.round((c.R * 1.6 * unit() + 26)), ry: Math.round(c.R * unit() + 30) } });
    const wsum = () => { let s = 0; for (const v of W) s += v; return s };
    // fn(t)->[dx,dy] , dur秒
    const run = (name, idx, fn, dur, after = 2) => {
      back(); camera(); const c = clouds[idx], s = project(c.x, c.y, c.z); curC = c; cnt = { all: 0, own: 0, ownIdle: 0 }; const n0 = clouds.length, m0 = c.m, x0 = c.x; let mw = 0, mp = 0, ms = 0, mtw = 0, me = 0, cx0 = 9, cx1 = -99, emT = 0, firstM = null, minD = 9, maxv = 0;
      const N = Math.round(dur * 60); let fd = null, rubT = 0, e = [0, 0], fallMax = 0, near = clouds.filter(o => o !== c).map(o => Math.hypot(o.x - c.x, (o.y - c.y) * .55) / (o.R + c.R)).sort((a, b) => a - b)[0];
      if (fn) ev('pointerdown', s[0], s[1]);
      let path = 0, lp = [0, 0], ids = clouds.map(o => o.id).join(), done0 = c.id;
      const watch = i => { if (fd === null && cnt.own > 0) fd = +(i / 60).toFixed(2); const q = clouds.find(o => o.id === c.id) || clouds.find(o => o.grab) || c; mw = Math.max(mw, q.wring); mp = Math.max(mp, Math.abs(q.pull)); ms = Math.max(ms, Math.abs(q.sq)); mtw = Math.max(mtw, Math.abs(q.tw)); me = Math.max(me, q.emit); if (q.grab && q.grab.rub) rubT += 1 / 60; if (q.emit > .2) emT += 1 / 60; cx0 = Math.min(cx0, q.x); cx1 = Math.max(cx1, q.x); maxv = Math.max(maxv, Math.abs(q.vx)); fallMax = Math.max(fallMax, pt.filter(p => p.land).length); if (firstM === null && clouds.filter(o => S0.cl.some(z => z.id === o.id)).length < S0.cl.length && !clouds.some(o => o.leave)) firstM = +(i / 60).toFixed(2) };
      for (let i = 1; i <= N; i++) { if (fn && i % 1 === 0) { e = fn(i / N, i / 60); path += Math.hypot(e[0] - lp[0], e[1] - lp[1]); lp = e; ev('pointermove', s[0] + e[0], s[1] + e[1]) } step(1); watch(i) }
      const own1 = cnt.own;
      if (fn) ev('pointerup', s[0] + e[0], s[1] + e[1]);
      for (let i = 1; i <= after * 60; i++) { step(1); watch(N + i) }
      curC = null; ptr.clear();
      return { name, idx, dur, path: Math.round(path), drops: cnt.own, first: fd, rubT: +rubT.toFixed(2), during: own1, spill: cnt.ownIdle, emitSec: +emT.toFixed(2), emitMax: +me.toFixed(2), wring: +mw.toFixed(2), pull: +mp.toFixed(2), sq: +ms.toFixed(2), tw: +mtw.toFixed(2), vx: +maxv.toFixed(1), cx: +(cx1 - cx0).toFixed(2), m: +(c.m - m0).toFixed(3), wet: +wsum().toFixed(1), fallMax, merged: firstM, near: +near.toFixed(2) };
    };
    R.run = 1;
    const tri = (u, n) => { const p = u * n * 4 % 4; return p < 1 ? p : p < 3 ? 2 - p : p - 4 }; // 三角波 -1..1
    const mid = clouds.map((c, i) => [i, c]).filter(([i, c]) => domT(c) === 1).map(([i, c]) => [i, Math.abs(project(c.x, c.y, c.z)[0] - 512)]).sort((a, b) => a[1] - b[1])[0][0]; R.info.mid = mid;
    const nz = (k, a) => t => a * Math.sin(t * 13.7 + k) * .6 + a * Math.sin(t * 23.1 + k * 2) * .4;
    const G = {
      '何もしない(2.8s)': [null, 2.8], 'タップ0.1s': [() => [0, 0], .1], 'タップがぶれた20px/0.3s': [u => [20 * u, 4 * u], .3], 'タップがぶれた30px/0.2s': [u => [30 * u, 8 * u], .2],
      '横±95 4往復2.8s(s06相当)': [u => [95 * tri(u, 4), 0], 2.8], '横±40 4往復2.0s': [u => [40 * tri(u, 4), 0], 2], '横±60 8往復2.8s(速い)': [u => [60 * tri(u, 8), 0], 2.8],
      '横±95 +弧20px(手首の弧)': [u => { const x = tri(u, 4); return [95 * x, 20 * x * x] }, 2.8], '横±95 +弧40px': [u => { const x = tri(u, 4); return [95 * x, 40 * x * x] }, 2.8], '横±95 +手ぶれ±12px': [(u, t) => [95 * tri(u, 4), nz(1, 12)(t)], 2.8], '横±95 +手ぶれ±25px': [(u, t) => [95 * tri(u, 4), nz(1, 25)(t)], 2.8],
      '斜め20度±95': [u => [89 * tri(u, 4), 32 * tri(u, 4)], 2.8], '斜め45度±95': [u => [67 * tri(u, 4), 67 * tri(u, 4)], 2.8], '縦±95': [u => [0, 95 * tri(u, 4)], 2.8], '縦±40': [u => [0, 40 * tri(u, 4)], 2],
      '円 半径30 3周': [u => [30 * Math.sin(u * 6 * Math.PI), 30 * Math.cos(u * 6 * Math.PI) - 30], 2.8], '円 半径60 3周': [u => [60 * Math.sin(u * 6 * Math.PI), 60 * Math.cos(u * 6 * Math.PI) - 60], 2.8],
      '下へ90引いて保つ1.5s': [u => [0, Math.min(1, u * 5) * 90], 1.5], '長押し1.5s': [() => [0, 0], 1.5], '運ぶ 弧(右200・上に40ふくらむ)1s': [u => [200 * u, -40 * Math.sin(u * Math.PI)], 1], '運ぶ 手ぶれ±12': [(u, t) => [200 * u, nz(2, 12)(t)], 1], '運ぶ 行きすぎて戻る': [u => [u < .6 ? 240 * u / .6 : 240 - 60 * (u - .6) / .4, 0], 1.4], '運ぶ 右へ200 1s': [u => [200 * u, 0], 1], '運ぶ 右へ200 下へ30': [u => [200 * u, 30 * u], 1], '運ぶ 右下へ200,60': [u => [200 * u, 60 * u], 1]
    };
    if (mode !== 'merge') for (const k in G) { const a = [0, 1, 2].map(() => run(k, mid, ...G[k])); const o = { ...a[1] }; o.drops3 = a.map(q => q.drops); o.wet3 = a.map(q => q.wet); R.rows.push(o) }
    // 意図しない合体：5つの雲×振幅
    for (const A of [30, 45, 60, 95, 140, 200]) { let hit = 0, n = 0, L = []; for (let i = 0; i < S0.cl.length; i++)for (const sg of [1, -1]) { const q = run('m', i, u => [sg * A * tri(u, 4), 0], 2.8, 1.5); const sx = R.info.clouds[i].px; if (sx < 60 || sx > 964) continue; n++; if (q.merged !== null) { hit++; L.push([i, sg, q.merged]) } } R.merge.push({ A, hit, n, L }) }
    return R;
  }, mode);
  fs.writeFileSync(path.join(__dirname, (process.argv[4]||'num')+'.json'), JSON.stringify({ ...r, errors: g.log.errors }, null, 1));
  console.log(JSON.stringify(r.info)); for (const q of r.rows) console.log(JSON.stringify(q)); for (const q of r.merge) console.log(JSON.stringify(q)); console.log(g.log.errors);
  await g.browser.close();
})();
