// ブラウザの中で測る部分。1つの関数＝まっさらなページ1枚（JIT が温まっていない状態から始めるため）
import { createFracturer, rockOf } from '../../src/core/fracturer.js';
import { octTable } from '../../src/core/rockshape.js';
import { SIZES, STAGE, DIRS6, surf, tapDir, optA, optB, stat, med, bytes, gpuBytes, rng } from './common.js';
const T = () => performance.now(), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ready = async (fr) => { while (!fr.ready) await wait(5); };
const stage = () => STAGE.map((z, i) => ({ z, seed: 100 + i, s: rockOf(100 + i, SIZES[z].rock) }));
const L = {
  // 1. 温まっていない1回目のタップ。岩の形だけ作ってから割る
  async cold({ z, warm }) {
    const rocks = stage(), q = z === 'G' ? { z, s: rockOf(7, SIZES.G.rock) } : rocks.find((k) => k.z === z), r = rng(3), fr = createFracturer(); await ready(fr);
    if (warm) { await Promise.all(rocks.map((k) => fr.warm(k.s, optA(k.z, k.seed)))); if (z === 'G') for (let i = 0; i < 2; i++) await fr.warm(q.s, optA('G', i)); }
    let t = T(); await fr.later(q.s, optB(z, 1, surf(q.s, tapDir(r))), { urgent: true }); const later = T() - t;
    const now = []; for (let i = 0; i < 12; i++) { t = T(); fr.now(q.s, optB(z, 2 + i, surf(q.s, tapDir(r)))); now.push(+(T() - t).toFixed(2)); }
    return { later: +later.toFixed(2), now };
  },
  // 2. 温まったあとの、その場計算と、裏方との受け渡し
  async warm({ reps }) {
    const fr = createFracturer(); await ready(fr); const out = {}, r = rng(11);
    for (const z of ['S', 'M', 'L', 'G']) {
      const s = rockOf(21, SIZES[z].rock), k = z === 'G' ? Math.ceil(reps / 2) : reps, B = [], A = [], post = [], rtt = [], calc = [], pass = [], busy = [], busyCalc = [], clone = [], move = [];
      const ob = (i) => optB(z, 1000 + i, surf(s, tapDir(r)));
      for (let i = 0; i < 6; i++) { fr.now(s, ob(i)); await fr.later(s, ob(i)); }
      let f; for (let i = 0; i < k; i++) { const o = ob(i); let t = T(); f = fr.now(s, o); B.push(T() - t); t = T(); fr.now(s, optA(z, 2000 + i)); A.push(T() - t); if (i % 5 === 4) await wait(0); }
      for (let i = 0; i < k; i++) { const o = ob(i), t = T(), p = fr.later(s, o, { urgent: true }); post.push(T() - t); f = await p; const e = T() - t; rtt.push(e); calc.push(f.ms); pass.push(e - f.ms); }
      // 画面が毎コマ 8ms 使っている最中（60コマ/秒の想定）に頼む
      let on = true; (async () => { while (on) { const t = T(); while (T() - t < 8); await wait(Math.max(0, 16.7 - (T() - t))); } })();
      for (let i = 0; i < Math.min(k, 16); i++) { await wait(3 + (i * 7) % 13); const t = T(); f = await fr.later(s, ob(i), { urgent: true }); busy.push(T() - t); busyCalc.push(f.ms); }
      on = false; await wait(20);
      // 配列を写して渡すのと、持ち主を移して渡すのとの差
      for (let i = 0; i < 12; i++) { f = fr.now(s, ob(i)); let t = T(); structuredClone(f); clone.push(T() - t); t = T(); structuredClone(f, { transfer: [f.position.buffer, f.normal.buffer, f.edge.buffer, f.id.buffer, f.index.buffer] }); move.push(T() - t); }
      const mk = []; for (let i = 0; i < 10; i++) { const t = T(); const q = rockOf(400 + i, SIZES[z].rock); octTable(q); mk.push(T() - t); }
      out[z] = { n: SIZES[z].n, 岩の形を作る: stat(mk), その場_たたいた点中心: stat(B), 事前_均一: stat(A), 頼む瞬間: stat(post), 往復: stat(rtt), うち計算: stat(calc), うち受け渡し: stat(pass), 画面が忙しいときの往復: stat(busy), 写して渡す: stat(clone), 移して渡す: stat(move) };
    }
    out.mode = fr.mode; fr.dispose(); return out;
  },
  // 3. 読み込み：12個ぶん。A と C を、同じスレッドで一気に／裏方で
  async load() {
    const out = {}; let t = T(); const rocks = stage(); rocks.forEach((q) => octTable(q.s)); out.岩の形12個 = T() - t;
    const c = (q, i) => optB(q.z, q.seed * 10 + i, surf(q.s, DIRS6[i]));
    t = T(); const A = rocks.map((q) => fr0.now(q.s, optA(q.z, q.seed))); out.A同じスレッド = T() - t;
    t = T(); const C = rocks.map((q) => DIRS6.map((_, i) => fr0.now(q.s, c(q, i)))); out.C同じスレッド = T() - t;
    const run = async (jobs) => { const fr = createFracturer(); let gap = 0, last = T(), on = true; const ch = new MessageChannel(); ch.port1.onmessage = () => { const n = T(); gap = Math.max(gap, n - last); last = n; if (on) ch.port2.postMessage(0); }; ch.port2.postMessage(0); const t0 = T(); await Promise.all(jobs.map(([s, o]) => fr.later(s, o))); const e = T() - t0; on = false; const mode = fr.mode; fr.dispose(); return { 全部: +e.toFixed(1), 画面の止まりの最大: +gap.toFixed(1), mode }; };
    out.A裏方 = await run(rocks.map((q) => [q.s, optA(q.z, q.seed)])); out.C裏方 = await run(rocks.flatMap((q) => DIRS6.map((_, i) => [q.s, c(q, i)])));
    const g = rockOf(7, SIZES.G.rock); t = T(); const Ga = fr0.now(g, optA('G', 7)); out.大晶洞A同じスレッド = T() - t;
    for (const k in out) if (typeof out[k] === 'number') out[k] = +out[k].toFixed(1);
    // 大きさ：ArrayBuffer の合計と、GPU へ送る量
    const kb = (b) => +(b / 1024).toFixed(1), per = {}; for (const z of ['S', 'M', 'L']) { const i = STAGE.indexOf(z); per[z] = { 割る前の岩KB: kb(bytes({ p: rocks[i].s.pos, n: rocks[i].s.nrm })), A_KB: kb(bytes(A[i])), B_KB: kb(bytes(C[i][0])), C_KB: kb(bytes(C[i])), GPUへ_KB: kb(gpuBytes(C[i][0])), 頂点: C[i][0].vertexCount, 三角形: C[i][0].index.length / 3 }; }
    const Gb = fr0.now(g, optB('G', 7, surf(g, [0, 1, 0]))); per.G = { 割る前の岩KB: kb(bytes({ p: g.pos, n: g.nrm })), A_KB: kb(bytes(Ga)), B_KB: kb(bytes(Gb)), C_KB: kb(bytes(Gb) * 6), GPUへ_KB: kb(gpuBytes(Gb)), 頂点: Gb.vertexCount, 三角形: Gb.index.length / 3 };
    const all = C.map((v) => v[0]);
    return { 読み込み: out, 岩1個: per, 段階12個: { A_KB: kb(bytes(A)), B_最後まで割ったとき_KB: kb(bytes(all)), C_KB: kb(bytes(C)), GPUへ_AかB_KB: kb(all.reduce((a, f) => a + gpuBytes(f), 0)), GPUへ_Cを全部送る_KB: kb(C.flat().reduce((a, f) => a + gpuBytes(f), 0)) } };
  },
  // 4. 破片の数を増やすと（中の岩・網目は同じ）
  async sweep({ reps }) {
    const s = rockOf(33, SIZES.M.rock), r = rng(5), out = {}; for (let i = 0; i < 10; i++) fr0.now(s, { n: 50, seed: i, impact: surf(s, tapDir(r)) });
    for (const n of [10, 25, 50, 75, 100, 150, 200, 250]) { const a = []; for (let i = 0; i < reps; i++) { let t = T(); fr0.now(s, { n, seed: 60 + i, impact: surf(s, tapDir(r)), focus: 0.5 }); a.push(T() - t); if (i % 4 === 3) await wait(0); } out[n] = stat(a); }
    return out;
  },
  // 5. 連鎖：4個がほぼ同時に割れる（いちばんきびしい場合）。同じスレッドなら、そのぶん画面が止まる
  async chain() {
    const fr = createFracturer(); await ready(fr); const r = rng(8), rocks = stage().slice(5, 9).concat(stage().slice(9)); for (let i = 0; i < 6; i++) for (const q of rocks) await fr.later(q.s, optB(q.z, i, surf(q.s, tapDir(r))));
    const pick = [rocks[0], rocks[4], rocks[1], rocks[5]], last = [], sync = [];
    for (let k = 0; k < 12; k++) { let t = T(); await Promise.all(pick.map((q) => fr.later(q.s, optB(q.z, 90 + k, surf(q.s, tapDir(r))), { urgent: true }))); last.push(T() - t); if (k > 2) { t = T(); pick.forEach((q) => fr.now(q.s, optB(q.z, 90 + k, surf(q.s, tapDir(r))))); sync.push(T() - t); } else pick.forEach((q) => fr.now(q.s, optB(q.z, k, surf(q.s, tapDir(r))))); }
    // 先読み（C の72件）の最中に、急ぎの1件が割りこめるか
    const pre = stage(); const ps = pre.flatMap((q) => DIRS6.map((d, i) => fr.later(q.s, optB(q.z, i, surf(q.s, d))))), cut = []; for (let k = 0; k < 6; k++) { const t = T(); await fr.later(rocks[0].s, optB('M', 300 + k, surf(rocks[0].s, [0, 1, 0])), { urgent: true }); cut.push(T() - t); await wait(4); } await Promise.all(ps); fr.dispose();
    return { 四つ同時_裏方で最後の1個が届くまで: stat(last), 四つ同時_同じスレッドの止まり: stat(sync), 先読み中の急ぎ1件: stat(cut) };
  },
  // 6. GPU へ送る時間（この箱は CPU 描画なので参考値）
  async upload() {
    const gl = document.createElement('canvas').getContext('webgl2'), out = {}, r = rng(4); if (!gl) return null;
    for (const z of ['S', 'M', 'L', 'G']) { const s = rockOf(21, SIZES[z].rock), a = []; for (let i = 0; i < 8; i++) { const f = fr0.now(s, optB(z, i, surf(s, tapDir(r)))), bs = []; const t = T(); for (const [k, tg] of [['position', gl.ARRAY_BUFFER], ['normal', gl.ARRAY_BUFFER], ['edge', gl.ARRAY_BUFFER], ['id', gl.ARRAY_BUFFER], ['index', gl.ELEMENT_ARRAY_BUFFER]]) { const b = gl.createBuffer(); bs.push(b); gl.bindBuffer(tg, b); gl.bufferData(tg, f[k], gl.STATIC_DRAW); } gl.finish(); a.push(T() - t); bs.forEach((b) => gl.deleteBuffer(b)); } out[z] = stat(a); }
    return out;
  },
};
const fr0 = createFracturer({ worker: false });
window.__run = (name, arg) => L[name](arg || {}); window.__iso = self.crossOriginIsolated; window.__done = true;
