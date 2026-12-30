// 集めた音の交通整理：同じ音の連打は30ms以内なら重ねない。同時に鳴るのは4声まで。
// 5声目が来たら、いちばん消えかけている音が8msで静かに譲る。大きさは役ごとの基準で割って比べ（のびる声が損をしない）、
// しばらく黙っていた役は少し優先する（8ひき全員が曲の中にいつづける）。
const FADE = .008, FR = .02;
// 音の素ごとの大きさの移り変わり（20ms刻み・最大=1）と、聞こえなくなる時刻
export function envelope(d, sr) {
  const H = (sr * FR) | 0, n = Math.ceil(d.length / H), e = new Float32Array(n); let p = 1e-6;
  for (let i = 0; i < n; i++) { let m = 0; for (let k = i * H, z = Math.min(d.length, k + H); k < z; k += 3) { const a = d[k] < 0 ? -d[k] : d[k]; if (a > m) m = a; } e[i] = m; if (m > p) p = m; }
  let end = n; while (end > 1 && e[end - 1] < p * .002) end--; for (let i = 0; i < n; i++) e[i] /= p; e.end = Math.min(d.length / sr, end * FR); return e;
}
export class Pool {
  constructor(max = 4, gap = .03) { this.max = max; this.gap = gap; this.v = []; this.last = new Map(); this.heard = new Map(); this.stat = { ask: 0, same: 0, quiet: 0, cut: 0, cutLoud: 0 }; }
  // いまの聞こえ方。鳴り始めは、これから出る最大の大きさで比べる
  loud(v, t) { const a = (t - v.t0) * v.rate, i = Math.max(0, (a / FR) | 0), e = v.env; let m = 0; for (let k = i, z = v.hold ? e.length : Math.min(e.length, i + (a < .08 ? 7 : 2)); k < z; k++) if (e[k] > m) m = e[k]; return v.w * m * (v.pri > 1 ? 1 + (v.pri - 1) * Math.max(0, 1 - Math.max(0, t - v.t0) / .35) : v.pri); }
  // v = { key, who, t0, t1, env, rate, lv, w, pri }。hold=途中に息つぎのある声（呼び声）。lv=実際の音量 w=役の基準で割った強さ。鳴らしてよければ true
  ask(v, now) {
    this.stat.ask++; this.v = this.v.filter(x => x.t1 > now - .05);
    const L = this.last.get(v.key); if (L) for (const x of L) if (Math.abs(x - v.t0) < this.gap) { this.stat.same++; return false; }
    v.was = this.heard.get(v.who) ?? -9; v.w *= 1 + .6 * Math.min(1, Math.max(0, v.t0 - v.was) / 1.2);
    if (this.max < 99) {
      const all = [...this.v, v], T = [v.t0]; for (const x of this.v) if (x.t0 > v.t0 && x.t0 < v.t1) T.push(x.t0); T.sort((a, b) => a - b); const cuts = [];
      const end = x => { const c = cuts.find(q => q[0] === x); return c ? c[1] : x.t1; };
      for (const t of T) { const on = all.filter(x => x.t0 <= t + 1e-6 && end(x) > t + 1e-6); while (on.length > this.max) { let b = 0, bl = 1e9; on.forEach((x, i) => { const l = this.loud(x, t); if (l < bl) { bl = l; b = i; } }); const x = on.splice(b, 1)[0]; if (x === v && t === v.t0) { this.stat.quiet++; return false; } cuts.push([x, t, bl]); } }
      for (const [x, t, l] of cuts) { this.stat.cut++; if (l > x.w * .25) this.stat.cutLoud++; if (x === v) v.t1 = t; else this.cut(x, t, now); }
    }
    this.heard.set(v.who, v.t0); this.v.push(v); const K = (L || []).filter(x => x > now - .2); K.push(v.t0); this.last.set(v.key, K); return true;
  }
  cut(x, t, now) {
    x.t1 = t; if (!x.s) return; if (x.t0 > now && t - x.t0 < .015) { x.g.disconnect(); x.s.stop(x.t0); x.t1 = x.t0; const L = this.last.get(x.key), i = L ? L.indexOf(x.t0) : -1; if (i >= 0) L.splice(i, 1); if (this.heard.get(x.who) === x.t0) this.heard.set(x.who, x.was); return; }   // ほぼ同時なら、はじめから鳴らさない
    const a = Math.max(t - FADE, now, x.t0), g = x.g.gain, lv = x.ramp && a > x.ramp ? x.lv * Math.max(0, 1 - (a - x.ramp) / .06) : x.lv;
    g.cancelScheduledValues(a); g.setValueAtTime(lv, a); g.linearRampToValueAtTime(0, a + FADE); x.s.stop(a + FADE); x.t1 = a + FADE;
  }
  on(t) { let n = 0; for (const x of this.v) if (x.t0 <= t && x.t1 > t) n++; return n; }
}
