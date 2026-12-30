'use strict';
// 演奏：譜面を少し先まで予約して鳴らす。動物1匹＝1つの楽器＝1本の通り道（bus）。
globalThis.Music = (() => {
  const { INST, SFX, SR, HEAD, HOLD } = Tone, LOOK = .32, MAX = 64, TAPMAX = 26, { min, max, ceil } = Math;
  //            音量   左右  残響
  const DESK = { mari: [.9, 0, .22], bass: [.95, 0, .06], drum: [.72, 0, .08], harp: [.62, 0, .34], acc: [.6, 0, .2], shake: [.95, 0, .1], oca: [.62, 0, .38], vln: [.72, 0, .34], glock: [.5, 0, .42] };
  let ctx = null, desk = null, bank = {}, todo = Tone.tasks.slice(), started = false, onUnlock = null;
  const stats = { peak: 0, voices: 0, tickMs: 0, tickMax: 0, ticks: 0, composeMs: 0, composes: 0, bakeMs: 0, stolen: 0, late: 0, starts: 0, held: 0, revived: 0 };

  // ---- 波形の用意。画面を止めないよう、数ミリ秒ずつ進める ----
  function bake(id) { const i = todo.findIndex(t => t.id === id); if (i < 0) return; const t0 = performance.now(), w = todo.splice(i, 1)[0].make(); bank[id] = { data: w }; if (ctx) bufferOf(ctx, id); stats.bakeMs += performance.now() - t0; if (id === 'air') air(); }
  function bakeSlice(ms) { const end = performance.now() + ms; while (todo.length && performance.now() < end) bake(todo[0].id); if (todo.length < 9) roomOf(48000, todo.length < 5 ? 1 : 0); return todo.length; }
  // 部屋のひびきは作るのに時間がかかるので、iPad の標準（48kHz）の分は先に作っておく
  const rooms = {}, roomOf = (R, k) => rooms[R + '/' + k] ||= Tone.room(k, R);
  function toBuffer(c, w) { const b = c.createBuffer(1, w.length, SR); b.copyToChannel(w, 0); return b; }
  const bufferOf = (c, id) => { if (!bank[id]) bake(id); const b = bank[id]; if (!b.buffer) { b.buffer = toBuffer(c, b.data); b.data = null; } return b.buffer; };

  // ---- 音の通り道。実時間でも録音用（OfflineAudioContext）でも同じものを組む ----
  function build(c, soon) {
    const out = c.createWaveShaper(), curve = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 2, a = Math.abs(x); curve[i] = Math.sign(x) * (a < .6 ? a : .6 + .36 * Math.tanh((a - .6) / .36)); } out.curve = curve; // −4dB を超えた所だけ丸める
    const pre = c.createGain(), sum = c.createGain(), rev = c.createConvolver(), ret = c.createGain(), fill = () => { const R = c.sampleRate, ir = c.createBuffer(2, 1.5 * R | 0, R); ir.copyToChannel(roomOf(R, 0), 0); ir.copyToChannel(roomOf(R, 1), 1); rev.buffer = ir; };
    rev.normalize = false; soon ? setTimeout(fill, 250) : fill(); /* 最初のタップの返事を遅らせないよう、ひびきは少しあとから付ける */ pre.gain.value = .5; ret.gain.value = .55;
    sum.connect(pre).connect(out).connect(c.destination); rev.connect(ret).connect(sum);
    const bus = {}; for (const k of [...Object.keys(DESK), 'fx', 'air']) { const [g, p, s] = DESK[k] || [k === 'air' ? .5 : .8, 0, k === 'air' ? 0 : .2], gate = c.createGain(), lv = c.createGain(), pan = c.createStereoPanner(), send = c.createGain(); lv.gain.value = g; pan.pan.value = p; send.gain.value = s; gate.connect(lv).connect(pan).connect(sum); lv.connect(send).connect(rev); bus[k] = { gate, lv, pan }; }
    return { c, sum, bus, live: [], tapped: 0, max: MAX, tapMax: TAPMAX };
  }
  // 1つの音を鳴らす。のびる楽器は長さぶんだけ回して、離したら短く消す。消えかけの音も入れて多すぎる時（同じ瞬間に何十回もさわった時）は、さわった音をことわって null を返す
  function voice(d, id, kind, when, rate, vel, dur, busName, tap) {
    let n = 0, all = 0; for (const o of d.live) if (o.when <= when && o.end > when) { all++; if (!o.cut) n++; } if (tap && all >= d.max + 16) { stats.stolen++; return null; } if (tap && d.tapped >= d.tapMax) { cut(d, when, true); n--; } if (n >= d.max) cut(d, when);
    const c = d.c, s = c.createBufferSource(), g = c.createGain(), I = INST[kind], v = { s, g, p: busName, when, end: 0, off: 0, rel: 0, tap, vel }; s.buffer = bufferOf(c, id); s.playbackRate.value = rate; g.gain.value = vel;
    s.connect(g).connect(d.bus[busName].gate); s.start(when);
    if (I && I.hold) { s.loop = true; s.loopStart = HEAD; s.loopEnd = HEAD + HOLD; v.rel = I.rel; release(v, when + max(.08, dur)); } else s.stop(v.end = when + s.buffer.duration / rate);
    d.live.push(v); if (tap) d.tapped++; stats.starts++; return v;
  }
  // のびる音を off の時刻に離す（もう決めてあっても、決め直せる）
  function release(v, off) { v.off = off; v.end = off + v.rel * 4; const p = v.g.gain; p.cancelScheduledValues(off); p.setValueAtTime(v.vel, off); p.setTargetAtTime(0, off, v.rel * .6); v.s.stop(v.end); }
  // 15ミリ秒で、なだらかに消す。まだ鳴り出していない音は、鳴らさない
  function fade(v, at) { const p = v.g.gain; v.cut = true; p.cancelScheduledValues(at); if (v.when >= at) { p.setValueAtTime(0, at); v.s.stop(at); v.end = at; } else { p.setTargetAtTime(0, at, .015); v.end = min(v.end, at + .1); v.s.stop(v.end); } }
  // 上限をこえる時は、その時刻に鳴っている音のうち、いちばん早く終わる（＝もう小さい）音を消す。さわった音が先の分ばかりなら、いちばん先の音をやめる
  function cut(d, when, tap) { let k = null, last = null; for (const v of d.live) if (!v.cut && (!tap || v.tap)) { if (v.when <= when && (!k || v.end < k.end)) k = v; if (!last || v.when > last.when) last = v; } if (!(k = k || last)) return; if (k.tap) d.tapped--; fade(k, max(when, d.c.currentTime + .008)); stats.stolen++; }
  function count(d, now) { let n = 0, t = 0, j = 0; for (const v of d.live) if (v.end > now - .05) { d.live[j++] = v; if (!v.cut && v.end > now) { if (v.when <= now) n++; if (v.tap) t++; } } else v.g.disconnect(); d.live.length = j; d.tapped = t; stats.voices = n; if (n > stats.peak) stats.peak = n; return n; }
  function note(d, part, m, when, dur, vel, tap) {
    const I = INST[part];
    if (I.fixed) return voice(d, part + m, part, when, tap ? 1 : 1 + (when * 977 % 1 - .5) * .05, vel, dur, part, tap);
    const b = Tone.nearest(part, m); return voice(d, part + b, part, when, 2 ** ((m - b) / 12), vel, dur, part, tap);
  }

  // ---- 進行 ----
  // 時刻は「周の頭 t0 からの16分音符の数」で持つ。edge＝予約が済んだ所まで、more＝譜面の外の音（駆け上がり・終わりのことば）、tail＝終わりのことばに着く所
  let song = null, playing = null, cur = null, idx = 0, t0 = 0, spt = .14, passNo = 0, here = new Set(['mari']), jump = null, tail = null, more = [], opts = {}, seen = [], solo = 0, soloAt = 0, onPass = null, edge = 0, look = LOOK, lastTick = 0, dirty = false, fresh = false, want = false, beats = 0;
  const compose = () => { const a = performance.now(), p = playing.pass(passNo, { here, ...opts }); stats.composeMs += performance.now() - a; stats.composes++; dirty = false; return p; };
  const tempo = () => { spt = 60 / (playing.bpm * (opts.speed || 1)) / 4; };
  const tickAt = t => (t - t0) / spt, stopAt = () => tail ? tail.at : jump ? jump.at : 256, ahead = () => tickAt(max(edge, ctx.currentTime + LOOK));
  function load(seed, level = 2) { song = Compose.song(seed, level); fresh = true; }
  // もう鳴っている曲に start() を重ねても、何も起きない。終わったあとや、load() で曲を替えたあとは、残りを消して頭から
  function start() { want = !ctx; if (!ctx || !song || (started && !tail && !fresh)) return; if (playing) hush(); if (fresh) passNo = 0; playing = song; fresh = false; opts = {}; jump = tail = null; more = []; beats = 0; look = LOOK; tempo(); cur = compose(); idx = 0; edge = lastTick = ctx.currentTime; t0 = edge + .12; started = true; tick(); }
  function hush() { const at = ctx.currentTime + .008; for (const v of desk.live) if (!v.tap && !v.cut && (v.off > at || v.when > at)) fade(v, at); seen = seen.filter(e => e.solo); }
  // 動物が増えた・減った：いまの周を同じ種で書き直し、続きから鳴らす（主旋律は変わらない）。続けて呼ばれても、書き直しは次の tick() で1回だけ
  function join(part, on = true) { if (here.has(part) === !!on) return; on ? here.add(part) : here.delete(part); balance(); dirty = started && !tail; }
  function rewrite() { cur = compose(); idx = cur.ev.findIndex(e => t0 + e.t * spt > edge); if (idx < 0) idx = cur.ev.length; }
  function balance() { if (desk) desk.sum.gain.setTargetAtTime(1.3 * max(1, here.size) ** -.12, ctx.currentTime, .4); }
  // のびている音を、次の周の頭で離す（次の周は調がちがうので、重なるとにごる）
  function clip(at) { const T = t0 + at * spt; for (const v of desk.live) if (v.rel && !v.tap && !v.cut && v.when < T && v.off > T) release(v, T); }
  // 場面が進んだ：次の4小節の切れ目で、次の周（＝新しい変奏）の頭へ飛ぶ。待っている間にもう一度呼ばれたら、行き先はそのまま、頼みごとだけ足す
  function next(o = {}) {
    if (!started || tail) return 0; if (jump) { Object.assign(jump.o, o); return t0 + jump.at * spt; }
    const now = ahead(), at = min(256, ceil((now + 12) / 64) * 64), up = here.has('harp') ? 'harp' : here.has('mari') ? 'mari' : null; jump = { at, o: { ...o } }; clip(at);
    if (up && at - now > 14) for (let i = 0; i < 8; i++) more.push({ t: at - 8 + i, p: up, m: cur.tonic + Compose.semi(i - 2), n: up === 'harp' ? 3 : 1.5, v: up === 'harp' ? .4 : .3, quiet: true }); return t0 + at * spt;
  }
  // 終わりのことば：次の小節の頭で主和音に着く。そこまでは、いまの周を鳴らし続ける
  function finish() { if (!started) return 0; if (!tail) { const at = min(256, ceil((ahead() + 1) / 16) * 16); jump = null; dirty = false; tail = { at }; clip(at); more = Compose.closing(cur.tonic, here).map(e => ({ ...e, t: at + e.t * 1.15 })).sort((a, b) => a.t - b.t); } return t0 + tail.at * spt; }
  const stop = () => { started = want = false; jump = tail = null; more = []; };
  function play(e, when, end) { const n = min(e.n * .96, end - e.t) * spt; note(desk, e.p, e.m, when, n, e.v); if (e.quiet) return; if (seen.length > 600) seen.splice(0, 300); seen.push({ p: e.p, t: when, m: e.m, v: e.v, lead: e.lead, n: e.n * spt }); }
  function tick() {
    if (!ctx) return; watch(); if (held.length && ctx.state === 'running') ran(); const a = performance.now(), now = ctx.currentTime; if (!started) { count(desk, now); return; }
    const gap = now - lastTick; lastTick = now; look = gap > look * .7 ? min(1.2, gap * 1.6) : look + (LOOK - look) * .002; // 描画が重い間は、先まで予約しておく
    const far = now + look, wait = min(more.length ? more[0].t : 1e9, idx < cur.ev.length && cur.ev[idx].t < stopAt() - .4 ? cur.ev[idx].t : tail ? 1e9 : stopAt()), lost = tickAt(now) > wait ? now - (t0 + wait * spt) : 0;
    if (lost > .02) { t0 += lost + .04; edge = now + .039; stats.late++; } // 予約が間に合わなかったら、まとめて鳴らさずに、曲の時刻をずらして続きから
    for (let guard = 0; guard < 4000; guard++) {
      if (dirty) rewrite();
      const end = stopAt() /* その拍より、ゆらぎで少し早く出る頭の音（−0.08）は、次の周のほうに任せる */, x = more[0], e = idx < cur.ev.length && cur.ev[idx].t < end - .4 ? cur.ev[idx] : null, t = min(x ? x.t : 1e9, e ? e.t : tail ? 1e9 : end), when = t0 + t * spt; if (when > far) break;
      if (e && e.t === t) { idx++; play(e, max(when, now), end); } else if (x && x.t === t && t !== end || tail) { more.shift(); play(x, max(when, now), tail ? 1e9 : end); }
      else { passNo++; if (jump) opts = jump.o; jump = null; more = []; beats += end / 4; tempo(); cur = compose(); idx = 0; t0 = when; edge = when - 1e-6; onPass && onPass(passNo, cur, when); }
    }
    edge = far; count(desk, now); const ms = performance.now() - a; stats.tickMs += ms; stats.ticks++; if (ms > stats.tickMax) stats.tickMax = ms;
  }

  // ---- さわった時の音 ----
  const clock = () => ctx ? ctx.currentTime : 0;
  const tonicNow = () => cur ? cur.tonic : 72;
  function chordNow(when = clock()) { if (!cur) return 0; return cur.chords[Math.max(0, Math.min(15, tickAt(when) / 16 | 0))]; }
  const REG = { mari: 0, glock: 12, harp: 0, bass: -24, oca: 0, vln: -12, acc: -12 };
  // 主題の i 番目の音を、その動物の楽器で鳴らす。続けてさわると、主題がうたになる
  function sing(part, i, when = 0, vel = .95) {
    if (!ready()) return later(t => sing(part, i, t, vel), when); const T = cur ? cur.theme : [{ d: 0 }], c = chordNow(when), round = i / T.length | 0, d = Math.min(9, T[i % T.length].d + round), tn = tonicNow(), at = max(when, ctx.currentTime);
    let m = tn + Compose.semi(d) + (REG[part] || 0); const push = (m, t, v, n = .5) => note(desk, part, m, t, n, v, true);
    if (part === 'drum') { push(i % 2, at, 1); if (i % 4 === 3) push(1, at + spt, .7); } else if (part === 'shake') { push(0, at, 1); push(0, at + spt, .7); }
    else if (part === 'acc') { for (const s of Compose.CHORD[c]) push(55 + Compose.mod(tn + s - 55, 12) + (i % 2 ? 12 * (s === 0) : 0), at, .8, .34); }
    else if (part === 'harp') [0, 2, 4].forEach((k, j) => push(tn + Compose.semi(d + k), at + j * .045, vel - j * .12)); else if (part === 'bass') { while (m > 57) m -= 12; while (m < 40) m += 12; push(m, at, 1); }
    else push(m, at, vel, part === 'glock' ? 1 : .46);
    seen.push({ p: part, t: at, m, v: 1, solo: 1, n: .4 });
  }
  const tapIndex = () => { const n = clock(); if (n - soloAt > 2.4) solo = 0; soloAt = n; return solo++; };
  // 連鎖の時刻：1つ目はすぐ、2つ目からは拍に合わせ、主題の刻みで進む
  function steps(n) { const now = clock(), T = cur ? cur.theme : [], out = [now]; let k = Math.ceil((tickAt(now) + 1.2) / 2) * 2; for (let i = 1; i < n; i++) { out.push(started && !tail ? t0 + k * spt : now + i * .25); k += T.length ? Math.max(2, Math.min(4, T[(i - 1) % T.length].n)) : 2; } return out; }
  function fx(id, vel = 1, rate = 1, when = 0, pan = 0) { if (!ready()) return later(t => fx(id, vel, rate, t, pan), when); voice(desk, id, null, max(ctx.currentTime, when), rate, vel, 0, 'fx', true); }
  function chime(d, vel = .4, when = 0) { if (!ready()) return later(t => chime(d, vel, t), when); note(desk, 'glock', tonicNow() + 12 + Compose.semi(d), max(when, ctx.currentTime), .5, vel, true); }
  const mute = (part, on) => { if (desk && desk.bus[part]) desk.bus[part].gate.gain.setTargetAtTime(on ? .05 : 1, ctx.currentTime, .05); };
  const pan = (part, x) => { if (desk && desk.bus[part]) desk.bus[part].pan.pan.setTargetAtTime(x, ctx.currentTime, .1); };

  // ---- 音の始まりと、中断からの復帰 ----
  // iOS は、指を離した時だけ音を許す。unlock() は、触れた時・離した時のどちらから何度呼んでもよい
  let asleep = false, ok = false, airing = false, held = [], heldAt = 0, seenAt = 0, seenCt = -1, dead = 0;
  const ready = () => ctx && ctx.state === 'running' && !asleep;
  function open() { const A = globalThis.AudioContext || globalThis.webkitAudioContext; try { ctx = new A({ latencyHint: 'interactive' }); } catch { return false; } desk = build(ctx, true); ctx.onstatechange = turned; air(); balance(); return true; }
  function air() { if (airing || !desk || !bank.air) return; airing = true; const s = ctx.createBufferSource(); s.buffer = bufferOf(ctx, 'air'); s.loop = true; s.connect(desk.bus.air.gate); s.start(); }
  function unlock() { asleep = false; if (!ctx && !open()) return; if (ctx.state === 'running') { if (!watch()) ran(); } else resume(); }
  function resume() { try { ctx.resume().then(ran, () => { }); } catch { } }
  // 音が出るようになった：はじめの1回だけ onUnlock を呼び、待たせていた返事の音を鳴らす
  function ran() { if (!ready()) return; ok = true; const f = onUnlock, h = held; onUnlock = null; held = []; try { f && f(); if (want) start(); } finally { const now = ctx.currentTime; for (const x of h) x.f(now + x.d); } }
  function turned() { if (ctx.state === 'running') asleep ? ctx.suspend() : ran(); else if (ok && !asleep && ctx.state === 'suspended') resume(); } // 電話などが終わったら自分で戻る。断られたら、次のタップで戻る
  // 音が止まっている間にさわった分は、ためない。いちばん新しいひと触り（0.4秒以内。すぐ鳴る音は2つまで）だけを覚えておく
  function later(f, when) { const p = performance.now(), d = max(0, when - clock()); if (p - heldAt > 400) held = []; heldAt = p; if (d < .05) { const near = held.filter(x => x.d < .05); if (near.length > 1) held.splice(held.indexOf(near[0]), 1); } else if (held.length > 12) return; held.push({ d, f }); stats.held++; }
  // 「動いている」と言いながら時計が止まることがある（iOS で裏から戻った時）。1秒止まっていたら、いちど止めて動かし直す
  function watch() { const c = ctx.currentTime, p = performance.now(); if (c !== seenCt || ctx.state !== 'running') { seenCt = c; seenAt = p; dead = 0; return false; } if (p - seenAt < 1000 || ++dead < 3) return false; seenAt = p + 1000; dead = 0; stats.revived++; ctx.suspend().then(resume, resume); return true; }
  const sleep = () => { asleep = true; held = []; if (ctx && ctx.state === 'running') ctx.suspend().catch(() => { }); }, wake = () => { asleep = false; if (ctx && ok) resume(); };
  // 鳴った音を、画面が同じ時刻に受け取るための列
  function heard(f) { const now = clock() - (ctx && ctx.outputLatency || 0); let j = 0; for (const e of seen) if (e.t <= now) { if (now - e.t < .25) f(e); } else seen[j++] = e; seen.length = j; }
  const beat = () => { if (!started) return clock() * 1.6; const k = tickAt(clock()); return max(0, beats + (tail && k > tail.at ? tail.at / 4 + (k - tail.at) * spt * 1.6 : k / 4)); }; // 周をまたいでも、止まらず増えていく

  // 録音用：同じ通り道で、譜面を一気に鳴らして波形を返す（測定に使う）
  async function offline({ seed = 1, level = 2, passes = [0], parts = Compose.PARTS, seconds = 0, taps = [], opt = {}, rate = 44100, cap = MAX }) {
    const S = Compose.song(seed, level), H = new Set(parts), sp = 60 / S.bpm / 4, total = seconds || passes.length * 256 * sp + 1.5, c = new OfflineAudioContext(2, total * rate | 0, rate), d = build(c); d.max = cap; d.tapMax = cap === MAX ? TAPMAX : cap; d.sum.gain.value = 1.3 * H.size ** -.12; for (const id of Tone.tasks) bufferOf(c, id.id);
    const ev = []; let base = .05; for (const n of passes) { for (const e of S.pass(n, { here: H, ...opt }).ev) ev.push([base + e.t * sp, e]); base += 256 * sp; }
    for (const [t, p, m, v] of taps) ev.push([t, { p, m, v, n: 3, tap: 1 }]); ev.sort((x, y) => x[0] - y[0]);
    // 本番と同じように、少し先の音だけを0.25秒ごとに予約する（先に全部予約すると、待っている音の分まで重く測れてしまう）
    const mark = [], STEP = .25; let i = 0, js = 0, peak = 0; stats.stolen = 0;
    const feed = now => { const a = performance.now(); for (; i < ev.length && ev[i][0] < now + STEP + .05; i++) { const [t, e] = ev[i]; if (t >= total) continue; const v = note(d, e.p, e.m, Math.max(t, now), e.n * sp * .96, e.v, e.tap); if (v) mark.push(v); } peak = Math.max(peak, count(d, now)); js += performance.now() - a; };
    feed(0); for (let t = STEP; t < total; t += STEP) c.suspend(t).then(() => { feed(c.currentTime); c.resume(); });
    const a = performance.now(), b = await c.startRendering(), ms = performance.now() - a; return { ms: ms - js, js, total, mark: mark.map(v => [v.when, v.end, v.p]), stolen: stats.stolen, channels: [b.getChannelData(0), b.getChannelData(1)], rate };
  }
  return { load, start, stop, join, next, finish, tick, sing, tapIndex, steps, fx, chime, mute, pan, unlock, sleep, wake, heard, beat, clock, bake, bakeSlice, offline, stats, chordNow, set onUnlock(f) { onUnlock = f; }, set onPass(f) { onPass = f; }, get ctx() { return ctx; }, get song() { return song; }, get cur() { return cur; }, get passNo() { return fresh ? 0 : passNo; }, get started() { return started; }, get closing() { return tail ? t0 + tail.at * spt : 0; }, get look() { return look; }, get here() { return here; }, get todo() { return todo.length; }, get spt() { return spt; }, get desk() { return desk; }, build, bufferOf, MAX, TAPMAX, LOOK };
})();
