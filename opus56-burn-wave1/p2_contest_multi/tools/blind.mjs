// 案名を伏せた監査用一式を作る。使い方: node blind.mjs <出力フォルダ> <対応表の置き場所> <種> <id=html>...
// HTML からコメント・title・案IDの文字列を取り除き、果物の仮名を無作為に割り当てる。対応表は監査役に渡さない
import fs from 'fs'; import path from 'path';
const [out, map, seed, ...items] = process.argv.slice(2); let s = +seed; const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const names = (process.env.P2_NAMES || 'mikan ringo budou nashi momo suika ichigo kaki kiwi lemon').split(' '); const sh = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
const code = sh(names), M = {}; sh(items).forEach((it, i) => { const [id, f] = it.split('='); let h = fs.readFileSync(f, 'utf8'); h = h.replace(/<title>[\s\S]*?<\/title>/i, '<title>-</title>').replace(/<!--[\s\S]*?-->/g, '').split(id).join('x' + i); const d = path.join(out, code[i]); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'game.html'), h); M[code[i]] = id; });
fs.mkdirSync(path.dirname(map), { recursive: true }); fs.writeFileSync(map, JSON.stringify(M, null, 1)); console.log(Object.keys(M).sort().join(' '));
