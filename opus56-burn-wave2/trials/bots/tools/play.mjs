// 4種のボットが同じ時刻にどんな画面になっているかを、1枚に並べる。例: node tools/play.mjs --at 120 --seed 101 --out figs/play.jpg
import { createRequire } from 'node:module';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { ROOT } from './run.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), o = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(s => s.trim().split(/\s+/))), at = o.at || '120', dir = mkdtempSync(join(tmpdir(), 'play-')), bots = ['idle', 'mash', 'curious', 'shortest'], name = { idle: '放置型', mash: '連打型', curious: '好奇心型', shortest: '最短型' }, title = { m09: 'm09 しゃぼんだま', m01: 'm01 ゆきだるま' };
await Promise.all(['m09', 'm01'].map(b => promisify(execFile)('node', [join(ROOT, 'tools/shots.mjs'), '--build', b, '--bots', bots.join(','), '--seed', o.seed || '101', '--at', at, '--out', dir, '--marks', '1'])));
const img = (b, z) => `data:image/jpeg;base64,${readFileSync(join(dir, `${b}_${z}_${at.padStart(3, '0')}.jpg`)).toString('base64')}`;
const html = `<style>body{margin:0;padding:20px;width:1560px;background:#fff;color:#191919;font:17px IPAPGothic,"Hiragino Sans","Noto Sans JP",sans-serif}h2{font-size:20px;margin:0 0 8px}.r{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px}img{width:100%;display:block;border-radius:6px}figcaption{margin-top:6px}figure{margin:0}</style>` + ['m09', 'm01'].map(b => `<h2>${title[b]}（${at}秒後）</h2><div class="r">${bots.map(z => `<figure><img src="${img(b, z)}"><figcaption>${name[z]}</figcaption></figure>`).join('')}</div>`).join('');
const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1600, height: 800 } }); await p.setContent(html); await p.locator('body').screenshot({ path: resolve(ROOT, o.out || 'figs/play.jpg'), type: 'jpeg', quality: 86 }); await br.close(); rmSync(dir, { recursive: true }); console.log(o.out || 'figs/play.jpg');
