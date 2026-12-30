'use strict';
// 作曲：種（seed）と周の番号だけから、1周ぶんの譜面を返す。音は出さない。同じ種・同じ周なら、いつも同じ譜面。
// 1周は 16 小節（A 8 + B 8）、3拍子、約40秒。時間は八分音符で数える（1小節 6、1周 96）。
const Compose = (() => {
  const PENTA = [0, 2, 4, 7, 9], CHORD = [[0, 4, 7], [2, 5, 9], [4, 7, 11], [5, 9, 0], [7, 11, 2], [9, 0, 4]]; // I ii iii IV V vi（主音からの半音）
  const FUNC = 'TSTSDT', NEXT = { T: [['S', 55], ['D', 45]], S: [['D', 65], ['S', 20], ['T', 15]], D: [['T', 75], ['D', 25]] }, IN = { T: [[0, 6], [5, 3], [2, 1]], S: [[3, 6], [1, 4]], D: [[4, 1]] };
  const BARS = [[[6], [4, 2], [2, 4]], [[2, 2, 2], [4, 2], [3, 1, 2], [2, 4], [3, 3]], [[2, 1, 1, 2], [2, 2, 2], [1, 1, 2, 2], [3, 1, 1, 1]]]; // 小節の刻み：まばら / ふつう / こまかい
  const LEN = 96, TONIC = 62; // ニ長調のまま動かさない（灯ろうや動物の声がニ長調なので）
  const mod = (a, n) => ((a % n) + n) % n, clip = (v, a, b) => Math.max(a, Math.min(b, v));
  const midi = d => TONIC + 12 * Math.floor(d / 5) + PENTA[mod(d, 5)]; // 段 → 音の高さ
  const make = seed => { const f = Kiln.rng(seed); return Object.assign(f, { pick: a => a[f() * a.length | 0], w: a => { let r = f() * a.reduce((s, q) => s + q[1], 0); for (const q of a) if ((r -= q[1]) < 0) return q[0]; return a[0][0]; } }); };
  // 同じものが続かず、全部が同じ回数ずつ出る「くじ袋」
  const bag = (items, r) => { let rest = [], last; return () => { if (!rest.length) { rest = items.slice(); for (let i = rest.length - 1; i; i--) { const j = r() * (i + 1) | 0; [rest[i], rest[j]] = [rest[j], rest[i]]; } if (rest.length > 1 && rest[rest.length - 1] === last) rest.unshift(rest.pop()); } return last = rest.pop(); }; };

  // ---- 和音：役割 T（落ち着く）→ S（離れる）→ D（戻りたくなる）。4小節目は V で問いかけ、8小節目は I で答える ----
  function harmony(r, first) {
    const c = [first, 0, 0, 4, 0, 0, 0, 0]; const go = (i, to) => { let f = FUNC[c[i - 1]]; f = r.w(NEXT[f].filter(q => !to || to.includes(q[0]))); c[i] = r.w(IN[f]); };
    go(1); go(2, 'ST'); c[4] = r.pick(first ? [3, 5] : [0, 0, 5]); go(5, 'ST'); return cadence(c, r);
  }
  function cadence(c, r) { const k = r.pick([0, 1, 2]); if (k === 2) c[5] = 1; c[6] = k === 1 ? 3 : 4; c[7] = 0; return c; } // V→I / IV→I / ii→V→I
  function reharm(c, r, p) { c = c.map((q, i) => i % 4 === 3 || i === 6 || r() > p ? q : r.pick(IN[FUNC[q]].map(z => z[0]).filter(z => z !== q).concat(FUNC[q] === 'D' ? 4 : []))); return p ? cadence(c, r) : c; } // 同じ役割の別の和音へ

  // ---- 動機：2小節の主題を、曲ごとに1つだけ作る ----
  function motif(r) {
    for (;;) { const rh = [...r.pick(BARS[1].concat(BARS[2])), 0, ...r.pick([[4, 2], [2, 4], [6], [3, 3]])]; let t = 0, d = r.pick([3, 4, 5, 6]); const m = []; for (const n of rh) { if (!n) { t = 6; continue; } m.push({ t, n, d }); t += n; d += r.w([[1, 5], [-1, 5], [2, 3], [-2, 3], [0, 1], [3, 1]]); }
      const D = m.map(n => n.d), lo = Math.min(...D), hi = Math.max(...D); if (m.length >= 4 && m.length <= 7 && lo >= 2 && hi <= 8 && hi - lo >= 2 && new Set(D).size >= 3) return m; }
  }
  // 主題の扱い方。段の数で計算するので、音階から外れない
  const DEV = {
    state: m => m, up: m => m.map(n => ({ ...n, d: n.d + 1 })), down: m => m.map(n => ({ ...n, d: n.d - 2 })), // 提示・反復進行
    mirror: m => m.map(n => ({ ...n, d: 2 * m[0].d - n.d })), back: m => m.map((n, i) => ({ ...n, d: m[m.length - 1 - i].d })), // 反行・逆行
    wide: m => m.filter(n => n.t < 6).map(n => ({ t: n.t * 2, n: n.n * 2, d: n.d })), // 拡大：頭を2倍に伸ばす
    head: m => [0, 1].flatMap(k => m.filter(n => n.t < 6).map(n => ({ ...n, t: n.t + k * 6, d: n.d + k }))), // 断片：頭を、段を上げて2回
    trim: m => m.flatMap(n => n.n >= 4 ? [{ ...n, n: n.n - 2 }, { t: n.t + n.n - 2, n: 1, d: n.d + 1 }, { t: n.t + n.n - 1, n: 1, d: n.d }] : [n]) // 飾り
  };
  const tones = c => [0, 1, 2, 3, 4].filter(i => CHORD[c].includes(PENTA[i]));
  const toChord = (d, c) => { const T = tones(c); for (let k = 0; k < 5; k++) for (const s of [d - k, d + k]) if (T.includes(mod(s, 5))) return s; return d; };

  // 8小節の旋律：主題 → 続き（V で問いかけ）→ 主題 → 続き（I で答える）
  function melody(m, dev, ch, r, dens, plain) {
    const out = []; let d = 5; const put = (t, n, q) => { d = clip(q, 1, 10); out.push({ t, n, d }); };
    for (const half of [0, 4]) {
      const walk = (t, home, c, rh) => { for (const n of rh) { let q = [-2, -1, 1, 2].map(s => d + s).filter(s => s >= 1 && s <= 10); if (t % 6 === 0) q = q.map(s => toChord(s, c)); put(t, n, r.w(q.map(s => [s, 1 / (1 + Math.abs(s - home))]))); t += n; } return t; };
      if (half && plain) { walk(24, 7, ch[4], r.pick(BARS[dens])); walk(30, 7, ch[5], r.pick(BARS[dens])); } else {
      const kind = half && dev !== 'state' && r() < .5 ? 'state' : dev; let q = DEV[kind](m); while (Math.max(...q.map(n => n.d)) > 10) q = q.map(n => ({ ...n, d: n.d - 5 })); while (Math.min(...q.map(n => n.d)) < 1) q = q.map(n => ({ ...n, d: n.d + 5 }));
      for (const n of q) put(half * 6 + n.t, n.n, n.t % 6 ? n.d : toChord(n.d, ch[half + (n.t / 6 | 0)])); }
      const home = half ? 5 : r.pick([3, 6]), t = walk((half + 2) * 6, home, ch[half + 2], r.pick(BARS[dens])); // 続き：和音の音をたどりながら、終わりの音へ寄っていく
      const last = half ? (Math.abs(d - 5) <= 3 ? 5 : d < 5 ? 0 : 10) : toChord(home, 4); if (dens && r() < .5) { put(t, 2, d + (Math.sign(last - d) || 1)); put(t + 2, 4, last || 5); } else put(t, 6, last || 5);
    }
    return out;
  }

  // ---- 1周ごとの計画：周ごとに「どこを変えるか」を決める ----
  const AX = { a: Object.keys(DEV), b: ['up', 'mirror', 'down', 'back', 'wide', 'head', 'trim'], lead: ['box', 'flute', 'harp', 'glass'], acc: ['waltz', 'rise', 'fall', 'bells', 'echo', 'none'], high: [0, 0, 1], dens: [1, 0, 1, 2], duo: [0, 0, 1], rest: ['', '', '', 'A', '', '', 'B'], re: [.5, .8, .3] };
  function song(seed, mode = 'full') {
    const r = make(seed), bpm = 66 + Math.round(r() * 8), M = motif(r), A = harmony(r, 0), B = harmony(r, r.pick([3, 5])), draw = {}, pr = make(seed ^ 0x5bd1e995), plans = [{ a: 'state', b: 'up', lead: 'box', acc: 'waltz', high: 0, dens: 1, duo: 0, rest: '', re: 0 }];
    for (const k in AX) draw[k] = bag(AX[k], pr);
    const plan = n => { if (mode === 'same') return plans[0]; if (mode === 'melody') return { ...plans[0], acc: make(seed + n * 31).pick(['rise', 'fall']) }; // 比較用：'same' は揺らぎだけ、'melody' は旋律の続きと飾りの向きだけを毎周引き直す（Ditty と同じ条件）
      while (plans.length <= n) { const i = plans.length, p = {}, q = plans[i - 1]; for (const k in draw) p[k] = draw[k](); if (i % 4 === 0) Object.assign(p, { a: 'state', lead: 'box', re: 0, rest: '' }); /* 4周ごとに、はじめの歌へ帰る */ for (const k of ['lead', 'acc']) while (!(k === 'lead' && i % 4 === 0) && (p[k] === q[k] || (i % 4 === 3 && p[k] === 'box'))) p[k] = draw[k](); plans.push(p); } return plans[n]; };
    function cycle(n, salt = 0, over) {
      const p = { ...plan(n), ...over }, q = make(Math.imul(seed + 1, 7919) + (mode === 'same' ? 0 : n) * 104729), h = make(seed + n * 15485863 + 3 + salt), ev = [], ch = [...reharm(A, q, p.re), ...reharm(B, q, p.re)];
      const add = (part, i, b, m, v) => ev.push({ part, i, b: Math.max(0, b + (h() - .5) * .05), m, v: v * (1 + (h() - .5) * .16) }); // 人の手の揺らぎ
      let mel = [];
      for (const s of [0, 1]) { const k = s ? 'B' : 'A', L = melody(M, s ? p.b : p.a, ch.slice(s * 8, s * 8 + 8), q, p.dens, mode === 'melody'); if (p.rest === k) continue; const up = p.high && s && Math.max(...L.map(x => x.d)) <= 8 ? 5 : 0; mel = mel.concat(L.map(x => ({ ...x, t: x.t + s * 48, d: x.d + up }))); }
      for (const x of mel) { const e = Math.sin(Math.PI * (x.t % 48) / 48); add('lead', p.lead, x.t, midi(x.d), (x.t % 6 ? .72 : .9) * (.85 + .25 * e)); if (p.duo && x.t >= 48 && x.n > 1) add('lead', p.lead, x.t, midi(x.d - 2), .42); if (p.acc === 'echo' && x.n > 1 && x.t % 6 === 0 && x.t + 3 < LEN) add('acc', 'box', x.t + 3, midi(x.d + 5), .4); }
      let pad = [57, 62, 66]; const sung = new Set(mel.flatMap(x => Array.from({ length: x.n }, (_, i) => x.t + i)));
      ch.forEach((c, i) => {
        const t = i * 6, C = CHORD[c], root = 50 + (C[0] > 7 ? C[0] - 12 : C[0]); let best = null, bs = 1e9; // 前の和音からいちばん近い置き方
        for (let k = 0; k < 27; k++) { const v = [k % 3, (k / 3 | 0) % 3, (k / 9 | 0) % 3].map((o, z) => 38 + C[z] + 12 * (o + 1)).sort((x, y) => x - y); if (v[0] < 54 || v[2] > 71 || v[1] - v[0] < 3) continue; const s = v.reduce((a, x, z) => a + Math.abs(x - pad[z]), 0); if (s < bs) { bs = s; best = v; } }
        pad = best || pad; for (const m of pad) add('pad', 'pad', t, m, .8); add('bass', 'bass', t, root, .9); if (q() < .4) add('bass', 'bass', t + 4, 50 + (C[2] > 7 ? C[2] - 12 : C[2]), .5);
        const up = [...pad.slice(1), pad[1] + 12, pad[2] + 12].sort((x, y) => x - y), Q = (b, z, v, w = 'harp') => add('acc', w, t + b, up[mod(z, up.length)], v);
        if (p.acc === 'waltz') { Q(2, 0, .45); Q(2, 1, .4); Q(4, 0, .4); Q(4, 1, .35); } else if (p.acc === 'rise' || p.acc === 'fall') for (let b = 0; b < 6; b++) { if (i % 4 === 3 && b > 3) break; Q(b, p.acc === 'rise' ? [0, 1, 2, 3, 2, 1][b] : [3, 2, 1, 0, 1, 2][b], b ? .38 : .5); }
        else if (p.acc === 'bells') { if (i % 2 === 0) add('acc', 'glass', t + 3, up[3], .6); for (const b of [2, 4]) if (!sung.has(t + b)) Q(b, 2, .4, 'box'); }
      });
      return { n, plan: p, chords: ch, melody: mel, ev: ev.sort((x, y) => x.b - y.b) };
    }
    return { seed, bpm, motif: M, len: LEN, sec: LEN * 30 / bpm, cycle, home: [A, B] };
  }
  return { song, midi, LEN, AX, DEV };
})();
