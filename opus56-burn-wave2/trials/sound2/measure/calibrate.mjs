/* 音量そろえ。8素材の1打（強さ1、家の段）の、400ミリ秒でいちばん大きい音量を TARGET にそろえる。
 *   node measure/calibrate.mjs           測って、material.js の cal を書きかえ、results/calibrate.json に残す
 *   node measure/calibrate.mjs --check   測るだけ（書きかえない）
 * 出口（響き・丸め）まで通した、遊ぶ人の耳に届く形で測る。 */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { ROOT } from '../tools/lib.mjs'; import { studio, look, momentary, kweight, small, peak, MATS, RATE } from './inspect.mjs';
const TARGET = -27, TOL = .5, CEIL = -6, N = 40, PER = 10, check = process.argv.includes('--check'), FILE = process.env.MAT || ROOT + '/js/snd/material.js', OUT = process.env.OUT || ROOT + '/results/calibrate.json';
const r1 = x => +x.toFixed(1), r2 = x => +x.toFixed(2), avg = a => a.reduce((p, q) => p + q, 0) / a.length, sd = a => { const m = avg(a); return Math.sqrt(avg(a.map(x => (x - m) ** 2))); };
const S = await studio(), table = await S.table(), cal = {}, seed = i => 1000 + i * 17;

async function home() {
  const res = {};
  for (const mat of MATS) {
    const snd = await S.render(Array.from({ length: N }, (_, i) => ({ mat, seed: seed(i), dur: 1.2, patch: { cal: cal[mat] } })));
    const l = snd.map(momentary), p = snd.map(peak);
    res[mat] = { lufs: avg(l), sd: sd(l), min: Math.min(...l), max: Math.max(...l), peak: Math.max(...p), small: avg(snd.map(c => momentary(c.map(small)))) };
  }
  return res;
}
MATS.forEach(m => cal[m] = table[m].cal);
const before = await home();
if (!check) for (const m of MATS) cal[m] = r1(cal[m] + TARGET - before[m].lufs);
const after = check ? before : await home();

// 音階の上下と、1打ごとの長さ
const walk = {};
for (const mat of MATS) {
  const [lo, len, hm] = table[mat].walk, degs = Array.from({ length: len }, (_, i) => lo + i);
  const snd = await S.render(degs.flatMap(deg => Array.from({ length: PER }, (_, i) => ({ mat, deg, seed: seed(i + 50), dur: 1.2, patch: { cal: cal[mat] } }))));
  const by = degs.map((d, i) => snd.slice(i * PER, i * PER + PER)), l = by.map(b => avg(b.map(momentary)));
  walk[mat] = { degs, lufs: l.map(r1), spread: r1(Math.max(...l) - Math.min(...l)), peak: r1(Math.max(...snd.map(peak))) };
}
// 残響なしの、素の消え方（−60dB まで）
const dry = {}; for (const mat of MATS) { const L = (await S.render(Array.from({ length: 8 }, (_, i) => ({ mat, seed: seed(i), dur: 4 })), { wet: 0 })).map(look); dry[mat] = { t20ms: Math.round(avg(L.map(x => x.t20))), t60ms: Math.round(avg(L.map(x => x.t60))), centroidHz: Math.round(avg(L.map(x => x.centroid))) }; }

/* 計算が正しいかを、ffmpeg の ebur128 と照らす。8素材を1秒おきに2回ならべた1本で比べる */
const len = 16 * RATE, tape = [new Float32Array(len), new Float32Array(len)], one = await S.render(MATS.map(mat => ({ mat, seed: 7, dur: 1, patch: { cal: cal[mat] } })));
for (let k = 0; k < 16; k++) for (const c of [0, 1]) tape[c].set(one[k % 8][c], k * RATE);
function wav(chs) { const n = chs[0].length, b = Buffer.alloc(44 + n * 8); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 8, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(3, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 8, 28); b.writeUInt16LE(8, 32); b.writeUInt16LE(32, 34); b.write('data', 36); b.writeUInt32LE(n * 8, 40); for (let i = 0; i < n; i++) { b.writeFloatLE(chs[0][i], 44 + i * 8); b.writeFloatLE(chs[1][i], 48 + i * 8); } return b; }
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'cal-')), 'tape.wav'); fs.writeFileSync(tmp, wav(tape));
const log = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', tmp, '-af', 'ebur128=framelog=info', '-f', 'null', '-'], { encoding: 'utf8' }).stderr; fs.rmSync(path.dirname(tmp), { recursive: true });
const theirs = [...log.matchAll(/t:\s*([\d.]+)\s+.*?M:\s*(-?[\d.]+)/g)].map(m => [+m[1], +m[2]]), K = tape.map(kweight), h = RATE / 10;
const pow = i => K.reduce((a, k) => { let s = 0; for (let j = i * h; j < (i + 4) * h; j++) s += k[j] * k[j]; return a + s / (4 * h); }, 0), lu = p => -.691 + 10 * Math.log10(p + 1e-15), P = Array.from({ length: len / h - 3 }, (_, i) => pow(i));
const g1 = P.filter(p => lu(p) > -70), rel = lu(avg(g1)) - 10, mineI = lu(avg(g1.filter(p => lu(p) > rel)));
const diffs = theirs.map(([t, m]) => { const i = Math.round(t * 10) - 4; return i >= 0 && i < P.length && m > -60 ? Math.abs(lu(P[i]) - m) : null; }).filter(x => x != null);
const cross = { 比べた窓の数: diffs.length, 瞬間音量の差の最大LU: r2(Math.max(...diffs)), 通しの音量_自作: r2(mineI), 通しの音量_ffmpeg: +log.match(/Integrated loudness:\s+I:\s*(-?[\d.]+)/)[1] };

const ok = MATS.every(m => Math.abs(after[m].lufs - TARGET) <= TOL && after[m].peak <= CEIL && walk[m].peak <= CEIL) && cross.瞬間音量の差の最大LU <= .11;
const rows = Object.fromEntries(MATS.map(m => [m, { cal: cal[m], lufs: r2(after[m].lufs), 打ごとの標準偏差: r2(after[m].sd), 最小: r1(after[m].min), 最大: r1(after[m].max), ピークdBFS: r1(after[m].peak), 小さなスピーカー: r1(after[m].small), 段ごと: walk[m], 響きなしの消え方: dry[m] }]));
console.log('素材      cal   LUFS  ±sd   最小   最大  峰dB  小SP | 段の差 段の峰 | -20ms -60ms 重心');
for (const m of MATS) console.log(m.padEnd(7), String(cal[m]).padStart(5), after[m].lufs.toFixed(2).padStart(7), after[m].sd.toFixed(2), after[m].min.toFixed(1), after[m].max.toFixed(1), after[m].peak.toFixed(1), after[m].small.toFixed(1), '|', String(walk[m].spread).padStart(4), String(walk[m].peak).padStart(5), '|', dry[m].t20ms, dry[m].t60ms, dry[m].centroidHz, ' ', walk[m].lufs.join(' '));
console.log(cross, ok ? '合格' : '線の外あり', S.errors.filter(e => !/404/.test(e)).join('\n')); await S.close();
if (!check) {
  let src = fs.readFileSync(FILE, 'utf8');
  for (const m of MATS) src = src.replace(new RegExp(`(\\n  ${m}: \\{[\\s\\S]*?cal: )-?[\\d.]+`), `$1${cal[m]}`);
  fs.writeFileSync(FILE, src);
  fs.writeFileSync(OUT, JSON.stringify({ 作成: new Date().toISOString(), 目標LUFS: TARGET, 許す差: TOL, ピーク上限: CEIL, 打数: N, 合格: ok, 素材: rows, 計算の照合: cross }, null, 1) + '\n');
}
