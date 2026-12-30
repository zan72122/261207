// 単一ファイル化。外部の道具は使わない。
//   node build.mjs [起点=src/main.js] [出力=index.html] [--title 文字列]
// 起点から相対 import をたどり、各モジュールを関数で包んで（名前の衝突なし）依存順に並べ、1つの <script> にして html に埋め込む。
// 対応: import（既定・名前つき・* as・副作用だけ）／export（default・const let var function class・{a as b}・… from・*）／文字列固定の import()。
// 無い名前の import、見つからないファイル、構文の誤りはここで止める。行数は元のまま保つので locate() で元の行に戻せる。
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve, dirname, relative } from 'path';
import { fileURLToPath } from 'url';
import vm from 'vm';
import { ok, ITEM_COLORS } from './src/color.js';

const root = dirname(fileURLToPath(import.meta.url));

// ---- 字句解析（文字列・コメント・正規表現・テンプレートの中を読み違えないためだけの最小限）
const KW_RE = new Set(['return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'instanceof', 'else', 'do', 'yield', 'await', 'default']);
const isId = c => /[\p{ID_Start}\p{ID_Continue}$_\u200c\u200d]/u.test(c);
function lex(src, i = 0, inTpl = false) {
  const out = []; let nl = false, depth = 0; const parens = [];
  const push = (t, s, e) => { out.push({ t, s, e, v: src.slice(s, e), nl, d: depth }); nl = false; };
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (c === '\n') { nl = true; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (c === '/' && n === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === '/' && n === '*') { const e = src.indexOf('*/', i + 2); if (src.slice(i, e).includes('\n')) nl = true; i = e + 2; continue; }
    if (c === '"' || c === "'") { let j = i + 1; while (src[j] !== c) { if (src[j] === '\\') j++; if (++j > src.length) throw new Error('文字列が閉じていない'); } push('str', i, j + 1); i = j + 1; continue; }
    if (c === '`') { const e = template(src, i); push('tpl', i, e); i = e; continue; }
    if (isId(c) && !/[0-9]/.test(c) || c === '#') { let j = i + 1; while (j < src.length && isId(src[j])) j++; push('id', i, j); i = j; continue; }
    if (/[0-9]/.test(c) || c === '.' && /[0-9]/.test(n || '')) { let j = i + 1; while (j < src.length && (/[0-9a-zA-Z_.]/.test(src[j]) || /[+-]/.test(src[j]) && /[eE]/.test(src[j - 1]) && !/^0[xX]/.test(src.slice(i, i + 2)))) j++; push('num', i, j); i = j; continue; }
    if (c === '/' && regexAllowed(out)) { let j = i + 1, cls = false; while (src[j] !== '/' || cls) { if (src[j] === '\\') j++; else if (src[j] === '[') cls = true; else if (src[j] === ']') cls = false; if (++j > src.length) throw new Error('正規表現が閉じていない'); } j++; while (isId(src[j] || ' ')) j++; push('re', i, j); i = j; continue; }
    if ('([{'.includes(c)) { const p = out.at(-1); parens.push(p && p.t === 'id' && /^(if|while|for|with)$/.test(p.v)); push('p', i, i + 1); depth++; i++; continue; }
    if (')]}'.includes(c)) { if (inTpl && depth === 0) return { out, end: i }; depth--; push('p', i, i + 1); out.at(-1).ctl = parens.pop(); i++; continue; }
    const two = src.slice(i, i + 2), len = src.startsWith('...', i) ? 3 : ['=>', '++', '--', '?.'].includes(two) ? 2 : 1;
    push('p', i, i + len); i += len;
  }
  if (depth) throw new Error('かっこの数が合わない'); return { out, end: i };
}
function regexAllowed(o) {
  const p = o.at(-1); if (!p) return true;
  if (p.t === 'id') return KW_RE.has(p.v) && !(o.at(-2) && /^\??\.$/.test(o.at(-2).v));
  if (p.t !== 'p') return false;
  return p.v === ')' ? !!p.ctl : !/^(\]|\}|\+\+|--)$/.test(p.v);
}
function template(src, i) { i++; while (src[i] !== '`') { if (i >= src.length) throw new Error('テンプレートが閉じていない'); if (src[i] === '\\') i += 2; else if (src.startsWith('${', i)) i = lex(src, i + 2, true).end + 1; else i++; } return i + 1; }

// ---- 1モジュールの import / export を書き換える
function parse(src, file) {
  const T = lex(src).out, edits = [], imports = [], exports = new Map(), stars = [], dyn = [], lets = [];
  const at = s => { const l = src.slice(0, s).split('\n'); return `${relative(root, file)}:${l.length}`; };
  const cut = (s, e, text = '') => edits.push([s, e, text + '\n'.repeat(src.slice(s, e).split('\n').length - 1 - (text.split('\n').length - 1))]);
  const unq = t => { if (!t || t.t !== 'str') throw new Error(`${at(t?.s ?? 0)} import の書き方を読めない`); return t.v.slice(1, -1); };
  const semi = k => T[k] && T[k].v === ';' ? k : k - 1;              // 文末の ; まで含める
  const names = k => { const list = []; k++; while (T[k].v !== '}') { if (T[k].v === ',') { k++; continue; } const a = T[k].v; let b = a; if (T[k + 1].v === 'as') { b = T[k + 2].v; k += 2; } list.push([a, b]); k++; } return [list, k]; };
  // 分割代入も含む宣言の名前
  const pattern = (k, add) => {
    if (T[k].t === 'id') { add(T[k].v); return k + 1; }
    const close = T[k].v === '{' ? '}' : ']', d = T[k].d; k++;
    while (!(T[k].v === close && T[k].d === d)) {
      if (T[k].v === ',' || T[k].v === '...') { k++; continue; }
      if (close === '}' && T[k + 1].v === ':') k += 2;
      k = pattern(k, add);
      if (T[k].v === '=') while (!((T[k].v === ',' && T[k].d === d + 1) || (T[k].v === close && T[k].d === d))) k++;
    }
    return k + 1;
  };
  const ends = k => {                                                // 深さ0で、ここで文が終わるか（; の省略を含む）
    const t = T[k], p = T[k - 1]; if (!t || t.v === ';') return true; if (!t.nl) return false;
    const pe = p.t !== 'p' || /^([)\]}]|\+\+|--)$/.test(p.v), ns = t.t === 'id' ? !/^(in|instanceof)$/.test(t.v) : t.t === 'num' || t.t === 'str' || /^([{}]|\+\+|--)$/.test(t.v);
    return pe && ns;
  };
  for (let k = 0; k < T.length; k++) {
    const t = T[k]; if (t.t !== 'id' || T[k - 1]?.v === '.' || T[k - 1]?.v === '?.') continue;
    if (t.v === 'import' && T[k + 1]?.v === '(' ) { if (T[k + 2].t === 'str' && T[k + 3].v === ')') { dyn.push({ s: t.s, e: T[k + 3].e, from: unq(T[k + 2]) }); } else throw new Error(`${at(t.s)} import() は固定の文字列だけ対応`); continue; }
    if (t.v === 'import' && T[k + 1]?.v === '.') { if (T[k + 3]?.v === '.' && T[k + 4]?.v === 'url') cut(t.s, T[k + 4].e, 'document.baseURI'); else throw new Error(`${at(t.s)} import.meta は .url だけ対応`); continue; }
    if (t.d !== 0) continue;
    if (t.v === 'import') {
      const im = { names: [], ns: null, at: at(t.s) }; let j = k + 1;
      if (T[j].t !== 'str') {
        if (T[j].t === 'id') { im.names.push(['default', T[j].v]); j++; if (T[j].v === ',') j++; }
        if (T[j].v === '*') { im.ns = T[j + 2].v; j += 3; } else if (T[j].v === '{') { const [l, e] = names(j); im.names.push(...l); j = e + 1; }
        if (T[j].v !== 'from') throw new Error(`${im.at} import の書き方を読めない`); j++;
      }
      im.from = unq(T[j]); j = semi(j + 1); cut(t.s, T[j].e); imports.push(im); k = j; continue;
    }
    if (t.v !== 'export') continue;
    let j = k + 1; const a = T[j];
    if (a.v === 'default') {
      let f = j + 1; const as = T[f].v === 'async' && T[f + 1].v === 'function' && !T[f + 1].nl; if (as) f++;
      if (T[f].v === 'function' || T[f].v === 'class') {
        let m = f + 1; if (T[m].v === '*') m++; const named = T[m].t === 'id' && T[m].v !== 'extends';
        cut(t.s, T[j + 1].s); if (!named) edits.push([T[m - 1].e, T[m - 1].e, ' __default']); exports.set('default', named ? T[m].v : '__default');
      } else { cut(t.s, a.e, 'const __default ='); exports.set('default', '__default'); }
      k = j;
    } else if (a.v === '{') {
      const [l, e] = names(j); j = e;
      if (T[j + 1]?.v === 'from') { const im = { names: l.map(([x], q) => [x, `__re${t.s}_${q}`]), ns: null, at: at(t.s), from: unq(T[j + 2]) }; imports.push(im); l.forEach(([, b], q) => exports.set(b, im.names[q][1])); j += 2; }
      else for (const [x, b] of l) exports.set(b, x);
      j = semi(j + 1); cut(t.s, T[j].e, ';'); k = j;
    } else if (a.v === '*') {
      if (T[j + 1].v === 'as') { const im = { names: [], ns: `__ns${t.s}`, at: at(t.s), from: unq(T[j + 4]) }; imports.push(im); exports.set(T[j + 2].v, im.ns); j += 4; }
      else { stars.push(unq(T[j + 2])); imports.push({ names: [], ns: `__st${t.s}`, at: at(t.s), from: unq(T[j + 2]), star: true }); j += 2; }
      j = semi(j + 1); cut(t.s, T[j].e); k = j;
    } else if (/^(const|let|var)$/.test(a.v)) {
      cut(t.s, a.s); j++;
      for (;;) { const add = x => { exports.set(x, x); if (a.v !== 'const') lets.push(x); }; j = pattern(j, add); if (T[j]?.v === '=') { j++; while (!(T[j]?.d === 0 && T[j].v === ',') && !(T[j] ? T[j].d === 0 && !/^[)\]}]$/.test(T[j].v) && ends(j) : true)) j++; } if (T[j]?.v === ',') j++; else break; }
      k = j - 1;
    } else {
      let m = j; if (T[m].v === 'async') m++; if (!/^(function|class)$/.test(T[m].v)) throw new Error(`${at(t.s)} export の書き方を読めない`); m++; if (T[m].v === '*') m++;
      cut(t.s, a.s); exports.set(T[m].v, T[m].v); k = m;
    }
  }
  const warn = [];                                                   // export した let が後から変わると、読む側には伝わらない
  for (const x of lets) { const hits = T.filter((t, k) => t.t === 'id' && t.v === x && T[k - 1]?.v !== '.' && (/^(\+\+|--)$/.test(T[k + 1]?.v) || /^(\+\+|--)$/.test(T[k - 1]?.v) || T[k + 1]?.v === '=' && T[k + 2]?.v !== '=' && !(T[k - 1] && /^(let|var|,)$/.test(T[k - 1].v)) || /^[+\-*/%|&^]$/.test(T[k + 1]?.v) && T[k + 2]?.v === '=' && T[k + 2].s === T[k + 1].e)); if (hits.length) warn.push(`${at(hits[0].s)} export した ${x} を後から書き換えているが、読む側には伝わらない（関数か object で渡すこと）`); }
  return { src, T, edits, imports, exports, stars, dyn, warn };
}
// html の中で script が途中で閉じたり、注釈と誤解されたりしない形にする
const safe = (code, T) => { const e = []; for (const m of code.matchAll(/<!--/g)) e.push([m.index, T.some(t => t.t !== 'p' && t.t !== 'id' && t.s <= m.index && m.index < t.e)]); for (const [i, inStr] of e.reverse()) code = code.slice(0, i) + (inStr ? '<\\!--' : '< !--') + code.slice(i + 4); return code.replace(/<\/(script)/gi, '<\\/$1'); };

// ---- 起点からたどって1つの文字列に
// alias(ファイル) → 差し替えるファイル（部品がまだ無い時に仮の部品で組むため。普段は使わない）
export function bundle(entry, { alias = f => f } = {}) {
  const mods = new Map(), order = [], warn = [], stack = [];
  const visit = file => {
    if (mods.has(file)) { if (stack.includes(file)) warn.push(`循環 import: ${[...stack.slice(stack.indexOf(file)), file].map(f => relative(root, f)).join(' → ')}（先に使うと undefined になる）`); return mods.get(file); }
    let m; try { m = parse(readFileSync(file, 'utf8'), file); } catch (e) { throw new Error(`${relative(root, file)}: ${e.message}`); }
    m.file = file; m.id = '__m' + mods.size; mods.set(file, m); stack.push(file); warn.push(...m.warn);
    const find = (from, where) => { if (!/^[./]/.test(from)) throw new Error(`${where} 外部の部品は使えない: ${from}`); const f = alias(from[0] === '/' ? root + from : resolve(dirname(file), from)); if (!existsSync(f)) throw new Error(`${where} ファイルがない: ${from}`); return visit(f); };
    for (const im of m.imports) im.mod = find(im.from, im.at); for (const d of m.dyn) d.mod = find(d.from, relative(root, file));
    stack.pop(); order.push(m); return m;
  };
  visit(resolve(entry));
  const all = m => { const s = new Set(m.exports.keys()); for (const im of m.imports) if (im.star) for (const x of all(im.mod)) if (x !== 'default') s.add(x); return s; };
  const parts = order.map(m => {
    let head = '';
    for (const im of m.imports) {
      const has = all(im.mod); for (const [x] of im.names) if (!has.has(x)) throw new Error(`${im.at} ${im.from} に ${x} という export がない（ある物: ${[...has].join(', ')}）`);
      if (im.names.length) head += `const { ${im.names.map(([a, b]) => a === b ? a : `${a}: ${b}`).join(', ')} } = ${im.mod.id}; `; if (im.ns) head += `const ${im.ns} = ${im.mod.id}; `;
    }
    for (const d of m.dyn) m.edits.push([d.s, d.e, `Promise.resolve(${d.mod.id})`]);
    const tail = `return Object.freeze({ ${[...m.imports.filter(i => i.star).map(i => `...${i.ns}`), ...[...m.exports].map(([k, v]) => `get ${k}() { return ${v}; }`)].join(', ')} });`;
    let code = safe0(m);
    return { file: m.file, code: `// ==== ${relative(root, m.file)} ====\nconst ${m.id} = @OPEN@${head}\n${code}\n${tail}\n@CLOSE@` };
  });
  const make = tla => `(${tla ? 'async ' : ''}() => { 'use strict';\n` + parts.map(p => p.code.replace('@OPEN@', () => tla ? 'await (async () => { ' : '(() => { ').replace(/@CLOSE@$/, '})();')).join('\n') + '\n})();';
  let js = make(false);
  try { new vm.Script(js, { filename: 'bundle' }); } catch (e) {
    const t = make(true); let good = false; try { new vm.Script(t); good = true; } catch {}        // 最上位の await がある時だけ全体を async に
    if (good) js = t; else { const n = +(/bundle:(\d+)/.exec(e.stack) || [])[1]; throw new Error(`構文の誤り ${n ? locate(js, n) : ''} ${e.message}\n${(js.split('\n')[n - 1] || '').slice(0, 200)}`); }
  }
  return { js, warn: [...new Set(warn)], files: order.map(m => relative(root, m.file)) };
}
function safe0(m) {                                                  // 書き換えを当ててから、もう一度字句を数えて安全な形に
  let c = m.src; for (const [s, e, x] of m.edits.sort((a, b) => b[0] - a[0] || b[1] - a[1])) c = c.slice(0, s) + x + c.slice(e);
  return /<!--|<\/script/i.test(c) ? safe(c, lex(c).out) : c;
}
// まとめた後の行番号 → 元のファイルと行（誤りの表示用）
export function locate(text, line) { const L = text.split('\n'); for (let i = Math.min(line, L.length) - 1; i >= 0; i--) { const m = /^\/\/ ==== (.+) ====$/.exec(L[i]); if (m) return `${m[1]}:${line - i - 2}`; } return `行${line}`; }

export const TITLE = 'たまる たまる ボールプール';
export function page(js, title = TITLE) {
  const bg = ok(0.90, 0.055, 225), esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const balls = ITEM_COLORS.map(([L, C, H], k) => `<i style="--k:${k};background:radial-gradient(circle at 34% 28%, ${ok(Math.min(0.97, L + 0.2), C * 0.3, H)} 0 7%, ${ok(Math.min(0.93, L + 0.1), C * 0.75, H)} 26%, ${ok(L, C, H)} 58%, ${ok(L - 0.14, C, H - 6)} 100%);box-shadow:0 10px 16px -6px ${ok(0.45, 0.09, 275, 0.35)}"></i>`).join('');
  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="${esc(title)}">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no">
<meta name="theme-color" content="${bg.replace(/rgba\((.+),1\)/, 'rgb($1)')}">
<link rel="icon" href="data:,">
<style>
html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; overscroll-behavior: none; background: ${bg}; }
body { position: fixed; inset: 0; }
html, body, canvas { touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
#c { position: fixed; left: 0; top: 0; width: 100%; height: 100%; display: block; outline: none; }
/* 絵を描き上げるまでの数秒だけ見せる、文字のない待ち姿。進み --p(0〜1) に合わせて玉が並び、.done で消える */
#load { position: fixed; inset: 0; pointer-events: none; opacity: 1; transition: opacity .8s; background: linear-gradient(${ok(0.93, 0.045, 225)}, ${ok(0.88, 0.07, 215)} 55%, ${ok(0.93, 0.06, 95)}); }
#load.done { opacity: 0; }
#load i { position: absolute; left: calc(50% + (var(--k) - 2.5) * 74px - 29px); top: calc(50% - 29px); width: 58px; height: 58px; border-radius: 50%; animation: hop 1.1s calc(var(--k) * .12s) infinite cubic-bezier(.4, 0, .4, 1); opacity: clamp(.25, calc((var(--p, 0) * 6 - var(--k)) * 1 + .25), 1); }
@keyframes hop { 0%, 60%, 100% { transform: none; } 28% { transform: translateY(-34px) scale(.97, 1.04); } }
</style>
</head>
<body>
<canvas id="c"></canvas>
<div id="load" aria-hidden="true">${balls}</div>
<script>
for (const n of ['gesturestart', 'gesturechange', 'gestureend', 'touchmove', 'dblclick', 'contextmenu', 'selectstart', 'dragstart']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
</script>
<script>
${js}
</script>
</body>
</html>
`;
}
export function build(entry = root + '/src/main.js', out = root + '/index.html', title = TITLE) {
  const b = bundle(entry), html = page(b.js, title); writeFileSync(out, html); return { ...b, out, bytes: Buffer.byteLength(html) };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const A = process.argv.slice(2), pos = []; let title; for (let i = 0; i < A.length; i++) if (A[i] === '--title') title = A[++i]; else pos.push(A[i]);
  try { const r = build(pos[0] && resolve(pos[0]), pos[1] && resolve(pos[1]), title); for (const w of r.warn) console.error('注意: ' + w); console.log(`${relative(process.cwd(), r.out) || r.out}  ${(r.bytes / 1024).toFixed(0)}KB  ${r.files.length}個: ${r.files.join(' ')}`); }
  catch (e) { console.error('build 失敗: ' + e.message); process.exit(1); }
}
