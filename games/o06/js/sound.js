'use strict';
// 音：小さく、少なく。すべてその場で合成（音声ファイルなし）。
// 三つの層に分ける。 env = 谷の音（風・雪・氷・遠くのふくろう）  act = さわった返事と、動物の声  mus = 音楽（BGM 版だけ）
// env と act には、音階にそろえた音を一つも入れない。音階は mus だけが持つ。だから二つの版の違いは「音楽があるか」だけになる。
const Sound = (() => {
  let ac = null, out, rev, bus = {}, wind, windG, B = {}, ok = false, last = 0, music = false, padG = null, padOsc = [], beat = 0, bar = 0, aurT = 0; const seq = RNG(41), N = RNG(97);
  const MASTER = .125, BED = .021, LEVEL = { env: 1, act: 1, mus: .24 }; // 実測で決めた値（METHOD2.md）
  // ---- 音の素材：雪・氷・火を、数ミリ秒〜数秒の波形として先に作る ----
  function wave(sec, fn) { const n = ac.sampleRate * sec | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), sr = ac.sampleRate; const f = fn(sr); let pk = 1e-6; for (let i = 0; i < n; i++) { d[i] = f(i / sr, i); pk = Math.max(pk, Math.abs(d[i])); } const e = sr * .012 | 0; for (let i = 0; i < n; i++) d[i] *= Math.min(1, i / e, (n - i) / (e * 3)) / pk; return b; }
  const svf = (q) => { let l = 0, b = 0; return (x, f, sr) => { const g = 2 * Math.sin(Math.PI * Math.min(.24, f / sr)); l += g * b; const h = x - l - b / q; b += g * h; return b; }; };
  const ns = () => N() * 2 - 1;
  function squeak(sec, r0, r1, f0, f1) { return (sr) => { const a = svf(2.2), c = svf(1.4); let ph = 0; return (t) => { const u = t / sec; ph += (r0 + (r1 - r0) * u) * (1 + .25 * ns()) / sr; const g = Math.exp(-(ph % 1) * 5), e = Math.sin(Math.PI * Math.min(1, u * 1.02)) ** .8 * (1 - .35 * u); const x = ns() * g * e; return a(x, f0 + (f1 - f0) * u, sr) + .5 * c(x, f0 * .42, sr); }; }; } // 雪のきしみ：こすれて止まる、をくり返す
  function make() {
    B.press = wave(.30, squeak(.30, 95, 150, 1150, 1650)); B.step = [0, 1, 2].map(i => wave(.15, squeak(.15, 150 + i * 22, 210, 900 + i * 130, 1250 + i * 90)));
    B.flame = wave(.9, (sr) => { const a = svf(.9), c = svf(1.6); return (t) => { const x = ns(), e = Math.min(1, t / .05) * Math.exp(-t * 6.2), fl = 1 + .4 * Math.sin(t * 58 + 3 * Math.sin(t * 23)); return a(x, 260 - 90 * Math.min(1, t * 2), sr) * e * fl + .25 * c(x, 720, sr) * Math.exp(-t * 11) * Math.min(1, t / .03); }; });
    B.ring = wave(1.7, () => { const m = [[1, 1, 3.4], [2.32, .42, 5.2], [4.25, .16, 8], [6.63, .06, 12]]; return (t) => { let s = 0; for (const [r, a, k] of m) s += a * Math.sin(TAU * 706 * r * t * (1 + .0015 * Math.sin(t * 9))) * Math.exp(-t * k); return s * Math.min(1, t / .010); }; }); // うすい氷をはじいた、音階にそろわない響き
    B.glass = wave(1.1, () => { const m = [[1, 1, 5.5], [1.61, .5, 7], [2.29, .3, 9]]; return (t) => { let s = 0; for (const [r, a, k] of m) s += a * Math.sin(TAU * 1980 * r * t) * Math.exp(-t * k); return s * Math.min(1, t / .012); }; });
    B.song = wave(3.4, () => { let p = 0, q = 0; return (t, i) => { void i; const f = 175 + 900 * Math.exp(-t * 7.5), g = 262 + 620 * Math.exp(-Math.max(0, t - .32) * 6); p += TAU * f / ac.sampleRate; q += TAU * g / ac.sampleRate; return Math.sin(p) * Math.exp(-t * 1.5) * Math.min(1, t / .03) + (t > .32 ? .45 * Math.sin(q) * Math.exp(-(t - .32) * 1.9) * Math.min(1, (t - .32) / .05) : 0); }; }); // 凍った湖が鳴る音：高い音が先に、低い音があとから届く
    B.sniff = wave(.42, (sr) => { const a = svf(1.6); return (t) => { let e = 0; for (const s of [0, .13, .25]) if (t > s) e += Math.min(1, (t - s) / .018) * Math.exp(-(t - s) * 34); return a(ns() * e, 1500 + 500 * (t % .13) * 7, sr); }; });
    B.crack = wave(.05, (sr) => { const a = svf(3); return (t) => a(ns() * Math.exp(-t * 130), 1900, sr); });
  }
  function build(ctx) { // OfflineAudioContext でも同じ配線を使う（音量測定のため）
    ac = ctx; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -26; lim.ratio.value = 12; lim.knee.value = 6; lim.attack.value = .004; lim.release.value = .25;
    out = ac.createGain(); out.gain.value = MASTER; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = .3; out.connect(lp); lp.connect(lim); lim.connect(ac.destination);
    for (const k in LEVEL) { bus[k] = ac.createGain(); bus[k].gain.value = LEVEL[k]; bus[k].connect(out); }
    rev = {}; const n = ac.sampleRate * 2.2 | 0, b = ac.createBuffer(2, n, ac.sampleRate), r = RNG(5); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / n, k = .55 - .47 * t; y += ((r() * 2 - 1) - y) * k; d[i] = y * Math.pow(1 - t, 3.4) * Math.min(1, i / 700); } }
    const cv = ac.createConvolver(); cv.buffer = b; for (const k in LEVEL) { if (k === 'mus' && !music) continue; const c = k === 'env' ? cv : ac.createConvolver(); if (k !== 'env') c.buffer = b; const g = ac.createGain(); g.gain.value = .40; c.connect(g); g.connect(bus[k]); rev[k] = c; }
    // 雪の夜の「しん」とした空気。吹いては止む、低い風と、かすかな高い空気
    const nb = ac.createBuffer(1, ac.sampleRate * 4 | 0, ac.sampleRate), nd = nb.getChannelData(0); let q = 0; for (let i = 0; i < nd.length; i++) { q = q * .985 + (r() * 2 - 1) * .015; nd[i] = q * 6; } const m = nd.length / 8 | 0; for (let i = 0; i < m; i++) { const k = i / m; nd[i] = nd[i] * k + nd[nd.length - m + i] * (1 - k); }
    wind = ac.createBufferSource(); wind.buffer = nb; wind.loop = true; wind.loopEnd = (nd.length - m) / ac.sampleRate; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 320; f.Q.value = .5; windG = ac.createGain(); windG.gain.value = 0; const sw = ac.createGain(), l1 = ac.createOscillator(), g1 = ac.createGain(), l2 = ac.createOscillator(), g2 = ac.createGain(); sw.gain.value = .72; l1.frequency.value = .061; g1.gain.value = .20; l2.frequency.value = .023; g2.gain.value = .14; l1.connect(g1); g1.connect(sw.gain); l2.connect(g2); g2.connect(sw.gain); l1.start(); l2.start(); wind.connect(f); f.connect(sw); sw.connect(windG); windG.connect(bus.env); wind.start(); windG.gain.setTargetAtTime(BED, ac.currentTime, 3);
    make(); ok = true; beat = 3; bar = 0; padG = null;
  }
  function start() { if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { build(new C({ latencyHint: 'interactive' })); if (ac.state !== 'running') ac.resume().catch(() => {}); } catch (e) { ok = false; } }
  function node(pan) { const g = ac.createGain(); g.gain.value = 0; let e = g; if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = clamp(pan || 0, -1, 1); g.connect(p); e = p; } return [g, e]; }
  function send(e, k, wet) { e.connect(bus[k]); if (!(wet > 0) || !rev[k]) return null; const s = ac.createGain(); s.gain.value = wet; e.connect(s); s.connect(rev[k]); return s; }
  function tone(k, f, pan, vol, dur, o = {}) {
    if (!ok) return; const t = ac.currentTime + (o.at || 0) + .004, [g, e] = node(pan), s = send(e, k, o.wet === undefined ? .8 : o.wet);
    const at = o.attack || .016; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + at); g.gain.setTargetAtTime(0, t + at, dur / 3.6);
    for (const [m, v, q] of o.parts || [[1, 1, 1], [2.005, .16, .6], [4.02, .045, .28]]) { const os = ac.createOscillator(), og = ac.createGain(); os.type = 'sine'; os.frequency.setValueAtTime(f * m, t); if (o.to) os.frequency.linearRampToValueAtTime(f * m * o.to, t + (o.glide || dur * .4)); og.gain.setValueAtTime(v, t); if (q < 1) og.gain.setTargetAtTime(0, t + at, dur * q / 4); os.connect(og); og.connect(g); os.start(t); os.stop(t + dur * 1.7 + at); if (m === 1) os.onended = () => { g.disconnect(); e.disconnect(); if (s) s.disconnect(); }; }
  }
  function play(k, b, pan, vol, rate = 1, wet = .5, at = 0, cut = 0) { if (!ok) return; const t = ac.currentTime + .004 + at, [g, e] = node(pan), w = send(e, k, wet), s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; if (cut) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; s.connect(f); f.connect(g); } else s.connect(g); s.start(t); s.onended = () => { g.disconnect(); e.disconnect(); if (w) w.disconnect(); }; }
  function noise(k, pan, vol, dur, f0, f1, q = .8, attack = .03, o = {}) { if (!ok) return; const t = ac.currentTime + .004 + (o.at || 0), [g, e] = node(pan), w = send(e, k, o.wet || 0); if (o.panTo !== undefined && e.pan) e.pan.linearRampToValueAtTime(o.panTo, t + dur); const s = ac.createBufferSource(); s.buffer = wind.buffer; s.loop = true; s.loopEnd = wind.loopEnd; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + dur); s.connect(f); f.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.setTargetAtTime(0, t + attack + (o.hold || 0), (dur - attack) / 3); s.start(t, (t * .37) % 3); s.stop(t + dur * 1.6); s.onended = () => { g.disconnect(); e.disconnect(); if (w) w.disconnect(); }; }
  const gate = (s) => { if (!ok) return true; const t = ac.currentTime; if (t - last < s) return true; last = t; return false; };
  const dip = (k, hold) => { const t = ac.currentTime, g = windG.gain; if (g.value < BED * .3) return; g.setTargetAtTime(BED * k, t, .10); g.setTargetAtTime(BED, t + hold, 1.1); }; // 気配の前に、空気がふっと静まる
  const pure = [[1, 1, 1], [2, .10, .8]];
  // ---- 動物の声（本物に近い、音階にそろわない高さ） ----
  function voice(sp, pan, k) {
    if (sp === 'owl') { tone('act', 372, pan, .050 * k, .62, { attack: .07, to: .93, parts: pure }); tone('act', 361, pan, .056 * k, 1.05, { attack: .09, at: .56, to: .88, parts: pure }); }
    else if (sp === 'bird') for (let i = 0; i < 3; i++) tone('act', 1530 + i * 118, pan, .022 * k, .20, { at: i * .12, to: 1.10, parts: [[1, 1, 1]] });
    else if (sp === 'momo') for (let i = 0; i < 2; i++) tone('act', 1895 - i * 160, pan, .020 * k, .16, { at: i * .17, to: .90, parts: [[1, 1, 1]] });
    else if (sp === 'bear') { noise('act', pan, .19 * k, 1.9, 150, 105, 1.4, .5); tone('act', 83, pan, .032 * k, 1.6, { attack: .35, to: .9, parts: [[1, 1, 1], [2, .5, 1], [3, .2, 1]] }); }
    else if (sp === 'seal') tone('act', 452, pan, .060 * k, .95, { attack: .06, to: 1.17, glide: .5, parts: [[1, 1, 1], [2, .22, .8], [3, .06, .6]] });
    else if (sp === 'fox') tone('act', 612, pan, .046 * k, .55, { attack: .05, to: .80, glide: .35, parts: [[1, 1, 1], [2, .16, .8]] });
    else if (sp === 'deer') noise('act', pan, .30 * k, .85, 760, 330, .9, .10, { wet: .4 }); // 鼻をならす息
    else play('act', B.sniff, pan, .105 * k, sp === 'kit' ? 1.22 : 1, .3); // うさぎは鳴かない。鼻をすんすん
  }
  // ---- 音楽の層（BGM 版だけ）。灯した明かりの音を、左から右へ、ごくゆっくり一つずつ ----
  const M = { rabbit: [587.33, 739.99], kit: [739.99, 880], fox: [440, 587.33], deer: [293.66, 440], owl: [369.99, 293.66], bear: [146.83, 220], seal: [493.88, 440], bird: [1174.66, 1479.98], momo: [880, 1174.66] }, CH = [[146.83, 220], [123.47, 185], [196, 293.66], [110, 164.81]];
  const note = (f, pan, vol, dur, o) => { if (music && ok) tone('mus', f, pan, vol, dur, o); };
  function pad(on) { if (!ok || !music) return; const t = ac.currentTime; if (on && !padG) { padG = ac.createGain(); padG.gain.value = 0; padG.connect(bus.mus); padOsc = []; for (const [f, v, r] of [[146.83, .5, .05], [220, .36, .07], [293.66, .28, .043], [369.99, .20, .061], [554.37, .07, .083]]) for (const dt of [-3, 4]) { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = 'sine'; o.frequency.value = f; o.detune.value = dt; g.gain.value = v * .5; l.frequency.value = r * (dt > 0 ? 1 : .8); lg.gain.value = v * .28; l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(padG); o.start(); l.start(); padOsc.push(o, l); } padG.gain.setTargetAtTime(.052, t, 5); } else if (!on && padG) { const g = padG, os = padOsc; padG = null; g.gain.setTargetAtTime(0, t, 1.5); setTimeout(() => { os.forEach(o => { try { o.stop(); } catch (e) {} }); g.disconnect(); }, 9000); } }
  function score(dt, S) { // 毎フレーム呼ばれる
    if (!ok) return; if (S.phase === 'after') { aurT -= dt; if (aurT < 0) { aurT = 1.6 + N() * 4.5; play('env', B.crack, N() * 1.4 - .7, .020 + .02 * N(), .8 + .5 * N(), .8); } } // オーロラの夜に聞こえるという、かすかな ぱちっ
    if (!music || (S.phase !== 'play' && S.phase !== 'after')) return; beat -= dt; if (beat > 0) return; beat = 2.6; const b = bar++; if (b % 4 === 0 && S.phase === 'play') { const c = CH[(b >> 2) % 4]; note(c[0], -.2, .10, 11, { attack: 2.6, parts: [[1, 1, 1], [2, .12, 1]] }); note(c[1], .2, .07, 11, { attack: 3.2, parts: [[1, 1, 1]] }); }
    const L = S.lamps.filter(l => l.lit).sort((p, q) => p.x - q.x); if (L.length && seq() < .8) { const l = L[b % L.length]; note(l.f, clamp(l.x / 13, -1, 1) * .7, .075, 3.4, { attack: .03 }); }
  }
  const api = {
    score, pad,
    // さわった返事
    tick(pan) { if (gate(.05)) return; play('act', B.press, pan, .085, 1.12 + .1 * N(), .15); },
    kindle(f, pan, kind) { const r = Math.pow(f / 440, .42); if (kind === 1) { play('act', B.ring, pan, .070, r, .7); play('act', B.flame, pan, .18, r, .3); } else if (kind === 2) { noise('act', pan, .10, .22, 1500, 2300, .8, .03); play('act', B.flame, pan, .24, r * 1.12, .35, .10); } else { play('act', B.press, pan, .10, .86 * r, .2); play('act', B.flame, pan, .23, r, .35, .16); } note(f, pan, .115, 2.6); note(f / 2, pan, .038, 2.8, { attack: .09 }); },
    lamp(f, pan, kind, k = 1) { const r = Math.pow(f / 440, .42); if (kind === 1) play('act', B.ring, pan, .085 * k, r, .7); else play('act', B.flame, pan, .21 * k, r * 1.15, .3); note(f, pan, .115 * k, 2.6); },
    crystal(v, x) { play('act', B.glass, x * 1.2 - .6, .030, 1 + (v % 5) * .055, .8); play('act', B.glass, x * 1.2 - .6, .016, 1.27 + (v % 3) * .05, .8, .16); const f = 880 * Math.pow(2, [0, 2, 4, 7, 9, 12, 7, 4][v % 8] / 12); for (let i = 0; i < 3; i++) note(f * [1, 1.25, 1.5][i], x * 1.2 - .6, .036, 1.8, { at: i * .16, attack: .02, parts: [[1, 1, 1], [2.76, .05, .3]] }); },
    star(x) { if (gate(.12)) return; noise('act', x * 1.2 - .6, .055, .5, 2100, 2700, 1.2, .10, { wet: .8 }); note([880, 987.77, 1174.66, 1318.5, 1479.98][Math.min(4, x * 5 | 0)], x * 1.2 - .6, .026, 1.5, { parts: [[1, 1, 1]] }); },
    aurora(x) { noise('act', x * 1.2 - .6, .16, 2.4, 420 + 500 * x, 640 + 620 * x, 2.6, .8, { wet: .9 }); note(293.66 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, clamp(x) * 8 | 0)] / 12), x * 1.2 - .6, .060, 3.4, { attack: .28, parts: [[1, 1, 1], [2, .18, 1], [3, .05, 1]] }); },
    animal(sp, pan, k = 1) { voice(sp, pan, k); }, shake(pan) { noise('act', pan, .26, .36, 1500, 700, .8, .04); noise('act', pan, .15, .5, 700, 300, .7, .08, { at: .12 }); }, sneeze(sp, pan) { const h = sp === 'bear' ? .45 : sp === 'deer' ? .6 : 1; dip(.25, .5); noise('act', pan, .42, .20, 1700 * h, 900 * h, 1, .02, { wet: .3 }); },
    found(sp, pan) { noise('act', pan, .09, .45, 900, 420, .7, .06); voice(sp, pan, 1.15); const [a, b] = M[sp]; note(a, pan, .10, 1.9, { attack: .03 }); note(b, pan, .115, 2.8, { attack: .03, at: .34 }); note(b * 1.5, pan, .040, 3, { attack: .05, at: .72 }); },
    // 谷の音
    shadow(sp, pan) { dip(.15, 1.5); play('env', B.press, pan, .125, sp === 'bear' ? .55 : .74, .9, 0, 900); play('env', B.press, pan, .100, .68, .9, .55, 900); note(M[sp][0] / 2, pan, .055, 2.4, { attack: .16, parts: [[1, 1, 1], [2, .2, 1]] }); },
    step(pan, k) { play('env', B.step[N() * 3 | 0], pan, .070 * k, .9 + .2 * N(), .25); },
    fusa(pan) { noise('env', pan, .10, .55, 620, 260, .7, .09); play('env', B.step[1], pan, .020, .5, .4, .22, 700); },
    sway(f, pan, kind) { play('env', kind === 1 ? B.ring : B.flame, pan, kind === 1 ? .016 : .065, Math.pow(f / 440, .42), .6); note(f, pan, .032, 2.6); },
    gust() { noise('env', -.85, .080, 9, 250, 330, .7, 3.2, { panTo: .85, hold: 1.8 }); noise('env', -.85, .020, 9, 1300, 1700, .9, 3.6, { panTo: .85, hold: 1.2 }); },
    ice(pan) { play('env', B.song, pan, .034, .94 + .12 * N(), .9, .05, 1500); }, fish(pan) { tone('env', 205, pan, .040, .26, { to: 1.5, glide: .10, attack: .02, parts: [[1, 1, 1]], wet: .5 }); tone('env', 248, pan, .028, .22, { at: .21, to: 1.45, glide: .09, attack: .02, parts: [[1, 1, 1]], wet: .5 }); },
    farOwl(pan) { for (const [at, f, d, v] of [[0, 352, .6, .8], [.62, 344, 1.05, 1]]) tone('env', f, pan, .016 * v, d, { at, attack: .10, to: .90, parts: [[1, 1, 1]], wet: 2.2 }); },
    glide(p0, p1, d) { noise('env', p0, .085, d, 620, 380, .8, d * .3, { panTo: p1, hold: d * .25 }); }, out(pan) { noise('env', pan, .085, .8, 420, 210, .8, .12); },
    thread(f, pan, u) { noise('env', pan, .13 + .05 * u, 2.3, 300 + f * .5, 900 + f * 1.3, 1.3, .7, { wet: .8 }); note(f, pan, .095, 3.2, { attack: .035 }); note(f * 1.5, pan, .022 + .02 * u, 3.4, { attack: .2, at: .1 }); },
    hush() { windG.gain.setTargetAtTime(0, ac.currentTime, .4); out.gain.setTargetAtTime(MASTER * .04, ac.currentTime + .3, .45); }, // 山場の直前は、空気の音まで消す
    breathe() { out.gain.setTargetAtTime(MASTER, ac.currentTime, .25); windG.gain.setTargetAtTime(BED, ac.currentTime, 4); },
    sleep() { noise('env', 0, .080, 3.4, 340, 170, .8, 1.2); [880, 739.99, 587.33, 440, 293.66].forEach((f, i) => note(f, 0, .06, 2.6, { at: i * .55, attack: .04 })); },
  };
  for (const k in api) { const f = api[k]; api[k] = (...a) => { if (ok) f(...a); }; } // 音が用意できるまでは、何を呼ばれても黙っている
  return Object.defineProperties(Object.assign(api, {
    start, build, LEVEL, suspend() { if (ac && ac.state === 'running') ac.suspend().catch(() => {}); }, resume() { if (ac && ac.state !== 'running') ac.resume().catch(() => {}); }
  }), { ctx: { get: () => ac }, bus: { get: () => bus }, music: { get: () => music, set: v => { music = !!v; } } });
})();
