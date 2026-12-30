// 決めた時刻の画面を撮る。例: node tools/shots.mjs --build m09 --bots idle,mash --seed 1 --at 30,60,180 --out /tmp/x --marks 1
// 測定と同じ計算を進め、撮る瞬間だけ描画する。--marks 1 で、直前10秒に触った場所を赤い点で重ねる
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { openPage } from './run.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const A = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(s => { const [k, ...v] = s.trim().split(/\s+/); return [k, v.join(' ') || '1']; }));
const at = (A.at || '180').split(',').map(Number), secs = Math.max(...at), seed = +(A.seed || 1); mkdirSync(A.out, { recursive: true });
await Promise.all((A.bots || 'idle,mash,curious,shortest').split(',').map(async bot => {
  const b = await chromium.launch(), { page } = await openPage(b, A.build, { bot, gameSeed: seed, botSeed: seed, secs, rate: +(A.rate || 4), photo: true }, +(A.scale || 1));
  await page.evaluate(async () => { const H = window.__HARNESS, G = window.__ADAPTER; await H.boot(G); G.start(H.cfg, H.mulberry); const c = { rnd: H.mulberry(H.cfg.botSeed * 104729 + 3), W: innerWidth, H: innerHeight, period: Math.round(60 / H.cfg.rate), press: 5, game: G, hand: H.hand }; const bot = window.__BOTS[H.cfg.bot](c); let f = 0; const marks = []; window.__go = async (sec, dots) => { while (f < sec * 60) { f++; const p = H.applyHand(bot.next().value || null); if (p) marks.push([f, ...p]); await H.frame(); G.onFrame(f / 60); } const url = await H.shot(); if (!dots) return url; const im = new Image(); im.src = url; await im.decode(); const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const x = k.getContext('2d'), s = im.width / innerWidth; x.drawImage(im, 0, 0); for (const [q, a, b2] of marks) if (f - q < 600) { x.fillStyle = `rgba(255,0,40,${.25 + .6 * (1 - (f - q) / 600)})`; x.beginPath(); x.arc(a * s, b2 * s, 6 * s, 0, 7); x.fill(); } return k.toDataURL('image/jpeg', .88); }; });
  for (const t of at) { const u = await page.evaluate(([t, m]) => window.__go(t, m), [t, !!A.marks]); writeFileSync(join(A.out, `${A.build}_${bot}_${String(t).padStart(3, '0')}.jpg`), Buffer.from(u.split(',')[1], 'base64')); }
  console.log(A.build, bot, JSON.stringify(await page.evaluate(() => window.__ADAPTER.metrics()))); await b.close();
}));
