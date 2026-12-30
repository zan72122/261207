// 音の見本台：①さわると鳴る板（?board=1）②測定用に OfflineAudioContext へ書き出す関数（tools/audio_check.mjs が使う）
import { createAudio } from '../game/audio.js';
import { rng } from '../core/rng.js';

const RATE = 48000;
// spec = { dur, stage, music, amb, ev:[[t,name,{v,p,pan}]...], fps } → { L, R, stats, cpu }
async function render(spec) {
  const c = new OfflineAudioContext(2, Math.ceil(spec.dur * RATE), RATE), a = createAudio({ ctx: c, music: !!spec.music, amb: !!spec.amb, seed: spec.seed || 5 });
  if (spec.stage) a.setStage(spec.stage); a.unlock(); a.debug.warm();
  const ev = [...(spec.ev || [])].sort((x, y) => x[0] - y[0]), sw = [...(spec.sw || [])], step = 1 / (spec.fps || 60), cpu = { play: [], update: [] }; let k = 0, maxAll = 0;
  const tick = (t) => {
    while (sw.length && sw[0][0] <= t + 1e-6) a.setStage(sw.shift()[1]);
    while (k < ev.length && ev[k][0] <= t + 1e-6) { const q = performance.now(); a.play(ev[k][1], ev[k][2]); cpu.play.push(performance.now() - q); k++; }
    const q = performance.now(); a.update(step, t); cpu.update.push(performance.now() - q); maxAll = Math.max(maxAll, a.debug.voices.length + a.debug.loops);
  };
  tick(0); const Q = 128 / RATE;
  for (let t = step, prev = 0; t < spec.dur - 0.01; t += step) { const q = Math.ceil(t / Q) * Q; if (q <= prev) continue; prev = q; c.suspend(q).then(() => { tick(q); c.resume(); }); }
  const t0 = performance.now(), b = await c.startRendering(); cpu.render = performance.now() - t0;
  return { L: b.getChannelData(0), R: b.getChannelData(1), stats: a.debug.stats, cpu, maxAll, a };
}
// ── 周波数の分析 ──
function fft(re, im) {
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let l = 2; l <= n; l <<= 1) { const w = (-2 * Math.PI) / l, h = l >> 1; for (let k = 0; k < h; k++) { const c = Math.cos(w * k), s = Math.sin(w * k); for (let i = k; i < n; i += l) { const j = i + h, a = re[j] * c - im[j] * s, b = re[j] * s + im[j] * c; re[j] = re[i] - a; im[j] = im[i] - b; re[i] += a; im[i] += b; } } }
}
const N = 2048;
function frames(x, hop, fn) { const re = new Float64Array(N), im = new Float64Array(N); for (let s = 0, k = 0; s + N <= x.length; s += hop, k++) { for (let i = 0; i < N; i++) { re[i] = x[s + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)); im[i] = 0; } fft(re, im); fn(k, re, im); } }
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
function measure({ L, R }) {
  const n = L.length, m = new Float32Array(n); let peak = 0, e = 0; for (let i = 0; i < n; i++) { m[i] = (L[i] + R[i]) / 2; peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }
  const th = Math.max(0.001, peak * 0.01); let a = 0, b = n - 1; while (a < n && Math.abs(L[a]) < th && Math.abs(R[a]) < th) a++; while (b > a && Math.abs(L[b]) < th && Math.abs(R[b]) < th) b--; // 長さ＝最大の1%（−40dB）まで
  const w = Math.round(0.05 * RATE); let rms = 0; for (let i = a; i < b; i += w >> 1) { let q = 0; for (let j = i; j < Math.min(n, i + w); j++) q += m[j] * m[j]; rms = Math.max(rms, Math.sqrt(q / w)); }
  let num = 0, den = 0, hi = 0, vh = 0, lo = 0; frames(m, 1024, (k, re, im) => { for (let i = 2; i < N / 2; i++) { const p = re[i] * re[i] + im[i] * im[i], f = (i * RATE) / N; num += p * f; den += p; if (f > 5000) hi += p; if (f > 8000) vh += p; if (f < 200) lo += p; } });
  // 段差：最初の1ミリ秒で1標本あたりどれだけ跳ぶか／最後の50ミリ秒の最大
  let head = 0; for (let i = Math.max(1, a - 8); i < a + 6; i++) head = Math.max(head, Math.abs(L[i] - L[i - 1]), Math.abs(R[i] - R[i - 1])); let tail = 0; for (let i = n - 2400; i < n; i++) tail = Math.max(tail, Math.abs(L[i]), Math.abs(R[i]));
  let dc = 0; for (let i = 0; i < n; i++) dc += m[i]; let nan = 0; for (let i = 0; i < n; i += 7) if (!(Math.abs(L[i]) < 9)) nan++; for (let i = 0; i < n; i++) e += m[i] * m[i];
  return { peak, rmsDb: db(rms), avgDb: db(Math.sqrt(e / n)), start: a / RATE, len: (b - a) / RATE, cent: num / den, hi: hi / den, vh: vh / den, lo: lo / den, head, tail, dc: dc / n, nan };
}
// 静かな所に突然あらわれる段差（プチッ）を探す：2階差分が、前後20ミリ秒の様子にくらべて飛びぬけている所
function clicks({ L, R }, from = 0) {
  const out = []; for (const x of [L, R]) { const B = 240, nb = Math.floor(x.length / B), p = new Float32Array(nb); for (let b = 0; b < nb; b++) for (let i = Math.max(2, b * B); i < (b + 1) * B; i++) p[b] = Math.max(p[b], Math.abs(x[i] - 2 * x[i - 1] + x[i - 2])); for (let b = Math.max(5, Math.floor((from * RATE) / B)); b < nb - 5; b++) { const nbh = Math.max(p[b - 4], p[b - 3], p[b - 2], p[b + 2], p[b + 3], p[b + 4]); if (p[b] > 0.0025 && p[b] > nbh * 8) out.push([+((b * B) / RATE).toFixed(3), +p[b].toFixed(4)]); } } return out;
}
// 焼いた波形そのものの端と、輪のつなぎ目
function bufferEnds(a) {
  const bad = []; let n = 0, bytes = 0; for (const [k, s] of a.debug.lib) { const loop = /^(pad|wind|stream)/.test(k); for (let c = 0; c < s.ab.numberOfChannels; c++) { const x = s.ab.getChannelData(c); n++; bytes += x.length * 4; const M = x.length, d = Math.abs(x[0] - x[M - 1]); let mx = 0; for (let i = 1; i < M; i++) mx = Math.max(mx, Math.abs(x[i] - x[i - 1])); if (loop ? d > mx : Math.abs(x[0]) > 1e-4 || Math.abs(x[M - 1]) > 1e-4) bad.push(k); for (let i = 0; i < M; i += 11) if (!Number.isFinite(x[i])) { bad.push(k + ' NaN'); break; } } } return { n, bytes, bad };
}
// ── 絵：横＝時間、縦＝高さ（100Hz〜16kHz、対数）、明るさ＝強さ ──
function draw(cv, items, cols, W, H, sec) {
  const g = cv.getContext('2d'); cv.width = cols * W; cv.height = Math.ceil(items.length / cols) * H; g.fillStyle = '#1c1a26'; g.fillRect(0, 0, cv.width, cv.height);
  items.forEach(([name, r], q) => {
    const ox = (q % cols) * W, oy = Math.floor(q / cols) * H, w = W - 6, h = H - 42, D = sec || r.L.length / RATE, hop = Math.max(64, Math.floor((D * RATE) / w)), im = g.createImageData(w, h), m = r.L.map((v, i) => (v + r.R[i]) / 2);
    frames(m, hop, (k, re, ii) => { if (k >= w) return; for (let y = 0; y < h; y++) { const f0 = 100 * 160 ** (1 - (y + 1) / h), f1 = 100 * 160 ** (1 - y / h); let p = 0; for (let b = Math.max(1, Math.floor((f0 * N) / RATE)); b <= Math.ceil((f1 * N) / RATE); b++) p = Math.max(p, re[b] * re[b] + ii[b] * ii[b]); const v = Math.max(0, Math.min(1, (10 * Math.log10(p + 1e-12) + 40) / 80)), o = (y * w + k) * 4; im.data[o] = 28 + 227 * v ** 1.2; im.data[o + 1] = 26 + 200 * v ** 2.2; im.data[o + 2] = 38 + 110 * Math.sin(v * 3.1) + 90 * v ** 6; im.data[o + 3] = 255; } });
    g.putImageData(im, ox + 3, oy + 16); g.fillStyle = '#e8dcc6'; g.font = '11px sans-serif'; g.fillText(name + '  ' + D.toFixed(1) + 's', ox + 5, oy + 12); g.fillStyle = 'rgba(255,255,255,.25)'; for (const f of [1000, 4000]) g.fillRect(ox + 3, oy + 16 + h * (1 - Math.log(f / 100) / Math.log(160)), w, 1);
    g.strokeStyle = '#8fc9b8'; g.beginPath(); for (let i = 0; i < w; i++) { let v = 0; for (let j = Math.floor((i / w) * D * RATE); j < ((i + 1) / w) * D * RATE; j++) v = Math.max(v, Math.abs(m[j] || 0)); g.moveTo(ox + 3 + i, oy + H - 13 - 12 * v); g.lineTo(ox + 3 + i, oy + H - 12 + 12 * v); } g.stroke();
  });
}
Object.assign(window, { __A: { createAudio, render, measure, clicks, bufferEnds, draw, rng, RATE } });
const cv = document.querySelector('canvas');
if (new URLSearchParams(location.search).get('board')) { // さわって聞く板。左端の3枚＝段階の切りかえ
  const a = (window.__board = createAudio()), g = cv.getContext('2d'), it = ['>valley', '>waterside', '>cave', ...a.debug.names], C = 6, W = (cv.width = innerWidth), H = (cv.height = innerHeight), rows = Math.ceil(it.length / C); let p = 0;
  it.forEach((n, i) => { g.fillStyle = `oklch(0.8 0.07 ${i * 47})`; g.fillRect((i % C) * (W / C) + 4, Math.floor(i / C) * (H / rows) + 4, W / C - 8, H / rows - 8); g.fillStyle = 'oklch(0.3 0.04 290)'; g.font = '20px sans-serif'; g.fillText(n, (i % C) * (W / C) + 16, Math.floor(i / C) * (H / rows) + 40); });
  cv.addEventListener('pointerup', (e) => { a.unlock(); const n = it[Math.floor((e.clientY / H) * rows) * C + Math.floor((e.clientX / W) * C)]; if (!n) return; if (n[0] === '>') a.setStage(n.slice(1)); else a.play(n, { p: p++ % 12, v: 0.9, pan: (e.clientX / W) * 2 - 1 }); });
  let t0 = 0; const loop = (t) => { a.update((t - t0) / 1000, t / 1000); t0 = t; requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
window.__done = true;
