/* 合奏。素材ごとの受け持ちを、8小節の輪にして回す。曲は種から決まる。 */
var Band = (() => {
  'use strict';
  const S = Snd, STEP = 8, BARS = 8, CHORD = [0, 0, 4, 4, 1, 1, 3, 3];      // 5音音階の段で書いた、土台の動き
  /* 受け持ち：[1小節8つのうちどこで鳴るか, 強さ]。'm'は主旋律、'a'は分散和音 */
  const PART = {
    drum: { on: [[0, .8], [3, .42], [5, .5]], alt: [[0, .8], [3, .42], [5, .5], [7, .4]], role: 'root' },
    beans: { on: [[1, .3], [3, .3], [5, .3], [6, .22], [7, .3]], role: 'none' },
    paper: { on: [[2, .4], [6, .4]], alt: [[2, .4], [6, .4], [7, .24]], role: 'none' },
    rubber: { on: [[0, .5], [4, .36]], alt: [[0, .5], [4, .36], [6, .32]], role: 'root' },
    wood: { on: 'm', role: 'lead', v: .62 },
    metal: { on: [[0, .34], [4, .24]], role: 'high' },
    glass: { on: [[1, .24], [2, .26], [4, .24], [7, .28]], role: 'arp' },
    water: { on: [[3, .4], [7, .34]], alt: [[1, .3], [3, .4], [6, .34]], role: 'arp' },
  };
  let on = false, t0 = 0, next = 0, k = 0, bpm = 104, tune = [], who = new Set(), due = [], gain = 1;
  const beat = () => 30 / bpm;                                               // 8分音符1つの長さ

  /** 主旋律：2小節の短い歌を1つ作り、そのまま・答え・上へずらす・帰る、の順で使う */
  function compose(seed) {
    const r = S.stream(seed, 'tune'), RH = [[1, 0, 1, 1, 1, 0, 1, 0], [1, 1, 1, 0, 1, 0, 1, 0], [1, 0, 0, 1, 1, 0, 1, 1], [1, 0, 1, 0, 1, 1, 1, 0]];
    const a = RH[Math.floor(r() * 4)], b = RH[Math.floor(r() * 4)]; let d = Math.floor(r() * 3), song = [];
    const motif = [...a, ...b].map((x, i) => { if (!x) return null; if (i) d = S.clamp(d + [-2, -1, -1, 1, 1, 2][Math.floor(r() * 6)], -1, 6); if (i % 8 === 0) d = Math.round(d / 2) * 2; return d; });
    const end = [2, null, 1, null, 0, null, null, null];
    for (const [sh, tail] of [[0, 0], [1, 0], [2, 0], [0, 1]]) song.push(...motif.map((x, i) => tail && i > 7 ? end[i - 8] : x == null ? null : x + sh));
    tune = song;
  }
  const pick = (mat, role, step, bar) => {
    const [lo, len, home] = MATERIAL[mat].walk, c = CHORD[bar], n = S.size;
    let d = role === 'root' ? c : role === 'high' ? c + [0, 2, 4][bar % 3] : role === 'arp' ? c + [0, 2, 4, 2, 5, 4, 2, 0][step] : 0;
    d += Math.round((home - d) / n) * n; while (d < lo) d += n; while (d >= lo + len) d -= n; return d;
  };
  /** 先の0.25秒ぶんを予約する。遅れた分はまとめて鳴らさず、捨てる */
  function update(now) {
    if (!on) return;
    if (next < now - .12) { const skip = Math.ceil((now - next) / beat()); next += skip * beat(); k += skip; }
    while (next < now + .25) {
      const step = k % STEP, bar = Math.floor(k / STEP) % BARS;
      for (const mat of who) {
        const p = PART[mat], swing = step % 2 ? beat() * .08 : 0;
        const hit = (deg, v) => { S.strike({ mat, t: next + swing, f: S.freq(deg), deg, v: v * gain, soft: .16, damp: .8, prio: 0, out: S.bandOut, pan: pan[mat] || 0 }); due.push({ mat, t: next + swing, v }); };
        if (p.on === 'm') { const x = tune[k % tune.length]; if (x != null) hit(MATERIAL[mat].walk[2] + x, p.v * (step % 4 ? .85 : 1)); }
        else for (const [s, v] of bar % 4 === 3 && p.alt || p.on) if (s === step) hit(pick(mat, p.role, step, bar), v);
      }
      if (step === 0) due.push({ bar, t: next });
      next += beat(); k++;
    }
  }
  const pan = {};
  return {
    update, pan, compose,
    start(now, seed) { compose(seed); on = true; next = t0 = now + .1; k = 0; due = []; },
    stop() { on = false; who.clear(); due = []; },
    join(m) { who.add(m); }, leave(m) { who.delete(m); }, get who() { return who; }, get on() { return on; },
    /** いま鳴った音を取り出す（絵を動かすため） */
    take(now) { const r = due.filter(d => d.t <= now); due = due.filter(d => d.t > now); return r; },
    set gain(x) { gain = x; }, set bpm(x) { bpm = x; }, get beat() { return beat(); }, get chord() { return CHORD[Math.floor(k / STEP) % BARS]; },
  };
})();
