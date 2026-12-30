let ac, out, noise, muted = false;
export const setMuted = m => { muted = m; if (out) out.gain.setTargetAtTime(m ? 0 : .8, ac.currentTime, .05); };
export function unlock() {
  if (ac) { if (ac.state !== 'running') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = new AC(); out = ac.createGain(); out.gain.value = muted ? 0 : .8; out.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); let b = 0;
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = .97 * b + .03 * w; d[i] = b * 6; }
  const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; // 川の音
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = .5; const g = ac.createGain(); g.gain.value = .045;
  const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .17; lg.gain.value = 180; lfo.connect(lg).connect(f.frequency); lfo.start();
  s.connect(f).connect(g).connect(out); s.start();
}
function tone(fr, t0, dur, vol, type = 'sine', to = fr) {
  if (!ac) return; const t = ac.currentTime + t0, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(fr, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + .02);
}
function puff(t0, dur, vol, fr, q = 1) {
  if (!ac) return; const t = ac.currentTime + t0, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; f.type = 'bandpass'; f.frequency.value = fr; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0004, t + dur);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + dur);
}
const P = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24].map(n => 392 * 2 ** (n / 12));
let hopN = 0;
export const sfx = {
  lift() { tone(300, 0, .12, .14, 'triangle', 520); },
  snap() { tone(660, 0, .06, .07, 'triangle'); },
  put(len) { const f = [0, 330, 262, 208][len]; tone(f, 0, .22, .3, 'triangle', f * .92); tone(f * 2.76, 0, .07, .1); puff(0, .09, .5, 900); puff(.03, .3, .22, 420); },
  back() { tone(360, 0, .16, .12, 'triangle', 240); },
  no() { tone(300, 0, .1, .1, 'sine', 270); tone(270, .12, .14, .1, 'sine', 230); },
  hop() { hopN = (hopN + 1) % 5; tone(P[hopN] * 1.0, 0, .09, .05, 'triangle'); puff(0, .05, .12, 700); },
  splash() { puff(0, .35, .5, 800, .7); tone(700, .02, .12, .06, 'sine', 1300); },
  win() { [0, 2, 3, 5, 7, 8].forEach((n, i) => { tone(P[n], i * .11, .6, .16, 'triangle'); tone(P[n] * 2, i * .11, .35, .05); }); },
  tap() { tone(P[4 + Math.floor(Math.random() * 4)], 0, .2, .1, 'triangle'); },
};
