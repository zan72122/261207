// 依存ゼロの小さな束ね器：ESモジュール・WGSL・バイナリを1つの HTML にまとめる。
// 対応構文：import {a,b as c} from './x.js' / import * as N from / import d from './x.wgsl' / export function|class|const|let|default
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2] || path.join(root, 'dist/index.html');
const mods = new Map(), order = [], zoneIndex = path.join(root, 'src/world/zones/index.js');
function load(file) {
  if (mods.has(file)) return mods.get(file).id;
  const id = 'm' + mods.size; const rec = { id, code: '' }; mods.set(file, rec);
  if (file.endsWith('.bin')) { rec.code = `const ${id}={default:'${fs.readFileSync(file).toString('base64')}'};`; order.push(rec); return id; }
  if (file.endsWith('.wgsl')) { rec.code = `const ${id}={default:${JSON.stringify(fs.readFileSync(file, 'utf8'))}};`; order.push(rec); return id; }
  if (file.endsWith('.bin')) { rec.code = `const ${id}={default:${JSON.stringify(zlib.deflateSync(fs.readFileSync(file), { level: 9 }).toString('base64'))}};`; order.push(rec); return id; }
  let s = file === zoneIndex ? zoneSource() : fs.readFileSync(file, 'utf8'); const exps = [];
  const dep = (p) => load(path.resolve(path.dirname(file), p)); rec.want = [];
  s = s.replace(/^import\s+\*\s+as\s+(\w+)\s+from\s+'([^']+)';?/gm, (_, n, p) => `const ${n}=${dep(p)};`)
    .replace(/^import\s+\{([^}]+)\}\s+from\s+'([^']+)';?/gm, (_, l, p) => { const id2 = dep(p); for (const q of l.split(',')) if (q.trim()) rec.want.push([q.trim().split(/\s+as\s+/)[0], path.resolve(path.dirname(file), p)]); return `const {${l.replace(/\s+as\s+/g, ':')}}=${id2};`; })
    .replace(/^import\s+(\w+)\s+from\s+'([^']+)';?/gm, (_, n, p) => `const ${n}=${dep(p)}.default;`)
    .replace(/^export\s+default\s+/gm, () => { exps.push('default:__d'); return 'const __d='; })
    .replace(/^export\s+(const|let)\s+([^;]*?)(;|$)/gm, (_, k, body, e) => { for (const n of declNames(body)) exps.push(n); return `${k} ${body}${e}`; })
    .replace(/^export\s+(async\s+function|function\*?|class)\s+(\w+)/gm, (_, k, n) => { exps.push(n); return `${k} ${n}`; });
  rec.exps = exps.map((n) => n.split(':')[0]); for (const [n, p] of rec.want || []) { const t = mods.get(p); if (t.exps && !t.exps.includes(n)) throw new Error(`${path.basename(file)}: '${n}' は ${path.basename(p)} から書き出されていない`); }
  if (/^(import|export)\s/m.test(s)) throw new Error('未対応の import/export: ' + file + '\n' + s.match(/^(import|export)\s.*$/m)[0]);
  rec.code = `const ${id}=(()=>{\n${s}\nreturn {${exps.join(',')}};})();`; order.push(rec); return id;
}
// 区画の登録表は zones/ 以下のフォルダから自動生成する。環境変数 ZONES=a,b で絞れる（他の区画の書きかけに影響されない）
function zoneSource() { const dir = path.dirname(zoneIndex), only = process.env.ZONES ? process.env.ZONES.split(',') : null; const ids = fs.readdirSync(dir).filter((d) => fs.existsSync(path.join(dir, d, 'index.js')) && (!only || only.includes(d))).sort(); return `import { sharedZone } from '../shared.js';\n${ids.map((d) => `import { zone as ${d} } from './${d}/index.js';`).join('\n')}\nexport const ZONES = [sharedZone${ids.map((d) => ', ' + d).join('')}];`; }
// 宣言の先頭レベルのカンマで区切り、名前だけを取り出す
function declNames(b) { const o = []; let d = 0, st = 0; const push = (e) => { const m = b.slice(st, e).match(/^\s*(\w+)\s*=/); if (m) o.push(m[1]); }; for (let i = 0; i < b.length; i++) { const c = b[i]; if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d--; else if (c === ',' && d === 0) { push(i); st = i + 1; } } push(b.length); return o; }
load(path.join(root, 'src/main.js'));
const html = fs.readFileSync(path.join(root, 'src/index.html'), 'utf8');
const js = order.map((r) => r.code).join('\n').replace(/<\/script/g, '<\\/script');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html.replace('/*__BUNDLE__*/', () => js));
console.log(`${path.relative(root, out)}  ${(fs.statSync(out).size / 1e6).toFixed(2)} MB  ${mods.size} modules`);
