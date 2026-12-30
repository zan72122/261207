// 羽根と小鳥
import * as THREE from 'three';
import { GB, rng, curve } from '../geo/gb.js';
import { P, C, mix, oklch } from '../gfx/palette.js';
import { ISLANDS, BRIDGES, BW, bridgeY, gatesOf } from './layout.js';
import { SHOPS, JAR } from './specs.js';
import { nest, crate, barrel, dropPot } from './shop.js';
import { kindGeo, KI, color } from '../goods/kinds.js';
import { enc } from '../gfx/palette.js';
import { mossAt } from '../gfx/uber.js';
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
const good = (g, id, ci = 0, s = 1) => g.push().S(s).add(kindGeo(KI[id], 0), { tint: enc(color(KI[id], ci)), mask: 0 }).pop();
export function feather(lo) { const g = new GB(); g.mat(C(.98, .01, 90), 'feather', .6, 0, 1); g.sheet((u, v) => { const x = (u - .5) * 2, w = .036 * Math.pow(Math.sin(PI * Math.min(.985, .08 + v * .92)), .7) * (x > 0 ? 1 : .85); return [x * w, -v * .24, .02 * Math.sin(v * 2.6) - x * x * .006]; }, 4, lo ? 4 : 9, { th: .003, us: .12, vs: .3 }); g.mat(P.cream, 'plain', .4); g.tube(curve([[0, .02, 0], [0, -.1, .02], [0, -.22, .012]], 6), t => .0035 * (1 - t * .7), 4); return g.build(); }
export function smallBird() { const g = new GB(); g.mat(C(.98, .01, 90), 'feather', .75, 0, 1); g.at(0, .1, 0, q => q.push().RX(.35).sph(.075, .08, .105, 10, 8).pop()); g.at(0, .185, .06, q => q.sph(.058, .054, .056, 10, 8)); g.mat(P.cream, 'feather', .8); g.at(0, .09, .035, q => q.sph(.062, .07, .085, 9, 7)); g.mat(C(.70, .03, 60), 'feather', .7, 0, 1); for (const s of [-1, 1]) g.push().T(s * .068, .115, -.02).RX(.7).RZ(s * .15).sph(.018, .045, .085, 7, 5).pop(); g.push().T(0, .1, -.13).RX(.35).box(.05, .012, .12, .004).pop(); g.mat(P.amber, 'fruit', .4); g.push().T(0, .182, .115).RX(PI / 2).lathe([[.014, 0], [.009, .015], [0, .03]], 6).pop(); g.mat(P.ink, 'plain', .1); for (const s of [-1, 1]) g.at(s * .036, .195, .096, q => q.sph(.0105, .0115, .008, 6, 5)); g.mat(P.leather, 'plain', .6); for (const s of [-1, 1]) g.tube([V(s * .03, .04, 0), V(s * .03, 0, .01)], .006, 4); return g.build(); }
