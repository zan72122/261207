// models arrive in packs (data/*.js). the harbour comes first so play can start; the rest follows while the child is loading the ship
import * as THREE from 'three';
import { inflateSync } from 'fflate';
export const GEO = {}, WAIT = {}; // name -> {group: BufferGeometry}; toys that were asked for before their model arrived
export const LOAD = { left: 1, on: [], done: false };
function model(h, b) {
  const n = h.v, P = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Uint8Array(n * 4), M = new Uint8Array(n * 4); let o = h.at;
  for (let c = 0; c < 3; c++) { const lo = h.lo[c], k = (h.hi[c] - lo) / 16383; let v = 0; for (let i = 0; i < n; i++) { const z = b[o + i] | b[o + n + i] << 8; v += z >>> 1 ^ -(z & 1); P[i * 3 + c] = lo + v * k; } o += n * 2; }
  for (const [A, w] of [[N, 3], [C, 4], [M, 4]]) for (let c = 0; c < w; c++) { let v = 0; for (let i = 0; i < n; i++) A[i * 4 + c] = v = v + b[o + i] & 255; o += n; }
  const I = n < 65536 ? new Uint16Array(h.i) : new Uint32Array(h.i), q = h.i, big = n > 65535; let mx = 0; for (let i = 0; i < q; i++) { const d = b[o + i] | b[o + q + i] << 8 | (big ? b[o + q * 2 + i] << 16 : 0); I[i] = mx - d; if (!d) mx++; }
  const pa = new THREE.BufferAttribute(P, 3), na = new THREE.BufferAttribute(N, 4, true), ca = new THREE.BufferAttribute(C, 4, true), ma = new THREE.BufferAttribute(M, 4, true), out = {};
  for (const [g, s0, c] of h.g) { const G = new THREE.BufferGeometry(); G.setAttribute('position', pa); G.setAttribute('normal', na); G.setAttribute('aCol', ca); G.setAttribute('aMat', ma); G.setIndex(new THREE.BufferAttribute(I.subarray(s0, s0 + c), 1)); G.computeBoundingSphere(); G.computeBoundingBox(); out[g] = G; } return out;
}
const open = name => { const P = window.N12P, s = atob(P[name]), z = new Uint8Array(s.length); P[name] = null; for (let i = 0; i < s.length; i++) z[i] = s.charCodeAt(i); const raw = inflateSync(z), hl = raw[0] | raw[1] << 8 | raw[2] << 16 | raw[3] << 24; return [JSON.parse(new TextDecoder().decode(raw.subarray(4, 4 + hl))), raw.subarray(4 + hl)]; };
const add = (h, b) => { GEO[h.n] = model(h, b); };
const wake = n => { const base = n.replace(/_lo$/, ''); if (base !== n && !GEO[base] && !/^i_/.test(base)) return; for (const f of WAIT[base] || []) f(); };
export function loadFirst(name) { const [H, b] = open(name); for (const h of H) add(h, b); for (const h of H) wake(h.n); }
// the rest: one file after another, one model per frame, so nothing stutters
export function loadRest(names) {
  LOAD.left = names.length; const idle = f => setTimeout(f, 24);
  const next = k => { if (k >= names.length) { LOAD.done = true; LOAD.on.forEach(f => f()); return; } const nm = names[k], get = tries => { if (window.N12P?.[nm]) return got(); const e = document.createElement('script'); e.src = 'data/' + nm + '.js'; e.onload = () => { e.remove(); got(); }; e.onerror = () => { e.remove(); setTimeout(() => get(tries + 1), Math.min(8000, 600 * 2 ** tries)); }; document.head.appendChild(e); }, got = () => { const [H, b] = open(nm); let i = 0; const step = () => { if (i >= H.length) { LOAD.left--; return idle(() => next(k + 1)); } let v = 0; do { add(H[i], b); wake(H[i].n); v += H[i].v; i++; } while (i < H.length && v + H[i].v < 26000); idle(step); }; idle(step); }; get(0); }; next(0);
}
