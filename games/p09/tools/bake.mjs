// 使い方: node tools/bake.mjs [名前...]   指定なしは全部。1形状=1仕事として並列に焼く
import { Pack } from './sdf.mjs';
import { ISLANDS, gatesOf } from '../src/world/layout.js';
import { SPECIES } from './sculpt/birds.mjs';
import { spawn } from 'child_process';
import fs from 'fs'; import os from 'os'; import { fileURLToPath } from 'url';
const me = fileURLToPath(import.meta.url), D = '.cache/bake'; fs.mkdirSync(D, { recursive: true });
const all = ['princess', 'tree', ...ISLANDS.map((_, i) => 'isl' + i), 'cum0', 'cum1', 'cum2', ...Object.keys(SPECIES)];
const args = process.argv.slice(2);
if (args[0] === '--one') {
  const k = args[1]; let r;
  if (k === 'princess') r = (await import('./sculpt/princess.mjs')).princess();
  else if (SPECIES[k]) r = (await import('./sculpt/birds.mjs')).bird(SPECIES[k]);
  else { const N = await import('./sculpt/nature.mjs'); const i = +k.slice(3); if (k === 'tree') { const m = N.tree(); r = { mesh: m, branch: N.BRANCH.map(p => p.map(v => +v.toFixed(2))) }; } else if (k.startsWith('isl')) { const s = ISLANDS[i]; r = { mesh: N.island(s.r, 11 + i * 7, gatesOf(i), s.r > 8 ? 8500 : 3600) }; } else r = { mesh: N.cumulus(101 + i * 13, 1000) }; }
  fs.writeFileSync(`${D}/${k}.json`, JSON.stringify(r));
} else {
  const t0 = Date.now(), todo = args.length ? args.flatMap(a => all.filter(n => n.startsWith(a))) : all.slice(); await Promise.all(Array.from({ length: os.cpus().length }, async () => { let k; while ((k = todo.shift())) await new Promise((ok, no) => spawn(process.execPath, [me, '--one', k], { stdio: 'inherit' }).on('exit', c => c ? no(new Error(k)) : ok())); }));
  const pk = new Pack(); for (const k of all) { const { mesh, ...x } = JSON.parse(fs.readFileSync(`${D}/${k}.json`)); pk.add(k, mesh, x); }
  fs.mkdirSync('src/baked', { recursive: true }); const b = pk.bin(); fs.writeFileSync('src/baked/shapes.bin', b); console.log('bytes', b.length, 'ms', Date.now() - t0);
}
