// (stub while the climax is being built) only knows how to fill the chest
import * as THREE from 'three';
import { toy, V3 } from './world.js';
import { HUES, TYPES } from './data.js';
export class Play { constructor(g) { this.g = g; this.digV = 0; this.digD = 0; } begin() { } quiet() { } update() { } showSlot() { } restoreKept() { }
  debugFill(ids) { const { g } = this; ids.forEach((i, n) => { const o = toy(TYPES[i].n); o.scale.setScalar(.62); g.world.chest.add(o); const b = g.bin.add(TYPES[i].n, GEOof(i), .62, new V3((n % 3 - 1) * .4, .5 + n * .35, (n % 2 - .5) * .3), new THREE.Quaternion().random(), new V3); g.chestT.push({ type: TYPES[i], o, body: b }); g.song.push(TYPES[i].h); g.count++; const l = g.world.chest.lamps[n]; l.kt = 1; l.material.uniforms.uC.value.copy(HUES[TYPES[i].h].col); }); } }
import { GEO } from './assets.js'; const GEOof = i => GEO[TYPES[i].n];
