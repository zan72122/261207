// 空の雲を、元作品の体積雲の式（sky.wgsl）で一度だけ計算し、全天の帯の絵 assets/sky_light.webp（雲の光）と sky_clear.webp（透け具合）へ焼く
import { launch } from './pw.mjs'; import fs from 'node:fs'; import * as esbuild from 'esbuild';
const W = +(process.argv[2] || 8192), Hh = +(process.argv[3] || 1408);
const r = await esbuild.build({ entryPoints: ['tools/sky_page.js'], bundle: true, write: false, format: 'iife' }); const b = await launch(); const p = await b.newPage(); p.on('console', (m) => console.log(m.text())); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.setContent('<canvas id=c></canvas>'); await p.addScriptTag({ content: r.outputFiles[0].text });
const d = await p.evaluate(([w, h]) => window.bakeSky(w, h), [W, Hh]); d.forEach((u, i) => { const f = ['assets/sky_light.webp', 'assets/sky_clear.webp'][i]; fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); console.log(f, (fs.statSync(f).size / 1e3).toFixed(0), 'KB'); }); await b.close();
