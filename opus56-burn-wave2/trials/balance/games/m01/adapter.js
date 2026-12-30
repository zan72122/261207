// m01 ゆきだるま の接続部。ゲームの状態を「読む」だけ。窓口は window.__game（作者が検証用に置いたもの）。
(() => {
  const ITEM = ['eyeL', 'hat', 'nose', 'armL', 'cheekL', 'scarf', 'eyeR', 'btn0', 'mouth', 'btn1', 'bell', 'btn2', 'armR', 'cheekR']; // 並ぶ順（7個ずつ2列）
  const STAGE = { load: 0, roll: 1, seat: 1, toDeco: 2, deco: 2, wake: 3, gather: 4, party: 5 };
  let W, S, cnt = {}, men = new Map(), stageWas = '', stageAt = 0, free = 0; // men … これまでに作った雪だるま（窓口に出るのは今の1体だけなので、こちらで覚えておく）
  const st = () => {
    const s = S(), n = K().T.frames; if (s.stage !== stageWas) { stageWas = s.stage; stageAt = s.time; } if (K().hand.down.size) free = n;
    const m = W.man; if (m) men.set(m, Math.max(men.get(m) || 0, s.joined)); return s;
  };
  const K = () => window.__K, fingersOff = () => (K().T.frames - free) / 60; // 指が1本も触れていない秒数
  const seen = p => p && p.d > 0 && p.x > 0 && p.y > 0 && p.x < innerWidth && p.y < innerHeight;
  const ballAt = () => { const b = W.ball; if (!b) return null; const m = b.m.position, p = W.at(m.x, m.y, m.z); return seen(p) ? { x: p.x, y: p.y, r: b.r * p.ppu } : null; };
  const homeAt = () => { const p = W.at(0, W.field.height(0, -1.5) + .8, -1.5); return seen(p) ? { x: p.x, y: p.y } : null; };
  const trayAt = id => { const t = S().tray.find(t => t.id === id); if (!t || t.st !== 'tray') return null; const p = W.item(id); return seen(p) ? { x: p.x, y: p.y, r: innerWidth * .085 } : null; };
  const animals = () => W.actors.map((a, i) => ({ a, i })).filter(q => q.a.state !== 'hidden').map(q => { const p = W.who(q.i); return { i: q.i, state: q.a.state, x: p.x, y: p.y, r: Math.max(38, p.ppu * q.a.size * .52), d: p.d }; }).filter(seen);
  const manAt = () => { const m = W.man; if (!m) return null; const g = m.g.position, p = W.at(g.x, g.y + m.h * .5, g.z); return seen(p) ? { x: p.x, y: p.y, rx: m.R * 1.05 * p.ppu, ry: m.h * .56 * p.ppu } : null; };
  // 触った場所にある物。順番は、原本の tap() と press() に合わせた
  const what = (x, y) => {
    const s = S(); if (s.stage === 'deco') for (const id of ITEM) { const p = trayAt(id); if (p && Math.hypot(p.x - x, p.y - y) < p.r) return 'item'; }
    for (const p of animals()) if (Math.hypot(p.x - x, (p.y - y) * .8) < p.r) return 'animal';
    const m = manAt(); if (m && Math.abs(m.x - x) < m.rx && Math.abs(m.y - y) < m.ry) return 'man';
    const b = ballAt(); if (b && Math.hypot(b.x - x, b.y - y) < Math.max(s.stage === 'party' ? 70 : 22, b.r)) return s.stage === 'party' ? 'seed' : 'ball';
    if (W.world.lanterns.some(l => { const p = W.at(l.p.x, l.p.y - .35, l.p.z); return Math.hypot(p.x - x, p.y - y) < Math.max(26, p.ppu * .4); })) return 'lamp';
    return y > innerHeight * .35 ? 'snow' : 'far';
  };
  window.__ADAPTER = {
    ready: () => !!(window.__game && window.__game.G.stage === 'roll' && window.__game.ball && !document.querySelector('#load:not(.done)')),
    begin() {
      W = window.__game; S = W.state; cnt = {}; men = new Map(); stageWas = '';
      // 出来事の記録は窓口に無いので、効果音の呼び出しを数える（音を止めていても呼ばれる）
      for (const k of ['pop', 'note', 'thud', 'soft', 'boing', 'swish', 'tada', 'chime', 'bell', 'voice']) { const f = W.sound[k]; W.sound[k] = function (...a) { cnt[k] = (cnt[k] || 0) + 1; return f.apply(this, a); }; }
      const roll = W.sound.roll; W.sound.roll = function (v, ...a) { if (v > .6) cnt.roll = (cnt.roll || 0) + 1; return roll.call(this, v, ...a); }; st();
    },

    // いまの状態（数だけ）。cycle … 作り直した回数、parties … 全員そろって踊った回数
    state: () => {
      const s = st(), past = [...men.keys()].filter(m => m !== W.man), sum = f => past.reduce((a, m) => a + f(m), 0), man = W.man, head = man ? man.r || (s.phase === 1 && s.r) || 0 : 0;
      return {
        t: s.time, stage: STAGE[s.stage], phase: s.phase, stageT: s.time - stageAt, cycle: s.cycle, parties: s.cycle + (s.stage === 'party' ? 1 : 0), inShow: s.stage === 'wake' || s.stage === 'gather' || s.stage === 'party' && !s.seed ? 1 : 0,
        snow: sum(m => m.R + m.r) + (man ? man.R + head : s.r || 0), decor: sum(m => Object.keys(m.on).length) + s.on, guests: [...men.values()].reduce((a, b) => a + b, 0),
        ballR: s.r || 0, bodyR: s.bodyR || 0, headR: s.headR || 0, amount: s.amount, invited: s.invited, joined: s.joined, target: s.target, lit: s.lit, on: s.on, onTray: s.tray.filter(t => t.st === 'tray').length, seed: s.seed ? 1 : 0, family: s.family, hour: s.hour, idle: W.G.idle,
      };
    },
    roots: () => ({ G: W.G, ball: W.ball && { p: W.ball.p, v: W.ball.v, r: W.ball.r, y: W.ball.y }, actors: W.actors.map(a => ({ p: a.p, yaw: a.yaw, vel: a.vel, air: a.air, jy: a.jy, sq: a.sq })), man: W.man && { p: W.man.g.position, sq: W.man.sq, hop: W.man.hop, R: W.man.R, r: W.man.r }, snow: W.field.d, cam: { p: W.cam.p, l: W.cam.l } }), // NaN・無限大を探す範囲
    counters: ['cycle', 'parties', 'snow', 'decor', 'guests'], // 減ってはいけない数
    limits: { family: 4, joined: 17, ballR: 1.6201 },          // 「前の雪だるまは最大4体」「動物は17匹」「雪玉は半径1.62まで」
    feedback: () => Object.assign({}, cnt),                    // 音の「返事」の回数（種類ごと）
    print: () => { const s = S(); return [s.time, s.stage, s.phase, s.r, s.ball, s.bodyR, s.headR, s.joined, s.on, s.cycle, W.actors.map(a => [a.state, a.p.x, a.p.z, a.cheer]), W.man && [W.man.sq, W.man.wave, Object.values(W.man.on).map(o => o.v)], W.world.trees.concat(W.world.bushes).map(t => t.shake), W.field.d.reduce((a, b) => a + b, 0)]; },

    // このゲームが守るはずの約束（作者の PROGRESS.md とコードの注釈から起こした）
    rules: [
      { id: '1匹来るごとに、ランタンが1つ灯る', src: 'PROGRESS「集まった動物の数（1匹来るごとにランタンが1つ灯る）」', ok: () => { const s = S(); return s.lit === s.joined || `来た ${s.joined} 匹に対して、灯った ${s.lit}`; } },
      { id: '来た動物は、みんな踊っている', src: 'PROGRESS「動物が1匹ずつ来て踊る」', ok: () => { const s = S(); return !/gather|party/.test(s.stage) || s.dancing === s.joined || `来た ${s.joined} 匹、踊っている ${s.dancing} 匹`; } },
      { id: '来る動物は8〜17匹で、雪だるまが大きいほど多い', src: 'PROGRESS「連鎖」・crowd()', ok: () => { const s = S(); if (!/gather|party/.test(s.stage)) return true; const want = Math.min(17, Math.max(8, 8 + Math.floor((s.amount - .3) / .7 * 9.35))); return s.target === want || `大きさ ${s.amount.toFixed(2)} なら ${want} 匹のはずが ${s.target} 匹`; } },
      { id: '体と頭の大きさが、決めた範囲にある', src: 'MINB .8・MAXB 1.62・HEADK .74', ok: () => { const s = S(), R = s.bodyR, r = s.headR; return !R || (R > .799 && R < 1.621 && (!r || r > R * .499 && r < R * .741)) || `体 ${R}、頭 ${r}`; } },
      { id: '並んだ飾りと付いた飾りを合わせて14個', src: 'PROGRESS「飾り 14個」', ok: () => { const s = S(); return s.stage !== 'deco' || s.tray.length === 14 && s.tray.filter(t => t.st === 'on').length === s.on || `並び ${s.tray.length}、付いた ${s.on}`; } },
      { id: '並んだ飾りは、いつも画面の中にある', src: '注釈「どの画面比でも指で押せる間隔になる」', ok: () => { const s = S(); if (s.stage !== 'deco' || s.time - stageAt < 5) return true; const o = s.tray.filter(t => t.st === 'tray' && !seen(W.item(t.id))); return !o.length || `画面の外に ${o.map(t => t.id)}`; } },
      { id: '指を離したら、持った飾りは手から離れて元の場所へもどる', src: 'lift() の処理', ok: () => { const s = S(); if (s.stage !== 'deco' || s.time - stageAt < 5 || fingersOff() < 1) return true; const o = s.tray.filter(t => { if (t.st !== 'tray') return false; const i = ITEM.indexOf(t.id), k = ((i % 7) - 3) / 3 * (i < 7 ? .845 : .8); return Math.abs(W.item(t.id).x - (k * .5 + .5) * innerWidth) > innerWidth * .08; }); return !o.length || `指が無いのに、宙に浮いたままの飾り ${o.map(t => t.id)}`; } },
      { id: '前の雪だるまは、作り直した回数だけ残る（最大4体）', src: 'PROGRESS「前の雪だるまは残り（最大4体）」', ok: () => { const s = S(); return s.family === Math.min(4, s.cycle) || `作り直し ${s.cycle} 回に対して ${s.family} 体`; } },
      { id: '雪玉は、遊び場と画面の中にある', src: 'rollUpdate の範囲', ok: () => { const b = W.ball; if (!b || !/roll|party/.test(S().stage)) return true; if (Math.abs(b.p.x) > 8.7 || b.p.z < -4.8 || b.p.z > 7.3) return `場所 ${b.p.x.toFixed(1)}, ${b.p.z.toFixed(1)}`; return !!ballAt() || '雪玉の中心が画面の外'; } },
      { id: '動物は、遊び場の中にいる', src: 'wander()・hopAside() の範囲', ok: () => { const o = W.actors.filter(a => a.state === 'play' && (Math.abs(a.p.x) > 9.5 || a.p.z < -7.5 || a.p.z > 7.5)); return !o.length || `外に ${o.length} 匹（${o[0].p.x.toFixed(1)}, ${o[0].p.z.toFixed(1)}）`; } },
      { id: '場面が止まらない（時間で進む場面は、時間どおり進む）', src: 'seat .85秒・toDeco 1.1秒・wake 3.5秒・動物は1.25〜2.1秒おき・新しい雪玉は7秒後', ok: () => { const s = S(), T = s.time - stageAt, max = { seat: 1.5, toDeco: 2, wake: 4.5, gather: 60 }[s.stage]; if (max && T > max) return `「${s.stage}」が ${T.toFixed(1)} 秒続いている（来た ${s.joined}/${s.target}）`; return s.stage !== 'party' || T < 9 || s.seed || '踊りのあと、新しい雪玉が来ない'; } },
    ],

    // 触れる物の場所（画面の座標）。見つからなければ null
    find(id, rnd = Math.random) {
      if (id === 'ball' || id === 'bubble' || id === 'bubble:2') return ballAt(); // bubble は、共通部品（向きの試験・でたらめ操作）に書いてある m09 の名前
      if (id === 'seed') return S().stage === 'party' && S().seed ? ballAt() : null;
      if (id === 'home') return homeAt();
      if (id === 'item') { const L = ITEM.map(trayAt).filter(Boolean); return L.length ? L[L.length * rnd() | 0] : null; }
      if (ITEM.includes(id)) return trayAt(id);
      if (id === 'man') return manAt();
      if (id === 'worn') { const m = W.man; if (!m || !m.r) return null; const L = Object.values(m.on); if (!L.length) return null; const o = L.find(o => o.it.id === 'nose') || L[L.length * rnd() | 0], v = o.mesh.geometry.boundingSphere.center.clone().applyMatrix4(o.mesh.matrixWorld), p = W.at(v.x, v.y, v.z); return seen(p) ? { x: p.x, y: p.y } : null; }
      if (id === 'animal') { const L = animals().filter(p => what(p.x, p.y) === 'animal'); return L.length ? L[L.length * rnd() | 0] : null; }
      if (id === 'lamp') { for (let i = 0; i < 12; i++) { const l = W.world.lanterns[rnd() * 17 | 0], p = W.at(l.p.x, l.p.y - .35, l.p.z); if (seen(p) && what(p.x, p.y) === 'lamp') return { x: p.x, y: p.y }; } return null; }
      if (id === 'tree' || id === 'bush') { const L = (id === 'bush' ? W.world.bushes : W.world.trees.filter(t => t.near === 1)); for (let i = 0; i < 20; i++) { const t = L[rnd() * L.length | 0], p = W.at(t.x, t.y + t.h * .45, t.z); if (seen(p) && !/item|animal|man|ball|seed|lamp/.test(what(p.x, p.y))) return { x: p.x, y: p.y }; } return null; }
      if (id === 'snow') { for (let i = 0; i < 40; i++) { const x = innerWidth * (.15 + .7 * rnd()), y = innerHeight * (.5 + .4 * rnd()); if (what(x, y) === 'snow') return { x, y }; } return null; }
      return null;
    },
    what,
    things: () => { const s = S(); return s.stage === 'deco' ? ['item', 'animal', 'tree'] : ['ball', 'animal', 'man', 'lamp', 'tree', 'snow']; },
    seen: () => { const s = S(); return { stage: s.stage, phase: s.phase, ball: ballAt(), ready: !!W.G.ready, big: s.r ? s.r / (s.phase ? s.bodyR * .74 : 1.62) : 0, home: homeAt(), seed: s.seed }; }, // 遊び手が見てよい物
  };
})();
