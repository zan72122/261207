/* 聞き比べ用の短い wav を作業置き場へ書き出し、自作の音量計を ffmpeg の ebur128 と照合する。
 *   tools/slot.sh node measure/make-mash-clips.mjs   → 照合の結果だけを results/mash.json の loudCheck へ */
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { ROOT } from '../tools/lib.mjs'; import { boot } from './mash.mjs';
const OUT = '/tmp/claude-0/s/034418429988/scratchpad/A13/clips'; fs.mkdirSync(OUT, { recursive: true });
const o = await boot(), check = [];
for (const job of ['tri:metal', 'one:wood', 'roam', 'palm']) for (const name of ['none', 'plink', 'o06', 'touch']) {
  const { b64, lu } = await o.page.evaluate(async ([name, job]) => {
    const a = await MASH.render(POLICY.list[name], job, 11), n = a.L.length, d = new DataView(new ArrayBuffer(44 + n * 4)), w = (p, s) => [...s].forEach((c, i) => d.setUint8(p + i, c.charCodeAt(0)));
    w(0, 'RIFF'); d.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 2, true); d.setUint32(24, MASH.SR, true); d.setUint32(28, MASH.SR * 4, true); d.setUint16(32, 4, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 4, true);
    for (let i = 0; i < n; i++) { d.setInt16(44 + i * 4, Math.max(-1, Math.min(1, a.L[i])) * 32767, true); d.setInt16(46 + i * 4, Math.max(-1, Math.min(1, a.R[i])) * 32767, true); }
    const u = new Uint8Array(d.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return { b64: btoa(s), lu: MASH.loud(a.L, a.R) };
  }, [name, job]);
  const f = path.join(OUT, `${job.replace(':', '-')}_${name}.wav`); fs.writeFileSync(f, Buffer.from(b64, 'base64'));
  const log = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr, M = [...log.matchAll(/ M:\s*(-?[\d.]+)/g)].map(m => +m[1]), I = +log.match(/Integrated loudness:\s+I:\s+(-?[\d.]+)/)[1];
  check.push({ clip: `${job} ${name}`, max: +lu.max.toFixed(2), ffmpegMax: Math.max(...M), avg: +lu.avg.toFixed(2), ffmpegAvg: I });
}
await o.close(); console.table(check);
const J = path.join(ROOT, 'results/mash.json'), j = JSON.parse(fs.readFileSync(J)); j.loudCheck = { worstMaxDiff: +Math.max(...check.map(c => Math.abs(c.max - c.ffmpegMax))).toFixed(2), worstAvgDiff: +Math.max(...check.map(c => Math.abs(c.avg - c.ffmpegAvg))).toFixed(2), clips: check }; fs.writeFileSync(J, JSON.stringify(j, null, 1));
