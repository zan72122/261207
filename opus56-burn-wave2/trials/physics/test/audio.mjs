// 合成音の検査（loudA=最大の0.1秒のA特性音量dB、click=9.5kHz超の瞬間最大dB、cut=響いている途中で譲った声の数）：OfflineAudioContext で書き出し、音割れ・無音・音量のばらつき・高域の偏りを数字で確かめる。
//   tools/slot.sh node test/audio.mjs          → 表と合否。画像は dev/audio/*.png、数値は dev/audio/audio.json
import { open } from '../tools/page.mjs'; import { mkdirSync, writeFileSync } from 'fs';
const out = new URL('../dev/audio/', import.meta.url).pathname; mkdirSync(out, { recursive: true });
const h = await open('package.json'), T0 = Date.now(); let bad = 0; const say = (ok, m) => { if (!ok) bad++; console.log((ok ? '  ok  ' : '  NG  ') + m); };
const R = await h.page.evaluate(async () => {
  const { Sound, bake } = await import('/src/audio.js'); const t0 = performance.now(); bake(); const bakeMs = performance.now() - t0, SR = 48000;
  // 毎フレームの step を 1/60 秒ごとの suspend で再現し、実際の予約の仕組みごと検査する
  async function render(sec, fn, st = {}) {
    const c = new OfflineAudioContext(2, SR * sec, SR), s = new Sound({ ctx: c }); let ms = 0; for (let f = 0; f < sec * 60; f++) c.suspend(f / 60).then(() => { const t = performance.now(); fn(s, f, st); s.step(st); ms += performance.now() - t; c.resume(); });
    const t = performance.now(), b = await c.startRendering(); return { b, stat: s.stat, js: ms / sec / 60, load: (performance.now() - t) / sec / 10 };
  }
  const N = 2048, cosT = new Float32Array(N / 2), sinT = new Float32Array(N / 2), win = new Float32Array(N); for (let i = 0; i < N; i++) win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N); for (let i = 0; i < N / 2; i++) { cosT[i] = Math.cos(2 * Math.PI * i / N); sinT[i] = -Math.sin(2 * Math.PI * i / N); }
  const re = new Float32Array(N), im = new Float32Array(N); function fft() { for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let l = 2; l <= N; l <<= 1) { const q = l >> 1, k = N / l; for (let i = 0; i < N; i += l) for (let j = 0; j < q; j++) { const w = j * k, a = i + j, b = a + q, x = re[b] * cosT[w] - im[b] * sinT[w], y = re[b] * sinT[w] + im[b] * cosT[w]; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
  const Aw = new Float32Array(N / 2).map((_, i) => { const f = i * SR / N, f2 = f * f; if (!i) return 0; const a = 12194 ** 2 * f2 * f2 / ((f2 + 20.6 ** 2) * Math.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2)) * 1.2589; return a * a; });
  const db = x => +(10 * Math.log10(x + 1e-12)).toFixed(1);
  function measure(b, png) {
    const L = b.getChannelData(0), Q = b.getChannelData(1), n = L.length; let pk = 0, e = 0, soft = 0, loud = 0; for (let i = 0; i < n; i++) { const a = Math.max(Math.abs(L[i]), Math.abs(Q[i])); if (a > pk) pk = a; e += (L[i] ** 2 + Q[i] ** 2) / 2; if (a > .6) soft++; }
    const H = 1024, F = (n - N) / H | 0, SP = new Float32Array(F * N / 2), t100 = 5; let click = 0, tot = 0, h4 = 0, h8 = 0, mid = 0, cen = 0, fmax = [], A = new Float32Array(F);
    for (let f = 0; f < F; f++) { for (let i = 0; i < N; i++) { re[i] = (L[f * H + i] + Q[f * H + i]) * .5 * win[i]; im[i] = 0; } fft(); let hf = 0; for (let k = 1; k < N / 2; k++) { const p = (re[k] ** 2 + im[k] ** 2) * 4 / (N * N) / .75 * 1, hzk = k * SR / N; SP[f * N / 2 + k] = p; tot += p; cen += p * hzk; if (hzk > 4000) h4 += p; if (hzk > 8000) h8 += p; if (hzk > 9500) hf += p; if (hzk > 2000 && hzk < 5000) mid += p; A[f] += p * Aw[k]; } if (hf > click) click = hf; }
    for (let f = 0; f + t100 <= F; f++) { let q = 0; for (let j = 0; j < t100; j++) q += A[f + j]; loud = Math.max(loud, q / t100 / 2 * 1); } if (F < t100) loud = A.reduce((a, b) => a + b, 0) / t100 / 2;
    const o = { peak: +pk.toFixed(3), soft: +(100 * soft / n).toFixed(3), rms: db(e / n), loudA: db(loud), centroid: Math.round(cen / tot), over4k: +(100 * h4 / tot).toFixed(2), over8k: +(100 * h8 / tot).toFixed(3), mid2_5k: +(100 * mid / tot).toFixed(1), click: db(click) };
    if (png) { const W = png, HH = 190, c = document.createElement('canvas'); c.width = W; c.height = HH; const g = c.getContext('2d'), im2 = g.createImageData(W, HH); for (let x = 0; x < W; x++) { const f = Math.min(F - 1, x / W * F | 0); for (let y = 0; y < HH; y++) { const k0 = 60 * (12000 / 60) ** (1 - y / HH), k1 = 60 * (12000 / 60) ** (1 - (y - 1) / HH); let p = 0; for (let k = Math.max(1, k0 * N / SR | 0); k <= k1 * N / SR; k++) p = Math.max(p, SP[f * N / 2 + k]); const v = Math.max(0, Math.min(1, (10 * Math.log10(p + 1e-12) + 85) / 60)), i = (y * W + x) * 4; im2.data[i] = 255 * Math.min(1, v * 1.8) ** 1.5; im2.data[i + 1] = 235 * v ** 1.8; im2.data[i + 2] = 70 + 120 * Math.sin(v * 3.1); im2.data[i + 3] = 255; } } g.putImageData(im2, 0, 0); o.cv = c; }
    return o;
  }
  const once = (n, a) => (s, f) => { if (f === 3) { s._harm(0, 0, s.hC[0]); s.play(n, a); } }, rows = {}, imgs = [];
  const add = async (label, sec, fn, st, w = 300) => { const r = await render(sec, fn, st), m = measure(r.b, w); imgs.push([label, m.cv]); delete m.cv; rows[label] = { ...m, voices: r.stat.voices, maxVoices: r.stat.peak, stolen: r.stat.stolen, cut: r.stat.cut, late: r.stat.late + r.stat.full, lost: r.stat.lost, cuts: r.stat.cuts, jsMs: +r.js.toFixed(3) }; return r; };
  await add('land v.2', 1, once('land', { v: .2 })); await add('land v.6', 1, once('land', { v: .6 })); await add('land v1', 1, once('land', { v: 1 }));
  for (const [n, sec, a] of [['pour', 1], ['pop', 1], ['wake', 1.6], ['stir', 1], ['crack', 1], ['hatch', 1.8], ['bonus', 2.6], ['chainEnd', 2, { k: 12 }], ['plug', 1.4], ['drain', 4.4]]) await add(n, sec, once(n, a));
  for (let k = 0; k < 4; k++) await add('friend ' + k, 1.2, once('friend', { k })); for (const k of [0, 5, 9, 14, 30]) await add('chain k' + k, 1.4, once('chain', { k })); for (const k of [1, 2, 3]) await add('stage ' + k, 4, once('stage', { k }));
  await add('finale', 6, once('finale'));
  await add('plug+drain', 4.8, (s, f) => { if (f === 3) { s.play('plug'); s.play('drain'); } });
  for (const m of [0, 1, 2, 3, 'finale', 'rest']) await add('music ' + m, 10, (s, f) => { if (!f) s.music(m); }, {}, 460);
  let q = 12345; const rnd = () => (q = (q * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const rain = n => (s, f) => { for (let i = 0; i < n; i++) if (rnd() < 100 / 60 / n * 1) s.play('land', { k: rnd() * 6 | 0, v: .2 + .7 * rnd(), pan: rnd() * 2 - 1 }); };
  await add('雨 land100/s', 5, rain(4), { pouring: true, excite: 1 }, 460);
  await add('連鎖40 (12/s)', 5, (s, f) => { if (!f) s.music(0); if (f > 30 && f % 5 === 0 && f <= 230) s.play('chain', { k: (f - 35) / 5, pan: Math.sin(f) }); if (f === 238) s.play('chainEnd', { k: 40 }); }, { chaining: true, excite: 1 }, 460);
  const mixr = m => (s, f, st) => { if (!f) s.music(m); rain(4)(s, f); st.chaining = f > 60 && f < 260; if (f > 60 && f % 6 === 0 && f <= 240) s.play('chain', { k: (f - 66) / 6, pan: Math.sin(f) }); if (f % 9 === 0) s.play('pour', { v: .5 }); if (f % 7 === 0) s.play('wake', { k: f }); if (f % 40 === 0) { s.play('crack', {}); s.play('hatch', { k: f / 40, pan: Math.sin(f) }); } if (f === 250) s.play('chainEnd', { k: 30 }); if (f === 280) s.play('bonus', {}); };
  for (const m of [0, 1, 2, 3]) await add('全部同時 場面' + m, 8, mixr(m), { pouring: true, excite: 1 }, 460);
  await add('同時：ふつうの遊び', 8, (s, f, st) => { if (!f) s.music(1); if (rnd() < 10 / 60) s.play('land', { k: rnd() * 6 | 0, v: .3 + .6 * rnd(), pan: rnd() * 2 - 1 }); if (f % 4 === 0) s.play('pour', { v: .6 }); st.chaining = f >= 120 && f < 220; if (st.chaining && f % 7 === 0) s.play('chain', { k: (f - 126) / 7 }); if (f === 226) s.play('chainEnd', { k: 14 }); if (f === 300) { s.play('crack'); s.play('hatch', { k: 0 }); } if (f === 340) s.play('bonus', { k: 6 }); }, { pouring: true, excite: .5 }, 460);
  await add('段階の移り 0→1→2', 14, (s, f) => { if (!f) s.music(0); if (f === 200) { s.play('stage', { k: 1 }); s.music(1); } if (f === 520) s.music(2); }, {}, 460);
  await add('祝い＋雨＋音楽', 8, (s, f) => { if (!f) s.music(3); rain(4)(s, f); if (f === 90) { s.play('finale'); s.music('finale'); } if (f % 20 === 0) s.play('hatch', { k: f / 20 }); }, { excite: 1 }, 460);
  // 連鎖の音階：和音の種類がどう替わっても k 番目は必ず k-1 番目より高い
  const S0 = new Sound({ ctx: new OfflineAudioContext(2, 128, SR) }); let rise = true; for (let k = 1; k < 10; k++) for (const a of [0, 1, 2]) for (const b of [0, 1, 2]) { S0.hP[0] = a; const x = S0._pent(0, k - 1); S0.hP[0] = b; if (S0._pent(0, k) <= x) rise = false; }
  // 5分ぶんの譜面を音を出さずに作り、同じ小節の繰り返し具合を数える
  const rep = {}; for (const m of [0, 1, 2, 3]) { const c = new OfflineAudioContext(2, 128, SR), s = new Sound({ ctx: c }), seen = new Set(); let t = 0, n = 0; while (t < 300) { s.qn = 0; const d = s._bar(t, m); let k = ''; for (let i = 0; i < s.qn; i++) if (s.qL[i] === 0) k += s.qI[i].base.length + ':' + Math.round(s.qM[i] * 2) + '@' + Math.round((s.qT[i] - t) / d * 16) + ' '; seen.add(k); t += d; n++; } rep[m] = { bars: n, distinct: seen.size }; }
  // 画像にまとめる（検査用。ゲームには出ない）
  const W = 1420, cv = document.createElement('canvas'); let x = 8, y = 8; const pos = imgs.map(([l, c]) => { if (x + c.width > W) { x = 8; y += 214; } const p = [x, y]; x += c.width + 8; return p; }); cv.width = W; cv.height = y + 220; const g = cv.getContext('2d'); g.fillStyle = '#e9e4f0'; g.fillRect(0, 0, W, cv.height); g.font = '14px sans-serif'; imgs.forEach(([l, c], i) => { g.drawImage(c, pos[i][0], pos[i][1] + 18); g.fillStyle = '#2a2440'; g.fillText(l + '  peak ' + rows[l].peak, pos[i][0], pos[i][1] + 13); });
  return { bakeMs: Math.round(bakeMs), rise, rows, rep, png: cv.toDataURL('image/png') };
});
writeFileSync(out + 'spectrogram.png', Buffer.from(R.png.split(',')[1], 'base64')); delete R.png; writeFileSync(out + 'audio.json', JSON.stringify(R, null, 1));
const LG = Object.fromEntries(Object.entries(R.rows).map(([k, r]) => { const o = [r.lost, r.cuts]; delete r.lost; delete r.cuts; return [k, o]; })); console.table(R.rows); console.log('波形づくり', R.bakeMs, 'ms  5分の小節', JSON.stringify(R.rep));
const V = Object.entries(R.rows), fx = V.filter(([k]) => !/music|雨|同時|連鎖|移り|祝い|\+/.test(k)), mu = V.filter(([k]) => /^music [0-3]/.test(k));
say(V.every(([, r]) => r.peak < 1), `音割れなし：最大 ${Math.max(...V.map(([, r]) => r.peak))}`);
say(V.every(([, r]) => r.soft < .5), `音割れ止め(0.6超)に触れた時間は 最大 ${Math.max(...V.map(([, r]) => r.soft))}%`);
say(V.every(([, r]) => r.loudA > -52), `無音なし：最小 ${Math.min(...V.map(([, r]) => r.loudA))} dBA相当`);
const big = /stage|finale|drain/, sm = fx.filter(([k]) => !big.test(k) && !/land v.2|pour/.test(k)).map(([, r]) => r.loudA); say(Math.max(...sm) - Math.min(...sm) < 16, `小さな効果音の音量差 ${(Math.max(...sm) - Math.min(...sm)).toFixed(1)} dB`);
const ml = mu.map(([, r]) => r.loudA); say(Math.max(...ml) - Math.min(...ml) < 5, `段階ごとの音楽の音量差 ${(Math.max(...ml) - Math.min(...ml)).toFixed(1)} dB`);
say(Math.max(...ml) < Math.min(...fx.filter(([k]) => /stage|finale|chain k|chainEnd|bonus/.test(k)).map(([, r]) => r.loudA)) + 2, `音楽は主役の効果音より小さい（音楽 最大 ${Math.max(...ml)}）`);
say(V.every(([, r]) => r.over4k < 12 && r.over8k < 1), `高域の偏りなし：4kHz超 最大 ${Math.max(...V.map(([, r]) => r.over4k))}%  8kHz超 最大 ${Math.max(...V.map(([, r]) => r.over8k))}%`);
say(V.every(([, r]) => r.maxVoices <= 32), `同時発音 最大 ${Math.max(...V.map(([, r]) => r.maxVoices))} / 32`); say(V.every(([, r]) => !r.late), '予約の遅れ・あふれなし');
const mixL = Object.entries(LG).filter(([k]) => /同時|連鎖/.test(k)); say(mixL.every(([, [l]]) => !l[5] && !l[6] && !l[7]), '全部同時でも、連鎖・大きな音・音楽は1音も抜けない（譲るのは 着地 ' + mixL.map(([, [l]]) => l[1]).join('/') + ' 粒など）');
{ const c = LG['同時：ふつうの遊び'][1]; say(c[5] + c[6] + c[7] <= 4, `ふつうの遊びで途中で切れる主役の音 ${c[5] + c[6] + c[7]}`); }
say(R.rise, '連鎖の音は和音が替わっても必ず昇る'); say(Object.values(R.rep).every(r => r.distinct / r.bars > .45), '5分の繰り返し：' + Object.values(R.rep).map(r => `${r.distinct}/${r.bars}`).join(' ') + ' 小節が互いに違う');

// 実際の AudioContext：指の操作で始まる・隠れたら止まる・戻ったら鳴る・中断からの復帰・後始末
const L = await h.page.evaluate(async () => { const { Sound } = await import('/src/audio.js'); const s = window.__s = new Sound(); s.play('land'); s.step({}); window.__log = []; document.addEventListener('pointerdown', () => { s.unlock(); s.music(0); }, { once: true }); const loop = () => { s.step({}); requestAnimationFrame(loop); }; loop(); return s.ctx === null; });
say(L, '指が触れる前は何も作らず、呼んでも落ちない'); await h.page.touchscreen.tap(300, 300); await h.page.waitForTimeout(900);
const st = await h.page.evaluate(async () => {
  const s = window.__s, w = ms => new Promise(r => setTimeout(r, ms)), o = {}; o.tap = s.ctx.state; const t1 = s.ctx.currentTime; for (let i = 0; i < 60; i++) { s.play('land', { v: .7 }); s.play('chain', { k: i }); await w(8); } o.adv = s.ctx.currentTime > t1; o.v = s.stat.voices;
  let hid = true; Object.defineProperty(document, 'hidden', { configurable: true, get: () => hid }); document.dispatchEvent(new Event('visibilitychange')); await w(300); o.hidden = s.ctx.state; hid = false; document.dispatchEvent(new Event('visibilitychange')); await w(400); o.back = s.ctx.state;
  let fake = 'interrupted', n = 0; const rs = s.ctx.resume.bind(s.ctx); Object.defineProperty(s.ctx, 'state', { configurable: true, get: () => fake }); s.ctx.resume = () => { n++; fake = 'running'; return rs(); }; s.ctx.dispatchEvent(new Event('statechange')); await w(100); o.intr = n > 0 && fake; delete s.ctx.state; delete s.ctx.resume;
  s.music(null); await w(5200); o.left = s.V.filter(v => v.src).length; s.muted = true; o.muted = s.muted; return o;
});
say(st.tap === 'running' && st.adv, `最初の指で開始 → ${st.tap}`); say(st.hidden === 'suspended' && st.back === 'running', `隠れる → ${st.hidden}、戻る → ${st.back}`); say(st.intr === 'running', '中断(interrupted)を模した状態からの復帰'); say(st.left === 0, `使い終えた音源の残り ${st.left}（鳴らした数 ${st.v}）`);
await h.close(); const er = h.errors.filter(e => !/favicon/.test(e)); say(!er.length, '誤りなし' + (er.length ? '\n' + er.join('\n') : '')); console.log(`${((Date.now() - T0) / 1000).toFixed(1)}秒  ${bad ? 'NG ' + bad + '件' : 'すべて合格'}`); process.exit(bad ? 1 : 0);
