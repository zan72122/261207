// 担当01の部品（ページ側）。意地の悪い指の動かし方と、追加の見張り。core/ops.js と games/m09/adapter.js のあとに使う。
(() => {
  const K = window.__K, A = () => window.__ADAPTER; let G, S, R;
  const root = b => { let n = 0; while (b && b.into && n++ < 50) b = b.into; return b; };

  // ── 指：画面の外の座標・同じ指番号の使い回し・知らせの欠けも、そのまま送れる ──
  const F = new Map(); let nextPid = 5000; const cv = () => document.querySelector('canvas');
  const send = (type, f) => cv().dispatchEvent(new PointerEvent(type, { pointerId: f.pid, pointerType: 'touch', isPrimary: false, clientX: f.x, clientY: f.y, button: type === 'pointermove' ? -1 : 0, buttons: /up|cancel|lost/.test(type) ? 0 : 1, pressure: .5, bubbles: true, cancelable: true, composed: true }));
  const finger = {
    press(id, p, pid) { if (F.size >= 5 && !F.has(id)) return; /* 指は5本まで */ const f = { pid: pid || nextPid++, x: Math.round(p.x), y: Math.round(p.y) }; for (const [k, g] of F) if (g.pid === f.pid) { F.delete(k); K.hand.down.delete('m' + k); } F.set(id, f); K.hand.down.set('m' + id, f); C.presses++; C.maxFingers = Math.max(C.maxFingers, F.size); if (S.climax) C.pressInClimax[Math.min(5, S.climax.t < 1.6 ? 0 : S.climax.t < 6.4 ? 1 : S.climax.t < 11.4 ? 2 : S.climax.t < 14.2 ? 3 : 4)]++; if (S.fuse >= 0) C.pressInFuse++; send('pointerdown', f); },
    move(id, p) { const f = F.get(id); if (!f) return; const x = Math.round(p.x), y = Math.round(p.y); if (x === f.x && y === f.y) return; f.x = x; f.y = y; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) C.movesOutside++; send('pointermove', f); },
    lift(id, how) { const f = F.get(id); if (!f) return; F.delete(id); K.hand.down.delete('m' + id); if (how === 'silent') return; if (how === 'cancel') { C.cancels++; send('pointercancel', f); } else if (how === 'lost') { C.lostOnly++; send('lostpointercapture', f); } else { send('pointerup', f); send('lostpointercapture', f); } },
  };
  // 数えておくもの（どこまで試せたかを、数字で言えるようにする）
  const C = { presses: 0, maxFingers: 0, movesOutside: 0, cancels: 0, lostOnly: 0, hides: 0, hideSec: 0, freezes: 0, resizes: 0, pidReuse: 0, pressInClimax: [0, 0, 0, 0, 0], pressInFuse: 0, twoGrabs: 0, grabMerges: 0, maxMotes: 0, maxFloating: 0, maxSwell: 0, maxWind: 0, maxStray: 0, maxBubble: 0, framesAt88: 0, droppedLamp: 0, stuck: [] };

  // ── 場所：名前・画面の割合（0〜1 の外もよい）・玉の大きさの順位 ──
  const seen = () => S.B.filter(b => !b.into && !b.hero && !b.escort && !b.leave && !b.dead);
  const pos = b => { const s = G.scr([b.x, b.y, b.z]); return { x: s[0], y: s[1] }; };
  function place(p, rnd) {
    if (p == null) return null; if (Array.isArray(p)) return { x: p[0] * innerWidth, y: p[1] * innerHeight };
    if (typeof p === 'object') { if (p.big != null) { const L = seen().sort((a, b) => b.m - a.m); return L[p.big] ? pos(L[p.big]) : null; } if (p.near) return p.near(); return p; }
    if (p === 'heroRaw') return S.climax && !S.climax.b.dead ? pos(S.climax.b) : null; if (p === 'flower') { const L = S.flowers.filter(f => f.bloom > .3 && f.z > 0); for (let i = 0; i < 40 && L.length; i++) { const f = L[rnd() * L.length | 0], s = G.scr([f.x, f.y, f.z]); if (s[0] > 5 && s[1] > 5 && s[0] < innerWidth - 5 && s[1] < innerHeight - 5 && G.pick(s[0], s[1]).k === 'air') return { x: s[0], y: s[1] }; } return null; }
    return A().find(p, rnd);
  }
  const n = s => Math.max(1, Math.round(s * 60));
  const step = (a, b, v) => { const d = Math.hypot(b.x - a.x, b.y - a.y); return d <= v ? { x: b.x, y: b.y } : { x: a.x + (b.x - a.x) / d * v, y: a.y + (b.y - a.y) / d * v }; };

  // 1つの手ぶり。1コマごとに yield する
  function* run(o, id, rnd) {
    if (o.resize) { C.resizes++; const [w, h] = o.resize; Object.defineProperty(window, 'innerWidth', { configurable: true, get: () => w }); Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => h }); dispatchEvent(new Event('resize')); return; }
    if (o.hide != null) { C.hides++; C.hideSec += o.hide; for (const k of [...F.keys()]) { F.delete(k); K.hand.down.delete('m' + k); } window.__OPS.hideFor(o.hide); return; }
    if (o.freeze != null) { C.freezes++; K.clk.now += o.freeze * 1000; return; }
    if (o.reuse) { C.pidReuse++; } const pid = o.reuse ? 7000 + o.reuse : 0;
    if (o.do === 'tap') { for (let k = 0; k < (o.times || 1); k++) { const p = place(o.at, rnd); if (p) finger.press(id, p, pid); for (let i = 0; i < (o.on || 4); i++) yield; finger.lift(id, o.end); for (let i = 0; i < (o.off || 6); i++) yield; } return; }
    if (o.do === 'hold') { const p = place(o.at, rnd); if (!p) return; finger.press(id, p, pid); for (let i = 0; i < n(o.sec); i++) { if (o.shake && i % 4 === 0) finger.move(id, { x: p.x + (rnd() - .5) * o.shake, y: p.y + (rnd() - .5) * o.shake }); yield; } finger.lift(id, o.end); return; }
    if (o.do === 'drag') { const p = place(o.at, rnd); if (!p) return; finger.press(id, p, pid); const v = (o.speed || 14); let c = p; for (const q of o.path) { for (let i = 0; i < 90; i++) { const t = place(q, rnd); if (!t) break; c = step(c, t, v); finger.move(id, c); yield; if (Math.hypot(t.x - c.x, t.y - c.y) < 2) break; } } for (let i = 0; i < n(o.rest || .02); i++) yield; finger.lift(id, o.end); return; }
    if (o.do === 'gather') { // 玉をつかんで、近くの玉へ次々に重ねていく（遊んでいる子の手つき）
      const p = place(o.at || { big: o.rank || 0 }, rnd); if (!p) return; finger.press(id, p, pid); let c = p, tgt = null, hold = 0; const v = o.speed || 12;
      for (let i = 0; i < n(o.sec); i++) { const mine = G.PTR.size && [...G.PTR.values()].find(q => q.b && Math.abs(q.x - c.x) < 2 && Math.abs(q.y - c.y) < 2), me = mine && root(mine.b); if (!tgt || tgt.into || tgt.dead || tgt.leave || tgt.escort || hold++ > 80) { hold = 0; const L = seen().filter(b => b !== me && !b.grab); let best = null, bs = 1e9; for (const b of L) { const q = pos(b), d = Math.hypot(q.x - c.x, q.y - c.y); if (d < bs) { bs = d; best = b; } } tgt = best; } const q = (o.toward && i % 240 > 120 && place(o.toward, rnd)) || (tgt && pos(tgt)); if (q) { c = step(c, q, v); finger.move(id, c); } yield; } finger.lift(id, o.end); return; }
    throw new Error('知らない手ぶり: ' + JSON.stringify(o));
  }
  const cond = w => { const s = A().state(); s.fuse = S.fuse; return Object.entries(w).every(([k, v]) => s[k] >= v); };

  // ── 追加の見張り（新しい約束）。1秒続いたら破綻、という数え方は core の見張り役にまかせる ──
  const NEW = () => [
    { id: '新1 指が残っているあいだ、つかんだ玉は離れない', ok: () => { for (const q of G.PTR.values()) if (q.k === 'bubble' && q.b) { const b = root(q.b); if (!b.hero && !b.dead && !b.escort && !b.leave && !b.grab) return `指は玉（量${b.m}）の上に残っているのに、玉はつかまれていない（指 ${G.PTR.size} 本）`; } return true; } },
    { id: '新2 つかまれた玉には、指がついている', ok: () => { const T = new Set([...G.PTR.values()].filter(q => q.b).map(q => root(q.b))); const L = S.B.filter(b => b.grab && !T.has(b)); return !L.length || `指のない「つかまれた玉」が ${L.length} 個（指 ${G.PTR.size} 本）`; } },
    { id: '新3 溶けこみの相手が、本当にいる', ok: () => { for (const b of S.B) { if (b.eat && (b.eat.dead || b.eat.into !== b || !S.B.includes(b.eat))) return `量${b.m}の玉が、もういない玉（量${b.eat.m}${b.eat.hero ? '・山場の玉' : ''}）を溶かし続けている`; if (b.into && (b.into.dead || !(b.into.eat === b || b.into.q.includes(b)))) return `量${b.m}の玉が、相手のいない溶けこみ中`; } return true; } },
    { id: '新4 溶けこみは5秒以内に終わる', ok: () => { for (const b of S.B) { if (!b.into) { b.__in = 0; continue; } b.__in = b.__in || S.t; if (S.t - b.__in > 5) return `量${b.m}の玉${b.hero ? '（山場の玉）' : ''}が ${(S.t - b.__in).toFixed(1)} 秒、溶けこみ中のまま`; } return true; } },
    { id: '新5 山場の玉は、ほどけるまで描かれている', ok: () => { const c = S.climax; if (!c || c.b.dead) return true; const b = c.b; if (!S.B.includes(b)) return '山場の玉が一覧にいない'; return !(b.into && b.mt >= 0 && b.into.eat === b) || `山場の ${c.t.toFixed(1)} 秒目、山場の玉（量${b.m}）が、つかんだ玉（量${b.into.m}）の中身あつかいになり、描かれない`; } },
    { id: '新6 山場のあと、花が約束の数だけ咲く', ok: () => { if (S.climax || S.P.some(p => p.flower != null)) return true; const have = S.flowers.filter(f => f.goal).length, want = Math.min(S.flowers.length, 46 + 74 * S.climaxes); return have >= want || `山場 ${S.climaxes} 回で ${want} 本のはずが ${have} 本`; } },
    { id: '新7 空へ帰る玉は、30秒以内にいなくなる', ok: () => { for (const b of S.B) if (b.leave) { b.__lv = b.__lv || S.t; if (S.t - b.__lv > 30) return `${(S.t - b.__lv).toFixed(0)} 秒たっても残っている`; } return true; } },
    { id: '新8 つかんだ玉は、指の下にある', ok: () => { for (const [, q] of G.PTR) if (q.k === 'bubble' && q.b) { const b = root(q.b); if (b.hero || b.dead || !b.grab || Math.abs(q.wx) > S.W - .3 || q.wy < 1.1 || q.wy > S.yHi - .3) continue; const s = G.scr([b.x, b.y, b.z]), d = Math.hypot(s[0] - q.x, s[1] - q.y), r = b.r * s[3]; if (S.t - q.t0 > 1.5 && d > r + 110 * R.ch / 834) return `玉の中心が指から ${d.toFixed(0)}px 離れている（玉の半径 ${r.toFixed(0)}px、山場 ${S.climax ? S.climax.t.toFixed(1) + '秒目' : 'ではない'}）`; } return true; } },
    { id: '新9 玉の大きさは、決まった大きさの2倍をこえない', ok: () => { for (const b of S.B) if (!b.hero && b.r > 2 * Math.max(b.rt, .15)) return `決まりの半径 ${b.rt.toFixed(2)} に対して ${b.r.toFixed(2)}`; return true; } },
    { id: '新10 触った花は、もとの大きさへもどる', ok: () => { let k = 0, m = 0; for (const f of S.flowers) { if (f.bloom > 1.0001 && f.bloom === f.__pb) f.__st = (f.__st || 0) + 1; else f.__st = 0; f.__pb = f.bloom; if (f.__st > 20 && f.bloom > 1.02) { k++; m = Math.max(m, f.bloom); } } return !k || `${k} 本が、ふくらんだまま止まっている（最大 ${m.toFixed(3)} 倍）`; } },
    { id: '新11 どの玉も、見える範囲から遠くへ飛び出さない', ok: () => { for (const b of S.B) if (!b.hero && !b.escort && !b.leave && !b.into && (Math.abs(b.x) > S.W + 2.5 || b.y > S.yHi + 2.5 || b.y < -.5)) return `(${b.x.toFixed(1)}, ${b.y.toFixed(1)})${b.grab ? ' つかまれている' : ''}`; return true; } },
    { id: '新12 山場の玉は、いつも1つだけ', ok: () => { const k = S.B.filter(b => b.hero && !b.dead).length; return k <= 1 && (!S.climax || S.climax.b.dead || k === 1) || `山場の玉が ${k} 個`; } },
  ];
  // 一瞬で終わる約束（続くかどうかでなく、起きたら1回と数える）
  const once = new Map(); const tell = (id, detail) => { const e = once.get(id); if (e) { e.n++; return; } once.set(id, { id, at: +S.t.toFixed(2), detail, n: 1 }); };
  let prevB = new Map(), blows = [], lastBorn = 0;
  function perFrame() {
    const now = new Map(); let grabs = 0; for (const b of S.B) { now.set(b, { into: b.into, mt: b.mt, hero: b.hero, r: b.r, leave: b.leave, escort: b.escort, grab: b.grab, m: b.m, fade: b.fade }); if (b.grab) grabs++; if (!b.hero) { C.maxSwell = Math.max(C.maxSwell, b.r / Math.max(b.rt, .15)); C.maxBubble = Math.max(C.maxBubble, b.m); if (!b.leave && !b.escort) C.maxStray = Math.max(C.maxStray, Math.abs(b.x) - S.W, b.y - S.yHi); } }
    if (grabs > 1) C.twoGrabs++; C.maxMotes = Math.max(C.maxMotes, S.P.length); C.maxFloating = Math.max(C.maxFloating, S.B.length); if (S.B.length >= 88) C.framesAt88++; C.maxWind = Math.max(C.maxWind, S.gust);
    for (const [b, o] of prevB) if (!now.has(b)) { if (o.leave || o.hero || o.fade != null) continue; if (o.into) { if (o.mt < .6 && o.r > .1) tell('一瞬1 溶けこみ途中の玉が、ぱっと消えない', `半径 ${o.r.toFixed(2)}（量${o.m}）の玉が、溶けこみ ${(Math.max(0, o.mt) * 100).toFixed(0)}% で消えた。相手は${o.into.hero ? '山場の玉' : '量' + o.into.m + 'の玉'}`); } else tell('一瞬2 理由なく玉が消えない', `半径 ${o.r.toFixed(2)}（量${o.m}）${o.escort ? ' 山場について昇る玉' : ''}`); }
    for (const b of S.B) { const bad = b.eat && !b.hero && !b.dead && (b.eat.dead || b.eat.into !== b); if (bad && !b.__stk) { b.__stk = { from: +S.t.toFixed(1), m: b.m, lv: b.lv, ate: b.eat.hero ? '山場の玉' : '量' + b.eat.m + 'の玉', glued: 0, sec: 0, biggest: false }; C.stuck.push(b.__stk); } if (b.__stk) { if (!bad) { b.__stk.end = b.eat ? 'べつの玉を溶かし始めた' : 'もとにもどった'; b.__stk = null; } else { const q = b.__stk; q.sec = +(S.t - q.from).toFixed(1); q.glued = Math.max(q.glued, b.q.length); q.mEnd = b.m; if (!S.B.some(c => c !== b && c.m > b.m)) q.biggest = true; if (b.into) q.end = '大きい玉に溶けこんだ'; } } }
    for (const f of S.flowers) { if (f.bloom > 1.0001 && f.__pv != null && f.vb !== f.__pv && f.__pw === f.bloom) tell('一瞬4 花に触ったら、ゆれる', `触った合図（vb ${f.__pv.toFixed(1)} → ${f.vb.toFixed(1)}）が届いても、大きさは ${f.bloom.toFixed(3)} 倍のまま動かない`); f.__pv = f.vb; f.__pw = f.bloom; }
    prevB = now; if (S.born > lastBorn) { blows = blows.filter(b => { b.got += S.born - lastBorn; return b.got < 1; }); lastBorn = S.born; } blows = blows.filter(t => { if (S.t - t.t < 2) return true; tell('一瞬3 ストローを触ったら、2秒以内に玉が出る', `漂う玉 ${t.nb} 個のときに触って、2秒間1つも出ない`); return false; });
    for (const b of S.B) if (b.grab && b.eat && !b.__ge) { b.__ge = 1; C.grabMerges++; } else if (!b.eat) b.__ge = 0;
  }

  // ── 実行 ──
  async function trial({ ops, sec, seed, stop, shots }) { // stop … この約束が破れたら、そこで終わる（短くするとき用）
    G = window.__game; S = G.S; R = G.R; K.T.phase = '操作'; const rnd = K.mulberry(seed * 9973 + 31), a = A(); a.rules = [...a.rules, ...NEW()]; const push = S.ev.push; S.ev.push = function (e) { if (e.type === 'blow' && e.who === 'hand') blows.push({ t: S.t, got: 0, nb: S.B.length }); return push.call(this, e); }; lastBorn = S.born;
    const w = window.__OPS.watcher(), wait = ops.map((o, i) => ({ o, i, live: null, due: null })), done = new Set(); let started = 0;
    const gl = shots && K.gls[0], mute = on => { for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'blitFramebuffer']) if (on) gl[k] = () => { }; else delete gl[k]; }; if (shots) { mute(true); shots = [...shots]; } // 写真をとる直前のコマだけ、本当に描く
    for (let f = 0; f < n(sec); f++) {
      if (shots && shots.length && S.t >= shots[0] - .05) mute(false); if (shots && shots.length && S.t >= shots[0]) { await window.__shot(shots.shift(), S.climax ? S.climax.t : -1); mute(true); }
      for (const q of wait) { if (done.has(q.i)) continue; if (!q.live) { if (q.due == null) { if (S.t >= (q.o.t || 0) && (!q.o.when || cond(q.o.when))) q.due = f + Math.round((q.o.plus || 0) * 60); else continue; } if (f < q.due) continue; q.live = run(q.o, q.i, rnd); started++; } const r = K.guard(() => q.live.next()); if (!r || r.done) done.add(q.i); }
      await K.frame(); K.guard(perFrame); if (f % 6 === 0) w.look(f % 60 === 0); if (stop && (once.has(stop) || w.found.some(x => x.id === stop))) break; if (f % 1500 === 1499) await K.rest();
    }
    for (const id of [...F.keys()]) finger.lift(id); for (let f = 0; f < (stop ? 0 : 480); f++) { await K.frame(); K.guard(perFrame); if (f % 6 === 0) w.look(f % 60 === 0); } // 全部の指を離して8秒、もとにもどるかを見る
    const all = new Map(); for (const x of w.found) if (!all.has(x.id)) all.set(x.id, x); return { found: [...all.values(), ...once.values()], count: C, started, state: a.state() };
  }
  window.__M01 = { trial };
})();
