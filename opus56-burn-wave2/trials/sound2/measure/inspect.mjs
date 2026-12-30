/* 作った音を目と数字で見る（耳の代わり）。
 *   node measure/inspect.mjs [素材,素材…] [--png 出力.png] [--deg 段] [--v 強さ] [--n 回数] [--dry] [--set '{"loss":0.00055}']
 * --dry は部屋の響きなし。--set は表の数字を仮に変えて鳴らす（1つ変えると何が変わるかを見る）
 * calibrate.mjs も、ここの録り出しと計算を使う。計算はすべて自作。 */
import fs from 'node:fs'; import { open, ROOT } from '../tools/lib.mjs';
export const RATE = 48000, MATS = ['wood', 'metal', 'glass', 'water', 'paper', 'drum', 'rubber', 'beans'];

/** ブラウザの中で、材料表と core.js だけを使って音を書き出す。環境変数 MAT・CORE で別のファイルに差し替えて試せる */
export async function studio() {
  const o = await open('js/snd/material.js');
  for (const f of [process.env.MAT || ROOT + '/js/snd/material.js', process.env.CORE || ROOT + '/js/snd/core.js']) await o.page.addScriptTag({ content: fs.readFileSync(f, 'utf8') });
  return {
    close: o.close, page: o.page, errors: o.errors, table: () => o.page.evaluate(() => MATERIAL),
    /** 一覧 [{mat, deg, v, damp, soft, seed, dur, patch}] → [[左,右]…]。patch は表への仮の上書き */
    async render(jobs, build = {}) {
      const raw = await o.page.evaluate(async ([jobs, build, RATE]) => {
        const out = [];
        for (const j of jobs) {
          const c = new OfflineAudioContext(2, Math.ceil(RATE * (j.dur || 2)), RATE), m = { ...MATERIAL[j.mat], ...j.patch }, deg = j.deg ?? m.walk[2];
          Snd.build(c, c.destination, { seed: 1, ...build });
          Snd.strike({ mat: j.mat, table: m, t: .02, f: Snd.freq(deg), deg, v: j.v ?? 1, damp: j.damp, soft: j.soft, seed: j.seed ?? 1 });
          const b = await c.startRendering();
          out.push([0, 1].map(ch => { const u = new Uint8Array(b.getChannelData(ch).buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }));
        }
        return out;
      }, [jobs, build, RATE]);
      return raw.map(p => p.map(s => { const b = Buffer.from(s, 'base64'); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }));
    },
  };
}

/* ---- 計算 ---- */
const biquad = (x, [b0, b1, b2, a1, a2]) => { const y = new Float64Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
/** BS.1770 のK特性（48kHz の係数は規格の表の値） */
export const kweight = x => biquad(biquad(x, [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, .73248077421585]), [1, -2, 1, -1.99004745483398, .99007225036621]);
/** 400ミリ秒の窓を10ミリ秒ずつ動かした時の、いちばん大きい音量（LUFS） */
export function momentary(chs) {
  const w = .4 * RATE, h = .01 * RATE, sums = chs.map(c => { const k = kweight(c), s = new Float64Array(k.length + 1); for (let i = 0; i < k.length; i++) s[i + 1] = s[i] + k[i] * k[i]; return s; });
  let best = 0; for (let i = 0; i + w <= chs[0].length; i += h) best = Math.max(best, sums.reduce((a, s) => a + (s[i + w] - s[i]) / w, 0));
  return -.691 + 10 * Math.log10(best + 1e-15);
}
export const db = x => 20 * Math.log10(x + 1e-12), peak = chs => db(Math.max(...chs.map(c => c.reduce((a, b) => Math.max(a, Math.abs(b)), 0))));
/** iPad の小さなスピーカーのつもりで、200Hz より下を落とす */
export const small = x => { const w = 2 * Math.PI * 200 / RATE, a = Math.sin(w) / 1.414, c = Math.cos(w), n = 1 + a, k = [(1 + c) / 2 / n, -(1 + c) / n, (1 + c) / 2 / n, -2 * c / n, (1 - a) / n]; return biquad(biquad(x, k), k); };
export function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]];[im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len; for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k); for (let i = k; i < n; i += len) { const j = i + len / 2, r = re[j] * c - im[j] * s, q = re[j] * s + im[j] * c; re[j] = re[i] - r; im[j] = im[i] - q; re[i] += r; im[i] += q; } } }
}
export function power(x, from, n, pad = n) { const re = new Float64Array(pad), im = new Float64Array(pad); for (let i = 0; i < n; i++) re[i] = (x[from + i] || 0) * (.5 - .5 * Math.cos(2 * Math.PI * i / n)); fft(re, im); return re.slice(0, pad / 2).map((r, i) => r * r + im[i] * im[i]); }
const BANDS = [0, 200, 800, 2500, 5000, 12000, 24000];
/** 1打の特徴を数字にする */
export function look(chs) {
  const x = chs[0].map((a, i) => (a + chs[1][i]) / 2), n = x.length, on = .02 * RATE | 0, N = 65536, P = power(x, on - 1024, Math.min(N, n), N), hz = RATE / N;
  let E = 0, Ef = 0, El = 0, Ea = 0, k = 0; const bands = BANDS.slice(1).map(() => 0);
  for (let i = 4; i < P.length; i++) { const f = i * hz; while (f >= BANDS[k + 1]) k++; bands[k] += P[i]; E += P[i]; Ef += P[i] * f; if (f > 200 && f < 12000) { El += Math.log(P[i] + 1e-20); Ea += P[i]; } }
  const cnt = (12000 - 200) / hz, flat = Math.exp(El / cnt) / (Ea / cnt);
  // 消え方：後ろから足した大きさが −20dB・−60dB になるまで
  const e = new Float64Array(n + 1); for (let i = n - 1; i >= 0; i--) e[i] = e[i + 1] + x[i] * x[i];
  const T = d => { let i = on; while (i < n && e[i] > e[on] * 10 ** (-d / 10)) i++; return (i - on) / RATE * 1000; };
  const env = []; for (let i = on; i + 96 < n; i += 48) { let s = 0; for (let j = 0; j < 96; j++) s += x[i + j] ** 2; env.push(Math.sqrt(s / 96)); }
  const top = env.indexOf(Math.max(...env)), c = P.length, peaks = [];
  for (let i = 8; i < c - 8; i++) { let ok = P[i] > 0; for (let j = 1; j <= 8 && ok; j++) ok = P[i] > P[i - j] && P[i] >= P[i + j]; if (ok) peaks.push([i * hz, P[i]]); }
  peaks.sort((a, b) => b[1] - a[1]);
  const small_ = chs.map(small);
  return { lufs: momentary(chs), small: momentary(small_), peak: peak(chs), rise: top, t20: T(20), t60: T(60), centroid: Ef / E, flat: 10 * Math.log10(flat), bands: bands.map(b => 100 * b / E), peaks: peaks.slice(0, 6).map(([f, p]) => [Math.round(f), +(10 * Math.log10(p / peaks[0][1])).toFixed(1)]) };
}
/** 短い窓ごとの、いちばん強い高さ（高さの動きを見る） */
export function track(x, step = .01, win = 2048, lo = 60, hi = 12000) { const r = []; for (let i = .02 * RATE; i + win < x.length && r.length < 40; i += step * RATE) { const P = power(x, i | 0, win, 16384), h = RATE / 16384; let b = Math.ceil(lo / h); for (let k = b; k < hi / h; k++) if (P[k] > P[b]) b = k; r.push(Math.round(b * h)); } return r; }

/* ---- 絵：上に波形、下に高さ×時間の濃さ ---- */
export async function picture(page, items, file, { sec = 1.2, cols = 4 } = {}) {
  const W = 380, H = 300, win = 1024, FL = 60, FH = 16000, data = items.map(({ name, x }) => {
    const im = new Uint8Array(W * H), nx = Math.floor(sec * RATE);
    for (let i = 0; i < W; i++) { const P = power(x, Math.floor(i / W * nx) - win / 2, win, 4096), h = RATE / 4096; for (let j = 0; j < H; j++) { const f = FL * (FH / FL) ** (1 - j / H), a = Math.floor(f / h), z = (f * (FH / FL) ** (1 / H)) / h; let s = P[a] || 0; for (let k = a + 1; k <= z; k++) s = Math.max(s, P[k] || 0); im[j * W + i] = Math.max(0, Math.min(255, (10 * Math.log10(s + 1e-12) + 45) * 255 / 75)); } }
    const wave = Array.from({ length: W }, (_, i) => { let m = 0; for (let k = Math.floor(i / W * nx); k < (i + 1) / W * nx; k++) m = Math.max(m, Math.abs(x[k] || 0)); return m; });
    return { name, wave, im: Buffer.from(im).toString('base64') };
  });
  const rows = Math.ceil(items.length / cols); await page.setViewportSize({ width: cols * (W + 50) + 10, height: rows * (H + 100) + 10 });
  await page.evaluate(([data, W, H, cols, sec, FL, FH]) => {
    document.body.innerHTML = ''; document.body.style.margin = 0; const c = document.createElement('canvas'); c.width = innerWidth; c.height = innerHeight; document.body.append(c); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.font = '12px sans-serif';
    data.forEach((d, n) => {
      const X = 44 + n % cols * (W + 50), Y = 20 + Math.floor(n / cols) * (H + 100), b = atob(d.im), im = g.createImageData(W, H);
      for (let i = 0; i < b.length; i++) { const v = b.charCodeAt(i) / 255; im.data.set([255 * Math.min(1, v * 1.8), 255 * Math.max(0, v * 1.7 - .55), 255 * (v < .5 ? .25 + v * .7 : Math.max(0, 1.2 - v * 1.2) + Math.max(0, v - .8) * 4), 255], i * 4); }
      g.putImageData(im, X, Y + 50); g.fillStyle = '#111'; g.fillText(d.name, X, Y - 6); g.fillStyle = '#2b6cb0'; d.wave.forEach((m, i) => g.fillRect(X + i, Y + 24 - m * 46, 1, Math.max(1, m * 92)));
      g.fillStyle = '#444'; for (const f of [100, 200, 500, 1000, 2000, 5000, 10000]) { const y = Y + 50 + H * (1 - Math.log(f / FL) / Math.log(FH / FL)); g.fillText(f < 1000 ? f : f / 1000 + 'k', X - 30, y + 4); g.fillRect(X - 4, y, 4, 1); }
      for (let t = 0; t <= sec; t += .2) { g.fillText(t.toFixed(1), X + t / sec * W - 8, Y + H + 64); }
    });
  }, [data, W, H, cols, sec, FL, FH]); await page.screenshot({ path: file });
}

if (process.argv[1]?.endsWith('inspect.mjs')) {
  const a = process.argv.slice(2), opt = k => { const i = a.indexOf('--' + k); return i < 0 ? undefined : a.splice(i, 2)[1]; };
  const dry = a.includes('--dry') && a.splice(a.indexOf('--dry'), 1), patch = JSON.parse(opt('set') || '{}'), png = opt('png'), deg = opt('deg'), v = +(opt('v') ?? 1), n = +(opt('n') ?? 6), sec = +(opt('sec') ?? 1.2), mats = a[0] ? a[0].split(',') : MATS, S = await studio();
  const jobs = mats.flatMap(mat => Array.from({ length: n }, (_, i) => ({ mat, deg: deg == null ? undefined : +deg, v, seed: 101 + i * 7, patch, dur: dry ? 5 : 2 }))), snd = await S.render(jobs, dry ? { wet: 0 } : {}), avg = k => k.reduce((p, q) => p + q, 0) / k.length;
  console.log('素材     LUFS(幅)      小SP   峰dB  立ms  -20ms -60ms 重心Hz 平坦dB | <200 -800 -2.5k -5k -12k >12k %');
  mats.forEach((mat, i) => {
    const L = snd.slice(i * n, i * n + n).map(look), A = k => avg(L.map(l => l[k])), sp = L.map(l => l.lufs);
    console.log(mat.padEnd(7), A('lufs').toFixed(1).padStart(6), `(${(Math.max(...sp) - Math.min(...sp)).toFixed(1)})`, A('small').toFixed(1).padStart(6), Math.max(...L.map(l => l.peak)).toFixed(1).padStart(6), A('rise').toFixed(0).padStart(4), A('t20').toFixed(0).padStart(6), A('t60').toFixed(0).padStart(5), A('centroid').toFixed(0).padStart(6), A('flat').toFixed(1).padStart(6), '|', L[0].bands.map((_, k) => avg(L.map(l => l.bands[k])).toFixed(0).padStart(4)).join(' '));
    console.log('        峰:', L[0].peaks.map(p => p.join('/')).join('  ')); console.log('        高さの動き(10ms毎):', track(snd[i * n][0]).slice(0, 24).join(' '));
  });
  if (png) await picture(S.page, mats.map((m, i) => ({ name: m, x: snd[i * n][0] })), png, { sec });
  await S.close();
}
