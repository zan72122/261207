import * as THREE from 'three';
import { parsePack } from '../tools/lib/packcore.mjs';
export async function load(name) { const inl = window.__ASSETS && window.__ASSETS[name]; let ab; if (inl) { const bin = Uint8Array.from(atob(inl), c => c.charCodeAt(0)); ab = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); } else { const r = await fetch('public/' + name + '.bin?' + Date.now()); if (!r.ok) return null; ab = await r.arrayBuffer(); } return parsePack(ab); }
const MAP = { pos: 'position', nor: 'normal' };
export function geo(m) { const g = new THREE.BufferGeometry(); for (const [k, { a, n }] of Object.entries(m.attrs)) { if (k === 'idx') g.setIndex(new THREE.BufferAttribute(a, 1)); else g.setAttribute(MAP[k] || k, new THREE.BufferAttribute(a, n)); } g.computeBoundingSphere(); return g; }
