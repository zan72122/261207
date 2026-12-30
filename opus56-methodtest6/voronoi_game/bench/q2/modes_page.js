// 動作確認：どの環境でも later() が必ず返り、now() と同じ形になるか
import { createFracturer, rockOf } from '../../src/core/fracturer.js';
const same = (a, b) => { for (const k of ['position', 'normal', 'edge', 'id', 'index']) { if (a[k].length !== b[k].length || a[k].constructor !== b[k].constructor) return k; for (let i = 0; i < a[k].length; i++) if (a[k][i] !== b[k][i]) return k + i; } if (JSON.stringify(a.frags) !== JSON.stringify(b.frags) || JSON.stringify(a.druse) !== JSON.stringify(b.druse)) return 'frags'; return true; };
window.__run = async () => {
  const out = {}, fr = createFracturer(), t0 = performance.now(); let maxGap = 0, last = t0, on = true;
  (function tick() { const t = performance.now(); maxGap = Math.max(maxGap, t - last); last = t; if (on) setTimeout(tick, 0); })();
  const rocks = [rockOf(5, { radius: 0.34, level: 3 }), rockOf(6, { radius: 0.6, level: 4 }), rockOf(7, { radius: 2, level: 5 })];
  const opt = [{ n: 10, seed: 3, impact: [0.1, 0.25, 0.2] }, { n: 25, seed: 4, impact: [0.1, 0.5, 0.3], cavity: 0.4 }, { n: 120, seed: 9, impact: [0.2, 1.6, 0.9], cavity: 0.5 }];
  const order = [], ps = rocks.map((s, i) => fr.later(s, opt[i]).then((f) => { order.push(i); return f; })); const u = fr.later(rocks[1], opt[1], { urgent: true }).then((f) => { order.push('急ぎ'); return f; });
  const fs = await Promise.all(ps); await u; out.first = performance.now() - t0; out.order = order;
  out.same = fs.map((f, i) => same(f, fr.now(rocks[i], opt[i])));
  out.repeat = same(await fr.later(rocks[1], opt[1]), fs[1]); // 2回目も同じか（入れ物の使い回しで壊れないか）
  delete rocks[0].spec; out.noSpec = same(await fr.later(rocks[0], opt[0]), fs[0]);
  let err = 0; const bad = createFracturer(); try { await bad.later(rocks[1], { n: 0, get seeds() { return null; } }); } catch { err = 1; } out.badHandled = err;
  on = false; out.mode = fr.mode; out.stats = { ...fr.stats }; fr.dispose(); bad.dispose(); return out;
};
window.__done = true;
