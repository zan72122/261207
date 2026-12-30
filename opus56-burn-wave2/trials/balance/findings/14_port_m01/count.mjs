// 書いた量を数える（空行と注釈だけの行を除く）。1行が長い書き方なので、文字数（注釈と行頭の空白を除く）も出す
import { readFileSync, existsSync } from 'node:fs'; import { join, resolve, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), games = process.argv.slice(2).length ? process.argv.slice(2) : ['m09', 'm01'];
const count = f => { let lines = 0, chars = 0; for (let l of readFileSync(join(ROOT, f), 'utf8').split('\n')) { l = l.replace(/^\s*\/\/.*$/, '').replace(/\s+\/\/ .*$/, '').trim(); if (!l) continue; lines++; chars += l.length; } return [lines, chars]; };
const table = (name, files) => { let L = 0, C = 0; console.log(`\n${name}`); for (const f of files) if (existsSync(join(ROOT, f))) { const [l, c] = count(f); L += l; C += c; console.log(`  ${f}\t${l} 行\t${c} 字`); } console.log(`  合計\t${L} 行\t${C} 字`); return [L, C]; };
const core = table('共通部分', ['page.js', 'ops.js', 'hands.js', 'run.mjs', 'smoke.mjs', 'balance.mjs'].map(f => 'core/' + f));
for (const g of games) { const [l, c] = table(`${g} だけの部分`, ['game.mjs', 'adapter.js', 'smoke.mjs', 'play.js', 'balance.mjs'].map(f => `games/${g}/${f}`)); console.log(`  全体に占める割合（字）\t${(c / (c + core[1]) * 100).toFixed(0)}%`); }
