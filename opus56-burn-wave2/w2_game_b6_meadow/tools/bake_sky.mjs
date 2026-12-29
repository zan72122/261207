// 空の雲を、元作品の体積雲の式（sky.wgsl）で一度だけ計算し、全天の帯の絵 assets/sky.webp へ焼く（上半分＝雲の光、下半分＝透け具合）
import { launch } from './pw.mjs'; import fs from 'node:fs'; import * as esbuild from 'esbuild';
const W = +(process.argv[2] || 4096), Hh = +(process.argv[3] || 704);
const r = await esbuild.build({ entryPoints: ['tools/sky_page.js'], bundle: true, write: false, format: 'iife' }); const b = await launch(); const p = await b.newPage(); p.on('console', (m) => console.log(m.text())); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.setContent('<canvas id=c></canvas>'); await p.addScriptTag({ content: r.outputFiles[0].text });
const d = await p.evaluate(([w, h]) => window.bakeSky(w, h), [W, Hh]); fs.writeFileSync('assets/sky.webp', Buffer.from(d.split(',')[1], 'base64')); console.log('assets/sky.webp', (fs.statSync('assets/sky.webp').size / 1e3).toFixed(0), 'KB'); await b.close();
