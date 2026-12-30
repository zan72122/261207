// 共通部品（ページ側）。操作列の読みとり役と、健全性の見張り役。
(() => {
  const K = window.__K, A = () => window.__ADAPTER, { hand } = K; const missed = [];
  // 場所の書き方： 'straw' のような名前 ／ [0.5, 0.3] のような画面に対する割合 ／ {x, y}
  const place = (p, rnd) => { if (typeof p === 'string') { const q = A().find(p, rnd); if (!q) missed.push(p); return q; } if (Array.isArray(p)) return { x: p[0] * innerWidth, y: p[1] * innerHeight }; return p; };
  // 1つの操作を、1コマごとの指の動きに直す
  function* op(o, id, rnd) {
    const n = s => Math.max(1, Math.round(s * 60));
    if (o.wait != null) { for (let i = 0; i < n(o.wait); i++) yield; return; }
    if (o.until) { for (let i = 0; i < n(o.max || 120); i++) { const s = A().state(); if (Object.entries(o.until).every(([k, v]) => s[k] >= v)) return; yield; } missed.push('待っても来ない: ' + JSON.stringify(o.until)); return; }
    if (o.tap != null) { for (let k = 0; k < (o.times || 1); k++) { const p = place(o.tap, rnd); if (p) hand.press(id, p.x, p.y); for (let i = 0; i < n(o.sec || .08); i++) yield; hand.lift(id, o.end); for (let i = 0; i < n(o.gap || .12); i++) yield; } return; }
    if (o.hold != null) { const p = place(o.hold, rnd); if (p) hand.press(id, p.x, p.y); for (let i = 0; i < n(o.sec || 1); i++) yield; if (o.end !== 'none') hand.lift(id, o.end); return; }
    if (o.drag) { const a = place(o.drag[0], rnd); if (!a) return; hand.press(id, a.x, a.y); const P = [a, ...o.drag.slice(1).map(q => place(q, rnd)).filter(Boolean)], N = n(o.sec || 1); for (let i = 1; i <= N; i++) { const u = i / N * (P.length - 1), k = Math.min(P.length - 2, Math.floor(u)), f = u - k; if (P.length > 1) hand.move(id, P[k].x + (P[k + 1].x - P[k].x) * f, P[k].y + (P[k + 1].y - P[k].y) * f); yield; } if (o.end !== 'none') hand.lift(id, o.end); return; }
    if (o.mash) { for (let i = 0; i < n(o.sec || 3); i++) { const per = Math.round(60 / o.mash); if (i % per === 0) { hand.lift(id); hand.press(id, rnd() * innerWidth, rnd() * innerHeight); } if (i % per === Math.min(4, per - 1)) hand.lift(id); yield; } hand.lift(id); return; }
    if (o.together) { const G = o.together.map((ops, k) => seq(ops, id * 10 + k, rnd)); let live = true; while (live) { live = false; for (const g of G) if (!g.next().done) live = true; if (live) yield; } return; }
    if (o.hide != null) { hideFor(o.hide); yield; return; }
    throw new Error('知らない操作: ' + JSON.stringify(o));
  }
  function* seq(ops, id, rnd) { for (const o of ops) yield* op(o, id, rnd); }
  function hideFor(sec) { // ほかのアプリへ切りかえて、もどる
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); K.guard(() => document.dispatchEvent(new Event('visibilitychange')));
    K.clk.now += sec * 1000; hand.down.clear(); // 画面を離れた指は、もう何も送ってこない
    delete document.hidden; delete document.visibilityState; K.guard(() => document.dispatchEvent(new Event('visibilitychange')));
  }

  // ── 見張り役：約束が破れて、1秒たっても直らなければ「破綻」とする（一瞬のずれは数えない） ──
  function watcher() {
    const a = A(), bad = new Map(), found = []; let prev = a.state(), max = {}; const L = a.limits || {};
    const see = (id, detail, now) => { if (!bad.has(id)) bad.set(id, { id, from: now, detail }); const b = bad.get(id); b.last = now; if (!b.told && now - b.from >= 1) { b.told = true; found.push({ id, at: +b.from.toFixed(2), detail: b.detail }); } };
    const look = deep => {
      const now = K.T.frames / 60, s = a.state(), seen = new Set(); const hit = (id, d) => { seen.add(id); see(id, d, now); };
      for (const r of a.rules || []) { let v; try { v = r.ok(); } catch (e) { v = '確かめの途中で例外: ' + e; } if (v !== true) hit(r.id, String(v)); }
      for (const k of a.counters || []) if (s[k] < prev[k]) { hit(`数が減った: ${k}`, `${prev[k]} → ${s[k]}`); found.push({ id: `数が減った: ${k}`, at: +now.toFixed(2), detail: `${prev[k]} → ${s[k]}` }); }
      for (const [k, v] of Object.entries(L)) { max[k] = Math.max(max[k] || 0, s[k]); if (s[k] > v) hit(`上限こえ: ${k}`, `${s[k]} > ${v}`); }
      for (const k in s) if (typeof s[k] === 'number' && !Number.isFinite(s[k])) hit('数でない値: ' + k, String(s[k]));
      if (deep && a.roots) for (const b of K.badNumbers(a.roots(), '')) { const id = '数でない値: ' + b.split(' = ')[0]; hit(id, b); bad.get(id).deep = true; }
      for (const [id, b] of bad) if (!seen.has(id) && (deep || !b.deep)) bad.delete(id); prev = s; // 深い見回りで見つけた物は、つぎの深い見回りまで覚えておく
    };
    return { look, found, max };
  }

  // 操作列を実行する。plain: true なら、同じ長さだけ何もせずに待つ（比べる相手）
  async function play(ops, { frames = null, idle = false, seed = 1, watch = null, id = 1, from = 0 } = {}) {
    const rnd = K.mulberry(seed * 7331 + 5), g = seq(ops, id, rnd); let i = 0;
    for (; ; i++) { if (frames != null && i >= frames) break; if (!idle && g.next().done) break; await K.frame(); if (watch && i % 6 === 0) watch.look(i % 60 === 0); if (i % 1500 === 1499) await K.rest(); } return i;
  }
  const diff = (a, b) => { const o = {}; for (const k in b) { const d = (b[k] || 0) - (a[k] || 0); if (d) o[k] = +d.toFixed(3); } return o; };
  window.__OPS = { play, watcher, missed, seq, op, place, diff, hideFor };
})();
