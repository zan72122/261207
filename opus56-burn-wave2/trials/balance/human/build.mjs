// 遊びくらべのページ（1枚で完結）を作る。   node human/build.mjs   → human/play.html
// ゲームの本文は1回だけ埋めこみ、版ごとの数値は、開くときに core/run.mjs の patchSource（同じ関数の書き写し）で差し替える。
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, patchSource } from '../core/run.mjs';
import balance from '../games/m09/balance.mjs';
import versions from '../games/m09/variants.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), read = f => readFileSync(join(ROOT, f), 'utf8');

// 「4回だけ」で出す版。理由：
//  K … 原本。ほかの答えの基準になる
//  R … 山場がいちばん早い版。W … いちばん遅い版。この2つで「早い・遅い」が分かれなければ、道具か説明が悪いと分かる
//  P … ストロー1回の玉を9個から3個に減らした版。「触ったかい」の質問が効くかを見る
//  残り（T・M・H・D・S）は、この4つの間に入る弱い差なので、10回のときだけ出す
const SHORT = ['K', 'R', 'W', 'P'];

const game = read('games/m09/game/index.html'), used = new Set(versions.flatMap(v => Object.keys(v.values))), params = balance.params.filter(p => used.has(p.id)).map(({ id, base, find, file }) => ({ id, base, find, file }));
const seen = new Map(); for (const v of versions) { const h = createHash('sha256').update(patchSource(game, 'index.html', params, v.values)).digest('hex'); if (seen.has(h)) throw new Error(`${v.code} と ${seen.get(h)} の中身が同じ`); seen.set(h, v.code); } // 1か所に当たらない数値があれば、ここで止まる
for (const c of SHORT) if (!versions.some(v => v.code === c)) throw new Error('「4回だけ」の版が見つからない: ' + c);
const list = versions.map(({ code, values }) => ({ code, values })), build = createHash('sha256').update(game + JSON.stringify([params, list])).digest('hex').slice(0, 8);
const js = v => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const fill = { __BUILD__: js(build), __GAME__: js(game), __PARAMS__: js(params), __VERSIONS__: js(list), __SHORT__: js(SHORT), __PATCH__: patchSource.toString(), __YAMABA__: 'data:image/jpeg;base64,' + readFileSync(join(HERE, 'yamaba.jpg')).toString('base64') };
const html = readFileSync(join(HERE, 'template.html'), 'utf8').replace(/__(BUILD|GAME|PARAMS|VERSIONS|SHORT|PATCH|YAMABA)__/g, k => fill[k]); writeFileSync(join(HERE, 'play.html'), html);
console.log(`human/play.html ${(html.length / 1024).toFixed(0)}KB  版 ${list.length}（${[...seen.values()].join('')}） 印 ${build}`); process.exit(0);
