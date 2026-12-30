// c74 逃げろ、最後の唐揚げ！ の接続部。ゲームの状態を「読む」だけ。このゲームは乱数の種が固定なので、種をそろえる必要もない。
(() => {
  let X, G; const cnt = { tap: 0, land: 0, snap: 0, star: 0, burst: 0 }, sum = { plays: 0, wins: 0, caughts: 0, dodged: 0, starsGot: 0, broke: 0 }, runs = [], locked = new Map(); let from = { dodged: 0, starsGot: 0 };
  const el = id => document.getElementById(id), shown = id => el(id) && !el(id).hidden;
  // 作りものの指には、ブラウザの「指の取りおき」が使えない（本物の指では、もとの働きのまま）
  const cap = Element.prototype.setPointerCapture; Element.prototype.setPointerCapture = function (id) { try { cap.call(this, id); } catch (e) { if (window.__K.cfg.clock === 'real') throw e; } };
  const watch = (o, k, f) => { let v = o[k]; Object.defineProperty(o, k, { configurable: true, enumerable: true, get: () => v, set: n => { const p = v; v = n; f(n, p); } }); };
  const playing = () => G.mode === 'PLAY' || G.mode === 'SHIELD_BREAK', over = () => G.mode === 'CAUGHT' || G.mode === 'VICTORY';
  const button = id => { if (!shown(id)) return null; const r = el(id).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
  const onScreen = q => q.x > 4 && q.y > 4 && q.x < innerWidth - 4 && q.y < innerHeight - 4 ? q : null, plate = (x, z) => onScreen(X.project(x, 0, z));
  const me = () => { const p = G.player, a = X.project(p.x, p.h + .86, p.z), b = X.project(p.x + 1, p.h + .86, p.z); return { x: a.x, y: a.y, ppu: b.x - a.x }; };
  const crumbs = () => G.crumbs.filter(c => c.state === 'REST'), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const danger = () => playing() ? G.pairs.filter(a => a.phase === 'LOCK' && dist(a, G.player.dest || (G.player.hop ? G.player.hop.to : G.player)) <= 1.24) : []; // 1.24 = 画面の影の輪の大きさ（当たりの広さを振っても、輪の絵は変わらない）
  window.__ADAPTER = {
    ready: () => !!(window.__c74 && window.__c74.game.mode && window.__K.T.frames >= 4),
    begin() {
      if (G) return; X = window.__c74; G = X.game;
      watch(G, 'mode', (n, p) => { if (n === 'PLAY' && p === 'DEMO') { sum.plays++; from = Object.assign({}, sum); } if ((n === 'CAUGHT' || n === 'VICTORY') && p !== n) { sum[n === 'VICTORY' ? 'wins' : 'caughts']++; runs.push({ win: n === 'VICTORY' ? 1 : 0, dodged: G.turns - (n === 'CAUGHT' ? 1 : 0), stars: sum.starsGot - from.starsGot, stage: G.stage + 1, sec: +G.elapsed.toFixed(2) }); } });
      const tap = list => { const push = Array.prototype.push; list.push = function (e) { cnt[e.type] = (cnt[e.type] || 0) + 1; if (e.type === 'snap') sum.dodged++; if (e.type === 'star') sum.starsGot++; if (e.type === 'burst') sum.broke++; return push.call(this, e); }; }; tap(G.events); watch(G, 'events', n => tap(n));
    },
    state: () => ({ t: G.time, stage: G.stage, turns: G.turns, stars: G.stars.length, crumbs: G.crumbs.length, playing: playing() ? 1 : 0, over: over() ? 1 : 0, paused: X.paused ? 1 : 0, locked: G.pairs.filter(a => a.phase === 'LOCK').length, plays: sum.plays, wins: sum.wins, caughts: sum.caughts, dodged: sum.dodged, starsGot: sum.starsGot, broke: sum.broke, runs }),
    // 1枚のページで何人も続けて遊ばせるとき、次の人のために、はじめの画面へもどす
    restart() { window.__K.hand.liftAll(); for (const k in sum) sum[k] = 0; for (const k in cnt) cnt[k] = 0; runs.length = 0; locked.clear(); from = { dodged: 0, starsGot: 0 }; X.reset(); },
    roots: () => ({ game: G }),
    counters: ['plays', 'wins', 'caughts', 'dodged', 'starsGot', 'broke'],
    limits: { crumbs: 108, stars: 9 },                 // 描画の入れ物の大きさ（こえた分は絵に出ない）
    feedback: () => Object.assign({ pause: shown('resume') ? 1 : 0, sound: el('sound').classList.contains('off') ? 1 : 0 }, cnt),
    print: () => [G.time, G.mode, G.stage, G.turns, G.player.x, G.player.z, G.stars.length, G.crumbs.map(c => [c.x, c.z, c.state]), G.pairs.map(a => [a.phase, a.x, a.z, a.age])],
    rules: [
      { id: '粒の数の帳尻', src: 'TRACE.md「空振り18回で108粒」「12粒ごとに星1個、端数は残る」', ok: () => { if (G.mode === 'DEMO') return true; const made = (sum.dodged - from.dodged) * X.CRUMBS, now = G.crumbs.length + G.pocket + (sum.starsGot - from.starsGot) * X.COST; return made === now || `出た粒 ${made} に対して、皿・ポケット・星の合計 ${now}`; } },
      { id: '唐揚げが皿の外へ出ない', src: 'onPlate と EDGE', ok: () => Math.hypot(G.player.x, G.player.z) <= X.EDGE + .01 || `中心から ${Math.hypot(G.player.x, G.player.z).toFixed(2)}（${X.EDGE} まで）` },
      { id: '止まった影は、閉じるまで動かない', src: 'stepPair の注釈「Never update x,z between locking」', ok: () => { for (const a of G.pairs) { const k = `${sum.plays}/${G.stage}/${a.i}/${a.count}`, o = locked.get(k); if (a.phase !== 'LOCK') continue; if (!o) { locked.set(k, { x: a.x, z: a.z }); continue; } if (o.x !== a.x || o.z !== a.z) return `膳${a.i} の影が動いた`; } return true; } },
      { id: '指を離したら、ゲームも指を忘れる', src: 'freeHand()', ok: () => window.__K.hand.down.size > 0 || !X.pointer || '指が無いのに、ゲームは指があると思っている' },
      { id: '1回の攻撃は18回まで', src: 'TRACE.md「全18回をしのぐ」', ok: () => G.turns <= X.ATTACKS * 6 || `攻撃 ${G.turns} 回目` },
      { id: '終わったら「もういちど」が出る', src: 'tick の後半', ok: () => !over() || G.time - G.ended < 1.1 || shown('again') || '終わったのに、やり直すボタンが無い' },
      { id: '止めている間だけ「つづける」が出る', src: 'pause()', ok: () => X.paused === shown('resume') || `止まっている=${X.paused}、ボタン=${shown('resume')}` },
    ],
    find(id, rnd = Math.random) {
      if (/^(again|resume|pause|sound)$/.test(id)) return button(id);
      if (id === 'player') { const m = me(); return onScreen(m); }
      if (id === 'plate') { for (let i = 0; i < 20; i++) { const a = rnd() * 6.283, r = X.EDGE * Math.sqrt(rnd()), q = plate(r * Math.cos(a), r * Math.sin(a)); if (q && this.what(q.x, q.y) === 'plate') return q; } return null; }
      if (id === 'center') return plate(0, 0);
      if (id === 'crumb') { const L = crumbs().sort((a, b) => dist(a, G.player) - dist(b, G.player)); return L.length ? plate(L[0].x, L[0].z) : null; }
      return null;
    },
    what: (x, y) => { const e = document.elementFromPoint(x, y), b = e && e.closest('button'); if (b) return b.id; if (!e || e.id !== 'game') return e ? 'cover' : 'out'; const m = me(); if (Math.hypot(x - m.x, y - m.y) <= 1.25 * m.ppu) return 'player'; const q = X.unproject(x, y); return Math.hypot(q.x, q.z) <= X.PLATE ? 'plate' : 'table'; },
    things: () => ['player', 'plate'],
    // 画面に見えている物（遊び手が使う）：影の止まった箸、粒、皿の広さ
    view: () => ({ mode: G.mode, playing: playing(), over: over() && shown('again'), paused: X.paused, me: { x: G.player.x, z: G.player.z }, danger: danger().map(a => ({ x: a.x, z: a.z })), shut: playing() ? G.pairs.filter(a => a.phase === 'LOCK').map(a => ({ x: a.x, z: a.z })) : [], crumbs: crumbs().map(c => ({ x: c.x, z: c.z })), stars: G.stars.length, edge: X.EDGE }),
    toScreen: (x, z) => plate(x, z),
  };
})();
