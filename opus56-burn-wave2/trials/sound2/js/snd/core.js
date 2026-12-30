/* 音の土台。素材の表から、その場で音を組み立てて鳴らす。
 * 考え方の出どころは DESIGN.md。コードはすべて書き起こし。 */
var Snd = (() => {
  'use strict';
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), dB = x => Math.pow(10, x / 20);

  /* ---- 乱数：種から決まる。用途ごとに別の流れを使い、互いに影響させない ---- */
  function stream(seed, label = '') {
    let s = (seed * 2654435761) >>> 0 || 1;
    for (const ch of label) s = Math.imul(s ^ ch.codePointAt(0), 1540483477) >>> 0;
    s = s || 88675123;
    const r = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    for (let i = 0; i < 6; i++) r();
    r.in = (a, b) => a + (b - a) * r();
    return r;
  }

  /* ---- 音階：どの素材も同じ5音の上を歩くので、重なっても濁りにくい ---- */
  const SCALES = [[0, 2, 4, 7, 9], [0, 2, 5, 7, 9], [0, 3, 5, 7, 10], [0, 2, 4, 7, 11]];
  let steps = SCALES[0], root = 73.42;
  function freq(deg) {
    const n = steps.length, o = Math.floor(deg / n);
    return root * Math.pow(2, (steps[deg - o * n] + 12 * o) / 12);
  }

  /* ---- 出口：残響 → 丸める曲線。圧縮器は音量を勝手に持ち上げるので使わない ---- */
  let ctx = null, R = stream(1), bus, taps, band, wet, master, noise, seed = 1, plays = 0;
  let live = [];
  const node = (type, props) => { const n = ctx['create' + type](); for (const k in props) n[k].value !== undefined ? n[k].value = props[k] : n[k] = props[k]; return n; };

  function build(c, dest, opt = {}) {
    ctx = c; live = []; seed = opt.seed || 1; plays = 0; R = stream(seed, 'noise');
    const len = Math.floor(c.sampleRate * 1.5), nb = c.createBuffer(1, len, c.sampleRate), d = nb.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = R() * 2 - 1;
    noise = nb;
    // 小さな部屋の響き。消えるほど暗くなる
    const L = Math.floor(c.sampleRate * .85), ir = c.createBuffer(2, L, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const x = ir.getChannelData(ch); let lp = 0;
      for (let i = 0; i < L; i++) { const t = i / L; lp += (.75 - .6 * t) * (R() * 2 - 1 - lp); x[i] = lp * Math.pow(1 - t, 3) * Math.min(1, i / 400); }
    }
    const curve = new Float32Array(2049);
    for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1, a = Math.abs(x); curve[i] = Math.sign(x) * (a < .5 ? a : .5 + .38 * Math.tanh((a - .5) / .38)); }
    bus = node('Gain'); taps = node('Gain'); band = node('Gain'); wet = node('Gain', { gain: opt.wet ?? .5 });
    master = node('Gain', { gain: opt.volume ?? 1 });
    const conv = c.createConvolver(), clip = c.createWaveShaper(), low = node('BiquadFilter', { type: 'highpass', frequency: 45, Q: .5 });
    conv.buffer = ir; clip.curve = curve;
    taps.connect(bus); band.connect(bus); bus.connect(master); bus.connect(conv); conv.connect(wet); wet.connect(master);
    master.connect(low); low.connect(clip); clip.connect(dest || c.destination);
  }

  /* ---- 部品 ---- */
  /** 0から立ち上がり、指数で消える音量。0に置いてから始めるので、頭にプチ音が出ない */
  function env(p, t, peak, atk, tau) { p.value = 0; p.setValueAtTime(0, t); p.linearRampToValueAtTime(peak, t + atk); p.setTargetAtTime(0, t + atk, tau); }
  function hiss(t, dur, chain, out) {
    const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true;
    let n = s; for (const x of chain) n = n.connect(x); n.connect(out);
    s.start(t, R() * 1.4); s.stop(t + dur); return s;
  }

  /** 1つの音を鳴らす。o = {mat, t, f, v:強さ, damp:余韻の長さ0〜1, soft:やわらかさ0〜1, pan, out, seed, prio} */
  function strike(o) {
    const m = o.table || MATERIAL[o.mat], t = Math.max(o.t, ctx.currentTime), f = o.f, r = stream(o.seed ?? ++plays, o.mat + seed);
    const damp = o.damp ?? 1, soft = o.soft ?? 0, v = o.v ?? 1;
    const g = node('Gain', { gain: dB(m.cal + r.in(-1, 1)) * v }), srcs = [], parts = [];
    let out = g, end = t;
    if (soft > .02) { const lp = node('BiquadFilter', { type: 'lowpass', frequency: 14000 * Math.pow(.09, soft), Q: .4 }); lp.connect(g); out = lp; }
    const pan = node('StereoPanner', { pan: clamp(o.pan || 0, -1, 1) }); g.connect(pan); pan.connect(o.out || taps);
    const tune = Math.pow(2, r.in(-4, 4) / 1200), spot = r.in(.12, .42);   // spot＝たたく場所。音の束の釣り合いが毎回少し変わる

    if (m.modes) {
      let to = out, lfo = null;
      if (m.wah) {
        const w = node('BiquadFilter', { type: 'lowpass', Q: m.wah[3] });
        w.frequency.setValueAtTime(f * m.wah[0], t); w.frequency.setTargetAtTime(f * m.wah[1], t, m.wah[2] * damp); w.connect(out); to = w;
      }
      if (m.wob) {
        lfo = ctx.createOscillator(); const dep = ctx.createGain(), u = r.in(.85, 1.15);
        lfo.frequency.setValueAtTime(m.wob[0] * u, t); lfo.frequency.exponentialRampToValueAtTime(m.wob[1] * u, t + .5);
        env(dep.gain, t, m.wob[2] * r.in(.8, 1.2), .012, m.wob[3]); lfo.connect(dep); lfo.start(t); srcs.push(lfo); lfo.depth = dep;
        if (m.wob[4] && to !== out) { const mouth = node('Gain', { gain: m.wob[4] }); dep.connect(mouth); mouth.connect(to.detune); }   // 高さのゆれに合わせて、口も開け閉めする
      }
      m.modes.forEach(([ratio, lv], i) => {
        const fi = f * ratio * tune; if (fi > 15000) return;
        const tau = damp / (Math.PI * fi * m.loss + 1 / m.ring), a = lv * (.55 + .45 * Math.abs(Math.sin(Math.PI * (i + 1) * spot)) / .9) * .3;
        for (const dir of m.split && i < 2 ? [-1, 1] : [0]) {
          const osc = node('Oscillator', { type: m.wave || 'sine' }), e = ctx.createGain(), fk = fi + dir * m.split * .5 * (1 + i * .8) || fi;
          if (m.bend) { osc.frequency.setValueAtTime(fk * m.bend[0], t); osc.frequency.setTargetAtTime(fk, t, m.bend[1]); } else osc.frequency.value = fk;
          if (lfo) lfo.depth.connect(osc.detune);
          env(e.gain, t, dir ? a * (dir < 0 ? .8 : .32) : a, m.atk, tau);
          osc.connect(e); e.connect(to); osc.start(t); osc.stop(t + m.atk + tau * 7.5); srcs.push(osc);
        }
        end = Math.max(end, t + tau * 7.5); parts.push({ f: fi, a: a * v, tau });
      });
      if (lfo) lfo.stop(end);
    }
    if (m.bub) {
      const b = m.bub, n = Math.round(r.in(b.n[0], b.n[1])); let at = t;
      for (let k = 0; k < n; k++) {
        const fk = f * tune * (k ? Math.pow(2, r.in(...b.spread)) : 1), tau = b.tau * damp * Math.pow(700 / fk, .4) * r.in(.8, 1.3);
        const osc = ctx.createOscillator(), e = ctx.createGain(), a = .34 * (k ? r.in(.3, .85) : 1);
        osc.frequency.setValueAtTime(fk, at); osc.frequency.exponentialRampToValueAtTime(fk * b.rise * r.in(.85, 1.2), at + tau * 3.2);
        env(e.gain, at, a, .004, tau); osc.connect(e); e.connect(out); osc.start(at); osc.stop(at + tau * 8); srcs.push(osc);
        parts.push({ f: fk * 1.2, a: a * v * .5, tau, t: at }); end = Math.max(end, at + tau * 8); at += b.gap * r.in(.5, 1.5);
      }
    }
    const tilt = o.deg != null ? Math.pow(2, (o.deg - m.walk[2]) / 14) : 1;   // 高さのない音は、段で明るさを変える
    if (m.grain) {
      const q = m.grain, n = Math.round(r.in(q.n[0], q.n[1]) * (.5 + .5 * damp)), span = q.span * (.45 + .55 * damp) * r.in(.88, 1.12);
      const bp = node('BiquadFilter', { type: 'bandpass', Q: q.q }), e = ctx.createGain(); e.gain.value = 0; e.gain.setValueAtTime(0, t);
      // つぶは1つの雑音から切り出す。時刻をならべ、山の形に合わせて強さを決める
      const ts = Array.from({ length: n }, () => r()).sort((a, b) => a - b);
      let last = 0, top = 0;
      for (const u of ts) {
        const at = Math.max(last + .0012, u * span), j = Math.max(1, q.shape.findIndex(p => p[0] >= u)), [x0, y0] = q.shape[j - 1], [x1, y1] = q.shape[j], h = y0 + (y1 - y0) * (u - x0) / (x1 - x0);
        const a = q.lv * h * Math.pow(r(), q.pow);
        bp.frequency.setValueAtTime(q.f[0] * Math.pow(q.f[1] / q.f[0], r()) * tilt, t + at);
        const tail = top * Math.exp(-(at - last - .0008) / q.len); top = Math.hypot(a, tail);   // 前のつぶの余韻を切らずに、力を足す
        e.gain.setValueAtTime(tail, t + at); e.gain.linearRampToValueAtTime(top, t + at + .0008); e.gain.setTargetAtTime(0, t + at + .0008, q.len); last = at;
      }
      srcs.push(hiss(t, span + .06, [bp, e], out)); end = Math.max(end, t + span + .06);
    }
    if (m.hit) {
      const [type, hf, hq, tau, lv] = m.hit, fl = node('BiquadFilter', { type, frequency: hf * (m.modes ? 1 : tilt), Q: hq }), e = ctx.createGain();
      env(e.gain, t, lv * r.in(.75, 1.1), .001, tau); srcs.push(hiss(t, tau * 8 + .01, [fl, e], out)); end = Math.max(end, t + tau * 8 + .01);
    }
    const h = { mat: o.mat, t, end, g, n: srcs.length, srcs, parts, prio: o.prio ?? 0, v, tau: Math.max(.05, ...parts.map(p => p.a > .1 * v ? p.tau : 0)), base: g.gain.value };
    live.push(h); return h;
  }

  /** ひと吹きの風。o = {t, dur, f, to, q, v, pan} */
  function swish(o) {
    const t = Math.max(o.t ?? now(), ctx.currentTime), bp = node('BiquadFilter', { type: 'bandpass', Q: o.q ?? 1.2 }), e = ctx.createGain(), p = node('StereoPanner', { pan: clamp(o.pan || 0, -1, 1) });
    bp.frequency.setValueAtTime(o.f, t); bp.frequency.exponentialRampToValueAtTime(o.to, t + o.dur);
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(o.v ?? .2, t + o.dur * .6); e.gain.linearRampToValueAtTime(0, t + o.dur);
    p.connect(taps); hiss(t, o.dur + .02, [bp, e], p);
  }

  const now = () => ctx.currentTime;
  /** 鳴っている音源の数と、いまの大きさ */
  function prune(t) { live = live.filter(h => h.end > t); }
  function sources(t) { prune(t); let n = 0; for (const h of live) n += h.n; return n; }
  const level = (h, t) => t < h.t ? h.v : h.v * Math.exp(-(t - h.t) / h.tau);
  /** 音をなめらかに消して、音源を空ける */
  function fade(h, t, tau = .025) {
    h.g.gain.cancelScheduledValues(t); h.g.gain.setTargetAtTime(0, t, tau);
    h.end = t + tau * 7; for (const s of h.srcs) try { s.stop(h.end); } catch (e) { /* もう止まっている */ }
    h.gone = true;
  }

  return {
    stream, freq, strike, swish, fade, build, sources, level, prune, dB, clamp,
    get ctx() { return ctx; }, get live() { return live; }, get bandOut() { return band; }, get tapOut() { return taps; }, get master() { return master; },
    scale(i, semis = 0) { steps = SCALES[i % SCALES.length]; root = 73.42 * Math.pow(2, semis / 12); }, get size() { return steps.length; },
  };
})();
