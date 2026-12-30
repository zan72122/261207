// 裏方スレッド：岩を種と設定から作り直して割る。結果の大きな配列は写さずに渡す（transfer）
// 受け取り {id, seed, rock, opts} / {id, seed, rock, opts?, warm:true}（慣らし。結果は返さない）   返し {id, f, ms, made} / {id, err}
import { makeRock } from './core/rockshape.js';
import { fracture } from './core/voronoi.js';

const KEEP = 32, shapes = new Map(); // 作った岩は、新しい順に少しだけ覚えておく
function shapeOf(seed, rock) {
  const k = seed + JSON.stringify(rock || {});
  let s = shapes.get(k);
  if (s) shapes.delete(k); else s = makeRock(seed, rock);
  shapes.set(k, s);
  if (shapes.size > KEEP) shapes.delete(shapes.keys().next().value);
  return s;
}
// 大きな配列だけを transfer の一覧へ。使い回しの入れ物の一部なら、渡す前に写しを取る
export function pack(f) {
  const list = [];
  for (const k in f) {
    const a = f[k];
    if (!ArrayBuffer.isView(a)) continue;
    if (a.byteLength !== a.buffer.byteLength) f[k] = a.slice();
    list.push(f[k].buffer);
  }
  return list;
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  self.onmessage = (e) => {
    const { id, seed, rock, opts, warm } = e.data;
    try {
      const t0 = performance.now(), s = shapeOf(seed, rock), t1 = performance.now();
      if (warm) { if (opts) fracture(s, opts); self.postMessage({ id, f: null, ms: performance.now() - t1, made: t1 - t0 }); return; }
      const f = fracture(s, opts), t2 = performance.now(), list = pack(f);
      self.postMessage({ id, f, ms: t2 - t1, made: t1 - t0 }, list);
    } catch (err) { self.postMessage({ id, err: String((err && err.message) || err) }); }
  };
  self.postMessage({ ready: true });
}
