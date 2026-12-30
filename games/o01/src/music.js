// もりの おとあつめ — 音楽エンジン。絵はこのエンジンの時計と出来事に従う。
import * as V from './voices.js';
import { Pool, envelope } from './pool.js';
import { TRACKS, ROLE, MOODS, pitch, snap, snapStep, complete } from './score.js';
const { mtof } = V, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const LOOK = .14, nearest = (L, pos) => [...L].reduce((a, s) => { const d = Math.abs(s - pos), e = Math.min(d, 16 - d); return e < a[1] ? [s, e] : a; }, [-1, 99])[0];

export class Music {
  constructor(ctx, opt = {}) {
    this.ctx = ctx; this.opt = opt; this.now = opt.now || (() => ctx.currentTime);
    this.pool = new Pool(opt.voices ?? 4, opt.gap ?? .03); this.hand = new Pool(opt.voices ?? 4, opt.gap ?? .03);   // 集めた音／指で空や森にふれた音
    this.bufs = new Map(); this.events = []; this.rule = opt.rule || 'mix';
    this.ct = opt.toCtx || (x => x); this.where = opt.where || (() => ({ pan: 0, gain: 1 })); // 音の出どころ（絵から教わる）
    const c = ctx, g = v => { const n = c.createGain(); n.gain.value = v; return n; };
    this.out = g(1); this.bus = g(.66); this.wet = g(.5);
    const comp = c.createDynamicsCompressor(); Object.entries({ threshold: -15, knee: 12, ratio: 3, attack: .006, release: .16 }).forEach(([k, v]) => comp[k].value = v);
    const clip = c.createWaveShaper(), N = 1024, cv = new Float32Array(N); for (let i = 0; i < N; i++) { const x = i / (N - 1) * 2 - 1, a = Math.abs(x); cv[i] = Math.sign(x) * (a < .7 ? a : .7 + .27 * Math.tanh((a - .7) / .27)); } clip.curve = cv;
    const conv = c.createConvolver(); const ir = V.forestIR(), ib = c.createBuffer(2, ir[0].length, V.SR); ib.copyToChannel(ir[0], 0); ib.copyToChannel(ir[1], 1); conv.buffer = ib;
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 180; hp.Q.value = .5;
    this.wet.connect(hp).connect(conv).connect(this.bus); this.bus.connect(comp).connect(clip).connect(this.out).connect(c.destination);
    this.tr = {};
    for (const k of [...TRACKS, 'pad', 'hum', 'bear', 'amb', 'fx', 'near']) {
      const R = ROLE[k] || { gain: 1, send: { pad: .3, hum: .32, bear: .1, amb: .08, fx: .35, near: .12 }[k] };
      const inp = g(1), duck = g(1), pan = c.createStereoPanner(), send = g(R.send);
      inp.connect(duck).connect(pan).connect(this.bus); duck.connect(send).connect(this.wet);
      this.tr[k] = { inp, duck, pan, send, level: R.gain };
    }
    this.setMood(opt.mood || 0);
    this.pat = new Map(); this.own = new Map(); this.order = []; this.rec = new Map(); this.times = [];
    this.stepN = 0; this.nextT = 0; this.scene = 'walk'; this.barIn = 0; this.lift = 0; this.walking = false; this.idle = new Set(TRACKS); this.callI = 0; this.solo = null; this.queue = []; this.fills = []; this.lastGliss = 0; this.started = false; this.ground = 0; this.rollQ = []; this.rollN = 0; this.echoQ = [];
  }
  setMood(i) { this.moodI = i % MOODS.length; this.mood = MOODS[this.moodI]; }
  get beat() { return 60 / this.mood.bpm; }
  // ── 音の素を用意（なければその場で作る）
  buf(name) {
    let b = this.bufs.get(name); if (b) return b;
    const [k, a, z] = name.split(':'), m = +a, f = mtof(m); let d;
    const call = r => r.map(x => mtof(x));
    switch (k) {
      case 'wood': d = V.wood(f); break; case 'leaf': d = V.leaf(m, +z || 2); break; case 'frog': d = V.frog(f, +z); break;
      case 'acorn': d = V.acorn(f); break; case 'drop': d = V.drop(f); break; case 'bird': d = V.bird(f, +z); break;
      case 'bell': d = V.bell(f); break; case 'owl': d = V.owl(f, [.3, .52, 1][+z]); break;
      case 'choir': d = V.choir(f, z, this.barLen() + .55); break; case 'hum': d = V.hum(f, [.3, .55, 1.05][+z]); break;
      case 'drum': d = V.drum(m); break; case 'snore': d = V.snore(m); break; case 'yawn': d = V.yawn(); break;
      case 'step': d = m < 2 ? V.step(m) : m < 4 ? V.stepWood(m - 2) : V.stepLeaf(m - 4); break; case 'tree': d = V.tree(f); break; case 'bush': d = V.bush(f); break; case 'mush': d = V.mush(f); break; case 'clap': d = V.clap(m); break; case 'shimmer': d = V.shimmer(); break; case 'swell': d = V.swell(); break;
      case 'wind': d = V.wind(); break; case 'stream': d = V.stream(); break;
      case 'call': d = { wood: () => V.woodRoll(784), leaf: () => V.leaf(2), frog: () => V.frogCall(mtof(60)), acorn: () => V.acornCall(call([72, 67, 64, 67])), drop: () => V.dropCall(call([79, 84, 76, 88, 84])), bird: () => V.birdCall(mtof(86)), bell: () => V.bellCall(call([84, 88, 91, 96, 100])), owl: () => V.owlCall(mtof(67)) }[a](); break;
    }
    b = this.ctx.createBuffer(1, d.length, V.SR); b.copyToChannel(d, 0); b.env = envelope(d, V.SR); this.bufs.set(name, b); return b;
  }
  barLen() { return 240 / 92; }
  warmList() {
    const L = ['snore:0', 'snore:1', 'step:0', 'step:1', ...TRACKS.map(t => 'call:' + t)], z = m => m;
    for (const m of [79, 84, 88]) L.push('wood:' + m); L.push('leaf:0', 'leaf:1');
    const tones = (a, b) => { const o = []; for (let m = a; m <= b; m++) if ([0, 2, 4, 5, 7, 9, 11].includes(m % 12)) o.push(m); return o; };
    for (const m of tones(60, 81)) L.push('acorn:' + m); for (const m of tones(74, 93)) L.push('drop:' + m);
    for (const m of tones(83, 98)) L.push(`bird:${m}:0`, `bird:${m}:1`); for (const m of tones(79, 100)) L.push('bell:' + m);
    for (const m of tones(50, 60)) L.push(`frog:${m}:0`); for (const m of tones(57, 72)) L.push(`owl:${m}:1`, `owl:${m}:2`);
    for (const m of tones(52, 69)) L.push(`choir:${m}:u`); for (const m of tones(67, 81)) L.push(`hum:${m}:0`, `hum:${m}:1`); L.push('hum:83:0', 'hum:83:1');
    L.push('yawn', 'drum:0', 'drum:1', 'drum:2', 'clap:0', 'clap:1', 'clap:2', 'shimmer', 'swell'); for (const m of tones(38, 48)) L.push(`frog:${m}:0`);
    for (const m of tones(55, 72)) L.push(`choir:${m}:a`); L.push('step:2', 'step:3', 'step:4', 'step:5'); for (const m of tones(62, 74)) L.push('tree:' + m); for (const m of tones(71, 83)) L.push('bush:' + m, 'mush:' + m);
    return L;
  }
  play(track, name, t, vel = 1, { rate = 1, pan = null, stop = 0, level = null, pri = 1, hand = false } = {}) {
    if (vel <= 0 || (track !== 'fx' && this.opt.live && !this.opt.live())) return null; const c = this.ctx, T = this.tr[track], b = this.buf(name), lv = vel * (level ?? T.level);
    const rt = rate * (track === 'near' || track === 'amb' || track === 'bear' ? 1 : Math.pow(2, this.mood.key / 12)); t = Math.max(this.ct(t), c.currentTime);
    const P = ROLE[track] ? this.pool : hand ? this.hand : null, v = P && { key: name, t0: t, t1: t + Math.min(b.env.end / rt, stop ? stop + .08 : 99), env: b.env, rate: rt, lv, w: lv / T.level, who: track, pri, hold: name[0] === 'c' && name[4] === ':', ramp: stop ? t + stop : 0 };
    if (P && !P.ask(v, c.currentTime)) return null;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rt; g.gain.value = lv; s.connect(g);
    if (pan !== null) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); g.connect(p).connect(T.inp); } else g.connect(T.inp);
    s.start(t); if (stop) { g.gain.setValueAtTime(lv, t + stop); g.gain.linearRampToValueAtTime(0, t + stop + .06); }
    if (v) { v.s = s; v.g = g; s.stop(v.t1); } else if (stop) s.stop(t + stop + .08);
    return s;
  }
  emit(t, type, o) { this.events.push({ t, type, ...o }); }
  // 絵の側が毎フレーム取り出す（鳴った瞬間に動かすため）
  drain(t) { if (!this.events.length) return []; const o = [], k = []; for (const e of this.events) (e.t <= t ? o : k).push(e); this.events = k; return o.sort((a, b) => a.t - b.t); }

  /*@意味 風*/ start(at) { this.nextT = at; this.started = true; this.t0 = at; this.loop('wind', 'amb', .05); }
  // 川のせせらぎ：近づくほど聞こえる（0〜1）
  /*@意味 せせらぎ*/ brook(v) { if (!this.started) return; const c = this.ctx.currentTime; if (!this.bk) { if (v < .02) return; this.bk = this.loop('stream', 'amb', 0); this.bkT = 0; } if (c < this.bkT) return; this.bkT = c + .15; this.bk.gain.setTargetAtTime(v * .11, c, .35); }
  loop(name, tr, vol) { const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = this.buf(name); s.loop = true; g.gain.value = vol; s.connect(g).connect(this.tr[tr].inp); s.start(); return g; }
  tick(until = this.now() + LOOK) {
    if (!this.started) return;
    if (this.nextT < this.now() - .5) { this.nextT = this.now() + .05; }   // 中断から戻ったら今から続ける
    while (this.nextT < until) { const s = this.stepN, t = this.nextT; this.times.push(t); if (this.times.length > 64) this.times.shift(); this.onStep(s, t); this.stepN++; this.nextT = t + this.beat * (s % 2 ? 1 - this.mood.swing : this.mood.swing); }
  }
  // 今が輪のどこか（0..16の小数）。絵のゆれも指の吸いつきもこれを使う
  pos(t = this.now()) {
    const T = this.times, n = T.length; if (!n) return 0; const base = this.stepN - n; let i = n - 1; while (i > 0 && T[i] > t) i--;
    const s = base + i, d = this.beat * (s % 2 ? 1 - this.mood.swing : this.mood.swing); return s + clamp((t - T[i]) / d, 0, 1);
  }
  beatPos(t) { const p = this.pos(t), s = Math.floor(p), f = p - s, w = this.mood.swing; return (s >> 1) + (s % 2 ? w + f * (1 - w) : f * w); }

  // ── 1段階目：さわる＝鳴る＝覚える
  tap(track, lane, pan = 0, vel = 1) {
    let hit = -1; const t = this.now(), p = this.pos(t), chord = this.chordAt(this.stepN - 1);
    const s0 = Math.round(p) % 16;
    if (!this.pat.has(track)) {
      let r = this.rec.get(track); if (!r) this.rec.set(track, r = { notes: new Map(), t0: t, taps: 0 });
      r.taps++; r.last = t; const s = hit = r.notes.size < ROLE[track].max ? snapStep(track, p % 16, r.notes) : nearest(r.notes.keys(), p % 16); r.notes.set(s, lane);   // いっぱいなら、いちばん近い自分の音を塗りかえる
      this.idle.delete(track);
    } else {                                                 // なかまになった後も、たたけば曲が変わる
      const P = this.pat.get(track), own = this.own.get(track), R = ROLE[track]; let s = snapStep(track, p % 16);
      if (!P.has(s) && P.size >= R.max) {                      // 場所をゆずるのは、森が足した音だけ。子どもの音ばかりなら近い音を塗りかえる
        const give = [...P.keys()].filter(k => !own.has(k) && !(R.must || []).includes(k)); if (give.length) P.delete(give[0]); else s = nearest(P.keys(), p % 16); }
      P.set(s, lane); own.add(s); hit = s;
    }
    this.voice(track, lane, chord, s0, t, 1.15 * vel, 2, pan, false, 4); this.emit(t, 'tap', { track, lane, s: hit }); return hit;
  }
  voice(track, lane, chord, sl, t, vel, len, pan = null, low = false, pri = 1) {
    const R = ROLE[track]; let m = pitch(track, lane, chord, sl, this.rule); const rate = Math.pow(2, this.lift / 12);
    if (track === 'leaf') return this.play(track, `leaf:${lane ? 1 : 0}`, t, vel, { pan, pri });
    if (R.bass && low) m -= 12;
    const n = track === 'bird' ? `bird:${m}:${len >= 3 ? 1 : 0}` : track === 'owl' ? `owl:${m}:${len >= 5 ? 2 : 1}` : track === 'frog' ? `frog:${m}:0` : `${track}:${m}`;
    return this.play(track, n, t, vel, { rate: R.fixed ? 1 : rate, pan, pri, stop: track === 'bird' && len >= 3 && len < 4 ? this.beat * 1.35 : 0 });
  }
  chordAt(s) { const b = Math.floor(s / 8); if (this.scene === 'finale') { const f = s >> 3, k = f - this.finBar; const P = k >= 9 && k < 17 ? this.mood.mid : this.mood.prog; return P[((k - 1) % 8 + 8) % 8]; } return this.mood.prog[((b % 8) + 8) % 8]; }

  join(track, t, quiet) {
    const r = this.rec.get(track); this.rec.delete(track); this.own.set(track, new Set(r ? r.notes.keys() : [])); this.pat.set(track, complete(track, r ? r.notes : new Map(), this.order.length)); this.order.push(track); this.idle.delete(track);
    if (!quiet) { this.solo = { track, until: this.stepN + 16 }; this.duck(track, t, 16); this.emit(t, 'join', { track, n: this.order.length });
      const c = this.chordAt(this.stepN); [0, 1, 2, 3].forEach(i => this.play('fx', `bell:${snap(79 + i * 5, c)}`, t + i * .07, .1 + i * .02)); }
  }
  duck(track, t0, steps, lv = .42) { const t = this.ct(t0); for (const k of TRACKS) { const g = this.tr[k].duck.gain; g.cancelScheduledValues(t); g.setTargetAtTime(k === track ? 1.22 : lv, t, .03); g.setTargetAtTime(1, t + steps * this.beat / 2, .25); } }

  onStep(s, t) {
    const sib = s % 8, sl = s % 16, bar = s >> 3;
    if (sib === 0) this.emit(t, 'bar', { bar }); if (s % 2 === 0) this.emit(t, 'beat', { b: (s >> 1) % 4 });
    const jit = () => this.opt.dry ? 0 : (Math.random() - .5) * .006;
    if (this.scene === 'walk' || this.scene === 'encore') this.walkStep(s, sib, sl, bar, t, jit);
    else if (this.scene === 'finale') this.finaleStep(s, sib, sl, (bar - this.finBar), t, jit);
    else if (this.scene === 'await') { if (sl === 0) { const c = this.mood.prog[7]; c.pc.forEach((p, i) => this.play('pad', `choir:${snap(57 + i * 5, c)}:u`, t, .13)); this.awaitN = (this.awaitN || 0) + 1; if (this.awaitN > 4) this.cue(); } if (sib % 4 === 0) this.play('fx', `bell:${[79, 83, 86, 91][(s >> 2) % 4]}`, t, .06); }
    for (const f of this.fills.splice(0)) this.playFill(f, s, t);
    if (this.rollQ.length && this.scene === 'walk') { const k = this.rollQ.shift(), i = this.rollN++, L = ROLE[k].lanes.length; this.voice(k, Math.min(L - 1, (i % 4) + (L > 3 ? 1 : 0)), this.chordAt(s), 0, t, 1.3, 1, null, false, 4); this.emit(t, 'note', { track: k, fill: 1 }); }
    for (const e of this.echoQ) if (s >= e.s) { e.s = 1e9; const c = this.chordAt(s); e.m.forEach((m, i) => this.play('hum', `hum:${snap(m, c)}:${i}`, t + i * this.beat * .5, e.v, { pan: e.pan, hand: true })); this.emit(t, 'echo', e); } this.echoQ = this.echoQ.filter(e => e.s < 1e9);
    this.stepHook && this.stepHook(s, t);
  }
  walkStep(s, sib, sl, bar, t, jit) {
    const n = this.order.length, enc = this.scene === 'encore', chord = this.mood.prog[bar % 8];
    if (sib === 0) for (const [k, r] of [...this.rec]) { const B = this.beat * 4; if (t - r.t0 > B * .55 && (t - r.last > this.beat * 1.6 || r.taps >= 8 || t - r.t0 > B * 2.2)) this.join(k, t); }
    if (this.solo && s >= this.solo.until) { this.solo = null; if (this.order.length === 8 && !enc && !this.hushAt) this.hushAt = Math.ceil((s + 1) / 16) * 16 + 16; }
    if (this.hushAt && s >= this.hushAt) { this.hushAt = 0; return this.hush(t); }
    // くまのいびき＝森の時計（2小節で1呼吸）。仲間が増えるほど、まわりの音に隠れて聞こえにくくなる
    if (!enc) { if (sl === 0) { this.play('bear', 'snore:0', t, .2, { rate: .9 }); this.emit(t, 'snore', { k: 0 }); } if (sl === 8) { this.play('bear', 'snore:1', t, .2); this.emit(t, 'snore', { k: 1 }); } }
    // まだ見つかっていない音が、順番に呼ぶ
    if (!enc && sl === (n < 2 ? 4 : 6) && !this.solo && this.idle.size) {
      const L = [...this.idle].map(k => ({ k, ...this.where(k) })).sort((a, b) => b.gain - a.gain), near = L.filter(x => x.gain > .2), pickL = near.length ? near : L.slice(0, 2), x = pickL[this.callI++ % pickL.length];
      this.play(x.k, 'call:' + x.k, t, (.35 + .65 * x.gain) * (ROLE[x.k].call / ROLE[x.k].gain) * (n > 3 ? 1.15 : .9) * .62, { pan: x.pan, pri: 1.6 }); this.emit(t, 'call', { track: x.k });
    }
    this.loops(s, sl, chord, t, jit, enc ? .8 : 1);
    if (n >= 2 && sib === 0) this.pad(chord, t, 'u', clamp(.03 + n * .006, 0, .08) * (this.solo ? .7 : 1));
    if (n >= 4 && !this.solo) { const b8 = bar % 8; if (n >= 6 || b8 < 4) for (const [p, m, l] of this.mood.theme[b8]) if (p === sib) this.play('hum', `hum:${m}:${l > 2 ? 2 : l > 1 ? 1 : 0}`, t + jit(), .13); }
    if (this.walking && s % 2 === 0) { { const g = this.ground; this.play('near', `step:${(g || 0) * 2 + (s >> 1) % 2}`, t, g ? .26 : .2); this.emit(t, 'step', { g }); } }
  }
  loops(s, sl, chord, t, jit, k = 1, low = false, only = null) {
    for (const [tr, P] of this.pat) {
      if (only && tr !== only) continue; const lane = P.get(sl); if (lane === undefined) { if (tr === 'leaf') this.play('leaf', 'leaf:0', t, sl % 2 ? .22 : .34); continue; }
      let len = 1; while (len < 8 && !P.has((sl + len) % 16)) len++;
      const acc = sl % 8 === 0 ? 1 : sl % 4 === 0 ? .92 : sl % 2 === 0 ? .82 : .72;
      this.voice(tr, lane, chord, sl, t + jit(), acc * k, len, null, low); this.emit(t, 'note', { track: tr, lane, s: sl });
    }
  }
  pad(chord, t, vow, v, up = 0) { const rate = Math.pow(2, this.lift / 12), L = new Set([52, 57, 60, 64].map(m => snap(m + up, chord))); for (const m of L) this.play('pad', `choir:${m}:${vow}`, t - (vow === 'u' ? .05 : 0), v, { rate, stop: this.beat * 4 + .02 }); }

  // ── 3段階目へ：しずけさ → めざめ → あつまる → まつ
  hush(t) {
    this.scene = 'hush'; this.rollQ = []; this.echoQ = []; this.fills = []; this.bus.gain.setTargetAtTime(1.02, this.ct(t + 3), .8); for (const k of [...TRACKS, 'pad', 'hum']) { const g = this.tr[k].duck.gain; const u = this.ct(t); g.cancelScheduledValues(u); g.setTargetAtTime(1, u, .05); }
    this.emit(t, 'hush', {}); const B = this.beat;
    this.play('bear', 'snore:0', t + B * 1.2, .2, { stop: .55 }); this.emit(t + B * 1.2, 'snore', { k: 0 }); this.emit(t + B * 3, 'wake', {}); this.play('bear', 'yawn', t + B * 3.4, .34);
    const a = t + B * 8, c = this.mood.prog[0], st = this.stepN; this.emit(a, 'gather', {});
    this.stepHook = (s, tt) => {                              // しのび足で集まる：木の実と木だけの小さな足音
      const k = s - st - 16; if (k < 0) return; if (k < 24) { if (k % 2 === 0 || k > 16) { const m = 60 + [0, 4, 7, 4, 5, 9, 12, 9, 7, 11, 14, 17, 19, 17, 19, 23][Math.min(15, k >> 1)]; this.play('acorn', `acorn:${m > 77 ? m - 12 : m}`, tt, .4 + k * .012); } if (k % 4 === 2) this.play('wood', 'wood:79', tt, .35); if (k === 16) this.play('fx', 'swell', tt, .07); }
      if (k === 24) { this.stepHook = null; this.scene = 'await'; this.awaitN = 0; this.emit(tt, 'await', {}); }
    };
  }
  // 「せーの」。女の子の合図で始まる／終わる
  cue() {
    if (this.scene === 'await') {
      this.shiftTo();
    } else if (this.scene === 'fermata') this.finish();
  }
  shiftTo() {                                                // 次の拍を小節の頭にする（待たせない）
    this.stepN = Math.ceil((this.stepN + 1) / 16) * 16; this.finBar = this.stepN >> 3; this.scene = 'finale'; this.nextT = Math.max(this.nextT, this.now() + .03); this.times = []; this.emit(this.nextT, 'finale', {});
    this.soloQ = [...this.order]; this.pick = null; this.lift = 0;
  }
  drums(sib, k, t, full, v = 1) {
    const D = (i, a) => { this.play('bear', 'drum:' + i, t, a * v, { level: 1 }); this.emit(t, 'drum', { i }); };
    if (sib === 0) D(0, .62); if (sib === 4) D(0, .54); if (sib === 2 || sib === 6) D(1, .34); if (full && sib === 7) D(0, .32); if (full && sib === 3 && k % 2) D(1, .2);
    if (full && (sib === 2 || sib === 6)) { this.play('fx', 'clap:' + (sib >> 2), t, .3); this.play('fx', 'clap:2', t + .012, .2); this.emit(t, 'clap', {}); }
  }
  finaleStep(s, sib, sl, k, t, jit) {
    const chord = this.chordAt(s), B = this.beat, rate = Math.pow(2, this.lift / 12); const th = b => this.mood.theme[b % 8];
    const lead = (b, tracks) => { for (const [p, m, l] of th(b)) if (p === sib) for (const [tr, o, v] of tracks) {
      const mm = o === 'h' ? snap(m - 4, { pc: chord.pc }) : m + o, z = l > 2 ? 2 : l > 1 ? 1 : 0; if (tr === 'hum') this.play('hum', `hum:${mm}:${z}`, t, v, { rate }); else if (tr === 'bird') this.play('bird', `bird:${mm}:${l > 1 ? 1 : 0}`, t, v, { rate, stop: l * B / 2 }); else if (tr === 'owl') this.play('owl', `owl:${mm}:${z}`, t, v, { rate }); else this.play(tr, `${tr}:${mm}`, t, v, { rate });
      this.emit(t, 'lead', { m, l }); } };
    if (k === 0) {                                           // くま、はじめての太鼓。ここまで一度も鳴らさなかった低音
      if (sib === 0) this.emit(t, 'section', { name: 'drum' });
      const P = { 0: .75, 2: .55, 4: .75, 5: .4, 6: .6, 7: .5 }; if (P[sib]) { this.play('bear', 'drum:' + (sib === 5 || sib === 7 ? 1 : 0), t, P[sib], { level: 1 }); this.emit(t, 'drum', { i: 0 }); } return;
    }
    if (k <= 8) {                                            // A：主題。4小節ごとに厚くなる
      if (sib === 0 && k === 1) { this.emit(t, 'section', { name: 'A' }); this.play('fx', 'shimmer', t, .12); }
      this.drums(sib, k, t, k > 4); this.bassline(sib, chord, t); lead(k - 1, k > 4 ? [['hum', 0, .24], ['bell', 12, .42], ['owl', 'h', .7]] : [['hum', 0, .26], ['acorn', 0, .45]]);
      if (sib === 0) this.pad(chord, t, 'u', k > 4 ? .1 : .075); this.loops(s, sl, chord, t, jit, k > 4 ? .8 : .55); return;
    }
    if (k <= 16) {                                           // B：ひとりずつソロ。順番＝集めた順。さわった子が割りこむ
      if (sib === 0) {
        if (k === 9) this.emit(t, 'section', { name: 'B' });
        let tr = this.pick || this.soloQ[(k - 9)]; if (this.pick) { const i = this.soloQ.indexOf(this.pick, k - 9); if (i > k - 9) [this.soloQ[i], this.soloQ[k - 9]] = [this.soloQ[k - 9], this.soloQ[i]]; this.soloQ[k - 9] = this.pick; } this.pick = null; this.soloNow = tr; this.emit(t, 'solo', { track: tr });
        this.play('bear', 'drum:0', t, .55, { level: 1 }); this.emit(t, 'drum', { i: 0 }); this.play('fx', 'clap:1', t, .25); this.emit(t, 'clap', {}); this.pad(chord, t, 'u', .075);
      }
      if (sib === 4) { this.play('bear', 'drum:1', t, .34, { level: 1 }); this.emit(t, 'drum', { i: 1 }); } if (sib % 2 === 0) this.play('leaf', 'leaf:0', t, .35);
      const tr = this.soloNow, P = this.pat.get(tr); if (tr && P) { let half = [0, 8].map(h => [...P.keys()].filter(x => x >= h && x < h + 8).length), h = half[1] > half[0] ? 8 : 0, q = P.get(h + sib); if (q === undefined && half[h >> 3] < 3 && sib % 2 === 0) q = [0, 2, 1, 2][sib >> 1]; if (q !== undefined) { this.voice(tr, q, chord, sib, t, 1.35, 2, null, false, 3); this.emit(t, 'note', { track: tr, lane: q, solo: 1 }); } }
      if (sib === 0 || sib === 3) this.bassline(sib === 3 ? 4 : 0, chord, t, .8);
      if (k === 16) { if (sib === 0) this.play('fx', 'swell', t, .13); this.play('wood', 'wood:79', t, .3 + sib * .07); this.play('wood', 'wood:79', t + B * .25, .25 + sib * .07); this.play('bear', 'drum:2', t, .1 + sib * .04, { level: 1 }); this.emit(t, 'drum', { i: 2 }); } return;
    }
    if (k <= 24) {                                           // C：全音上がって全員で。いちばん大きな場所
      if (k === 17 && sib === 0) { this.lift = 2; this.emit(t, 'section', { name: 'C' }); } const r2 = Math.pow(2, 2 / 12);
      if ((k === 17 || k === 21) && sib === 0) { this.play('fx', 'shimmer', t, k === 17 ? .26 : .18); }
      this.drums(sib, k, t, true, 1.08); this.bassline(sib, chord, t, 1.1); const kk = k - 17;
      for (const [p, m, l] of th(kk)) if (p === sib) { const z = l > 2 ? 2 : l > 1 ? 1 : 0; this.play('hum', `hum:${m}:${z}`, t, .26, { rate: r2 }); this.play('bird', `bird:${m + 12}:${l > 1 ? 1 : 0}`, t, .7, { rate: r2, stop: l * B / 2 }); this.play('bell', `bell:${m + 12}`, t, .45, { rate: r2 }); this.play('owl', `owl:${snap(m - 4, { pc: chord.pc })}:${z}`, t, .85, { rate: r2 }); this.emit(t, 'lead', { m, l }); }
      if (sib === 0) this.pad(chord, t, 'a', .12, 5); if (sib === 0) this.pad(chord, t, 'u', .06);
      this.loops(s, sl, chord, t, jit, .78); return;
    }
    if (k === 25) {                                          // みんなが息をのんで、合図を待つ
      const c = this.mood.prog[7]; if (sib === 0) { this.play('bear', 'drum:0', t, .6, { level: 1 }); this.emit(t, 'drum', { i: 0 }); this.pad(c, t, 'a', .14, 5); this.play('fx', 'swell', t, .15); this.emit(t, 'section', { name: 'roll' }); }
      this.play('bear', 'drum:2', t, .16 + sib * .035, { level: 1 }); this.emit(t, 'drum', { i: 2 }); this.play('bell', `bell:${[79, 83, 86, 91, 95, 91, 95, 98][sib]}`, t, .3 + sib * .05, { rate });
      if (sib === 7) { this.scene = 'fermata'; this.fermT = t + B * .6; this.emit(t + B * .5, 'fermata', {}); this.stepHook = (q, tt) => { if (this.scene === 'fermata' && tt > this.fermT + 5.5) this.finish(); }; }
    }
  }
  bassline(sib, chord, t, v = 1) { const rate = Math.pow(2, this.lift / 12), root = chord.bass + (chord.bass < 41 ? 12 : 0); if (sib === 0) this.play('frog', `frog:${root}:0`, t, 1.05 * v, { rate }); if (sib === 4) { const f = snap(root + 7, { pc: chord.pc }); this.play('frog', `frog:${f > 57 ? f - 12 : f}:0`, t, .8 * v, { rate }); } }
  finish() {                                                 // じゃん！
    if (this.scene !== 'fermata') return; this.scene = 'end'; this.stepHook = null; const t = this.now() + .02, rate = Math.pow(2, this.lift / 12), c = this.mood.prog[0].pc.includes(0) && this.moodI !== 1 ? { pc: [0, 4, 7], bass: 48 } : { pc: [9, 0, 4], bass: 45 };
    this.emit(t, 'finish', {}); this.emit(t, 'clap', {}); this.play('bear', 'drum:0', t, .85, { level: 1 }); this.emit(t, 'drum', { i: 0 }); this.play('fx', 'shimmer', t, .3); this.play('fx', 'clap:0', t, .4); this.play('fx', 'clap:2', t + .01, .3);
    for (const m of new Set([52, 57, 60, 64, 67, 72].map(x => snap(x, c)))) this.play('pad', `choir:${m}:a`, t, .13, { rate }); this.play('frog', `frog:${c.bass}:0`, t, 1.2, { rate });
    [60, 64, 67, 72, 76].forEach((m, i) => this.play('acorn', `acorn:${snap(m, c)}`, t + i * .012, .6, { rate })); [84, 88, 91, 96, 100, 103].forEach((m, i) => this.play('bell', `bell:${snap(m, c)}`, t + i * .06, .55, { rate })); this.play('bird', `bird:${snap(96, c)}:1`, t, .5, { rate }); this.play('hum', `hum:${snap(79, c)}:2`, t, .24, { rate }); this.play('owl', `owl:${snap(67, c)}:2`, t, .7, { rate });
    let r = V.rng(5), a = t + .5; for (let i = 0; i < 150; i++) { const u = Math.pow(r(), .8) * 4.6; if (i % 6 === 0) this.emit(a + u, 'clap', { v: .75 * (1 - u / 5) }); this.play('fx', 'clap:' + (i % 3), a + u, .16 * (1 - u / 5) * (.5 + r()), { pan: r() * 1.8 - .9, rate: .85 + r() * .4 }); }
    [['bird', 1], ['frog', 1.7], ['owl', 2.3], ['drop', 2.8]].forEach(([k, d]) => this.play(k, 'call:' + k, t + d, .5));
    this.emit(t + 6, 'after', {}); this.lift0 = t + 5.5;
  }
  encore(t = this.now() + .1) { this.lift = 0; this.bus.gain.setTargetAtTime(.74, this.ct(t), .6); this.scene = 'encore'; this.stepN = Math.ceil((this.stepN + 1) / 16) * 16; this.nextT = Math.max(this.nextT, t); this.times = []; }
  // 次の朝：曲は空に残り、森はまた静かになる
  reset(mood) { this.setMood(mood); this.pat.clear(); this.own.clear(); this.order = []; this.rec.clear(); this.idle = new Set(TRACKS); this.scene = 'walk'; this.solo = null; this.hushAt = 0; this.lift = 0; this.stepHook = null; this.rollQ = []; this.echoQ = []; this.fills = []; this.stepN = Math.ceil((this.stepN + 1) / 16) * 16; this.times = []; this.bus.gain.setTargetAtTime(.66, this.ct(this.now()), .5); }
  // 森の物をさわる：大きいほど低い。いま鳴っている和音の音で応える
  nature(kind, u, pan) { const c = this.chordAt(this.stepN - 1), m = snap(Math.round(kind === 'tree' ? 64 + u * 9 : 72 + u * 10), c); this.play('fx', `${kind}:${m}`, this.now(), { tree: .34, bush: .2, mush: .3 }[kind], { pan, hand: true }); return m; }
  // やまびこ：女の子が呼び、森が拍に合わせて返す。だんだん遠く、小さく
  yodel(y, pan) { if (this.scene !== 'walk') return; const c = this.chordAt(this.stepN - 1), m = [snap(Math.round(67 + clamp(y, 0, 1) * 8), c)]; m.push(snap(m[0] + 4, c)); const t = this.now(); m.forEach((n, i) => this.play('hum', `hum:${n}:${i}`, t + i * this.beat * .5, .26, { pan, hand: true })); if (this.echoQ.some(e => e.i === 0)) return;   // 返りかけのやまびこは、つづけて呼んでも消さない
    this.echoQ = [0, 1, 2].map(i => ({ s: Math.ceil((this.stepN + 2) / 2) * 2 + i * 4, i, m, v: .17 * Math.pow(.6, i), pan: (i % 2 ? -.8 : .8) * (pan > 0 ? -1 : 1) })); }
  // 列の合図：先頭から順に、ひと声ずつ
  roll() { if (this.scene !== 'walk' || this.rollQ.length) return; this.rollQ = [...this.order]; this.rollN = 0; }
  // 道のおとの花：女の子が通ると、その花の音が次の歩みで鳴る
  bloom(track, lane, s) { if (this.scene === 'walk') this.fills.push({ track, lane, one: 1, s }); }
  // 山場のあいだの指：動物をさわる→その子が前に出る／空をなでる→きらきらの音階
  cheer(track) { if (this.scene === 'finale') this.pick = track; this.fills.push({ track }); }
  playFill({ track, lane, one, s: st }, s, t) { if (one) { this.voice(track, lane, this.chordAt(s), 0, t, .85, 1, null, false, 1.5); this.emit(t, 'flower', { track, s: st }); return; } const c = this.chordAt(s), n = ROLE[track].lanes.length, d = this.beat / 4; for (let i = 0; i < 3; i++) { this.voice(track, Math.min(n - 1, (n > 3 ? 1 : 0) + i), c, 0, t + i * d, 1.1 + i * .1, 1, null, false, 3); this.emit(t + i * d, 'note', { track, lane: i, fill: 1 }); } }
  gliss(y, pan) { const t = this.now(), d = this.beat / 4; if (t - this.lastGliss < d * .92) return false; this.lastGliss = t; const c = this.chordAt(this.stepN - 1), m = snap(Math.round(79 + clamp(y, 0, 1) * 19), c, 1); this.play('fx', `bell:${m}`, t, .15, { pan, rate: Math.pow(2, this.lift / 12), hand: true }); if (m < 90) this.play('fx', `drop:${m}`, t, .1, { pan, hand: true }); return true; }
}
