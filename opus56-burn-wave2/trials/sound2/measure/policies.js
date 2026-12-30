/* 比べる方式。どれも同じ Snd.strike を鳴らし、違うのは「いつ・何を・どの強さで鳴らすか」だけ。
 * 第三者の実装は使わない。plink は先行試行の設計書（§1-4）の数値、o06 は所有者の自作 sfx.js の考え方の写し。 */
var POLICY = (() => {
  'use strict';
  const S = Snd, dB = S.dB, home = m => MATERIAL[m].walk[2];
  const alive = (l, t) => l.filter(h => h.end > t && !h.gone);
  /** 録り直し4種：種を固定した同じ音。直前と同じ物は選ばない。semi は録り直しごとの高さのずれ（半音） */
  const takes = (seed, semi) => {
    const r = S.stream(seed, 'take'), last = {};
    const table = {}; for (const m in MATERIAL) table[m] = [0, 1, 2, 3].map(k => ({ seed: 9001 + k, bend: k ? Math.pow(2, r.in(-semi, semi) / 12) : 1, damp: k ? r.in(.94, 1.06) : 1, soft: k ? r.in(0, .12) : 0 }));
    return m => { const k = last[m] == null ? Math.floor(r() * 4) : (last[m] + 1 + Math.floor(r() * 3)) % 4; last[m] = k; return table[m][k]; };
  };
  /** 出口はみな同じ。触った回数だけ鳴らす。Timbre・sensory-sound の触り音（連打の制御なし）の写し */
  const none = () => ({ tap: (mat, o) => { const h = S.strike({ mat, t: o.now, f: S.freq(home(mat)), deg: home(mat), v: o.v, pan: o.pan, prio: 3 }); return { h, t: o.now, deg: home(mat) }; } });

  function limited(seed, p) {
    const pick = takes(seed, p.semi), st = {}; let all = [];
    return { tap(mat, o) {
      const t = o.now, s = st[mat] ||= { t: -9, heat: 0, on: [] }; let v = o.v ?? 1;
      if (t - s.t < p.cool) return null;
      if (p.calm) { s.heat = s.heat * Math.exp(-(t - s.t) / 1.2) + 1; v *= Math.pow(s.heat, -p.calm); }
      s.t = t; s.on = alive(s.on, t); all = alive(all, t);
      while (s.on.length >= p.voices) S.fade(s.on.shift(), t, p.fade / 4);
      if (p.total) { all = alive(all, t); while (all.length >= p.total) S.fade(all.shift(), t, p.fade / 4); if (all.length > 4) v *= Math.pow(all.length / 4, -p.crowd); }
      const k = pick(mat), h = S.strike({ mat, t, f: S.freq(home(mat)) * k.bend, deg: home(mat), v, pan: o.pan, prio: 3, seed: k.seed, damp: k.damp, soft: k.soft });
      s.on.push(h); all.push(h); return { h, t, deg: home(mat) };
    } };
  }
  const plink = { cool: .03, voices: 4, fade: .01, semi: .4 }, o06 = { cool: .03, voices: 4, fade: .06, semi: .06, total: 12, calm: .3, crowd: .3 };
  const BASE = { ...Touch.CFG };
  /** この試行の Touch。cfg で部品を切る／値を差し替える */
  const set = cfg => { for (const k in Touch.CFG) if (!(k in BASE)) delete Touch.CFG[k]; Object.assign(Touch.CFG, BASE, cfg); };
  const touch = cfg => () => { set(cfg); Touch.reset(); return { tap: (mat, o) => Touch.tap(mat, o) }; };
  return {
    BASE, set, touch, limited, plinkCfg: plink, o06Cfg: o06,
    list: {
      none: { ja: '抑制なし（Timbre・sensory-sound 相当）', make: none },
      plink: { ja: 'plinkfx 方式', make: s => limited(s, plink) },
      plinkComp: { ja: 'plinkfx 方式＋−3dB圧縮器', make: s => limited(s, plink), comp: true },
      plinkFlat: { ja: 'plinkfx 方式（録り直しの高さをずらさない）', make: s => limited(s, { ...plink, semi: 0 }) },
      o06: { ja: '先行試行 o06 の改良版', make: s => limited(s, o06) },
      touch: { ja: 'この試行の Touch', make: touch({}) },
      'touch-walk': { ja: 'Touch −あるく', make: touch({ walk: 0 }) },
      'touch-guard': { ja: 'Touch −にごり止め', make: touch({ guard: 0 }) },
      'touch-calm': { ja: 'Touch −おさえる', make: touch({ calm: 0 }) },
      'touch-purse': { ja: 'Touch −さいふ', make: touch({ purse: 0 }) },
      'touch-budget': { ja: 'Touch −上限', make: touch({ budget: 0 }) },
      'touch-spread': { ja: 'Touch −ほどく', make: touch({ spread: 0 }) },
    },
  };
})();
