// 連打と静けさ：node measure/mash.mjs   → results/mash.json（元の版・改良版・抑制なし × 遊び方4種）
import { serve, launch, openGame, save, ROOT } from './lib.mjs'; import path from 'path'; import fs from 'fs';
const srv = await serve(), b = await launch(), jobs = [], wavDir = process.argv[2];
const only = process.env.ONLY && process.env.ONLY.split(',');
for (const style of only || ['gentle', 'lamp1', 'lamp3', 'random3']) for (const [v, o] of [['base', {}], ['o06', {}], ['o06', { bgm: false }], ['o06', { limits: false, bgm: false }]]) { if (style === 'gentle' && o.limits === false) continue; jobs.push([style, v, o]); }
const out = []; const work = async () => { for (let j; (j = jobs.shift());) { const [style, v, o] = j, { pg, errs, ctx } = await openGame(b, srv.url, v); await pg.addScriptTag({ path: path.join(ROOT, 'measure/drive.js') }); const r = await pg.evaluate(a => drive(a), { style, dur: /^lamp/.test(style) ? 20 : style === 'gentle' ? 110 : 40, wav: !!wavDir, ...o }); r.bgm = v === 'o06' && o.bgm !== false; r.errs = errs; if (r.pcm) { fs.mkdirSync(wavDir, { recursive: true }); fs.writeFileSync(path.join(wavDir, `${style}-${v}${r.bgm ? '' : '-nobgm'}${o.limits === false ? '-nolimit' : ''}.s16`), Buffer.from(r.pcm, 'base64')); delete r.pcm; } out.push(r); await ctx.close(); } };
await Promise.all([work(), work(), work()]); await b.close(); srv.close();
out.sort((a, b) => a.style < b.style ? -1 : a.style > b.style ? 1 : a.version < b.version ? -1 : 1);
save(`mash-${(only || ['all']).join('-')}.json`, out.map(({ line, mom, ...r }) => r));
console.log('遊び方   版                 BGM 叩いた 鳴った 30ms内 最大重なり 平均重なり 平均LUFS 最大0.4s ピーク 山場前');
for (const r of out) console.log(r.style.padEnd(8), r.version.padEnd(12), r.bgm ? 'あり' : 'なし', String(r.taps).padStart(5), String(r.sounds).padStart(6), String(r.close).padStart(6), String(r.maxVoices).padStart(8), String(r.meanVoices).padStart(10), String(r.I).padStart(9), String(r.M).padStart(8), String(r.peak).padStart(7), r.hush, r.hushAt, r.phase, r.stat ? JSON.stringify(r.stat) : '', r.errs.length ? r.errs : '');
