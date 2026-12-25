// run.mjs — ゲームを開いて式を評価し、必要なら撮る。 node run.mjs OUT 'JS(g,G を使える。配列で段に分けられる)' [w h]
import { open } from './lib.mjs'; import fs from 'fs';
const [out, js, w = 716, h = 500] = process.argv.slice(2); const o = await open({ w: +w, h: +h }); console.log('load ms', o.load, o.errors.join('\n').slice(0, 3000)); let i = 0;
for (const s of js.split(/\n?;;\n?/)) { const t = Date.now(); const r = await o.p.evaluate(async s => { const G = window.__game, g = G.g; if (!g) return G.err; const r = await (0, eval)('(async(G,g)=>{' + s + '})')(G, g); G.render(); return { r, img: document.querySelector('#c').toDataURL('image/png') }; }, s); if (typeof r === 'string') { console.log(r); break; } fs.writeFileSync(`${out}_${i}.png`, Buffer.from(r.img.split(',')[1], 'base64')); console.log(i++, JSON.stringify(r.r), Date.now() - t, 'ms'); }
console.log([...new Set(o.errors)].join('\n').slice(0, 3000)); await o.close();
