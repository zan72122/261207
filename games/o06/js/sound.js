'use strict';
// 音：小さく、少なく、やわらかく。すべてその場で合成（音声ファイルなし）。
// どの音も立ち上がりを 15ms 以上に丸め、全体を小さな音量で頭打ちにする。
const Sound = (() => {
  let ac = null, out, rev, wind, windG, padG = null, padOsc = [], ok = false, last = 0;
  const MASTER = .125; // 実測で決めた値：平均 -32 LUFS 前後（ふつうのゲームは -16〜-20）
  function build(ctx) { // OfflineAudioContext でも同じ配線を使う（音量測定のため）
    ac = ctx; const lim = ac.createDynamicsCompressor(); lim.threshold.value = -26; lim.ratio.value = 12; lim.knee.value = 6; lim.attack.value = .004; lim.release.value = .25;
    out = ac.createGain(); out.gain.value = MASTER; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = .3; out.connect(lp); lp.connect(lim); lim.connect(ac.destination);
    rev = ac.createConvolver(); const n = ac.sampleRate * 2.2 | 0, b = ac.createBuffer(2, n, ac.sampleRate), r = RNG(5); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / n, k = .55 - .47 * t; y += ((r() * 2 - 1) - y) * k; d[i] = y * Math.pow(1 - t, 3.4) * Math.min(1, i / 700); } } rev.buffer = b; const rg = ac.createGain(); rg.gain.value = .40; rev.connect(rg); rg.connect(out);
    // 雪の夜の「しん」とした空気
    const nb = ac.createBuffer(1, ac.sampleRate * 4 | 0, ac.sampleRate), nd = nb.getChannelData(0); let q = 0; for (let i = 0; i < nd.length; i++) { q = q * .985 + (r() * 2 - 1) * .015; nd[i] = q * 6; } const m = nd.length / 8 | 0; for (let i = 0; i < m; i++) { const k = i / m; nd[i] = nd[i] * k + nd[nd.length - m + i] * (1 - k); }
    wind = ac.createBufferSource(); wind.buffer = nb; wind.loop = true; wind.loopEnd = (nd.length - m) / ac.sampleRate; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 320; f.Q.value = .5; windG = ac.createGain(); windG.gain.value = 0; wind.connect(f); f.connect(windG); windG.connect(out); wind.start(); windG.gain.setTargetAtTime(.022, ac.currentTime, 3);
    ok = true;
  }
  function start() { if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { build(new C({ latencyHint: 'interactive' })); if (ac.state !== 'running') ac.resume().catch(() => {}); } catch (e) { ok = false; } }
  function node(pan) { const g = ac.createGain(); g.gain.value = 0; let e = g; if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = clamp(pan || 0, -1, 1); g.connect(p); e = p; } return [g, e]; }
  // やわらかいオルゴール
  function tone(f, pan, vol, dur, o = {}) {
    if (!ok) return; const t = ac.currentTime + (o.at || 0) + .004, [g, e] = node(pan); e.connect(out); const s = ac.createGain(); s.gain.value = o.wet === undefined ? .8 : o.wet; e.connect(s); s.connect(rev);
    const at = o.attack || .016; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + at); g.gain.setTargetAtTime(0, t + at, dur / 3.6);
    for (const [m, v, k] of o.parts || [[1, 1, 1], [2.005, .16, .6], [4.02, .045, .28]]) { const os = ac.createOscillator(), og = ac.createGain(); os.type = 'sine'; os.frequency.setValueAtTime(f * m, t); if (o.to) os.frequency.linearRampToValueAtTime(f * m * o.to, t + (o.glide || dur * .4)); og.gain.setValueAtTime(v, t); if (k < 1) og.gain.setTargetAtTime(0, t + at, dur * k / 4); os.connect(og); og.connect(g); os.start(t); os.stop(t + dur * 1.7 + at); if (m === 1) os.onended = () => { g.disconnect(); e.disconnect(); s.disconnect(); }; }
  }
  function noise(pan, vol, dur, f0, f1, q = .8, attack = .03) { if (!ok) return; const t = ac.currentTime + .004, [g, e] = node(pan); e.connect(out); const s = ac.createBufferSource(); s.buffer = wind.buffer; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + dur); s.connect(f); f.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.setTargetAtTime(0, t + attack, dur / 3); s.start(t, (t * .37) % 3); s.stop(t + dur * 1.6); s.onended = () => { g.disconnect(); e.disconnect(); }; }
  const V = { rabbit: [587.33, 739.99], kit: [739.99, 880], fox: [440, 587.33], deer: [293.66, 440], owl: [369.99, 293.66], bear: [146.83, 220], seal: [493.88, 440], bird: [1174.66, 1479.98] };
  const gate = (s) => { if (!ok) return true; const t = ac.currentTime; if (t - last < s) return true; last = t; return false; };
  return {
    start, build, get ctx() { return ac; },
    lamp(f, pan, kind, k = 1) { tone(f, pan, .115 * k, 2.6, kind === 1 ? { attack: .03, parts: [[1, .9, 1], [3.01, .10, .5], [5.4, .02, .2]] } : kind === 2 ? { attack: .02, parts: [[1, 1, 1], [1.5, .10, .8], [2, .12, .5]] } : {}); if (k > .9) tone(f / 2, pan, .038, 2.8, { attack: .09 }); },
    tick(pan) { if (gate(.05)) return; tone(1174.66, pan, .020, .35, { parts: [[1, 1, 1]], wet: .9 }); },
    found(sp, pan) { const [a, b] = V[sp]; tone(a, pan, .10, 1.9, { attack: .03 }); tone(b, pan, .115, 2.8, { attack: .03, at: .34 }); tone(b * 1.5, pan, .040, 3, { attack: .05, at: .72 }); },
    shadow(sp, pan) { tone(V[sp][0] / 2, pan, .055, 2.4, { attack: .16, parts: [[1, 1, 1], [2, .2, 1]] }); },
    animal(sp, pan, k = 1) { const [a, b] = V[sp]; if (sp === 'owl') { tone(a, pan, .075 * k, .7, { attack: .07, to: .94, parts: [[1, 1, 1], [2, .08, 1]] }); tone(a * .98, pan, .085 * k, 1.1, { attack: .09, at: .5, to: .90, parts: [[1, 1, 1], [2, .08, 1]] }); } else if (sp === 'bird') { for (let i = 0; i < 3; i++) tone(b * (1 + i * .06), pan, .024 * k, .22, { at: i * .13, to: 1.08, parts: [[1, 1, 1]] }); } else if (sp === 'bear') tone(98, pan, .10 * k, 1.8, { attack: .25, to: .92, parts: [[1, 1, 1], [2, .4, 1], [3, .12, 1]] }); else { tone(b, pan, .070 * k, 1.2, { attack: .035, to: sp === 'seal' ? 1.12 : 1.03, parts: [[1, 1, 1], [2, .12, .8]] }); } },
    step(pan, k) { noise(pan, .060 * k, .09, 900, 1500, 1.1, .02); },
    fusa(pan) { noise(pan, .10, .55, 620, 260, .7, .09); },
    crystal(v, x) { const f = 880 * Math.pow(2, [0, 2, 4, 7, 9, 12, 7, 4][v % 8] / 12); for (let i = 0; i < 3; i++) tone(f * [1, 1.25, 1.5][i], x * 1.2 - .6, .036, 1.8, { at: i * .16, attack: .02, parts: [[1, 1, 1], [2.76, .05, .3]] }); },
    star(x) { if (gate(.12)) return; tone([880, 987.77, 1174.66, 1318.5, 1479.98][Math.min(4, x * 5 | 0)], x * 1.2 - .6, .026, 1.5, { parts: [[1, 1, 1]] }); },
    aurora(x) { tone(293.66 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, clamp(x) * 8 | 0)] / 12), x * 1.2 - .6, .060, 3.4, { attack: .28, parts: [[1, 1, 1], [2, .18, 1], [3, .05, 1]] }); },
    thread(f, pan, u) { tone(f, pan, .095, 3.2, { attack: .035 }); tone(f * 1.5, pan, .022 + .02 * u, 3.4, { attack: .2, at: .1 }); },
    hush() { if (!ok) return; windG.gain.setTargetAtTime(0, ac.currentTime, .4); out.gain.setTargetAtTime(MASTER * .04, ac.currentTime + .3, .45); }, // 山場の直前は、空気の音まで消す
    breathe() { if (!ok) return; out.gain.setTargetAtTime(MASTER, ac.currentTime, .25); windG.gain.setTargetAtTime(.026, ac.currentTime, 4); },
    pad(on) { if (!ok) return; const t = ac.currentTime; if (on && !padG) { padG = ac.createGain(); padG.gain.value = 0; padG.connect(out); const s = ac.createGain(); s.gain.value = .5; padG.connect(s); s.connect(rev); padOsc = []; for (const [f, v, r] of [[146.83, .5, .05], [220, .36, .07], [293.66, .28, .043], [369.99, .20, .061], [554.37, .07, .083]]) for (const dt of [-3, 4]) { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = 'sine'; o.frequency.value = f; o.detune.value = dt; g.gain.value = v * .5; l.frequency.value = r * (dt > 0 ? 1 : .8); lg.gain.value = v * .28; l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(padG); o.start(); l.start(); padOsc.push(o, l); } padG.gain.setTargetAtTime(.052, t, 5); } else if (!on && padG) { const g = padG, os = padOsc; padG = null; g.gain.setTargetAtTime(0, t, 1.5); setTimeout(() => { os.forEach(o => { try { o.stop(); } catch (e) {} }); g.disconnect(); }, 9000); } },
    sleep() { [880, 739.99, 587.33, 440, 293.66].forEach((f, i) => tone(f, 0, .06, 2.6, { at: i * .55, attack: .04 })); },
    mute(m) { if (ok) out.gain.setTargetAtTime(m ? 0 : MASTER, ac.currentTime, .1); },
    suspend() { if (ac && ac.state === 'running') ac.suspend().catch(() => {}); }, resume() { if (ac && ac.state !== 'running') ac.resume().catch(() => {}); }
  };
})();
