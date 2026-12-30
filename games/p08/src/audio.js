// Music, sounds and the harbour air. Every sample is synthesised by tools/gen_audio.py; the score below is original.
// createAudio() -> { unlock, sfx, setLayers, stage, ambience, update, suspend, resume, setVolume, ctx, ready, stats }
//  - one AudioContext, created on the first touch (iOS rule); suspended while the page is hidden
//  - the barcarolle is sequenced note by note, so a voice joins exactly at a bar line and no pass is identical
//  - sound effects take their pitches from the bar that is sounding, so they never clash with the music

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = s => PC[s[0]] + (s[1] === '#' ? 1 : 0) + 12 * (+s[s.length - 1] + 1);
const notes = s => s.split(' ').map(midi);
const line = s => s.split(' ').map(t => { const [n, l] = t.split('.'); return [n === 'r' ? 0 : midi(n), +l]; });

/* ---------- the barcarolle: 6/8, dotted quarter = 46, 36 bars = A B A' C + coda ----------
   low pair (beat 1, beat 2) | harp voicing (/ second half) | string chord | scale | melody | second voice   (lengths in eighths) */
const BEAT = 60 / 46, BAR = BEAT * 2;
const SCALE = { d: [2, 5, 7, 9, 12], a: [2, 4, 7, 9, 13], D: [2, 4, 6, 9, 11], e: [2, 5, 7, 10, 12] };
const SCORE = [
  ['D2 A2', 'D3 A3 D4 F4 A4', 'A3 D4 F4', 'd', 'A4.2 D5.1 F5.2 E5.1', 'F4.6'],
  ['D2 G2', 'D3 G3 A#3 D4 G4', 'A#3 D4 G4', 'd', 'G5.3 F5.2 D5.1', 'G4.3 A#4.3'],
  ['D2 A2', 'D3 F3 A3 D4 F4', 'A3 D4 F4', 'd', 'E5.2 F5.1 A5.3', 'A4.6'],
  ['C3 G2', 'E3 G3 C4 E4 G4', 'G3 C4 E4', 'd', 'G5.2 F5.1 E5.3', 'G4.6'],
  ['A#2 F2', 'F3 A#3 D4 F4 A#4', 'F3 A#3 D4', 'd', 'F5.2 D5.1 A#4.2 D5.1', 'F4.3 D4.3'],
  ['A2 F2', 'F3 A3 C4 F4 A4', 'F3 A3 C4', 'd', 'C5.3 A4.2 C5.1', 'F4.3 A4.3'],
  ['G2 D2', 'D3 G3 A#3 D4 G4', 'G3 A#3 D4', 'd', 'A#4.2 D5.1 G5.2 F5.1', 'A#4.3 G4.3'],
  ['A2 E2', 'E3 A3 D4 E4 A4/E3 A3 C#4 E4 A4', 'A3 E4', 'a', 'E5.5 r.1', 'A4.4 G4.2'],
  // B: the clouds part, F major
  ['F2 C3', 'F3 A3 C4 F4 A4', 'A3 C4 F4', 'd', 'C5.1 F5.1 A5.1 C6.3', 'A4.6'],
  ['E2 C3', 'E3 G3 C4 E4 G4', 'G3 C4 E4', 'd', 'A#5.2 G5.1 E5.3', 'G4.3 C5.3'],
  ['D2 A2', 'D3 A3 C4 F4 A4', 'A3 C4 F4', 'd', 'F5.2 A5.1 D6.2 C6.1', 'D5.3 A4.3'],
  ['A#2 F2', 'D3 F3 A#3 D4 F4', 'A#3 D4 F4', 'd', 'A#5.2 A5.1 F5.3', 'A#4.6'],
  ['A2 C3', 'F3 A3 C4 F4 A4', 'A3 C4 F4', 'd', 'A5.2 G5.1 F5.2 C5.1', 'C5.3 A4.3'],
  ['C3 G2', 'E3 G3 C4 E4 G4', 'G3 C4 E4', 'd', 'E5.2 G5.1 C6.3', 'G4.3 E4.3'],
  ['G2 D3', 'F3 G3 A#3 D4 F4', 'A#3 D4 F4', 'd', 'A#5.2 A5.1 G5.2 D5.1', 'G4.3 A#4.3'],
  ['A2 E2', 'E3 G3 C#4 E4 A4', 'G3 C#4 E4', 'a', 'C#5.2 E5.1 A5.3', 'A4.3 G4.3'],
  // A': the first tune again, climbing further, and for one bar the minor turns to major
  ['D2 A2', 'D3 A3 D4 F4 A4', 'A3 D4 F4', 'd', 'A4.1 D5.1 E5.1 F5.2 E5.1', 'F4.2 A4.1 D5.3'],
  ['D2 G2', 'D3 G3 A#3 D4 G4', 'A#3 D4 G4', 'd', 'G5.1 A5.1 A#5.1 F5.2 D5.1', 'D5.3 A#4.3'],
  ['D2 A2', 'D3 A3 D4 F4 D5', 'A3 D4 F4', 'd', 'E5.1 F5.1 G5.1 A5.3', 'A4.6'],
  ['C3 G2', 'E3 G3 C4 E4 G4', 'G3 C4 E4', 'd', 'C6.2 A#5.1 G5.2 E5.1', 'G4.3 E4.3'],
  ['A#2 F2', 'F3 A#3 D4 F4 A#4', 'F3 A#3 D4', 'd', 'F5.2 D5.1 A#4.1 D5.1 F5.1', 'D4.3 F4.3'],
  ['A2 F2', 'F3 A3 C4 F4 A4', 'F3 A3 C4', 'd', 'A5.2 F5.1 C5.3', 'A4.3 F4.3'],
  ['G2 A2', 'E3 G3 A#3 D4 G4/E3 G3 C#4 E4 A4', 'G3 E4', 'a', 'A#4.1 D5.1 G5.1 E5.2 C#5.1', 'G4.3 A4.3'],
  ['D2 A2', 'D3 A3 D4 F#4 A4', 'A3 D4 F#4', 'D', 'D5.3 F#5.2 A5.1', 'A4.3 F#4.3'],
  // C: out on the moon path, long notes
  ['A#2 F2', 'F3 A3 D4 F4 A4', 'A3 D4 F4', 'd', 'D6.3 A5.3', 'D5.3 A4.3'],
  ['A2 F2', 'F3 A3 C4 F4 A4', 'A3 C4 F4', 'd', 'C6.2 A5.1 F5.3', 'C5.2 A4.1 F4.3'],
  ['G2 D3', 'F3 A#3 D4 F4 A#4', 'A#3 D4 F4', 'd', 'A#5.3 F5.2 G5.1', 'A#4.3 F4.2 G4.1'],
  ['F2 C3', 'F3 A3 C4 G4 A4', 'A3 C4 F4', 'd', 'A5.3 G5.2 C5.1', 'A4.3 C5.3'],
  ['D#2 A#2', 'G3 A#3 D#4 G4 A#4', 'G3 A#3 D#4', 'e', 'G5.3 A#5.2 G5.1', 'G4.3 A#4.3'],
  ['D2 A#2', 'F3 A#3 D4 F4 A#4', 'F3 A#3 D4', 'd', 'F5.2 G5.1 D5.3', 'F4.2 G4.1 A#4.3'],
  ['E2 A#2', 'E3 G3 A#3 D4 G4', 'G3 A#3 D4', 'd', 'E5.2 G5.1 A#5.3', 'G4.3 D5.3'],
  ['A2 E2', 'E3 G3 D4 E4 A4/E3 G3 C#4 E4 A4', 'G3 E4', 'a', 'A5.2 G5.1 E5.2 C#5.1', 'E4.3 A4.3'],
  // coda: the boat turns round
  ['D2 A2', 'D3 A3 D4 F4 A4', 'A3 D4 F4', 'd', 'D5.6', 'F4.6'],
  ['A#2 F2', 'F3 A3 D4 F4 A4', 'A3 D4 F4', 'd', 'r.6', 'F4.2 A#4.1 D5.3'],
  ['G2 D2', 'D3 G3 A#3 D4 G4', 'G3 A#3 D4', 'd', 'r.6', 'D5.2 A#4.1 G4.3'],
  ['A2 E2', 'E3 A3 D4 E4 A4/E3 A3 C#4 E4 A4', 'A3 E4', 'a', 'r.6', 'A4.6'],
].map(([lo, h, p, s, m, c], i) => { const [a, b] = h.split('/'); return { i, lo: notes(lo), h1: notes(a), h2: notes(b || a), pad: notes(p), s: SCALE[s], mel: line(m), cnt: line(c) }; });
const NB = SCORE.length;
const RIT = { 7: 1.03, 15: 1.03, 23: 1.045, 31: 1.04, 35: 1.05 };                       // the boatman breathes at the phrase ends
const DYN = [.84, .9, .96, .9, .88, .84, .9, .8, .92, .94, 1, .96, .92, 1, .94, .88, .86, .92, .98, 1, .92, .88, .9, .86, 1, .98, .96, .94, .96, .9, .94, .86, .82, .74, .74, .7];
const PAT = {                                                                         // harp figures, indices into the voicing, 6 or 12 per bar
  rock: [0, 2, 3, 4, 3, 2], roll: [0, 1, 2, 3, 4, 3], lilt: [0, 3, 2, 4, 2, 3], wide: [0, 2, 4, 1, 3, 4], thin: [0, -1, 2, 3, -1, 2],
  ripple: [0, -1, 1, -1, 2, -1, 3, 4, 3, 2, 3, 1], bare: [0, -1, 2, -1, 4, -1],
};
const FIG = [['rock', 'roll', 'lilt', 'wide', 'bare'], ['thin', 'rock', 'roll', 'ripple', 'bare'], ['lilt', 'wide', 'rock', 'roll', 'thin'], ['rock', 'ripple', 'wide', 'lilt', 'bare']];
const section = b => b < 8 ? 0 : b < 16 ? 1 : b < 24 ? 2 : b < 32 ? 3 : 4;

const MUSIC = .50;      // the song stays under the sounds of the harbour
const TRIM = { low: .34, harp: .25, box: .27, flute: .215, pad: .074, bell: .155 };
const VOICES = ['low', 'harp', 'box', 'flute', 'pad', 'bell'];                          // the order in which they join
const PAN = { low: -.12, harp: -.34, box: .22, flute: .40, pad: 0, bell: -.5 }, WET = { low: .12, harp: .34, box: .42, flute: .50, pad: .45, bell: .7 };
const SURF = { stone: 'stone', cobble: 'stone', ashlar: 'stone', tile: 'stone', wood: 'wood', pier: 'wood', bridge: 'wood', boat: 'wood', rock: 'rock', grass: 'rock', sand: 'rock' };
const TALK = { fisher: .20, granny: .19, bridge: .23, baker: .15, child: .135, clock: .155, flower: .18, ferry: .19, light: .23, sailor: .165 };   // seconds per syllable
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, ease = (x, a, b) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

export function createAudio(o = {}) {
  const base = o.base || 'assets/audio/', AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext), OAC = typeof window !== 'undefined' && (window.OfflineAudioContext || window.webkitOfflineAudioContext);
  let seed = o.seed || 7; const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const jit = a => 1 + (rnd() * 2 - 1) * a, pick = (n, last) => { let k = rnd() * n | 0; return k === last ? (k + 1) % n : k; };
  let ctx = null, bank = null, buf = null, org = null, inst = null, out, comp, mus, musR, duck, sfxB, amb, rev, strips = {}, volume = o.volume ?? 1, hidden = false, ok = false;
  const stats = { voices: 0, peakVoices: 0, started: 0, dropped: 0 };

  /* ----- loading: fetch and decode need no gesture, so everything is ready before the first touch ----- */
  const decode = (d, ab) => new Promise((res, rej) => { const p = d.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); });
  const ready = !OAC ? Promise.resolve(false) : (async () => {
    try {
      const j = await (await fetch(base + 'bank.json')).json(), d = new OAC(1, 1, 44100), B = {}, O = {};
      await Promise.all(j.files.map(async f => {
        B[f] = await decode(d, await (await fetch(base + f + '.mp3')).arrayBuffer());
        const c = B[f].getChannelData(0), n = Math.min(c.length, B[f].sampleRate * .4 | 0); let m = 0, k = 0;     // the pulse at the head tells how much delay this decoder left
        for (let i = 0; i < n; i++) { const v = Math.abs(c[i]); if (v > m) { m = v; k = i; } } O[f] = k / B[f].sampleRate;
      }));
      inst = {}; for (const [n, e] of Object.entries(j.clips)) if (e.s === 'inst') { const g = n.replace(/\d+$/, ''); (inst[g] ||= []).push({ n, m: e.m }); }
      inst.drop = [74, 81].map(m => ({ n: 'drop' + m, m })); inst.lamp = [67, 76].map(m => ({ n: 'light' + m, m }));
      buf = B; org = O; bank = j.clips; if (ctx) begin(); return true;
    } catch (e) { console.info('audio: not available', e && e.message); return false; }
  })();

  /* ----- graph ----- */
  const G = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const P = (v, to) => { if (!ctx.createStereoPanner) return G(1, to); const p = ctx.createStereoPanner(); p.pan.value = v; p.connect(to); return p; };
  function harbour() {          // impulse response: quay walls first, a diffuse tail that darkens, one slap from the hill
    const sr = ctx.sampleRate, n = sr * 1.7 | 0, b = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let y = 0, z = 0;
      for (let i = 0; i < n; i++) { const t = i / sr, a = clamp(.62 - t * .42, .06, 1), e = Math.min(1, t / .05) * Math.pow(10, -3 * t / 1.75) * (.24 + .10 * Math.exp(-Math.pow((t - .215) / .02, 2))); y += a * ((rnd() * 2 - 1) - y); z += a * (y - z); d[i] = z * e; }
      for (const [t, g] of [[.011, .5], [.019, -.38], [.027, .34], [.038, .27], [.052, -.22], [.071, .17]]) { const k = (t * (c ? 1.07 : .96) + rnd() * .002) * sr | 0; for (let i = -6; i <= 6; i++) d[k + i] += g * .16 * (.5 + .5 * Math.cos(i * Math.PI / 7)); }
      let m = 0; for (let i = 0; i < n; i++) m += d[i]; m /= n; for (let i = 0; i < n; i++) d[i] -= m * Math.min(1, (n - i) / (sr * .1));
      let q = 0; for (let i = 0; i < n; i++) q += d[i] * d[i]; q = .62 / Math.sqrt(q); for (let i = 0; i < n; i++) d[i] *= q;      // fixed energy at any sample rate
    }
    return b;
  }
  function graph() {
    out = G(volume * .80, ctx.destination); comp = ctx.createDynamicsCompressor();     // .80 takes the compressor's built-in make-up gain back out
    comp.threshold.value = -9; comp.knee.value = 6; comp.ratio.value = 8; comp.attack.value = .004; comp.release.value = .2; comp.connect(out);
    duck = G(1, comp); mus = G(o.music ?? MUSIC, duck); sfxB = G(1, comp); amb = G(0, comp);
    const back = G(.9, comp), cv = ctx.createConvolver(); cv.normalize = false; cv.buffer = harbour(); cv.connect(back); rev = G(1, cv); musR = G(o.music ?? MUSIC, rev);
    for (const v of VOICES) { const p = P(PAN[v], mus), g = G(0, p); g.connect(G(WET[v], musR)); strips[v] = { g, on: false }; }
  }

  /* ----- one voice ----- */
  const live = [];
  function play(name, p = {}) {
    const e = bank && bank[name]; if (!e || !ctx) return null;
    const t = Math.max(ctx.currentTime, p.t ?? ctx.currentTime), r = p.rate || 1, b = buf[e.s], s = ctx.createBufferSource(), g = ctx.createGain(), at = org[e.s] + e.t, vol = p.g ?? 1; s.buffer = b; s.playbackRate.value = r; g.gain.value = p.att ? 0 : vol;     // the source may start a sample before the first event
    let len = e.d / r;
    if (e.loop) { s.loop = true; s.loopStart = at; s.loopEnd = at + e.d; len = p.len ?? 4; } else if (p.len) len = Math.min(len, p.len);
    if (p.att) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + p.att); } else g.gain.setValueAtTime(vol, t);
    const rel = p.rel ?? .08; let end = t + len;
    if (e.loop || p.len && p.len < e.d / r) { g.gain.setValueAtTime(vol, Math.max(t + (p.att || 0), t + len)); g.gain.linearRampToValueAtTime(0, Math.max(t + (p.att || 0), t + len) + rel); end = Math.max(t + (p.att || 0), t + len) + rel; }
    s.start(t, e.loop ? at + rnd() * e.d * .9 : at, e.loop ? undefined : e.d); s.stop(end + .02);
    s.connect(g); const ex = []; let head = g;
    if (p.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = p.lp; f.Q.value = .4; g.connect(f); head = f; ex.push(f); }
    if (p.to) head.connect(p.to); else {
      let h = head; if (p.pan && ctx.createStereoPanner) { const q = ctx.createStereoPanner(); q.pan.value = clamp(p.pan, -.9, .9); head.connect(q); h = q; ex.push(q); } h.connect(sfxB);
      if (p.wet) { const w = G(p.wet, rev); h.connect(w); ex.push(w); }
    }
    const v = { s, g, end, pr: p.pr ?? 1, sfx: !p.to }; stats.voices++; stats.started++; stats.peakVoices = Math.max(stats.peakVoices, stats.voices);
    if (v.sfx) live.push(v);
    s.onended = () => { stats.voices--; s.disconnect(); g.disconnect(); for (const x of ex) x.disconnect(); const i = live.indexOf(v); if (i >= 0) live.splice(i, 1); };
    return v;
  }
  function room(pr) {           // at most 36 effect voices: a more important sound takes the place of the least important, oldest one
    if (live.length < 36) return true;
    let k = -1; live.forEach((v, i) => { if (!v.cut && v.pr < pr && (k < 0 || v.pr < live[k].pr)) k = i; }); if (k < 0) { stats.dropped++; return false; }
    const v = live[k], t = ctx.currentTime; v.cut = true; v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, .012); try { v.s.stop(t + .07); } catch (e) { /* already ended */ } return true;
  }
  function tone(kind, m, p = {}) {          // nearest sample, gently transposed
    const L = inst[kind]; let b = L[0]; for (const x of L) if (Math.abs(x.m - m) < Math.abs(b.m - m)) b = x;
    return play(b.n, { ...p, rate: Math.pow(2, (m - b.m) / 12) * (p.rate || 1) });
  }

  /* ----- music ----- */
  let woke = -9e9, layers = clamp(o.layers ?? 1, 0, 6), mood = 1, bar = o.bar || 0, pass = o.pass || 0, next = -1, tied = {}; const heard = [];
  function schedule(t0) {
    const B = SCORE[bar], S = section(bar), L = BAR * (RIT[bar] || 1), e8 = L / 6, d = DYN[bar], f = pass % 4, on = k => layers >= k + 1;
    VOICES.forEach((v, k) => { const s = strips[v], w = on(k); if (s.on !== w) { s.on = w; const g = s.g.gain; g.cancelScheduledValues(t0); g.setValueAtTime(w ? .0001 : 1, t0); g.linearRampToValueAtTime(w ? 1 : 0, t0 + (w ? BAR * 1.0 : BAR * .5)); } });
    const N = (v, m, x, len, g, more) => tone(v, m, { t: Math.max(t0, t0 + x * e8 + (x ? (rnd() - .5) * .018 : 0)), g: TRIM[v] * d * g * jit(.09), len, to: strips[v].g, ...more });
    if (on(0)) { N('low', B.lo[0], 0, e8 * 3.1, 1, { rel: .5 }); N('low', B.lo[1], 3, e8 * 2.8, .66, { rel: .5 }); if (mood >= 4 && bar % 2) N('low', B.lo[0] + 12, 5, e8 * .9, .4, { rel: .3 }); }
    if (on(1)) {
      let F = PAT[FIG[f][S]]; if (mood >= 4 && S !== 4 && F.length === 6 && bar % 4 === 3) F = PAT.ripple; if (mood === 3 && F === PAT.rock) F = PAT.wide;
      const st = 6 / F.length; F.forEach((k, i) => { if (k < 0) return; const x = i * st, v = x < 3 ? B.h1 : B.h2; N('harp', v[k], x, Math.max(1.0, L - x * e8 + .12), (i === 0 ? 1.12 : x === 3 ? .98 : .74) * (st < 1 && i % 2 ? .75 : 1) * (v[k] > 66 ? .86 : 1), { rel: .55 }); });
    }
    const lead = f % 2 && on(3) && S < 2 ? 'flute' : 'box';                            // odd passes hand the tune to the flute
    const sing = (v, M, g, oct = 0, sparse) => { let x = 0; for (const [m, l] of M) { if (m && !(sparse && x !== 0 && x !== 3)) N(v, m + oct, x, v === 'flute' ? Math.min(3.1, l * e8 * .97) : Math.max(1.5, l * e8 + .5), g * (x === 0 ? 1.06 : x === 3 ? 1 : .86), v === 'flute' ? { att: .03, rel: .16 } : { rel: .5 }); x += l; } };
    if (on(2)) {
      if (lead === 'box') { sing('box', B.mel, 1, 0, f === 3 && S === 0); if (f === 2 && S !== 3 || mood >= 4 && S === 1) sing('harp', B.mel, .42, -12); }
      else [2, 5].forEach((x, i) => N('box', B[i ? 'h2' : 'h1'][3 + i] + 12, x, 1.4, .36, { rel: .5 }));                        // the box only answers
    }
    if (on(3)) sing('flute', lead === 'flute' ? B.mel : B.cnt, lead === 'flute' ? 1 : .74);
    if (on(4)) for (const m of B.pad) { if ((tied[m] || 0) > t0 + .05) continue; let n = 1; while (bar + n < NB && n < 6 && SCORE[bar + n].pad.includes(m)) n++; const len = n * BAR; tied[m] = t0 + len; tone('pad', m, { t: t0, g: TRIM.pad * jit(.05), att: .8, len, rel: 1.1, to: strips.pad.g }); }
    if (on(5) && (mood >= 4 || bar % 2 === 0)) { const hi = B.h1[bar % 4 === 0 ? 4 : 3] + 12; N('bell', hi > 84 ? hi - 12 : hi, bar % 4 === 2 ? 3 : 0, 3, .9, { rel: .4 }); }
    heard.push({ t: t0, e: t0 + L, b: bar }); if (heard.length > 4) heard.shift();
    if (++bar >= NB) { bar = 0; pass++; } return t0 + L;
  }
  function pump(until) { if (!ok) return; if (next < 0) next = ctx.currentTime + .5; if (next < ctx.currentTime) { next = ctx.currentTime + .08; tied = {}; } while (next < until) next = schedule(next); }
  const now = () => { const t = ctx.currentTime; for (const h of heard) if (t < h.e) return SCORE[h.b]; return SCORE[0]; };
  const deg = (i, b = now()) => 60 + b.s[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5);       // i-th step of the scale that is sounding, 0 = D4
  function dip(to, down, hold, up) { const t = ctx.currentTime; for (const g of [duck.gain, musR.gain]) { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + down); g.setValueAtTime(to, t + down + hold); g.linearRampToValueAtTime(1, t + down + hold + up); } }

  /* ----- sound effects ----- */
  const ear = { x: -20, z: 26, yaw: null }, last = {}; let busy = 0, lampT = 0, sk = -1;
  const place = p => {          // optional world position -> loudness, side, distance dulling
    if (p.x == null || p.z == null) return { k: p.gain ?? 1, pan: p.pan || 0, lp: 0, far: 0 };
    const dx = p.x - ear.x, dz = p.z - ear.z, d = Math.hypot(dx, dz), s = ear.yaw == null ? 0 : (dx * Math.cos(ear.yaw) - dz * Math.sin(ear.yaw)) / (d + 4);
    return { k: (p.gain ?? 1) / Math.sqrt(1 + (d / 14) ** 2), pan: p.pan ?? s * .7, lp: d > 16 ? clamp(9000 - d * 95, 1500, 9000) : 0, far: clamp(d / 60, 0, 1) };
  };
  const FX = {
    tap: (p, q, t) => play('tap' + (sk = pick(3, sk)), { t, g: .42 * q.k, rate: jit(.05), wet: .12, pr: 1 }),
    step(p, q, t) { const s = SURF[p.surface] || 'stone', k = last[s] = pick(4, last[s]); play(s + k, { t, g: { stone: .21, wood: .21, rock: .22 }[s] * q.k * jit(.16), rate: jit(.07), pan: q.pan + (last.foot = -(last.foot || .06)), wet: s === 'wood' ? .05 : .09, pr: 0 }); },
    drop(p, q, t) { let i = Math.max(0, p.step ?? 0); if (i > 8) i = 4 + (i - 4) % 5; const m = deg(i + 3); tone('drop', m, { t, g: .20 * q.k * (m > 82 ? .8 : 1), wet: .30, pan: q.pan + (rnd() - .5) * .3, pr: 1 }); if (i >= 4 && i % 5 === 4) tone('harp', deg(i - 2), { t: t + .06, g: .10 * q.k, wet: .3, pr: 1 }); },
    light(p, q, t) {            // always climbing: two voices an octave-pair apart fade in below and out above
      busy = busy * Math.exp(-(t - lampT) / .5) + 1; lampT = t; const k = q.k * .26 / Math.sqrt(busy), i = p.i ?? 0;
      for (const n of busy > 4 ? [i % 10] : [i % 10, (i + 5) % 10]) tone('lamp', deg(n), { t, g: k * Math.pow(Math.sin(Math.PI * (n + .7) / 10.4), .8), wet: .26, len: busy > 4 ? .5 : 0, rel: .25, pan: q.pan + (((i * 5) % 7) / 7 - .43) * .5, lp: q.lp, pr: 0 });
    },
    window: (p, q, t) => FX.light({ ...p, i: (p.i ?? pick(5)) * 2 }, { ...q, k: q.k * .8 }, t),
    pour(p, q, t) { play('pour', { t, g: .26 * q.k, wet: .22, rate: jit(.03) }); tone('lamp', deg(4), { t: t + 1.15, g: .16 * q.k, wet: .3 }); },
    door(p, q, t) { play('door' + (last.door = pick(2, last.door)), { t, g: .30 * q.k, pan: q.pan, wet: .18, rate: jit(.05), lp: q.lp, pr: 1 }); },
    chord(t, k, up = 0, gap = .075, src = now()) { src.h1.concat(src.h1[1] + 24).forEach((m, i) => tone('harp', m + up, { t: t + i * gap, g: k * (.72 + .06 * i), wet: .34, pan: -.25 + i * .09, pr: 2 })); },
    receive(p, q, t) { play('tap1', { t, g: .20 * q.k, wet: .1 }); [2, 4].forEach((n, i) => tone('harp', deg(n), { t: t + .08 + i * .15, g: .14 * q.k, wet: .3, pr: 2 })); },
    deliver(p, q, t) { FX.chord(t, .125 * q.k); [4, 6, 7].forEach((n, i) => tone('box', deg(n + 1), { t: t + .42 + i * .19, g: .15 * q.k, wet: .4, pan: .15, pr: 2 })); tone('bell', deg(8), { t: t + 1.02, g: .15 * q.k, wet: .5, pr: 2 }); },
    gift(p, q, t) { [2, 4, 5, 7, 9].forEach((n, i) => tone('box', deg(n), { t: t + i * .135, g: (.115 + .010 * i) * q.k, wet: .42, pan: -.2 + i * .1, pr: 2 })); tone('bell', deg(7), { t: t + .72, g: .14 * q.k, wet: .55, pr: 2 }); tone('bell', deg(9), { t: t + .98, g: .10 * q.k, wet: .6, pr: 2 }); tone('pad', deg(2), { t, g: .05 * q.k, att: .5, len: 1.4, rel: 1.2, wet: .4 }); },
    stage(p, q, t) { dip(.55, .3, 1.6, 2.2); FX.chord(t, .17 * q.k, 0, .11); FX.chord(t + .62, .13 * q.k, 12, .11); tone('bell', deg(5), { t: t + 1.3, g: .18 * q.k, wet: .6, pr: 3 }); tone('bell', deg(8), { t: t + 1.75, g: .12 * q.k, wet: .6, pr: 3 }); },
    boatHome(p, q, t) {         // a small ship's bell out on the water, then the bow cutting home
      const m = deg(3) - 0, far = { lp: 2600, wet: .75, pan: q.pan || .25, pr: 3 }; [0, .46, 1.62, 2.08].forEach((x, i) => tone('bell', m, { t: t + x, g: (i % 2 ? .18 : .25) * q.k, ...far }));
      play('swish', { t: t + .7, g: .20 * q.k, lp: 2400, wet: .3, pan: (q.pan || .25) * .6, pr: 2 }); play('rope0', { t: t + 2.9, g: .09 * q.k, lp: 1800, wet: .3, pan: q.pan, pr: 1 });
    },
    bridgeDown(p, q, t) {       // opts.dur: seconds until the deck lands
      const d = p.dur ?? 3.2; play('chain', { t, g: .20 * q.k, att: .15, len: Math.max(.3, d - .1), rel: .12, wet: .16, pan: q.pan, pr: 2 }); play('groan0', { t: t + .1, g: .25 * q.k, wet: .2, pan: q.pan, pr: 2 }); if (d > 2) play('groan1', { t: t + d * .54, g: .28 * q.k, wet: .2, pan: q.pan, pr: 2 });
      play('thud', { t: t + d, g: .50 * q.k, wet: .22, pan: q.pan, pr: 3 }); play('wood1', { t: t + d + .34, g: .10 * q.k, rate: .8, wet: .1, pr: 2 });
    },
    bell(p, q, t) { const n = p.n ?? 1, gap = p.gap ?? 2.9; dip(.62, .3, 1.5 + (n - 1) * gap, 3); for (let i = 0; i < n; i++) play('tower50', { t: t + i * gap, g: .40 * q.k * (i ? .9 : 1), wet: .35, pan: q.pan, lp: q.lp, pr: 3 }); },
    clock(p, q, t) { for (let i = 0; i < (p.n ?? 6); i++) play('tap' + (i % 2 ? 0 : 1), { t: t + i * .652, g: .20 * q.k, rate: i % 2 ? .72 : .80, wet: .22, pan: q.pan, pr: 2 }); },
    cat(p, q, t) { play('cat' + (last.cat = p.kind ?? pick(3, last.cat)), { t, g: .20 * q.k, rate: jit(.06), wet: .16, pan: q.pan, lp: q.lp, pr: 2 }); },
    gull(p, q, t) { play('gull' + (last.gull = pick(2, last.gull)), { t, g: .085 * q.k, rate: jit(.06), wet: .8, pan: q.pan || (rnd() - .5) * 1.1, lp: 2200, pr: 1 }); },
    splash(p, q, t) { play(p.small ? 'plop' : 'splash0', { t, g: .28 * q.k, rate: jit(.08), wet: .16, pan: q.pan, lp: q.lp, pr: 1 }); },
    toro(p, q, t) { play('plop', { t, g: .20 * q.k, rate: jit(.1), wet: .18, pan: q.pan, pr: 1 }); const n = last.toro = ((last.toro ?? -1) + 1) % 8; tone('lamp', deg(n), { t: t + .22, g: .17 * q.k, wet: .42, pan: q.pan, pr: 1 }); },
    ferryOar(p, q, t) { play('oar' + (last.oar = pick(2, last.oar)), { t, g: .27 * q.k, rate: jit(.05), wet: .10, pan: (last.side = -(last.side || .28)), pr: 1 }); },
    ferry(p, q, t) { play('wood0', { t, g: .22 * q.k, rate: .84, wet: .08 }); play('rope2', { t: t + .25, g: .16 * q.k, wet: .1 }); play('plop', { t: t + .5, g: .17 * q.k, wet: .1 }); },
    lighthouse(p, q, t) {       // the lens starts to turn: a low hum opens into D major while the song holds its breath
      dip(.08, 1.1, 5.2, 4); const f = ctx.createBiquadFilter(), g = G(1, sfxB); f.type = 'lowpass'; f.Q.value = .5; f.frequency.setValueAtTime(170, t); f.frequency.exponentialRampToValueAtTime(420, t + 1.4); f.frequency.exponentialRampToValueAtTime(3600, t + 3.0); f.connect(g); const w = G(.5, rev); g.connect(w);
      const end = []; [[38, 0, .50], [38, 1.7, .46], [45, 1.75, .34]].forEach(([m, x, a]) => tone('low', m, { t: t + x, g: a * .48 * q.k, att: .5, to: g }));
      [[50, 0, .17, 1.2], [57, .3, .13, 1.3], [62, 1.6, .11, .9], [66, 1.8, .10, .9], [69, 2.0, .09, .9], [74, 2.2, .06, 1], [76, 2.5, .035, 1.2]].forEach(([m, x, a, at]) => end.push(tone('pad', m, { t: t + x, g: a * q.k, att: at, len: 6.0 - x, rel: 2.4, to: f })));
      [50, 57, 62, 66, 69, 74, 78].forEach((m, i) => tone('harp', m, { t: t + 2.55 + i * .10, g: (.10 + .008 * i) * q.k, wet: .4, pan: -.3 + i * .1, pr: 3 })); [[74, 3.3, .17], [81, 3.85, .12], [78, 4.6, .09]].forEach(([m, x, a]) => tone('bell', m, { t: t + x, g: a * q.k, wet: .6, pr: 3 }));
      const e = end.reduce((a, v) => v && (!a || v.end > a.end) ? v : a, null); if (e) { const d = e.s.onended; e.s.onended = () => { d(); f.disconnect(); g.disconnect(); w.disconnect(); }; }
    },
    finale(p, q, t) { dip(.5, .6, 3.2, 3); FX.chord(t, .15 * q.k, 0, .12); FX.chord(t + .8, .14 * q.k, 12, .12); [5, 7, 9, 8].forEach((n, i) => tone('bell', deg(n), { t: t + 1.6 + i * .33, g: .14 * q.k, wet: .6, pan: -.4 + i * .27, pr: 3 })); },
    talk(p, q, t) {             // murmured syllables: who = colour of the voice, mood = shape of the sentence
      const w = TALK[p.who] ? p.who : 'sailor', gap = TALK[w], n = p.n ?? 4 + (rnd() * 3 | 0), M = p.mood || 'say'; let k = -1, x = 0;
      for (let i = 0; i < n; i++) {
        const u = n > 1 ? i / (n - 1) : 1; k = pick(5, k); let s = { say: 2.2 * Math.sin(u * 2.6) - 2.2 * u, ask: -1.2 + 5.2 * u * u * u + .8 * Math.sin(i * 2.1), happy: 3.0 + 2.4 * Math.sin(i * 1.9 + .6), thanks: 2.6 * Math.cos(u * 3.1) + .8, wonder: 3.6 * Math.sin(u * 3.1) + .5 }[M] ?? 0;
        s += (rnd() - .5) * 1.4; const lastOne = i === n - 1; const hold = gap * (rnd() < .16 ? 1.75 : 1) * jit(.12); play(w + k, { t: t + x, len: Math.min(.3, hold * .80), rel: .045, g: .155 * q.k * (lastOne ? .85 : 1) * jit(.12), rate: Math.pow(2, s / 12) * (lastOne ? .93 : 1), wet: .10, pan: q.pan, lp: q.lp, pr: 2 }); x += hold;
      }
    },
  };
  FX.fleet = FX.boatHome; FX.oar = FX.ferryOar; FX.water = FX.splash;
  const PRI = { step: 0, light: 0, window: 0, tap: 1, drop: 1 }, MIN = { step: .09, light: .028, drop: .035, tap: .05, door: .12, gull: .8, cat: .25, talk: .25, splash: .08, toro: .06, ferryOar: .3, deliver: .3, gift: .3, bell: .5, boatHome: .6, bridgeDown: 1, lighthouse: 4, stage: 1, finale: 2 };
  function sfx(name, p = {}) {
    if (!ok || hidden || ctx.state !== 'running' && !o.ctx && performance.now() - woke > 800 || name === 'chord' || typeof FX[name] !== 'function') return; if (typeof p !== 'object' || !p) p = {};
    const c = ctx.currentTime, t = Math.max(c, p.t ?? c) + .004; if (t - (last['@' + name] ?? -9) < (MIN[name] ?? .04)) return; if (!room(PRI[name] ?? 2)) return; last['@' + name] = t; FX[name](p, place(p), t);
  }

  /* ----- the air of the place ----- */
  const air = {}; let airT = -1, creakT = 6;
  function beginAir() {
    const mk = (n, pans, lpf) => { const g = G(0, amb), s = pans.map(pan => { const e = bank[n], x = ctx.createBufferSource(); x.buffer = buf[e.s]; x.loop = true; x.loopStart = org[e.s] + e.t; x.loopEnd = x.loopStart + e.d; x.playbackRate.value = pan < 0 ? .97 : 1.02; x.connect(P(pan, g)); x.start(ctx.currentTime, x.loopStart + e.d * (.13 + .5 * (pan > 0))); return x; }); air[n] = { g, s, v: 0 }; };
    mk('surf', [-.6, .6]); mk('wind', [-.35]); mk('quay', [-.5, .5]); mk('pier', [-.45, .45]); mk('fount', [.1]);
    amb.gain.setValueAtTime(0, ctx.currentTime); amb.gain.linearRampToValueAtTime(1, ctx.currentTime + 3); blend(true);
  }
  function mix(x, z) {
    const isl = 1 - ease(Math.hypot(x - 58, z - 32), 11, 20), onPier = Math.max((1 - ease(Math.abs(x + 20), 2.5, 6)), 1 - ease(Math.abs(x - 28.2), 2.5, 6)) * ease(z, 5, 9) * (1 - ease(z, 30, 36)), up = 1 - ease(z, -15, -10), edge = Math.exp(-Math.max(0, 6 - z) / 7) * (1 - isl), canal = 1 - ease(Math.abs(x + 3), 2.5, 9), sea = ease(z, 7, 14) * (1 - onPier) * (1 - isl), f = Math.hypot(x - 13.5, z + 4.2);
    return { surf: .040 + .075 * isl + .045 * sea + .030 * onPier - .012 * up, wind: .020 + .055 * up + .040 * isl + .018 * onPier, quay: .115 * Math.max(edge * (1 - .55 * onPier), canal * .6 * (1 - up)) * (1 - .4 * sea) + .085 * isl, pier: .16 * onPier + .06 * sea, fount: .105 / (1 + (f / 3.4) ** 2) * (1 - ease(f, 14, 26)) };
  }
  function blend(now_) { const m = mix(ear.x, ear.z), t = ctx.currentTime; for (const k in air) { const v = Math.max(0, m[k]); if (Math.abs(v - air[k].v) < .0015 && !now_) continue; air[k].v = v; if (now_) air[k].g.gain.setValueAtTime(v, t); else air[k].g.gain.setTargetAtTime(v, t, .5); } }
  function ambience(w) { if (!w || w.x == null) return; ear.x = w.x; ear.z = w.z; if (w.yaw != null) ear.yaw = w.yaw; if (!ok) return; const t = ctx.currentTime; if (t - airT > .25 || t < airT) { airT = t; blend(false); } }
  function creaks(dt) { creakT -= dt; if (creakT > 0) return; creakT = 5 + rnd() * 9; const m = mix(ear.x, ear.z), k = clamp((m.pier + m.quay) / .16, 0, 1); if (k > .12 && room(0)) play('rope' + (last.rope = pick(3, last.rope)), { g: (.020 + .035 * rnd()) * k, rate: jit(.1), pan: rnd() * 1.4 - .7, lp: 1700, wet: .22, pr: 0 }); }

  /* ----- life cycle ----- */
  function begin() { if (ok || !ctx || !bank) return; ok = true; beginAir(); if (o.ctx) next = o.start ?? .2; }
  function unlock() {           // safe to call on every touch
    if (!ctx) { if (!AC) return; try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { return; } api.ctx = ctx; graph(); const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0); begin(); }
    if (ctx.state !== 'running' && !hidden) { woke = performance.now(); const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); }
  }
  function suspend() { hidden = true; if (ctx && ctx.state === 'running') { const p = ctx.suspend(); if (p && p.catch) p.catch(() => {}); } }
  function resume() { hidden = false; if (!ctx) return; const t = ctx.currentTime; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(volume * .80, t + .5); if (ctx.state !== 'running') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } }   // if iOS refuses here, the next touch does it
  function setVolume(v) { volume = clamp(v, 0, 1); if (ctx) out.gain.setTargetAtTime(volume * .80, ctx.currentTime, .06); }
  function update(dt) { if (!ok || hidden || ctx.state !== 'running') return; pump(ctx.currentTime + 1.1); creaks(dt); }     // more than a second ahead: a dropped frame never breaks the song
  const api = { ctx: null, ready, stats, unlock, sfx, ambience, update, suspend, resume, setVolume, setLayers(n) { layers = clamp(Math.round(n) || 0, 0, 6); }, stage(n) { mood = clamp(n | 0, 1, 4); }, get layers() { return layers; }, get bar() { return ctx && heard.length ? SCORE.indexOf(now()) : 0; }, names: Object.keys(FX).filter(k => k !== 'chord') };
  if (o.ctx) { ctx = api.ctx = o.ctx; graph(); api._strips = strips; api._air = air; api._pump = pump; api._mix = mix; api._creak = creaks; ready.then(begin); }
  else if (typeof window !== 'undefined') {
    for (const e of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(e, unlock, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => document.hidden ? suspend() : resume()); window.addEventListener('pagehide', suspend); window.addEventListener('pageshow', () => { if (!document.hidden && hidden) resume(); });
  }
  return api;
}
