import * as THREE from 'three';
import { Engine } from './engine.js';
import { oklch, mul } from './color.js';
import { load, geo } from './load.js';
import { buildPrincess } from './princess.js';
import { buildEnvFallback } from './envfallback.js';
import { PRESETS } from './presets.js';
import * as World from './world.js';
const Q = new URLSearchParams(location.search);
const canvas = document.getElementById('c');
const E = new Engine(canvas); window.__E = E;
const only = Q.get('only') ? Q.get('only').split(',') : null; const has = (k) => !only || only.includes(k);
const clay = Q.has('clay');
const state = { ready: false, N: 0 };
(async () => {
  try {
    E.resize(+(Q.get('w') || innerWidth), +(Q.get('h') || innerHeight));
    const ctx = { E, has, clay, Q, THREE };
    const envScene = await World.build(ctx) || buildEnvFallback(E);
    await buildPrincess(ctx);
    E.captureEnv(envScene, new THREE.Vector3(.2, 1.35, .2));
    ctxHair = ctx.hairMats || []; ctxLash = ctx.lashMats || []; E.buildShadowScenes();
    setPreset(Q.get('p') || 'full'); state.ready = true; document.title = 'ready';
  } catch (e) { console.error('BOOT ' + e.stack); state.error = String(e); }
})();
let camP = null, ctxHair = [], ctxLash = [];
function setPreset(name, over = {}) {
  const p = { ...(PRESETS[name] || PRESETS.full), ...over }; camP = p; if (p.anchor && window.__anchor) { const A = window.__anchor(p.anchor, p.local); p.pos = new THREE.Vector3(...p.pos).applyMatrix4(A).toArray(); p.at = new THREE.Vector3(...p.at).applyMatrix4(A).toArray(); p.hc = p.hc || p.at; }
  const c = new THREE.PerspectiveCamera(p.fov, E.w / E.h, .02, 80); c.position.set(...p.pos); c.lookAt(...p.at); if (p.roll) c.rotateZ(p.roll);
  E.dof.aperture = p.ap || 0; E.dof.focus = p.focus || new THREE.Vector3(...p.pos).distanceTo(new THREE.Vector3(...p.at)); E.exposure = p.exp || 1; E.hero.c.set(...(p.hc || [.35, 1.15, 0])); E.hero.r = p.hr || 2.35; for (const m of ctxHair) m.uniforms.uPx.value = .30 * Math.tan(p.fov * Math.PI / 360) / (E.h / 2); for (const m of ctxLash) m.uniforms.uPx.value = .12 * Math.tan(p.fov * Math.PI / 360) / (E.h / 2); E.setCamera(c);
}
window.__shot = { state: () => ({ ...state, N: E.N }), preset: setPreset, step(n) { for (let i = 0; i < n; i++) E.frame(); return E.N; }, present() { E.present(); return true; }, orbit(yaw, pitch) { }, touch() { } };
if (!Q.has('headless')) import('./interact.js').then(m => m.start(E, state, () => camP, setPreset));
