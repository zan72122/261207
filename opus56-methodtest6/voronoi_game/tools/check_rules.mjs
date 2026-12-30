// 禁止事項の検査。 node tools/check_rules.mjs [--fake] [--query ...] [--no-browser] [--max-kb 4000]
//   不合格にする物：外への通信・読みこみ、画面の文字、src の Math.random・getExtension、rapier の混入、文字を描く部品
//   目視用に並べる物：純白・純黒・無彩色の直書き、外部URLらしい文字列、名前やメールアドレスらしい文字列、世界観に合わない言葉
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
import { ROOT, args, isMain, openGame } from './semantics.mjs';

const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []);
const rel = (f) => path.relative(ROOT, f), cut = (s, i, n = 60) => s.slice(Math.max(0, i - n), i + n).replace(/\s+/g, ' ').trim();
// コメントを空白に置きかえる（行番号は保つ）。文字列の中の // は URL だけなので : の直後は残す
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/[^\n]*/g, (m, a) => a + ' '.repeat(m.length - a.length));
const find = (files, re, okLine = () => true) => files.flatMap(({ f, s }) => { const L = s.split('\n'), out = []; L.forEach((l, i) => { for (const m of l.matchAll(re)) if (okLine(l, m)) out.push({ at: `${f}:${i + 1}`, hit: m[0].trim(), near: cut(l, m.index, 45) }); }); return out; });

export function staticRules(o = {}) {
  const bad = [], look = [], all = walk(path.join(ROOT, 'src')).filter((f) => /\.(js|mjs|glsl|html|css)$/.test(f) && !f.includes('/dev/')).map((f) => ({ f: rel(f), s: strip(fs.readFileSync(f, 'utf8')) }));
  const hard = [['Math.random（乱数は rng(seed) だけ）', /Math\.random/g], ['拡張機能の使用', /getExtension|extensions\.(get|has)|#extension|WEBGL_[a-z_]+|EXT_[a-z_]+|OES_[a-z_]+/g], ['文字を描く部品', /fillText|strokeText|TextGeometry|FontLoader|innerText\s*=|textContent\s*=|alert\(|confirm\(/g], ['比較専用の rapier', /rapier/gi]];
  for (const [n, re] of hard) for (const h of find(all, re, (l, m) => !(m[0].startsWith('textContent') && l.includes("createElement('style')")))) bad.push(`${n} → ${h.at}  …${h.near}…`);
  // 色の直書き。光・影・物の色として使っていそうな行と、混ぜる割合など色でなさそうな行を分ける
  const one = '(?:1|1\\.0*|0|0?\\.0*|0\\.0*)', G = [
    ['純白・純黒の vec3', new RegExp(`vec3\\(\\s*(?:1\\.0*|0\\.0*|1|0|\\.0)\\s*\\)|vec3\\(\\s*(${one})\\s*,\\s*\\1\\s*,\\s*\\1\\s*\\)`, 'g')], ['無彩色の vec3', /vec3\(\s*(\d*\.\d+)\s*\)|vec3\(\s*(\d*\.\d+)\s*,\s*\2\s*,\s*\2\s*\)/g],
    ['CSS・16進の白黒灰', /#(?:fff(?:fff)?|000(?:000)?|([0-9a-f]{2})\1\1|([0-9a-f])\2\2)\b(?![0-9a-f])|0x(?:ffffff|000000|([0-9a-f]{2})\3\3)\b|\b(?:white|black|gr[ae]y)\b(?=['";])/gi], ['rgb の無彩色', /rgba?\(\s*(\d+)\s*,\s*\1\s*,\s*\1\b/g], ['Color の無彩色', /(?:setRGB|Color)\(\s*(\d*\.?\d+)\s*,\s*\1\s*,\s*\1\s*\)/g]];
  const colorish = /\b(alb|col|color|colour|emit|sun\w*|amb\w*|fog\w*|light|shadow|sky|tint|background|fill|stroke|trans|spec|c|oC)\b\s*(?:[*+]?=|:|\()|background|color/i;
  const colors = { 色らしい所: [], その他: [] };
  for (const [n, re] of G) for (const h of find(all, re)) { const zero = /emit\s*=\s*vec3\(\s*0|trans\s*=\s*vec3\(\s*0/.test(h.near); if (zero) continue; const before = h.near.split(h.hit)[0].slice(-26); colors[colorish.test(before + '=') && /(alb|col|colou?r|emit|sun|amb|fog|light|shadow|sky|tint|background|fill|stroke|\bc|oC)\s*(\[\d\])?\s*([*+]?=|:|\()[^;]*$/i.test(before) ? '色らしい所' : 'その他'].push(`${n} ${h.at}  …${h.near}…`); }
  for (const h of find(all, /oklch\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/g)) { const [, L, C] = h.hit.match(/([\d.]+)\s*,\s*([\d.]+)/).map(Number); if (C < 0.004 || L > 0.985 || L < 0.12) colors.色らしい所.push(`oklch が白・黒・灰に近い ${h.at}  ${h.hit})`); }
  for (const k in colors) look.push([`純白・純黒・無彩色の直書き（${k}）`, colors[k]]);
  look.push(['世界観に合わない言葉', find(all, /\b(bomb|explo\w*|drill|pickaxe|skull|bone|blood|worm|insect|bug|parasite|enemy|damage|score|timer|gameover|lava|fire)\b/gi).map((h) => `${h.hit} ${h.at}  …${h.near}…`)]);
  const docs = [...walk(path.join(ROOT, 'src')), ...walk(path.join(ROOT, 'docs')), ...walk(path.join(ROOT, 'bench')), ...fs.readdirSync(ROOT).filter((f) => /\.(md|json)$/.test(f) && f !== 'package-lock.json').map((f) => path.join(ROOT, f))].filter((f) => /\.(js|mjs|html|md|json)$/.test(f)).map((f) => ({ f: rel(f), s: fs.readFileSync(f, 'utf8') }));
  look.push(['メールアドレス・モデル名らしい文字列', find(docs, /[\w.+-]+@[\w-]+\.[a-z]{2,}|\b(?:claude|opus|sonnet|gpt-?\d|gemini)\b(?!56)/gi).map((h) => `${h.hit} ${h.at}  …${h.near}…`)]);
  // 出来上がり
  const D = path.resolve(ROOT, path.dirname(o.file || 'dist/index.html')), files = walk(D), size = files.map((f) => { const b = fs.readFileSync(f); return { f: rel(f), kb: b.length / 1024, gz: zlib.gzipSync(b).length / 1024 }; });
  if (files.length) {
    const kb = size.reduce((a, s) => a + s.kb, 0), max = +(o['max-kb'] || 4000); if (kb > max) bad.push(`dist が大きい ${kb.toFixed(0)}KB（上限 ${max}KB）`);
    for (const f of files.filter((f) => /\.(html|js|css)$/.test(f))) {
      const s = fs.readFileSync(f, 'utf8'); if (/<(?:script|link|img|iframe|audio|video|source)\b[^>]*(?:src|href)\s*=\s*["']?(?:https?:)?\/\//i.test(s)) bad.push(`外部URLを読むタグ ${rel(f)}`);
      for (const m of s.matchAll(/(?:fetch|import|importScripts|Worker|url|open)\(\s*["'`]?(?:https?:)?\/\/[^"'`)\s]+/g)) bad.push(`外部URLの読みこみ ${rel(f)}  ${m[0].slice(0, 120)}`);
      if (/rapier/i.test(s)) bad.push(`dist に rapier が入っている ${rel(f)}`);
      const urls = [...new Set([...s.matchAll(/https?:\/\/[^\s"'`)<>\\]+/g)].map((m) => m[0]))].filter((u) => !/w3\.org/.test(u)); look.push([`dist の中のURLらしい文字列（読みこみではない物。three の説明文など）`, urls.slice(0, 30)]);
      const v = s.match(/<meta[^>]+viewport[^>]*>/i); if (!v) bad.push(`viewport の指定が無い ${rel(f)}`);
    }
  }
  return { bad, look, size };
}
// 実際に開いて、文字が見えていないか・外へ出ていないか
export async function liveRules(o) {
  const G = await openGame(o), bad = [];
  const seen = () => G.page.evaluate(() => {
    const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const p = n.parentElement; if (!n.data.trim() || /^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(p.tagName)) continue; out.push(`<${p.tagName.toLowerCase()}> ${n.data.trim().slice(0, 40)}`); }
    for (const e of document.body.querySelectorAll('*')) { for (const q of ['::before', '::after']) { const c = getComputedStyle(e, q).content; if (c && !/^(none|normal|""|'')$/.test(c)) out.push(`${q} ${c}`); } if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)) out.push('入力欄 ' + e.tagName); if (e.alt || e.placeholder) out.push('alt/placeholder ' + (e.alt || e.placeholder)); }
    return out;
  });
  // 本物の拡張機能の呼び出し。three は起動時に自分で数種を問い合わせるので、種類だけを並べる
  for (let n = 0; n < 3; n++) { await G.goStage(n); await G.page.evaluate(() => { window.__game.step(1 / 60, 30); }); for (const t of await seen()) bad.push(`段階${n + 1} 画面に文字: ${t}`); }
  bad.push(...G.log.external.map((e) => '外への通信: ' + e), ...G.log.errors.map((e) => 'エラー: ' + e)); await G.close(); return { bad: [...new Set(bad)], warnings: [...new Set(G.log.warnings)] };
}
if (isMain(import.meta)) {
  const o = args(), { bad, look, size } = staticRules(o); if (!o['no-browser']) { if (o.fake || fs.existsSync(path.resolve(ROOT, o.file || 'dist/index.html'))) { const l = await liveRules(o); bad.push(...l.bad); look.push(['ブラウザの警告', l.warnings]); } else bad.push('dist/index.html がまだ無いので、開いての検査ができない'); }
  for (const [n, l] of look) { console.log(`\n■ 目視：${n} ${l.length} 件`); for (const x of l.slice(0, +(o.show || 40))) console.log('  ' + x); if (l.length > +(o.show || 40)) console.log(`  …ほか ${l.length - (o.show || 40)} 件（--show 999 で全部）`); }
  console.log('\n■ dist の大きさ'); for (const s of size) console.log(`  ${s.f} ${s.kb.toFixed(0)}KB（圧縮して ${s.gz.toFixed(0)}KB）`); console.log('');
  for (const b of bad) console.log('不合格 ' + b); console.log(bad.length ? `不合格 ${bad.length} 件` : '合格：禁止事項なし（目視の一覧は人が見ること）'); process.exit(bad.length ? 1 : 0);
}
