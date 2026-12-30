'use strict';
// 作曲だけをする（音は出さない）。曲の種・周の番号・変奏の強さから、1周ぶんの譜面を返す。同じ入力なら、いつも同じ譜面。
// 1周は16小節（A 8 + B 8）、4拍子。時間は16分音符で数える（1小節16、1周256）。
globalThis.Compose = (() => {
  const BAR = 16, BARS = 16, LEN = BAR * BARS, HALF = BAR * 8;
  const mod = (a, n) => ((a % n) + n) % n, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---- 乱数：種を混ぜて、用途ごとに別の流れを作る（1か所を変えても、ほかの部分が変わらない） ----
  const mix = (...k) => { let h = 2166136261; for (const v of k) { h = Math.imul(h ^ (v | 0), 16777619); h = Math.imul(h ^ h >>> 15, 2246822507); h ^= h >>> 13; } return h >>> 0; };
  const rng = (...k) => {
    let a = mix(...k);
    const f = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, a | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    f.pick = l => l[f() * l.length | 0];
    f.w = l => { let s = 0; for (const q of l) s += q[1]; s *= f(); for (const q of l) if ((s -= q[1]) < 0) return q[0]; return l[0][0]; };
    return f;
  };

  // ---- 音階と和音。旋律は五音（ヨナ抜き）、和音は七音から取る ----
  const PENTA = [0, 2, 4, 7, 9];
  const CHORD = [[0, 4, 7], [2, 5, 9], [4, 7, 11], [5, 9, 0], [7, 11, 2], [9, 0, 4]]; // I ii iii IV V vi
  const ROLE = 'TSTSDT';
  const NEXT = { T: [['S', 6], ['D', 3], ['T', 1]], S: [['D', 6], ['T', 2], ['S', 1]], D: [['T', 8], ['D', 2]] };
  const MEMBERS = { T: [[0, 6], [5, 3], [2, 1]], S: [[3, 6], [1, 4]], D: [[4, 1]] };
  const semi = d => 12 * Math.floor(d / 5) + PENTA[mod(d, 5)]; // 段 → 主音からの半音
  const fits = (d, c) => CHORD[c].includes(PENTA[mod(d, 5)]);
  const SCALE = [0, 2, 4, 5, 7, 9, 11], rubs = (d, c) => CHORD[c].some(q => { const k = mod(PENTA[mod(d, 5)] - q, 12); return k === 1 || k === 11; }); // 和音の音と半音でぶつかる段（IV と ii の上のミ、V と iii の上のド）
  const jump = (a, b) => Math.abs(semi(a) - semi(b));
  const snap = (d, c) => { for (let k = 0; k < 5; k++) { if (fits(d - k, c)) return d - k; if (fits(d + k, c)) return d + k; } return d; };

  // 8小節の和音。4小節目は V（問いかけ）、8小節目は I（答え）。A は後半の頭も前半と同じ和音にして、主題が同じ響きで帰るようにする
  function harmony(r, first, mirror) {
    const c = [first];
    const walk = (i, allow) => { const role = r.w(NEXT[ROLE[c[i - 1]]].filter(q => allow.includes(q[0]))); let v = r.w(MEMBERS[role]); if (v === c[i - 1] && role !== 'D') v = r.w(MEMBERS[role]); c[i] = v; };
    walk(1, 'TSD'); walk(2, 'TS'); c[3] = 4;
    if (mirror) { c[4] = c[0]; c[5] = c[1]; } else { c[4] = r.pick([5, 0, 3]); walk(5, 'TS'); }
    const end = r.pick(['V', 'V', 'IV', 'iiV']);
    if (end === 'iiV') c[5] = 1; c[6] = end === 'IV' ? 3 : 4; c[7] = 0;
    return c;
  }

  // ---- 主題（動機）：2小節。1曲に1つ ----
  const HEAD = [[4, 4, 4, 4], [4, 2, 2, 4, 4], [6, 2, 4, 4], [2, 2, 4, 4, 4], [4, 4, 2, 2, 4], [2, 2, 4, 2, 2, 4], [6, 2, 2, 2, 4], [4, 2, 2, 2, 2, 4]];
  const TAIL = [[4, 4, 8], [4, 12], [8, 8], [2, 2, 4, 8], [6, 2, 8], [4, 2, 2, 8]];
  function motif(r, ch) {
    for (let go = 0; go < 400; go++) {
      const rh = [r.pick(HEAD), r.pick(TAIL)], m = []; let d = r.w([[0, 2], [2, 3], [3, 4], [5, 2]]);
      rh.forEach((cell, b) => { let t = b * BAR; for (const n of cell) { if (t % 8 === 0) d = snap(d, ch[b]); else if (t % 4 === 0 && rubs(d, ch[b])) d += r() < .5 ? 1 : -1; m.push({ t, n, d }); t += n; d += r.w([[1, 5], [-1, 5], [2, 2], [-2, 2], [0, 2], [3, .6]]); } });
      const D = m.map(n => n.d), lo = Math.min(...D), hi = Math.max(...D);
      let bad = 0; for (let i = 2; i < D.length; i++) if (D[i] === D[i - 1] && D[i] === D[i - 2]) bad = 1; for (let i = 1; i < D.length; i++) if (jump(D[i], D[i - 1]) > 7) bad = 1; // 5度を超えて跳ばない
      if (!bad && m.length >= 6 && m.length <= 9 && hi - lo >= 2 && lo >= 0 && hi <= 5 && new Set(D).size >= 3) return m;
    }
    return [[0, 4, 0], [4, 4, 2], [8, 4, 3], [12, 4, 2], [16, 4, 5], [20, 4, 3], [24, 8, 3]].map(([t, n, d]) => ({ t, n, d }));
  }

  // 主題の扱い方。段数だけで計算するので、どう変えても音階から外れない。上ほど元の歌に聞こえやすい
  const move = k => m => m.map(n => ({ ...n, d: n.d + k }));
  const DEV = {
    state: m => m,
    up: move(1), down: move(-1), lift: move(2), // 反復進行
    turn: m => m.flatMap(n => n.n >= 8 ? [{ ...n, n: n.n - 4 }, { t: n.t + n.n - 4, n: 2, d: n.d + 1 }, { t: n.t + n.n - 2, n: 2, d: n.d }] : n.n === 4 && n.t % 16 === 4 ? [{ ...n, n: 2 }, { t: n.t + 2, n: 2, d: n.d + 1 }] : [n]), // 飾り
    head: m => [0, 1].flatMap(k => m.filter(n => n.t < BAR).map(n => ({ ...n, t: n.t + k * BAR, n: Math.min(n.n, BAR - n.t), d: n.d + k }))), // 断片：頭を段を上げて2回
    broad: m => m.filter(n => n.t < BAR).map(n => ({ t: n.t * 2, n: n.n * 2, d: n.d })), // 拡大：頭を2倍に伸ばす
    mirror: m => m.map(n => ({ ...n, d: 2 * m[0].d - n.d })), // 反行
    back: m => m.map((n, i) => ({ ...n, d: m[m.length - 1 - i].d })) // 逆行
  };

  // 主題を少しずつ別物にしていく（いちばん強い変奏だけが使う）。1周に1か所、積み重なる
  function drift(m0, r) {
    for (let go = 0; go < 30; go++) {
      const m = m0.map(n => ({ ...n })), i = r() * m.length | 0, n = m[i];
      if (r() < .6 || m.length > 8) n.d += r.pick([-2, -1, 1, 2]);
      else if (n.n >= 4) { m.splice(i + 1, 0, { t: n.t + n.n / 2, n: n.n / 2, d: n.d + r.pick([-1, 1]) }); n.n /= 2; }
      else if (i && m[i - 1].t >> 4 === n.t >> 4) { m[i - 1].n += n.n; m.splice(i, 1); } else continue;
      if (m.every((q, k) => q.d >= 0 && q.d <= 5 && (!k || jump(q.d, m[k - 1].d) <= 7) && !(k > 1 && q.d === m[k - 1].d && q.d === m[k - 2].d))) return m; // 歌いにくくなる変え方は、引き直す
    }
    return m0;
  }

  // ---- 8小節の旋律：主題 → 続き（V で問いかけ）→ 主題 → 続き（I で答える）----
  // A はド中心の1オクターブ、B は1段高い所で、長い音をまじえて歌う（サビ）。どちらも子どもが口ずさめる幅に収める
  const CAD = [[4, 4, 8], [2, 2, 4, 8], [8, 8], [4, 12], [6, 2, 8], [16]], SING = [[4, 4, 8], [8, 4, 4], [6, 2, 8]];
  function phrase(m, devs, ch, r, B) {
    const lo = 0, hi = B ? 6 : 5, up = B ? 1 : 0, out = []; let d = 3;
    const thrice = q => { const k = out.length; return k > 1 && out[k - 1].d === q && out[k - 2].d === q; };
    // 主題を和音に合わせる：まず丸ごとずらし（形をなるべく残す）、まだ合わない音だけを近い段へ寄せる。乱数は使わないので、続きが変わっても主題は変わらない
    const place = h => {
      const base = h * 4, dev = DEV[devs[h]](m), at = n => ch[base + (n.t >> 4)], res = [];
      const cost = s => dev.reduce((a, n) => a + (n.t % 8 === 0 && !fits(n.d + s, at(n)) ? 2 : n.t % 4 === 0 && rubs(n.d + s, at(n)) ? 1 : 0) + (n.d + s > hi || n.d + s < lo ? 3 : 0), Math.abs(s - up) * .9);
      let s = 0; for (const k of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5]) if (cost(k) < cost(s)) s = k;
      dev.forEach((n, i) => {
        const a = res[i - 1], b = res[i - 2], want = n.d + s, dir = i ? Math.sign(n.d - dev[i - 1].d) : 0; let best = want, bs = 1e9;
        for (const k of [0, -1, 1, -2, 2, -3, 3]) {
          const q = want + k, c = Math.abs(k) * 2 + (q < lo || q > hi ? 30 : 0) + (n.t % 8 === 0 && !fits(q, at(n)) ? 12 : n.t % 4 === 0 && rubs(q, at(n)) ? (n.n > 2 ? 7 : 4) : 0) + (a ? (jump(q, a.d) > 7 ? 6 : 0) + (Math.sign(q - a.d) !== dir ? 1.2 : 0) + (b && a.d === q && b.d === q ? 5 : 0) : 0);
          if (c < bs) { bs = c; best = q; }
        }
        res.push({ t: base * BAR + n.t, n: n.n, d: best });
      });
      return res;
    };
    const put = (t, n, q) => { d = q; out.push({ t, n, d }); };
    const step = (goal, c, t) => {
      let l = [-2, -1, 1, 2, 3, -3].map(s => d + s); if (t % 8 === 0) l = l.map(s => snap(s, c)); else if (t % 4 === 0) l = l.filter(s => !rubs(s, c));
      const ok = l.filter(s => s >= lo && s <= hi && jump(s, d) <= 7 && !thrice(s)); if (!ok.length) return snap(clamp(d, lo, hi), c);
      const was = out.length > 1 ? d - out[out.length - 2].d : 0; // 跳んだあとは、逆向きに戻るのが歌いやすい
      return r.w(ok.map(s => [s, 1 / (1 + (s - goal) ** 2) / (1 + (s - d) ** 2 * .4) * (Math.abs(was) > 1 && (s - d) * was > 0 ? .3 : 1)]));
    };
    const themes = [place(0), place(1)];
    themes.forEach((th, h) => {
      const base = h * 4; for (const n of th) put(n.t, n.n, n.d);
      const near = h ? [] : [1, 3, 6].filter(q => q <= hi && jump(q, themes[1][0].d) <= 7), home = h ? 0 : near.length ? r.pick(near) : 3, goal = h ? (d > 2 ? 5 : 0) : home; // 問いかけの終わりは、次の主題の入りに近い所で止まる
      const own = m.filter(n => n.t < BAR).map(n => n.n), cells = B && !h ? [own, r.pick(SING), r.pick(SING)] : [own, r.pick(HEAD), r.pick(HEAD)]; let t = (base + 2) * BAR; // 続きの刻みは、主題の刻みを借りることが多い
      for (const n of r.pick(cells)) { put(t, n, step(goal, ch[base + 2], t)); t += n; }
      const end = r.pick(CAD); end.forEach((n, i) => { const last = i === end.length - 1; put(t, last ? Math.max(4, n - 4) : n, last ? (h ? (jump(d, 0) <= jump(d, 5) ? 0 : 5) : jump(d, home) <= 7 ? home : [1, 3, 6].filter(q => q <= hi).sort((x, y) => jump(x, d) - jump(y, d))[0]) : step(goal, ch[base + 3], t)); t += n; });
    });
    return out;
  }

  // ---- 1周ごとの計画：歯の数がちがう歯車を1つずつ回す。となりの周と必ず変わり、同じ組み合わせに戻るまで 420 周かかる ----
  const GEAR = {
    pad: ['hold', 'chop', 'break'], bass: ['fifth', 'walk', 'long', 'bounce'], drum: ['soft', 'ponpoko', 'half', 'march', 'skip'],
    arp: ['up', 'alberti', 'down', 'wide', 'gentle', 'roll', 'fall'], lead: ['oca', 'vln', 'mari'], shake: ['eight', 'off', 'gallop', 'sixteen'], glock: ['end', 'echo', 'star']
  };
  const FIRST = { pad: 'hold', bass: 'fifth', drum: 'soft', arp: 'up', lead: 'mari', shake: 'eight', glock: 'end' };
  const MILD = ['up', 'turn', 'down', 'head', 'lift'], WILD = ['up', 'mirror', 'turn', 'broad', 'head', 'back', 'lift', 'down'];
  // 変奏の強さ：毎周なにを動かすか
  const LEVEL = [
    { name: 'くりかえし' },                                                             // 0 何も変えない
    { name: 'よわい', cont: 1 },                                                       // 1 旋律の続き・低音の飾り・ゆらぎだけ（Ditty と同じ範囲）
    { name: 'ほどよい', cont: 1, gear: 1, dev: MILD, home: 4 },                          // 2 ＋主題の扱い・伴奏の型・歌い手。4周ごとに最初の形へ帰る
    { name: 'つよい', cont: 1, gear: 1, dev: WILD, harm: 1, key: 1 },                    // 3 ＋和音と調も動かす。帰らない
    { name: 'ながれる', cont: 1, gear: 1, dev: WILD, harm: 1, key: 1, drift: 1 }          // 4 ＋主題そのものが1周に1か所ずつ変わり、積み重なる
  ];

  const ARP = { up: [0, 1, 2, 3, 4, 3, 2, 1], down: [4, 3, 2, 1, 0, 1, 2, 3], alberti: [0, 3, 2, 3, 0, 3, 2, 3], wide: [0, 2, 4, 5, 4, 2, 3, 1], gentle: [0, -1, 2, -1, 3, -1, 1, -1], roll: [0, 2, 1, 3, 2, 4, 3, 5], fall: [5, 3, 4, 2, 3, 1, 2, 0] };
  const DRUM = { soft: 'D...p...D...p...', ponpoko: 'D.p.p...D.p.p.p.', half: 'D.......p.....p.', march: 'D...p.p.D...p...', skip: 'D..D..p.D...p...' };
  const SHAKE = { eight: 'x.X.x.X.x.X.x.X.', off: '..X...X...X...X.', gallop: 'x.xXx.xXx.xXx.xX', sixteen: 'xxXxxxXxxxXxxxXx' };

  function song(seed, level = 2) {
    const L = LEVEL[level], r = rng(seed, 1), root = r.pick([0, 2, 5, 7, 9]), bpm = 100 + (r() * 13 | 0), swing = r.pick([0, .12, .2]);
    const A = harmony(rng(seed, 2), 0, true), B = harmony(rng(seed, 3), rng(seed, 4).pick([3, 5]), false), M = motif(rng(seed, 5), A);
    const off = {}, g0 = rng(seed, 6); for (const k in GEAR) off[k] = g0() * GEAR[k].length | 0;
    const themes = [M];
    const theme = n => { if (!L.drift) return M; while (themes.length <= n) themes.push(drift(themes[themes.length - 1], rng(seed, 7, themes.length))); return themes[n]; };
    function plan(n) {
      const p = { ...FIRST, a: ['state', 'state'], b: ['up', 'state'], key: 0, A, B, home: 1 };
      if (!n || !L.gear) return p;
      p.home = L.home && n % L.home === 0 ? 1 : 0;
      for (const k in GEAR) p[k] = GEAR[k][(n + off[k]) % GEAR[k].length];
      const D = L.dev, q = (n * 2 + (off.arp | 0)) % D.length;
      p.a = ['state', p.home ? 'state' : n % 2 ? 'turn' : D[(q + 3) % D.length]]; p.b = [D[q], n % 3 ? 'state' : D[(q + 1) % D.length]];
      if (level >= 3) p.a = [D[(q + 2) % D.length], n % 2 ? 'state' : D[(q + 5) % D.length]];
      if (p.home) p.lead = 'mari';
      if (L.harm) { p.A = harmony(rng(seed, 8, n), rng(seed, 9, n).pick([0, 0, 5]), true); p.B = harmony(rng(seed, 10, n), rng(seed, 11, n).pick([3, 5, 1]), false); }
      if (L.key) p.key = [0, 5, 2, -3, 7, -2][n % 6];
      return p;
    }

    // n 周目の譜面。opt.here＝集まっている動物の集合（なければ全員）、opt.lift＝山場で調を上げる半音、opt.over＝計画の上書き（測定用）
    function pass(n, opt = {}) {
      const p = { ...plan(n), ...opt.over }, vary = L.cont ? n : 0, here = opt.here, has = k => !here || here.has(k);
      const key = root + p.key + (opt.lift || 0), tonic = 60 + mod(key, 12) + (mod(key, 12) < 5 ? 12 : 0); // 主旋律の主音は 65〜76
      const ch = [...p.A, ...p.B], T = theme(n), ev = [], h = rng(seed, 20, vary);
      const add = (part, t, len, m, v, x) => { if (!has(part)) return; const late = swing && t % 4 === 2 ? swing * 2 : 0; ev.push({ p: part, t: Math.max(0, t + late + (h() - .5) * .16), n: len, m, v: clamp(v * (1 + (h() - .5) * .14), .02, 1), ...x }); };

      // 主旋律。B の歌い手は周ごとに替わる。まだ来ていない動物の番なら、うさぎが歌う
      const tune = [phrase(T, p.a, p.A, rng(seed, 30, vary)), phrase(T, p.b, p.B, rng(seed, 31, vary), true)];
      const singer = ['mari', has(p.lead) ? p.lead : 'mari'];
      const line = [...tune[0].map(x => ({ ...x, s: 0 })), ...tune[1].map(x => ({ ...x, t: x.t + HALF, s: 1 }))];
      const swell = t => .84 + .2 * Math.sin(Math.PI * (t % 64) / 64); // 4小節ごとにふくらむ
      for (const x of line) add(singer[x.s], x.t, x.n, tonic + semi(x.d), (x.t % 8 ? .7 : .84) * swell(x.t), { lead: 1 });
      // ヴァイオリンのハモり：主旋律の下で、和音の音を長く
      if (has('vln')) for (const x of line) if (singer[x.s] !== 'vln' && x.n >= 4 && x.t % 8 === 0) { let d = x.d - 2; const c = ch[x.t >> 4]; if (!fits(d, c)) d = snap(d, c); add('vln', x.t, Math.max(x.n, 6), tonic + semi(d === x.d ? d - 5 : d), .5 * swell(x.t)); }
      // ふくろうの合いの手：主旋律が息をつく小節で、主題の頭を返す
      const hd = T.filter(q => q.t < 8);
      for (const b of [3, 7, 11, 15]) { if (singer[b >> 3] === 'oca') continue; const c = ch[b]; for (const q of hd) add('oca', b * BAR + 8 + q.t, Math.min(q.n, 4, 8 - q.t), tonic + semi(q.t % 4 ? q.d : snap(q.d, c)), .55); }
      for (const b of [0, 4, 8, 12]) if (singer[b >> 3] !== 'oca') { const d = snap(L.gear && n % 2 ? 2 : 4, ch[b]); add('oca', b * BAR, 14, tonic + semi(d) - (semi(d) > 6 ? 12 : 0), .34); }

      // うさぎの左手：くまが来るまでは低い音も受け持つ。ほかの動物が歌う間は、裏拍で合いの手
      ch.forEach((c, b) => { const lo = tonic - 12 + CHORD[c][0] - (CHORD[c][0] > 6 ? 12 : 0); if (!has('bass')) { add('mari', b * BAR, 4, lo, .42); add('mari', b * BAR + 8, 4, lo + (b % 2 ? 7 : 0) + (b % 2 && lo > 62 ? -12 : 0), .34); } if (singer[b >> 3] !== 'mari') for (const t of [4, 12]) add('mari', b * BAR + t, 2, tonic + CHORD[c][t > 4 ? 1 : 2] - (CHORD[c][t > 4 ? 1 : 2] > 6 ? 12 : 0), .4); });

      // 低音
      const br = rng(seed, 40, vary), near = (m, s) => { do m += s; while (!SCALE.includes(mod(m - key, 12))); return m; }, low = c => { let m = 36 + mod(key + CHORD[c][0], 12); return m < 40 ? m + 12 : m; };
      ch.forEach((c, b) => {
        const t = b * BAR, m = low(c), to = low(ch[(b + 1) % BARS]), five = m + 7 > 52 ? m - 5 : m + 7;
        if (p.bass === 'fifth') { add('bass', t, 7, m, .85); add('bass', t + 8, 6, five, .7); if (br() < .35) add('bass', t + 14, 2, near(five, 1) > 53 ? m : near(five, 1), .5); }
        else if (p.bass === 'walk') { const w = [m, m + (c === 1 || c === 5 || c === 2 ? 3 : 4), five, near(to, to > five ? -1 : 1)]; w.forEach((q, i) => add('bass', t + i * 4, 4, q, i ? .66 : .84)); }
        else if (p.bass === 'long') { const tail = br() < .3; add('bass', t, tail ? 12 : 14, m, .85); if (tail) add('bass', t + 12, 4, five, .5); }
        else { add('bass', t, 3, m, .85); add('bass', t + 6, 2, m, .55); add('bass', t + 8, 3, five, .7); add('bass', t + 14, 2, m + 12 > 53 ? five : m + 12, .5); }
      });

      // 和音：直前の置き方から、いちばん近い置き方を選ぶ
      let prev = [60, 64, 67].map(m => m - 2); const voicing = ch.map(c => { let best, bs = 1e9; for (let k = 0; k < 8; k++) { const v = CHORD[c].map((q, i) => { const m = 55 + mod(key + q - 55, 12); return m + (k >> i & 1) * 12; }).sort((x, y) => x - y); if (v[2] > 73 || v[1] - v[0] < 3 || v[2] - v[1] < 3) continue; const s = v.reduce((a, m, i) => a + Math.abs(m - prev[i]), Math.max(0, v[2] - tonic - 1) * 3); if (s < bs) { bs = s; best = v; } } return prev = best || prev; });
      voicing.forEach((v, b) => {
        const t = b * BAR;
        if (p.pad === 'hold') for (const m of v) add('acc', t, 15, m, .55); else if (p.pad === 'chop') for (const s of [4, 12]) for (const m of v) add('acc', t + s, 3, m, .56);
        else [0, 1, 2, 1].forEach((i, k) => add('acc', t + k * 4, k ? 4 : 14, v[i], .55));
      });

      // ハープの分散和音（角のハープ）
      const flip = p.home ? 0 : br() < .5;
      voicing.forEach((v, b) => { const s = [v[0], v[1], v[2], v[0] + 12, v[1] + 12, v[2] + 12], P = ARP[p.arp], rest = b % 8 === 7; P.forEach((i, k) => { if (i < 0 || (rest && k > 5)) return; add('harp', b * BAR + k * 2, k > 6 ? 2 : 4, s[flip && b % 2 ? P[7 - k] < 0 ? i : P[7 - k] : i] + (v[0] < 60 ? 12 : 0), k % 4 ? .46 : .6); }); });

      // たいこ・マラカス。8小節の終わりに、次へ送る合図（おかず）
      for (let b = 0; b < BARS; b++) {
        const t = b * BAR, fill = b % 8 === 7, D = fill ? 'D...p.p.D.p.pppp' : DRUM[p.drum], S = SHAKE[p.shake];
        for (let i = 0; i < 16; i++) { if (D[i] !== '.') add('drum', t + i, 2, D[i] === 'D' ? 0 : 1, D[i] === 'D' ? .85 : fill && i > 11 ? .4 + (i - 12) * .1 : .6); if (S[i] !== '.') add('shake', t + i, 1, 0, S[i] === 'X' ? .6 : .34); }
      }

      // 鈴（はりねずみ）
      for (let b = 0; b < BARS; b++) { const v = voicing[b].map(m => m + 24).filter(m => m <= 98); if (p.glock === 'end' ? b % 4 === 3 : p.glock === 'star' ? b % 2 === 1 : 0) { const u = v.length > 2 ? v : [...v, v[0] + 12]; [0, 1, 2].forEach(i => add('glock', b * BAR + 8 + i * 2, 4, u[i % u.length], .5 - i * .07)); } }
      if (p.glock === 'echo') for (const x of line) if (x.t % 16 === 0) add('glock', x.t, 6, tonic + semi(x.d) + 12, .4);

      ev.sort((x, y) => x.t - y.t);
      return { n, plan: p, key, tonic, bpm, chords: ch, theme: T, line, singer, ev };
    }
    return { seed, level, root, bpm, swing, motif: M, home: [A, B], plan, pass, theme };
  }

  // 終わりのことば：主和音で2小節（Ditty の finish と同じ役目）
  const closing = (tonic, parts) => { const ev = [], a = (p, t, n, m, v) => parts.has(p) && ev.push({ p, t, n, m, v }); [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => a('harp', i, 8, tonic - 12 + s, .6)); a('mari', 0, 16, tonic, .8); a('mari', 0, 16, tonic + 4, .6); a('bass', 0, 28, 36 + mod(tonic, 12) + (mod(tonic, 12) < 4 ? 12 : 0), .9); for (const s of [0, 4, 7]) a('acc', 0, 28, 55 + mod(tonic + s - 55, 12), .5); a('vln', 0, 28, tonic + 4, .5); a('oca', 0, 28, tonic + 7, .5); a('drum', 0, 4, 0, .9); a('glock', 8, 16, tonic + 24, .6); a('glock', 6, 16, tonic + 19, .4); return ev; };

  return { BAR, LEN, song, closing, rng, mix, semi, snap, fits, mod, clamp, CHORD, PENTA, DEV, GEAR, LEVEL, FIRST, PARTS: ['mari', 'bass', 'drum', 'harp', 'acc', 'shake', 'oca', 'vln', 'glock'] };
})();
