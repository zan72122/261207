/* 配る形（1ファイル版）を作る：node tools/build.mjs → dist/index.html
 * index.html が読む js を、同じ順番・同じ <script> の区切りのまま埋め込み、アイコンは data: にする。
 * js から取るのは注釈と余分な空白だけ。改行は残す（文の切れ目を変えず、不具合の行も探せるように）。
 * 読み方に迷う所があったファイルは、いっさい手をつけずそのまま入れる。 */
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const WORD = /[\p{ID_Continue}$\u200c\u200d#@\\]/u, SPACE = /[ \t\v\f\ufeff\u00a0]/, NL = /[\n\r\u2028\u2029]/;
// この語のすぐ後ろの / は、割り算ではなく正規表現の始まり
const BEFORE_RE = new Set('return typeof case in delete void throw new else do instanceof'.split(' ')), UNSURE = new Set(['of', 'yield', 'await', 'let']), HEAD_OF = new Set(['if', 'while', 'for', 'with']);
class Unsure extends Error { }

/** js を札に切る。札＝{k:種類, s:文字, nl:前に改行があったか, sp:前に空白か注釈があったか}。読み方が決まらない時は Unsure */
export function lex(src) {
  const out = [], open = []; let i = 0, nl = false, sp = false;
  const stop = why => { throw new Unsure(`${src.slice(0, i).split('\n').length}行目：${why}`); };
  const add = (k, j, more) => { out.push({ k, s: src.slice(i, j), nl, sp, ...more }); i = j; nl = sp = false; };
  const quoted = q => { let j = i + 1; while (src[j] !== q) { if (j >= src.length || src[j] === '\n') stop('文字列が閉じていない'); j += src[j] === '\\' ? 2 : 1; } return j + 1; };
  // テンプレート文字列は、${ } の外側を1切れずつの札にする
  const piece = tag => { let j = i + 1; for (; ; j += src[j] === '\\' ? 2 : 1) { if (j >= src.length) stop('テンプレート文字列が閉じていない'); if (src[j] === '`') return add('text', j + 1, { end: true, tag }); if (src[j] === '$' && src[j + 1] === '{') { open.push({ s: '${', tag }); return add('text', j + 2, { end: false, tag }); } } };
  const regex = () => {
    let j = i + 1, set = false; for (; src[j] !== '/' || set; j++) { if (j >= src.length || NL.test(src[j])) stop('正規表現が閉じていない'); if (src[j] === '\\') j++; else if (src[j] === '[') set = true; else if (src[j] === ']') set = false; }
    const k = j + 1; for (j = k; WORD.test(src[j] || ' ');) j++; if (src.slice(k, j).includes('v')) stop('v つきの正規表現'); return j;
  };
  const startsRegex = () => {
    const p = out.at(-1); if (!p) return true;
    if (p.k === 'word') { if (out.at(-2)?.s === '.' || out.at(-2)?.s === '?.') return false; if (UNSURE.has(p.s)) stop(`「${p.s}」の後ろの /`); return BEFORE_RE.has(p.s); }
    if (p.k === 'num' || p.k === 'str' || p.k === 'regex' || (p.k === 'text' && p.end)) return false;
    if (p.s === ')') { if (p.of === 'await') stop('for await の後ろの /'); return HEAD_OF.has(p.of); } if (p.s === ']') return false; if (p.s === '}') stop('} の後ろの /');
    return !(p.s === '++' || p.s === '--');
  };
  if (src.startsWith('#!')) stop('先頭の #!');
  while (i < src.length) {
    const c = src[i], d = src[i + 1];
    if (NL.test(c)) { nl = true; i++; continue; } if (SPACE.test(c)) { sp = true; i++; continue; }
    if (c === '/' && d === '/') { sp = true; while (i < src.length && !NL.test(src[i])) i++; continue; }
    if (c === '/' && d === '*') { const e = src.indexOf('*/', i + 2); if (e < 0) stop('注釈が閉じていない'); if (NL.test(src.slice(i, e))) nl = true; sp = true; i = e + 2; continue; }
    if (src.startsWith('<!--', i) || src.startsWith('-->', i)) stop('HTML の注釈と同じ並び');
    if (c === '"' || c === "'") { add('str', quoted(c)); continue; }
    if (c === '`') { const p = out.at(-1); piece(!!p && ((p.k === 'word' && !BEFORE_RE.has(p.s)) || p.s === ')' || p.s === ']' || p.s === '}' || (p.k === 'text' && p.end))); continue; }
    if (/\d/.test(c) || (c === '.' && /\d/.test(d || ''))) { const m = /^(?:0[xob][\da-f_]+n?|(?:\d[\d_]*)?(?:\.[\d_]*)?(?:e[+-]?\d+)?n?)/i.exec(src.slice(i, i + 400)); if (WORD.test(src[i + m[0].length] || ' ')) stop('数の読み方'); add('num', i + m[0].length); continue; }
    if (WORD.test(c)) { let j = i; while (j < src.length && WORD.test(src[j])) j++; add('word', j); continue; }
    if (c === '/') { if (startsRegex()) { add('regex', regex()); continue; } add('op', i + (d === '=' ? 2 : 1)); continue; }
    if ('([{'.includes(c)) { const p = out.at(-1); open.push({ s: c, of: c === '(' && p?.k === 'word' && out.at(-2)?.s !== '.' ? p.s : null }); add('op', i + 1); continue; }
    if (')]}'.includes(c)) {
      const o = open.pop(); if (!o || { '(': ')', '[': ']', '{': '}', '${': '}' }[o.s] !== c) stop('かっこの組が合わない');
      if (o.s === '${') piece(o.tag); else add('op', i + 1, { of: o.of }); continue;
    }
    const m = /^(?:=>|\?\.(?!\d)|\.\.\.|\+\+|--|[-+*%&|^!=<>?~.,;:]=?)/.exec(src.slice(i, i + 3)); if (!m) stop(`知らない文字 ${JSON.stringify(c)}`);
    add('op', i + m[0].length);
  }
  if (open.length) stop('かっこが閉じていない');
  return out;
}

// HTML の中では、文字列の中でも </script で終わってしまう。< を \x3c と書けば、値は同じまま避けられる
const RISKY = /<\/script|<script|<!--/i;
const veil = t => {
  if (!RISKY.test(t.s) || !['str', 'text', 'regex'].includes(t.k)) return t.s;
  if (t.tag) throw Error('目印つきテンプレートの中に </script や <!-- がある。値を変えずに避けられないので、元の書き方を変えてください');
  return t.s.replace(/\\?<(?=\/?script|!--)|\\[\s\S]/gi, m => m.endsWith('<') ? '\\x3c' : m);
};
const FREE = /^[()[\]{},;]$/;
/** 2つの札をくっつけても、別の札に化けないか */
const joins = (a, b) => {
  if (a.k === 'op' && FREE.test(a.s) || b.k === 'op' && FREE.test(b.s)) return true;
  if (a.k === 'text' && !a.end || b.k === 'text' && b.s[0] === '}') return true;                 // ${ の直後と } の直前
  if (a.k === 'op' && b.k === 'op') return false;
  if (a.k === 'op') return b.k !== 'regex' && !(b.k === 'num' && b.s[0] === '.' && /[.?]$/.test(a.s));
  if (b.k === 'op') return a.k !== 'regex' && !(a.k === 'num' && b.s[0] === '.') && !(a.k === 'word' && b.s === '-->');
  return false;
};

/** 注釈と余分な空白を取る。取った後をもう一度切り直して、札の並びと改行の位置が同じことを確かめてから返す */
export function squeeze(src) {
  const T = lex(src); let s = '';
  T.forEach((t, i) => {
    const p = T[i - 1], risky = p && p.s.endsWith('<') && /^\/?script|^!--/i.test(t.s);
    s += (!p ? '' : t.nl ? '\n' : risky || (t.sp && !joins(p, t)) ? ' ' : '') + veil(t);
  });
  const U = lex(s); if (U.length !== T.length || U.some((u, i) => u.k !== T[i].k || u.s !== veil(T[i]) || (i > 0 && u.nl !== T[i].nl))) throw new Unsure('切り直すと並びが変わる');
  new vm.Script(s); return s;
}

const MIME = { png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', ico: 'image/x-icon', webp: 'image/webp' }, attr = (tag, k) => new RegExp(`\\s${k}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag)?.slice(1).find(v => v !== undefined);
const gz = b => zlib.gzipSync(b, { level: 9 }).length;

/** 組み立てる。ファイルは書かない。{html, parts:[{file, from, to, asIs}], icons, notes} */
export function build(root = ROOT, page = 'index.html') {
  const read = f => { const p = path.resolve(root, decodeURIComponent(f.split(/[?#]/)[0])); if (!p.startsWith(path.resolve(root) + path.sep)) throw Error('フォルダの外は入れられない：' + f); return fs.readFileSync(p); };
  const parts = [], notes = []; let icons = 0;
  const code = (src, file) => {
    new vm.Script(src, { filename: file }); let s = src, asIs = null;
    try { s = squeeze(src); } catch (e) { if (!(e instanceof Unsure)) throw e; asIs = e.message; notes.push(`${file} は読み方に迷う所があるので、そのまま入れた（${asIs}）`); }
    if (/<\/script|<!--/i.test(s)) throw Error(`${file}：HTML に入れると途中で終わる並び（</script か <!--）が残っている`);
    parts.push({ file, from: Buffer.byteLength(src), to: Buffer.byteLength(s), asIs }); return s;
  };
  const html = read(page).toString().replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->\n?|(<script\b[^>]*>)([\s\S]*?)<\/script\s*>|<style\b[\s\S]*?<\/style\s*>|<(?:link|img)\b[^>]*>/gi, (all, tag, body) => {
    if (all.startsWith('<!--')) return '';
    if (/^<style/i.test(all)) return all;
    if (tag) {
      if (/\s(?:type|defer|async)\b/i.test(tag)) throw Error('この書き方の script は、順番を変えずに埋め込めない：' + tag);
      const src = attr(tag, 'src'); return `<script>${code(src === undefined ? body : read(src).toString().replace(/^\ufeff/, '').replace(/\r\n?/g, '\n'), src ?? '（index.html の中）')}</script>`;
    }
    const k = /^<img/i.test(all) ? 'src' : 'href', url = attr(all, k), rel = (attr(all, 'rel') || '').toLowerCase(); if (!url || url.startsWith('data:')) return all;
    if (rel === 'stylesheet') { const css = read(url).toString(); if (/<\/style|url\(|@import/i.test(css)) throw Error('この CSS は埋め込めない：' + url); return `<style>${css}</style>`; }
    if (rel === 'manifest') { notes.push('manifest は1ファイル版では外した（data: の中からは start_url を決められない）'); return ''; }
    const type = MIME[url.split(/[?#]/)[0].split('.').pop().toLowerCase()]; if (!type) throw Error('埋め込み方が決まっていない：' + all);
    if (/icon/.test(rel)) icons++; return all.replace(url, () => `data:${type};base64,${read(url).toString('base64')}`);
  });
  if (!icons) notes.push('index.html にアイコンの行がないので、アイコンは入っていない');
  if (Buffer.from(html).subarray(0, 1024).indexOf('charset') < 0) throw Error('文字の種類（charset）の指定が、先頭の1024バイトより後ろにある');
  return { html, parts, icons, notes };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { html, parts, icons, notes } = build(), out = path.join(ROOT, 'dist/index.html'), sum = k => parts.reduce((a, p) => a + p[k], 0), n = v => v.toLocaleString('en-US').padStart(9);
  fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, html);
  const bare = Buffer.from(html.replace(/data:image[^"']*/g, '')), buf = Buffer.from(html);
  for (const p of parts) console.log(n(p.from), '→', n(p.to), ' ' + p.file + (p.asIs ? '（そのまま）' : ''));
  console.log(`js の合計    ${n(sum('from'))} → ${n(sum('to'))} バイト（${parts.length} 個）`);
  console.log(`dist 全体    そのまま ${n(buf.length)}  gzip ${n(gz(buf))} バイト`); console.log(`アイコン抜き そのまま ${n(bare.length)}  gzip ${n(gz(bare))} バイト（アイコン ${icons} 個）`);
  for (const s of notes) console.log('注意：' + s); console.log(out);
}
