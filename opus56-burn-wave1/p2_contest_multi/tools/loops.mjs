// 縦画面の通しと、2周目・3周目の完走（約1分）。使い方: ./loops <html> <出力フォルダ>
import fs from 'fs'; import { launch, open, sheet } from './lib.mjs';
const [html, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const b = await launch(); const R = {}, err = [];
const run = async (name, { w, h, skip = 0, seed = 7 }) => { const P = await open(b, html, { w, h, seed }); await P.ready(); await P.pause(true); await P.adv(1); const W = Date.now(); let sim = 1, n = 0, best = -1, at = 1, stall = 0, stallP = 0, loop0 = (await P.state()).loops || 0, off = 0; const step = async s => { sim += s; await P.adv(s); }; const shots = []; let nextP = 0; const LIM = +(process.env.P2_LIM || 52000);
  const shot = async () => { const f = `${out}/_${name}${shots.length}.jpg`; await P.settle(80); await P.shot(f); shots.push(f); };
  // skip 周ぶんは撮影なしで早送り
  while (Date.now() - W < LIM && n < 900) { const st = await P.state(); const done = st.loops - loop0; if (done > skip || (done === skip && st.finished)) { if (st.finished) { await step(4); await shot(); } break; }
    if (st.progress < best - 0.3) { best = -1; at = sim; } if (st.progress > best + 1e-4) { best = st.progress; at = sim; } else if (!st.finished && sim - at > stall) { stall = sim - at; stallP = best; }
    if (done === skip && st.progress >= nextP) { await shot(); nextP = st.progress + 0.1; }
    const ts = await P.targets(); const t = ts[n % 7 === 6 ? Math.min(1, ts.length - 1) : 0]; if (t) { if (t.x < 0 || t.y < 0 || t.x > w || t.y > h) off++; await P.act(t, step); } await step(st.finished ? 0.9 : 0.35); n++; }
  const st = await P.state(); R[name] = { 完走: (st.loops - loop0) === skip && st.finished || (st.loops - loop0) > skip, 周: st.loops - loop0, progress: +(+st.progress).toFixed(3), simSec: Math.round(sim), 手数: n, 最長の停滞秒: Math.round(stall), 停滞した進行: +stallP.toFixed(2), 画面外の操作点: off, 実時間打切: Date.now() - W >= LIM }; err.push(...P.log.errors.map(e => name + ': ' + e)); sheet(shots, `${out}/${name}.jpg`, w < h ? 6 : 4, w < h ? 300 : 480); shots.forEach(f => fs.unlinkSync(f)); await P.ctx.close(); };
const which = process.argv[4]; const J = { 縦: { w: 390, h: 844 }, '2周目': { w: 1024, h: 768, skip: 1 }, '3周目': { w: 1024, h: 768, skip: 2 }, 横長: { w: 844, h: 390 } };
await Promise.all(Object.entries(J).filter(([k]) => !which || which.split(',').includes(k)).map(([k, v]) => run(k, v))); await b.close();
fs.writeFileSync(`${out}/loops${which ? '_' + which : ''}.json`, JSON.stringify({ R, err }, null, 1)); for (const k in R) console.log(k, JSON.stringify(R[k])); console.log('エラー', [...new Set(err)].slice(0, 3));
