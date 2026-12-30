// Bakes the maps, builds the geometry, lights it. Used by the viewer and by every still.
import * as THREE from 'three';
import { SurfaceBaker } from '../surface/baker.js';
import { bakeSky } from './light.js';
import { slotMaterials } from './materials.js';

/** Maps for every slot. from: 'gpu' bakes now; a folder loads what tools/export-maps.cjs saved. */
export async function makeSurfaces(renderer, set, { size = 1024, from = 'gpu' } = {}) {
  const gl = renderer.getContext(), sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)), out = {}, times = {};
  if (from !== 'gpu') { const load = (u, srgb) => new THREE.TextureLoader().loadAsync(u).then((t) => { t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t; }); await Promise.all(Object.entries(set.files).map(async ([slot, n]) => { const [color, normal, arm] = await Promise.all([load(`${from}/${n}_color.webp`, true), load(`${from}/${n}_normal.webp`), load(`${from}/${n}_arm.webp`)]); out[slot] = { color, normal, arm }; })); return { surfaces: out, times }; }
  const baker = new SurfaceBaker(renderer), made = new Map(); for (const [slot, recipe] of Object.entries(set.recipes)) { const key = JSON.stringify(recipe); if (!made.has(key)) { const t = performance.now(); made.set(key, baker.bake(recipe, { size: slot === 'cap' ? size / 2 : size })); renderer.setRenderTarget(null); sync(); times[slot] = Math.round(performance.now() - t); } out[slot] = made.get(key); } baker.dispose(); return { surfaces: out, times };
}

export function mount(renderer, scene, build, surfaces, { sky = true, reach = 9, directions = 48 } = {}) {
  let t = performance.now(); const geo = build.geometries(), built = performance.now() - t; t = performance.now(); if (sky) bakeSky(renderer, geo, { reach, directions }); else for (const g of Object.values(geo)) g.setAttribute('sky', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1)); const skyMs = performance.now() - t;
  const mats = slotMaterials(surfaces), group = new THREE.Group(); for (const [slot, g] of Object.entries(geo)) { const m = new THREE.Mesh(g, mats[slot]); m.name = slot; m.castShadow = slot !== 'glass' && slot !== 'glow'; m.receiveShadow = true; if (slot === 'glass') m.renderOrder = 2; group.add(m); } scene.add(group); return { group, geo, mats, times: { pack: Math.round(built), sky: Math.round(skyMs) } };
}
