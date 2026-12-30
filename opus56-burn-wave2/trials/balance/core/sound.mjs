// スモークテストの検査「sound」：音の破綻を、耳を使わずに見つける。
//   node core/sound.mjs --game m09 [--scene first,answer] [--mutant id --mutants <ファイル>] [--par 2] [--out <json>]
// しくみ：ブラウザの音の装置（AudioContext）の代わりに「記録係」を差し込む。時刻は仮想の時計から返し、音の命令は本物の部品にも渡す（だから、まちがった命令は本物と同じ例外になる）。
//   記録した命令から、音源の数・始まりと終わり・大きさを計算する。大きさは、記録を OfflineAudioContext で組み立て直して、本当に波形にして測る。
// ゲームごとの情報は games/<id>/sound.mjs（無ければ smoke.mjs の keyThings だけで動く）。
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, loadGame, openGame, closeBrowser, pool, argv } from './run.mjs';
const OPS = join(ROOT, 'core/ops.js');

// 判定の境目。ゲームに合わないときは games/<id>/sound.mjs の limits で変える
export const LIMITS = {
  ready: .5,        // 触って離してから、音の装置が動き出すまで（秒）
  delay: .12,       // 触ってから、返事の音が始まるまで（秒）
  same: 32,         // 同じ瞬間（10ミリ秒以内）に始まる音源の数
  active: 256,      // 同時に鳴っている音源の数
  endless: 6,       // 終わりの予定が無い音源の増えた数
  peak: 1,          // 波の高さ。1 をこえると音が割れる
  loud: -9,         // 0.4秒ぶんの平均の大きさの上限（dB。0 が機械の限界）
  quiet: -50,       // いちばん大きい所でも、これより小さければ聞こえない（dB）
  mash: 12,         // 連打のとき、ゆっくり触ったときより何 dB 大きくなってよいか
  burst: 10,        // 止まっていた音がもどった瞬間、いつもの大きさより何 dB 大きくなってよいか
  cut: .01,         // 音源が止まる瞬間に残っている大きさ（これより大きいと「プツッ」と鳴る）
};

// ── ページ側：記録係 ──
function recorder() {
  const K = window.__K, Native = window.OfflineAudioContext, P = Object.assign({ policy: 'touch', rate: 48000 }, K.cfg.sound), LOG = { ctxs: [], faults: [], presses: [], lifts: [], media: 0 }; let act = -1e9, uid = 0;
  const clock = () => K.clk.now;
  // 触った記録と「触ったから鳴らしてよい」の合図。指のときは、押した瞬間ではなく離した瞬間に許される（ブラウザの決まり）
  for (const t of ['pointerup', 'touchend', 'click', 'mousedown', 'keydown']) addEventListener(t, e => { if (t !== 'pointerup' || e.pointerType !== 'mouse') act = clock(); }, true);
  addEventListener('pointerup', () => LOG.lifts.push(clock() / 1000), true);
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') act = clock(); const c = last(); LOG.presses.push({ at: clock() / 1000, ct: c ? c.currentTime : 0 }); }, true);
  // 本物の指は pointer と touch の両方のできごとを送るので、touch のほうも足す
  const touch = (type, e) => { const el = e.target, x = e.clientX, y = e.clientY, id = e.pointerId; queueMicrotask(() => { try { const q = new Touch({ identifier: id, target: el, clientX: x, clientY: y }), on = type === 'touchstart' ? [q] : []; const go = el.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, composed: true, touches: on, targetTouches: on, changedTouches: [q] })); if (go && type === 'touchend') el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y })); } catch (err) { K.note('例外', err && err.stack || err); } }); };
  addEventListener('pointerdown', e => touch('touchstart', e), true); addEventListener('pointerup', e => touch('touchend', e), true);

  const fault = (call, a, e) => { const msg = String(e && e.message || e), o = LOG.faults.find(f => f.call === call && f.msg === msg); if (o) o.n++; else if (LOG.faults.length < 50) LOG.faults.push({ call, args: a.map(v => typeof v === 'number' ? String(v) : typeof v).join(', '), msg, frame: K.T.frames, n: 1 }); };
  const say = (call, a, f) => { try { return f(); } catch (e) { fault(call, a, e); throw e; } };

  // 値の時間変化：命令の一覧から、ある時刻の値を計算する
  const V = Object.getOwnPropertyDescriptor(AudioParam.prototype, 'value');
  const fold = q => { if (q.done) return q; let v = q.init, t = 0; q.v0 = []; q.ev.forEach((e, i) => { const p = q.ev[i - 1]; if (p && p.k === 'target') v = p.v + (q.v0[i - 1] - p.v) * Math.exp(-(e.t - p.t) / Math.max(1e-6, p.c)); else if (p && p.k === 'curve') v = p.v[p.v.length - 1]; if (e.k === 'exp' && !(v * e.v > 0)) e.void = v; if (e.k === 'curve') v = e.v[0]; else if (e.k !== 'target') v = e.v; q.v0[i] = v; t = e.t; }); q.done = true; return q; };
  const valueAt = (q, t) => { fold(q); let lo = 0, hi = q.ev.length; while (lo < hi) { const m = lo + hi >> 1; if (q.ev[m].t <= t) lo = m + 1; else hi = m; } const i = lo - 1, e = q.ev[i], n = q.ev[lo], v = i < 0 ? q.init : q.v0[i]; if (n && (n.k === 'lin' || n.k === 'exp') && e) { const u = (t - e.t) / Math.max(1e-9, n.t - e.t); return n.k === 'lin' ? v + (n.v - v) * u : v * n.v > 0 ? v * Math.pow(n.v / v, u) : v; } if (!e) return v; if (e.k === 'target') return e.v + (v - e.v) * Math.exp(-(t - e.t) / Math.max(1e-6, e.c)); if (e.k === 'curve') { const u = Math.min(1, (t - e.t) / e.c) * (e.v.length - 1), a = Math.floor(u); return e.v[a] + ((e.v[a + 1] ?? e.v[a]) - e.v[a]) * (u - a); } return v; };
  const put = (q, e) => { let i = q.ev.length; while (i && q.ev[i - 1].t > e.t) i--; q.ev.splice(i, 0, e); q.done = false; };
  function hookParam(r, name, p) {
    const c = r.ctx, q = { name, init: V.get.call(p), ev: [], node: r }; p.__q = q; r.params[name] = q;
    Object.defineProperty(p, 'value', { configurable: true, get: () => valueAt(q, c.currentTime), set: v => say(`${r.kind}.${name}.value =`, [v], () => { V.set.call(p, v); const w = V.get.call(p); if (c.currentTime <= r.born && !q.ev.length) q.init = w; else put(q, { k: 'set', t: c.currentTime, v: w }); q.done = false; }) });
    const over = (m, add) => { const f = AudioParam.prototype[m]; if (f) p[m] = (...a) => say(`${r.kind}.${name}.${m}`, a, () => { f.apply(p, a); add(...a); return p; }); };
    const ramp = k => (v, t) => { const n = c.currentTime; if (!q.ev.some(e => e.t <= n)) put(q, { k: 'set', t: Math.min(n, t), v: valueAt(q, n) }); put(q, { k, v, t: Math.max(t, n) }); };
    over('setValueAtTime', (v, t) => put(q, { k: 'set', v, t: Math.max(t, c.currentTime) })); over('linearRampToValueAtTime', ramp('lin')); over('exponentialRampToValueAtTime', ramp('exp'));
    over('setTargetAtTime', (v, t, k) => put(q, { k: 'target', v, t: Math.max(t, c.currentTime), c: k })); over('setValueCurveAtTime', (v, t, d) => put(q, { k: 'curve', v: [...v], t: Math.max(t, c.currentTime), c: d }));
    over('cancelScheduledValues', t => { q.ev = q.ev.filter(e => e.t < t); q.done = false; }); over('cancelAndHoldAtTime', t => { const v = valueAt(q, t); q.ev = q.ev.filter(e => e.t < t); put(q, { k: 'set', v, t }); });
  }
  const names = new Map(), paramsOf = n => { const C = n.constructor; if (!names.has(C)) { const L = []; for (let o = C.prototype; o && o !== Object.prototype; o = Object.getPrototypeOf(o)) for (const k of Object.getOwnPropertyNames(o)) { let v; try { v = n[k]; } catch (_) { } if (v instanceof AudioParam) L.push(k); } names.set(C, L); } return names.get(C); };
  function wrap(c, n, make, args) {
    if (!(n instanceof AudioNode) || n.__r) return n; const r = { id: uid++, kind: n.constructor.name.replace(/Node$/, ''), node: n, ctx: c, make, args, born: c.currentTime, params: {}, out: [], src: null }; n.__r = r; c.nodes.push(r);
    Object.defineProperty(n, 'context', { configurable: true, get: () => c }); for (const k of paramsOf(n)) hookParam(r, k, n[k]);
    const on = (m, f) => { const g = n[m]; if (typeof g === 'function') n[m] = (...a) => say(`${r.kind}.${m}`, a, () => { const v = g.apply(n, a); f(...a); return v; }); };
    on('connect', (to, o = 0, i = 0) => { r.out.push({ to: to.__r || to.__q, param: !!to.__q, o, i, from: c.currentTime, till: Infinity }); }); on('disconnect', to => { for (const l of r.out) if (l.till === Infinity && (to == null || typeof to === 'number' || l.to === (to.__r || to.__q))) l.till = c.currentTime; });
    on('start', (t = 0, off = 0, dur) => { const now = c.currentTime; r.src = { at: Math.max(t, now), late: t > 0 && t < now ? now - t : 0, off, dur, stop: Infinity, idle: !c.run, frame: K.T.frames }; c.live.push(r); }); on('stop', (t = 0) => { r.src.stop = Math.max(t, c.currentTime); }); return n;
  }
  const endOf = r => { const s = r.src, n = r.node; let e = s.stop; if (r.kind === 'AudioBufferSource' && !n.loop) e = Math.min(e, s.at + (s.dur ?? Math.max(0, (n.buffer ? n.buffer.duration : 0) - s.off)) / Math.max(1e-3, r.params.playbackRate ? valueAt(r.params.playbackRate, s.at) : 1)); return e; };

  // 音の装置の代わり
  class FakeAudioContext extends EventTarget {
    constructor(o) { super(); this.sampleRate = o && o.sampleRate || P.rate; this.n = new Native(2, 128, this.sampleRate); this.nodes = []; this.live = []; this.series = []; this.base = 0; this.run = false; this.ever = false; this.cut = false; this.shown = 'suspended'; this.onstatechange = null; this.baseLatency = .005; this.outputLatency = .02; this.madeAt = clock() / 1000; this.firstRun = null; LOG.ctxs.push(this); wrap(this, this.n.destination, 'destination', []); if (P.policy === 'free' || clock() - act < 1000) this.go('running'); }
    get currentTime() { const t = this.base + (this.run ? (clock() - this.since) / 1000 : 0), q = 128 / this.sampleRate; return Math.floor(t / q + 1e-6) * q; }
    get state() { return this.shown; } get destination() { return this.n.destination; } get listener() { return this.n.listener; } get audioWorklet() { return this.n.audioWorklet; }
    go(s) { if (this.run) this.base += (clock() - this.since) / 1000; this.run = s === 'running'; this.since = clock(); if (this.run) { this.ever = true; if (this.firstRun == null) this.firstRun = clock() / 1000; (this.runs = this.runs || []).push({ clk: clock() / 1000, ct: this.base }); } this.want = s; queueMicrotask(() => { if (this.shown === s || this.want !== s) return; this.shown = s; const e = new Event('statechange'); this.dispatchEvent(e); if (this.onstatechange) K.guard(() => this.onstatechange(e)); }); }
    resume() { if (this.shown === 'closed') return Promise.reject(new DOMException('Cannot resume a closed AudioContext.', 'InvalidStateError')); if (this.run) return Promise.resolve(); const ok = P.policy === 'free' || this.ever && !this.cut || clock() - act < 1000; if (!ok) return new Promise(() => { }); this.cut = false; this.go('running'); return Promise.resolve(); }
    suspend() { if (this.shown === 'closed') return Promise.reject(new DOMException('Cannot suspend a closed AudioContext.', 'InvalidStateError')); this.go('suspended'); return Promise.resolve(); }
    close() { this.go('closed'); return Promise.resolve(); }
    interrupt() { this.go('interrupted'); this.cut = true; } // 電話や別アプリに、音の出口を取られた
    decodeAudioData(...a) { return this.n.decodeAudioData(...a); }
    createMediaElementSource() { LOG.media++; return this.createGain(); } createMediaStreamSource() { LOG.media++; return this.createGain(); }
  }
  for (const k of Object.getOwnPropertyNames(BaseAudioContext.prototype)) if (/^create/.test(k)) FakeAudioContext.prototype[k] = function (...a) { return say(k, a, () => wrap(this, this.n[k](...a), k, a)); };
  for (const k of Object.getOwnPropertyNames(window)) { let C; try { C = window[k]; } catch (_) { continue; } if (typeof C === 'function' && C.prototype instanceof AudioNode && !/Scheduled/.test(k)) window[k] = new Proxy(C, { construct(T, [c, ...a]) { return c instanceof FakeAudioContext ? say('new ' + k, a, () => wrap(c, new T(c.n, ...a), 'new', [T, ...a])) : new T(c, ...a); } }); }
  window.AudioContext = window.webkitAudioContext = FakeAudioContext; const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { LOG.media++; return play.call(this); };
  const last = () => LOG.ctxs[LOG.ctxs.length - 1];
  let tick = 0; window.setInterval(() => { tick++; for (const c of LOG.ctxs) { if (!c.run) continue; const now = c.currentTime; for (const r of c.live.filter(r => endOf(r) <= now)) { c.live.splice(c.live.indexOf(r), 1); K.guard(() => r.node.dispatchEvent(new Event('ended'))); } if (tick % 6 === 0) { let a = 0, e = 0; for (const r of c.live) if (r.src.at <= now) { a++; if (endOf(r) === Infinity) e++; } c.series.push([+now.toFixed(2), a, e]); } } }, 1000 / 60);

  // ── 記録を読む ──
  const heard = new WeakMap(), reaches = r => { if (r.kind === 'AudioDestination') return true; if (heard.has(r)) return heard.get(r); heard.set(r, false); const v = r.out.some(l => !l.param && l.to && reaches(l.to)); heard.set(r, v); return v; };
  const strength = (r, t, d = 0) => { if (r.kind === 'AudioDestination') return 1; if (d > 12) return 0; const g = r.kind === 'Gain' ? Math.abs(valueAt(r.params.gain, t)) : r.kind === 'Convolver' ? .3 : 1; if (g < 1e-7) return 0; let s = 0; for (const l of r.out) if (!l.param && l.to && l.from <= t + .001 && t < l.till) s = Math.max(s, strength(l.to, t, d + 1)); return g * s; };
  const strongest = r => { const s = r.src, e = Math.min(endOf(r), s.at + 20), T = [s.at, s.at + .01, s.at + .05, s.at + .2]; const walk = (q, d) => { if (q.kind === 'Gain') for (const v of q.params.gain.ev.slice(0, 8)) T.push(v.t + 1e-4); if (d < 3) for (const l of q.out) if (!l.param && l.to) walk(l.to, d + 1); }; walk(r, 0); return Math.max(0, ...T.filter(t => t >= s.at && t < e).map(t => strength(r, t))); };
  function sources(a = -1, b = Infinity, c = last()) { if (!c) return []; return c.nodes.filter(r => r.src && reaches(r) && r.src.at >= a && r.src.at <= b).map(r => { if (r.top == null || r.src.stop !== r.topStop) { r.top = strongest(r); r.topStop = r.src.stop; } return { r, at: r.src.at, end: endOf(r), late: r.src.late, top: r.top }; }); }
  function facts(from = 0, to = Infinity) {
    const c = last(), F = { devices: LOG.ctxs.length, faults: LOG.faults, media: LOG.media }; if (!c) return F; const L = sources(from, to); F.state = c.state; F.time = +c.currentTime.toFixed(2); F.sources = L.length; F.loops = L.filter(s => s.end === Infinity).length;
    const oscs = L.filter(s => s.r.kind === 'Oscillator').map(s => ({ f: valueAt(s.r.params.frequency, s.at + .001), at: s.at })), odd = oscs.filter(o => !(Math.abs(o.f) >= 20 && Math.abs(o.f) <= Math.min(20000, c.sampleRate / 2))); F.pitch = oscs.length ? [Math.min(...oscs.map(o => o.f)), Math.max(...oscs.map(o => o.f))].map(v => +v.toFixed(1)) : null; if (odd.length) F.oddPitch = { n: odd.length, of: oscs.length, eg: odd[0].f, at: +odd[0].at.toFixed(2) };
    const v = []; for (const r of c.nodes) for (const k in r.params) for (const e of fold(r.params[k]).ev) if (e.void != null && e.t >= from && e.t <= to) v.push({ where: `${r.kind}.${k}`, from: e.void, to: e.v }); if (v.length) F.voidRamp = { n: v.length, eg: v[0] };
    const late = L.filter(s => s.late > .1); if (late.length) F.late = { n: late.length, worst: +Math.max(...late.map(s => s.late)).toFixed(2) };
    const S = L.filter(s => s.top > 1e-4).sort((x, y) => x.at - y.at); F.silent = L.length - S.length; F.same = { n: 0, at: 0 }; for (let i = 0, j = 0; i < S.length; i++) { while (S[i].at - S[j].at > .01) j++; if (i - j + 1 > F.same.n) F.same = { n: i - j + 1, at: +S[j].at.toFixed(3) }; }
    const cut = L.filter(s => s.end < c.currentTime).map(s => ({ s, v: strength(s.r, s.end - 5e-4) })).filter(q => q.v > 1e-3).sort((a, b) => b.v - a.v); F.cut = cut.length ? { n: cut.length, worst: +cut[0].v.toFixed(4), kind: cut[0].s.r.kind, at: +cut[0].s.at.toFixed(2) } : { n: 0, worst: 0 };
    const Q = c.series.filter(q => q[0] >= from && q[0] <= to); F.active = Q.reduce((m, q) => Math.max(m, q[1]), 0); if (Q.length > 8) { const h = Math.max(1, Q.length >> 2), avg = (A, k) => +(A.reduce((s, q) => s + q[k], 0) / A.length).toFixed(1); F.grow = { active: [avg(Q.slice(0, h), 1), avg(Q.slice(-h), 1)], endless: [Q[0][2], Q[Q.length - 1][2]], sec: +(Q[Q.length - 1][0] - Q[0][0]).toFixed(0) }; } return F;
  }
  // 記録を、本物の計算で波形にする。始まりより lead 秒前から鳴らして、響きと音量の自動調整を落ち着かせる
  async function render(a, b, lead = 3) {
    const c = last(); if (!c) return null; const A = Math.max(0, a - lead), sr = c.sampleRate, off = new Native(2, Math.max(1, Math.ceil((b - A) * sr)), sr), made = new Map(), Q = c.nodes.filter(r => r.src && r.src.at < b && endOf(r) > A), use = new Set(); const mark = r => { if (use.has(r)) return; use.add(r); for (const l of r.out) if (l.to) mark(l.param ? l.to.node : l.to); }; Q.forEach(mark);
    const time = t => Math.max(0, t - A), copy = (q, p) => { const v = valueAt(q, A); try { p.value = v; } catch (_) { } let started = false; const i0 = q.ev.findIndex(e => e.t > A), at = i0 < 0 ? q.ev[q.ev.length - 1] : q.ev[i0 - 1]; const begin = () => { if (!started) { started = true; p.setValueAtTime(v, 0); } }; if (at && at.k === 'target') { begin(); p.setTargetAtTime(at.v, 0, at.c); } if (i0 >= 0) for (const e of q.ev.slice(i0)) { if (e.t > b + .5) { if (e.k === 'lin' || e.k === 'exp') { begin(); p[e.k === 'lin' ? 'linearRampToValueAtTime' : 'exponentialRampToValueAtTime'](e.v, time(e.t)); } break; } begin(); if (e.k === 'set') p.setValueAtTime(e.v, time(e.t)); else if (e.k === 'lin') p.linearRampToValueAtTime(e.v, time(e.t)); else if (e.k === 'exp') { if (e.void == null) p.exponentialRampToValueAtTime(e.v, time(e.t)); else p.setValueAtTime(e.v, time(e.t)); } else if (e.k === 'target') p.setTargetAtTime(e.v, time(e.t), e.c); else if (e.k === 'curve') p.setValueCurveAtTime(e.v, time(e.t), e.c); } };
    for (const r of use) { if (r.kind === 'AudioDestination') { made.set(r, off.destination); continue; } const n = r.make === 'new' ? new r.args[0](off, ...r.args.slice(1)) : off[r.make](...r.args); made.set(r, n); for (const k of ['type', 'normalize', 'buffer', 'loop', 'loopStart', 'loopEnd', 'curve', 'oversample', 'panningModel', 'distanceModel', 'refDistance', 'maxDistance', 'rolloffFactor', 'channelCount', 'channelCountMode', 'channelInterpretation']) if (k in n && r.node[k] != null) try { if (n[k] !== r.node[k]) n[k] = r.node[k]; } catch (_) { } for (const k in r.params) copy(r.params[k], n[k]); }
    for (const r of use) for (const l of r.out) { if (!l.to || l.till <= A || l.from >= b) continue; const n = made.get(r), to = l.param ? made.get(l.to.node)[l.to.name] : made.get(l.to), gated = l.till < b || l.from > Math.max(A, r.src ? r.src.at + .02 : 0) && r.src; if (!gated) { l.param ? n.connect(to, l.o) : n.connect(to, l.o, l.i); continue; } const g = off.createGain(); g.gain.value = l.from > A ? 0 : 1; if (l.from > A) g.gain.setValueAtTime(1, time(l.from)); if (l.till < b) g.gain.setValueAtTime(0, time(l.till)); n.connect(g, l.o); l.param ? g.connect(to) : g.connect(to, 0, l.i); }
    for (const r of Q) { const n = made.get(r), s = r.src, rate = r.params.playbackRate ? valueAt(r.params.playbackRate, A) : 1; if (r.kind === 'AudioBufferSource') { let o = s.off + Math.max(0, A - s.at) * rate; const N = r.node; if (N.loop && N.buffer) { const e = N.loopEnd || N.buffer.duration, l = N.loopStart || 0; if (o > e) o = l + (o - l) % Math.max(1e-3, e - l); } s.dur != null && !N.loop ? n.start(time(s.at), o, Math.max(0, s.dur - Math.max(0, A - s.at) * rate)) : n.start(time(s.at), o); } else n.start(time(s.at)); if (s.stop < Infinity) n.stop(time(s.stop)); }
    const buf = await off.startRendering(), i0 = Math.round((a - A) * sr), X = [buf.getChannelData(0), buf.getChannelData(1)], N = buf.length, hop = Math.round(sr * .1), pow = []; let peak = 0, pt = 0; for (let i = i0; i < N; i += hop) { let s = 0, n = 0; for (let j = i; j < Math.min(N, i + hop); j++) { for (const x of X) { const v = x[j]; s += v * v; if (Math.abs(v) > peak) { peak = Math.abs(v); pt = a + (j - i0) / sr; } } n += 2; } pow.push(s / Math.max(1, n)); }
    const dB = v => +(10 * Math.log10(Math.max(1e-12, v))).toFixed(1); let top = 0, tt = 0; for (let i = 0; i + 4 <= pow.length; i++) { const m = (pow[i] + pow[i + 1] + pow[i + 2] + pow[i + 3]) / 4; if (m > top) { top = m; tt = a + i * .1; } } return { from: +a.toFixed(2), to: +b.toFixed(2), peak: +peak.toFixed(3), peakAt: +pt.toFixed(2), loudest: dB(top), loudestAt: +tt.toFixed(2), mean: dB(pow.reduce((s, v) => s + v, 0) / Math.max(1, pow.length)), sources: Q.length, bad: !Number.isFinite(pow.reduce((s, v) => s + v, 0)) };
  }
  // 命令の大きさから、いちばん大きそうな所を選んで、そこだけ波形にする（全部を波形にすると時間がかかる）
  async function loudest(from, to, n = 3, len = 2.5) { const c = last(); if (!c) return []; to = Math.min(to, c.currentTime); const bins = new Float64Array(Math.max(1, Math.ceil((to - from) * 5))); for (const s of sources(0, to)) { const a = Math.max(0, Math.floor((s.at - from) * 5)), b = Math.min(bins.length - 1, Math.floor((Math.min(s.end, to) - from) * 5)); for (let i = a; i <= b; i++) { const v = strength(s.r, from + (i + .5) / 5); bins[i] += v * v; } } const out = [], q = bins.slice(); for (let k = 0; k < n; k++) { let m = 0; q.forEach((v, i) => { if (v > q[m]) m = i; }); if (!(q[m] > 0)) break; const t = from + m / 5; out.push(await render(Math.max(from, t - .8), Math.min(to, Math.max(from, t - .8) + len))); for (let i = Math.max(0, m - 15); i < Math.min(q.length, m + 15); i++) q[i] = 0; } return out; }
  // 別のアプリへ切りかえる。画面の更新は止まるが、時間とタイマーは進む。cut: 音の出口を取られて、もどっても触るまで返してもらえない場合
  async function away(sec, cut) { const set = v => { if (v) { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); } else { delete document.hidden; delete document.visibilityState; } K.guard(() => document.dispatchEvent(new Event('visibilitychange'))); }; const c = last(); K.hand.down.clear(); set(true); if (cut && c) c.interrupt(); await null; const a = c ? c.currentTime : 0, raf = K.clk.raf; K.clk.raf = []; for (let i = 0; i < sec; i++) { K.clk.now += 1000 - 1000 / 60; await K.frame(); } const b = c ? c.currentTime : 0, ran = c && b - a > .5, noisy = ran ? sources(0, b).filter(s => s.end > a + .5 && s.at < b).filter(s => [0, .25, .5, .75].some(u => strength(s.r, Math.max(s.at + .05, a + .5 + (b - a - .5) * u)) > 3e-3 && s.end > a + .5 + (b - a - .5) * u)).length : 0; K.clk.raf = raf.concat(K.clk.raf); set(false); await null; return { ran: +(b - a).toFixed(1), noisy, ct: b }; }
  window.__SND = { LOG, last, sources, facts, render, loudest, away, strength, endOf, piled: () => { const c = last(); return c.nodes.filter(r => r.src && r.src.idle && reaches(r)).length; } };
}
const INJECT = `(${recorder})()`;

// ── 場面。どれもゲームに依存しない。触る物の名前と、長く遊ぶ操作だけをゲーム側からもらう ──
const scenes = {
  async first({ page, X }) { // はじめて触る
    return page.evaluate(async X => { const K = window.__K, O = window.__OPS, N = window.__SND; if (!await K.boot()) return { dead: true }; K.T.phase = 'はじめて触る'; await O.play([{ wait: 1.5 }]); const before = N.LOG.ctxs.length; await O.play([{ tap: X.unlock }, { wait: 3 }]); const lifted = N.LOG.lifts[0]; const c = N.last(); return { before, made: !!c, media: N.LOG.media, delay: c && c.firstRun != null ? +(c.firstRun - lifted).toFixed(3) : null, state: c && c.state, facts: N.facts(), level: c && c.ever ? await N.render(0, c.currentTime) : null }; }, X);
  },
  async hold({ page, X }) { // はじめての指を、長いあいだ離さない
    return page.evaluate(async X => { const K = window.__K, O = window.__OPS, N = window.__SND; if (!await K.boot()) return { dead: true }; K.T.phase = 'はじめての長押し'; await O.play([{ wait: 1.5 }, { hold: X.long, sec: X.holdSec }]); const c = N.last(); if (!c) return { made: false }; await O.play([{ wait: 4 }]); const t = c.runs ? c.runs[0].ct : 0; return { made: true, waited: X.holdSec, piled: N.piled(), state: c.state, facts: N.facts(), level: await N.render(t, t + 2, 0), usual: await N.render(t + 2, c.currentTime) }; }, X);
  },
  async answer({ page, X, things, idle }) { // 触ると、音で返事をするか。物を順番に5回ずつ触る。同じ時刻に何もしない回とくらべる
    return page.evaluate(async ({ X, things, idle }) => { const K = window.__K, O = window.__OPS, N = window.__SND; if (!await K.boot()) return { dead: true }; K.T.phase = '返事の音'; await O.play([{ wait: 1 }, { tap: X.unlock }, { wait: 4 }]); const out = [], at = [], f0 = K.T.frames;
      if (idle) await O.play([], { idle: true, frames: idle.frames }); else for (const t of things) { const w = (t.warm || 0) - K.T.frames / 60, m = O.missed.length, p = N.LOG.presses.length; if (w > 0) await O.play([{ wait: w }]); await O.play([{ tap: t.id, times: 5, sec: .08, gap: .62 }, { wait: .4 }]); at.push(N.LOG.presses.slice(p).map(q => q.ct)); out.push({ missed: O.missed.length - m }); }
      const frames = K.T.frames - f0; await O.play([{ wait: 1 }]); const S = N.sources().filter(s => s.top > 5e-4), rows = (idle ? idle.at : at).map(A => A.map(t => { const L = S.filter(s => s.at >= t - .001 && s.at <= t + X.limits.delay); return { n: L.length, first: L.length ? +(Math.min(...L.map(s => s.at)) - t).toFixed(3) : null }; })); if (!idle) for (const [i, A] of at.entries()) out[i].level = A.length && N.last() && N.last().ever ? await N.render(A[0], A[A.length - 1] + .7) : null; return { frames, at, rows, out, facts: N.facts() }; }, { X, things, idle });
  },
  async mash({ page, X }) { // 連打
    return page.evaluate(async X => { const K = window.__K, O = window.__OPS, N = window.__SND; if (!await K.boot()) return { dead: true }; K.T.phase = '連打'; await O.play([{ wait: 1 }, { tap: X.unlock }, { wait: 5 }]); const run = async ops => { const a = N.last() ? N.last().currentTime : 0; await O.play(ops); const c = N.last(); return c && c.ever ? await N.render(a, c.currentTime) : null; }; const slow = await run([{ mash: 1.5, sec: 6 }]); const a = N.last() ? N.last().currentTime : 0; const fast = await run([{ mash: 15, sec: 6 }]), one = await run([{ wait: 3 }, { tap: X.long, times: 50, sec: .035, gap: .045 }]); const five = await run([{ wait: 2 }, { together: Array.from({ length: 5 }, () => [{ mash: 10, sec: 4 }]) }]); return { slow, fast, one, five, facts: N.facts(a) }; }, X);
  },
  async long({ page, X }) { // 長く遊ぶ
    return page.evaluate(async X => { const K = window.__K, O = window.__OPS, N = window.__SND; if (!await K.boot()) return { dead: true }; K.T.phase = '長く遊ぶ'; await O.play([{ wait: 1 }, { tap: X.unlock }]); const end = K.T.frames + X.longSec * 60; let i = 1; while (K.T.frames < end) await O.play(X.longOps, { seed: i++ }); const c = N.last(); return { facts: N.facts(5), state: window.__ADAPTER.state(), levels: c && c.ever ? await N.loudest(0, c.currentTime, 4) : [] }; }, X);
  },
  async away({ page, X, cut }) { // 別のアプリへ行って、もどる
    return page.evaluate(async ({ X, cut }) => { const K = window.__K, O = window.__OPS, N = window.__SND; if (!await K.boot()) return { dead: true }; K.T.phase = '別アプリから帰る'; await O.play([{ wait: 1 }, { tap: X.unlock }, { wait: 6 }, { hold: X.long, sec: 1.5, end: 'none' }]); const c = N.last(); if (!c) return { made: false }; const usual = await N.render(Math.max(0, c.currentTime - 6), c.currentTime), gone = await N.away(60, cut), t0 = c.currentTime; await O.play([{ wait: X.lookSec }]); const auto = c.run; await O.play([{ tap: X.unlock }]); await O.play([{ wait: 4 }]); const back = c.runs[c.runs.length - 1].ct; return { made: true, gone, auto, piled: N.piled(), state: c.state, moved: +(c.currentTime - t0).toFixed(1), facts: N.facts(back - .001), usual, level: c.run ? await N.render(back, Math.min(back + 2.5, c.currentTime), 3) : null }; }, { X, cut });
  },
  async phone({ page, X }) { // 画面はそのままで、音だけ止められる（電話・読み上げなど）
    return page.evaluate(async X => { const K = window.__K, O = window.__OPS, N = window.__SND; if (!await K.boot()) return { dead: true }; K.T.phase = '音だけ止められる'; await O.play([{ wait: 1 }, { tap: X.unlock }, { hold: X.long, sec: 5 }]); const c = N.last(); if (!c) return { made: false }; const usual = await N.render(Math.max(0, c.currentTime - 5), c.currentTime); c.interrupt(); const t = c.currentTime; await O.play([{ wait: X.lookSec }]); await O.play([{ tap: X.unlock }, { wait: 4 }]); return { made: true, piled: N.piled(), state: c.state, moved: +(c.currentTime - t).toFixed(1), facts: N.facts(t - .001), usual, level: c.run ? await N.render(t, t + 2.5, 3) : null }; }, X);
  },
};

// ── 判定。数字だけを見る。ゲームのことは知らない ──
function common(r, L) {
  const bad = [], F = r.facts || {}, add = (id, detail) => bad.push({ id, detail });
  for (const f of F.faults || []) add('音の命令が例外になる', `${f.call}(${f.args}) … ${f.msg}（${f.n}回）`);
  if (F.devices > 2) add('音の装置を作りすぎる', `${F.devices} 個（ふつうは1個。古い iPad は4個で止まる）`);
  if (F.oddPitch) add('聞こえない高さの音', `${F.oddPitch.of} 個のうち ${F.oddPitch.n} 個。例: ${F.oddPitch.eg} Hz（音の時計で ${F.oddPitch.at} 秒）`);
  if (F.voidRamp) add('0 からの指数変化（効かず、最後に値がとぶ）', `${F.voidRamp.n} か所。例: ${F.voidRamp.eg.where} ${F.voidRamp.eg.from} → ${F.voidRamp.eg.to}`);
  if (F.late) add('過ぎた時刻に音を予約している', `${F.late.n} 個、最大 ${F.late.worst} 秒おくれ`);
  if (F.same && F.same.n > L.same) add('同じ瞬間に大量に重なる', `${F.same.n} 個の音源が同時に始まる（音の時計で ${F.same.at} 秒、上限 ${L.same}）`);
  if (F.active > L.active) add('同時に鳴る音が多すぎる', `最大 ${F.active} 個（上限 ${L.active}）`);
  if (F.cut && F.cut.worst > L.cut) add('鳴っている途中で切れる（プツッと鳴る）', `${F.cut.n} 個。大きさ ${F.cut.worst} のまま停止（${F.cut.kind}、音の時計で ${F.cut.at} 秒）`);
  if (F.grow) { const [a, b] = F.grow.endless, [c, d] = F.grow.active; if (b - a >= L.endless) add('止め忘れて鳴り続ける音', `終わりの予定が無い音源が ${a} → ${b} 個（${F.grow.sec} 秒間）`); if (d > c * 4 && d - c > 40) add('鳴っている音の数が増え続ける', `平均 ${c} → ${d} 個（${F.grow.sec} 秒間）`); }
  for (const v of [r.level, r.slow, r.fast, r.one, r.five, r.usual, ...(r.levels || [])]) if (v) { if (v.bad) add('波形が数でない値になる', `${v.from}〜${v.to} 秒`); if (v.peak > L.peak) add('音が割れる', `波の高さ ${v.peak}（1 が限界、音の時計で ${v.peakAt} 秒）`); if (v.loudest > L.loud) add('音が大きすぎる', `${v.loudest} dB（上限 ${L.loud}、音の時計で ${v.loudestAt} 秒）`); }
  const seen = new Set(); return bad.filter(b => !seen.has(b.id) && seen.add(b.id));
}
const burst = (r, L) => r.level && r.usual && r.level.loudest - r.usual.loudest > L.burst ? [{ id: 'もどった瞬間に、たまった音がまとめて鳴る', detail: `いつもの ${r.usual.loudest} dB に対して ${r.level.loudest} dB（同時に始まる音源 ${r.facts.same.n} 個）` }] : r.facts && r.facts.same.n > L.same ? [{ id: 'もどった瞬間に、たまった音がまとめて鳴る', detail: `同時に始まる音源 ${r.facts.same.n} 個（大きさは ${r.usual && r.usual.loudest} → ${r.level && r.level.loudest} dB）` }] : [];
const judge = {
  first: (r, L) => { if (!r.made) return r.media ? [] : [{ id: '触っても、音の準備が始まらない', detail: '音の装置が作られない' }]; if (r.delay == null || r.state !== 'running') return [{ id: '触っても、音の準備が始まらない', detail: `装置は作られたが、動いていない（${r.state}）` }]; const b = []; if (r.delay > L.ready) b.push({ id: '音の準備がおそい', detail: `指を離してから ${r.delay} 秒` }); if (r.level && r.level.loudest < L.quiet) b.push({ id: '音が小さすぎて聞こえない', detail: `いちばん大きい所で ${r.level.loudest} dB` }); return b; },
  hold: (r, L) => r.made ? [...(r.state === 'running' ? [] : [{ id: '長押しのあと、音が出ない', detail: `状態は ${r.state}` }]), ...burst(r, L)] : [{ id: '触っても、音の準備が始まらない', detail: '長押しして離しても、音の装置が作られない' }],
  mash: (r, L) => { const b = []; if (!r.slow || !r.fast) return [{ id: '音が出ていない', detail: '音の装置が動いていない' }]; for (const [k, n] of [['fast', '1本指・毎秒15回'], ['one', '同じ場所を毎秒12回'], ['five', '5本指・毎秒50回']]) { const d = +(r[k].loudest - r.slow.loudest).toFixed(1); if (d > L.mash) b.push({ id: '連打で極端に大きくなる', detail: `${n}: ゆっくりより ${d} dB 大きい` }); if (d < -9) b.push({ id: '連打で極端に小さくなる', detail: `${n}: ゆっくりより ${-d} dB 小さい` }); } return b; },
  long: () => [],
  away: (r, L, cut) => { if (!r.made) return [{ id: '音が出ていない', detail: '音の装置が作られない' }]; const b = []; if (!cut && r.gone.ran > .5 && r.gone.noisy) b.push({ id: '画面を閉じても鳴り続ける', detail: `閉じている60秒のうち ${r.gone.ran} 秒、音の時計が進み、${r.gone.noisy} 個が聞こえる大きさ` }); if (!cut && !r.auto) b.push({ id: 'もどっても、触るまで音が止まったまま', detail: '画面にもどっただけでは、音の装置が動かない' }); if (r.state !== 'running') b.push({ id: 'もどって触っても、音が止まったまま', detail: `状態は ${r.state}` }); return [...b, ...burst(r, L)]; },
  phone: (r, L) => r.made ? [...(r.state === 'running' ? [] : [{ id: '触っても、止められた音がもどらない', detail: `状態は ${r.state}` }]), ...burst(r, L)] : [{ id: '音が出ていない', detail: '音の装置が作られない' }],
};
const TITLE = { answer: '触ると音で返事をする', first: 'はじめて触る', hold: 'はじめての指を長く離さない', mash: '連打の音の大きさ', long: '長く遊ぶ', away: '別アプリへ行って、もどる', cutaway: '別アプリに音を取られて、もどる', phone: '画面はそのまま、音だけ止められる' };

export async function sound(game, S = {}, opt = {}) {
  const f = join(game.dir, 'sound.mjs'), own = existsSync(f) ? await import(pathToFileURL(f)) : {}, L = Object.assign({}, LIMITS, S.sound && S.sound.limits, own.limits);
  const X = Object.assign({ unlock: (S.keyThings || [])[0] || [.5, .5], long: (S.keyThings || [])[0] || [.5, .5], holdSec: 10, lookSec: 15, longSec: 150, longOps: S.soakOps || [{ mash: 6, sec: 6 }, { wait: 3 }] }, S.sound, own.setup, { limits: L }), things = own.things || (S.sound && S.sound.things) || (S.keyThings || []).map(id => ({ id }));
  const want = opt.scenes || ['first', 'hold', 'answer', 'mash', 'long', 'away', 'cutaway', 'phone'], jobs = []; for (const w of want) jobs.push({ kind: w === 'cutaway' ? 'away' : w, cut: w === 'cutaway', name: TITLE[w] });
  // 1枚のページを読み直しながら、場面を続けて確かめる（ページを開く順番待ちを減らす）。opt.host = {} を渡すと、終わってもページを閉じずに次の検査へ渡せる（閉じるのは呼んだ側）
  const lanes = Array.from({ length: Math.min(opt.par || 1, jobs.length) }, () => []); jobs.forEach((j, i) => lanes[i % lanes.length].push(j));
  const done = await pool(lanes, lanes.length, async lane => { let o = opt.host ? opt.host.o : null; const rows = [], shut = async () => { if (o) await o.close(); o = null; if (opt.host) opt.host.o = null; };
    const run = async (j, extra = {}) => { if (o) { await o.page.evaluate(() => { try { sessionStorage.clear(); localStorage.clear(); } catch (_) { } }); await o.page.reload({ waitUntil: 'load', timeout: 60e3 }); } else o = await openGame(game, Object.assign({}, opt.open, { cfg: Object.assign({ seed: 1, sound: { policy: 'touch' } }, opt.open && opt.open.cfg, { audio: 'on' }), inject: [OPS, INJECT, ...((opt.open && opt.open.inject) || [])] })); const n = o.net.length, c = o.crash.length, t = Date.now(), r = await scenes[j.kind](Object.assign({ page: o.page, X, things, cut: j.cut }, extra)); r.errors = await o.page.evaluate(() => window.__K.T.errors); r.net = o.net.slice(n); r.crash = o.crash.slice(c).filter(c => !/pageerror/.test(c)); r.took = +((Date.now() - t) / 1000).toFixed(1); return r; };
    for (const j of lane) { try { rows.push([j, await check(j, run)]); } catch (e) { await shut(); rows.push([j, { name: j.name, bad: [{ id: '最後まで動かない', detail: String(e && e.message || e).slice(0, 300) }] }]); } } if (opt.host) opt.host.o = o; else await shut(); return rows; });
  const all = new Map(done.flatMap(d => { if (d.failed) throw new Error(d.failed); return d; })); return jobs.map(j => all.get(j));
  async function check(j, run) {
    const r = await run(j); if (r.dead) return { name: j.name, bad: [{ id: '起動しない', detail: '制限時間内に準備が終わらない' }] };
    const bad = []; if (j.kind === 'answer') { const idle = await run(j, { idle: { at: r.at, frames: r.frames } }); r.answer = {}; things.forEach((t, i) => { const A = r.rows[i], B = (idle.rows || [])[i] || [], got = A.filter(q => q.n).length, more = A.reduce((s, q) => s + q.n, 0) - B.reduce((s, q) => s + q.n, 0), name = t.name || t.id, lv = r.out[i].level; if (A.length < 5) bad.push({ id: '触るはずの物が見つからない', detail: `${name}: 5回のうち ${5 - A.length} 回` }); if (A.length && (got < A.length * .8 || more < A.length * .8)) bad.push({ id: '触ったのに音の返事が無い', detail: `${name}: ${A.length} 回触って、${L.delay} 秒以内に音が始まったのは ${got} 回（触らない回との差は、音源 ${more} 個）` }); else if (lv && lv.loudest < L.quiet) bad.push({ id: '音が小さすぎて聞こえない', detail: `${name}: いちばん大きい所で ${lv.loudest} dB` }); r.answer[name] = { 触った: A.length, 返事: got, 増えた音源: more, おくれ: A.map(q => q.first), 大きさ: lv && lv.loudest }; }); r.levels = r.out.map(q => q.level).filter(Boolean); } else bad.push(...judge[j.kind](r, L, j.cut));
    bad.push(...common(r, L)); for (const e of r.errors || []) bad.push({ id: `${e.kind}（${e.phase}の段階）`, detail: e.msg.split('\n').slice(0, 3).join(' | ') + (e.n > 1 ? `（${e.n}回）` : '') }); for (const d of [...(r.net || []), ...(r.crash || [])]) bad.push({ id: '通信・停止', detail: d });
    const { errors, net, crash, at, rows, out, frames, dead, ...info } = r; return { name: j.name, bad, info };
  }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const a = argv(); let code = 2; try {
    const game = await loadGame(a.game || 'm09'), sf = join(game.dir, 'smoke.mjs'), S = existsSync(sf) ? await import(pathToFileURL(sf)) : {}, open = {}; if (a.mutant) { const M = (await import(pathToFileURL(resolve(a.mutants || join(game.dir, 'sound-mutants.mjs'))))).default, m = M.find(m => m.id === a.mutant); if (!m) throw new Error('知らない版: ' + a.mutant); open.mutate = m.mutate; }
    const t = Date.now(), R = await sound(game, S, { par: a.par ? +a.par : 1, scenes: a.scene && String(a.scene).split(','), open }), n = R.reduce((s, r) => s + r.bad.length, 0), out = resolve(ROOT, a.out || `results/sound-${game.id}${a.mutant ? '-' + a.mutant : ''}.json`); mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, JSON.stringify({ game: game.id, mutant: a.mutant || null, at: new Date().toISOString(), took: Math.round((Date.now() - t) / 100) / 10, pass: !n, sound: R }, null, 1));
    console.log(`${n ? '破綻あり' : '合格'}：${game.title}${a.mutant ? '（わざと壊した版: ' + a.mutant + '）' : ''}  ${((Date.now() - t) / 1000).toFixed(0)}秒`); for (const r of R) { console.log(`${r.bad.length ? '×' : '○'} ${r.name}`); for (const b of r.bad) console.log(`    ${b.id} … ${b.detail}`); } console.log('記録: ' + out); code = n ? 1 : 0;
  } catch (e) { console.error('道具の問題:', e); } await closeBrowser(); process.exit(code);
}
