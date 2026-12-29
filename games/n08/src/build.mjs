// node build.mjs <three/esbuild のある node_modules の親> <assets.bin> <出力.html> [本体js…]
// 単一HTML = [ライブラリ(縮小)] + [素材(base64)] + [部品ストック(読める形)] + [ゲーム本体(読める形)]
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const [, , nm, bin, out, ...mainArg] = process.argv, here = path.dirname(new URL(import.meta.url).pathname);
const esbuild = createRequire(path.resolve(nm) + '/x.js')('esbuild');
const read = d => fs.existsSync(`${here}/${d}`) ? fs.readdirSync(`${here}/${d}`).filter(f => f.endsWith('.js')).sort().map(f => fs.readFileSync(`${here}/${d}/${f}`, 'utf8').trim()).join('\n\n') : ''; const stock = read('stock'), fresh = read('parts'), parts = stock + '\n\n/* ━━━━━━━━ ここから下は n08 で足した部品 ━━━━━━━━ */\n\n' + fresh; // stock = 前作からそのまま持ってきた部品（書きかえない）
const main = (mainArg.length ? mainArg : fs.readdirSync(here + '/game').filter(f => f.endsWith('.js')).sort().map(f => `${here}/game/${f}`)).map(f => fs.readFileSync(f, 'utf8').trim()).join('\n\n');
const names = [...new Set([...(parts + main).matchAll(/THREE\.([A-Za-z]\w*)/g)].map(m => m[1]).concat([...(parts + main).matchAll(/const \{([^}]+)\} = THREE/g)].flatMap(m => m[1].split(',').map(s => s.trim()))))].filter(n => n !== 'inflateSync');
const r = await esbuild.build({ stdin: { contents: `export {${names.join(',')}} from 'three'; export {inflateSync} from 'fflate';`, resolveDir: path.resolve(nm) }, bundle: true, minify: true, format: 'iife', globalName: 'THREE', write: false, target: 'safari15', legalComments: 'none' });
const lib = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script'), b64 = fs.readFileSync(bin).toString('base64');
const html = fs.readFileSync(here + '/page.html', 'utf8');
const put = (s, k, v) => { const i = s.indexOf(k); if (i < 0) throw new Error(k); return s.slice(0, i) + v + s.slice(i + k.length); };
let h = html; h = put(h, '/*LIB*/', lib); h = put(h, '/*ASSETS*/', b64); h = put(h, '/*PARTS*/', parts); h = put(h, '/*GAME*/', main);
h = h.trimEnd(); if (!h.endsWith('</html>')) throw new Error('must end with </html>'); fs.writeFileSync(out, h); console.log(out, (h.length / 1e6).toFixed(2) + 'MB', 'lib', (lib.length / 1e3 | 0) + 'k', 'stock', (stock.length / 1e3 | 0) + 'k', 'new parts', (fresh.length / 1e3 | 0) + 'k', 'game', (main.length / 1e3 | 0) + 'k');
