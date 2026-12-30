/* 作った音の書き出し：素材 × 高さ × 強さ × 種 を1音ずつ鳴らし、録音と同じ処理にかけられる形にする
 * 使い方: tools/slot.sh node measure/ref/render.mjs <書き出し先のフォルダ> [強さの数] [種の数] */
import fs from 'node:fs'; import path from 'node:path'; import { open } from '../../tools/lib.mjs';
const out = process.argv[2], SR = 48000, SEC = 1.6, V = [1, .8, .6, .4].slice(0, +process.argv[3] || 4), SEEDS = +process.argv[4] || 2;
fs.mkdirSync(out, { recursive: true });
const o = await open(''), p = o.page;
for (const f of ['material', 'core']) await p.addScriptTag({ url: o.url + `js/snd/${f}.js` });
const table = await p.evaluate(() => MATERIAL), meta = [], fd = fs.openSync(path.join(out, 'syn.i16'), 'w');
for (const mat in table) {
  const [lo, n] = table[mat].walk, jobs = [];
  for (let k = 0; k < n; k++) V.forEach((v, vi) => { for (let s = 0; s < SEEDS; s++) jobs.push({ mat, k, v, vi, s, deg: lo + k, seed: 1000 + k * 97 + vi * 13 + s * 7 }); });
  for (let k = 0; k < n; k++) for (let s = 0; s < 2; s++) jobs.push({ mat, k, v: .6, vi: 9, s, deg: lo + k, seed: 5000 + k * 31 + s, damp: .5, soft: .35, busy: 1 });   // 連打で短く・やわらかくなった時
  for (let i = 0; i < jobs.length; i += 12) {
    const part = jobs.slice(i, i + 12);
    const b64 = await p.evaluate(async ([part, SR, SEC]) => {
      const L = Math.floor(SR * SEC), all = new Int16Array(L * part.length), info = [];
      for (let j = 0; j < part.length; j++) {
        const q = part[j], c = new OfflineAudioContext(2, L, SR);
        Snd.build(c, c.destination, { seed: 1 + q.s }); Snd.strike({ mat: q.mat, t: .02, f: Snd.freq(q.deg), deg: q.deg, v: q.v, damp: q.damp, soft: q.soft, seed: q.seed });
        const b = await c.startRendering(), l = b.getChannelData(0), r = b.getChannelData(1); let pk = 1e-9;
        for (let i = 0; i < L; i++) pk = Math.max(pk, Math.abs(l[i] + r[i]) / 2);
        for (let i = 0; i < L; i++) all[j * L + i] = Math.round((l[i] + r[i]) / 2 / pk * 32000);   // 音量の差は比べないので、ここでそろえる
        info.push({ pk, f: Snd.freq(q.deg) });
      }
      const u = new Uint8Array(all.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
      return { b: btoa(s), info };
    }, [part, SR, SEC]);
    fs.writeSync(fd, Buffer.from(b64.b, 'base64')); part.forEach((q, j) => meta.push({ ...q, ...b64.info[j] }));
  }
}
fs.closeSync(fd); fs.writeFileSync(path.join(out, 'syn.json'), JSON.stringify({ sr: SR, len: Math.floor(SR * SEC), at: new Date().toISOString(), table, items: meta }));
console.log(meta.length, '音', o.errors.filter(e => !/404/.test(e))); await o.close();
