// look.mjs — 決めた視点を撮る。 node look.mjs OUT.png '[{"p":[..],"t":[..],"f":40,"l":1,"c":0}]' [w h]
import { open } from './lib.mjs'; import fs from 'fs';
const [out, js, w = 960, h = 600] = process.argv.slice(2); const o = await open({ w: +w, h: +h }); console.log('load ms', o.load, o.errors.join('\n').slice(0, 3000)); let i = 0;
for (const v of JSON.parse(js)) { const t = Date.now(); const r = await o.p.evaluate(([v, w, h]) => { const g = window.__game; g.setLights(v.l ?? 1, v.c ?? 0); if (v.js) eval(v.js); return g.shot(w, h, v.p, v.t, v.f || 40, v.ex || 1); }, [v, +w, +h]); const u = await o.p.evaluate(([v, w, h]) => { const g = window.__game; g.shot(w, h, v.p, v.t, v.f || 40, v.ex || 1); return document.querySelector('#c').toDataURL('image/png'); }, [v, +w, +h]); fs.writeFileSync(out.replace('.png', `_${i++}.png`), Buffer.from(u.split(',')[1], 'base64')); console.log(JSON.stringify(r), Date.now() - t, 'ms'); }
console.log(o.errors.join('\n').slice(0, 3000)); await o.close();
