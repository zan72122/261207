// 割る係。同じスレッドですぐ割る now() と、裏方スレッドに頼む later() を、同じ形の結果で返す。
//   const fr = createFracturer();
//   const shape = rockOf(seed, {radius, level, ...});   // makeRock と同じ物。裏方で作り直すための種と設定が付く
//   fr.warm(shape, {n, seed, cavity});                  // 段階の読み込み時：裏方に岩の形を覚えさせ、1回試し割りして計算を温める（結果は捨てる）
//   fr.later(shape, {n, seed, impact, focus, cavity}, {urgent:true}).then(f => ...)
// 裏方のプログラムは build が __WORKER_SRC__ に文字列で埋めこむ。無い・禁止・応答なしのときは、自動で同じスレッドに切りかわる。
import { makeRock } from './rockshape.js';
import { fracture } from './voronoi.js';

export function rockOf(seed, opts = {}) { const s = makeRock(seed, opts); s.spec = { seed, rock: { ...opts } }; return s; }

const SRC = typeof __WORKER_SRC__ === 'string' ? __WORKER_SRC__ : '';
const READY_MS = 4000, JOB_MS = 3000; // 起動・1件の返事をここまで待つ。過ぎたら同じスレッドで割る
const URGENT_MS = 350;                // 急ぎの1件がこれだけ返らなければ、同じスレッドが肩代わりする
const clock = () => performance.now();

export function createFracturer({ worker = true } = {}) {
  let w = null, url = '', mode = 'main', ready = false, dead = false, seq = 0, timer = 0, ticking = false;
  const queue = []; let cur = null; // 裏方へ渡すのは1件ずつ。急ぎの1件が、先読みの列に待たされない
  const stats = { now: 0, worker: 0, main: 0, rescue: 0, fallback: '' };

  const run = (shape, opts) => { const t = clock(), f = fracture(shape, opts); f.ms = clock() - t; return f; };
  const now = (shape, opts) => { stats.now++; return run(shape, opts); };

  // 期限。アプリが裏に回って時計だけ進んだ場合に見捨てないよう、一度だけ猶予をおく
  const watch = (why, ms, again = true) => { clearTimeout(timer); timer = setTimeout(() => (again ? watch(why, 500, false) : giveUp(why)), ms); };
  function giveUp(why) { // 裏方をあきらめる。頼んであった分は同じスレッドで続ける
    if (mode === 'main') return;
    mode = 'main'; ready = false; stats.fallback = why; clearTimeout(timer);
    if (w) { w.onmessage = w.onerror = w.onmessageerror = null; w.terminate(); w = null; }
    if (url) { URL.revokeObjectURL(url); url = ''; }
    if (cur) { queue.unshift(cur); cur = null; }
    pump();
  }
  function pump() {
    if (dead || cur || !queue.length) return;
    if (mode === 'main') { // 1件ごとに描画へ手番をゆずる
      if (ticking) return;
      ticking = true;
      setTimeout(() => {
        ticking = false;
        const j = queue.shift();
        if (j && !dead && !j.done) { try { if (j.warm) { if (j.opts) fracture(j.shape, j.opts); j.ok(null); } else { stats.main++; j.ok(run(j.shape, j.opts)); } } catch (e) { j.no(e); } }
        pump();
      }, 0);
      return;
    }
    if (!ready) return;
    do cur = queue.shift(); while (cur && cur.done);
    if (!cur) { cur = null; return; }
    const { seed, rock } = cur.shape.spec;
    w.postMessage({ id: cur.id, seed, rock, opts: cur.opts, warm: cur.warm });
    watch('timeout', JOB_MS);
  }
  function add(shape, opts, warm, urgent) {
    if (dead) return Promise.reject(new Error('disposed'));
    // 種と設定の付いていない岩は裏方で作り直せないので、同じスレッドで割る
    if (mode !== 'main' && !shape.spec) return warm ? Promise.resolve(null) : new Promise((ok, no) => setTimeout(() => { try { stats.main++; ok(run(shape, opts)); } catch (e) { no(e); } }, 0));
    return new Promise((ok, no) => {
      const j = { id: ++seq, shape, opts, warm, urgent, done: false };
      j.ok = (v) => { if (!j.done) { j.done = true; clearTimeout(j.rescue); ok(v); } }; j.no = (e) => { if (!j.done) { j.done = true; clearTimeout(j.rescue); no(e); } };
      if (urgent && mode !== 'main') j.rescue = setTimeout(() => { if (dead || j.done) return; stats.rescue++; try { j.ok(run(shape, opts)); } catch (e) { j.no(e); } }, URGENT_MS);
      if (urgent) { let i = 0; while (i < queue.length && queue[i].urgent) i++; queue.splice(i, 0, j); } else queue.push(j);
      pump();
    });
  }

  if (worker && SRC && typeof Worker !== 'undefined' && typeof Blob !== 'undefined') {
    try {
      url = URL.createObjectURL(new Blob([SRC], { type: 'text/javascript' }));
      w = new Worker(url); mode = 'worker';
      w.onerror = (e) => { if (e && e.preventDefault) e.preventDefault(); giveUp('error'); };
      w.onmessageerror = () => giveUp('message');
      w.onmessage = ({ data: m }) => {
        if (m.ready) { ready = true; clearTimeout(timer); URL.revokeObjectURL(url); url = ''; pump(); return; }
        if (!cur || m.id !== cur.id) return;
        clearTimeout(timer); const j = cur; cur = null; pump();
        if (m.err) { if (j.warm) j.ok(null); else try { stats.main++; j.ok(run(j.shape, j.opts)); } catch (e) { j.no(e); } return; }
        if (m.f) { stats.worker++; m.f.ms = m.ms; m.f.made = m.made; }
        j.ok(m.f);
      };
      watch('no-start', READY_MS);
    } catch { mode = 'worker'; giveUp('blocked'); }
  }
  return {
    now,
    later: (shape, opts, { urgent = false } = {}) => add(shape, opts, false, urgent),
    warm: (shape, opts = null) => add(shape, opts, true, false),
    dispose() { dead = true; clearTimeout(timer); if (w) w.terminate(); w = null; if (url) URL.revokeObjectURL(url); url = ''; queue.length = 0; cur = null; },
    get mode() { return mode; }, get ready() { return mode === 'main' || ready; }, get pending() { return queue.length + (cur ? 1 : 0); }, stats,
  };
}
