/* 音はすべてその場で合成する（音声ファイルなし）。 */
(function (root) {
'use strict';
let ac = null, out, wet, music, str, noiseB, beat = 0, nextT = 0, layer = 0, night = 0, duckT = 0;
const PENTA = [0,2,4,7,9], hz = (n, b) => (b || 261.63) * Math.pow(2, (PENTA[((n%5)+5)%5] + 12*Math.floor(n/5)) / 12);
const last = {};
const gate = (k, ms) => { const t = performance.now(); if (last[k] && t - last[k] < ms) return false; last[k] = t; return true; };
function start() {
  if (ac) { if (ac.state !== 'running') ac.resume(); return; }
  const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
  try { ac = new AC({ latencyHint: 'interactive' }); } catch (e) { return; }
  if (ac.resume) ac.resume();
  const cp = ac.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 5; cp.attack.value = .003; cp.release.value = .16;
  /* 最後の歯止め：.75 までそのまま、そこから上はなだらかに .97 で止める（重い着地・連鎖・雨が重なっても音が割れない） */
  const ws = ac.createWaveShaper(), lm = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i/512 - 1, a = Math.abs(x); lm[i] = Math.sign(x) * (a < .75 ? a : .75 + .22*Math.tanh((a - .75)/.22)); } ws.curve = lm; cp.connect(ws); ws.connect(ac.destination);
  out = ac.createGain(); out.gain.value = .85; out.connect(cp);
  const L = ac.sampleRate * 1.5 | 0, ir = ac.createBuffer(2, L, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random()*2-1) * Math.pow(1 - i/L, 3.2); }
  const cv = ac.createConvolver(); cv.buffer = ir; wet = ac.createGain(); wet.gain.value = .22; wet.connect(cv); cv.connect(out);
  music = ac.createGain(); music.gain.value = .65; music.connect(out); music.connect(wet);
  noiseB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); { const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random()*2-1; }
  { // のびる音は鳴らしっぱなしで、音量と高さだけ動かす
    const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'triangle'; o2.type = 'sine'; f.type = 'bandpass'; f.Q.value = 3; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(out); o.start(); o2.start(); str = { o, o2, f, g };
    const w = ac.createBufferSource(), wf = ac.createBiquadFilter(), wg = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); w.buffer = noiseB; w.loop = true; wf.type = 'lowpass'; wf.frequency.value = 520; wg.gain.value = .020; l.frequency.value = .11; lg.gain.value = .014; l.connect(lg); lg.connect(wg.gain); w.connect(wf); wf.connect(wg); wg.connect(out); w.start(); l.start(); }
  nextT = ac.currentTime + .3;
}
function tone(o) { // t0,f0,f1,dur,vol,type,atk,pan,wet
  if (!ac || ac.state !== 'running') return; const t = ac.currentTime + (o.at || 0), s = ac.createOscillator(), g = ac.createGain(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(o.f0, t); if (o.f1) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1), t + (o.bend || o.dur));
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(o.vol, t + (o.atk || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + o.dur); s.connect(g); let n = g; if (o.pan !== undefined && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(p); n = p; } n.connect(o.bus || out); if (o.wet) n.connect(wet); s.start(t); s.stop(t + o.dur + .03);
}
function noise(o) { if (!ac || ac.state !== 'running') return; const t = ac.currentTime + (o.at || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseB; f.type = o.type || 'bandpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(o.f0, t); if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(o.vol, t + (o.atk || .003)); g.gain.exponentialRampToValueAtTime(.0001, t + o.dur); s.connect(f); f.connect(g); g.connect(o.bus || out); if (o.wet) g.connect(wet); s.loop = o.dur > .45; s.start(t, Math.random()*.5); s.stop(t + o.dur + .05); }
const mar = (f, vol, at, o) => { tone({ f0:f, dur:.55, vol, at, wet:1, ...o }); tone({ f0:f*3.98, dur:.09, vol:vol*.32, at, ...o }); };
const sz = S => Math.pow(1 / Math.max(.4, S), .85);
const A = {
  start, get ac() { return ac; },
  /* ぷ：押したとき。大きい実ほど低い */
  pu(S, pan) { const k = sz(S) * (.94 + Math.random()*.12); tone({ f0:470*k, f1:175*k, dur:.15, bend:.085, vol:.62, pan }); tone({ f0:940*k, f1:300*k, dur:.07, vol:.20, type:'triangle', pan }); noise({ f0:900*k, f1:380*k, q:1.6, dur:.06, vol:.20 }); },
  /* に：離したとき。沈み・伸びが大きいほど高く長く返る */
  ni(S, amt, pan) { const k = sz(S) * (.95 + Math.random()*.1), a = Math.min(1.4, amt); tone({ f0:190*k, f1:(430+260*a)*k, dur:.13+.10*a, bend:.075, vol:.32+.22*a, pan }); if (a > .35) { tone({ f0:(430+260*a)*k, f1:(330+160*a)*k, dur:.24, at:.075, vol:.20*a, pan }); tone({ f0:(330+160*a)*k, f1:(400+190*a)*k, dur:.26, at:.19, vol:.10*a, pan }); } },
  stretch(level, pull, S) { if (!ac || !str) return; const t = ac.currentTime, k = sz(S || 1), f = (150 + 230*pull) * k; str.o.frequency.setTargetAtTime(f, t, .03); str.o2.frequency.setTargetAtTime(f*2.01, t, .03); str.f.frequency.setTargetAtTime(420 + 900*pull, t, .04); str.g.gain.setTargetAtTime(Math.min(.22, level*1.4), t, level > .01 ? .03 : .07); },
  see() { [0,2,4].forEach((n, i) => mar(hz(n+5), .10, i*.06)); },
  ripe(n) { [0,2,4,5].forEach((k, i) => mar(hz(n+k), .16, i*.075)); noise({ f0:3000, f1:7000, dur:.3, vol:.025, at:.15 }); },
  crack(c) { for (let i = 0; i < 4 + c*4; i++) noise({ f0:1700 + Math.random()*2200, q:5, dur:.022, vol:.16 + .14*c, at:i*(.012 + Math.random()*.014) }); tone({ f0:230, f1:90, dur:.10, vol:.26 }); mar(hz(4 + Math.round(c*3)), .10, .04); },
  charge(d) { duckT = 1; tone({ f0:120, f1:640, dur:d+.05, bend:d, vol:.18, type:'triangle', atk:d*.8 }); noise({ f0:300, f1:4200, q:.8, dur:d+.04, atk:d*.9, vol:.10 }); },
  burst(k, S, n) { const p = hz(k + 1, 196); tone({ f0:190*sz(S), f1:42, dur:.38, vol:.62, bend:.16 }); noise({ f0:2600, f1:320, q:.5, dur:.30, vol:.36, wet:1 }); noise({ f0:6500, type:'highpass', dur:.10, vol:.10 }); for (const m of [1,1.5,2]) mar(p*m, .15, .012*m, { dur:.8 }); if (k === n-1 && n > 2) [0,2,4,5,7,9].forEach((q, i) => mar(hz(q+5), .13, .10 + i*.055)); },
  gum(n, v, pan) { if (!gate('gum', 26)) return; mar(hz(n, 392), .035 + .10*Math.min(1, v), 0, { dur:.28, pan }); },
  eat(n) { if (!gate('eat', 34)) return; tone({ f0:320*(1+n*.05), f1:760*(1+n*.05), dur:.09, vol:.13 }); },
  sprout(i) { tone({ f0:260 + i*24, f1:720 + i*40, dur:.13, bend:.09, vol:.16, wet:1 }); },
  hang(i) { mar(hz(i, 330), .20, 0, { dur:1.0 }); mar(hz(i+2, 330), .08, .07); },
  land(S) { tone({ f0:210*sz(S), f1:80, dur:.13, vol:.24 }); noise({ f0:500, dur:.05, vol:.07 }); },
  /* 重さの音：軽い実は高く短い「ぽて」、重い実は低く長い「どすん」 */
  pluck(S, W) { const k = sz(S); tone({ f0:(300-90*W)*k, f1:(780-240*W)*k, dur:.12, bend:.06, vol:.34 }); noise({ f0:2600, f1:900, q:2, dur:.07, vol:.14 }); },
  thud(S, W, e, pan) { const v = Math.min(1.1, e), k = sz(S); tone({ f0:(430 - 270*W)*k, f1:(210 - 150*W)*k, dur:.13 + .26*W, bend:.07 + .09*W, vol:(.55 + .30*W)*v, pan });
    tone({ f0:(620 - 260*W)*k, f1:(300 - 130*W)*k, dur:.09 + .07*W, bend:.05, vol:(.16 + .34*W)*v, type:'triangle', pan }); // iPad の小さなスピーカーでも重さが届くように、中くらいの高さの「ど」を足す
    noise({ f0:1100 - 600*W, f1:300 - 120*W, q:.6, dur:.09 + .17*W, vol:(.16 + .50*W)*v }); if (W > .55) noise({ type:'lowpass', f0:420, f1:110, q:.5, dur:.42, vol:.55*v*W }); },
  scoop() { noise({ f0:2900, f1:1300, q:.8, dur:.09, vol:.26 }); noise({ f0:900, f1:420, q:1.2, dur:.07, vol:.16 }); },
  sand(d) { if (gate('sand', 60)) noise({ f0:2400 + Math.random()*900, q:.9, dur:.09, vol:.035 + .05*Math.min(1, d*3) }); },
  wave(k) { noise({ type:'lowpass', f0:320, f1:1500 + 900*k, q:.4, dur:2.0, atk:1.0, vol:.30 + .26*k }); noise({ f0:3800, f1:1600, q:.5, dur:2.4, atk:.5, at:1.1, vol:.09 + .08*k }); },
  rain(d) { noise({ f0:5200, f1:4200, q:.35, dur:Math.min(d, 4.6), atk:.8, vol:.075 }); noise({ type:'lowpass', f0:900, f1:700, q:.3, dur:d, atk:.9, vol:.07 }); },
  drip(n) { if (gate('drip', 70)) mar(hz(n + 6), .035, 0, { dur:.22 }); },
  wind() { noise({ f0:380, f1:950, q:1.1, dur:1.5, atk:.6, vol:.34 }); noise({ f0:2600, f1:4200, q:.8, dur:1.0, atk:.5, at:.15, vol:.09 }); },
  leaf(n) { for (let i = 0; i < 3; i++) noise({ f0:3200 + 900*Math.random(), q:1.5, dur:.07, vol:.11, at:i*.045 }); mar(hz(n % 5 + 5), .06, .05, { dur:.3 }); },
  sun(n, b) { mar(hz(n + (b ? 5 : 0)), .15, 0, { dur:.8 }); if (b) mar(hz(n + 7), .09, .08); },
  bud(n) { mar(hz(n % 10, 523), .055, 0, { dur:.5 }); }, flower(n) { mar(hz(n % 10, 392), .15, 0, { dur:.7 }); },
  rope() { tone({ f0:170, f1:250, dur:.22, bend:.12, vol:.13, type:'triangle' }); noise({ f0:1300, q:2, dur:.09, vol:.07 }); },
  night() { [0,2,4,7,9,12].forEach((n, i) => mar(hz(n+2), .14, i*.13, { dur:1.2 })); },
  firework(p) { noise({ f0:900, f1:140, q:.4, dur:.6, vol:.20, wet:1 }); tone({ f0:110, f1:44, dur:.35, vol:.28 }); for (let i = 0; i < 5; i++) noise({ f0:5200+Math.random()*2500, q:4, dur:.05, vol:.05, at:.16 + Math.random()*.4 }); mar(hz(p, 523), .07, .05); },
  set(l, n) { layer = l; night = n; },
  /* 伴奏：小さなマリンバ。育ちきった実が増えるほど、音が重なってにぎやかになる */
  tick() {
    if (!ac || ac.state !== 'running') return; const sp = 60 / 104 / 2; duckT = Math.max(0, duckT - 1/60 * .5); music.gain.setTargetAtTime(.65 * (1 - duckT * .85), ac.currentTime, .05);
    if (nextT < ac.currentTime - .5) nextT = ac.currentTime + .05;
    while (nextT < ac.currentTime + .12) {
      const at = nextT - ac.currentTime, bar = Math.floor(beat/8) % 8, s = beat % 8, root_ = [0,5,-3,2, 0,5,2,0][bar], q = n => 130.81 * Math.pow(2, (root_ + n) / 12);
      const maj = [0,4,7,12,16], min = [0,3,7,12,15], ch = (root_ === -3 || root_ === 2) ? min : maj, pat = [0,2,3,2, 4,2,3,1][s];
      if (s % 2 === 0 || layer >= 1) mar(q(ch[pat] + 12), .050 + (s === 0 ? .02 : 0), at, { bus: music, dur:.40 });
      if (s === 0 || s === 5) tone({ f0:q(0), dur:.42, vol:.085 + .02*Math.min(3, layer), at, bus: music, type:'triangle' });
      if (layer >= 2 && s % 2) noise({ f0:6800, q:1.2, dur:.035, vol:.016 + .003*layer, at, bus: music });
      if (layer >= 3 && (s === 0 || s === 4)) tone({ f0:110, f1:46, dur:.16, vol:.10 + .025*layer, at, bus: music });
      if (layer >= 5 || night) { const m = [7,9,12,9, 16,12,14,12][(beat*3 + bar) % 8]; if (s % 2 === 0) mar(q(m + 24 - (ch === min ? 0 : 0)) , .020, at, { bus: music, dur:.7 }); }
      beat++; nextT += sp;
    }
  }
};
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume(); });
root.SND = A;
})(window);
