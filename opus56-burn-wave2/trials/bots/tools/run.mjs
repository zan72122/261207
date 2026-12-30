// ボットに遊ばせて記録する。
// 例: node tools/run.mjs --builds m09,m01 --bots idle,mash,curious,shortest,twin --seeds 1-20 --secs 180 --out results/main.jsonl
// 1行 = 1回ぶんの遊び。すでに記録がある組み合わせは飛ばすので、途中で止めても続きから再開できる。
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isAbsolute, dirname, join } from 'node:path';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
const { chromium } = createRequire(import.meta.url)('playwright');
export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// 測る版の一覧：file = 開くファイル、game = 使う指標・対象の定義、more = その版だけの追加ファイル
export const BUILDS = {
  m09: { game: 'm09', file: 'games/m09/index.html' }, m01: { game: 'm01', file: 'games/m01/index.html' }, c08: { game: 'c08', file: 'games/c08/index.html' },
};
export const register = (id, o) => { BUILDS[id] = o; };
if (existsSync(join(ROOT, 'dummies/list.json'))) Object.assign(BUILDS, JSON.parse(readFileSync(join(ROOT, 'dummies/list.json'), 'utf8')));

export const VIEW = { width: 1194, height: 834 };
export async function openPage(browser, build, cfg, scale = 1) {
  const B = BUILDS[build]; if (!B) throw new Error('知らない版: ' + build);
  const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: scale }), page = await ctx.newPage(), problems = [];
  page.on('pageerror', e => problems.push('pageerror ' + e.message)); page.on('request', r => { if (/^https?:/.test(r.url())) problems.push('外部通信 ' + r.url()); });
  await page.addInitScript(c => { window.__BOT_CFG = c; }, cfg);
  for (const f of ['src/harness.js', 'src/bots.js', `src/games/${B.game}.js`, ...(B.more || [])]) await page.addInitScript({ path: join(ROOT, f) });
  await page.goto(pathToFileURL(join(ROOT, B.file)).href + (B.query || '')); return { ctx, page, problems };
}
export async function playOnce(browser, build, cfg) {
  const { ctx, page, problems } = await openPage(browser, build, cfg);
  try { const r = await page.evaluate(() => window.__HARNESS.run()); r.problems = problems; return r; } finally { await ctx.close(); }
}
const REPLAY = ['twin', 'late']; // 最短型の手の動きを、一部だけ変えて再生するボット
const range = s => s.split(',').flatMap(p => { const [a, b] = p.split('-').map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a]; });

async function main() {
  const A = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(s => { const [k, ...v] = s.trim().split(/\s+/); return [k, v.join(' ') || '1']; }));
  const builds = (A.builds || 'm09,m01').split(','), bots = (A.bots || 'idle,mash,curious,shortest,twin').split(','), seeds = range(A.seeds || '1-3'), secs = +(A.secs || 180), rate = +(A.rate || 4), out = isAbsolute(A.out || '') ? A.out : join(ROOT, A.out || 'results/main.jsonl');
  mkdirSync(dirname(out), { recursive: true }); const key = r => [r.build, r.bot, r.seed, r.secs, r.rate].join('|'), have = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(Boolean).map(l => key(JSON.parse(l))) : []);
  // twin・late（照合用）は、同じ種の shortest の手の動きが要るので、組にして続けて走らせる
  const jobs = []; for (const seed of seeds) for (const build of builds) { const todo = bots.filter(bot => !have.has(key({ build, bot, seed, secs, rate }))); const rep = todo.filter(b => REPLAY.includes(b)); if (rep.length) jobs.push({ build, seed, bots: [...todo.filter(b => b === 'shortest'), ...rep], needLog: true }); for (const b of todo) if (!rep.includes(b) && !(b === 'shortest' && rep.length)) jobs.push({ build, seed, bots: [b] }); }
  const n = +(A.workers || Math.max(1, os.cpus().length)), t0 = Date.now(); let i = 0, doneN = 0; const total = jobs.reduce((s, j) => s + j.bots.length, 0); console.log(`${total} 回ぶんを ${n} 並列で実行`);
  await Promise.all(Array.from({ length: Math.min(n, jobs.length) }, async () => {
    const browser = await chromium.launch();
    while (i < jobs.length) {
      const j = jobs[i++]; let log = null;
      const list = j.needLog && !j.bots.includes('shortest') ? ['shortest!', ...j.bots] : j.bots;
      for (const raw of list) {
        const bot = raw.replace('!', ''), cfg = { bot, gameSeed: j.seed, botSeed: j.seed, secs, rate, keepLog: j.needLog && bot === 'shortest', log: REPLAY.includes(bot) ? log : undefined };
        const r = await playOnce(browser, j.build, cfg); if (r.log) log = r.log; delete r.log; if (raw.endsWith('!')) continue;
        r.series = r.series.map((m, i) => ({ t: i + 1, m })).filter(x => x.t % 10 === 0); // 途中経過は10秒ごとに残す
        appendFileSync(out, JSON.stringify({ build: j.build, bot, seed: j.seed, secs, rate, ...r }) + '\n'); doneN++;
        if (r.errors.length || r.problems.length) console.log('! ', j.build, bot, j.seed, r.errors[0] || '', r.problems[0] || '');
        if (A.verbose) console.log(j.build.padEnd(16), bot.padEnd(9), String(j.seed).padStart(3), JSON.stringify(r.metrics), 'tap', r.hand.taps, r.ms.boot + '+' + r.ms.play + 'ms'); else if (doneN % 40 === 0) console.log(`${doneN}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)}秒`);
      }
    }
    await browser.close();
  }));
  console.log(`完了 ${doneN}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)}秒 → ${A.out || 'results/main.jsonl'}`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
