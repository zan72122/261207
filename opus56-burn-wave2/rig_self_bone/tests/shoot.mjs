// 本物の viewer.html を開いて、決めた時刻と向きで止めて撮る。CDN の three.js は同じ版の npm 配布物に差し替える（この環境から CDN に届かないため）
// 使い方: node shoot.mjs 出力フォルダ '名前=動き:秒:方位:仰角[:x:y:z:縦幅[:骨]]' …   環境変数 THREE_DIR（three の置き場）、W、H、DPR
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url), { chromium } = require('playwright'), root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const T3 = process.env.THREE_DIR; const mt = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary' };
export async function open({ W = +process.env.W || 700, H = +process.env.H || 900, DPR = +process.env.DPR || 1, query = '?shot' } = {}) {
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': mt[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); }); await new Promise(r => srv.listen(0, r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: DPR }), log = [];
  pg.on('console', m => { if (['error', 'warning'].includes(m.type())) log.push(m.type() + ': ' + m.text()); }); pg.on('pageerror', e => log.push('pageerror: ' + e.message)); pg.on('requestfailed', q => log.push('requestfailed: ' + q.url()));
  await pg.route('https://cdn.jsdelivr.net/npm/three@0.188.0/**', (rt, q) => rt.fulfill({ path: path.join(T3, q.url().split('three@0.188.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await pg.route('**/favicon.ico', rt => rt.fulfill({ status: 204, body: '' }));
  await pg.goto(`http://localhost:${srv.address().port}/viewer.html${query}`); await pg.waitForFunction('window.viewer?.ready', null, { timeout: 60000 }); return { pg, b, srv, log, close: async () => { await b.close(); srv.close(); } };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true }); const s = await open(); await s.pg.addStyleTag({ content: 'nav,#bones{display:none!important}' });
  for (const a of process.argv.slice(3)) {
    const [n, v] = a.split('='), [an, t, az, el, x, y, z, h, bones] = v.split(':'); 
    await s.pg.evaluate(([an, t, az, el, tg, h, bones]) => { const w = window.viewer; w.seek(an, t); w.view(az, el, tg, h); if (w.helper) w.helper.visible = bones; w.mesh.material.transparent = bones; w.mesh.material.opacity = bones ? .45 : 1; w.scene.updateMatrixWorld(true); w.draw(); }, [an, +t, +az, +el, x ? [+x, +y, +z] : [0, .645, 0], h ? +h : 1.62, !!bones]);
    const d = await s.pg.evaluate(() => document.getElementById('c').toDataURL('image/png')); fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(d.split(',')[1], 'base64'));
  }
  if (s.log.length) console.log(s.log.join('\n')); await s.close();
}
