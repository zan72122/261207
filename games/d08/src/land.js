// The hill the garden sits on: a lawn rim around the GLB disc, then terraced orchard
// slopes falling away to the sea. Few triangles; the GLB itself is untouched.
import * as THREE from '../lib/three.module.js';
import { orchardTexture } from './textures.js';

// [radius, height] from the garden's edge down to the shore
const PROFILE = [[8.8, -0.004], [10.4, -0.03], [12.2, -0.45], [15, -1.5], [19.5, -3.6], [26, -6.9], [35, -11], [48, -15.8], [64, -19.6], [84, -22.4]];
const SEG = 48;
export const SEA_LEVEL = -20.6;

export function buildLand(renderer, lawnMat) {
  const pos = [], uv = [], idx = [];
  const lens = [0];
  for (let i = 1; i < PROFILE.length; i++) {
    const [r0, y0] = PROFILE[i - 1], [r1, y1] = PROFILE[i];
    lens.push(lens[i - 1] + Math.hypot(r1 - r0, y1 - y0));
  }
  // two vertex sets so the lawn strip and the orchard can use different mapping
  const ring = (i, planar) => {
    const [r, y] = PROFILE[i];
    const start = pos.length / 3;
    for (let s = 0; s <= SEG; s++) {
      const th = (s / SEG) * Math.PI * 2;
      const x = Math.cos(th) * r, z = -Math.sin(th) * r;
      pos.push(x, y, z);
      if (planar) uv.push(x * 0.42, z * 0.42);
      // rows follow the contour; a fixed number of tiles around avoids shearing between rings
      else uv.push((s / SEG) * 10, (lens[i] - lens[1]) / 4.6);
    }
    return start;
  };
  const strip = (a, b) => {
    for (let s = 0; s < SEG; s++) {
      const i0 = a + s, i1 = a + s + 1, j0 = b + s, j1 = b + s + 1;
      idx.push(i0, j0, i1, i1, j0, j1);
    }
  };
  const g = new THREE.BufferGeometry();
  const l0 = ring(0, true), l1 = ring(1, true);
  strip(l0, l1);
  const lawnCount = idx.length;
  let prev = ring(1, false);
  for (let i = 2; i < PROFILE.length; i++) { const cur = ring(i, false); strip(prev, cur); prev = cur; }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.addGroup(0, lawnCount, 0);
  g.addGroup(lawnCount, idx.length - lawnCount, 1);
  g.computeVertexNormals();
  const orchard = new THREE.MeshStandardMaterial({ map: orchardTexture(renderer), roughness: 0.95 });
  const hill = new THREE.Mesh(g, [lawnMat, orchard]);
  hill.name = 'Hill';
  hill.receiveShadow = true;

  const sea = new THREE.Mesh(new THREE.CircleGeometry(900, 48), new THREE.MeshStandardMaterial({ color: '#2b77b0', roughness: 0.22, metalness: 0 }));
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = SEA_LEVEL;
  sea.name = 'Sea';

  // neighbouring mikan hills across the water, far and hazy, terraces facing the garden
  const far = new THREE.Group();
  const tex = orchard.map.clone();
  tex.repeat.set(140, 30);
  tex.needsUpdate = true;
  const hmat = new THREE.MeshStandardMaterial({ map: tex, roughness: 1, color: '#c4d8c6', emissive: '#a9c6d6', emissiveIntensity: 0.18 });
  const HILLS = [[-185, -320, 95, 46, 60, 0.3, 1], [215, -345, 110, 54, 64, -0.4, 2], [-40, -520, 70, 22, 40, 0.0, 3], [90, -560, 60, 18, 36, 0.2, 4]];
  for (const [x, z, sx, sy, sz, ry, seed] of HILLS) {
    const geo = new THREE.SphereGeometry(1, 18, 5, 0, Math.PI * 2, 0, Math.PI / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
      const th = Math.atan2(vz, vx);
      const k = 1 + 0.16 * Math.sin(th * 2 + seed) + 0.08 * Math.sin(th * 5 + seed * 2);
      // height varies smoothly with position (continuous through the summit)
      p.setXYZ(i, vx * k, vy * (0.92 + 0.16 * Math.sin(vx * 2.2 + seed) + 0.08 * Math.sin(vz * 3.1 + seed)), vz * k);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, hmat);
    m.position.set(x, SEA_LEVEL - 3, z);
    m.scale.set(sx, sy, sz);
    m.rotation.y = ry;
    far.add(m);
  }
  far.name = 'FarHills';
  return { hill, sea, far };
}
