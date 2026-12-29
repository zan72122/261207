// camera poses, evaluated live: [px,py,pz, lx,ly,lz, fov]. R = relative to the ship (x right, z aft)
import { sin, cos } from './util.js';
const R = (g, x, y, z, lx, ly, lz, f) => { const s = g.ship, c = cos(s.ry), n = sin(s.ry); return [s.x + x * c + z * n, y, s.z - x * n + z * c, s.x + lx * c + lz * n, ly, s.z - lx * n + lz * c, f]; };
export const POSES = {
  home: g => R(g, 9, 6, 0, 0, 1.5, 0, 40),
  cHush: g => R(g, 4.5, 2.4, 10.5, .4, 3.4, -10, 44), cFar: g => R(g, 2.6, 1.9, 11.5, 0, 4.6, -20, 42),
  cSide: g => R(g, 8.6, 1.9, -5.6, .4, 2.35, -.1, 47), cBack: g => R(g, -2.2, 3.0, -12.5, 0, 5.0, 12, 50), cRun: g => R(g, 10.8, 2.5, -4.2, .3, 2.5, -.2, 46), cSide2: g => R(g, -10.0, 1.7, -5.0, -.3, 2.6, .3, 46), cHigh: g => R(g, 6.8, 8.6, 12.5, 0, .6, -5.5, 44),
};
