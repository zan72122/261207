// 連打の計測。30ms抑制と4声制限を2×2で切り替え、発音数（予約の区間）と実際の波形（ブラウザの OfflineAudioContext）を測る
// 使い方: node tools/mash.mjs        … 結果を JSON 行で出す（Playwright の Chromium が要る）
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { createRequire } from 'module'; import { execSync } from 'child_process';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); const need = () => { for (const b of ['/', execSync('npm root -g').toString().trim() + '/']) try { return createRequire(b)('playwright'); } catch { } throw new Error('playwright が見つからない'); };
const srv = http.createServer((q, r) => { const f = path.join(R, decodeURI(q.url.split('?')[0])); if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!doctype html>'); } fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', /\.m?js$/.test(f) ? 'text/javascript' : 'text/plain'); r.end(d); }); }).listen(0);
await new Promise(r => srv.on('listening', r)); const url = `http://127.0.0.1:${srv.address().port}/`;
const SC = {                                                 // 指の動き：[名前, 仲間の数, 1秒あたりのタップ, 同時の指, 高さを散らすか, 役]
  a: ['1本指・同じ所を1秒8回', 0, 8, 1, false, 'bell'], b: ['5本指で同時に同じ所・1秒4回', 0, 4, 5, false, 'bell'], c: ['5本指でばらばらの所・1秒6回ずつ', 0, 6, 5, true, 'bell'],
  d: ['8ひきの曲の中で、5本指でばらばら・1秒6回ずつ', 8, 6, 5, true, 'acorn'], e: ['8ひきの曲だけ（連打なし）', 8, 0, 0, false, 'acorn'] };
const CF = [['両方なし', 99, 0], ['30msだけ', 99, .03], ['4声だけ', 4, 0], ['両方あり', 4, .03]];
const run = async ([sc, voices, gap]) => {
  const { Music } = await import('/src/music.js'), { TRACKS, ROLE } = await import('/src/score.js'), { rng } = await import('/src/voices.js');
  const [, n, rate, fingers, spread, tr] = sc, LEN = 12, A = 4, B = 10; let v = 0; const r = rng(9), MR = Math.random; Math.random = rng(5);
  const c = new OfflineAudioContext(2, LEN * 44100, 44100), log = [], make = c.createBufferSource.bind(c);
  c.createBufferSource = () => { const s = make(), st = s.start.bind(s), sp = s.stop.bind(s); s.start = (t = 0) => { s.a = t; s.b = t + (s.buffer?.duration || 0) / s.playbackRate.value; log.push(s); st(t); }; s.stop = t => { s.b = Math.min(s.b, t); sp(t); }; return s; };
  const m = new Music(c, { now: () => v, voices, gap }), only = new Set(), op = m.play.bind(m); m.play = (k, ...a) => { const q = log.length, s = op(k, ...a); for (let i = q; i < log.length; i++) if (ROLE[k]) only.add(log[i]); return s; };
  m.start(.05); for (const k of TRACKS.slice(0, n)) m.join(k, 0, true); if (n) m.scene = 'encore';
  const taps = []; if (rate) for (let f = 0; f < fingers; f++) for (let i = 0; i < (B - A) * rate; i++) taps.push({ t: A + i / rate + (spread ? r() * .12 : r() * .012), l: spread ? (r() * 5) | 0 : 2 }); taps.sort((a, b) => a.t - b.t);
  let i = 0; const Q = 128 * 6 / 44100, pump = () => { while (i < taps.length && taps[i].t <= v) { m.tap(tr, taps[i].l); i++; if (!n) { m.rec.get(tr).t0 = v; m.rec.get(tr).taps = 1; m.rec.get(tr).last = v; } } m.tick(v + .14); m.drain(v); };
  for (let k = 1; k * Q < LEN - .2; k++) c.suspend(k * Q).then(() => { v = k * Q; pump(); c.resume(); }); const w0 = performance.now(), b = await c.startRendering(), ms = performance.now() - w0; Math.random = MR;
  const L = [...only].filter(s => s.b > A && s.a < B && s.b > s.a), E = L.flatMap(s => [[Math.max(A, s.a), 1], [Math.min(B, s.b), -1]]).sort((x, y) => x[0] - y[0] || x[1] - y[1]); let now = 0, max = 0, last = A, area = 0; for (const [t, d] of E) { area += now * (t - last); last = t; now += d; max = Math.max(max, now); }
  const x = b.getChannelData(0), y = b.getChannelData(1); let e = 0, pk = 0, hot = 0, N = 0, pump1 = []; for (let k = A * 44100; k < B * 44100; k++) { const a = Math.abs(x[k]), q = Math.abs(y[k]), z = Math.max(a, q); e += (a * a + q * q) / 2; pk = Math.max(pk, z); if (z > .7) hot++; N++; }
  return { taps: taps.length, notes: L.length, max, mean: +(area / (B - A)).toFixed(2), rms: +(10 * Math.log10(e / N)).toFixed(1), peak: +pk.toFixed(2), hot: +(100 * hot / N).toFixed(3), ms: Math.round(ms), stat: m.pool.stat };
};
const br = await need().chromium.launch(), pg = await br.newPage(); pg.on('pageerror', e => console.log('ERR', e.message)); await pg.goto(url);
for (const k in SC) { console.log(`# ${SC[k][0]}`); for (const [nm, vo, gp] of CF) console.log(JSON.stringify({ 設定: nm, ...await pg.evaluate(run, [SC[k], vo, gp]) })); }
const mem = await pg.evaluate(async () => { const { Music } = await import('/src/music.js'); const m = new Music(new OfflineAudioContext(2, 44100, 44100)); const L = m.warmList(); const t = performance.now(); let a = 0, e = 0; for (const n of L) { const b = m.buf(n); a += b.length * 4; e += b.env.byteLength; } return { 音の数: L.length, AudioBuffer_MB: +(a / 1048576).toFixed(1), 音量表_KB: +(e / 1024).toFixed(1), 合成_ms: Math.round(performance.now() - t) }; }); console.log('# 容量', JSON.stringify(mem));
await br.close(); srv.close();
