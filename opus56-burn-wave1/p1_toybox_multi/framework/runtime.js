'use strict';
/* 16のへやのおうち（p1_toybox_multi）共通ランタイム。部屋（部品）は TOYBOX.room({...}) で自分を登録するだけ。
   入力・画質調整・検査口は toybox16 の実績品を引き継ぎ、箱・住人・音色・おみやげは作り直した。約束の全文は FRAMEWORK.md。 */
const TOYBOX = (() => {
  const W = 1366, H = 1024, DT = 1 / 60, TAU = Math.PI * 2, K = TOYKIT;
  const BLEED = Object.freeze({ x: -240, y: -60, w: 1846, h: 1144 });
  const THUMB = Object.freeze({ w: 300, h: 210 });
  const HOME = Object.freeze({ x: 72, y: 72, r: 50, zone: 150 });
  const defs = [], errors = [];
  const { clamp, lerp, smooth, easeOut, easeBack, mulberry, buddy, rr, glow, shadow, mix, tone } = K;
  const fail = (where, e) => {
    const m = where + ': ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e);
    if (errors.length < 50) errors.push(m);
    if (typeof console !== 'undefined') console.error('[toybox] ' + m);
  };

  function room(def) {
    for (const k of ['id', 'slug', 'accent', 'create', 'thumb', 'gift']) if (!def[k]) throw new Error('room: ' + k + ' がない');
    if (defs.some(d => d.id === def.id)) throw new Error('room: id 重複 ' + def.id);
    defs.push(def);
    defs.sort((a, b) => a.id < b.id ? -1 : 1);
  }

  /* ---------------- 音 ---------------- */
  // 出口は1本: 低域通過 → 小さな部屋の響き → 音量の頭打ち。とがった音が出にくい作り（聞こえ方は耳で未検証）
  const audio = { ctx: null, out: null, noise: null };
  function buildGraph(c) {
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 6; comp.attack.value = .004; comp.release.value = .25; comp.connect(c.destination);
    const soft = c.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 7200; soft.Q.value = .3; soft.connect(comp);
    const m = c.createGain(); m.gain.value = .55; m.connect(soft);
    const n = Math.floor(c.sampleRate * 1.3), ir = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch), r = mulberry(31 + ch); let lp = 0; for (let i = 0; i < n; i++) { const u = i / n; lp += ((r() * 2 - 1) - lp) * lerp(.5, .1, u); d[i] = lp * Math.pow(1 - u, 2.6) * Math.min(1, i / 300); } }
    const rv = c.createConvolver(); rv.buffer = ir; const wet = c.createGain(); wet.gain.value = .34; m.connect(rv); rv.connect(wet); wet.connect(soft);
    const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0), r = mulberry(7); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
    return { ctx: c, out: m, noise: b };
  }
  function audioUnlock() {
    try {
      if (!audio.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; Object.assign(audio, buildGraph(new AC())); }
      if (audio.ctx.state !== 'running') { const p = audio.ctx.resume(); if (p && p.catch) p.catch(() => {}); }
    } catch (e) { audio.ctx = null; }
  }
  const PENTA = [0, 2, 4, 7, 9];
  const degF = d => { d = Math.round(d); const o = Math.floor(d / 5); return 261.63 * Math.pow(2, (PENTA[d - o * 5] + 12 * o) / 12); };
  function makeSfx(live, label, A = audio) {
    let bus = null, voices = 0; const holds = new Set(), ambs = [], rnd = mulberry(label.length * 991 + 17); let clk = 0;
    const getBus = () => {
      if (!live || !A.ctx || (A.ctx.state !== 'running' && !A.offline)) return null;
      if (!bus) { bus = A.ctx.createGain(); bus.connect(A.out); }
      return bus;
    };
    const check = (fn, o, keys) => { for (const k of keys) if (o[k] !== undefined && !Number.isFinite(o[k])) { fail(label + ' sfx.' + fn, new Error(k + ' が数値でない: ' + o[k])); return false; } return true; };
    const now = () => A.ctx.currentTime + (A.at || 0);
    const env = (g, t, a, dur, vol) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dur); };
    const start = (src, g, t, len) => { voices++; src.onended = () => { voices--; try { g.disconnect(); } catch (e) {} }; src.start(t); src.stop(t + len); };
    const S = {
      tone(o = {}) {
        if (!check('tone', o, ['f', 'to', 'dur', 'vol', 'delay', 'attack'])) return;
        const b = getBus(); if (!b || voices > 40) return;
        const c = A.ctx, t = now() + Math.max(0, o.delay || 0), dur = clamp(o.dur || 0.3, 0.02, 6), a = clamp(o.attack || 0.006, 0.002, 2);
        const os = c.createOscillator(), g = c.createGain(); os.type = o.type || 'sine';
        os.frequency.setValueAtTime(clamp(o.f || 440, 20, 9000), t); if (o.to) os.frequency.exponentialRampToValueAtTime(clamp(o.to, 20, 9000), t + a + dur);
        env(g, t, a, dur, clamp(o.vol === undefined ? 0.25 : o.vol, 0, 0.5) * (o.type === 'square' || o.type === 'sawtooth' ? .35 : 1)); os.connect(g); g.connect(b); start(os, g, t, a + dur + 0.03);
      },
      noise(o = {}) {
        if (!check('noise', o, ['f', 'to', 'dur', 'vol', 'delay', 'attack', 'q'])) return;
        const b = getBus(); if (!b || voices > 40) return;
        const c = A.ctx, t = now() + Math.max(0, o.delay || 0), dur = clamp(o.dur || 0.2, 0.02, 6), a = clamp(o.attack || 0.004, 0.002, 2);
        const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = A.noise; s.loop = true;
        fl.type = o.kind || 'bandpass'; fl.Q.value = clamp(o.q || 1, 0.1, 20); fl.frequency.setValueAtTime(clamp(o.f || 1000, 30, 12000), t); if (o.to) fl.frequency.exponentialRampToValueAtTime(clamp(o.to, 30, 12000), t + a + dur);
        env(g, t, a, dur, clamp(o.vol === undefined ? 0.2 : o.vol, 0, 0.5)); s.connect(fl); fl.connect(g); g.connect(b); start(s, g, t, a + dur + 0.03);
      },
      hold(o = {}) {
        const st = { f: o.f || 440, vol: o.vol || 0 }; let n = null, dead = false;
        const make = () => {
          const b = getBus(); if (!b || n || dead) return; const c = A.ctx, g = c.createGain(); g.gain.value = 0.0001; let src, fr;
          if (o.type === 'noise') { src = c.createBufferSource(); src.buffer = A.noise; src.loop = true; const fl = c.createBiquadFilter(); fl.type = o.kind || 'bandpass'; fl.Q.value = clamp(o.q || 1, 0.1, 20); src.connect(fl); fl.connect(g); fr = fl.frequency; }
          else { src = c.createOscillator(); src.type = o.type || 'sine'; src.connect(g); fr = src.frequency; }
          fr.value = clamp(st.f, 20, 12000); g.connect(b); src.start(); n = { src, g, fr };
        };
        const h = {
          set(p = {}) { if (dead || !check('hold.set', p, ['f', 'vol'])) return; if (p.f !== undefined) st.f = p.f; if (p.vol !== undefined) st.vol = p.vol; if (!n && st.vol > 0.0005) make(); if (n) { const t = A.ctx.currentTime; n.fr.setTargetAtTime(clamp(st.f, 20, 12000), t, 0.03); n.g.gain.setTargetAtTime(clamp(st.vol, 0, 0.4), t, 0.05); } },
          stop() { if (dead) return; dead = true; holds.delete(h); if (n) { try { const t = A.ctx.currentTime; n.g.gain.setTargetAtTime(0, t, 0.05); n.src.stop(t + 0.4); } catch (e) {} } },
        };
        holds.add(h); h.set(st); return h;
      },
      // 楽器: deg は音の段（0=ド 1=レ 2=ミ 3=ソ 4=ラ 5=上のド。マイナスは低く）。どう並べても濁らない
      note(inst, deg = 0, o = {}) {
        if (!Number.isFinite(deg) || !check('note', o, ['vol', 'delay', 'dur'])) { fail(label + ' sfx.note', new Error('段が数値でない: ' + deg)); return; }
        const f = degF(clamp(deg, -10, 17)), v = o.vol === undefined ? .2 : o.vol, d = o.delay || 0, L = o.dur || 0;
        switch (inst) {
          case 'bell': S.tone({ f, dur: L || 1.5, vol: v * .8, delay: d }); S.tone({ f: f * 2.76, dur: .55, vol: v * .16, delay: d }); S.tone({ f: f * 2, dur: 1, vol: v * .2, delay: d }); break;
          case 'musicbox': S.tone({ f: f * 2, dur: L || .9, vol: v * .7, delay: d, attack: .003 }); S.tone({ f: f * 6, dur: .16, vol: v * .07, delay: d, attack: .002 }); S.tone({ f, dur: .5, vol: v * .2, delay: d }); break;
          case 'flute': S.tone({ f, dur: L || .5, vol: v * .8, delay: d, attack: .07 }); S.tone({ f: f * 2, dur: (L || .5) * .8, vol: v * .1, delay: d, attack: .09 }); S.noise({ f: f * 2, q: 3, dur: (L || .5) * .6, vol: v * .05, delay: d, attack: .06 }); break;
          case 'pluck': S.tone({ f, type: 'triangle', dur: L || .55, vol: v * .9, delay: d, attack: .003 }); S.tone({ f: f * 3, dur: .12, vol: v * .1, delay: d, attack: .002 }); break;
          case 'wood': S.tone({ f: f * 1.02, to: f * .96, dur: .09, vol: v, delay: d, attack: .002 }); S.noise({ f: 1500, q: 1.4, dur: .035, vol: v * .3, delay: d, attack: .002 }); break;
          case 'bass': S.tone({ f: f / 2, dur: L || .55, vol: v, delay: d, attack: .01 }); S.tone({ f, type: 'triangle', dur: .25, vol: v * .18, delay: d }); break;
          case 'pad': S.tone({ f, dur: L || 2.4, vol: v * .5, delay: d, attack: .5 }); S.tone({ f: f * 1.004, dur: L || 2.4, vol: v * .4, delay: d, attack: .6 }); break;
          default: S.tone({ f, dur: L || .5, vol: v * .9, delay: d, attack: .003 }); S.tone({ f: f * 4, dur: .11, vol: v * .16, delay: d, attack: .002 }); // marimba
        }
      },
      // 効果音: name と、好みで { vol, deg }
      fx(name, o = {}) {
        if (!check('fx', o, ['vol', 'deg', 'delay'])) return; const v = o.vol === undefined ? 1 : o.vol, k = Math.pow(2, clamp(o.deg || 0, -10, 12) / 6), d = o.delay || 0, r = rnd;
        switch (name) {
          case 'pop': S.tone({ f: 300 * k, to: 720 * k, dur: .09, vol: .2 * v, delay: d }); break;
          case 'drop': S.tone({ f: 520 * k, to: 1180 * k, dur: .08, vol: .13 * v, delay: d }); break;
          case 'thud': S.tone({ f: 150 * k, to: 72 * k, dur: .17, vol: .3 * v, delay: d }); S.noise({ f: 320, kind: 'lowpass', dur: .08, vol: .1 * v, delay: d }); break;
          case 'whoosh': S.noise({ f: 380 * k, to: 1100 * k, q: .8, dur: .32, attack: .12, vol: .3 * v, delay: d }); break;
          case 'sparkle': for (let i = 0; i < 5; i++) S.note('musicbox', 5 + Math.floor(r() * 3) + i * 2 - 2, { vol: .08 * v, delay: d + i * .055 }); break;
          case 'tick': S.tone({ f: 980 * k, to: 760 * k, dur: .035, vol: .1 * v, delay: d, attack: .002 }); break;
          case 'splash': S.noise({ f: 1300 * k, to: 480, q: .7, dur: .26, vol: .24 * v, delay: d }); for (let i = 0; i < 3; i++) S.tone({ f: 420 + r() * 340, to: 900 + r() * 500, dur: .07, vol: .07 * v, delay: d + .04 + i * .05 }); break;
          case 'rub': S.noise({ f: 850 * k, q: 1.2, dur: .08, attack: .02, vol: .3 * v, delay: d }); break;
          case 'snap': S.tone({ f: 640 * k, to: 420 * k, dur: .05, vol: .2 * v, delay: d, attack: .002 }); S.tone({ f: 320 * k, dur: .12, vol: .16 * v, delay: d + .015 }); break;
          case 'crumble': for (let i = 0; i < 5; i++) S.noise({ f: 500 + r() * 900, q: 2, dur: .035, vol: .34 * v, delay: d + i * .022 }); break;
          case 'cheer': [0, 2, 3, 5, 7, 10].forEach((n, i) => S.note(i < 5 ? 'marimba' : 'bell', n, { vol: .17 * v, delay: d + i * .085 })); [0, 2, 3].forEach(n => S.note('pad', n, { vol: .1 * v, delay: d + .1 })); break;
          case 'yum': [0, 1, 0].forEach((n, i) => S.tone({ f: 300 * k + n * 60, to: 250 * k + n * 60, dur: .1, vol: .14 * v, delay: d + i * .15 })); break;
          case 'giggle': [0, 1, 2, 1].forEach((n, i) => S.tone({ f: (620 + n * 90) * k, to: (760 + n * 90) * k, dur: .07, vol: .09 * v, delay: d + i * .09 })); break;
          default: fail(label + ' sfx.fx', new Error('知らない効果音: ' + name));
        }
      },
      // 部屋の空気: 'rain' 'wind' 'waves' 'birds' 'night' 'fire' 'fair' を小さく流し続ける。返り値の set(0..1) で強さ、stop()
      ambience(kind, vol = 1) {
        const a = { kind, v: clamp(vol, 0, 1), next: 0, h: null, dead: false, set(q) { a.v = clamp(q, 0, 1); }, stop() { a.dead = true; if (a.h) a.h.stop(); } };
        const N = { rain: ['highpass', 1800, .4], wind: ['bandpass', 420, .7], waves: ['lowpass', 520, .4], fire: ['lowpass', 260, .5] }[kind]; if (N) a.h = S.hold({ type: 'noise', kind: N[0], f: N[1], q: N[2], vol: 0 }); ambs.push(a); return a;
      },
      tick(dt) {
        clk += dt; for (const a of ambs) {
          if (a.dead) continue; const v = a.v;
          if (a.h && Math.floor(clk * 6) !== Math.floor((clk - dt) * 6)) a.h.set({ rain: { vol: .022 * v }, wind: { vol: (.03 + .022 * Math.sin(clk * .5) + .012 * Math.sin(clk * 1.3)) * v, f: 420 + 140 * Math.sin(clk * .37) }, waves: { vol: (.034 + .03 * Math.sin(clk * .72)) * v }, fire: { vol: .03 * v } }[a.kind]);
          if (clk < a.next || v <= .01) continue;
          switch (a.kind) {
            case 'birds': { const b = 1500 + rnd() * 900, n = 2 + Math.floor(rnd() * 3); for (let i = 0; i < n; i++) S.tone({ f: b * (1 + rnd() * .15), to: b * (1.12 + rnd() * .2), dur: .06, vol: .022 * v, delay: i * .11, attack: .012 }); a.next = clk + 2.5 + rnd() * 5; break; }
            case 'rain': S.tone({ f: 600 + rnd() * 700, to: 1000 + rnd() * 700, dur: .05, vol: .016 * v }); a.next = clk + .12 + rnd() * .5; break;
            case 'fire': S.noise({ f: 900 + rnd() * 1100, q: 3, dur: .025, vol: .035 * v }); a.next = clk + .1 + rnd() * .7; break;
            case 'night': S.note('pad', [0, 2, 3, 4, 5][Math.floor(rnd() * 5)], { vol: .05 * v, dur: 3 }); a.next = clk + 3 + rnd() * 3; break;
            case 'fair': S.note('marimba', Math.floor(rnd() * 8), { vol: .03 * v }); if (rnd() < .3) S.note('bass', [0, 3][Math.floor(rnd() * 2)], { vol: .04 * v }); a.next = clk + .42 + Math.floor(rnd() * 3) * .42; break;
            default: a.next = clk + 1;
          }
        }
      },
      kill() {
        for (const a of ambs) a.stop(); for (const h of [...holds]) h.stop();
        if (bus) { const b = bus; try { b.gain.setTargetAtTime(0, A.ctx.currentTime, 0.12); } catch (e) {} setTimeout(() => { try { b.disconnect(); } catch (e) {} }, 900); bus = null; }
        live = false;
      },
    };
    return S;
  }

  /* ---------------- 部屋インスタンス ---------------- */
  // mode: 'live'（本番） / 'test'（検査。音なし・手動コマ送り）
  function makeRoom(def, seed, mode, res, memo) {
    const label = 'room-' + def.id, layers = [], rnd = mulberry(seed);
    const r = { def, sparks: 0, sparkAt: [], dead: false, steps: 0, onSpark: null, ptr: null, drawing: false };
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); layers.push(c); return c; };
    const sfx = makeSfx(mode === 'live', label);
    const rand = () => { if (r.drawing) fail(label, new Error('draw() の中で api.rand は禁止')); return rnd(); };
    const api = Object.freeze({
      ...K, W, H, BLEED, DT, TAU, sfx,
      rand, range: (a, b) => a + (b - a) * rand(), pick: a => a[Math.floor(rand() * a.length)],
      canvas: mk, memo: memo || {},
      layer(w, h, paint, scale) {
        const k = scale || Math.min(res, 1.5), c = mk(w * k, h * k), g = c.getContext('2d');
        g.scale(k, k); if (paint) paint(g); return c;
      },
      spark(x, y) { r.sparks++; if (r.sparks < 200) r.sparkAt.push(r.steps); if (r.onSpark) r.onSpark(Number.isFinite(x) ? x : W / 2, Number.isFinite(y) ? y : H / 2); },
    });
    // 本番では、1コマの例外で遊びを消さない: そのコマだけ飛ばして続け、同じ所で40コマ続くか合計300回をこえた時だけおうちへもどす。検査（test）では1回で止めて見つける
    const row = {}; let slips = 0;
    const guard = (name, fn) => {
      if (r.dead) return undefined;
      try { const v = fn(); row[name] = 0; return v; }
      catch (e) { row[name] = (row[name] || 0) + 1; slips++; if (row[name] === 1) fail(label + '.' + name, e); if (mode !== 'live' || !inst || row[name] >= 40 || slips > 300) r.dead = true; else r.slip = name; return undefined; }
    };
    let inst = null;
    guard('create', () => { inst = def.create(api); for (const k of ['update', 'draw', 'down', 'move', 'up', 'hint', 'state']) if (typeof inst[k] !== 'function') throw new Error(k + '() がない'); });
    r.feed = (k, x, y, cancelled) => {
      let p = r.ptr;
      if (k === 'down') { p = r.ptr = { x, y, px: x, py: y, sx: x, sy: y, vx: 0, vy: 0, cancelled: false, _x: x, _y: y }; guard('down', () => inst.down(p)); }
      else if (p) {
        p.px = p.x; p.py = p.y; p.x = x; p.y = y;
        if (k === 'move') guard('move', () => inst.move(p));
        else { p.cancelled = !!cancelled; r.ptr = null; guard('up', () => inst.up(p)); }
      }
    };
    // 速度はコマ単位で推定: 事前に最新位置を渡す
    r.velocity = (x, y, dt) => { const p = r.ptr; if (!p) return; dt = Math.max(dt, 1 / 240); p.vx = lerp(p.vx, (x - p._x) / dt, 0.6); p.vy = lerp(p.vy, (y - p._y) / dt, 0.6); p._x = x; p._y = y; };
    r.step = () => { r.steps++; guard('update', () => inst.update(DT)); if (mode === 'live') sfx.tick(DT); };
    r.draw = (g, view) => {
      const m = g.miterLimit; r.drawing = true; g.miterLimit = 91.37; g.save(); g.miterLimit = m; r.slip = ''; guard('draw', () => inst.draw(g, view));
      if (r.slip) for (let i = 0; i < 300 && Math.abs(g.miterLimit - 91.37) > .01; i++) g.restore(); else g.restore(); // 途中で止まった時は、積み残した save を印の所まで全部もどす
      g.miterLimit = m; r.slip = ''; r.drawing = false;
    };
    r.hint = () => guard('hint', () => inst.hint());
    r.state = () => guard('state', () => inst.state());
    r.kill = () => { r.dead = true; try { if (inst && inst.dispose) inst.dispose(); } catch (e) { fail(label + '.dispose', e); } sfx.kill(); for (const c of layers) c.width = c.height = 0; layers.length = 0; };
    r.layerPixels = () => layers.reduce((s, c) => s + c.width * c.height, 0); r.layerCount = () => layers.length;
    return r;
  }

  const hintValid = h => h && Array.isArray(h.path) && h.path.length > 0 && h.path.every(q => Number.isFinite(q[0]) && Number.isFinite(q[1]));
  function along(path, t) {
    if (path.length < 2) return path[0];
    const seg = []; let L = 0;
    for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); seg.push(d); L += d; }
    let d = clamp(t, 0, 1) * L;
    for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const u = seg[i] ? clamp(d / seg[i], 0, 1) : 1; return [lerp(path[i][0], path[i + 1][0], u), lerp(path[i][1], path[i + 1][1], u)]; } d -= seg[i]; }
    return path[path.length - 1];
  }
  const hintMs = h => h.ms || (h.path.length > 1 ? 800 : 120);

  /* ================= 外枠（16のへやのおうち）================= */
  let cv, g, view = { x: 0, y: 0, w: W, h: H }, S = 1, quality = 1, baseRes = 1, blank = false;
  let scene = 'hub', cur = null, curIdx = -1, tr = 0, clock = 0;
  const lit = new Set(), stars = [], ripples = [];
  let queue = [], pid = null, homePress = 0, fly = null;
  let idle = 0, ghost = null, touched = false; const memos = {};
  const hub = { bounce: [], ptr: null, bud: { i: 5, from: 5, t: 1, wait: 2 }, party: 0, over: -1, L: null, thumbs: [], next: 0, drop: [], gb: [], day: 0, smoke: K.motes(26), conf: K.motes(170), puff: 0, parties: 0, n: 0, since: 0, pt: 0, fw: [] };
  let hubSfx = null, hubRand = mulberry(1), airDay = null, airNight = null;
  const CW = 282, CH = 195, GX = (W - CW * 4) / 2, GY = 150, TW = 264, TH = 185;
  const cell = i => ({ x: GX + (i % 4) * CW + (CW - TW) / 2, y: GY + Math.floor(i / 4) * CH + (CH - TH) / 2, w: TW, h: TH });
  const cellAt = (x, y) => { const c = Math.floor((x - GX) / CW), r = Math.floor((y - GY) / CH), i = r * 4 + c; return c >= 0 && c < 4 && r >= 0 && r < 4 && i < defs.length ? i : -1; };
  const giftAt = i => ({ x: 56 + i * 83.6, y: 1012 - (i % 2) * 12 });
  const giftHit = (x, y) => { if (y < 938) return -1; for (let i = 0; i < defs.length; i++) { const p = giftAt(i); if (lit.has(defs[i].id) && Math.abs(x - p.x) < 44 && y > p.y - 84) return i; } return -1; };
  const sun = () => hub.party > 0 ? 1 : smooth((Math.sin(hub.day * TAU / 110 - 1.1) + .15) / .7), night = () => smooth(hub.n);
  const dusk = () => { const n = night(); return clamp(n * (1 - n) * 4, 0, 1); };

  function resize() {
    const w = Math.max(200, window.innerWidth), h = Math.max(150, window.innerHeight);
    baseRes = Math.min(window.devicePixelRatio || 1, 2);
    const q = baseRes * quality;
    const cw = Math.round(w * q), ch = Math.round(h * q); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; blank = true; }
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    S = Math.min(cv.width / W, cv.height / H);
    view = { x: (W - cv.width / S) / 2, y: (H - cv.height / S) / 2, w: cv.width / S, h: cv.height / S };
    if (hub.layerK !== Math.min(S / quality, 1.5)) hub.L = null;
  }
  const toStage = (cx, cy) => { const k = cv.width / window.innerWidth; return [cx * k / S + view.x, cy * k / S + view.y]; };
  const toScreen = (x, y) => { const k = cv.width / window.innerWidth; return [(x - view.x) * S / k, (y - view.y) * S / k]; };
  const homeXY = () => [HOME.x + view.x, HOME.y + Math.min(0, view.y)];

  function enter(i) {
    if (scene !== 'hub' || i < 0 || i >= defs.length) return;
    curIdx = i; cur = makeRoom(defs[i], (Date.now() ^ (i * 7919)) >>> 0, 'live', S / quality, memos[defs[i].id] ||= {});
    cur.onSpark = (x, y) => {
      if (!lit.has(defs[i].id)) { lit.add(defs[i].id); fly = { i, x: clamp(x, 140, W - 140), y: clamp(y, 200, H - 120), t: -1.2 }; }
      if (stars.length < 60) for (let k = 0; k < 14; k++) stars.push({ x, y, vx: (hubRand() - .5) * 560, vy: -hubRand() * 520 - 60, t: 0, d: hubRand() * .25, h: hubRand() });
    };
    scene = 'enter'; tr = 0; idle = 0; ghost = null; touched = false; if (airDay) { airDay.set(0); airNight.set(0); }
    if (hubSfx) { hubSfx.note('marimba', i % 5, { vol: .16 }); hubSfx.note('marimba', i % 5 + 5, { vol: .14, delay: .1 }); }
  }
  function leave() {
    if (scene !== 'room') return;
    if (cur && cur.ptr) cur.feed('up', cur.ptr.x, cur.ptr.y, true);
    scene = 'exit'; tr = 1; ghost = null; idle = 0; fly = null;
    if (hubSfx) { hubSfx.note('marimba', curIdx % 5 + 5, { vol: .12 }); hubSfx.note('marimba', curIdx % 5, { vol: .12, delay: .1 }); }
    if (lit.size === defs.length && defs.length > 1 && (!hub.parties || (cur && cur.sparks && ++hub.since >= 4))) { hub.party = hub.parties++ ? 12 : 24; hub.since = 0; hub.pt = 0; }
  }

  function hubFeed(k, x, y) {
    if (k === 'down') { hub.ptr = { x, y, sx: x, sy: y, far: 0 }; hub.over = -1; const q = giftHit(x, y); if (q >= 0) { hub.gb[q] = 1; if (hubSfx) hubSfx.note('musicbox', q % 10, { vol: .16 }); } else if (cellAt(x, y) < 0) { if (y < GY && x > 90 && x < W - 90) { hub.puff = 1; if (hubSfx) hubSfx.fx('pop', { vol: .6 }); } else { hub.conf.add({ x, y, r: 13, kind: 'star', color: '#ffe27a', vy: -70, life: 1, spin: 2 }); if (hubSfx) hubSfx.note('musicbox', 5 + Math.floor(hubRand() * 6), { vol: .1 }); } } }
    const p = hub.ptr; if (!p) return;
    p.x = x; p.y = y; p.far = Math.max(p.far, Math.hypot(x - p.sx, y - p.sy));
    const i = cellAt(x, y);
    if (k !== 'up' && i !== hub.over) { hub.over = i; if (i >= 0) { hub.bounce[i] = 1; if (hubSfx) hubSfx.note('marimba', i % 10, { vol: .13 }); } }
    if (k === 'up') { const a = cellAt(p.sx, p.sy); hub.ptr = null; hub.over = -1; if (i >= 0 && a === i && p.far < 90) enter(i); }
  }

  function flush(dt) {
    const q = queue; queue = [];
    if (scene === 'room' && cur && cur.ptr) { let l = cur.ptr; for (const e of q) if (e.k !== 'down') l = e; cur.velocity(l.x, l.y, dt); }
    const [hx, hy] = homeXY();
    for (const e of q) {
      if (e.k === 'down') {
        idle = 0; ghost = null; touched = true; if (ripples.length > 8) ripples.shift(); ripples.push({ x: e.x, y: e.y, t: 0 });
        if (scene === 'room' && Math.hypot(e.x - hx, e.y - hy) < HOME.r * 1.35) { homePress = 1; continue; }
      }
      if (homePress) { if (e.k === 'up') { homePress = 0; if (!e.c && Math.hypot(e.x - hx, e.y - hy) < HOME.r * 2) leave(); } continue; }
      if (scene === 'hub') hubFeed(e.k, e.x, e.y); else if (scene === 'room') cur.feed(e.k, e.x, e.y, e.c);
    }
  }

  const TUNE = [0, 2, 3, 5, 3, 2, 4, 3, 2, 0, 1, 2, 3, 5, 7, 5, 4, 3, 5, 7, 8, 7, 5, 4, 3, 2, 3, 5, 5, 5, 7, 10];
  function step() {
    clock += DT; hub.day += DT * (scene === 'hub' ? 1 : .35); if (hubSfx) hubSfx.tick(DT); hub.n += clamp(sun() - hub.n, -DT / 2.6, DT / 2.6);
    if (scene === 'enter') { tr += DT / .55; if (tr >= 1) { tr = 1; scene = 'room'; } }
    if (scene === 'exit') { tr -= DT / .5; if (tr <= 0) { tr = 0; cur.kill(); cur = null; scene = 'hub'; hub.bounce[curIdx] = 1; if (lit.has(defs[curIdx].id) && !hub.drop[curIdx]) { hub.drop[curIdx] = .001; if (hubSfx) hubSfx.fx('sparkle', { vol: .8, delay: .35 }); } } }
    if (cur && scene !== 'exit') { cur.step(); if (cur.dead) { cur.kill(); cur = null; scene = 'hub'; tr = 0; } }
    for (let i = 0; i < defs.length; i++) { hub.bounce[i] = Math.max(0, (hub.bounce[i] || 0) - DT * 1.8); hub.gb[i] = Math.max(0, (hub.gb[i] || 0) - DT * 1.6); if (hub.drop[i] && hub.drop[i] < 1) hub.drop[i] = Math.min(1, hub.drop[i] + DT / .9); }
    if (scene === 'hub') {
      const b = hub.bud, n = night(); if (airDay && Math.floor(clock * 2) !== Math.floor((clock - DT) * 2)) { airDay.set((1 - n) * .8); airNight.set(n * .8); }
      if (b.t < 1) { b.t = Math.min(1, b.t + DT / .7); if (b.t === 1) { hub.bounce[b.i] = Math.max(hub.bounce[b.i] || 0, .7); b.wait = 2.5 + hubRand() * 2.5; } }
      else if ((b.wait -= DT) <= 0 && defs.length > 1) {
        const un = defs.map((d, i) => i).filter(i => i !== b.i && !lit.has(defs[i].id)), all = defs.map((d, i) => i).filter(i => i !== b.i), a = un.length ? un : all;
        b.from = b.i; b.i = a[Math.floor(hubRand() * a.length)]; b.t = 0;
      }
      if (hub.party > 0) {
        hub.party -= DT; hub.pt += DT; idle = 0; if (hub.party <= 0) hub.day = 46.8; const C = ['#ff7b6b', '#ffd05a', '#6ecb8b', '#62b6f0', '#b48cf0', '#ff9ec7'];
        if (hubRand() < .55) hub.conf.add({ x: view.x + hubRand() * view.w, y: view.y - 20, vy: 90 + hubRand() * 130, drag: 0, life: 9, r: 9, kind: hubRand() < .3 ? 'star' : 'paper', color: C[Math.floor(hubRand() * 6)], rot: hubRand() * 6, spin: 2, sway: 60, fade: .08 });
        if (hub.pt > 1.6 && hub.party > 1.5 && hubRand() < DT * 1.7) { hub.fw.push({ x: view.x + 60 + hubRand() * (view.w - 120), y: 40 + hubRand() * 210, t: 0, c: C[Math.floor(hubRand() * 6)], c2: C[Math.floor(hubRand() * 6)], r: 90 + hubRand() * 70, a: hubRand() * 6, heart: hubRand() < .3 }); if (hubSfx) hubSfx.fx('sparkle', { vol: .35 }); }
        const k = Math.floor(hub.party * 4); if (k !== hub.pn) { hub.pn = k; const q = ((-k % 32) + 32) % 32, d = TUNE[q]; hub.bounce[(q * 5) % 16] = 1; hub.gb[q % 16] = 1; if (hubSfx) { hubSfx.note('marimba', d, { vol: .13 }); hubSfx.note('musicbox', d, { vol: .07 }); if (q % 4 === 0) hubSfx.note('bass', [0, 3, 1, 4][(q / 4) % 4], { vol: .16 }); } }
      }
    }
    if ((hub.puff > 0 || Math.floor(clock * 1.6) !== Math.floor((clock - DT) * 1.6)) && scene !== 'room') { for (let k = 0; k < (hub.puff > 0 ? 4 : 1); k++) hub.smoke.add({ x: 1040 + (hubRand() - .5) * 20, y: 0, vx: 14 + hubRand() * 16, vy: -26 - hubRand() * (hub.puff > 0 ? 60 : 16), r: 15 + hubRand() * 11, life: 3.2, kind: 'puff', color: 'rgba(255,255,255,.62)', drag: .2, sway: 8, rot: hubRand() * 6, fade: .9 }); hub.puff = 0; }
    for (let i = hub.fw.length - 1; i >= 0; i--) if ((hub.fw[i].t += DT) > 1.7) hub.fw.splice(i, 1);
    hub.smoke.update(DT); hub.conf.update(DT);
    for (let i = ripples.length - 1; i >= 0; i--) if ((ripples[i].t += DT) > .5) ripples.splice(i, 1);
    if (fly && (fly.t += DT) > 2.5) { fly = null; if (hubSfx) hubSfx.fx('sparkle', { vol: .5 }); }
    const [hx, hy] = homeXY();
    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i]; s.t += DT;
      if (s.t < .55 + s.d) { s.x += s.vx * DT; s.y += s.vy * DT; s.vx *= .96; s.vy = s.vy * .96 + 9; }
      else { const u = clamp((s.t - .55 - s.d) / .6, 0, 1); s.x = lerp(s.x, hx, u * .25); s.y = lerp(s.y, hy, u * .25); if (u >= 1) stars.splice(i, 1); }
    }
    // 放置が続いたら「ゆびのお手本」を見せる
    if (scene === 'hub' || scene === 'room') {
      idle += DT;
      if (ghost) { ghost.t += DT; if (ghost.t > ghost.dur + 1.1) { ghost = null; idle = 0; } }
      else if (idle > (scene === 'hub' ? 6 : touched ? 9 : 2.2) && !(cur && cur.ptr)) {
        let h = null;
        if (scene === 'room') h = cur.hint(); else { const c = cell(hub.bud.i); h = { path: [[c.x + c.w / 2, c.y + c.h / 2 + 20]] }; }
        if (hintValid(h)) ghost = { h, t: 0, dur: Math.max(.5, hintMs(h) / 1000 * 1.5) }; else idle = 0;
      }
    }
  }

  /* ---- おうちの絵 ---- */
  function bake(k, paint) { const c = document.createElement('canvas'); c.width = Math.ceil(BLEED.w * k); c.height = Math.ceil(BLEED.h * k); const q = c.getContext('2d'); q.scale(k, k); q.translate(-BLEED.x, -BLEED.y); paint(q); return c; }
  function paintSky(q, mode) { // 0 昼 1 夕 2 夜
    const c = [['#7cc8f2', '#c9ecf6', '#fdf1d2'], ['#7a6fc0', '#f49a9c', '#ffd79a'], ['#1d2257', '#3b3f8c', '#6f63b0']][mode], s = q.createLinearGradient(0, BLEED.y, 0, 860); c.forEach((v, i) => s.addColorStop(i / 2, v)); q.fillStyle = s; q.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h); const r = mulberry(12);
    if (mode === 2) { for (let i = 0; i < 170; i++) { const x = BLEED.x + r() * BLEED.w, y = BLEED.y + r() * 760, a = .25 + r() * .7; q.fillStyle = `rgba(255,250,225,${a})`; q.beginPath(); q.arc(x, y, .8 + r() * 1.7, 0, TAU); q.fill(); } }
    const hill = (y, h, col, f, a) => { q.fillStyle = col; q.beginPath(); q.moveTo(BLEED.x, 1100); for (let x = BLEED.x; x <= BLEED.x + BLEED.w; x += 20) q.lineTo(x, y + Math.sin(x * f + a) * h + Math.sin(x * f * 2.3 + a * 2) * h * .3); q.lineTo(BLEED.x + BLEED.w, 1100); q.fill(); };
    const G = [['#bfe3d0', '#97d3a4', '#7cc67a'], ['#c79ac0', '#a58ab0', '#7f9c84'], ['#4b4f96', '#3c4a83', '#35557a']][mode]; hill(700, 40, G[0], .0052, 1); hill(800, 32, G[1], .0071, 2.6); hill(890, 16, G[2], .0043, .6);
    const tree = (x, y, z, col) => { q.fillStyle = tone(col, -.35); q.fillRect(x - 6 * z, y - 40 * z, 12 * z, 44 * z); for (const [dx, dy, rad] of [[-20, -56, 26], [20, -56, 26], [0, -84, 30], [0, -52, 26]]) K.ball(q, x + dx * z, y + dy * z, rad * z, col, { shine: 0 }); };
    const T = ['#6fc07a', '#8f9a86', '#3f6a86'][mode]; [[40, 905, 1.5], [-60, 930, 2.1], [-170, 940, 1.8], [1322, 905, 1.5], [1420, 930, 2.2], [1540, 940, 1.9]].forEach(a => tree(...a, T));
    const gr = q.createLinearGradient(0, 930, 0, 1084); const g2 = [['#a5db7a', '#79bf62'], ['#b0ad78', '#7f9a68'], ['#46789a', '#2f5a80']][mode]; gr.addColorStop(0, g2[0]); gr.addColorStop(1, g2[1]); q.fillStyle = gr; q.fillRect(BLEED.x, 934, BLEED.w, 160); K.texture(q, 'grass', BLEED.x, 934, BLEED.w, 160, .8);
    const cols = ['#ff9db6', '#fff3b8', '#bfa8ff', '#ffffff', '#ffb27a']; for (let i = 0; i < 70; i++) { const x = BLEED.x + r() * BLEED.w, y = 944 + r() * 134; K.flower(q, x, y, 5 + r() * 3.5, mode === 2 ? mix(cols[i % 5], '#3b4a86', .45) : cols[i % 5], { rot: r() * 6 }); }
  }
  const ROOF = q => { q.beginPath(); q.moveTo(66, 158); q.lineTo(196, 30); q.quadraticCurveTo(206, 20, 222, 20); q.lineTo(W - 222, 20); q.quadraticCurveTo(W - 206, 20, W - 196, 30); q.lineTo(W - 66, 158); q.quadraticCurveTo(W - 60, 172, W - 78, 172); q.lineTo(78, 172); q.quadraticCurveTo(60, 172, 66, 158); q.closePath(); };
  function paintHouse(q) {
    K.shadow(q, W / 2, 946, 700, 34, .5, '#2b4a2a');
    // 壁
    const X0 = 96, X1 = W - 96, wl = q.createLinearGradient(X0, 0, X1, 0); wl.addColorStop(0, '#fff3dc'); wl.addColorStop(.6, '#fbe6c6'); wl.addColorStop(1, '#eccfa8'); q.fillStyle = wl; rr(q, X0, 130, X1 - X0, 812, 22); q.fill(); q.save(); rr(q, X0, 130, X1 - X0, 812, 22); q.clip(); K.texture(q, 'paper', X0, 130, X1 - X0, 812, .9);
    for (let i = 1; i < 4; i++) { const y = GY + i * CH; q.fillStyle = 'rgba(160,100,60,.16)'; q.fillRect(X0, y - 3, X1 - X0, 6); q.fillStyle = 'rgba(255,255,255,.5)'; q.fillRect(X0, y + 3, X1 - X0, 2); }
    const sh = q.createLinearGradient(0, 160, 0, 214); sh.addColorStop(0, 'rgba(120,60,50,.36)'); sh.addColorStop(1, 'rgba(120,60,50,0)'); q.fillStyle = sh; q.fillRect(X0, 160, X1 - X0, 60); q.restore();
    // 石の土台
    for (let i = 0, x = X0 - 8, r = mulberry(4); x < X1 + 2; i++) { const w = Math.min(X1 + 8 - x, 40 + r() * 34); K.block(q, x, 930, w - 3, 22, 8, ['#cdbfd0', '#bfb3c9', '#d9cbd2'][i % 3], { lip: 3 }); x += w; }
    // 屋根
    q.save(); ROOF(q); q.save(); q.translate(0, 8); q.fillStyle = 'rgba(90,30,50,.35)'; q.fill(); q.restore(); const rf = q.createLinearGradient(0, 20, 0, 172); rf.addColorStop(0, '#ff9a86'); rf.addColorStop(1, '#df5f63'); ROOF(q); q.fillStyle = rf; q.fill(); q.clip();
    for (let r = 0; r < 6; r++) for (let i = -1; i < 34; i++) { const x = 40 + i * 40 + (r % 2) * 20, y = 34 + r * 27; q.fillStyle = (i * 7 + r * 3) % 5 === 0 ? 'rgba(255,214,150,.30)' : (i + r) % 3 ? 'rgba(255,255,255,.10)' : 'rgba(120,20,50,.10)'; q.beginPath(); q.arc(x, y - 8, 19, 0, Math.PI); q.lineTo(x - 19, y - 22); q.lineTo(x + 19, y - 22); q.fill(); q.strokeStyle = 'rgba(130,30,50,.22)'; q.lineWidth = 2; q.beginPath(); q.arc(x, y - 8, 19, .05, Math.PI - .05); q.stroke(); } q.restore();
    K.block(q, 188, 12, W - 376, 16, 8, '#ffcf7e', { lip: 4 });
    // 煙突（屋根の手前）と、かべのツタ
    K.shadow(q, 1052, 92, 46, 12, .4, '#6a1830'); q.fillStyle = '#e0a184'; q.fillRect(1012, 14, 56, 76); q.fillStyle = 'rgba(110,40,50,.25)'; q.fillRect(1050, 14, 18, 76); q.fillStyle = 'rgba(255,240,220,.45)'; for (let i = 0; i < 6; i++) q.fillRect(1012 + (i % 2) * 26, 26 + i * 11, 24, 2.5); K.block(q, 1002, 4, 76, 18, 7, '#f7dfc0');
    { const r = mulberry(8); for (const [bx, d] of [[105, 1], [W - 105, -1]]) { q.strokeStyle = '#7a9a55'; q.lineWidth = 4; q.lineCap = 'round'; q.beginPath(); for (let y = 930; y > 260; y -= 14) q.lineTo(bx + Math.sin(y * .021 + d) * 7, y); q.stroke(); for (let y = 926; y > 258; y -= 13) { const a = r() * 6.28; K.leaf(q, bx + Math.sin(y * .021 + d) * 7, y, 13 + r() * 9, a, r() < .5 ? '#7cc35a' : '#5fae5c', .5); if (r() < .16) K.flower(q, bx + (r() - .5) * 18, y, 8 + r() * 3, ['#ff9db6', '#fff3b8', '#bfa8ff'][Math.floor(r() * 3)], { rot: r() * 6 }); } } }
    // 屋根裏の丸窓
    q.fillStyle = '#a63f4b'; q.beginPath(); q.arc(W / 2, 96, 47, 0, TAU); q.fill(); K.ball(q, W / 2, 94, 44, '#ffe0a3', { shine: 0 }); q.fillStyle = '#5d6cb4'; q.beginPath(); q.arc(W / 2, 94, 34, 0, TAU); q.fill();
    // 窓わくの受け
    for (let i = 0; i < 16; i++) { const b = cell(i); rr(q, b.x - 7, b.y - 5, b.w + 14, b.h + 14, 27); q.fillStyle = 'rgba(130,80,50,.30)'; q.fill(); }
  }
  function paintHubLayers() {
    const k = hub.layerK = Math.min(S / quality, 1.5);
    hub.L = { sky: [0, 1, 2].map(m => bake(Math.min(k, .8), q => paintSky(q, m))), house: bake(k, paintHouse), shade: bake(.5, q => { q.fillStyle = '#8b8be6'; ROOF(q); q.fill(); rr(q, 88, 130, W - 176, 824, 22); q.fill(); }) };
  }
  function drawHub() {
    if (!hub.L) paintHubLayers();
    const B = BLEED, L = hub.L, n = night(), dk = dusk(), blit = (c, a) => { if (a > .004) { g.globalAlpha = a; g.drawImage(c, B.x, B.y, B.w, B.h); g.globalAlpha = 1; } };
    if (n < 1) blit(L.sky[0], 1); if (n > 0) blit(L.sky[2], n); if (dk > .02) blit(L.sky[1], dk * .85);
    // 太陽と月、雲
    const su = 1 - n; glow(g, 30, 110 + n * 300, 150, '#ffe08a', su * .8); if (su > .02) { g.globalAlpha = su; K.ball(g, 30, 110 + n * 300, 44, '#ffd257', { shine: .3 }); g.globalAlpha = 1; }
    if (n > .02) { const mx = W - 34, my = 330 - n * 230; glow(g, mx, my, 120, '#cfd6ff', n * .6); g.globalAlpha = n; K.ball(g, mx, my, 36, '#fff0bd', { shine: 0 }); g.fillStyle = 'rgba(214,180,120,.35)'; for (const [a, b, r] of [[-10, -6, 7], [9, 10, 9], [12, -13, 5]]) { g.beginPath(); g.arc(mx + a, my + b, r, 0, TAU); g.fill(); } g.globalAlpha = 1; for (let i = 0; i < 12; i++) { const x = [-190, -90, 26, 70, 160, 420, 700, 950, 1230, 1300, 1430, 1560][i], y = [90, 260, 60, 420, -20, -36, -30, -40, 14, 480, 210, 60][i]; glow(g, x, y, 13 + 5 * Math.sin(clock * 2 + i * 2), '#fff6cf', n * (.5 + .4 * Math.sin(clock * 2.3 + i))); } }
    for (let i = 0; i < 4; i++) { const x = ((clock * (7 + i * 2) + i * 520) % 2100) - 380; K.cloud(g, x, [70, 215, 390, 30][i], [.9, .75, .6, .55][i], n > .5 ? '#aab2ea' : '#ffffff', lerp(.95, .4, n)); }
    hub.smoke.draw(g); blit(L.house, 1); if (n > .004) { g.globalCompositeOperation = 'multiply'; blit(L.shade, n * .8); g.globalCompositeOperation = 'source-over'; }
    const pa = hub.party > 0 ? clamp(hub.pt / 2, 0, 1) * clamp(hub.party / 1.5, 0, 1) : 0, beat = pa * Math.pow(Math.abs(Math.sin(hub.party * Math.PI * 2)), 3);
    // 屋根裏の窓でゆれる明かり
    glow(g, W / 2, 94, 62, '#ffdf8f', .25 + n * .55 + Math.sin(clock * 2) * .05); g.save(); g.beginPath(); g.arc(W / 2, 94, 34, 0, TAU); g.clip(); K.friend(g, 'cat', { x: W / 2, y: 146 + Math.sin(clock * .7) * 5, s: .62, lookX: hub.ptr ? clamp((hub.ptr.x - W / 2) / 300, -1, 1) : Math.sin(clock * .6), lookY: .5, blink: clock % 4.1 < .14, t: clock, joy: hub.party > 0 ? 1 : 0, sleep: n > .9 && hub.party <= 0 }); g.restore(); g.strokeStyle = '#ffe9bd'; g.lineWidth = 5; g.beginPath(); g.moveTo(W / 2, 60); g.lineTo(W / 2, 128); g.moveTo(W / 2 - 34, 94); g.lineTo(W / 2 + 34, 94); g.stroke();
    const tk = Math.min(S / quality, 1.5) * TW / THUMB.w;
    for (let m = 0; m < Math.min(4, defs.length); m++) drawThumb(hub.next++ % defs.length, tk);
    for (let i = 0; i < defs.length; i++) {
      if (scene !== 'hub' && i === curIdx && tr > .02) continue;
      if (!hub.thumbs[i]) drawThumb(i, tk);
      const c = cell(i), b = hub.bounce[i] || 0, k = 1 + Math.sin(b * Math.PI * 3) * .06 * b, on = lit.has(defs[i].id), A = defs[i].accent;
      const la = (on ? .16 : 0) + n * (on ? .62 : .46) + (on || n > .1 ? .05 * Math.sin(clock * 2 + i) : 0) + beat * .25; if (la > .02) glow(g, c.x + c.w / 2, c.y + c.h / 2, 200, pa > .3 ? mix('#ffcf7a', A, .45) : '#ffcf7a', la);
      g.save(); g.translate(c.x + c.w / 2, c.y + c.h / 2); g.scale(k, 2 - k); g.translate(-c.w / 2, -c.h / 2);
      rr(g, 0, 0, c.w, c.h, 22); g.save(); g.clip(); g.drawImage(hub.thumbs[i], 0, 0, c.w, c.h); if (n > .02) { const lg = g.createLinearGradient(0, 0, 0, c.h); lg.addColorStop(0, `rgba(255,206,120,${n * .20})`); lg.addColorStop(.7, 'rgba(255,190,120,0)'); g.fillStyle = lg; g.fillRect(0, 0, c.w, c.h); } g.restore();
      g.lineWidth = 9; g.strokeStyle = tone(A, -.22); rr(g, 1, 2.5, c.w - 2, c.h - 2, 21); g.stroke(); g.lineWidth = 7.5; g.strokeStyle = A; rr(g, 0, 0, c.w, c.h, 22); g.stroke(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.55)'; rr(g, -1.5, -1.5, c.w + 3, c.h + 3, 23); g.stroke();
      g.restore();
      if (on) { const x = c.x + c.w - 20, y = c.y + 19, p = 1 + .08 * Math.sin(clock * 3 + i); glow(g, x, y, 34, '#ffe27a', .8); g.fillStyle = '#fff'; K.starPath(g, x, y, 17 * p, 0); g.fill(); g.fillStyle = '#ffcf3d'; K.starPath(g, x, y, 13 * p, 0); g.fill(); }
    }
    // 豆電球のかざり
    const BC = ['#ff8f7a', '#ffe07a', '#7fd99a', '#7cc6ff', '#cda2ff']; g.strokeStyle = 'rgba(90,50,60,.55)'; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i < 8; i++) { const x0 = 92 + i * 147.75; g.moveTo(x0, 138); g.quadraticCurveTo(x0 + 74, 162, x0 + 147.75, 138); } g.stroke();
    for (let i = 0; i < 40; i++) { const u = (i % 5 + .5) / 5, x = 92 + (Math.floor(i / 5) + u) * 147.75, y = 138 + 4 * u * (1 - u) * 12 + 7, on = i < lit.size * 2.5 || hub.party > 0, tw = on ? .55 + .45 * Math.sin(clock * (hub.party > 0 ? 9 : 2.4) + i * 1.9) : 0; if (on) glow(g, x, y, 20, BC[i % 5], tw * (.45 + n * .5)); g.fillStyle = on ? mix(BC[i % 5], '#ffffff', tw * .5) : mix(BC[i % 5], '#8d7a8a', .45); g.beginPath(); g.ellipse(x, y, 6, 7.6, 0, 0, TAU); g.fill(); }
    // おまつり: 12ひきが庭に出ておどる。屋根の上に花火
    if (pa > 0) for (let i = 0; i < 12; i++) {
      const e = easeOut(clamp((hub.pt - .5 - Math.abs(5.5 - i) * .16) / 1.1, 0, 1)) * clamp(hub.party / 1.2, 0, 1), side = i < 6 ? -1 : 1, x = lerp(W / 2 + side * (view.w / 2 + 90), 72 + i * 111, e), hp = Math.abs(Math.sin(hub.party * Math.PI * 2 + (i % 2) * Math.PI / 2)), turn = Math.sin(hub.pt * 1.57 + i * .5);
      K.shadow(g, x, 946, 30 - hp * 8, 8, .35, '#1c2a50'); K.friend(g, K.FRIENDS[i % K.FRIENDS.length], { x, y: 946 - hp * 26 * e, s: .74, t: clock + i, joy: 1, lookX: turn, lookY: -.4, tilt: Math.sin(hub.party * Math.PI + i) * .12, flip: Math.floor(hub.pt / 2 + i * .5) % 2 === 0 });
    }
    for (const f of hub.fw) { const u = f.t / 1.7, e = easeOut(Math.min(1, u * 1.5)), al = 1 - smooth((u - .35) / .65); glow(g, f.x, f.y, f.r * (1.1 + e * .5), f.c, .5 * al); for (let q = 0; q < 2; q++) { const m = q ? 9 : 16, R = f.r * e * (q ? .5 : 1); g.fillStyle = mix(q ? f.c2 : f.c, '#ffffff', .35 + .4 * (1 - u)); g.globalAlpha = al; g.beginPath(); for (let j = 0; j < m; j++) { const a = f.a + j * TAU / m, hx = f.heart ? .062 * 16 * Math.pow(Math.sin(a), 3) : Math.cos(a), hy = f.heart ? -.062 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) : Math.sin(a), x = f.x + hx * R, y = f.y + hy * R + u * u * 34, k0 = q ? .8 : .58 + u * .3; g.moveTo(f.x + hx * R * k0, f.y + hy * R * k0 + u * u * 26); g.lineTo(x, y); } g.strokeStyle = g.fillStyle; g.lineCap = 'round'; g.lineWidth = (q ? 6 : 9) * (1.1 - u * .6); g.stroke(); } g.globalAlpha = 1; }
    // おみやげの庭
    for (let i = 0; i < defs.length; i++) {
      const p = giftAt(i), on = lit.has(defs[i].id), d = hub.drop[i] || 0;
      if (!on || !d) { g.fillStyle = 'rgba(70,90,40,.20)'; g.beginPath(); g.ellipse(p.x, p.y, 24, 6.5, 0, 0, TAU); g.fill(); K.leaf(g, p.x, p.y, 15, -2.2, '#8fd06a'); K.leaf(g, p.x, p.y, 15, -.95, '#7cc35a'); continue; }
      const u = easeOut(Math.min(1, d * 1.7)), land = clamp((d - .55) / .45, 0, 1), sq = Math.sin(land * Math.PI * 3) * (1 - land) * .22, bo = hub.gb[i] || 0, hop = Math.abs(Math.sin(bo * Math.PI * 2)) * bo * 34;
      K.shadow(g, p.x, p.y, 34, 9, .4 * u, '#24402a'); g.save(); g.translate(p.x, p.y - (1 - u) * 420 - hop); g.rotate(Math.sin(bo * 9) * bo * .16 + Math.sin(clock * 1.3 + i) * .02); g.scale(.68 * (1 + sq), .68 * (1 - sq)); drawGift(i, g); g.restore();
    }
    const b = hub.bud; if (b.i < defs.length) {
      const A = cell(b.from), Z = cell(b.i), u = smooth(b.t), x = lerp(A.x + 44, Z.x + 44, u), y = lerp(A.y + A.h + 2, Z.y + Z.h + 2, u) - Math.sin(u * Math.PI) * 120;
      const lk = hub.ptr ? [clamp((hub.ptr.x - x) / 200, -1, 1), clamp((hub.ptr.y - y) / 200, -1, 1)] : [Math.sin(clock * .8) * .7, .3];
      buddy(g, { x, y: y + Math.abs(Math.sin(clock * (hub.party > 0 ? 9 : 2.2))) * (hub.party > 0 ? -14 : -2.5), s: .66, t: clock, lookX: lk[0], lookY: lk[1], joy: b.t < 1 || hub.party > 0 ? 1 : 0, blink: clock % 3.4 < .13 });
    }
    hub.conf.draw(g);
  }
  function drawGift(i, q) { q.save(); try { defs[i].gift(q, clock + i, K); } catch (e) { fail('room-' + defs[i].id + '.gift', e); } q.restore(); }
  function drawThumb(i, k) {
    let c = hub.thumbs[i]; const w = Math.ceil(THUMB.w * k), h = Math.ceil(THUMB.h * k);
    if (!c) c = hub.thumbs[i] = document.createElement('canvas');
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const q = c.getContext('2d'); q.setTransform(k, 0, 0, k, 0, 0);
    q.save(); q.fillStyle = defs[i].accent; q.fillRect(0, 0, THUMB.w, THUMB.h);
    try { defs[i].thumb(q, clock + i * 1.7, K); } catch (e) { fail('room-' + defs[i].id + '.thumb', e); }
    q.restore();
  }
  function drawHome() {
    const [x, y] = homeXY(), r = HOME.r * (homePress ? .9 : 1);
    g.save(); g.translate(x, y); g.globalAlpha = scene === 'room' ? 1 : tr * tr; shadow(g, 0, 8, r * 1.25, r * 1.2, .4);
    g.fillStyle = '#fff8e8'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.strokeStyle = '#ffd9a0'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, r - 4, 0, TAU); g.stroke();
    g.scale(r / 50, r / 50); K.block(g, 10, -30, 9, 18, 2, '#d98b6e'); K.block(g, -21, -6, 42, 29, 5, '#fbe0b4'); g.fillStyle = '#ee6f69'; g.beginPath(); g.moveTo(-31, -3); g.lineTo(-3, -27); g.quadraticCurveTo(0, -30, 3, -27); g.lineTo(31, -3); g.quadraticCurveTo(30, 2, 25, 1); g.lineTo(-25, 1); g.quadraticCurveTo(-30, 2, -31, -3); g.fill();
    g.fillStyle = '#7cc6ee'; rr(g, -14, 6, 11, 11, 3); g.fill(); g.fillStyle = '#c47a4a'; rr(g, 3, 5, 12, 18, 5); g.fill();
    if (lit.has(defs[curIdx] && defs[curIdx].id) && !(fly && fly.t < 2.2)) { g.fillStyle = '#fff'; K.starPath(g, 30, -28, 17 + Math.sin(clock * 4) * 1.5, clock * .6); g.fill(); g.fillStyle = '#ffcf3d'; K.starPath(g, 30, -28, 13 + Math.sin(clock * 4) * 1.5, clock * .6); g.fill(); }
    g.restore();
  }
  function drawGhost() {
    if (!ghost) return;
    const { h, t, dur } = ghost, a = clamp(t / .3, 0, 1) * clamp((dur + 1.1 - t) / .4, 0, 1), u = clamp((t - .4) / dur, 0, 1);
    const p = along(h.path, h.path.length > 1 ? smooth(u) : 0), press = t > .4 && t < .4 + dur ? 1 : 0;
    g.save(); g.globalAlpha = a * .92;
    if (h.path.length > 1 && u > 0) { g.lineCap = 'round'; for (let k = 7; k > 0; k--) { const q = along(h.path, smooth(Math.max(0, u - k * .035))); g.fillStyle = `rgba(255,255,255,${.42 * (1 - k / 8)})`; g.beginPath(); g.arc(q[0], q[1], 17 - k, 0, TAU); g.fill(); } }
    g.translate(p[0], p[1]);
    if (press) { const w = h.path.length > 1 ? .5 : (u * 1.0); g.strokeStyle = `rgba(255,255,255,${1 - w * .8})`; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 22 + w * 46, 0, TAU); g.stroke(); }
    const lift = press ? 0 : -10; g.translate(-lift, -lift); g.rotate(-.42);
    g.lineJoin = 'round'; g.beginPath();
    g.moveTo(-13, 8); g.arc(0, 8, 13, Math.PI, 0); g.lineTo(13, 52); g.quadraticCurveTo(48, 50, 50, 74); g.lineTo(46, 108); g.quadraticCurveTo(40, 126, 18, 126); g.lineTo(-4, 126); g.quadraticCurveTo(-20, 122, -34, 88); g.quadraticCurveTo(-34, 72, -13, 82); g.closePath();
    g.strokeStyle = 'rgba(74,60,90,.55)'; g.lineWidth = 9; g.stroke(); g.fillStyle = '#fffdf7'; g.fill();
    g.restore();
  }
  function drawFly() {
    if (!fly || fly.t < 0) return; const t = fly.t, [hx, hy] = homeXY(), px = hx + 150, py = hy + 215, v = easeOut(clamp(t / .55, 0, 1)), u = smooth((t - 1.55) / .8);
    const x = lerp(lerp(fly.x, px, v), hx, u), y = lerp(lerp(fly.y, py, v) - Math.sin(v * Math.PI) * 110, hy, u) - Math.sin(u * Math.PI) * 50, k = lerp(lerp(.25, 1.3, easeBack(clamp(t / .7, 0, 1))), .3, u);
    glow(g, x, y - 42 * k, 130 * k, '#fff0b0', .75 * Math.min(1, t * 4) * (1 - u * .6)); g.save(); g.globalAlpha = Math.min(1, t * 6); g.translate(x, y); g.rotate(Math.sin(t * 5) * .1 * (1 - u)); g.scale(k, k); drawGift(fly.i, g); g.restore();
  }
  function render() {
    blank = false;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#2f3f78'; g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(S, 0, 0, S, -view.x * S, -view.y * S);
    if (scene !== 'room') drawHub();
    if (cur) {
      if (scene === 'room') { g.save(); g.beginPath(); g.rect(BLEED.x, BLEED.y, BLEED.w, BLEED.h); g.clip(); cur.draw(g, view); g.restore(); }
      else {
        const e = smooth(tr), c = cell(curIdx), R = { x: lerp(c.x, view.x, e), y: lerp(c.y, view.y, e), w: lerp(c.w, view.w, e), h: lerp(c.h, view.h, e) }, k = Math.max(R.w / view.w, R.h / view.h);
        g.save(); rr(g, R.x, R.y, R.w, R.h, 24 * (1 - e) + .01); g.clip();
        g.save(); g.translate(R.x + R.w / 2, R.y + R.h / 2); g.scale(k, k); g.translate(-view.x - view.w / 2, -view.y - view.h / 2); cur.draw(g, view); g.restore();
        if (hub.thumbs[curIdx] && e < .6) { g.globalAlpha = 1 - e / .6; g.drawImage(hub.thumbs[curIdx], R.x, R.y, R.w, R.h); }
        g.restore();
      }
      if (cur) drawHome();
    }
    for (const r of ripples) { const u = r.t / .5; g.strokeStyle = `rgba(255,255,255,${.75 * (1 - u)})`; g.lineWidth = 5 * (1 - u) + 1; g.beginPath(); g.arc(r.x, r.y, 14 + easeOut(u) * 40, 0, TAU); g.stroke(); }
    for (const s of stars) { g.fillStyle = s.h < .5 ? '#ffd23f' : '#fff2a8'; K.starPath(g, s.x, s.y, 13, s.t * 5 + s.h * 6); g.fill(); }
    drawFly(); drawGhost();
  }

  function boot() {
    cv = document.getElementById('stage'); g = cv.getContext('2d', { alpha: false });
    hubRand = mulberry(Date.now() >>> 0); hubSfx = makeSfx(true, 'hub'); airDay = hubSfx.ambience('birds', .8); airNight = hubSfx.ambience('night', 0); hub.bud.i = hub.bud.from = Math.floor(hubRand() * defs.length);
    resize(); window.addEventListener('resize', resize);
    const push = (k, e, c) => { const [x, y] = toStage(e.clientX, e.clientY); queue.push({ k, x, y, c: !!c }); };
    let homeId = null; const fingers = new Map(), take = e => {
      if (pid !== null && pid !== e.pointerId) { const l = queue.length ? queue[queue.length - 1] : (cur && cur.ptr) || hub.ptr; queue.push({ k: 'up', x: l ? l.x : 0, y: l ? l.y : 0, c: true }); }
      pid = e.pointerId; push('down', e);
    }, still = ms => { const o = fingers.get(pid); return !o || performance.now() - o.t > ms; };
    cv.addEventListener('pointerdown', e => {
      e.preventDefault(); audioUnlock(); const [sx, sy] = toStage(e.clientX, e.clientY), [hx, hy] = homeXY(), onHome = scene === 'room' && Math.hypot(sx - hx, sy - hy) < HOME.r * 1.35, free = pid === null || pid === e.pointerId || onHome || still(500); fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now() }); if (free) { homeId = onHome ? e.pointerId : null; take(e); } // もどるボタンは、もう一方の指が遊んでいる最中でも受けつける
    });
    window.addEventListener('pointermove', e => {
      const f = fingers.get(e.pointerId); if (!f) return; const far = Math.hypot(e.clientX - f.x, e.clientY - f.y) > 14; if (far) { f.x = e.clientX; f.y = e.clientY; f.t = performance.now(); }
      if (e.pointerId === pid) push('move', e); else if (far && (pid === null || still(pid === homeId ? 2500 : 350))) { homeId = null; take(e); }
    });
    const end = c => e => { audioUnlock(); fingers.delete(e.pointerId); if (e.pointerId === pid) { pid = null; push('up', e, c); } };
    window.addEventListener('pointerup', end(false)); window.addEventListener('pointercancel', end(true));
    for (const n of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(n, e => { if (e.cancelable) e.preventDefault(); if (n === 'touchend') audioUnlock(); }, { passive: false });
    document.addEventListener('visibilitychange', () => { if (audio.ctx) { if (document.hidden) audio.ctx.suspend(); else audio.ctx.resume(); } last = 0; });
    let last = 0, acc = 0, slow = 0, frames = 0, lastErr = 0, qKey = 'hub'; const qs = {}, qOf = k => qs[k] || (qs[k] = { q: 1, before: 0 });
    const frame = ts => {
      requestAnimationFrame(frame);
      const dt = last ? Math.min(.1, (ts - last) / 1000) : DT; last = ts; acc += dt;
      try {
        flush(dt); let n = 0; while (acc >= DT - 1e-5 && n < 5) { step(); acc -= DT; n++; } if (n === 5) acc = 0;
        render();
      } catch (e) { if (ts - lastErr > 1000) { lastErr = ts; fail('shell', e); } }
      stats.frames++; frames++; slow += dt;
      // 画質は場所ごとに自動調整。下げても速くならなければ（低電力モードの30コマ固定など）元へ戻して以後さわらない
      const key = scene === 'room' ? defs[curIdx].id : 'hub'; if (key !== qKey && scene !== 'enter' && scene !== 'exit') { qKey = key; frames = 0; slow = 0; const q = qOf(key).q; if (q !== quality) { quality = q; resize(); } }
      if (frames >= 90) {
        const avg = slow / frames, m = qOf(qKey); stats.avg = avg; frames = 0; slow = 0;
        if (m.before && avg > m.before * .92) { m.q = m.prev; m.before = 0; m.fixed = true; quality = m.q; resize(); }
        else if (!m.fixed && avg > .024 && m.q > .5) { m.before = avg; m.prev = m.q; m.q = quality = Math.max(.5, m.q * .8); resize(); }
        else m.before = 0;
      }
      if (blank) try { render(); } catch (e) { fail('shell', e); }
    };
    requestAnimationFrame(frame);
  }
  const stats = { frames: 0, avg: 0 };

  /* ================= 検査用の口 ================= */
  const T = [], small = { c: null };
  const V0 = { x: 0, y: 0, w: W, h: H };
  function shotCanvas(h, w, hh) { const c = document.createElement('canvas'); c.width = w; c.height = hh; const q = c.getContext('2d', { willReadFrequently: true }); q.scale(w / W, hh / H); T[h].draw(q, V0); return c; }
  const px = h => shotCanvas(h, 342, 256).getContext('2d').getImageData(0, 0, 342, 256).data;
  const pdiff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 18) n++; return n / (a.length / 4); };
  const test = {
    ids: () => defs.map(d => d.id), def: id => { const d = defs.find(q => q.id === id); return { id: d.id, slug: d.slug, accent: d.accent }; },
    make(id, seed, memo) { memo = memo || {}; T.push(makeRoom(defs.find(d => d.id === id), seed, 'test', 1, memo)); T[T.length - 1].memo = memo; return T.length - 1; }, memo: h => T[h].memo,
    kill(h) { T[h].kill(); },
    step(h, n) { for (let i = 0; i < n; i++) T[h].step(); },
    // 指を1本動かす。各コマ: 速度推定 → 入力 → update（本番と同じ順）
    gesture(h, hint, onStep, stepper) {
      const r = T[h], n = Math.max(2, Math.round(hintMs(hint) / 1000 / DT)), p0 = hint.path[0]; let c = 0;
      const tick = () => { if (stepper) stepper(); else r.step(); c++; if (onStep) onStep(c); };
      r.feed('down', p0[0], p0[1]); tick();
      for (let i = 1; i <= n; i++) { const q = along(hint.path, i / n); r.velocity(q[0], q[1], DT); if (hint.path.length > 1) r.feed('move', q[0], q[1]); tick(); }
      const e = hint.path[hint.path.length - 1]; r.velocity(e[0], e[1], DT); r.feed('up', e[0], e[1], false); tick();
      return c;
    },
    gestureWith: (h, hint, stepper) => test.gesture(h, hint, null, stepper), drawOn: (h, q) => T[h].draw(q, V0),
    hint: h => { const q = T[h].hint(); return hintValid(q) ? { path: q.path, ms: hintMs(q) } : null; },
    state: h => T[h].state(), sparks: h => T[h].sparks, sparkAt: h => T[h].sparkAt, steps: h => T[h].steps, layerCount: h => T[h].layerCount(), feed(h, k, x, y, c) { T[h].feed(k, x, y, c); }, velocity(h, x, y, dt) { T[h].velocity(x, y, dt || DT); }, dead: h => T[h].dead, layerPixels: h => T[h].layerPixels(),
    px, pdiff, diff: (a, b) => pdiff(px(a), px(b)),
    shot: (h, w = W, hh = H) => shotCanvas(h, w, hh).toDataURL('image/png'),
    // 舞台の外（画面の縦横比しだいで見える所）まで描く。下地は目立つ桃色なので、塗り残しが分かる
    wide(h, k = .5) { const c = document.createElement('canvas'); c.width = BLEED.w * k; c.height = BLEED.h * k; const q = c.getContext('2d', { willReadFrequently: true }); q.fillStyle = '#ff00ff'; q.fillRect(0, 0, c.width, c.height); q.scale(k, k); q.translate(-BLEED.x, -BLEED.y); T[h].draw(q, BLEED); const d = q.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 225 && d[i + 1] < 40 && d[i + 2] > 225) n++; return { url: c.toDataURL('image/jpeg', .85), miss: n / (d.length / 4) }; },
    thumb(id, t, k = 2) { const c = document.createElement('canvas'); c.width = THUMB.w * k; c.height = THUMB.h * k; const q = c.getContext('2d', { willReadFrequently: true }); q.scale(k, k); const d = defs.find(z => z.id === id); q.fillStyle = d.accent; q.fillRect(0, 0, THUMB.w, THUMB.h); d.thumb(q, t, K); return c; },
    gift(id, t, k = 2) { const c = document.createElement('canvas'); c.width = c.height = 140 * k; const q = c.getContext('2d', { willReadFrequently: true }); q.scale(k, k); q.translate(70, 125); defs.find(z => z.id === id).gift(q, t, K); return c; },
    // 音を実時間なしで鳴らして波形を測る（耳のかわりにはならない。音量の頭と高い音の割合だけ）
    async sound(fn, sec = 3) { const c = new OfflineAudioContext(2, 44100 * sec, 44100), A = Object.assign(buildGraph(c), { offline: true, at: .05 }), s = makeSfx(true, 'test', A); fn(s); const b = await c.startRendering(), d = b.getChannelData(0); let peak = 0, sum = 0, hf = 0, p = 0; for (let i = 0; i < d.length; i++) { peak = Math.max(peak, Math.abs(d[i])); sum += d[i] * d[i]; hf += (d[i] - p) * (d[i] - p); p = d[i]; } return { peak, rms: Math.sqrt(sum / d.length), bright: sum ? Math.sqrt(hf / sum) * 44100 / (2 * Math.PI) : 0 }; },
    ops(h) { // 1コマの描画命令数と時間
      const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'); let n = 0;
      const pr = new Proxy(q, { get(t, k) { const v = t[k]; if (typeof v === 'function') return (...a) => { n++; return v.apply(t, a); }; return v; }, set(t, k, v) { t[k] = v; return true; } });
      T[h].draw(pr, V0); const t0 = performance.now(); for (let i = 0; i < 5; i++) T[h].draw(q, V0); q.getImageData(0, 0, 1, 1); return { ops: n, ms: (performance.now() - t0) / 5 };
    },
  };
  // 統合版の外から様子を見る口（検証スクリプト用。遊びには影響しない）
  const probe = { setHub: o => { if (o.day !== undefined) { hub.day = o.day; hub.n = sun(); } if (o.party) { hub.party = o.party; hub.pt = 0; } }, memo: () => cur ? memos[cur.def.id] : null, scene: () => scene, roomId: () => cur ? cur.def.id : null, state: () => cur ? cur.state() : null, hint: () => { const h = cur && cur.hint(); return hintValid(h) ? { path: h.path, ms: hintMs(h) } : null; }, sparks: () => cur ? cur.sparks : 0, lit: () => [...lit], cell, toScreen, home: () => toScreen(HOME.x + view.x, HOME.y + Math.min(0, view.y)), giftXY: i => { const p = giftAt(i); return toScreen(p.x, p.y - 30); }, hub: () => ({ night: +night().toFixed(2), gifts: hub.drop.filter(v => v).length, over: hub.over, bounce: hub.bounce.slice(0, defs.length).map(v => +(v || 0).toFixed(2)), party: hub.party, buddy: hub.bud.i }), stats, ghost: () => !!ghost, quality: () => quality, view: () => view };

  if (typeof document !== 'undefined') {
    const go = () => { if (!/manual/.test(location.hash)) boot(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else setTimeout(go, 0);
  }
  return { room, errors, test, probe, kit: K, W, H, BLEED, THUMB };
})();
