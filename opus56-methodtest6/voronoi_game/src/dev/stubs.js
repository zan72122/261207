// まだ届いていない部品の代わり。本番の組み立てには入らない
import * as THREE from 'three';
import { makeGround } from '../core/ground.js';
import { LIGHT } from '../gfx/lighting.js';
import { stand } from './stand.js';
const part = (x = {}) => ({ group: new THREE.Group(), update() {}, dispose() {}, semantics: () => [], ...x });
export function createStage(ctx) {
  const ground = makeGround((x, z) => 0.028 * x * x * (Math.abs(x) < 9 ? 1 : 1) - 0.03 * z, 18, 120), g = ground.mesh(), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(g.p, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(g.n, 3)); geo.setIndex(new THREE.BufferAttribute(g.i, 1));
  const m = new THREE.Mesh(geo, stand.floorMat()), group = new THREE.Group(); group.add(m, stand.sky());
  return part({ id: 'valley', light: LIGHT.valley, ground, water: null, pals: [0, 1, 2, 7], start: { x: 0, z: 8.2, yaw: 0 }, gate: { x: 0, z: -9.5, rotY: 0 }, path: { points: [[0, 6.4], [0.8, 3], [-0.6, -1], [1.4, -5], [0, -8.4]], width: 1.15, tiles: 48 }, rocks: [{ x: -2.4, z: 3.6, size: 'M' }, { x: 2.6, z: 3.0, size: 'L', egg: true }, { x: 2.2, z: 5.0, size: 'S' }, { x: -4.6, z: -1.5, size: 'L', egg: true }, { x: -3.4, z: 1.2, size: 'M', egg: true }, { x: -2.6, z: 5.6, size: 'S' }, { x: 3.8, z: -2, size: 'M' }, { x: -2, z: -4, size: 'S' }, { x: 4.4, z: 0.4, size: 'S' }], statics: [], walkable: (x, z) => Math.hypot(x, z) < 10.5, group, progress() {} });
}
export const createPath = (c, o) => { const n = o.tiles; const p = part({ count: n, placed: 0, slotPos: (i) => { const t = (i / n) * (o.points.length - 1), k = Math.min(o.points.length - 2, t | 0), f = t - k, a = o.points[k], b = o.points[k + 1], x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; return [x, o.ground.h(x, z) + 0.02, z]; }, slotNormal: () => [0, 1, 0], slotRadius: () => 0.18, place() { p.placed++; }, onPath: () => false, reset() {} }); return p; };
export const createBirds = () => part({ setCount() {}, setPerches() {}, hint() {}, cheer() {}, startle() {}, pickAt: () => -1, poke() {} });
export const createFx = () => part({ chips() {}, puff() {}, sparkle() {}, ring() {}, trail() {}, glowAt() {}, confettiArc() {} });
export const HIT_DELAY = 0.13;
export const createHammer = () => { let q = []; return part({ strike(p, n, c, f) { q.push([0.13, f]); }, update(dt) { q = q.filter((a) => { a[0] -= dt; if (a[0] <= 0) { a[1](); return false; } return true; }); } }); };
export const createHud = () => ({ setWindow() {}, setGem() {}, setTiles() {}, pulse() {}, reset() {}, onTap() {}, show() {}, veil() {}, hint() {}, update() {}, semantics: () => [] });
export const createGems = () => part({ add: (kind, size) => ({ kind, size, x: 0, y: 0, z: 0, qx: 0, qy: 0, qz: 0, qw: 1, scale: 1, glow: 0 }), remove() {}, clear() {}, count: 0 }); export const KINDS = [{ name: '', color: [1, 0.1, 0.2] }];
export const createSky = () => part();
export const LOOKS = {}; export const buildDruse = () => null;
