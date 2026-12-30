// TRIAL.md 6章の使い方を、まっさらなページでそのまま試す：node measure/usage.mjs → results/usage.json
import { launch, save } from './lib.mjs'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { ROOT } from './lib.mjs';
const page = body => `<!DOCTYPE html><meta charset=utf-8><body><button id=b style="width:400px;height:400px">x</button><script src="/core.js"></script><script src="/sfx.js"></script>${body}`;
const P = {
 '/sfxonly': page(`<script>Sfx.define({ pop: { lv: -30, takes: 3, layers: [{ f: 520, to: 780, a: .01, d: .2 }] } }); Core.arm(); Sfx.bake(); document.getElementById('b').addEventListener('pointerdown', () => Sfx.play('pop'));</script>`),
 '/bgm-load': page(`<script src="/compose.js"></script><script src="/bgm.js"></script><script>Core.arm(); window.B = Sfx.bake(); Bgm.load(11); Bgm.start(); Bgm.mood(1);</script>`),
 '/bgm-tap': page(`<script src="/compose.js"></script><script src="/bgm.js"></script><script>Core.arm(); window.B = Sfx.bake(); Bgm.load(11); document.getElementById('b').addEventListener('pointerup', () => { Bgm.start(); Bgm.mood(1); });</script>`),
};
const srv = http.createServer((q, r) => { if (P[q.url]) { r.writeHead(200, { 'content-type': 'text/html' }); r.end(P[q.url]); return; } const f = path.join(ROOT, 'o06/js/snd', path.basename(q.url)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': 'text/javascript' }); r.end(fs.readFileSync(f)); }); await new Promise(r => srv.listen(0, r));
const b = await launch(['--autoplay-policy=document-user-activation-required']);
const out = []; await Promise.all(Object.keys(P).map(async u => { for (const touch of [false, true]) { const cx = await b.newContext({ viewport: { width: 600, height: 600 }, hasTouch: true }), pg = await cx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message)); await pg.goto(`http://localhost:${srv.address().port}${u}`); if (u !== '/sfxonly') await pg.evaluate(() => B); else await pg.waitForTimeout(500);
  await pg.evaluate(() => Core.onBuild(c => { const a = c.createAnalyser(); a.fftSize = 32768; Core.bus.out.connect(a); window.__a = a; window.__pk = 0; setInterval(() => { const d = new Float32Array(32768); a.getFloatTimeDomainData(d); for (const v of d) __pk = Math.max(__pk, Math.abs(v)); }, 200); }));
  if (touch) await pg.touchscreen.tap(200, 200); else await pg.mouse.click(200, 200); await pg.waitForTimeout(u === '/sfxonly' ? 1200 : 8000);
  const r = await pg.evaluate(() => ({ state: Core.ctx && Core.ctx.state, played: Sfx.stat.play, on: typeof Bgm !== 'undefined' && Bgm.on, bgmGain: typeof Bgm !== 'undefined' && Bgm.bus.g && Bgm.bus.g.gain.value, peakdB: +(20 * Math.log10(__pk + 1e-9)).toFixed(1) })); out.push({ page: u, input: touch ? '指' : 'マウス', ...r, errs }); await cx.close(); }
})); console.table(out.map(({ errs, ...o }) => o)); save('usage.json', out); await b.close(); srv.close();
