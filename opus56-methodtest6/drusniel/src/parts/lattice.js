// The layout of tiles and boards, the same numbers the baker draws with (see ROOF_LATTICE and
// boardEdge in surface/glsl.js). A part asks here where unit (i, r) lies and which patch of the map is its own.
import { hash3, imod } from '../core/hash.js';

export function roofLattice(surface) {
  const s = surface.shape, T = surface.tileMetres, C = Math.trunc(s.columns), R = Math.trunc(s.courses), seed = surface.seed;
  const edge = (i, r) => i + s.stagger * imod(r, 2) + (hash3(imod(i, C), imod(r, R), 11, seed)[0] - 0.5) * s.widthJitter;
  return { s, C, R, cw: T / s.columns, ch: T / s.courses, edge,
    unit(i, r) {
      const h = hash3(imod(i, C), imod(r, R), 12, seed), t = hash3(imod(i, C), imod(r, R), 1, seed);
      return { a: edge(i, r), b: edge(i + 1, r), slip: (h[0] - 0.5) * 2 * s.slip - (h[1] <= s.slipChance ? 1 : 0) * s.slipFar * h[2], tilt: [t[0] - 0.5, t[1] - 0.5], own: t[2] };
    } };
}

export const roofProfile = (x) => { const a = (x - 0.80) / 0.135, b = (x + 0.20) / 0.135, c = (x - 0.36) / 0.24; return Math.exp(-a * a) + Math.exp(-b * b) - 0.28 * Math.exp(-c * c); };

export function boardLattice(surface) {
  const s = surface.shape, T = surface.tileMetres, C = Math.trunc(s.columns);
  return { s, C, T, cw: T / s.columns, across: s.run > 0.5, edge: (i) => i + (hash3(imod(i, C), 0, 11, surface.seed)[0] - 0.5) * s.widthJitter };
}
