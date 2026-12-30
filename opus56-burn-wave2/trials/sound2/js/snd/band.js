/* 合奏。種から作った8小節の歌を回す */
var Band = (() => {
  'use strict';
  const S = Snd, clamp = S.clamp, pan = {};
  // 和音 [根, 重ねる段]。最後は必ず5度なので、低音にも使える
  const CH = [[0, [0, 2, 3]], [4, [0, 1, 3]], [3, [0, 1, 3]], [2, [0, 1, 2]]], PROG = ['0102120', '0202110', '0002210', '0102200', '0002120'];
  // lo 伴奏の段、sing 歌の段、v 音量[歌, 伴奏]、tone 和音の何番目、pat 強さ（最後は4・8小節目）
  const PART = {
    wood: { lo: 10, sing: 10, v: [.5, .4], soft: .3, damp: .7, tone: '01121212', pat: ['..5...5.', '..5..5..', '..5...55', '..5.5...'] },
    metal: { lo: 17, sing: 15, v: [.45, .4], soft: .2, damp: .6, tone: '22121111', pat: ['7...5...', '7.....5.', '7..5....', '7...5.5.'] },
    water: { lo: 13, sing: 15, v: [.5, .4], soft: .15, damp: .9, tone: '01021210', pat: ['...6..4.', '..5....6', '...6...5', '.4.6.5.6'] },
    glass: { lo: 19, sing: 15, v: [.45, .4], soft: .25, damp: .8, tone: '00112021', pat: ['.5.4.6.4', '.5..4.6.', '..5.4..6', '.5.4.6.7'] },
    rubber: { lo: 7, sing: 5, v: [.5, .4], soft: .75, damp: .7, tone: '00022200', pat: ['8..6..5.', '8...6.5.', '8.4.6...', '8..6.65.'] },
    drum: { lo: 2, sing: 5, v: [.5, .5], soft: .3, damp: .8, tone: '00022222', pat: ['8..35...', '8...6.3.', '8..4.5..', '8..45.56'] },
    paper: { v: [.5, .3], soft: .2, damp: .45, pat: ['..7...7.', '..7...74', '..7..4.7', '..7.4.76'] },
    beans: { v: [.5, .25], soft: .15, damp: .55, pat: ['64.564.5', '6..564.5', '.5.6.5.6', '64.56455'] },
  };
  const ALL = Object.keys(PART);   // 歌う順
  let on = false, fin = null, next = 0, k = 0, bpm = 104, swing = 0, gain = 1, low = false, last, song = null, here = [], who = new Set(), since = {}, due = [], table = {};
  const beat = () => 30 / bpm, mod = x => ((x % 5) + 5) % 5, has = (c, d) => c[1].some(x => mod(c[0] + x - d) === 0);
  const near = (c, d, s = 1) => [d, d - s, d + s].find(x => has(c, x));

  // a b a c | d d' a 終。出だしが3回もどるので、覚えやすい
  const RH = [170, 186, 238, 174, 154, 250, 168], END = [[3, , 1, , 0], [1, , 2, , 0], [3, 2, 1, , 0], [1, , -1, , 0]];
  function write(r, ch) {
    const pick = a => a[Math.floor(r() * a.length)], side = () => r() < .5 ? 1 : -1;
    const bar = (rh, c, d) => Array.from({ length: 8 }, (_, s) => {
      if (!(rh >> 7 - s & 1)) return null;
      d = clamp(d + (s ? s % 2 ? pick([-1, 0, 1]) : pick([-2, -1, -1, 0, 1, 1, 2]) : 0), -2, 7); return s % 4 ? d : d = near(c, d, side());
    });
    const move = (b, n, c) => b.map((x, s) => x == null ? x : s % 4 ? x + n : near(c, x + n, side()));
    const a = bar(RH[Math.floor(r() * 6)], ch[0], pick([0, 2, 3])), d = bar(pick(RH), ch[8], pick([3, 4, 5])), e = pick(END);
    return [a, move(a, pick([-1, 0, 1]), ch[2]), a, bar(pick([168, 232, 184]), ch[6], pick([1, 2, 3])), d, move(d, side(), ch[10]), a, Array.from({ length: 8 }, (_, i) => e[i] ?? null)].flat();
  }
  function judge(t, ch, lead) {
    let bad = 0, same = 0, p = t.filter(x => x != null).pop(), top = -9, at = 0, min = 9;
    t.forEach((x, i) => {
      if (x == null) return; const j = Math.abs(x - p); same = j ? 0 : same + 1; p = x; min = Math.min(min, x); if (x > top) { top = x; at = i; }
      bad += (j > 3 ? 30 : j > 2 ? 1.5 : 0) + (same > 1 ? 4 : 0) + (lead && mod(x) === 4 && !has(ch[i >> 2], x) ? 12 : 0);   // 半音の隣は濁る
    });
    return bad + Math.abs(top - min - 6) * 1.5 + (min < -2 || top > 7 ? 30 : 0) + (at >> 4 === 2 ? 0 : 3) + (new Set(t.slice(0, 8)).size < 4 ? 6 : 0);
  }
  function compose(seed) {
    const r = S.stream(seed, 'tune'), semi = (a, b) => Math.round(12 * Math.log2(S.freq(b) / S.freq(a)));
    const h = [0, 1, 2, 3, 4].find(d => semi(d, d + 2) === 4) || 0, lead = semi(h, h + 4) === 11;   // ここから数えると、どの音階も明るい
    const ch = [...PROG[Math.floor(r() * 5)]].flatMap(n => [n, n]).concat(2, 0).map(n => CH[lead && n == 1 ? 3 : n]);
    let tune, best = 1e9; for (let i = 0; i < 40; i++) { const t = write(r, ch), b = judge(t, ch, lead); if (b < best) { best = b; tune = t; } }
    bpm = 98 + Math.floor(r() * 4) * 4; swing = .04 + r() * .1;
    return song = { h, ch, tune, lead, pat: ALL.map(() => Math.floor(r() * 3)) };
  }

  // 重ねる時は、やせた表で触った音の場所をあける
  function lite(mat, n = 3, hit = true) {
    const o = Object.assign({}, MATERIAL[mat]), g = o.grain; delete o.split; if (!hit) delete o.hit;
    if (o.modes) o.modes = o.modes.slice(0, n);
    if (o.bub) { o.bub = Object.assign({}, o.bub, { n: [n - 2, n - 1] }); delete o.grain; } else if (g) o.grain = Object.assign({}, g, { n: g.n.map(x => x * .4) });
    return o;
  }
  const place = (c, i, lo) => lo + mod(song.h + c[0] - lo) + c[1][i], cast = () => { here = ALL.filter(m => who.has(m)); };
  function note(mat, deg, v, t, sings) {
    const p = PART[mat], fresh = k - (since[mat] ?? -99) < 16 ? 1.3 : 1;   // 入ったばかりの子を目立たせる
    table[mat] ||= lite(mat, 3, mat !== 'metal' && mat !== 'glass');
    S.strike({ mat, table: table[mat], t, f: S.freq(p.lo ? deg : 15), deg, v: v * p.v[sings ? 0 : 1] * gain * fresh, soft: sings ? .14 : p.soft, damp: sings ? .85 : p.damp, prio: 0, out: S.bandOut, pan: pan[mat] });
    due.push({ mat, t, v });
  }
  function play(t) {
    const s = k % 8, len = song.tune.length, i = k % len, b = i >> 3, c = song.ch[i >> 2], x = song.tune[i], mid = b >> 1 === 2;
    if (!s) due.push({ bar: b, t });
    if (fin && b === 3) {
      if (!s) ['drum', 'rubber', 'beans', 'wood', 'wood', 'wood', 'paper', 'water', 'metal', 'metal', 'glass', 'glass', 'glass'].forEach((m, j, a) => note(m, PART[m].lo ? place(c, j - a.indexOf(m), PART[m].lo) : 17, .95, t + j * .045, true));
      if (s === 4) for (const m of ['drum', 'wood']) note(m, place(c, 0, PART[m].lo), .7, t);
      return;
    }
    const other = here.slice(1).find(m => PART[m].sing > 9), singer = !fin && mid && k >= len && other || here[0];
    for (const mat of here) {
      const p = PART[mat], sings = mat === singer || fin && mat === 'metal';
      if (sings && x != null) note(mat, p.lo ? p.sing + song.h + x : 15 + (x - 2) * 2.4, (s % 4 ? .82 : 1) * (mid ? 1.08 : 1), t, true);
      if (sings) { if (p.lo && !(s % 4) && here.length < 3 && !who.has('drum') && !who.has('rubber')) note(mat, place(c, s && 2, p.sing - 4), .5, t); continue; }   // 低音の子がいない間
      const n = fin && b === 2 ? '5.6.7.8.'[s] : p.pat[b % 4 === 3 ? 3 : song.pat[ALL.indexOf(mat)]][s]; if (n === '.') continue;
      let q = p.lo ? +p.tone[s] : 0; if (mat === 'metal' && x != null && !mod(place(c, q, 0) - song.h - x)) q = 3 - q;   // 歌とハモる
      note(mat, p.lo ? place(c, q, p.lo) : 15 + (s % 4 ? 2 : 0), n / 8, t);
    }
  }
  // 遅れた分は一斉に鳴らさず捨てる。締めだけは時刻をずらす
  function update(now) {
    if (!on) return;
    const hot = S.live.some(h => h.prio > 1 && !h.gone && h.t < now + .06 && h.t > now - .3);   // 触ったら一歩下がる
    if (hot !== low) { low = hot; S.bandOut.gain.setTargetAtTime(hot ? .7 : 1, now, hot ? .02 : .25); }
    if (fin && next < now + .01) { fin.end += now + .03 - next; next = now + .03; }
    while (next < now + .01) { next += beat(); k++; }
    while (on && next < now + .25) {
      if (here.length) play(next + (k % 2 ? beat() * swing : 0));
      next += beat() * (fin && k >> 3 === 2 ? 1.03 + .03 * (k % 8) : 1);
      if (++k > 31 && fin) { on = false; who.clear(); cast(); due.push({ end: true, t: fin.end }); }
    }
  }
  const chordAt = now => song.ch[Math.max(0, k - Math.ceil((next - now) / beat())) % song.tune.length >> 2];
  return {
    update, pan, compose, lite, part: PART,
    start(now, seed) { compose(seed); on = true; fin = null; next = now + .1; k = 0; due = []; since = {}; cast(); },
    stop() { on = false; fin = null; who.clear(); cast(); due = []; },
    join(m) { if (!who.has(m)) since[m] = k; who.add(m); cast(); }, leave(m) { who.delete(m); cast(); },
    // 触った音を、いまの和音へ寄せる
    snap(deg, now = S.ctx.currentTime) {
      if (!on || !here.length) return deg;
      const c = chordAt(now), d = deg - song.h; let r = near(c, d); if (r !== d && r === last) r = near(c, d, -1); last = r; return r + song.h;
    },
    /** 全員で4小節を歌い上げて終わる。{t, end:余韻の終わり} */
    finale(now) {
      if (fin && now < fin.end) return fin;
      if (!song) compose(1);
      const g = CH[song.lead ? 3 : 1], a = song.tune.slice(0, 8), up = a.map((x, s) => x == null ? x : s % 4 ? Math.min(x + 1, 6) : near(g, x + 1));
      song = Object.assign({}, song, { ch: [CH[0], CH[0], g, g, CH[2], CH[2], CH[0], CH[0]], tune: [...a, ...up, 1, null, 3, null, 4, null, 4, null, 5, ...Array(7).fill(null)] });
      ALL.forEach(m => who.add(m)); cast(); next = on ? Math.max(next, now + .05) : now + .1; on = true; k = 0; since = {};
      return fin = { t: next, end: next + beat() * 32 + 1.2 };
    },
    take(now) { const r = due.filter(d => d.t <= now); if (r.length) due = due.filter(d => d.t > now); return r; },
    set gain(x) { gain = x; }, set bpm(x) { bpm = x; }, get who() { return who; }, get on() { return on; }, get beat() { return beat(); }, get song() { return song; }, get tonic() { return song ? song.h : 0; }, get chord() { return song ? song.h + chordAt(S.ctx.currentTime)[0] : 0; },
  };
})();
