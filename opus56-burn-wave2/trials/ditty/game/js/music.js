'use strict';
// 演奏：譜面を少し先まで予約して鳴らす。動物1匹＝1つの楽器＝1本の通り道（bus）。
globalThis.Music = (() => {
  const { INST, SFX, SR, HEAD, HOLD } = Tone, LOOK = .32, MAX = 64, TAPMAX = 26;
  //            音量   左右  残響
  const DESK = { mari: [.9, 0, .22], bass: [.95, 0, .06], drum: [.72, 0, .08], harp: [.62, 0, .34], acc: [.6, 0, .2], shake: [.95, 0, .1], oca: [.62, 0, .38], vln: [.72, 0, .34], glock: [.5, 0, .42] };
  let ctx = null, desk = null, bank = {}, todo = Tone.tasks.slice(), started = false, onUnlock = null;
  const stats = { peak: 0, voices: 0, tickMs: 0, tickMax: 0, ticks: 0, composeMs: 0, composes: 0, bakeMs: 0, stolen: 0, late: 0, starts: 0 };

  // ---- 波形の用意。画面を止めないよう、数ミリ秒ずつ進める ----
  function bake(id) { const i = todo.findIndex(t => t.id === id); if (i < 0) return; const t0 = performance.now(), w = todo.splice(i, 1)[0].make(); const b = bank[id] = { data: w }; if (ctx) b.buffer = toBuffer(ctx, w); stats.bakeMs += performance.now() - t0; }
  function bakeSlice(ms) { const end = performance.now() + ms; while (todo.length && performance.now() < end) bake(todo[0].id); return todo.length; }
  function toBuffer(c, w) { const b = c.createBuffer(1, w.length, SR); b.copyToChannel(w, 0); return b; }
  const bufferOf = (c, id) => { if (!bank[id]) bake(id); const b = bank[id]; return b.buffer || (b.buffer = toBuffer(c, b.data)); };

  // ---- 音の通り道。実時間でも録音用（OfflineAudioContext）でも同じものを組む ----
  function build(c) {
    const out = c.createWaveShaper(), curve = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 2, a = Math.abs(x); curve[i] = Math.sign(x) * (a < .6 ? a : .6 + .36 * Math.tanh((a - .6) / .36)); } out.curve = curve; // −4dB を超えた所だけ丸める
    const pre = c.createGain(), sum = c.createGain(), rev = c.createConvolver(), ret = c.createGain(), R = c.sampleRate, ir = c.createBuffer(2, 1.5 * R | 0, R);
    [0, 1].forEach(k => ir.copyToChannel(Tone.room(k, R), k)); rev.normalize = false; rev.buffer = ir; pre.gain.value = .5; ret.gain.value = .55;
    sum.connect(pre).connect(out).connect(c.destination); rev.connect(ret).connect(sum);
    const bus = {}; for (const k of [...Object.keys(DESK), 'fx', 'air']) { const [g, p, s] = DESK[k] || [k === 'air' ? .5 : .8, 0, k === 'air' ? 0 : .2], gate = c.createGain(), lv = c.createGain(), pan = c.createStereoPanner(), send = c.createGain(); lv.gain.value = g; pan.pan.value = p; send.gain.value = s; gate.connect(lv).connect(pan).connect(sum); lv.connect(send).connect(rev); bus[k] = { gate, lv, pan }; }
    return { c, sum, bus, live: [], tapped: 0 };
  }
  // 1つの音を鳴らす。のびる楽器は長さぶんだけ回して、離したら短く消す
  function voice(d, id, kind, when, rate, vel, dur, busName, tap) {
    const c = d.c, s = c.createBufferSource(), g = c.createGain(), I = INST[kind]; s.buffer = bufferOf(c, id); s.playbackRate.value = rate; let end = when + s.buffer.duration / rate; g.gain.value = vel;
    if (I && I.hold) { s.loop = true; s.loopStart = HEAD; s.loopEnd = HEAD + HOLD; const off = when + Math.max(.08, dur); end = off + I.rel * 3; g.gain.setValueAtTime(vel, off); g.gain.setTargetAtTime(0, off, I.rel * .6); }
    s.connect(g).connect(d.bus[busName].gate); s.start(when); s.stop(end);
    const v = { s, g, when, end, tap, vel }; d.live.push(v); stats.starts++;
    return v;
  }
  function count(d, now) { let n = 0, t = 0, j = 0; for (const v of d.live) { if (v.end > now) { d.live[j++] = v; if (v.when <= now) n++; if (v.tap) t++; } } d.live.length = j; d.tapped = t; stats.voices = n; if (n > stats.peak) stats.peak = n; return n; }
  function steal(d, now, tap) { let k = -1; d.live.forEach((v, i) => { if ((!tap || v.tap) && v.when <= now && (k < 0 || v.end < d.live[k].end)) k = i; }); if (k < 0) return; const v = d.live.splice(k, 1)[0]; v.g.gain.cancelScheduledValues(now); v.g.gain.setTargetAtTime(0, now, .015); try { v.s.stop(now + .09); } catch { } stats.stolen++; }
  function note(d, part, m, when, dur, vel, tap) {
    const now = d.c.currentTime, I = INST[part]; if (tap && d.tapped >= TAPMAX) steal(d, now, true); if (d.live.length >= MAX * 2) steal(d, now);
    if (I.fixed) return voice(d, part + m, part, when, tap ? 1 : 1 + (when * 977 % 1 - .5) * .05, vel, dur, part, tap);
    const b = Tone.nearest(part, m); return voice(d, part + b, part, when, 2 ** ((m - b) / 12), vel, dur, part, tap);
  }

  // ---- 進行 ----
  let song = null, cur = null, idx = 0, t0 = 0, spt = .14, passNo = 0, here = new Set(['mari']), jump = null, opts = {}, seen = [], solo = 0, soloAt = 0, closing = 0, onPass = null;
  const compose = () => { const a = performance.now(), p = song.pass(passNo, { here, ...opts }); stats.composeMs += performance.now() - a; stats.composes++; return p; };
  const tempo = () => { spt = 60 / (song.bpm * (opts.speed || 1)) / 4; };
  const tickAt = t => (t - t0) / spt;
  function load(seed, level = 2) { song = Compose.song(seed, level); passNo = 0; }
  function start() { if (!ctx || !song) return; opts = {}; tempo(); cur = compose(); idx = 0; t0 = ctx.currentTime + .12; started = true; jump = null; closing = 0; tick(); }
  // 動物が増えた・減った：いまの周を同じ種で書き直し、続きから鳴らす（主旋律は変わらない）
  function join(part, on = true) { on ? here.add(part) : here.delete(part); balance(); if (!started || closing) return; const at = idx < cur.ev.length ? cur.ev[idx].t : 256; cur = compose(); idx = cur.ev.findIndex(e => e.t >= at - 1e-6); if (idx < 0) idx = cur.ev.length; }
  function balance() { if (!desk) return; const n = here.size; desk.sum.gain.setTargetAtTime(1.3 * n ** -.12, ctx.currentTime, .4); }
  // 場面が進んだ：次の4小節の切れ目で、次の周（＝新しい変奏）の頭へ飛ぶ
  function next(o = {}) { if (!started) return 0; const now = tickAt(ctx.currentTime + LOOK), at = Math.min(256, Math.ceil((now + 12) / 64) * 64); jump = { at, o }; if (at - now > 14) for (let i = 0; i < 8; i++) { const m = cur.tonic + Compose.semi(i - 2); if (here.has('harp')) note(desk, 'harp', m, t0 + (at - 8 + i) * spt, .4, .4); else if (here.has('mari')) note(desk, 'mari', m, t0 + (at - 8 + i) * spt, .2, .3); } return t0 + at * spt; }
  // 終わりのことば：次の小節の頭で主和音に着く
  function finish() { if (!started) return 0; const at = Math.ceil((tickAt(ctx.currentTime + LOOK) + 1) / 16) * 16, T = t0 + at * spt; closing = T; jump = null; for (const e of Compose.closing(cur.tonic, here)) play(e, T + e.t * spt * 1.15); return T; }
  const stop = () => { started = false; };
  function play(e, when) { note(desk, e.p, e.m, when, e.n * spt * .96, e.v); seen.push({ p: e.p, t: when, m: e.m, v: e.v, lead: e.lead, n: e.n * spt }); }
  function tick() {
    if (!ctx || !started) return; const a = performance.now(), now = ctx.currentTime, far = now + LOOK;
    if (closing) { count(desk, now); return; }
    if (now - t0 > (jump ? jump.at : 256) * spt + .3 || (idx < cur.ev.length && now - (t0 + cur.ev[idx].t * spt) > .3)) { const lost = now - (t0 + (idx < cur.ev.length ? cur.ev[idx].t : 256) * spt); t0 += lost + .05; stats.late++; } // 大きく遅れたら、まとめて鳴らさずに時刻をずらして続ける
    for (let guard = 0; guard < 4000; guard++) {
      const end = jump ? jump.at : 256, e = cur.ev[idx];
      if (e && e.t < end) { const when = t0 + e.t * spt; if (when > far) break; play(e, Math.max(when, now)); idx++; }
      else { const T = t0 + end * spt; if (T > far) break; passNo++; if (jump) opts = jump.o; jump = null; tempo(); cur = compose(); idx = 0; t0 = T; onPass && onPass(passNo, cur, T); }
    }
    count(desk, now); const ms = performance.now() - a; stats.tickMs += ms; stats.ticks++; if (ms > stats.tickMax) stats.tickMax = ms;
  }

  // ---- さわった時の音 ----
  const clock = () => ctx ? ctx.currentTime : 0;
  const tonicNow = () => cur ? cur.tonic : 72;
  function chordNow(when = clock()) { if (!cur) return 0; return cur.chords[Math.max(0, Math.min(15, tickAt(when) / 16 | 0))]; }
  const REG = { mari: 0, glock: 12, harp: 0, bass: -24, oca: 0, vln: -12, acc: -12 };
  // 主題の i 番目の音を、その動物の楽器で鳴らす。続けてさわると、主題がうたになる
  function sing(part, i, when, vel = .95) {
    if (!desk) return; const T = cur ? cur.theme : [{ d: 0 }], c = chordNow(when), round = i / T.length | 0, d = Math.min(9, T[i % T.length].d + round), tn = tonicNow(), at = Math.max(when, ctx.currentTime);
    let m = tn + Compose.semi(d) + (REG[part] || 0); const push = (m, t, v, n = .5) => note(desk, part, m, t, n, v, true);
    if (part === 'drum') { push(i % 2, at, 1); if (i % 4 === 3) push(1, at + spt, .7); } else if (part === 'shake') { push(0, at, 1); push(0, at + spt, .7); }
    else if (part === 'acc') { for (const s of Compose.CHORD[c]) push(55 + Compose.mod(tn + s - 55, 12) + (i % 2 ? 12 * (s === 0) : 0), at, .8, .34); }
    else if (part === 'harp') [0, 2, 4].forEach((k, j) => push(tn + Compose.semi(d + k), at + j * .045, vel - j * .12)); else if (part === 'bass') { while (m > 57) m -= 12; while (m < 40) m += 12; push(m, at, 1); }
    else push(m, at, vel, part === 'glock' ? 1 : .46);
    seen.push({ p: part, t: at, m, v: 1, solo: 1, n: .4 });
  }
  const tapIndex = () => { const n = clock(); if (n - soloAt > 2.4) solo = 0; soloAt = n; return solo++; };
  // 連鎖の時刻：1つ目はすぐ、2つ目からは拍に合わせ、主題の刻みで進む
  function steps(n) { const now = clock(), T = cur ? cur.theme : [], out = [now]; let k = Math.ceil((tickAt(now) + 1.2) / 2) * 2; for (let i = 1; i < n; i++) { out.push(started && !closing ? t0 + k * spt : now + i * .25); k += T.length ? Math.max(2, Math.min(4, T[(i - 1) % T.length].n)) : 2; } return out; }
  function fx(id, vel = 1, rate = 1, when = 0, pan = 0) { if (!desk) return; const now = ctx.currentTime; if (desk.tapped >= TAPMAX) steal(desk, now, true); voice(desk, id, null, Math.max(now, when), rate, vel, 0, 'fx', true); }
  function chime(d, vel = .4, when = 0) { if (desk) note(desk, 'glock', tonicNow() + 12 + Compose.semi(d), Math.max(when, ctx.currentTime), .5, vel, true); }
  const mute = (part, on) => { if (desk) desk.bus[part].gate.gain.setTargetAtTime(on ? .05 : 1, ctx.currentTime, .05); };
  const pan = (part, x) => { if (desk) desk.bus[part].pan.pan.setTargetAtTime(x, ctx.currentTime, .1); };

  // ---- 音の始まりと、中断からの復帰 ----
  function unlock() {
    if (!ctx) { const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return; ctx = new A({ latencyHint: 'interactive' }); desk = build(ctx); const s = ctx.createBufferSource(); s.buffer = bufferOf(ctx, 'air'); s.loop = true; s.connect(desk.bus.air.gate); s.start(); balance(); }
    if (ctx.state !== 'running') ctx.resume().then(() => { if (!started && !closing && onUnlock) { const f = onUnlock; onUnlock = null; f(); } }).catch(() => { }); else if (!started && onUnlock) { const f = onUnlock; onUnlock = null; f(); }
  }
  const sleep = () => ctx && ctx.state === 'running' && ctx.suspend(), wake = () => ctx && ctx.state !== 'running' && ctx.resume().catch(() => { });
  // 鳴った音を、画面が同じ時刻に受け取るための列
  function heard(f) { const now = clock() - (ctx && ctx.outputLatency || 0); let j = 0; for (const e of seen) if (e.t <= now) { if (now - e.t < .25) f(e); } else seen[j++] = e; seen.length = j; }
  const beat = () => started && !closing ? Math.max(0, tickAt(clock())) / 4 : clock() * 1.6;

  // 録音用：同じ通り道で、譜面を一気に鳴らして波形を返す（測定に使う）
  async function offline({ seed = 1, level = 2, passes = [0], parts = Compose.PARTS, seconds = 0, taps = [], opt = {}, rate = 44100, cap = 1e9 }) {
    const S = Compose.song(seed, level), H = new Set(parts), sp = 60 / S.bpm / 4, total = seconds || passes.length * 256 * sp + 1.5, c = new OfflineAudioContext(2, total * rate | 0, rate), d = build(c); d.sum.gain.value = 1.3 * H.size ** -.12; for (const id of Tone.tasks) bufferOf(c, id.id);
    const ev = []; let base = .05; for (const n of passes) { for (const e of S.pass(n, { here: H, ...opt }).ev) ev.push([base + e.t * sp, e]); base += 256 * sp; }
    for (const [t, p, m, v] of taps) ev.push([t, { p, m, v, n: 3, tap: 1 }]); ev.sort((x, y) => x[0] - y[0]);
    // 本番と同じように、少し先の音だけを0.25秒ごとに予約する（先に全部予約すると、待っている音の分まで重く測れてしまう）
    const mark = [], STEP = .25; let i = 0, js = 0, peak = 0; stats.stolen = 0;
    const feed = now => { const a = performance.now(); for (; i < ev.length && ev[i][0] < now + STEP + .05; i++) { const [t, e] = ev[i]; if (t >= total) continue; const v = note(d, e.p, e.m, Math.max(t, now), e.n * sp * .96, e.v, e.tap); mark.push([v.when, v.end, e.p]); } peak = Math.max(peak, count(d, now)); js += performance.now() - a; };
    feed(0); for (let t = STEP; t < total; t += STEP) c.suspend(t).then(() => { feed(c.currentTime); c.resume(); });
    const a = performance.now(), b = await c.startRendering(), ms = performance.now() - a; return { ms: ms - js, js, total, mark, stolen: stats.stolen, channels: [b.getChannelData(0), b.getChannelData(1)], rate };
  }
  return { load, start, stop, join, next, finish, tick, sing, tapIndex, steps, fx, chime, mute, pan, unlock, sleep, wake, heard, beat, clock, bake, bakeSlice, offline, stats, chordNow, set onUnlock(f) { onUnlock = f; }, set onPass(f) { onPass = f; }, get ctx() { return ctx; }, get song() { return song; }, get cur() { return cur; }, get passNo() { return passNo; }, get started() { return started; }, get here() { return here; }, get todo() { return todo.length; }, get spt() { return spt; }, get desk() { return desk; }, build, bufferOf, MAX, TAPMAX, LOOK };
})();
