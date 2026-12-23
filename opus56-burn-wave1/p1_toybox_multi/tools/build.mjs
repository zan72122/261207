#!/usr/bin/env node
// 統合手順の実体。rooms.json の順に部品を検査し、shell.html の穴へ差し込むだけ。手での編集は一切しない。
//   node tools/build.mjs            … 16部品が全部そろっていなければ失敗
//   node tools/build.mjs --partial  … そろっている分だけで仮組み（dist/partial.html）
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { lintRoom } from './lint.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const partial = process.argv.includes('--partial');
const sha = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);

export function assemble(roomSources) {
  const rt = ['kit', 'runtime'].map(n => fs.readFileSync(path.join(root, `framework/${n}.js`), 'utf8')).join('\n');
  let html = fs.readFileSync(path.join(root, 'framework/shell.html'), 'utf8');
  const body = roomSources.map(r => `/* ==== room-${r.id}-${r.slug} ==== */\ntry{(()=>{\n${r.src.trimEnd()}\n})();}catch(e){TOYBOX.errors.push('room-${r.id} load: '+e);}`).join('\n');
  for (const [mark, text] of [['/*{{RUNTIME}}*/', rt], ['/*{{ROOMS}}*/', body]]) {
    if (html.split(mark).length !== 2) throw new Error('shell.html の目印がちょうど1つでない: ' + mark);
    html = html.replace(mark, () => text);
  }
  return html;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const plan = JSON.parse(fs.readFileSync(path.join(root, 'rooms.json'), 'utf8')).rooms;
  const parts = [], bad = [];
  for (const r of plan) {
    const f = path.join(root, 'rooms', `room-${r.id}-${r.slug}.js`);
    if (!fs.existsSync(f)) { (partial ? console.warn : m => bad.push(m))(`部品なし: ${path.basename(f)}`); continue; }
    const l = lintRoom(f);
    if (l.errs.length) { bad.push(...l.errs); continue; }
    parts.push(l);
  }
  const known = new Set(plan.map(r => `room-${r.id}-${r.slug}.js`));
  for (const f of fs.readdirSync(path.join(root, 'rooms'))) if (f.endsWith('.js') && !known.has(f)) bad.push(`割り振りにない部品: ${f}`);
  if (bad.length) { console.error('統合できません:\n' + bad.join('\n')); process.exit(1); }
  const html = assemble(parts), out = partial ? 'dist/partial.html' : 'dist/toybox_multi.html';
  fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
  fs.writeFileSync(path.join(root, out), html);
  if (!partial) fs.writeFileSync(path.join(root, 'dist/manifest.json'), JSON.stringify({
    output: out, sha256: sha(html), bytes: Buffer.byteLength(html),
    parts: parts.map(p => ({ id: p.id, file: `rooms/room-${p.id}-${p.slug}.js`, sha256: sha(p.src), bytes: Buffer.byteLength(p.src) })),
  }, null, 2) + '\n');
  console.log(`${out}: ${parts.length} 部屋 / ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
}
