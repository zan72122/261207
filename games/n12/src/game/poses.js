// camera poses, evaluated live: [px,py,pz, lx,ly,lz, fov]. R = relative to the ship (x right, z aft), I = in an island's own frame
import { sin, cos, ss } from './util.js';
import { byId, world, dockD } from './shared.js';
const R = (g, x, y, z, lx, ly, lz, f, ry = g.ship.ry) => { const s = g.ship, c = cos(ry), n = sin(ry); return [s.x + x * c + z * n, y, s.z - x * n + z * c, s.x + lx * c + lz * n, ly, s.z - lx * n + lz * c, f]; };
const L = (id, x, y, z, lx, ly, lz, f) => { const I = byId[id], D = dockD(I), a = world(I, x, y, D + z), b = world(I, lx, ly, D + lz); return [...a, ...b, f]; };
export const POSES = {
  home0: g => L('home', -7, 11, 22, 0, 5, -12, 44), home: g => { const v = g.play && g.play.voyage > 0 ? 1 : 0; return L('home', .3, 7.9 + 1.0 * v, 14.6 + .2 * v, .1, 2.55 + .25 * v, -2.0, 34.5); },
  sail: g => R(g, 2.2, 6.2, 12.5, .3, 1.5, -5, 46, g.play.camYaw), port: g => L(g.play.isle || 'palm', 3.5, 6.0, 12.7, .45, 1.75, -2.2, 38.5), gift: g => L(g.play.isle || 'palm', 2.6, 3.9, 10.2, 0, 2.5, -.6, 42),
  dusk: g => R(g, 4.5, 3.0, 11, 1.5, 13.5, -14, 46), cSky: g => R(g, 4.5, 2.4, 10.5, 1.5, 16, -10, 46),
  cHush: g => R(g, 4.5, 2.4, 10.5, .4, 3.4, -10, 44), cFar: g => R(g, 2.6, 1.9, 11.5, 0, 4.6, -20, 42),
  cSide: g => R(g, 10.2, 2.2, -5.4, .2, 2.4, .1, 47), cBack: g => R(g, -2.2, 3.0, -12.5, 0, 5.0, 12, 50), cRun: g => R(g, 10.8, 2.5, -4.2, .3, 2.5, -.2, 46), cSide2: g => R(g, -10.0, 1.7, -5.0, -.3, 2.6, .3, 46), cHigh: g => R(g, 6.8, 8.6, 12.5, 0, .6, -5.5, 44),
  // the calm: looking back over the ship at every island that was visited
  cNagi: g => R(g, -5.0, 2.3, -17.5, .2, 4.0, 8, 47, 0), cNagi2: g => R(g, -3.6, 8.2, -14.5, .2, .9, 3.0, 47, 0), cLow: g => R(g, 11.4, 1.9, -6.6, .1, 2.6, .3, 47, 0),
  // coming in: hold on to the ship first, then open up to the lighthouse
  cPier: g => { const k = ss(0, 6.2, g.climax.et || 0), a = R(g, 9.5, 3.0, 9.5, -.5, 3.0, -5, 47, 0), b = L('light', 4.2, 4.4, 16.5, .4, 3.6, -5, 46); return a.map((v, i) => v + (b[i] - v) * k); }, cDawn: g => L('light', -3.4, 5.6, 18.5, .6, 4.4, -7, 47), cUp: g => L('light', -3.4, 8, 20, 0, 24, -12, 50),
};
