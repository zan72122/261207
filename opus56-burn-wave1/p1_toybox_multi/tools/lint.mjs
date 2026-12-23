// 部品1ファイルの静的検査。build.mjs と check-room.mjs が共用する。
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

export const FILE_RE = /^room-(\d{2})-([a-z0-9]+)\.js$/;
const BANNED = [
  [/\bMath\.random\b/, 'Math.random（api.rand を使う）'],
  [/\bDate\b|\bperformance\b/, '実時計（update の dt を積算する）'],
  [/\b(setTimeout|setInterval|requestAnimationFrame|queueMicrotask)\b/, 'タイマー（update で数える）'],
  [/\b(document|window|globalThis|navigator|location|localStorage|sessionStorage)\b/, 'DOM/グローバル（api だけを使う）'],
  [/\b(fetch|XMLHttpRequest|WebSocket|import|require|eval|Worker|OffscreenCanvas|Image|Path2D\s*\(\s*['"`])\b/, '外部資源・動的コード'],
  [/\b(fillText|strokeText|measureText)\b/, '文字の描画（文字に頼らない）'],
  [/\b(addEventListener|AudioContext)\b/, 'イベント/音の直接利用（down/move/up と api.sfx）'],
  [/\.\s*filter\s*=[^=]/, 'ctx.filter（Safari で効かない）'],
  [/\bTOYKIT\b/, '共通部品の直接参照（create は api.*、thumb/gift は第3引数 kit を使う）'],
  [/\bshadowBlur\b/, 'shadowBlur（iPad で重い。放射グラデーションか api.layer で焼く）'],
];
export function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
}
export function lintRoom(file) {
  const errs = [], name = path.basename(file), m = FILE_RE.exec(name);
  if (!m) return { errs: [`ファイル名が規則外: ${name}`] };
  const src = fs.readFileSync(file, 'utf8'), code = stripComments(src);
  code.split('\n').forEach((l, i) => { for (const [re, why] of BANNED) if (re.test(l)) errs.push(`${name}:${i + 1} 禁止: ${why}`); });
  if (/<\/script/i.test(src)) errs.push(`${name}: </script を含む`);
  if (src.length > 140000) errs.push(`${name}: 140KB 超 (${src.length})`);
  let def = null, n = 0; const tl = Object.create(null);
  try {
    const box = vm.createContext({ TOYBOX: { room: d => { def = d; n++; } }, Math, console });
    const before = new Set(Object.getOwnPropertyNames(box));
    vm.runInContext(src, box, { filename: name });
    for (const k of Object.getOwnPropertyNames(box)) if (!before.has(k)) tl[k] = 1;
  } catch (e) { errs.push(`${name}: 読み込みで例外 ${e.message}`); }
  if (n !== 1) errs.push(`${name}: TOYBOX.room の呼び出しがちょうど1回でない (${n})`);
  if (Object.keys(tl).length) errs.push(`${name}: グローバル変数を作っている ${Object.keys(tl).join(',')}`);
  if (def) {
    if (def.id !== m[1] || def.slug !== m[2]) errs.push(`${name}: id/slug がファイル名と不一致 (${def.id}/${def.slug})`);
    if (!/^#[0-9a-f]{6}$/i.test(def.accent || '')) errs.push(`${name}: accent は #rrggbb`);
    for (const k of ['create', 'thumb', 'gift']) if (typeof def[k] !== 'function') errs.push(`${name}: ${k} が関数でない`);
  }
  return { errs, id: m[1], slug: m[2], src };
}
