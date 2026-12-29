// bake every model (cached per source hash) -> .cache/models.json/.bin
import fs from 'fs'; import crypto from 'crypto'; import { pack } from './modelkit.mjs'; import { T } from './treasures.mjs';
const { S } = fs.existsSync(new URL('./scenery.mjs', import.meta.url)) ? await import('./scenery.mjs') : { S: [] };
const dir = new URL('./.cache/', import.meta.url); fs.mkdirSync(dir, { recursive: true });
const kit = fs.readFileSync(new URL('./modelkit.mjs', import.meta.url), 'utf8'), all = [...T, ...S], only = process.argv[2];
const outs = []; let tri = 0, ver = 0;
for (const f of all) {
  const h = crypto.createHash('md5').update(kit + f.id + (f.src || f.toString()) + (f.dep || '')).digest('hex').slice(0, 12), p = new URL(`m-${f.id}-${h}.json`, dir); let o;
  if (fs.existsSync(p) && only !== f.id) { o = JSON.parse(fs.readFileSync(p)); }
  else { const t = Date.now(), m = f(); o = m.out; for (const k of ['pos', 'nor', 'ao', 'col', 'mat']) o[k] = Array.from(o[k], x => +x.toFixed(5)); fs.writeFileSync(p, JSON.stringify(o)); console.log(f.id, 'v', o.pos.length / 3, 't', o.idx.length / 3, Date.now() - t + 'ms'); }
  ver += o.pos.length / 3; tri += o.idx.length / 3; outs.push({ out: o });
}
const { head, bin } = pack(outs); fs.writeFileSync(new URL('models.json', dir), JSON.stringify(head)); fs.writeFileSync(new URL('models.bin', dir), bin); console.log('total verts', ver, 'tris', tri, 'bin', bin.length);
