// Integer hashing shared with the shaders (see HASH_GLSL): the same lattice cell gives the same
// numbers in JavaScript and in GLSL, so a roof tile's mesh knows where the baker drew that tile.
// pcg3d, after Jarzynski & Olano, "Hash Functions for GPU Rendering" (JCGT 2020).
const F = 1 / 16777216;

export function hash3(x, y, k, seed) {
  let a = (Math.imul(x, 1664525) + 1013904223) >>> 0;
  let b = (Math.imul(y, 1664525) + 1013904223) >>> 0;
  let c = (Math.imul((k + Math.imul(seed, 7919)) | 0, 1664525) + 1013904223) >>> 0;
  a = (a + Math.imul(b, c)) >>> 0; b = (b + Math.imul(c, a)) >>> 0; c = (c + Math.imul(a, b)) >>> 0;
  a = (a ^ (a >>> 16)) >>> 0; b = (b ^ (b >>> 16)) >>> 0; c = (c ^ (c >>> 16)) >>> 0;
  a = (a + Math.imul(b, c)) >>> 0; b = (b + Math.imul(c, a)) >>> 0; c = (c + Math.imul(a, b)) >>> 0;
  return [(a >>> 8) * F, (b >>> 8) * F, (c >>> 8) * F];
}

export const imod = (a, n) => ((a % n) + n) % n;

/** A stream of numbers for things that have no lattice: props, wobble, planting. */
export function stream(seed) {
  let i = 0;
  const next = () => hash3(i++, 77, 3, seed)[0];
  return { next, range: (a, b) => a + (b - a) * next(), pick: (list) => list[Math.floor(next() * list.length)], sign: () => (next() < 0.5 ? -1 : 1) };
}

/** Smooth value noise in metres, for bending and tinting geometry. Range -1..1. */
export function noise3(x, y, z, seed) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const s = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const fx = s(x - ix), fy = s(y - iy), fz = s(z - iz);
  let sum = 0;
  for (let c = 0; c < 8; c++) {
    const dx = c & 1, dy = (c >> 1) & 1, dz = c >> 2;
    sum += hash3(ix + dx, iy + dy, iz + dz, seed)[0] * (dx ? fx : 1 - fx) * (dy ? fy : 1 - fy) * (dz ? fz : 1 - fz);
  }
  return sum * 2 - 1;
}

export const HASH_GLSL = /* glsl */`
uniform int seed;
vec3 h3(ivec2 p, int k){
  uvec3 v = uvec3(p.x, p.y, k + seed*7919);
  v = v*1664525u + 1013904223u;
  v.x += v.y*v.z; v.y += v.z*v.x; v.z += v.x*v.y;
  v ^= v >> 16u;
  v.x += v.y*v.z; v.y += v.z*v.x; v.z += v.x*v.y;
  return vec3(v >> 8u) * (1./16777216.);
}
int imod(int a, int n){ return ((a % n) + n) % n; }
ivec2 imod(ivec2 a, ivec2 n){ return ((a % n) + n) % n; }
`;
