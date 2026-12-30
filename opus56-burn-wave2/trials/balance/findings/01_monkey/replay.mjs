// 見つけた破綻を、1件ずつ再生して「起きる／起きない」を返す。
//   node findings/01_monkey/replay.mjs                 … repro-*.json をぜんぶ
//   node findings/01_monkey/replay.mjs hero jump       … 名前の一部で選ぶ
//   node findings/01_monkey/replay.mjs --times 2       … 同じ手順を2回ずつ（毎回同じになるかを確かめる）
//   node findings/01_monkey/replay.mjs --mutate 直し方.mjs   … default export の (text, file) => text で直した版に流す（直ったかの確認用）
// 終了コード： 0 = ぜんぶ起きない ／ 1 = どれか起きる ／ 2 = 道具の問題
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, loadGame, closeBrowser, argv } from '../../core/run.mjs';
import { trial } from './gen.mjs';
const HERE = join(ROOT, 'findings/01_monkey'), a = argv(), game = await loadGame('m09'), open = a.mutate ? { mutate: (await import(pathToFileURL(resolve(String(a.mutate))))).default } : {};
let code = 0; for (const f of readdirSync(HERE).filter(f => /^repro-.*\.json$/.test(f) && (!a._.length || a._.some(q => f.includes(q)))).sort()) {
  const R = JSON.parse(readFileSync(join(HERE, f), 'utf8')), got = []; try { for (let i = 0; i < (+a.times || 1); i++) { const r = await trial(game, R, open); got.push(r.found.find(x => x.id === R.id) || null); } } catch (e) { console.log(`道具の問題  ${f}: ${String(e).slice(0, 200)}`); code = 2; continue; }
  const yes = got.filter(Boolean); if (yes.length && code < 2) code = 1; console.log(`${yes.length ? '起きる　' : '起きない'}  ${f}  ［${R.id}］ ${yes.length}/${got.length} 回${yes[0] ? `  ${yes.map(y => y.at.toFixed(2) + '秒').join('・')}  ${yes[0].detail}` : ''}`);
}
await closeBrowser(); process.exit(code);
