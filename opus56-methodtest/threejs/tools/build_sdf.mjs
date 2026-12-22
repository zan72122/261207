import fs from 'fs'; import { readPack } from './lib/pack.mjs'; import { meshSDF, cached } from './lib/sdf.mjs';
fs.rmSync('.cache/body.sdf', { force: true }); const b = readPack('.cache/collide.bin').body; console.time('sdf'); const g = cached('.cache/body.sdf', () => meshSDF(Float32Array.from(b.attrs.pos.a), b.attrs.idx.a, .008, .05)); console.timeEnd('sdf'); console.log(g.n);
