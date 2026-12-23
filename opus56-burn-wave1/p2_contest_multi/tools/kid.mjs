// 雑な子どもの模擬（約1分）。おすすめ操作の座標を大きくずらし、でたらめも混ぜる。使い方: ./kid <html> <出力フォルダ>
// 雑=ずれ±45px＋でたらめ35% / タップだけ / なぞりだけ / ゆっくり=2.5秒に1回・ずれ±30px
import fs from 'fs'; import { launch, open } from './lib.mjs';
const [html, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const b = await launch(); const R = {}, err = [];
const kid = (name, { seed, noise, rnd, gap, only }) => (async () => { const P = await open(b, html, { seed }); await P.ready(); await P.pause(true); await P.adv(1); let s = seed * 7919 + 13; const r = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; const cl = (v, m) => Math.max(4, Math.min(m - 4, v));
  let sim = 1, n = 0, best = -1, at = 1, stall = 0, stallP = 0; const step = async x => { sim += x; await P.adv(x); }; const w = Date.now(); let st = await P.state();
  while (!st.finished && Date.now() - w < 48000 && sim < 400) { const ts = await P.targets(); let t = ts[Math.floor(r() * Math.min(2, ts.length))]; if (!t || r() < rnd) t = r() < 0.5 ? { kind: 'tap', x: r() * P.w, y: r() * P.h } : { kind: 'drag', x: r() * P.w, y: r() * P.h, path: [[r() * P.w, r() * P.h]], ms: 400 };
    const j = p => [cl(p[0] + (r() * 2 - 1) * noise, P.w), cl(p[1] + (r() * 2 - 1) * noise, P.h)]; const [x, y] = j([t.x, t.y]); let path = (t.path || []).map(j);
    if (only === 'tap') t = { kind: 'tap' }; else if (only === 'drag' && t.kind === 'tap') { t = { kind: 'drag', ms: 350 }; path = [[cl(x + (r() * 2 - 1) * 160, P.w), cl(y + (r() * 2 - 1) * 90, P.h)]]; }
    await P.act({ ...t, x, y, path }, step); await step(gap * (0.6 + r() * 0.8)); n++; st = await P.state(); if (st.progress > best + 1e-4) { best = st.progress; at = sim; } if (sim - at > stall) { stall = sim - at; stallP = best; } }
  R[name] = { finished: st.finished, progress: +(+st.progress).toFixed(3), simSec: Math.round(sim), 手数: n, 最長の停滞秒: Math.round(stall), 停滞した進行: +stallP.toFixed(2), 打ち切り: st.finished ? '' : Date.now() - w >= 48000 ? '実時間' : 'ゲーム内400秒' }; err.push(...P.log.errors); if (!st.finished) await P.shot(`${out}/${name}_end.jpg`); await P.ctx.close(); })();
await Promise.all([kid('雑', { seed: 3, noise: 45, rnd: 0.35, gap: 0.6 }), kid('タップだけ', { seed: 4, noise: 25, rnd: 0.15, gap: 0.7, only: 'tap' }), kid('なぞりだけ', { seed: 5, noise: 25, rnd: 0.15, gap: 0.7, only: 'drag' }), kid('ゆっくり', { seed: 6, noise: 30, rnd: 0.2, gap: 2.5 })]);
await b.close(); fs.writeFileSync(out + '/kid.json', JSON.stringify({ R, err }, null, 1)); for (const k in R) console.log(k, JSON.stringify(R[k])); console.log('エラー', err.slice(0, 3));
