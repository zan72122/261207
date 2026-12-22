import { THINGS, INGM, STATIC, splatParts, build } from './models.js';
import { mesh } from './sdf.js';
export function make(key) {
  const [g, id] = key.split('/');
  if (g === 'splat') return mesh(splatParts(+id), [0.03, 0.016, 0.03], { ao: 0.05 });
  return build({ thing: THINGS, ing: INGM, st: STATIC }[g][id]);
}
if (typeof document === 'undefined') self.onmessage = e => { const r = make(e.data); postMessage({ k: e.data, r }, Object.values(r).filter(x => x.buffer).map(x => x.buffer)); };
