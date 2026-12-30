'use strict';
// 効果音：音は「層の表」。先に波形へ焼いておき、鳴らす瞬間は再生するだけにする。
// 音の定義 { lv: 目標の大きさ(LUFS), takes: 録り直しの数, vary/varyF/varyG: ばらつき(半音/半音/dB), voices, cool, calm, wet, layers: [層…] }
// 層 { w: 'sin'|'noise'|'grain', f: 高さ(grain は1秒あたりの粒数), to: 終わりの高さ, modes: [[倍率,強さ,長さ]…], vib: [Hz,半音], am: [Hz,深さ],
//      at: 遅れ, a: 立ち上がり, h: 保持, d: 減衰, k: 減衰の急さ, lp/bp/hp（To を付けると動く）, q, g: 強さ }
const Kiln = (() => {
  const RATE = 24000, TAU = Math.PI * 2; // 出口で 5.2kHz より上を落とすので、24kHz で足りる
  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const svf = (sr, q) => { let a = 0, b = 0, g = 0, h = 0; const R = 1 / q; return { set(f) { g = Math.tan(Math.PI * Math.min(f, sr * .45) / sr); h = 1 / (1 + g * (g + R)); }, run(x, m) { const v = h * (a + g * (x - b)), w = b + g * v; a = 2 * v - a; b = 2 * w - b; return m === 0 ? w : m === 1 ? v * R : x - v * R - w; } }; };
  // BS.1770 の重みづけで、0.4秒ごとの大きさの最大を測る
  function loud(x, sr = RATE) {
    let K = Math.tan(Math.PI * 1681.97 / sr), Q = .70718, V = 10 ** (3.99984 / 20), B = V ** .49967, z = 1 + K / Q + K * K;
    const c = [(V + B * K / Q + K * K) / z, 2 * (K * K - V) / z, (V - B * K / Q + K * K) / z, 2 * (K * K - 1) / z, (1 - K / Q + K * K) / z]; K = Math.tan(Math.PI * 38.1355 / sr); Q = .50033; z = 1 + K / Q + K * K; const e = [2 * (K * K - 1) / z, (1 - K / Q + K * K) / z];
    let x1 = 0, x2 = 0, u1 = 0, u2 = 0, w1 = 0, w2 = 0, run = 0, best = 0; const W = sr * .4 | 0, p = new Float32Array(x.length + W);
    for (let i = 0; i < p.length; i++) { const s = i < x.length ? x[i] : 0, u = c[0] * s + c[1] * x1 + c[2] * x2 - c[3] * u1 - c[4] * u2, w = u - 2 * u1 + u2 - e[0] * w1 - e[1] * w2; x2 = x1; x1 = s; u2 = u1; u1 = u; w2 = w1; w1 = w; p[i] = w * w; run += p[i] - (i >= W ? p[i - W] : 0); if (run > best) best = run; }
    return -.691 + 10 * Math.log10(best / W + 1e-12);
  }
  // take 0 が見本。1 以降は、高さ・明るさ・強さ・長さ・雑音を少しずつ変えた録り直し
  function render(def, take = 0, sr = RATE) {
    const r = rng(take * 7919 + 17), j = take ? () => r() * 2 - 1 : () => 0, pitch = 2 ** (j() * (def.vary ?? .06) / 12), bright = 2 ** (j() * (def.varyF || 0) / 12);
    const Ls = def.layers.map(l => ({ ...l, a: Math.max(.002, l.a ?? .016), h: l.h || 0, d: (l.d ?? .3) * (1 + j() * .06), at: l.at || 0, g: (l.g ?? 1) * 10 ** (j() * (def.varyG || 0) / 20) }));
    const x = new Float32Array(Math.ceil(Math.max(...Ls.map(l => l.at + l.a + l.h + l.d)) * sr) + 8);
    Ls.forEach((l, n) => {
      const nz = rng(take * 1009 + n * 31 + 7), s0 = l.at * sr | 0, N = (l.a + l.h + l.d) * sr | 0, f0 = (l.f || 440) * (l.w === 'grain' ? 1 : pitch), sweep = l.to ? Math.log(l.to / (l.f || 440)) : 0, k = l.k || 5, end = Math.exp(-k);
      const modes = (l.modes || [[1, 1, 1]]).filter(m => f0 * m[0] < sr * .42), ph = modes.map(() => 0), F = ['lp', 'bp', 'hp'].map((t, m) => l[t] && { m, f: l[t] * bright, s: Math.log((l[t + 'To'] || l[t]) / l[t]), v: svf(sr, l.q || .8) }).filter(Boolean);
      for (let i = 0; i < N && s0 + i < x.length; i++) {
        const t = i / sr, u = Math.max(0, (t - l.a - l.h) / l.d); let y = 0;
        if (l.w === 'noise') y = nz() * 2 - 1; else if (l.w === 'grain') y = nz() < f0 / sr ? (nz() * 2 - 1) * Math.sqrt(sr / f0) : 0;
        else { let f = f0; if (sweep) f *= Math.exp(sweep * t / (l.a + l.h + l.d)); if (l.vib) f *= 2 ** (l.vib[1] * Math.sin(TAU * l.vib[0] * t) * Math.min(1, t * 3) / 12); for (let m = 0; m < modes.length; m++) { const [mr, mg, ml] = modes[m]; ph[m] += TAU * f * mr / sr; y += Math.sin(ph[m]) * mg * (ml < 1 ? Math.exp(-k * u * (1 / ml - 1)) : 1); } }
        for (const q of F) { if (!(i & 15)) q.v.set(q.f * Math.exp(q.s * i / N)); y = q.v.run(y, q.m); }
        if (l.am) y *= 1 - l.am[1] * (.5 + .5 * Math.cos(TAU * l.am[0] * t));
        const e = t < l.a ? Math.sin(Math.PI / 2 * t / l.a) ** 2 : t < l.a + l.h ? 1 : Math.max(0, (Math.exp(-k * u) - end) / (1 - end));
        x[s0 + i] += y * e * l.g;
      }
    });
    let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v)); const g = Math.min(10 ** (((def.lv ?? -30) - loud(x, sr)) / 20), .9 / (pk || 1)); for (let i = 0; i < x.length; i++) x[i] *= g; return x;
  }
  return { RATE, rng, render, loud };
})();
if (typeof window === 'undefined' && typeof postMessage === 'function') onmessage = e => { for (const [name, def, take] of e.data) { const x = Kiln.render(def, take); postMessage([name, take, x], [x.buffer]); } }; // 裏方として読み込まれた時

const Sfx = (() => {
  const bank = {}, all = [], SRC = typeof document === 'undefined' ? '' : document.currentScript.src;
  const opt = { cool: .03, voices: 4, total: 12, fade: .06, hold: .6, calm: .3, crowd: .3 }; // 連打抑制 / 同じ音の上限 / 全体の上限 / 古い音を消す長さ / 鳴らせない間とっておく長さ（秒）/ 慣れ（同じ音を続けるほど小さく）/ 混みぐあい（ほかの音が5つ以上鳴っているほど小さく）。後ろの2つは 0 で無効
  const stat = { play: 0, skip: 0, steal: 0, late: 0 }; let held = null;
  const put = (s, t, x) => { const b = new AudioBuffer({ length: x.length, numberOfChannels: 1, sampleRate: Kiln.RATE }); b.copyToChannel(x, 0); s.takes[t] = b; };
  function define(defs) { for (const n in defs) bank[n] = { name: n, def: defs[n], takes: [], v: -1, t: -9, heat: 0, on: [] }; }
  // 使う順に焼く。裏方（Worker）が使えなければ、表で少しずつ
  function bake(names = Object.keys(bank)) {
    const jobs = []; for (let t = 0; t < 4; t++) for (const n of names) if (t < (bank[n].def.takes || 1) && !bank[n].takes[t]) jobs.push([n, bank[n].def, t]);
    return new Promise(done => {
      let left = jobs.length, w = null; const one = (n, t, x) => { if (!bank[n].takes[t]) put(bank[n], t, x); if (!--left) { if (w) w.terminate(); done(); } };
      const slow = () => { const i = jobs.findIndex(q => !bank[q[0]].takes[q[2]]); if (i < 0) return done(); const [n, d, t] = jobs.splice(i, 1)[0]; put(bank[n], t, Kiln.render(d, t)); setTimeout(slow, 30); };
      if (!left) return done(); try { w = new Worker(SRC); w.onmessage = e => one(...e.data); w.onerror = () => { w.terminate(); w = null; slow(); }; w.postMessage(jobs); } catch (e) { slow(); }
    });
  }
  function drop(v) { for (const l of [v.s.on, all]) { const i = l.indexOf(v); if (i >= 0) l.splice(i, 1); } }
  function steal(v) { const t = Core.ctx.currentTime; stat.steal++; v.g.gain.setTargetAtTime(0, t, opt.fade / 4); try { v.src.stop(t + opt.fade * 1.6); } catch (e) {} drop(v); }
  // o: { vol, rate, pan, at: 遅らせる秒, wet, free: 上限を数えない（BGM 用）, to: 出口 }
  function play(name, o = {}) {
    const c = Core.ready(), s = bank[name]; if (!s) return;
    if (!c) { if (!o.free) held = [name, o, performance.now()]; return; } // まだ鳴らせない：最後の1つだけ覚えておく
    const at = (o.when || c.currentTime + .003) + (o.at || 0); let vol = o.vol ?? 1;
    if (!o.free) {
      if (Math.abs(at - s.t) < (s.def.cool ?? opt.cool)) { stat.skip++; return; }
      s.heat = s.heat * Math.exp(-Math.abs(at - s.t) / 1.2) + 1; s.t = at; vol *= s.heat ** -(s.def.calm ?? opt.calm);
      for (const v of all.filter(v => v.end <= c.currentTime)) drop(v); // 鳴り終わりは時刻で数える（描画が重くても正しい）
      while (s.on.length >= (s.def.voices || opt.voices)) steal(s.on[0]);
      while (all.length >= opt.total) steal(all[0]);
      if (all.length > 4) vol *= (all.length / 4) ** -opt.crowd;
    }
    if (!s.takes.length) { stat.late++; put(s, 0, Kiln.render(s.def, 0)); } // 焼き上がる前にさわられた：その場で1つだけ焼く
    const have = s.takes.map((b, i) => i).filter(i => s.takes[i] && i !== s.v); s.v = have.length ? have[Math.random() * have.length | 0] : s.v; // 直前と同じものは選ばない
    const src = c.createBufferSource(), g = c.createGain(); src.buffer = s.takes[s.v]; src.playbackRate.value = o.rate || 1; g.gain.value = vol; src.connect(g); let e = g;
    if (o.pan && c.createStereoPanner) { e = c.createStereoPanner(); e.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(e); }
    e.connect(o.to || Core.bus.out); const wet = o.wet ?? s.def.wet ?? .8; let w = null; if (wet) { w = c.createGain(); w.gain.value = wet; e.connect(w); w.connect(o.send || Core.bus.rev); }
    const v = { s, src, g, end: at + src.buffer.duration / src.playbackRate.value }; if (!o.free) { s.on.push(v); all.push(v); } src.onended = () => { g.disconnect(); e.disconnect(); if (w) w.disconnect(); }; src.start(at); stat.play++; return v;
  }
  if (typeof document !== 'undefined') Core.onRun(() => { const h = held; held = null; if (h && performance.now() - h[2] < opt.hold * 1000) play(h[0], h[1]); });
  return { opt, stat, bank, all, define, bake, play };
})();
