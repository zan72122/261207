// 見くらべの一覧： node bench/q3/sheet.mjs [set=0] [out] [方式=RFCBA]。横＝0.2/0.5/1/2秒、縦＝方式。results/q3_poses.json が要る
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
import { bundle, page, slot, ARGS } from '../../tools/shot.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), [set = '0', out = '.tmp/q3/sheet.png', ids = 'RFCBA'] = process.argv.slice(2);
const js = await bundle(path.join(ROOT, 'src/dev/q3.js'), { loader: { '.json': 'json' } }), free = await slot(2), b = await chromium.launch({ args: ARGS }), p = await b.newPage({ viewport: { width: 480, height: 320 } });
p.on('pageerror', (e) => console.log('[error]', e.message)); await p.route('http://dev.local/**', (r) => r.fulfill({ contentType: 'text/html', body: page(js) })); await p.goto('http://dev.local/?set=' + set);
await p.waitForFunction(() => window.__done === true, null, { timeout: 90000 });
const dir = path.join(ROOT, '.tmp/q3/cells'); fs.mkdirSync(dir, { recursive: true }); const files = [];
for (const id of ids) for (let t = 0; t < 4; t++) { await p.evaluate(([i, k]) => { window.show(i, k); }, [id, t]); const f = path.join(dir, `${set}_${id}_${t}.png`); await p.screenshot({ path: f }); files.push('-label', `${id}  ${[0.2, 0.5, 1, 2][t]}s`, f); }
await b.close(); free(); execFileSync('montage', [...files, '-tile', '4x', '-geometry', '+4+4', path.resolve(ROOT, out)]); console.log(out); process.exit(0);
