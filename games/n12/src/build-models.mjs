// bake every model (cached per source hash) -> .cache/models.json/.bin
import fs from 'fs'; import crypto from 'crypto'; import { spawn } from 'child_process'; import os from 'os'; import { pack, lod, trim } from './pack.mjs'; import { T } from './crew.mjs'; import { S as S1 } from './ship.mjs'; import { S as S3 } from './seamates.mjs';
const S2 = fs.existsSync(new URL('./isles.mjs', import.meta.url)) ? (await import('./isles.mjs')).S : [], S = [...S1, ...S2, ...S3];
const dir = new URL('./.cache/', import.meta.url); fs.mkdirSync(dir, { recursive: true });
const kit = fs.readFileSync(new URL('./modelkit.mjs', import.meta.url), 'utf8'), all = [...T, ...S], slice = process.argv[2] === '--slice' ? process.argv[3].split('/').map(Number) : null;
const key = f => new URL(`m-${f.id}-${crypto.createHash('md5').update(kit + f.id + (f.src || f.toString()) + (f.dep || '')).digest('hex').slice(0, 12)}.json`, dir), miss = all.filter(f => !fs.existsSync(key(f)));
if (slice) { miss.sort((a, b) => a.id < b.id ? -1 : 1); } else if (miss.length > 2) { const n = Math.min(4, os.cpus().length); await Promise.all([...Array(n)].map((_, i) => new Promise((ok, no) => spawn(process.execPath, [new URL(import.meta.url).pathname, '--slice', `${i}/${n}`], { stdio: 'inherit' }).on('exit', c => c ? no(c) : ok())))); }
const TRIM = { i_mush: 62000, i_mead: 56000, i_home: 58000, i_palm: 48000, i_light: 48000, i_volc: 48000, i_snow: 36000, hull: 26000, d_palm1: 13000, balloons: 9000, sail: 9000, jib: 5000, giraffe: 11000, pineapple: 10000, cake: 9500, d_palm2: 5500, hand: 5000, sea_fish: 760, sea_jelly: 3000 };
const outs = []; let ltri = 0, tri = 0, ver = 0;
for (const f of slice ? miss.filter((_, i) => i % slice[1] === slice[0]) : all) {
  const p = key(f); let o;
  if (fs.existsSync(p)) o = JSON.parse(fs.readFileSync(p));
  else { const t = Date.now(), m = f(); o = m.out; for (const k of ['pos', 'nor', 'ao', 'col', 'mat']) o[k] = Array.from(o[k], x => +x.toFixed(5)); fs.writeFileSync(p, JSON.stringify(o)); console.log(f.id, 'v', o.pos.length / 3, 't', o.idx.length / 3, Date.now() - t + 'ms'); }
  if (slice) continue; if (TRIM[f.id]) o = trim(o, TRIM[f.id]);
  ver += o.pos.length / 3; tri += o.idx.length / 3; outs.push({ out: o }); if (T.includes(f) || f.id.startsWith('i_')) { const l = lod(o, T.includes(f) ? 900 : 11000); outs.push({ out: l }); ltri += l.idx.length / 3; }
}
if (slice) process.exit(0);
const { head, bin } = pack(outs); fs.writeFileSync(new URL('models.json', dir), JSON.stringify(head)); fs.writeFileSync(new URL('models.bin', dir), bin); console.log('total verts', ver, 'tris', tri, 'lod tris', ltri, 'bin', bin.length);
