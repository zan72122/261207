// ブラウザの起動口。何人も同時に検査するので、同時に動かす数を絞る（待ち行列）。時間切れも必ずつける。
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const SLOTS = +(process.env.TOY_SLOTS || 5), DIR = '/tmp/toy-gate'; fs.mkdirSync(DIR, { recursive: true });
const alive = p => { try { process.kill(p, 0); return true; } catch { return false; } };
export async function open(limitSec = 420) {
  const t0 = Date.now(); let mine = null;
  while (!mine) {
    for (let i = 0; i < SLOTS && !mine; i++) { const f = path.join(DIR, 's' + i); try { fs.writeFileSync(f, String(process.pid), { flag: 'wx' }); mine = f; } catch { try { const p = +fs.readFileSync(f, 'utf8'); if (p && !alive(p)) fs.rmSync(f, { force: true }); } catch {} } }
    if (!mine) { if (Date.now() - t0 > 540000) { console.error('混雑で9分待っても空かなかった。もう一度実行する'); process.exit(3); } await new Promise(r => setTimeout(r, 400 + Math.random() * 500)); }
  }
  const free = () => { try { if (+fs.readFileSync(mine, 'utf8') === process.pid) fs.rmSync(mine, { force: true }); } catch {} };
  process.on('exit', free); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(4));
  setTimeout(() => { console.error(`${limitSec}秒で時間切れ（無限ループか重すぎの疑い）`); process.exit(5); }, limitSec * 1000).unref();
  const b = await chromium.launch(); const c = b.close.bind(b); b.close = async () => { await c(); free(); }; return b;
}
