// shoot.mjs — the fixed cameras of WORLDVIEW.yaml: the same places and the same moments, in this version or (DIST=…) in the game as it was before any extension.
// For every picture a mask is drawn as well: which pixels belong to something that shines by itself (glass of a lit window, a lamp, a flame, a spark; for goods and the far country: at least half of the light is made there and not reflected).
//   node tests/worldview/shoot.mjs OUTDIR [camera,camera…]
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { open } from '../lib.mjs'; import { mask } from './mask.mjs';
const here = path.dirname(new URL(import.meta.url).pathname), out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const W = JSON.parse(execFileSync('python3', ['-c', 'import yaml,json,sys;print(json.dumps(yaml.safe_load(open(sys.argv[1]))["固定カメラ"]))', process.env.WV || path.join(here, '../../WORLDVIEW.yaml')])); const only = process.argv[3]?.split(',');
const cams = Object.entries(W.一覧).filter(([k]) => !only || only.includes(k)); const states = ['薄暮', '全灯', '祝祭', '消灯']; const byAspect = new Map(); for (const [k, c] of cams) { const a = c.画素.join('x'); if (!byAspect.has(a)) byAspect.set(a, []); byAspect.get(a).push([k, c]); }
let errors = 0; for (const [a, list] of byAspect) { const [w, h] = a.split('x').map(Number); const s = await open({ w, h, scale: 1 });
await s.p.evaluate(mask);
  for (const st of states) { await s.p.evaluate(st => { const g = __game, G = g.G; if (st === '薄暮') run(40); if (st === '全灯') { for (const u of g.units) { g.targets()[u.id] = 1; u.run = true; } for (const t of G.tour) G.lit.add(t.g); G.P = 1; run(90); } if (st === '祝祭') { G.next = -1; until(() => G.phase === 'fest'); run(60); } if (st === '消灯') { until(() => G.phase === 'fade'); run(110); } }, st);
    for (const [k, c] of list) { if (c.場面 && !c.場面.includes(st)) continue; for (const m of [0, 1]) { const u = await s.p.evaluate(([p, a, f, m, hero]) => { const g = __game, H = g.hero; H.path = []; H.p.set(0, g.space().ground(0, 0), 0); H.yaw = H.tyaw = H.spin = H.v = 0; H.vel.set(0, 0, 0); g.setCam(p, a, f); if (!m) { g.step(1 / 60, 1); g.setCam(p, a, f); } return shot(m); }, [c.位置, c.注視点, c.縦画角, m]); fs.writeFileSync(path.join(out, `${k}__${st}${m ? '.mask' : ''}.png`), Buffer.from(u.split(',')[1], 'base64')); } } }
  errors += s.errors.filter(e => !/GPU stall/.test(e)).length; for (const e of s.errors.filter(e => !/GPU stall/.test(e)).slice(0, 2)) console.log(e.slice(0, 600)); await s.close(); }
console.log('errors', errors);
