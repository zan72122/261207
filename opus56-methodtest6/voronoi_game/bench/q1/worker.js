// 裏方スレッド：岩を作っておき、頼まれたら割って配列を渡す。実機ページでは「最初の1回」の測定にも使う
import { cut, coldRun, rock } from './lib.js';
onmessage = (e) => {
  const m = e.data;
  if (m.cold) return postMessage({ cold: coldRun(m.n, m) });
  if (m.prep) { for (let i = 0; i < m.prep; i++) rock(i); for (let i = 0; i < 24; i++) cut(i % m.prep, 40); return postMessage({ ready: 1 }); }
  const a = performance.now(), f = cut(m.i, m.n, undefined, 4, m.salt || 0), ms = performance.now() - a;
  postMessage({ f, ms }, [f.position.buffer, f.normal.buffer, f.edge.buffer, f.id.buffer, f.index.buffer]);
};
