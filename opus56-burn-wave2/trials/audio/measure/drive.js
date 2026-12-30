// ページの中で動かす：ゲームを仮想の時計で進めながら、音の配線をそのまま OfflineAudioContext に録る。
// 元の版と改良版で同じ数え方をするため、音源の開始・終了を横取りして数える。
window.drive = async ({ style, dur = 60, seed = 11, limits = true, bgm = true, wav = false, roll = 0 }) => {
  let rs = 77 + roll * 1013; Math.random = () => (rs = (rs * 48271) % 2147483647) / 2147483647; // 録り直しの選び方を固定し、同じ条件なら同じ結果にする。roll を変えると、くじの目が変わる
  const SR = 48000, oc = new OfflineAudioContext(2, SR * dur, SR), isNew = typeof Core !== 'undefined', voices = []; let cur = null;
  if (isNew) { await Sound.baked; if (!limits) Object.assign(Sfx.opt, { cool: 0, voices: 1e9, total: 1e9, calm: 0, crowd: 0 }); if (!limits) for (const n in Sfx.bank) { delete Sfx.bank[n].def.cool; delete Sfx.bank[n].def.voices; } if (!bgm) Bgm.start = () => {}; }
  Sound.build(oc);
  // --- 数える：元の版は「左右ノードを作る→音源を鳴らす」が1音、改良版は再生ノード1個が1音 ---
  const wrap = (n, make) => { const st = n.start.bind(n), sp = n.stop.bind(n); let v = null; n.start = (t = 0, ...a) => { v = make(t || oc.currentTime, n); st(t, ...a); }; n.stop = (t = 0) => { if (v) v.stop(t || oc.currentTime); sp(t); }; return n; };
  if (isNew) { const cb = oc.createBufferSource.bind(oc), who = b => { for (const n in Sfx.bank) if (Sfx.bank[n].takes.includes(b)) return n; }; oc.createBufferSource = () => wrap(cb(), (t, n) => { const name = who(n.buffer), v = { t, e: t + n.buffer.duration / n.playbackRate.value, m: !name || name in Bgm.defs, name, stop: x => { v.e = Math.min(v.e, x); v.cut = oc.currentTime; } }; voices.push(v); return v; }); }
  else { const pan = oc.createStereoPanner.bind(oc), co = oc.createOscillator.bind(oc), cb = oc.createBufferSource.bind(oc); oc.createStereoPanner = () => { cur = { t: 1e9, e: 0, nodes: 0, m: false }; voices.push(cur); return pan(); }; const mk = g => (t) => { if (!g) return null; g.t = Math.min(g.t, t); g.nodes++; return { stop: x => { g.e = Math.max(g.e, t + (x - t) * .75); } }; }; oc.createOscillator = () => wrap(co(), mk(cur)); oc.createBufferSource = () => wrap(cb(), mk(cur)); } // 元の版は止める時刻の手前 75% で −40dB まで減っている
  const S = Game; S.newNight(0, seed); S.fade = 0; let s = 5 + roll * 7, next = 1.5, taps = 0; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, tap = (x, y, id = 't') => { taps++; S.down(id, x, y); S.up(id); };
  const lampXY = l => { const p = S.proj ? S.proj(l.x, l.gy + .4, l.z) : null; return p; };
  let target = null; const T0 = 8, marks = {};
  const act = () => {
    if (S.t < next) return;
    if (style === 'gentle') { const d = S.cells.filter(c => c.l < .3 && !S.lamps.some(l => Math.hypot(l.x - c.x, l.z - c.z) < 1.8)), c = d[Math.floor(rnd() * d.length)]; if (S.phase === 'play' || S.phase === 'after') { if (c && S.phase === 'play') tap(c.sx, c.sy); else tap(1194 * rnd(), 834 * rnd()); } next = S.t + (S.phase === 'play' ? 1.7 + rnd() : 4 + 3 * rnd()); return; }
    if (style === 'random3') { for (let i = 0; i < 3; i++) tap(1194 * rnd(), 834 * (.1 + .88 * rnd()), 'f' + i); next = S.t + .25; return; } // 3本指であちこち、毎秒4回ずつ（計12回）
    // 1つの物を叩き続ける：まず明かりを置いて待ち、8秒から叩く
    if (S.t < T0) { if (!S.lamps.length) { const c = S.cells.filter(c => Math.abs(c.sx - 597) < 120 && c.sy > 500)[0]; tap(c.sx, c.sy); } next = S.t + .5; if (S.t > 5) next = T0; return; }
    if (!target) target = S.lamps[0]; const p = lampXY(target); if (style === 'lamp1') { tap(p[0], p[1]); next = S.t + .1; } else if (style === 'lamp3') { for (let i = 0; i < 3; i++) tap(p[0] + i * 4, p[1], 'f' + i); next = S.t + .125; } // 1本指で毎秒10回 / 3本指で同時に、毎秒8回ずつ（計24回）
  };
  const tick = () => { for (let i = 0; i < 2; i++) { S.update(1 / 60); act(); } if (isNew) Bgm.tick(); };
  S.t = 0; for (let k = 1; k / 30 < dur - .05; k++) oc.suspend(k / 30).then(() => { tick(); oc.resume(); });
  const b = await oc.startRendering(), L = b.getChannelData(0), R = b.getChannelData(1);
  // --- BS.1770 ---
  const kw = x => { const y = new Float32Array(x.length); let a1 = 0, a2 = 0, b1 = 0, b2 = 0, d1 = 0, d2 = 0; for (let i = 0; i < x.length; i++) { const v = x[i], u = 1.53512485958697 * v - 2.69169618940638 * a1 + 1.19839281085285 * a2 + 1.69065929318241 * b1 - .73248077421585 * b2, w = u - 2 * b1 + b2 + 1.99004745483398 * d1 - .99007225036621 * d2; a2 = a1; a1 = v; b2 = b1; b1 = u; d2 = d1; d1 = w; y[i] = w; } return y; };
  const l = kw(L), q = kw(R), W = SR * .4 | 0, H = SR * .1 | 0, P = []; for (let i = 0; i + W < l.length; i += H) { let z = 0; for (let j = i; j < i + W; j++) z += l[j] * l[j] + q[j] * q[j]; P.push(z / W); }
  const db = p => -.691 + 10 * Math.log10(p + 1e-12), integ = P => { const g1 = P.filter(p => db(p) > -70); if (!g1.length) return -99; const m1 = g1.reduce((a, c) => a + c, 0) / g1.length, g2 = g1.filter(p => db(p) > db(m1) - 10); return db(g2.reduce((a, c) => a + c, 0) / g2.length); };
  let pk = 0; for (let i = 0; i < L.length; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
  const from = /^lamp/.test(style) ? T0 : 0, Q = P.slice(from * 10), hush = S.log.find(e => e[2] === 'hush'), aur = S.log.find(e => e[2] === 'aurora'), sil = hush ? P.slice(Math.round(hush[0] * 10) + 18, Math.round(hush[0] * 10) + 30).map(db) : [];
  // --- 同時に鳴っている数（効果音だけ） ---
  const fx = voices.filter(v => !v.m && v.t < 1e9).map(v => [v.t, Math.max(v.t, v.e), v.cut || 1e9, v.name]); let mx = 0, held = 0, heldSame = 0, chime = 0, withBgm = 0, sum = 0, cnt = 0; const line = []; for (let t = from; t < dur; t += .05) { let k = 0; for (const [a, e] of fx) if (a <= t && e > t) k++; mx = Math.max(mx, k); if (isNew) { const by = {}; let h = 0; for (const [a, e, c, n] of fx) if (a <= t && Math.min(e, c) > t) { h++; by[n] = (by[n] || 0) + 1; if (n !== 'chime') heldSame = Math.max(heldSame, by[n]); } held = Math.max(held, h); chime = Math.max(chime, by.chime || 0); withBgm = Math.max(withBgm, voices.filter(v => v.t <= t && Math.min(v.e, v.cut || 1e9) > t).length); } sum += k; cnt++; line.push(k); }
  const starts = fx.map(f => f[0]).sort((a, b) => a - b).filter(t => t >= from); let close = 0; for (let i = 1; i < starts.length; i++) if (starts[i] - starts[i - 1] < .029) close++;
  const out = { style, version: isNew ? (limits ? '改良版' : '改良版（抑制なし）') : '元の版', taps, sounds: starts.length, close, maxVoices: mx, held: isNew ? held : null, heldSame: isNew ? heldSame : null, chime: isNew ? chime : null, withBgm: isNew ? withBgm : null, // heldSame は「見つけた」の音（chime、上限8）を除く。withBgm は BGM の音も数えた最大
    meanVoices: +(sum / cnt).toFixed(1), I: +integ(Q).toFixed(1), M: +Math.max(...Q.map(db)).toFixed(1), peak: +(20 * Math.log10(pk)).toFixed(1), hush: sil.length ? +Math.min(...sil).toFixed(0) : null, hushAt: hush && hush[0], auroraAt: aur && aur[0], phase: S.phase, stat: isNew ? { ...Sfx.stat } : null, line, mom: P.map(p => +db(p).toFixed(1)) };
  if (wav) { const n = L.length, a = new Int16Array(n * 2); for (let i = 0; i < n; i++) { a[i * 2] = L[i] * 32767; a[i * 2 + 1] = R[i] * 32767; } let s = ''; const u = new Uint8Array(a.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); out.pcm = btoa(s); }
  return out;
};
