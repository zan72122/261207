#!/usr/bin/env node
// 監査の指摘（audit/*.json）を部屋ごとの直し票 audit/fix/NN.md に振り分ける:  node tools/split-audit.mjs [2]   （2 を付けると直りの確認 audit/*-2.json → audit/fix2/）
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), A = path.join(root, 'audit'), R2 = process.argv[2] === '2', out = path.join(A, R2 ? 'fix2' : 'fix'); fs.mkdirSync(out, { recursive: true });
const rooms = JSON.parse(fs.readFileSync(path.join(root, 'rooms.json'), 'utf8')).rooms, by = {}, pts = {}, hub = [], rank = { must: 0, should: 1, nice: 2 };
for (const f of fs.readdirSync(A).filter(f => f.endsWith('.json') && f.endsWith('-2.json') === R2).sort()) {
  const d = JSON.parse(fs.readFileSync(path.join(A, f), 'utf8'));
  for (const x of d.findings || []) (/^\d\d$/.test(String(x.room)) ? (by[x.room] ||= []) : hub).push({ ...x, who: d.auditor });
  for (const x of d.hub || []) hub.push({ ...(typeof x === 'string' ? { title: x } : x), who: d.auditor });
  for (const [k, v] of Object.entries(d.rooms || {})) (pts[k] ||= []).push({ who: d.auditor, ...v });
}
const item = (x, i) => `### ${i + 1}. [${x.severity || '?'}] ${x.title}（${x.who}）\n\n- 再現: ${x.repro || '—'}\n- 見えたこと: ${x.seen || '—'}\n- こうなってほしい: ${x.want || '—'}\n- 手がかり: ${x.hint || '—'}\n- 証拠: ${[].concat(x.evidence || '—').join(' / ')}\n`;
const sort = L => L.sort((a, b) => (rank[a.severity] ?? 3) - (rank[b.severity] ?? 3)); const cnt = L => ['must', 'should', 'nice'].map(s => L.filter(x => x.severity === s).length).join(' / ');
let table = '| 部屋 | must / should / nice | 点（fun・look・clear・feel） |\n|---|---|---|\n';
for (const r of rooms) { const L = sort(by[r.id] || []), P = pts[r.id] || []; const p = P.map(v => `${v.who}: ${['fun', 'look', 'clear', 'feel'].map(k => v[k] ?? '–').join('・')}${v.note ? ` ${v.note}` : ''}`); table += `| ${r.id} ${r.name} | ${cnt(L)} | ${P.map(v => `${v.who} ${['fun', 'look', 'clear', 'feel'].map(k => v[k] ?? '–').join('・')}`).join('、')} |\n`; if (L.length) fs.writeFileSync(path.join(out, `${r.id}.md`), `# 部屋${r.id} ${r.name} — 直し票\n\n直し方の約束は \`${R2 ? 'FIX2.md' : 'FIX.md'}\`。must / should / nice = ${cnt(L)}\n\n監査役の点（1〜5、3＝前作並み）:\n${p.map(s => '- ' + s).join('\n') || '- なし'}\n\n${L.map(item).join('\n')}`); }
fs.writeFileSync(path.join(out, 'hub.md'), `# おうち画面・枠組み — 直し票（親が直す） must / should / nice = ${cnt(hub)}\n\n${sort(hub).map(item).join('\n')}`); fs.writeFileSync(path.join(out, 'index.md'), `# 監査のまとめ\n\n${table}\nおうち画面・枠組み: ${cnt(hub)}\n`); console.log(table + 'hub ' + cnt(hub));
