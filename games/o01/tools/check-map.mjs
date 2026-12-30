// 意味マップとコードの照合。--write で WORLDVIEW.md の表を map.json から書き直す
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8');
const M = JSON.parse(rd('tools/map.json')), code = new Map();
for (const f of fs.readdirSync(path.join(R, 'src'))) for (const m of rd('src/' + f).matchAll(/@意味 ([^*\n]+?)\s*\*\//g)) code.set(m[1], [...(code.get(m[1]) || []), f]);
const cats = [...new Set(M.map(x => x[0]))], cnt = c => M.filter(x => x[0] === c).length;
const table = `<!--MAP-->\n全${M.length}件（${cats.map(c => c + cnt(c)).join('・')}）\n\n| # | 種類 | 名前 | 森の中での意味 | 実装 |\n|---|---|---|---|---|\n${M.map((x, i) => `| ${i + 1} | ${x[0]} | ${x[1]} | ${x[2]} | ${(code.get(x[1]) || ['なし'])[0]} |`).join('\n')}\n<!--/MAP-->`;
if (process.argv.includes('--write')) fs.writeFileSync(path.join(R, 'WORLDVIEW.md'), rd('WORLDVIEW.md').replace(/<!--MAP-->[\s\S]*<!--\/MAP-->/, () => table));
const doc = rd('WORLDVIEW.md'), rows = [...doc.matchAll(/^\| \d+ \| [^|]+ \| ([^|]+) \|/gm)].map(m => m[1].trim()), said = +(doc.match(/全(\d+)件/) || [])[1], err = [];
for (const n of rows) if (!code.has(n)) err.push('コードに無い: ' + n); for (const [n, f] of code) { if (!rows.includes(n)) err.push('表に無い: ' + n); if (f.length > 1) err.push('印が重複: ' + n); }
if (new Set(rows).size !== rows.length) err.push('表の名前が重複'); if (said !== rows.length) err.push(`件数の表記 ${said} と行数 ${rows.length} が違う`);
// 仕組みの数も実装から数える：音の役・場所・動物は同じ8
const { TRACKS, ROLE } = await import('../src/score.js'), ord = JSON.parse(rd('src/places.js').match(/export const ORDER = (\[[^\]]+\])/)[1].replace(/'/g, '"')); const sm = [TRACKS.length, Object.keys(ROLE).length, ord.length, cnt('音のする物'), cnt('なかま') - 2];
if (sm.some(x => x !== 8)) err.push('8つの役・場所・動物の数がそろっていない: ' + sm);
console.log(`表 ${rows.length}件 / コードの印 ${code.size}件 / 表記 ${said}件 / 役・規則・場所・物・動物 ${sm.join('・')}`); console.log(err.length ? err.join('\n') : '一致'); process.exit(err.length ? 1 : 0);
