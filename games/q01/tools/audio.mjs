// 音の測定：全効果音と曲を OfflineAudioContext で書き出し、最大振幅と音量を調べる。 node tools/audio.mjs
import { build } from 'esbuild'; import { createRequire } from 'node:module'; import { ROOT } from './lib.mjs';
const req = createRequire(import.meta.url); let pw; try { pw = req('playwright'); } catch { pw = createRequire('/opt/node-tools/node_modules/')('playwright'); }
const js = (await build({ stdin: { contents: `import { Audio } from './src/audio.js'; window.A = Audio;`, resolveDir: ROOT }, bundle: true, write: false, format: 'iife' })).outputFiles[0].text;
const b = await pw.chromium.launch(), p = await b.newPage(); const err = []; p.on('pageerror', e => err.push(String(e))); p.on('console', m => m.type() !== 'log' && err.push(m.text())); await p.setContent('<p>'); await p.evaluate(js);
const out = await p.evaluate(async () => {
  const SR = 44100, meas = b => { let pk = 0, s = 0, n = 0; for (let c = 0; c < b.numberOfChannels; c++) for (const v of b.getChannelData(c)) { pk = Math.max(pk, Math.abs(v)); s += v * v; n++; } return { peak: +(20 * Math.log10(pk + 1e-9)).toFixed(1), rms: +(10 * Math.log10(s / n + 1e-12)).toFixed(1) }; };
  const names = ['step', 'pop', 'pick', 'back', 'swish', 'near', 'go', 'door', 'knock', 'bell', 'happy', 'hey', 'no', 'snow', 'slide', 'whump', 'tree', 'soft', 'mini', 'orn', 'rumble', 'fanfare', 'jingle', 'cascade', 'magic', 'open', 'party'], r = {};
  for (const n of names) { const c = new OfflineAudioContext(2, SR * 3, SR), a = new A(c); a.next = 1e9; a.play(n, 3); r[n] = meas(await c.startRendering()); }
  for (const m of ['morning', 'dusk', 'night', 'party']) { const T = 24, c = new OfflineAudioContext(2, SR * T, SR), a = new A(c); a.mood = m; for (let t = 0; t < T - .3; t += .25) c.suspend(t).then(() => { a.update(); if (Math.round(t * 4) % 24 === 8) { a.play('happy', 2); a.play('bell', 3); a.play('orn', 5); } if (Math.round(t * 4) % 24 === 12) { a.play('snow'); a.play('slide', 4); } if (Math.round(t * 4) % 24 === 14) { a.play('whump', 4); a.play('tree'); a.play('mini', 2); } c.resume(); }); r['曲＋効果音:' + m] = meas(await c.startRendering()); }
  return r;
});
let bad = 0; for (const [k, v] of Object.entries(out)) { const ng = v.peak > -0.3 || v.rms < -80; bad += ng; console.log((ng ? '要確認 ' : '合格   ') + k.padEnd(12), `最大 ${v.peak} dBFS  平均 ${v.rms} dB`); } console.log('エラー', err.length, err[0] || ''); await b.close(); process.exit(bad || err.length ? 1 : 0);
