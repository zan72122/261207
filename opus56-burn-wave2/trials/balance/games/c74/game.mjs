// 原本は game/index.html（書き換えない）。動かす前に、次の2つだけを変えた写しを一時フォルダに作る。
//  1. ネットから読む three.js を、手元の同じ版（0.160.1）に向ける
//  2. 外から見えない中身（module の中の変数）を、読むための窓を1行足す
import { readFileSync, writeFileSync, mkdirSync, renameSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const DIR = dirname(fileURLToPath(import.meta.url));
const swap = (t, from, to) => { const n = t.split(from).length - 1; if (n !== 1) throw new Error(`差しこむ場所が ${n} 個ある: ${from}`); return t.replace(from, () => to); };
let html = readFileSync(join(DIR, 'game/index.html'), 'utf8'), lib = readFileSync(join(DIR, 'lib/three.module.js'));
html = swap(html, 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js', './three.module.js');
html = swap(html, 'reset();\nrequestAnimationFrame(frame);', 'reset();\nwindow.__c74={game,reset,project,unproject,onPlate,GRAB,HOLD,EDGE,PLATE,ATTACKS,CRUMBS,COST,get pointer(){return pointer},get paused(){return paused}};\nrequestAnimationFrame(frame);');
const root = join(tmpdir(), 'balance-prep', 'c74-' + createHash('sha256').update(html).update(lib).digest('hex').slice(0, 12));
const put = (name, body) => { const f = join(root, name); if (existsSync(f)) return; writeFileSync(f + '.' + process.pid, body); renameSync(f + '.' + process.pid, f); };
mkdirSync(root, { recursive: true }); put('three.module.js', lib); put('index.html', html);
export default { title: '逃げろ、最後の唐揚げ！', root, params: [] };
