/* ============================================================
   8. おと
   曲と楽器の音は snd/ の録音（ハープ・チェレスタ・フルート・弦・ホルンほか）。
   飾りがふえるたびに楽器がひとつ加わり、集めた雲の音が伴奏にまざる。
   火・風・鳥・動物の声は、その場で合成。録音が届く前や届かないときは、曲も合成で鳴らす
   ============================================================ */
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28], midi = (n) => 440 * pow(2, (n - 69) / 12), MV = ['glock', 'bell', 'reed', 'bubble', 'horn', 'marimba'];
function makeSound(ac) {
  const o = {}, master = ac.createGain(), comp = ac.createDynamicsCompressor(), lp = ac.createBiquadFilter(), music = ac.createGain(), sfx = ac.createGain(), send = ac.createGain(), conv = ac.createConvolver();
  master.gain.value = .74; comp.threshold.value = -20; comp.knee.value = 18; comp.ratio.value = 5; comp.attack.value = .005; comp.release.value = .24; lp.type = 'lowpass'; lp.frequency.value = 6600; lp.Q.value = .3; music.gain.value = .5; sfx.gain.value = .8; send.gain.value = .3;
  const L = floor(ac.sampleRate * 2.2), ir = ac.createBuffer(2, L, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < L; i++) { y += ((random() * 2 - 1) - y) * .26; d[i] = y * pow(1 - i / L, 3) * .55; } } conv.buffer = ir;
  music.connect(lp); sfx.connect(lp); music.connect(send); sfx.connect(send); send.connect(conv); conv.connect(lp); lp.connect(comp); comp.connect(master); master.connect(ac.destination);
  const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); { const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; }
  const osc = (type, f, t, dur, g, bus, att = .006, bend = 0, bt = .1) => { const os = ac.createOscillator(), gn = ac.createGain(); os.type = type; os.frequency.setValueAtTime(f, t); if (bend) os.frequency.exponentialRampToValueAtTime(max(20, f * bend), t + bt); gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(g, t + att); gn.gain.exponentialRampToValueAtTime(.0004, t + dur); os.connect(gn); gn.connect(bus); os.start(t); os.stop(t + dur + .03); };
  const noise = (t, dur, g, freq, q, bus, type = 'bandpass', att = .01, f2 = 0) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), gn = ac.createGain(); s.buffer = nb; s.loop = true; f.type = type; f.frequency.setValueAtTime(freq, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur * .7); f.Q.value = q; gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(g, t + att); gn.gain.exponentialRampToValueAtTime(.0004, t + dur); s.connect(f); f.connect(gn); gn.connect(bus); s.start(t, random()); s.stop(t + dur + .03); };
  const VO = {
    bell: (f, t, g, b) => { osc('sine', f, t, 1.3, g * .7, b); osc('sine', f * 2, t, .8, g * .22, b); osc('sine', f * 3.01, t, .35, g * .08, b); },
    glock: (f, t, g, b) => { osc('sine', f * 2, t, 1, g * .5, b); osc('sine', f, t, .7, g * .25, b); osc('sine', f * 5.4, t, .1, g * .04, b); },
    marimba: (f, t, g, b) => { osc('sine', f, t, .5, g * .85, b); osc('sine', f * 4, t, .1, g * .13, b, .003); },
    reed: (f, t, g, b) => { osc('triangle', f, t, .42, g * .5, b, .03); osc('sine', f * 2, t, .3, g * .12, b, .03); },
    bubble: (f, t, g, b) => { osc('sine', f * .8, t, .18, g * .7, b, .008, 1.8, .12); osc('sine', f * 1.2, t + .08, .15, g * .35, b, .008, 1.6, .1); },
    horn: (f, t, g, b) => { osc('triangle', f, t, .6, g * .45, b, .05); osc('sine', f * 1.5, t, .45, g * .15, b, .06); },
  };
  const pad = (f, t, dur, g, b = music) => { for (const q of [-4, 4]) { const os = ac.createOscillator(), gn = ac.createGain(), fl = ac.createBiquadFilter(); os.type = 'triangle'; os.frequency.value = f; os.detune.value = q; fl.type = 'lowpass'; fl.frequency.value = 900; gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(g, t + dur * .35); gn.gain.setValueAtTime(g, t + dur * .65); gn.gain.linearRampToValueAtTime(0, t + dur * 1.15); os.connect(fl); fl.connect(gn); gn.connect(b); os.start(t); os.stop(t + dur * 1.2); } };
  const now = () => ac.currentTime, F = 65;
  o.burn = (k = 1) => { const t = now(); noise(t, .75, .15 * k, 260, .5, sfx, 'lowpass', .05, 620); noise(t, .45, .045 * k, 900, .6, sfx, 'bandpass', .06); osc('sine', 88, t, .4, .16 * k, sfx, .03, 1.35, .3); };
  o.fill = (i) => { const t = now() + .05; VO.marimba(midi(F - 12 + PENTA[min(12, i)]), t, .4, sfx); VO.glock(midi(F - 12 + PENTA[min(12, i)]), t + .09, .16, sfx); };
  o.wake = () => { const t = now(); [0, 4, 7, 12, 16].forEach((n, i) => VO.bell(midi(F + n), t + i * .09, .24, sfx)); osc('sine', 300, t, .5, .14, sfx, .05, 1.9, .4); };
  o.lift = () => { const t = now(); noise(t, 1.6, .10, 300, .5, sfx, 'lowpass', .5, 1000); PENTA.slice(0, 10).forEach((n, i) => VO.glock(midi(F - 12 + n), t + .1 + i * .07, .18, sfx)); [53, 60, 65, 69].forEach((m) => pad(midi(m), t, 2, .05, sfx)); };
  o.grab = (i = 0) => { const t = now(); osc('sine', 340, t, .18, .16, sfx, .012, 1.6, .12); VO.marimba(midi(F + PENTA[min(12, i)]), t + .03, .26, sfx); };
  o.collect = (m, i = 0) => { const t = now(), n = F + PENTA[i % 11]; osc('sine', 420, t, .2, .16, sfx, .01, .6, .14); VO[MV[m]](midi(n), t + .04, .42, sfx); VO.glock(midi(n + 7), t + .12, .14, sfx); };
  o.deco = (d) => { const t = now(); const r = [0, 2, 4, 5, 7, 9, 12][d % 7]; [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => { VO.glock(midi(F - 12 + n + (r > 5 ? 0 : r)), t + i * .075, .2, sfx); }); [53, 57, 60, 65].forEach((m) => VO.horn(midi(m + 12), t + .52, .17, sfx)); [65, 69, 72, 77].forEach((m) => VO.bell(midi(m), t + .52, .16, sfx)); noise(t + .2, 1, .05, 500, .5, sfx, 'lowpass', .3, 1400); };
  o.rush = () => { const t = now(); noise(t, 3, .12, 240, .5, sfx, 'lowpass', 1.2, 1300); PENTA.forEach((n, i) => VO.glock(midi(F - 12 + n), t + .25 + i * .13, .1 + i * .008, sfx)); };
  o.sunrise = () => { const t = now(); [[0, [41, 53, 60, 65]], [2.6, [46, 53, 62, 65]], [5.2, [48, 55, 64, 67]], [7.8, [41, 53, 65, 69, 72, 77]]].forEach(([d, c], j) => c.forEach((m) => pad(midi(m), t + d, j === 3 ? 5 : 2.8, .035 + j * .012, sfx))); for (let i = 0; i < 16; i++) VO.glock(midi(F + PENTA[i % 12]), t + 7.8 + i * .09, .13, sfx); [65, 69, 72, 77].forEach((m) => VO.bell(midi(m), t + 7.8, .2, sfx)); };
  o.chirp = (i = 0) => { const t = now(), f = 1150 + (i % 5) * 130; for (let j = 0; j < 2 + i % 2; j++) osc('sine', f, t + j * .11, .09, .085, sfx, .012, 1.35, .05); };
  o.flap = () => noise(now(), .22, .03, 500, .7, sfx, 'bandpass', .06);
  o.hop = (i = 0) => { osc('sine', midi(67 + PENTA[i % 10] * .5), now(), .22, .24, sfx, .01, 1.8, .16); };
  o.land = () => { const t = now(); osc('sine', 120, t, .34, .34, sfx, .006, .55, .2); noise(t, .3, .06, 380, .6, sfx, 'lowpass', .02); osc('sine', 100, t + .5, .22, .16, sfx, .006, .6, .15); };
  o.voiceAnimal = (idx) => { const t = now(), f = [880, 330, 700, 420, 460, 640, 240, 300, 1040, 380, 260, 560][idx % 12]; osc('triangle', f, t, .16, .14, sfx, .02, 1.22, .08); osc('triangle', f * 1.18, t + .14, .18, .12, sfx, .02, .86, .14); };
  o.leaf = (i = 0) => { o.cloth(); VO.glock(midi(72 + [0, 4, 7, 9, 12][i % 5]), now() + .1, .1, sfx); };
  o.sprout = () => { const t = now(); osc('sine', 520, t, .16, .12, sfx, .01, 1.9, .12); VO.glock(midi(77 + pick([0, 2, 4, 7, 9])), t + .08, .14, sfx); };
  // 谷のくらしの音：木・布・金属の小さな音だけ。汽笛もやわらかい木の笛
  o.lamp = (i) => { const t = now(), n = midi(65 + PENTA[i % 13]); VO.bell(n, t, .26, sfx); VO.marimba(n, t, .12, sfx); };
  o.house = (i, first) => { const t = now(), n = F - 12 + PENTA[i % 11]; VO.marimba(midi(n), t, .3, sfx); if (first) { VO.glock(midi(n + 12), t + .1, .15, sfx); VO.glock(midi(n + 16), t + .2, .12, sfx); } };
  o.mill = () => { const t = now(); noise(t, 1.9, .10, 260, .5, sfx, 'lowpass', .5, 900); PENTA.slice(0, 8).forEach((n, i) => VO.glock(midi(F + n), t + .1 + i * .085, .085, sfx)); };
  o.train = () => { const t = now(); for (const [d, l] of [[0, .22], [.32, .6]]) for (const [f, g] of [[440, .10], [523.3, .085], [349.2, .06]]) { osc('triangle', f, t + d, l, g, sfx, .05, 1.015, .08); osc('sine', f * 2, t + d, l * .7, g * .16, sfx, .06); } for (let i = 0; i < 4; i++) noise(t + 1.0 + i * .19, .13, .05, 420, .8, sfx, 'lowpass', .02); };
  o.boat = (i) => { const t = now(); VO.bell(midi(i ? 72 : 69), t, .24, sfx); VO.bell(midi(i ? 77 : 74), t + .22, .2, sfx); noise(t, 1.2, .05, 420, .6, sfx, 'lowpass', .3, 800); };
  o.cloth = () => { const t = now(); for (let i = 0; i < 3; i++) noise(t + i * .13, .17, .42 - i * .09, 520 + i * 120, .7, sfx, 'bandpass', .03); };
  o.sheep = (i = 0) => { const t = now(), f = 300 + (i % 4) * 34; for (let j = 0; j < 5; j++) osc('triangle', f * (1 + (j % 2) * .05), t + j * .07, .11, .085, sfx, .02, .96, .06); };
  o.water = () => { const t = now(); osc('sine', 420, t, .16, .16, sfx, .008, 1.9, .10); osc('sine', 620, t + .11, .13, .10, sfx, .008, 1.7, .09); };
  o.cotton = (n = 0) => { const t = now(); osc('sine', 250, t, .22, .16, sfx, .02, 1.5, .16); VO.reed(midi(F + PENTA[n % 11]), t + .05, .2, sfx); };
  o.seed = () => { const t = now(); [12, 9, 7, 4].forEach((n, i) => VO.glock(midi(F + n), t + i * .1, .09, sfx)); };
  o.stitch = (k, m = 0) => VO[MV[m]](midi(F + PENTA[k % 11]), now(), .17, sfx);
  o.poof = () => { const t = now(); osc('sine', 180, t, .4, .22, sfx, .02, .6, .3); noise(t, .6, .07, 340, .5, sfx, 'lowpass', .08); };
  o.twinkle = () => VO.glock(midi(77 + pick(PENTA.slice(0, 8))), now(), .09, sfx);
  o.fanfare = () => { const t = now(); [[0, 65], [0, 69], [.17, 72], [.34, 77], [.51, 81], [.51, 72], [.78, 84], [.78, 77], [.78, 69]].forEach(([d, m]) => { VO.horn(midi(m - 12), t + d, .24, sfx); VO.bell(midi(m), t + d, .15, sfx); }); };
  o.night = () => { const t = now(); [84, 81, 77, 74, 72, 69, 65].forEach((m, i) => VO.glock(midi(m), t + i * .34, .11, sfx)); };
  /* 曲：ゆれる3拍子。8小節 × 8分音符6つ */
  const ROOT = [41, 40, 38, 45, 46, 45, 43, 48], CH = [[65, 69, 72], [64, 67, 72], [62, 65, 69], [64, 69, 72], [62, 65, 70], [65, 69, 72], [62, 67, 70], [64, 67, 70]], _ = 0;
  const SONG = [72, _, _, 69, _, 72, 76, _, 74, 72, _, _, 74, _, _, 69, _, 74, 72, _, _, _, _, _, 70, _, 72, 74, _, 77, 72, _, _, 69, _, _, 70, _, 69, 67, _, 70, 72, _, _, _, _, _], SONG2 = [77, _, _, 76, _, 77, 79, _, 77, 76, _, _, 77, _, _, 74, _, 77, 76, _, _, 72, _, _, 74, _, 77, 82, _, 81, 81, _, 79, 77, _, _, 74, _, 77, 79, _, 81, 77, _, _, _, _, _];
  o.step = (mode, st, t, d, lv, mem) => {
    const s = st % 48, bar = floor(s / 6), q = s % 6, ch = CH[bar], hum = 1 + (random() - .5) * .12, two = floor(st / 48) % 2;
    if (mode === 'sleep') { if (q === 0) VO.marimba(midi(ROOT[bar] + 12), t, .16, music); if (SONG[s]) VO.glock(midi(SONG[s]), t, .17 * hum, music); if (q === 2 || q === 4) VO.marimba(midi(ch[q / 2]), t, .07, music); return; }
    if (q === 0) for (const m of ch) pad(midi(m - 12), t, d * 6, mode === 'top' ? .040 : .026);
    if (q === 0) VO.marimba(midi(ROOT[bar] + (ROOT[bar] < 42 ? 12 : 0)), t, .4, music); if (q === 3 && lv >= 1) VO.marimba(midi(ROOT[bar] + 12 + (ROOT[bar] < 42 ? 7 : 0)), t, .2, music);
    if (lv >= 1) VO.glock(midi(ch[[0, 1, 2, 1, 2, 1][q]] + (q > 2 ? 12 : 0)), t, .075 * hum, music);
    const S = mode === 'top' && two ? SONG2 : SONG; if (S[s] && (lv >= 2 || !two)) VO.bell(midi(S[s]), t, (lv >= 2 ? .24 : .14) * hum, music);
    if (lv >= 3 && (q === 2 || q === 4)) noise(t, .07, .012, 3000, .8, music, 'bandpass', .014); if (lv >= 4 && (q === 2 || q === 5)) for (const m of ch) VO.marimba(midi(m), t, .09, music); if (lv >= 5 && S[s]) VO.reed(midi(S[s] - 12), t, .12, music); if (lv >= 6 && q === 0) VO.horn(midi(ch[2]), t, .13, music);
    if (mode === 'top' || mode === 'party') { if (S[s]) VO.glock(midi(S[s] + 12), t, .12, music); if (q === 0) osc('sine', 105, t, .24, .3, music, .005, .55, .13); }
    if (mem.length && mode !== 'party') { const n = mem.length, i = (st % 6) + 6 * floor((st % 12) / 6); if (i < min(12, n)) VO[MV[mem[n - 1 - i]]](midi(ch[i % 3] + (i % 2 ? 12 : 0)), t, .13, music); }
  };
  o.comp = comp; o.pop = (r = 1) => osc('sine', 330 * r, now(), .16, .10, sfx, .012, 1.6, .11); o.whoosh = () => noise(now(), 1.6, .08, 300, .5, sfx, 'lowpass', .5, 1000);
  o.setMusic = (v) => music.gain.setTargetAtTime(v, ac.currentTime, .4); o.ac = ac;
  return o;
}
/* ---- 録音の曲：同じ長さの楽器べつの録音を、ぴったり重ねて鳴らす ---- */
const SET = {
  sleep: { q: .66, st: { sleep: [24, .80] } },
  sky: { q: .52, st: { sky_a: [48, .80], sky_b: [96, .72], sky_c: [48, .66], sky_d: [96, .40], sky_e: [48, .80], sky_f: [48, .50], sky_g: [96, .62], sky_h: [48, .42] } },
  rise: { q: .66, once: 1, st: { rise: [99, 1.05] } }, top: { q: .58, st: { top: [48, 1.08] } }, party: { q: .42, once: 1, st: { party: [99, .98] } }, night: { q: .56, once: 1, st: { night: [99, .70] } },
};
const LAYER = ['sky_a', 'sky_b', 'sky_c', 'sky_d', 'sky_e', 'sky_f', 'sky_g', 'sky_h'], layerGain = (i, lv) => (i === 0 ? 1 : i === 1 ? (lv >= 1 ? 1 : .55) : lv >= i - 1 ? 1 : 0);
const NOTE_P = [66, 72, 78, 84], CHB = [[65, 69, 72], [64, 67, 72], [62, 65, 69], [64, 69, 72], [62, 65, 70], [65, 69, 72], [62, 67, 70], [64, 67, 70], [65, 69, 72], [64, 67, 72], [62, 65, 69], [64, 69, 72], [62, 65, 70], [64, 67, 70], [65, 69, 72], [64, 67, 70]];
function makeRec(ac, out) { // out：まとめ役のコンプレッサー
  const B = {}, bus = ac.createGain(), duck = ac.createGain(), sfx = ac.createGain(), live = []; bus.gain.value = .62; sfx.gain.value = .62; duck.connect(bus); bus.connect(out); sfx.connect(out); let cur = null;
  const stop = (c, fade) => { const t = ac.currentTime; for (const s of c.stems) { s.g.gain.cancelScheduledValues(t); s.g.gain.setTargetAtTime(0, t, fade / 3); for (const n of s.src) try { n.stop(t + fade * 1.6); } catch (e) { /* もう止まっている */ } } };
  const o = { B, sfx, get cur() { return cur; }, has: (k) => Object.keys(SET[k].st).slice(0, 1).every((n) => B[n]),
    play(k, at = 0, fade = 1) { if (cur) stop(cur, fade); cur = null; if (!k) return; const S = SET[k], t0 = ac.currentTime + .06 + at; cur = { k, t0, q: S.q, once: S.once, lv: -1, stems: Object.entries(S.st).map(([n, [beats, v]]) => { const g = ac.createGain(); g.gain.value = 0; g.connect(duck); return { n, len: beats * S.q, v, g, next: null, src: [] }; }) }; },
    level(lv, now = false) { if (!cur || cur.lv === lv) return; cur.lv = lv; cur.stems.forEach((s) => { const i = LAYER.indexOf(s.n), v = s.v * (i < 0 ? 1 : layerGain(i, lv)); if (now) s.g.gain.value = v; else s.g.gain.setTargetAtTime(v, ac.currentTime, .5); }); },
    update() { if (!cur) return; const t = ac.currentTime; for (const s of cur.stems) { const b = B[s.n]; if (!b) continue; if (s.next === null) { // 届いた録音は、曲の途中からでも同じ位置に合流する
          const from = max(t + .04, cur.t0), p = (from - cur.t0) % s.len; if (cur.once && from - cur.t0 > .5) { s.next = Infinity; continue; } this.shot(s, b, from, p); s.next = cur.once ? Infinity : from + s.len - p; }
        while (s.next < t + .7) { this.shot(s, b, max(s.next, t), 0); s.next += s.len; } } },
    shot(s, b, at, off) { const n = ac.createBufferSource(); n.buffer = b; n.connect(s.g); n.start(at, off); s.src.push(n); if (s.src.length > 3) s.src.shift(); },
    one(name, v = 1, at = 0) { const b = B[name]; if (!b) return false; const n = ac.createBufferSource(), g = ac.createGain(); g.gain.value = v; n.buffer = b; n.connect(g); g.connect(sfx); n.start(ac.currentTime + at); return true; },
    dip(v, sec) { const t = ac.currentTime; duck.gain.cancelScheduledValues(t); duck.gain.setTargetAtTime(v, t, .08); duck.gain.setTargetAtTime(1, t + sec, .5); },
    note(inst, m, v, at = 0) { const b = B.notes; if (!b) return false; let i = 0; NOTE_P.forEach((p, j) => { if (abs(p - m) < abs(NOTE_P[i] - m)) i = j; }); const n = ac.createBufferSource(), g = ac.createGain(), r = pow(2, (m - NOTE_P[i]) / 12), t = max(ac.currentTime, at || 0), st = (inst * 4 + i) * 1.4; g.gain.value = v; n.buffer = b; n.playbackRate.value = r; n.connect(g); g.connect(sfx); n.start(t, st + .085, 1.29); return true; } };
  return o;
}
const Snd = (() => {
  let S = null, R = null, ac = null; const q = []; let nextT = 0, st = 0, simT = 0, mode = 'sleep', lv = 0, mem = [], wasOn = false, cue = '', cueEnd = 0, playing = '', beatN = -1, memN = -1, delay = 0;
  const live = () => ac && ac.state === 'running';
  // 録音の受けとり：遊びはじめに要る順に、少しずつ。届かなくても遊べる
  const LIST = ['notes', 'sleep', 'cue_wake', 'cue_lift', 'sky_a', 'sky_b', 'cue_deco', 'sky_c', 'sky_d', 'sky_e', 'sky_f', 'sky_g', 'sky_h', 'rise', 'top', 'party', 'night'], raw = {}; let li = 0, busy = false;
  const decode = async () => { if (!ac || busy) return; busy = true; for (const n of LIST) if (raw[n]) { const d = raw[n]; delete raw[n]; try { R.B[n] = await ac.decodeAudioData(d); } catch (e) { /* この曲だけ合成で代わりをする */ } } busy = false; if (LIST.some((n) => raw[n])) decode(); };
  const pull = async () => { let ng = 0; while (li < LIST.length && ng < 3) { const n = LIST[li++]; for (let k = 0; k < 3; k++) { try { const r = await fetch(`snd/${n}.mp3`); if (!r.ok) break; raw[n] = await r.arrayBuffer(); decode(); break; } catch (e) { ng++; await new Promise((z) => setTimeout(z, 1500 * (k + 1))); } } } };
  const unlock = () => { try { if (!ac) { if (navigator.audioSession) navigator.audioSession.type = 'playback'; ac = new (window.AudioContext || window.webkitAudioContext)(); S = makeSound(ac); R = makeRec(ac, S.comp); decode(); } if (ac.state !== 'running') ac.resume(); } catch (e) { /* 音が出せない端末でも遊べる */ } };
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'click']) addEventListener(e, unlock, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? ac.suspend() : ac.resume(); });
  const STEP = { sleep: .31, sky: .25, top: .25, party: .215 }, o = {}; for (const k of ['burn', 'fill', 'wake', 'lift', 'grab', 'collect', 'deco', 'rush', 'sunrise', 'chirp', 'flap', 'hop', 'land', 'voiceAnimal', 'sprout', 'leaf', 'twinkle', 'fanfare', 'night', 'setMusic', 'lamp', 'house', 'mill', 'train', 'boat', 'cloth', 'sheep', 'water', 'cotton', 'seed', 'stitch', 'poof']) o[k] = (...a) => { if (live()) (O[k] && O[k](...a)) || S[k](...a); };
  // 録音があるときの鳴らし方（なければ false を返して、合成にまかせる）
  const F = 65, near = (n) => F + PENTA[n % 11], startCue = (k, fade) => { if (!R.B[k]) return false; cue = k; R.play(k, 0, fade); R.level(9, true); playing = k; cueEnd = ac.currentTime + 60; beatN = -1; return true; };
  const B4 = () => !!R.B.notes;
  const O = {
    fill: (i) => R.note(3, F - 12 + PENTA[min(12, i)] + 12, .55) && R.note(0, F + PENTA[min(12, i)], .16, ac.currentTime + .09),
    wake: () => { if (!R.one('cue_wake', .8)) return false; R.dip(.45, 1.4); return true; },
    lift: () => { if (!R.one('cue_lift', .95)) return false; delay = 1.62; S.whoosh(); return true; },
    grab: (i = 0) => { if (!R.note(5, F + PENTA[min(12, i)], .62)) return false; S.pop(); return true; },
    collect: (m, i = 0) => { if (!R.note(m, near(i), .74, ac.currentTime + .03)) return false; R.note(0, near(i) + 12 > 92 ? near(i) : near(i) + 12, .16, ac.currentTime + .12); S.pop(.6); return true; },
    deco: () => { if (!R.one('cue_deco', .95)) return false; R.dip(.5, 1.7); return true; },
    sunrise: () => startCue('rise', .3), night: () => startCue('night', .8), fanfare: () => startCue('party', .5),
    twinkle: () => R.note(0, 77 + pick(PENTA.slice(0, 8)), .22), sprout: () => { if (!R.note(1, 72 + pick([0, 5, 9, 12]), .4)) return false; S.pop(1.5); return true; },
    leaf: (i = 0) => { if (!R.note(1, 72 + PENTA[i % 6], .3)) return false; S.cloth(); return true; },
    lamp: (i) => R.note(1, 65 + PENTA[i % 13], .5), stitch: (k, m = 0) => R.note(m, near(k), .34),
    house: (i, first) => { if (!R.note(5, F - 5 + PENTA[i % 11], .5)) return false; if (first) { R.note(0, F + 12 + PENTA[i % 5], .22, ac.currentTime + .1); R.note(0, F + 12 + PENTA[i % 5 + 2], .18, ac.currentTime + .2); } return true; },
    boat: (i) => { if (!R.note(1, i ? 72 : 69, .5)) return false; R.note(1, i ? 77 : 74, .42, ac.currentTime + .22); return true; },
    seed: () => { if (!B4()) return false; [12, 9, 7, 4].forEach((n, i) => R.note(0, F + n, .2, ac.currentTime + i * .1)); return true; }, cotton: (n = 0) => { if (!R.note(2, near(n), .34, ac.currentTime + .05)) return false; S.pop(.8); return true; },
    hop: (i) => R.note(5, 60 + PENTA[i % 10], .5) && (S.hop(i), true),
  };
  o.mode = (m) => { if (m !== mode) { mode = m; st = 0; } if (live() && R && cue && cue !== m) cue = ''; }; o.level = (l, m) => { lv = l; mem = m; }; o.quiet = false; o.beatV = 0; o.stat = () => ({ live: !!live(), playing, cue, got: R ? Object.keys(R.B).length : 0, lv, ac, S, R });
  o.pull = pull;
  o.update = (dt) => {
    simT += dt; const on = live(), now = on ? ac.currentTime : simT; let rec = false; if (on !== wasOn) { wasOn = on; nextT = now + .05; q.length = 0; beatN = -1; }
    if (on) { const want = cue || (o.quiet ? '' : mode); if (want !== playing) { if (!want) { R.play(null, 0, 1.4); playing = ''; } else if (SET[want] && R.has(want) && !(SET[want].once && !cue)) { R.play(want, want === 'sky' ? delay : 0, playing === 'rise' ? .5 : want === 'sleep' ? 2 : .7); delay = 0; playing = want; beatN = memN = -1; R.level(want === 'sky' ? lv : 9, true); } else if (playing) { R.play(null, 0, .8); playing = ''; } }
      rec = !!playing; if (rec) { if (playing === 'sky') R.level(lv); R.update(); const c = R.cur, tb = (now - c.t0) / c.q; if (tb >= 0) { const b = floor(tb); if (b !== beatN) { beatN = b; o.beatV = 1; }
          if (playing === 'sky' && mem.length && R.B.notes) { const e = floor(tb * 2 + .25); if (e !== memN) { memN = e; const i = e % 12, n = mem.length, bar = CHB[floor(e / 6) % 16]; if (i < min(12, n) && (i % 2 === 0 || n > 6)) R.note(mem[n - 1 - i], bar[i % 3] + 12, .20, c.t0 + e / 2 * c.q); } } } } }
    if (!rec) { const d = STEP[mode] ?? .25; if (nextT < now - .3) nextT = now + .02; let g = 0; while (nextT < now + .12 && g++ < 8) { if (!o.quiet && on) S.step(mode, st, nextT, d, lv, mem); q.push([nextT, st % 3 === 0]); st++; nextT += d; } while (q.length && q[0][0] <= now) { if (q.shift()[1]) o.beatV = 1; } } else { q.length = 0; nextT = now + .1; }
    o.beatV = max(0, o.beatV - dt * 3); };
  return o;
})();
