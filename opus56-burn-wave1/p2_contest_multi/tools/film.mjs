// 通しプレイの動画（約1分以内）。使い方: ./film <html> <出力mp4> [最大秒] [幅x高さ]
import fs from 'fs'; import { execFileSync } from 'child_process'; import { launch, open } from './lib.mjs';
const [html, out, max = '100', size = '960x640'] = process.argv.slice(2); const [w, h] = size.split('x').map(Number); const b = await launch(); const P = await open(b, html, { w, h }); if (!await P.ready()) process.exit(1);
await P.pause(true); const tmp = fs.mkdtempSync('/tmp/p2film'); const FPS = 6; let acc = 0, n = 0; const wall = Date.now(); let last = await P.state(), end = 0, sim = 0;
const step = async s => { while (s > 1e-6) { const d = Math.min(s, 1 / FPS - acc); await P.adv(d); acc += d; s -= d; sim += d; if (acc >= 1 / FPS - 1e-6) { acc = 0; await P.shot(`${tmp}/${String(n++).padStart(5, '0')}.jpg`, 75); } } };
await step(2.5); while (sim < +max && Date.now() - wall < 75000) { if (last.finished) { if (!end) end = sim; if (sim - end > 9) break; await step(0.5); } else { const t = (await P.targets())[0]; if (t) await P.act(t, step); await step(0.6); } last = await P.state(); }
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', `${tmp}/%05d.jpg`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { timeout: 40000 }); fs.rmSync(tmp, { recursive: true });
console.log(JSON.stringify({ out, simSec: Math.round(sim), frames: n, finished: last.finished, progress: last.progress, errors: P.log.errors.length })); await b.close();
