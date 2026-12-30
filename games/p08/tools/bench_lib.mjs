// Shared by bench.mjs and bench_stills.mjs: server, browser, machine lock, CPU accounting.
// Tool paths:  P08_WORK = folder that holds node_modules (three, esbuild, fflate) and locks/ ; playwright comes from the global install.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process'; import { fileURLToPath } from 'url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), WORK = process.env.P08_WORK || '/tmp/claude-0/s/371705433663/scratchpad/work';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json' };
export const args = () => { const a = process.argv.slice(2), o = {}; for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) { const n = a[i + 1]; o[a[i].slice(2)] = n === undefined || n.startsWith('--') ? true : (i++, n); } return o; };

/** --js file : serve this bundle, so that every run measures the same build. --entry x.js : bundle x.js instead of src/main.js (a stand-in scene). --built : serve the game.js on disk. */
async function gameJs(o) {
  if (o.js) return fs.readFileSync(path.resolve(o.js)); if (o.built) return fs.readFileSync(ROOT + '/game.js'); const esbuild = createRequire(WORK + '/x.js')('esbuild');
  const r = await esbuild.build({ entryPoints: [o.entry ? path.resolve(o.entry) : ROOT + '/src/main.js'], bundle: true, write: false, format: 'iife', target: 'es2022', nodePaths: [WORK + '/node_modules'], alias: { '@src': ROOT + '/src' }, logLevel: 'error' }); return Buffer.from(r.outputFiles[0].contents);
}
export async function open(o, { w, h, dpr = 1 }) {
  const js = await gameJs(o), page = o.entry ? '<!doctype html><html><head><meta charset=utf-8><style>*{margin:0}canvas{display:block}</style></head><body><canvas id=c></canvas><script src="game.js"></script></body></html>' : null;
  const srv = http.createServer((q, s) => {
    const u = decodeURIComponent(q.url.split('?')[0]); s.setHeader('cross-origin-opener-policy', 'same-origin'); s.setHeader('cross-origin-embedder-policy', 'require-corp'); s.setHeader('cache-control', 'no-store');
    const send = (b, t) => { s.setHeader('content-type', t); s.setHeader('content-length', b.length); s.end(b); };
    if (u === '/game.js') return send(js, mime['.js']); if (u === '/index.html' && page) return send(Buffer.from(page), mime['.html']);
    const alt = o.alias?.split(',').map(x => x.split('=')).find(x => u.endsWith(x[0]))?.[1];      // --alias a.bin=b.bin : stand-in for a file that does not exist yet
    fs.readFile(path.join(ROOT, path.normalize(alt ? path.posix.join(path.posix.dirname(u), alt) : '/' + u)), (e, d) => { if (e) { s.statusCode = 404; return s.end(); } send(d, mime[path.extname(u)] || 'application/octet-stream'); });
  }).listen(0);
  const { chromium } = createRequire('/opt/node22/lib/node_modules/x.js')('playwright');
  const server = await chromium.launchServer({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), b = await chromium.connect(server.wsEndpoint()), pg = await b.newPage({ viewport: { width: 1280, height: 900 } }), log = [];
  pg.on('console', m => { if (/warning|error/.test(m.type()) && !/GPU stall|status of 404/.test(m.text())) { log.push(m.text().slice(0, 600)); if (log.length < 15) console.log('[' + m.type() + ']', m.text().slice(0, 600)); } }); pg.on('pageerror', e => { log.push(e.message); console.log('[pageerror]', e.message.slice(0, 600)); });
  await pg.exposeFunction('__cpu', () => cpuTree(server.process().pid));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/bench.html?w=${w}&h=${h}&dpr=${dpr}&wait=${o.wait || 300}`); await pg.waitForFunction('window.__benchReady||window.__benchError', null, { timeout: (+(o.wait || 300) + 20) * 1000, polling: 300 });
  const er = await pg.evaluate('window.__benchError||null'); const close = async () => { await b.close().catch(() => {}); await server.close(); srv.close(); }; if (er) { await close(); throw new Error(er); }
  return { pg, log, close, pid: server.process().pid, jsBytes: js.length };
}
// ---- CPU time used by the browser and everything it started (ms). Less sensitive to other jobs on the machine than wall time.
function cpuTree(root) {
  const st = new Map(); for (const p of fs.readdirSync('/proc')) if (/^\d+$/.test(p)) try { const s = fs.readFileSync(`/proc/${p}/stat`, 'utf8'), r = s.slice(s.lastIndexOf(')') + 2).split(' '); st.set(+p, { pp: +r[1], t: +r[11] + +r[12] }); } catch { /* ended */ }
  let s = 0; for (const [p, v] of st) { let q = p; for (let i = 0; i < 12 && q > 1 && q !== root; i++) q = st.get(q)?.pp ?? 0; if (q === root) s += v.t; } return s * 10;
}
const busy = () => { const a = fs.readFileSync('/proc/stat', 'utf8').split('\n')[0].trim().split(/\s+/).slice(1).map(Number); return (a[0] + a[1] + a[2] + a[5] + a[6]) * 10; };
/** samples how many cores OTHER processes use while the bench runs */
export function watchLoad(pid) {
  const rows = [], t0 = Date.now(); let b0 = busy(), c0 = cpuTree(pid), p0 = t0;
  const id = setInterval(() => { const b = busy(), c = cpuTree(pid), t = Date.now(); rows.push({ s: Math.round((t - t0) / 1000), own: +((c - c0) / (t - p0)).toFixed(2), other: +(Math.max(0, b - b0 - (c - c0)) / (t - p0)).toFixed(2), load: fs.readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).map(Number) }); b0 = b; c0 = c; p0 = t; }, 3000);
  return () => { clearInterval(id); const o = rows.map(r => r.other).sort((a, b) => a - b); return { otherCoresMedian: o[o.length >> 1] ?? null, otherCoresMax: o.at(-1) ?? null, rows }; };
}
/** the whole machine for the bench: shot.sh takes the same lock shared */
export function lock(file = WORK + '/locks/bench.lock') {
  if (!fs.existsSync(path.dirname(file))) return Promise.resolve(() => {});
  return new Promise((ok, no) => { const t0 = Date.now(), p = spawn('flock', ['-x', file, '-c', 'echo locked; cat'], { stdio: ['pipe', 'pipe', 'inherit'] }); p.on('error', no); p.stdout.once('data', () => { console.log(`lock acquired after ${((Date.now() - t0) / 1000).toFixed(0)} s`); ok(() => p.stdin.end()); }); });
}
export const savePng = (file, dataUrl) => { fs.mkdirSync(path.dirname(file), { recursive: true }); const b = Buffer.from(dataUrl.split(',')[1], 'base64'); fs.writeFileSync(file, b); console.log(path.relative(ROOT, file), (b.length / 1024 | 0) + ' KB'); };
