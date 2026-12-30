// 1回の openGame で開いたページを、読み直しながら続けて使う（順番待ちの回数を減らすため）。中身の検査は core/smoke.mjs のものをそのまま使う。
// 同時に開くページの数は core/run.mjs の順番待ちに従う。1枚を使い続けるのは HOLD 秒まで。過ぎたら閉じて、ほかの人にゆずる。
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ROOT, openGame as coreOpen } from '../core/run.mjs';
const HOLD = (+process.env.SESSION_SEC || 60) * 1000, MAX = +process.env.SESSIONS || 3, OPS = join(ROOT, 'core/ops.js'); let live = 0, serial = 0; const waiting = [];
// 種は URL で渡す。page.js が決めた乱数を、同じ式で置きかえる
const SEED = `(() => { const s = +new URLSearchParams(location.search).get('seed') || 1, K = window.__K; K.cfg.seed = s; Math.random = K.mulberry(s * 7919 + 17); })();`;
async function start(game) { live++; const s = { born: Date.now(), mutate: null, dead: false }; try { s.base = await coreOpen(game, { cfg: { seed: 1 }, inject: [OPS, SEED], mutate: (t, f) => s.mutate ? s.mutate(t, f) : t }); s.born = Date.now(); s.base.page.on('crash', () => { s.dead = true; }); return s; } catch (e) { live--; throw e; } }
const stop = async s => { live--; await s.base.close().catch(() => { }); };
function next(game) { while (waiting.length && live < MAX) { const w = waiting.shift(); start(game).then(s => serve(game, s, w), e => { w.no(e); next(game); }); } }
async function serve(game, s, w) {
  const { opt, yes, no } = w, { page, net, crash } = s.base, cfg = opt.cfg || {};
  try {
    await page.evaluate(() => { try { sessionStorage.clear(); } catch (_) { } }).catch(() => { }); s.mutate = opt.mutate || null; const vp = opt.viewport || game.viewport; await page.setViewportSize(vp); await page.goto('about:blank'); net.length = crash.length = 0;
    await page.goto(`http://game.test/${game.entry}?seed=${cfg.seed || 1}&n=${++serial}`, { waitUntil: 'load', timeout: 60e3 });
  } catch (e) { await stop(s); no(e); next(game); return; }
  let closed = false; yes({ page, ctx: s.base.ctx, get net() { return net.slice(); }, get crash() { return crash.slice(); }, close: async () => { if (closed) return; closed = true; const w2 = !s.dead && Date.now() - s.born < HOLD && waiting.shift(); if (w2) serve(game, s, w2); else { await stop(s); next(game); } } });
}
export const openGame = (game, opt = {}) => { const c = opt.cfg || {}; if (c.clock === 'real' || c.gl === 'real' || c.audio === 'on') return coreOpen(game, opt); return new Promise((yes, no) => { waiting.push({ opt, yes, no }); next(game); }); };

// core/smoke.mjs を、「開きかた」と「操作列の受けとりかた」の2行だけ差し替えて読みこむ（検査の中身は変えない）
export async function loadSmoke() {
  let t = readFileSync(join(ROOT, 'core/smoke.mjs'), 'utf8'); const url = f => pathToFileURL(join(ROOT, f)).href, swap = (a, b) => { if (t.split(a).length !== 2) throw new Error('core/smoke.mjs の形が変わった。差し替えられない: ' + a); t = t.replace(a, () => b); };
  swap("import { ROOT, loadGame, openGame, closeBrowser, pool, argv } from './run.mjs';", `import { ROOT, loadGame, closeBrowser, pool, argv } from '${url('core/run.mjs')}';\nimport { openGame } from '${pathToFileURL(fileURLToPath(import.meta.url)).href}';`);
  swap("S = await import(pathToFileURL(join(game.dir, 'smoke.mjs')));", "S = opt.S || await import(pathToFileURL(join(game.dir, 'smoke.mjs')));");
  const d = join(tmpdir(), 'balance-selftest'); mkdirSync(d, { recursive: true }); const f = join(d, `smoke-${process.pid}.mjs`); writeFileSync(f, t); try { return (await import(pathToFileURL(f).href)).smoke; } finally { rmSync(f, { force: true }); }
}
