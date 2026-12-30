// Is the map of meanings in WORLDVIEW.md the same as what is really built?
//   node check_map.mjs          compares both ways, exits with 1 when anything differs
//   node check_map.mjs --list   prints what the code contains
import { readFileSync } from 'node:fs';
const R = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const main = R('main.js'), items = R('items.js'), audio = R('audio.js'), critters = R('critters.js'), stage = R('stage.js'), picnic = R('picnic.js');
const all = (s, re) => [...new Set([...s.matchAll(re)].flatMap((m) => m.slice(1).filter(Boolean)))];
const cut = (s, a, b) => { const i = s.indexOf(a); return s.slice(i, s.indexOf(b, i)); };

const impl = {
  品物: all(cut(items, 'export const ITEMS', '\n};'), /^ {2}(\w+): \{/gm),
  大きい物: all(cut(items, 'export const BIGS', '\n};'), /^ {2}(\w+): \{/gm),
  生きもの: all(cut(critters, 'const L = {', '\n};'), /^ {2}(\w+): \{/gm),
  場面: [...new Set(['door', ...all(main, /setPhase\('(\w+)'\)/g)])],
  光: all(cut(main, 'const DAY = [', '\n];'), /(sun): /g).length ? cut(main, 'const DAY = [', '\n];').match(/\bsun: /g).map((_, i) => ['morning', 'noon', 'evening'][i] || 'light' + i) : [],
  手の使い方: all(main, /\b[pb]\.kind = '(\w+)'|Object\.assign\(p, \{ kind: '(\w+)'/g).filter((k) => k !== 'none'),
  できごと: all(main, /note\((?:best \? )?'(\w+)'(?: : '(\w+)')?\)/g),
  お手本: all(main, /(?:hint\.kind = |start\([^)]*?)'(\w+)'(?:[^)]*?'(\w+)')?/g),
  溜まるもの: ['basket', ...all(main, /const \w+ = '(o05-\w+)'/g)],
  道具: [...all(stage, /^export (?:function|class) (\w+)/gm), ...all(picnic, /^export (?:function|class) (\w+)/gm), 'mitten', 'farFriend', 'marks', 'turnLamps'].filter((k) => k !== 'onHill' && new RegExp(`\\b${k}\\(|const ${k} = `).test(main)),
  音: all(audio, /^ {2}(\w+)\([^)]*\) \{/gm).filter((k) => !['constructor', 'unlock', 'build', 'ok', 'tone', 'hiss', 'marimba', 'bell', 'beat', 'hush'].includes(k) && (k === 'music' || new RegExp(`\\bS\\.${k}\\(`).test(main))),
};
if (process.argv.includes('--list')) { for (const [k, v] of Object.entries(impl)) console.log(`${k} ${v.length}: ${v.join(' ')}`); process.exit(); }

const doc = R('../WORLDVIEW.md'), map = doc.slice(doc.indexOf('## 6. 意味マップ'), doc.indexOf('\n## 7.'));
let bad = 0, sum = 0, rows = 0;
const say = (m) => { bad++; console.log('  × ' + m); };
for (const [name, ids] of Object.entries(impl)) {
  const m = map.match(new RegExp(`### [^\\n]*${name}（(\\d+)件）\\n([\\s\\S]*?)(?=\\n### |$)`));
  if (!m) { say(`${name}: 表が無い`); continue; }
  const lines = m[2].split('\n').filter((l) => /^\|[^|]*\| `/.test(l)), got = lines.map((l) => l.match(/\| `([\w-]+)`/)[1]);
  sum += +m[1]; rows += got.length;
  console.log(`${name}: 実装 ${ids.length} / 表の行 ${got.length} / 見出し ${m[1]}`);
  if (+m[1] !== ids.length || got.length !== ids.length || new Set(got).size !== got.length) say(`${name}: 件数がちがう`);
  for (const k of ids) if (!got.includes(k)) say(`${name}: 実装にあって表に無い ${k}`);
  for (const k of got) if (!ids.includes(k)) say(`${name}: 表にあって実装に無い ${k}`);
  for (const l of lines) if (!/約[1-9]/.test(l)) say(`${name}: 約束への結びつきが無い ${l}`);
}
const total = map.match(/合計 \*\*(\d+)件\*\*/);
if (!total || +total[1] !== sum || sum !== rows) say(`合計がちがう: 見出しの和 ${sum}、行 ${rows}、本文 ${total && total[1]}`);
console.log(bad ? `不一致 ${bad}件` : `一致。合計 ${sum}件`);
process.exit(bad ? 1 : 0);
