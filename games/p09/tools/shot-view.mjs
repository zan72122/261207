import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const jobs = JSON.parse(fs.readFileSync(process.argv[2])); const out = process.argv[3]; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
await Promise.all(Object.entries(jobs).map(async ([n, o]) => { const p = await b.newPage({ viewport: { width: o.w || 900, height: o.h || 700 } }); p.on('console', m => m.type() === 'error' && console.log(n, m.text().slice(0, 900))); p.on('pageerror', e => console.log(n, 'ERR', e.message)); await p.goto('file://' + path.resolve('.cache/view.html')); const r = await p.evaluate(o => window.view(o), o); await p.screenshot({ path: `${out}/${n}.png` }); console.log(n, JSON.stringify(r)); }));
await b.close();
