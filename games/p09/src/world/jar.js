// しずくがめ（器・水・樋を流れる水）と、しずくの粒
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
export const jarR = y => { const t = Math.min(1, Math.max(0, y / 2.05)); return Math.max(.02, .92 * Math.pow(Math.sin(Math.PI * Math.pow(t, .62)), .72)); };
export function jarGeo() { const g = new GB(), pts = []; g.mat(C(.93, .03, 220), 'glass', .05); for (let i = 0; i <= 26; i++) { const y = i / 26 * 1.86; pts.push([i === 0 ? 0 : jarR(y) + .03, y]); } pts.push([.34, 1.9], [.40, 1.98], [.37, 2.0]); g.lathe(pts, 40); return g.build(); }
export function jarStand() { const g = new GB(); for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI; g.mat(P.bark, 'wood', .86); g.tube(curve([[Math.sin(a) * 1.35, -.1, Math.cos(a) * 1.35], [Math.sin(a + .15) * 1.0, .3, Math.cos(a + .15) * 1.0], [Math.sin(a + .4) * .86, .68, Math.cos(a + .4) * .86], [Math.sin(a + .75) * .93, 1.15, Math.cos(a + .75) * .93], [Math.sin(a + 1.1) * .8, 1.6, Math.cos(a + 1.1) * .8]], 18), t => .15 - t * .115, 8); } g.mat(P.wickerD, 'wicker', .85); g.at(0, .42, 0, q => q.lathe([[.5, -.1], [.78, .02], [.88, .16], [.90, .2], [.80, .16], [.5, .0]], 30)); g.mat(P.gold, 'gold', .3); g.at(0, 2.36, 0, q => q.torus(.4, .035, 28, 7)); g.mat(P.woodL, 'wood', .8); g.push().T(1.5, 0, .6); for (let k = 0; k < 3; k++) g.at(.0, .12 + k * .22, -.0 - k * .3, q => q.box(.8, .24 + k * .0, .34, .02)); g.pop(); return g.build(); }
export function jarWater() { const g = new GB(), pts = [[0, .04]]; for (let i = 1; i <= 26; i++) { const y = i / 26 * 1.8; pts.push([jarR(y) - .02, y + .02]); } g.mat(C(.80, .10, 215), 'water', .06, .12).lathe(pts, 32); return g.build(); }
export function stream() { const g = new GB(), a = Math.atan2(JAR.x, JAR.z); g.mat(C(.84, .09, 215), 'water', .06, .25); g.push().RY(a); g.usePiv = true; g.tube(curve([[.0, 1.55, 6.0], [0, 1.5, 5.7], [0, 1.12, 5.4], [0, 1.0, 5.0], [0, .9, 3.8], [0, .74, 2.6], [0, .5, 1.9]], 30), t => .13 + .02 * Math.sin(t * 20), 8, { flat: .55, ordf: t => t * .7, pivf: 1 }); g.pop(); return g.build(); }
export function drop() { const g = new GB(); g.mat(C(.86, .085, 220), 'water', .04, .3, 0).lathe([[0, -.11], [.05, -.1], [.092, -.055], [.1, 0], [.085, .05], [.052, .1], [.022, .145], [0, .18]], 14); g.mat(P.milk, 'plain', .2, .8).at(.05, .03, .07, q => q.sph(.017, .024, .01, 6, 5)); return g.build(); }
